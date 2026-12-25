import { FileSpreadsheet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getBattue } from "@/features/battues/queries";
import { requireCahier } from "@/features/cahiers/guard";
import { getBureau } from "@/features/participants/queries";
import {
  DistributionTable,
  PastilleEspece,
} from "@/features/distribution/distribution-table";
import { battueDistributionMatrix } from "@/features/distribution/queries";
import { listInvites } from "@/features/invites/queries";
import { listPointagesDetailed } from "@/features/pointages/queries";
import { listPrelevements } from "@/features/prelevements/queries";
import { type Present, splitPresents } from "@/features/export/battue-presents";
import { PrintButton } from "@/features/export/print-button";
import {
  formatDateLong,
  formatEuro,
  formatPlage,
  poidsValide,
  refBattue,
} from "@/lib/format";

export const metadata: Metadata = { title: "Impression" };

const SEXE_LABEL: Record<string, string> = {
  MALE: "Mâle",
  FEMELLE: "Femelle",
  INDETERMINE: "Indéterminé",
};
const ROLE_LABEL: Record<string, string> = {
  POSTE: "Posté",
  TRAQUEUR: "Traqueur",
  ACCOMPAGNANT: "Accompagnant",
};

function SignatureImg({ src }: { src: string | null }) {
  if (!src) return <span className="text-gray-400">—</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="signature" className="h-8 object-contain" />;
}

/** Tableau de pointage (participants ou traqueurs), invités repérés par un libellé. */
function PresentsTable({
  rows,
  showRole,
  showChasse,
  showChiens,
  vide,
}: {
  rows: Present[];
  showRole: boolean;
  showChasse: boolean;
  showChiens: boolean;
  vide: string;
}) {
  const cotisation = (v: boolean | null) => (v === null ? "—" : v ? "✓" : "X");
  return (
    <table className="w-full border-collapse text-xs">
      <thead>
        <tr className="border-b border-black text-left">
          <th className="py-1">Nom</th>
          <th className="py-1 pr-4">Téléphone</th>
          <th className="py-1">Permis</th>
          <th className="py-1">Validation</th>
          <th className="py-1">Assurance</th>
          {showRole ? <th className="py-1">Rôle</th> : null}
          {showChasse ? <th className="py-1 text-center">Chasse</th> : null}
          {showChiens ? <th className="py-1 text-center">Chiens</th> : null}
          <th className="py-1">Signature</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={9} className="py-2 text-gray-500">
              {vide}
            </td>
          </tr>
        ) : (
          rows.map((p) => (
            <tr
              key={p.key}
              className="break-inside-avoid border-b border-gray-300"
            >
              <td className="py-0.5">
                {p.nom.toUpperCase()} {p.prenom}
                {p.invitePar !== null ? (
                  <span className="mt-0.5 block text-[10px] text-gray-600">
                    <span className="rounded border border-gray-500 px-1 font-semibold uppercase">
                      Invité
                    </span>
                    {p.invitePar ? ` par ${p.invitePar}` : null}
                  </span>
                ) : null}
              </td>
              <td className="py-0.5 pr-4 whitespace-nowrap">
                {p.telephone ?? "—"}
              </td>
              <td className="py-0.5">{p.numPermis ?? "—"}</td>
              <td className="py-0.5">{p.numValidation ?? "—"}</td>
              <td className="py-0.5">
                {p.nomAssurance || p.numAssurance
                  ? [p.nomAssurance, p.numAssurance].filter(Boolean).join(" · ")
                  : "—"}
              </td>
              {showRole ? <td className="py-0.5">{ROLE_LABEL[p.role]}</td> : null}
              {showChasse ? (
                <td className="py-0.5 text-center">{cotisation(p.cotisationChasse)}</td>
              ) : null}
              {showChiens ? (
                <td className="py-0.5 text-center">{cotisation(p.cotisationChiens)}</td>
              ) : null}
              <td className="py-0.5">
                <SignatureImg src={p.signature} />
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

export default async function ImpressionPage({
  params,
}: {
  params: Promise<{ cahierId: string; battueId: string }>;
}) {
  const { cahierId, battueId } = await params;
  const { cahier } = await requireCahier(cahierId);
  const detail = await getBattue(cahierId, battueId);
  if (!detail) notFound();
  const { battue } = detail;

  const [pointages, invitesRows, prelevements, bureau, distribution] = await Promise.all([
    listPointagesDetailed(battueId),
    listInvites(battueId),
    listPrelevements(battueId),
    getBureau(cahierId),
    battueDistributionMatrix(cahierId, battueId),
  ]);

  const cotChasse = Number(cahier.cotisationChasse);
  const cotChiens = Number(cahier.cotisationChiens);
  // Afficher la colonne dès qu'un montant est réglé OU qu'un participant a
  // coché la cotisation (pour toujours savoir qui a participé).
  const showChasse = cotChasse > 0 || pointages.some((p) => p.cotisationChasse);
  const showChiens = cotChiens > 0 || pointages.some((p) => p.cotisationChiens);
  const hasCotisations = showChasse || showChiens;
  const totalRecolte = pointages.reduce(
    (sum, p) =>
      sum +
      (p.cotisationChasse ? cotChasse : 0) +
      (p.cotisationChiens ? cotChiens : 0),
    0,
  );

  const { participants, traqueurs } = splitPresents(pointages, invitesRows);

  const president = bureau.find((b) => b.role === "PRESIDENT");
  const responsableNom = detail.responsablePrenom
    ? `${detail.responsablePrenom} ${detail.responsableNom}`
    : null;
  const estDelegation =
    Boolean(battue.responsableId) &&
    Boolean(president) &&
    battue.responsableId !== president?.participantId;

  return (
    <div className="mx-auto w-full max-w-3xl bg-white px-5 py-6 text-black print:max-w-none print:px-0">
      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link
          href={`/cahiers/${cahierId}/battues/${battueId}`}
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← Retour
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            render={
              <a href={`/api/cahiers/${cahierId}/battues/${battueId}/export`} />
            }
          >
            <FileSpreadsheet />
            Excel
          </Button>
          <PrintButton />
        </div>
      </div>

      <header className="mb-4 border-b-2 border-black pb-3">
        <h1 className="text-xl font-bold">Cahier de battue</h1>
        <p className="text-sm">
          {cahier.nom}
          {cahier.territoire ? ` — ${cahier.territoire}` : ""} · Saison{" "}
          {cahier.saison}
        </p>
      </header>

      <section className="mb-5">
        <h2 className="mb-1 text-base font-bold capitalize">
          Battue n° {refBattue(battue.numero, cahier.saison)} — du{" "}
          {formatDateLong(battue.date)}
        </h2>
        <table className="w-full text-sm">
          <tbody>
            <tr>
              <td className="w-40 py-0.5 font-semibold">Lieu</td>
              <td>{battue.lieu ?? "—"}</td>
            </tr>
            <tr>
              <td className="py-0.5 font-semibold">Horaires</td>
              <td>{formatPlage(battue.heureDebut, battue.heureFin) ?? "—"}</td>
            </tr>
            <tr>
              <td className="py-0.5 font-semibold">Responsable</td>
              <td>{responsableNom ?? "à désigner"}</td>
            </tr>
            <tr>
              <td className="py-0.5 font-semibold">Espèces chassées</td>
              <td>{battue.especesJour.join(", ") || "—"}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {cahier.reglesSecurite.trim() ? (
        <section className="mb-5 break-inside-avoid rounded border border-black p-3 text-sm">
          <h3 className="mb-1 font-bold">Règles & consignes de sécurité</h3>
          <p className="whitespace-pre-line leading-relaxed">
            {cahier.reglesSecurite}
          </p>
        </section>
      ) : null}

      {estDelegation && president && responsableNom ? (
        <section className="mb-5 break-inside-avoid rounded border border-black p-3 text-sm">
          <h3 className="mb-1 font-bold">Délégation de pouvoir</h3>
          <p className="leading-relaxed">
            Je soussigné {president.prenom} {president.nom}, responsable du
            territoire de chasse de {cahier.territoire || "…"}, donne délégation
            pour l&apos;organisation de la battue à {responsableNom} pour la
            saison de chasse {cahier.saison} pour la journée du{" "}
            {formatDateLong(battue.date)}. Les responsabilités inhérentes à
            l&apos;organisation de la battue incombent au délégué. Fait à{" "}
            {battue.lieu || "…"}.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold">
                Le président ({president.prenom} {president.nom})
              </p>
              <SignatureImg src={battue.signatureDelegant} />
            </div>
            <div>
              <p className="text-xs font-semibold">
                Le délégué ({responsableNom})
              </p>
              <SignatureImg src={battue.signatureDelegue} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Pas de break-inside-avoid : le pointage suit directement sur la
          première page et se poursuit sur les suivantes (en-têtes répétés). */}
      <section className="mb-5">
        <h3 className="mb-1 font-bold break-after-avoid">
          Pointage des participants ({participants.length})
        </h3>
        <p className="mb-1 text-xs italic break-after-avoid">
          En signant, tous les signataires reconnaissent avoir pris connaissance
          des consignes de sécurité.
        </p>
        <PresentsTable
          rows={participants}
          showRole
          showChasse={showChasse}
          showChiens={showChiens}
          vide="Aucun pointage."
        />
      </section>

      <section className="mb-5">
        <h3 className="mb-1 font-bold break-after-avoid">
          Traqueurs ({traqueurs.length})
        </h3>
        <PresentsTable
          rows={traqueurs}
          showRole={false}
          showChasse={showChasse}
          showChiens={showChiens}
          vide="Aucun traqueur."
        />
        {hasCotisations ? (
          <p className="mt-2 text-sm font-bold">
            Total cotisations récoltées : {formatEuro(totalRecolte)}
            <span className="ml-2 font-normal text-gray-600">
              (chasse {formatEuro(cotChasse)} · chiens {formatEuro(cotChiens)})
            </span>
          </p>
        ) : null}
      </section>

      <section className="mb-5 break-inside-avoid">
        <h3 className="mb-1 font-bold">
          Tableau de chasse ({prelevements.length})
        </h3>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-black text-left">
              <th className="py-1">Espèce</th>
              <th className="py-1">Bracelet</th>
              <th className="py-1">Âge</th>
              <th className="py-1">Sexe</th>
              <th className="py-1">Poids</th>
              <th className="py-1">Tireur</th>
            </tr>
          </thead>
          <tbody>
            {prelevements.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-2 text-gray-500">
                  Aucun prélèvement.
                </td>
              </tr>
            ) : (
              prelevements.map((p) => (
                <tr key={p.id} className="border-b border-gray-300">
                  <td className="py-1">{p.espece}</td>
                  <td className="py-1">{p.numBracelet ?? "—"}</td>
                  <td className="py-1">{p.age ?? "—"}</td>
                  <td className="py-1">{p.sexe ? SEXE_LABEL[p.sexe] : "—"}</td>
                  <td className="py-1">
                    {poidsValide(p.poids) ? `${p.poids} kg` : "—"}
                  </td>
                  <td className="py-1">{p.tireurNom ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <section className="break-inside-avoid">
        <h3 className="mb-1 font-bold break-after-avoid">
          Répartition de la viande ({distribution.totalGeneral})
        </h3>
        {distribution.morceaux.length > 0 ? (
          <p className="mb-1 text-xs text-gray-600">
            Légende :{" "}
            {distribution.morceaux.map((m, i) => (
              <span key={m.code}>
                {i > 0 ? " · " : ""}
                {m.code} = {m.label}
              </span>
            ))}
            {distribution.especes.length > 0 ? (
              <span className="ml-2 inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                {distribution.especes.map((e) => (
                  <span key={e.nom} className="inline-flex items-center gap-1">
                    <PastilleEspece espece={e} />
                    {e.nom}
                  </span>
                ))}
              </span>
            ) : null}
          </p>
        ) : null}
        <DistributionTable data={distribution} print />
      </section>
    </div>
  );
}
