import { Crosshair, Dog, FileSpreadsheet, Printer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/container";
import { PageHeader } from "@/components/page-header";
import { requireCahier } from "@/features/cahiers/guard";
import {
  CotisationsTable,
  parseVue,
} from "@/features/cotisations/cotisations-table";
import { VueToggle } from "@/features/cotisations/vue-toggle";
import { saisonCotisationsMatrix } from "@/features/cotisations/queries";
import { formatEuro } from "@/lib/format";

export const metadata: Metadata = { title: "Cotisations" };

export default async function CotisationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ cahierId: string }>;
  searchParams: Promise<{ vue?: string | string[] }>;
}) {
  const { cahierId } = await params;
  const vue = parseVue((await searchParams).vue);
  await requireCahier(cahierId);
  const data = await saisonCotisationsMatrix(cahierId);

  return (
    <>
      <PageHeader
        title="Cotisations"
        backHref={`/cahiers/${cahierId}`}
        className="max-w-6xl"
      />
      <Container className="flex max-w-6xl flex-col gap-4">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            render={
              <Link
                href={`/cahiers/${cahierId}/cotisations/impression${vue === "tout" ? "" : `?vue=${vue}`}`}
              />
            }
          >
            <Printer />
            PDF
          </Button>
          <Button
            variant="secondary"
            render={<a href={`/api/cahiers/${cahierId}/cotisations/export`} />}
          >
            <FileSpreadsheet />
            Excel
          </Button>
        </div>

        <VueToggle basePath={`/cahiers/${cahierId}/cotisations`} vue={vue} />

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-muted-foreground">
            Chasse {formatEuro(data.montantChasse)} · Chiens{" "}
            {formatEuro(data.montantChiens)} par battue.
          </p>
          <p className="font-semibold">
            Total récolté : {formatEuro(data.totalGeneral)}
          </p>
        </div>

        <Card className="overflow-x-auto px-0 py-2">
          <CotisationsTable data={data} vue={vue} />
        </Card>

        <p className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
          ✓ ou montant = a versé ·
          <Crosshair className="size-3.5" /> chasse ·
          <Dog className="size-3.5" /> chiens · X = non versé.
        </p>
      </Container>
    </>
  );
}
