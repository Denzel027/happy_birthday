/* Confetti pieces. `decorate` = static scatter (no motion). `burst` = animated (only styled when .animations-enabled). */
window.Confetti = (() => {
  const COLORS = ["#ff5fa8", "#8c5cf5", "#ccb5f5", "#170d24", "#ffcc59", "#ffd1e8"];
  const r = (a, b) => a + Math.random() * (b - a);
  function piece(kind) {
    const el = document.createElement("span"); el.className = "cf cf-" + kind; el.style.setProperty("--c", COLORS[Math.floor(r(0, COLORS.length))]);
    el.style.setProperty("--s", r(8, 16).toFixed(1) + "px"); return el;
  }
  const kinds = ["rect", "dot", "heart", "spark"];
  return {
    decorate(layer, n = 36) {
      layer.innerHTML = "";
      for (let i = 0; i < n; i++) { const p = piece(kinds[i % 4]); p.style.left = r(0, 100) + "%"; p.style.top = r(0, 100) + "%"; p.style.transform = `rotate(${r(-180, 180)}deg)`; layer.appendChild(p); }
    },
    burst(layer, n = 90, origin = { x: 50, y: 55 }) {
      layer.innerHTML = "";
      for (let i = 0; i < n; i++) {
        const p = piece(kinds[i % 4]); p.classList.add("cf-fly");
        p.style.left = origin.x + "%"; p.style.top = origin.y + "%";
        p.style.setProperty("--dx", r(-48, 48).toFixed(1) + "vw"); p.style.setProperty("--dy", r(-55, 10).toFixed(1) + "vh");
        p.style.setProperty("--sway", r(-8, 8).toFixed(1) + "vw"); p.style.setProperty("--r", r(-360, 360).toFixed(0) + "deg");
        p.style.setProperty("--delay", r(0, 0.5).toFixed(2) + "s"); p.style.setProperty("--dur", r(2.6, 4.2).toFixed(2) + "s");
        layer.appendChild(p);
      }
    },
    clear(layer) { layer.innerHTML = ""; }
  };
})();
