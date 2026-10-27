/*
 * Consentement à la mesure d'audience Google Analytics (règles CNIL) :
 * rien n'est chargé avant un « Accepter » explicite, le refus est aussi simple
 * que l'acceptation, et le choix est redemandé au bout de 13 mois.
 */

export type Consent = "granted" | "denied";

const STORAGE_KEY = "consentement-analytics";
const DUREE_MS = 395 * 24 * 60 * 60 * 1000; // ≈ 13 mois
const EVENT = "consentement-analytics";
/** Événement qui rouvre le bandeau (lien « Gérer les cookies »). */
export const OPEN_EVENT = "consentement-analytics:ouvrir";

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { value, date } = JSON.parse(raw) as { value: Consent; date: number };
    if (Date.now() - date > DUREE_MS) return null;
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function writeConsent(value: Consent) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ value, date: Date.now() }),
    );
  } catch {
    // Stockage indisponible (navigation privée…) : le choix vaut pour la page.
  }
  if (value === "denied") deleteGaCookies();
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
}

export function subscribeConsent(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function openConsentBanner() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** Supprime les cookies _ga* déjà posés (retrait du consentement). */
function deleteGaCookies() {
  const host = location.hostname;
  // GA pose ses cookies sur le domaine racine (ex. .cahierdebattue.fr).
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (!name.startsWith("_ga")) continue;
    for (const d of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}
