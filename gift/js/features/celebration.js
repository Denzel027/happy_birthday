/* Birthday takeover (Dec 07). Everything here only runs once the gate is open (index.html calls init()).
   A -> B -> C sequence is timed here; the motion itself lives in css/animations.css behind .animations-enabled. */
window.Celebration = (() => {
  let el, modal, layer, timers = [];
  const set = (s) => { el.classList.remove("stage-a", "stage-b", "stage-c"); el.classList.add("stage-" + s); };
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  function play() {
    stop(); Confetti.clear(layer); modal.show();
    if (!document.body.classList.contains("animations-enabled")) { set("c"); return; } // reduced motion: final state only
    set("a");
    timers.push(setTimeout(() => { set("b"); Confetti.burst(layer, 110); }, 1600), setTimeout(() => set("c"), 2800));
  }
  return {
    init(autoplay = true) {
      el = document.getElementById("bday"); if (!el) return;
      const modalEl = document.getElementById("birthdayModal"); modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      layer = document.getElementById("bdayConfetti");
      modalEl.addEventListener("hidden.bs.modal", () => { stop(); Confetti.clear(layer); });
      document.querySelectorAll("[data-replay-party]").forEach((b) => b.addEventListener("click", play));
      if (autoplay && !sessionStorage.getItem("kb:bday-seen")) { sessionStorage.setItem("kb:bday-seen", "1"); play(); }
      else if (autoplay && document.body.classList.contains("animations-enabled")) Confetti.burst(document.getElementById("pageConfetti"), 70, { x: 50, y: 0 });
    }
  };
})();
