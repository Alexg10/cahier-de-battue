import { FileSpreadsheet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireCahier } from "@/features/cahiers/guard";
import {
  DistributionTable,
  PastilleEspece,
} from "@/features/distribution/distribution-table";
import { saisonDistributionMatrix } from "@/features/distribution/queries";
import {
  type Orientation,
  OrientationToggle,
  parseOrientation,
  reglagesImpression,
} from "@/features/export/orientation";
import { PrintButton } from "@/features/export/print-button";

export const metadata: Metadata = { title: "Distribution — impression" };

export default async function DistributionImpressionPage({
  params,
  searchParams,
}: {
  params: Promise<{ cahierId: string }>;
  searchParams: Promise<{ orientation?: string | string[] }>;
}) {
  const { cahierId } = await params;
  const orientation = parseOrientation((await searchParams).orientation);
  const { cahier } = await requireCahier(cahierId);
  const data = await saisonDistributionMatrix(cahierId);
  const impression = reglagesImpression(orientation, data.battues.length);

  /** Lien vers cette vue avec une autre orientation. */
  const hrefOrientation = (o: Orientation) =>
    `/cahiers/${cahierId}/distribution/impression${o === "portrait" ? "?orientation=portrait" : ""}`;

  return (
    <div className="mx-auto w-full max-w-5xl bg-white px-5 py-6 text-black print:max-w-none print:px-0">
      <style>{impression.css}</style>

      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link
          href={`/cahiers/${cahierId}/distribution`}
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← Retour
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <OrientationToggle
            orientation={orientation}
            hrefFor={hrefOrientation}
          />
          <Button
            variant="secondary"
            render={<a href={`/api/cahiers/${cahierId}/distribution/export`} />}
          >
            <FileSpreadsheet />
            Excel
          </Button>
          <PrintButton />
        </div>
      </div>

      <header className="mb-4 border-b-2 border-black pb-3">
        <h1 className="text-xl font-bold">Distribution du gibier</h1>
        <p className="text-sm">
          {cahier.nom}
          {cahier.territoire ? ` — ${cahier.territoire}` : ""} · Saison{" "}
          {cahier.saison}
        </p>
        {data.morceaux.length > 0 ? (
          <p className="text-xs text-gray-600">
            Légende :{" "}
            {data.morceaux.map((m, i) => (
              <span key={m.code}>
                {i > 0 ? " · " : ""}
                {m.code} = {m.label}
              </span>
            ))}
            {" · "}gigot tireur (gT) attribué d&apos;office au tireur de chaque
            animal d&apos;une espèce découpée ; autres espèces distribuées
            entières.
          </p>
        ) : null}
        {data.especes.length > 0 ? (
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
            Espèces :
            {data.especes.map((e) => (
              <span key={e.nom} className="inline-flex items-center gap-1">
                <PastilleEspece espece={e} />
                {e.nom}
              </span>
            ))}
          </p>
        ) : null}
      </header>

      <div className={`overflow-x-auto ${impression.classe}`}>
        <DistributionTable data={data} print />
      </div>
    </div>
  );
}
