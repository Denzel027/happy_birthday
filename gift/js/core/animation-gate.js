/* Feature gate for extra animations. Open on/after COUNTDOWN_TARGET.
   Dev preview: add ?simulate=2026-12-06T23:59:50 to the URL to pretend it is that moment (clock still ticks). */
(() => {
  const sim = new URLSearchParams(location.search).get("simulate");
  const offset = sim && !isNaN(new Date(sim)) ? new Date(sim).getTime() - Date.now() : 0;
  const target = new Date(APP_CONFIG.COUNTDOWN_TARGET).getTime();
  // Reduced motion is read in JS (no CSS media queries by project rule). Not used for layout.
  const reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const now = () => Date.now() + offset;
  window.AppGate = { now, target, reduced, reached: () => now() >= target };
  const open = () => {
    document.body.classList.add("countdown-finished");
    document.body.classList.add(reduced ? "reduced-motion" : "animations-enabled");
  };
  if (AppGate.reached()) open();
  else document.addEventListener("countdown:finished", open); // page left open while the clock hits zero
})();
