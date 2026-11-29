// A newer build of the game went live while this tab was open: online everyone must run the same campus clock (and the
// same rules), so the page notices and asks for a reload. It compares the script the page was built with to the one the
// server's index.html names now. (In development the page loads its sources directly and there is nothing to compare.)

const EVERY_MS = 3 * 60_000;

/** the built script this page runs (null when running from the dev server) */
function ownScript(): string | null {
  const s = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]');
  return s ? new URL(s.src, location.href).pathname : null;
}

/** watches for a new build; `onNew` is called once when one is out */
export function watchForNewVersion(onNew: () => void) {
  const mine = ownScript();
  if (!mine) return;
  let told = false;
  const check = async () => {
    if (told) return;
    try {
      const res = await fetch(new URL('index.html', location.href).toString(), { cache: 'no-store' });
      if (!res.ok) return;
      const html = await res.text();
      const m = html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/);
      if (!m) return;
      const live = new URL(m[1], location.href).pathname;
      if (live !== mine) { told = true; onNew(); }
    } catch { /* offline for a moment: try again later */ }
  };
  window.setInterval(() => void check(), EVERY_MS);
  // (and when you come back to the tab)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void check(); });
}
