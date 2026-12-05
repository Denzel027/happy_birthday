/* Drives every [data-cd] block and [data-cd-mini]. Stops permanently at the target. */
(() => {
  const pad = (n) => String(n).padStart(2, "0");
  let timer = null;
  function parts() {
    const ms = Math.max(0, AppGate.target - AppGate.now());
    const s = Math.floor(ms / 1000);
    return { done: ms === 0, days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  }
  function paint(p) {
    document.querySelectorAll("[data-cd-unit]").forEach((el) => { if (!el.closest("[data-cd-static]")) el.textContent = pad(p[el.dataset.cdUnit]); });
    document.querySelectorAll("[data-cd-mini]").forEach((el) => { el.textContent = p.done ? "It's today!" : `${p.days}d ${pad(p.hours)}h ${pad(p.minutes)}m to go`; });
    document.querySelectorAll("[data-cd-label]").forEach((el) => { el.textContent = p.done ? "It's finally here" : "Countdown to your day"; });
  }
  function tick() {
    const p = parts(); paint(p);
    if (p.done) {
      clearInterval(timer); timer = null;
      document.body.classList.add("countdown-finished");
      document.querySelectorAll("[data-show-when-done]").forEach((el) => el.classList.remove("d-none"));
      document.dispatchEvent(new CustomEvent("countdown:finished"));
    }
    return p.done;
  }
  if (!tick()) timer = setInterval(tick, 1000);
})();
