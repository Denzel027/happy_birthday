window.Celebration = (() => {
  let el, modal, layer, timers = [];
  const set = (s) => { el.classList.remove("stage-a", "stage-b"); el.classList.add("stage-" + s); };
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const animated = () => document.body.classList.contains("animations-enabled");
  function play() {
    if (!animated()) return;
    stop(); Confetti.clear(layer); set("a"); modal.show();
    timers.push(
      setTimeout(() => { set("b"); Confetti.burst(layer, 110); }, 1600),
      setTimeout(() => modal.hide(), 4800)
    );
  }
  return {
    init(autoplay = true) {
      el = document.getElementById("bday"); if (!el) return;
      const modalEl = document.getElementById("birthdayModal"); modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      layer = document.getElementById("bdayConfetti");
      modalEl.addEventListener("hidden.bs.modal", () => {
        stop(); Confetti.clear(layer);
        if (animated()) Confetti.burst(document.getElementById("pageConfetti"), 80, { x: 50, y: 0 });
      });
      document.querySelectorAll("[data-replay-party]").forEach((b) => b.addEventListener("click", play));
      if (autoplay && !sessionStorage.getItem("kb:bday-seen")) { sessionStorage.setItem("kb:bday-seen", "1"); play(); }
      else if (autoplay && animated()) Confetti.burst(document.getElementById("pageConfetti"), 70, { x: 50, y: 0 });
    }
  };
})();
