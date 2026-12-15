// Single real consent flag (advertising cookies on/off) stored as JSON so it
// can grow real categories later without another storage-format migration.
// Only two things actually read this: ConsentGatedAdScripts (Google AdSense +
// Meta Pixel) and this file's own helpers - there's no Analytics or
// Preferences vendor wired up yet, so those aren't real toggleable categories.
const STORAGE_KEY = "cookie-consent";

export type ConsentState = { necessary: true; advertising: boolean };

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    if (raw === "accepted") return { necessary: true, advertising: true };
    if (raw === "declined") return { necessary: true, advertising: false };
    const parsed = JSON.parse(raw);
    if (typeof parsed?.advertising === "boolean") return { necessary: true, advertising: parsed.advertising };
    return null;
  } catch {
    return null;
  }
}

export function writeConsent(advertising: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ necessary: true, advertising }));
  } catch {
    // ignore - private mode or storage disabled
  }
}

export function clearConsent() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasAdConsent() {
  return readConsent()?.advertising === true;
}

// Global Privacy Control: a real opt-out signal some browsers/extensions
// send. When present we treat it the same as "reject advertising cookies".
export function hasGPC() {
  try {
    return Boolean((navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl);
  } catch {
    return false;
  }
}
