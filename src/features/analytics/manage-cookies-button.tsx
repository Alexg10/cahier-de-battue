"use client";

import { openConsentBanner } from "./consent";

/** Rouvre le bandeau de consentement pour changer son choix. */
export function ManageCookiesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openConsentBanner}
      className={`cursor-pointer ${className ?? ""}`}
    >
      Gérer les cookies
    </button>
  );
}
