// PWA: install prompt + auto-update (SW cusub → hal refresh)
let installEvt = null;

const sync = () => document.querySelectorAll("[data-install]").forEach((b) => {
  b.hidden = !installEvt;
});

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvt = e;
  sync();
});
window.addEventListener("appinstalled", () => {
  installEvt = null;
  sync();
});
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-install]");
  if (!btn || !installEvt) return;
  installEvt.prompt();
  const { outcome } = await installEvt.userChoice;
  if (outcome === "accepted") installEvt = null;
  sync();
});

export const syncInstall = sync;

export function initPWA() {
  if (!("serviceWorker" in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
}
