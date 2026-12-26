"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Coins } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatEuro } from "@/lib/format";
import { getDB } from "./db";
import type { SyncPointage } from "./types";

type Versement = Pick<SyncPointage, "cotisationChasse" | "cotisationChiens">;

/**
 * Cotisations récoltées sur la battue et détail chasse / chiens. Lu en local
 * pour suivre le pointage en direct, même hors-ligne ; `initialVersements`
 * (rendu serveur) sert tant que le local n'est pas hydraté.
 */
export function CotisationsRecap({
  battueId,
  montantChasse,
  montantChiens,
  initialVersements,
}: {
  battueId: string;
  montantChasse: number;
  montantChiens: number;
  initialVersements: Versement[];
}) {
  const localVersements = useLiveQuery(async () => {
    const db = getDB();
    // Même repère d'hydratation que `ParticipantsRecap`.
    if (!(await db.delegation.get(battueId))) return null;
    const rows = await db.pointages
      .where("battueId")
      .equals(battueId)
      .toArray();
    return rows.filter((r) => !r.deletedAt);
  }, [battueId]);

  // Aucune cotisation configurée sur le cahier : rien à afficher.
  if (montantChasse <= 0 && montantChiens <= 0) return null;

  const versements = localVersements ?? initialVersements;
  const totalChasse =
    versements.filter((v) => v.cotisationChasse).length * montantChasse;
  const totalChiens =
    versements.filter((v) => v.cotisationChiens).length * montantChiens;
  const total = totalChasse + totalChiens;

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
      <Coins className="size-4 shrink-0" />
      {total === 0 ? (
        <span>Aucune cotisation récoltée</span>
      ) : (
        <>
          <span className="font-semibold text-foreground">
            {formatEuro(total)} de cotisations
          </span>
          <span>dont</span>
          {montantChasse > 0 ? (
            <Badge variant="muted">
              {formatEuro(totalChasse)} pour la chasse
            </Badge>
          ) : null}
          {montantChiens > 0 ? (
            <Badge variant="muted">
              {formatEuro(totalChiens)} pour les chiens
            </Badge>
          ) : null}
        </>
      )}
    </div>
  );
}
