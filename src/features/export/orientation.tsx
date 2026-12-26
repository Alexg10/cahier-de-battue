import { RectangleHorizontal, RectangleVertical } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export type Orientation = "paysage" | "portrait";

/** Orientation lue dans l'adresse (`?orientation=portrait`), paysage par défaut. */
export function parseOrientation(
  v: string | string[] | undefined,
): Orientation {
  return (Array.isArray(v) ? v[0] : v) === "portrait" ? "portrait" : "paysage";
}

/** Au-delà, la police du tableau en portrait est aussi réduite. */
const SEUIL_POLICE_REDUITE = 8;

/**
 * Réglages d'impression d'un tableau « bénéficiaires × battues » :
 * orientation de la page, colonnes resserrées en portrait, police réduite s'il
 * y a beaucoup de colonnes. `css` va dans un <style>, `classe` sur le conteneur
 * du tableau.
 */
export function reglagesImpression(
  orientation: Orientation,
  nbColonnes: number,
) {
  const portrait = orientation === "portrait";
  const policeReduite = portrait && nbColonnes > SEUIL_POLICE_REDUITE;
  const css =
    `@media print { @page { size: ${portrait ? "portrait" : "landscape"}; }` +
    (policeReduite ? " .impr-police-reduite table { font-size: 9px; }" : "") +
    " }" +
    (portrait
      ? " .impr-portrait th, .impr-portrait td { padding-left: 0.15rem !important; padding-right: 0.15rem !important; }"
      : "");
  const classe =
    (portrait ? "impr-portrait" : "") +
    (policeReduite ? " impr-police-reduite" : "");
  return { css, classe: classe.trim() };
}

/** Boutons Paysage / Portrait ; `hrefFor` construit le lien vers l'autre orientation. */
export function OrientationToggle({
  orientation,
  hrefFor,
}: {
  orientation: Orientation;
  hrefFor: (o: Orientation) => string;
}) {
  const options: { valeur: Orientation; label: string; icone: React.ReactNode }[] =
    [
      { valeur: "paysage", label: "Paysage", icone: <RectangleHorizontal /> },
      { valeur: "portrait", label: "Portrait", icone: <RectangleVertical /> },
    ];
  return (
    <div className="flex gap-1" role="group" aria-label="Orientation">
      {options.map((o) => (
        <Button
          key={o.valeur}
          variant="secondary"
          aria-current={orientation === o.valeur ? "true" : undefined}
          className={orientation === o.valeur ? "ring-2 ring-primary" : ""}
          render={<Link href={hrefFor(o.valeur)} replace />}
        >
          {o.icone}
          {o.label}
        </Button>
      ))}
    </div>
  );
}
