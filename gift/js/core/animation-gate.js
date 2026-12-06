(() => {
  const sim = new URLSearchParams(location.search).get("simulate");
  const offset = sim && !isNaN(new Date(sim)) ? new Date(sim).getTime() - Date.now() : 0;
  const target = new Date(APP_CONFIG.COUNTDOWN_TARGET).getTime();

  const reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const now = () => Date.now() + offset;
  window.AppGate = { now, target, reduced, reached: () => now() >= target };
  const open = () => {
    document.body.classList.add("countdown-finished");
    document.body.classList.add(reduced ? "reduced-motion" : "animations-enabled");
  };
  if (AppGate.reached()) open();
  else document.addEventListener("countdown:finished", open);
})();
