"use client";

export default function CookieSettingsLink({
  className,
  label = "Cookie settings",
}: {
  className?: string;
  label?: string;
}) {
  function reopen() {
    try {
      localStorage.removeItem("cookie-consent");
    } catch {
      // ignore
    }
    window.location.reload();
  }

  return (
    <button type="button" onClick={reopen} className={className}>
      {label}
    </button>
  );
}
