(() => {
  const deco = document.getElementById("heroConfetti"); if (deco) Confetti.decorate(deco, 36);
  const note = APP_CONFIG.BIRTHDAY_NOTE || {};
  document.getElementById("noteTitle").textContent = note.title || "";
  const body = document.getElementById("noteBody"); body.innerHTML = "";
  (note.message || []).forEach((t) => { if (!t) return; const p = document.createElement("p"); p.textContent = t; body.appendChild(p); });
  document.getElementById("noteSign").textContent = note.signoff || "";
  if (AppGate.reached()) { document.querySelectorAll("[data-show-when-done]").forEach((e) => e.classList.remove("d-none")); Celebration.init(true); }
  else document.addEventListener("countdown:finished", () => Celebration.init(true));
})();
