import "server-only";
import { alias } from "drizzle-orm/pg-core";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { participants, proprietaires } from "@/db/schema";

export type Proprietaire = typeof proprietaires.$inferSelect;

/**
 * Sépare les propriétaires en non-chasseurs puis chasseurs (ordre de la liste
 * conservé). Sert aux exports : les non-chasseurs sont présentés en premier.
 */
export function separerProprietaires<T extends { estChasseur: boolean }>(
  liste: T[],
) {
  return {
    nonChasseurs: liste.filter((p) => !p.estChasseur),
    chasseurs: liste.filter((p) => p.estChasseur),
  };
}

/**
 * Liste les propriétaires d'un cahier (avec le nom du référent), triés par nom.
 * `estChasseur` : le propriétaire est lié à une fiche de chasseur existante
 * (une fiche supprimée ne compte pas).
 */
export async function listProprietaires(cahierId: string) {
  const referent = alias(participants, "referent");
  const lie = alias(participants, "lie");
  return db
    .select({
      id: proprietaires.id,
      nom: proprietaires.nom,
      prenom: proprietaires.prenom,
      telephone: proprietaires.telephone,
      participantId: proprietaires.participantId,
      referentId: proprietaires.referentId,
      referentNom: referent.nom,
      referentPrenom: referent.prenom,
      estChasseur: sql<boolean>`${lie.id} is not null`,
    })
    .from(proprietaires)
    .leftJoin(referent, eq(referent.id, proprietaires.referentId))
    .leftJoin(
      lie,
      and(eq(lie.id, proprietaires.participantId), isNull(lie.deletedAt)),
    )
    .where(
      and(
        eq(proprietaires.cahierId, cahierId),
        isNull(proprietaires.deletedAt),
      ),
    )
    .orderBy(asc(proprietaires.nom), asc(proprietaires.prenom));
}

/** Récupère un propriétaire d'un cahier. */
export async function getProprietaire(cahierId: string, id: string) {
  const [row] = await db
    .select()
    .from(proprietaires)
    .where(
      and(
        eq(proprietaires.id, id),
        eq(proprietaires.cahierId, cahierId),
        isNull(proprietaires.deletedAt),
      ),
    )
    .limit(1);
  return row ?? null;
}
