import { Crosshair, Dog, FileSpreadsheet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireCahier } from "@/features/cahiers/guard";
import {
  CotisationsTable,
  parseVue,
} from "@/features/cotisations/cotisations-table";
import { saisonCotisationsMatrix } from "@/features/cotisations/queries";
import {
  type Orientation,
  OrientationToggle,
  parseOrientation,
  reglagesImpression,
} from "@/features/export/orientation";
import { PrintButton } from "@/features/export/print-button";
import { formatEuro } from "@/lib/format";

export const metadata: Metadata = { title: "Cotisations — impression" };

export default async function CotisationsImpressionPage({
  params,
  searchParams,
}: {
  params: Promise<{ cahierId: string }>;
  searchParams: Promise<{
    vue?: string | string[];
    orientation?: string | string[];
  }>;
}) {
  const { cahierId } = await params;
  const sp = await searchParams;
  const vue = parseVue(sp.vue);
  const orientation = parseOrientation(sp.orientation);
  const { cahier } = await requireCahier(cahierId);
  const data = await saisonCotisationsMatrix(cahierId);
  const impression = reglagesImpression(orientation, data.battues.length);

  /** Lien vers cette vue avec une autre orientation (le filtre est conservé). */
  const hrefOrientation = (o: Orientation) => {
    const q = new URLSearchParams();
    if (vue !== "tout") q.set("vue", vue);
    if (o === "portrait") q.set("orientation", o);
    const qs = q.toString();
    return `/cahiers/${cahierId}/cotisations/impression${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="mx-auto w-full max-w-5xl bg-white px-5 py-6 text-black print:max-w-none print:px-0">
      {/* Tableau large : paysage par défaut, portrait au choix. */}
      <style>{impression.css}</style>

      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link
          href={`/cahiers/${cahierId}/cotisations${vue === "tout" ? "" : `?vue=${vue}`}`}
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
            render={<a href={`/api/cahiers/${cahierId}/cotisations/export`} />}
          >
            <FileSpreadsheet />
            Excel
          </Button>
          <PrintButton />
        </div>
      </div>

      <header className="mb-4 border-b-2 border-black pb-3">
        <h1 className="text-xl font-bold">Cotisations</h1>
        <p className="text-sm">
          {cahier.nom}
          {cahier.territoire ? ` — ${cahier.territoire}` : ""} · Saison{" "}
          {cahier.saison} · Total récolté {formatEuro(data.totalGeneral)}
        </p>
        <p className="flex flex-wrap items-center gap-x-1 text-xs text-gray-600">
          Chasse {formatEuro(data.montantChasse)} · Chiens{" "}
          {formatEuro(data.montantChiens)} par battue · ✓ ou montant = a versé
          · <Crosshair className="size-3" /> chasse ·{" "}
          <Dog className="size-3" /> chiens · X = non versé.
        </p>
      </header>

      <div className={`overflow-x-auto ${impression.classe}`}>
        <CotisationsTable data={data} print vue={vue} />
      </div>
    </div>
  );
}
