"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton() {
  return (
    <Button type="button" data-cta="imprimer" onClick={() => window.print()}>
      <Printer />
      Imprimer / Enregistrer en PDF
    </Button>
  );
}
