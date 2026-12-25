import { Crosshair, Dog, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { VueCotisations } from "./cotisations-table";

const OPTIONS = [
  { value: "tout", label: "Tout", Icon: LayoutGrid },
  { value: "chasse", label: "Chasse", Icon: Crosshair },
  { value: "chiens", label: "Chiens", Icon: Dog },
] as const;

/** Bascule Tout / Chasse / Chiens, conservée dans l'URL (?vue=) pour l'impression. */
export function VueToggle({
  basePath,
  vue,
}: {
  basePath: string;
  vue: VueCotisations;
}) {
  return (
    <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-muted p-1.5 text-sm font-semibold">
      {OPTIONS.map(({ Icon, ...o }) => (
        <Link
          key={o.value}
          href={o.value === "tout" ? basePath : `${basePath}?vue=${o.value}`}
          replace
          scroll={false}
          aria-current={o.value === vue ? "true" : undefined}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-muted-foreground transition-colors hover:bg-card/60",
            o.value === vue &&
              "bg-primary text-primary-foreground shadow-sm hover:bg-primary",
          )}
        >
          <Icon className="size-4" />
          {o.label}
        </Link>
      ))}
    </div>
  );
}
