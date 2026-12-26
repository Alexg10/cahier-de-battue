import { Crosshair, Dog, FileSpreadsheet, RectangleHorizontal, RectangleVertical } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireCahier } from "@/features/cahiers/guard";
import {
  CotisationsTable,
  parseVue,
} from "@/features/cotisations/cotisations-table";
import { saisonCotisationsMatrix } from "@/features/cotisations/queries";
import { PrintButton } from "@/features/export/print-button";
import { formatEuro } from "@/lib/format";

export const metadata: Metadata = { title: "Cotisations — impression" };

type Orientation = "paysage" | "portrait";

function parseOrientation(v: string | string[] | undefined): Orientation {
  return (Array.isArray(v) ? v[0] : v) === "portrait" ? "portrait" : "paysage";
}

/** Au-delà, la police du tableau en portrait est aussi réduite. */
const SEUIL_POLICE_REDUITE = 8;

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
  const portrait = orientation === "portrait";
  const policeReduite = portrait && data.battues.length > SEUIL_POLICE_REDUITE;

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
      <style>
        {`@media print { @page { size: ${portrait ? "portrait" : "landscape"}; }${
          policeReduite ? " .cotis-police-reduite table { font-size: 9px; }" : ""
        } }${
          portrait
            ? " .cotis-portrait th, .cotis-portrait td { padding-left: 0.15rem !important; padding-right: 0.15rem !important; }"
            : ""
        }`}
      </style>

      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link
          href={`/cahiers/${cahierId}/cotisations${vue === "tout" ? "" : `?vue=${vue}`}`}
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← Retour
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="flex gap-1" role="group" aria-label="Orientation">
            <Button
              variant="secondary"
              aria-current={orientation === "paysage" ? "true" : undefined}
              className={orientation === "paysage" ? "ring-2 ring-primary" : ""}
              render={<Link href={hrefOrientation("paysage")} replace />}
            >
              <RectangleHorizontal />
              Paysage
            </Button>
            <Button
              variant="secondary"
              aria-current={orientation === "portrait" ? "true" : undefined}
              className={orientation === "portrait" ? "ring-2 ring-primary" : ""}
              render={<Link href={hrefOrientation("portrait")} replace />}
            >
              <RectangleVertical />
              Portrait
            </Button>
          </div>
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

      <div
        className={`overflow-x-auto${portrait ? " cotis-portrait" : ""}${policeReduite ? " cotis-police-reduite" : ""}`}
      >
        <CotisationsTable data={data} print vue={vue} />
      </div>
    </div>
  );
}
