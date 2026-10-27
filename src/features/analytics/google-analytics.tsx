"use client";

import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";
import { env } from "@/env";
import {
  OPEN_EVENT,
  readConsent,
  subscribeConsent,
  writeConsent,
} from "./consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const GA_ID = env.NEXT_PUBLIC_GA_ID;

/**
 * Envoie un clic sur un élément marqué `data-cta="…"` (et éventuellement
 * `data-cta-emplacement="…"`) à GA4, sous l'événement `cta_click`.
 * Une seule écoute globale : les liens restent dans des Server Components.
 */
function useCtaTracking(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-cta]");
      if (!el || !window.gtag) return;
      window.gtag("event", "cta_click", {
        cta: el.dataset.cta,
        emplacement: el.dataset.ctaEmplacement,
        page_path: location.pathname,
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [enabled]);
}

/** Google Analytics 4, chargé uniquement après consentement, et son bandeau. */
export function GoogleAnalytics() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsent,
    () => "denied" as const, // Rendu serveur : rien n'est chargé.
  );
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const open = () => setForceOpen(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const granted = Boolean(GA_ID) && consent === "granted";
  useCtaTracking(granted);

  if (!GA_ID) return null;

  const choose = (value: "granted" | "denied") => {
    const wasGranted = consent === "granted";
    writeConsent(value);
    setForceOpen(false);
    // gtag ne se décharge pas : un rechargement coupe la mesure en cours.
    if (wasGranted && value === "denied") location.reload();
  };

  return (
    <>
      {granted && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_ID}', { cookie_expires: 33696000 });`}
          </Script>
        </>
      )}
      {(consent === null || forceOpen) && (
        <ConsentBanner onChoose={choose} />
      )}
    </>
  );
}

function ConsentBanner({
  onChoose,
}: {
  onChoose: (value: "granted" | "denied") => void;
}) {
  return (
    <div
      role="dialog"
      aria-label="Mesure d'audience"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-[720px] flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-[15px] text-foreground shadow-lg sm:flex-row sm:items-center sm:gap-5 print:hidden"
    >
      <p className="flex-1 leading-snug">
        Acceptez-vous des cookies Google Analytics pour mesurer
        l&apos;audience et améliorer le site&nbsp;? Aucune publicité.{" "}
        <a href="/confidentialite" className="font-semibold text-primary underline">
          En savoir plus
        </a>
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => onChoose("denied")}
          className="h-11 flex-1 cursor-pointer rounded-[10px] border border-border bg-card px-4 font-semibold hover:bg-muted"
        >
          Refuser
        </button>
        <button
          type="button"
          onClick={() => onChoose("granted")}
          className="h-11 flex-1 cursor-pointer rounded-[10px] border border-primary bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Accepter
        </button>
      </div>
    </div>
  );
}
