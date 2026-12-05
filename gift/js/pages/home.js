(() => {
  const deco = document.getElementById("heroConfetti"); if (deco) Confetti.decorate(deco, 36); // static, no motion
  if (AppGate.reached()) { document.querySelectorAll("[data-show-when-done]").forEach((e) => e.classList.remove("d-none")); Celebration.init(true); }
  else document.addEventListener("countdown:finished", () => Celebration.init(true));
})();
