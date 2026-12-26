"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getDB } from "./db";
import type { SyncPointage } from "./types";

type Role = SyncPointage["role"];

const ROLES: { role: Role; label: string }[] = [
  { role: "POSTE", label: "posté" },
  { role: "TRAQUEUR", label: "traqueur" },
  { role: "ACCOMPAGNANT", label: "accompagnant" },
];

const accord = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/**
 * Nombre de présents (participants pointés et invités) et détail par rôle du
 * jour. Lu en local pour suivre le pointage en direct, même hors-ligne ;
 * `initialRoles` (rendu serveur) sert tant que le local n'est pas hydraté.
 */
export function ParticipantsRecap({
  battueId,
  initialRoles,
}: {
  battueId: string;
  initialRoles: Role[];
}) {
  const localRoles = useLiveQuery(async () => {
    const db = getDB();
    // La délégation est écrite en dernier par `mergeSnapshot` : sa présence
    // indique que la première hydratation est terminée.
    if (!(await db.delegation.get(battueId))) return null;
    const [pointages, invites] = await Promise.all([
      db.pointages.where("battueId").equals(battueId).toArray(),
      db.inviteParticipations.where("battueId").equals(battueId).toArray(),
    ]);
    return [...pointages, ...invites]
      .filter((r) => !r.deletedAt)
      .map((r) => r.role);
  }, [battueId]);

  const roles = localRoles ?? initialRoles;
  const detail = ROLES.map(({ role, label }) => ({
    role,
    label,
    nb: roles.filter((r) => r === role).length,
  })).filter((r) => r.nb > 0);

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
      <Users className="size-4 shrink-0" />
      {roles.length === 0 ? (
        <span>Aucun participant pointé</span>
      ) : (
        <>
          <span className="font-semibold text-foreground">
            {accord(roles.length, "participant")}
          </span>
          <span>dont</span>
          {detail.map((r) => (
            <Badge key={r.role} variant="muted">
              {accord(r.nb, r.label)}
            </Badge>
          ))}
        </>
      )}
    </div>
  );
}
