/* Shared UI: icon sprite, nav state, personalize modal, toasts, name binding, asset overlay. */
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = (n, cls = "") => `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="#i-${n}"></use></svg>`;
  window.UI = { esc, ic };

  const sprite = `<svg xmlns="http://www.w3.org/2000/svg" class="d-none" aria-hidden="true"><defs>
  <symbol id="i-heart" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21C5 15.5 2 12 2 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 10 2.5C22 12 19 15.5 12 21Z"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path fill="currentColor" d="M12 1l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5Z"/></symbol>
  <symbol id="i-skull" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M12 2C6.5 2 3 5.8 3 10.3c0 2.8 1.5 4.7 3 5.8V19c0 .6.4 1 1 1h2v-2h1.5v2h3v-2H15v2h2c.6 0 1-.4 1-1v-2.9c1.5-1.1 3-3 3-5.8C21 5.8 17.5 2 12 2ZM8.5 11.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM15.5 11.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z"/></symbol>
  <symbol id="i-note" viewBox="0 0 24 24"><path fill="currentColor" d="M19 3v12.5a3.5 3.5 0 1 1-2-3.16V6.3L10 7.6V18a3.5 3.5 0 1 1-2-3.16V5.5L19 3Z"/></symbol>
  <symbol id="i-photo" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm2 11h12l-3.5-5-3 4-2-2.5L6 16Zm2.5-7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/></symbol>
  <symbol id="i-book" viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4V4Zm16 0h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7V4Z"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.5v15l13-7.5-13-7.5Z"/></symbol>
  <symbol id="i-pause" viewBox="0 0 24 24"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path fill="currentColor" d="M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7V4Z"/></symbol>
  <symbol id="i-refresh" viewBox="0 0 24 24"><path fill="currentColor" d="M12 4a8 8 0 0 1 7.5 5.2l1.9-.7-.9 4.9-4-3 1.8-.6A6 6 0 1 0 18 14h2a8 8 0 1 1-8-10Z"/></symbol>
  <symbol id="i-share" viewBox="0 0 24 24"><path fill="currentColor" d="M18 3a3 3 0 1 1-2.4 4.8L9 11a3 3 0 0 1 0 2l6.6 3.2A3 3 0 1 1 15 18l-6.4-3.1a3 3 0 1 1 0-5.8L15 6a3 3 0 0 1 3-3Z"/></symbol>
  <symbol id="i-home" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3L12 3Z"/></symbol>
  <symbol id="i-trash" viewBox="0 0 24 24"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Z"/></symbol>
  <symbol id="i-chev-l" viewBox="0 0 24 24"><path fill="currentColor" d="M15 4 7 12l8 8 1.5-1.5L10 12l6.500-6.500L15 4Z"/></symbol>
  <symbol id="i-chev-r" viewBox="0 0 24 24"><path fill="currentColor" d="M9 4 7.500 5.500 14 12l-6.500 6.500L9 20l8-8-8-8Z"/></symbol>
  </defs></svg>`;
  document.body.insertAdjacentHTML("afterbegin", sprite);

  // toasts
  document.body.insertAdjacentHTML("beforeend", `<div class="toast-container position-fixed top-0 end-0 p-3" style="z-index:2000"><div id="appToast" class="toast align-items-center text-bg-dark border-0" role="status" aria-live="polite" aria-atomic="true"><div class="d-flex"><div class="toast-body" id="appToastBody"></div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div></div></div>`);
  UI.toast = (msg) => { document.getElementById("appToastBody").textContent = msg; bootstrap.Toast.getOrCreateInstance(document.getElementById("appToast"), { delay: 3000 }).show(); };

  // personalize modal
  document.body.insertAdjacentHTML("beforeend", `<div class="modal fade" id="personalizeModal" tabindex="-1" aria-labelledby="persTitle" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><form class="modal-content needs-validation" novalidate id="personalizeForm"><div class="modal-header"><h2 class="modal-title fs-3" id="persTitle">Personalize</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"><label class="form-label fw-bold" for="persName">Her name</label><input class="form-control" id="persName" required maxlength="24" autocomplete="off"><div class="invalid-feedback">Enter her name (1–24 characters).</div></div><div class="modal-footer"><button type="button" class="btn btn-kuromi-outline" data-bs-dismiss="modal">Cancel</button><button type="submit" class="btn btn-kuromi">Save name</button></div></form></div></div>`);
  const bindName = (name) => document.querySelectorAll("[data-her-name]").forEach((el) => (el.textContent = name));
  Api.getProfile().then((p) => { bindName(p.name); document.getElementById("persName").value = p.name === APP_CONFIG.HER_NAME ? "" : p.name; });
  document.getElementById("personalizeForm").addEventListener("submit", async (e) => {
    e.preventDefault(); const f = e.target, i = document.getElementById("persName");
    i.value = i.value.trim(); f.classList.add("was-validated"); if (!f.checkValidity()) return;
    await Api.saveProfile({ name: i.value }); bindName(i.value); bootstrap.Modal.getInstance(document.getElementById("personalizeModal")).hide(); UI.toast("Name saved");
  });
  document.querySelectorAll("[data-open-personalize]").forEach((b) => b.addEventListener("click", () => bootstrap.Modal.getOrCreateInstance(document.getElementById("personalizeModal")).show()));

  // nav state
  const page = document.body.dataset.page;
  document.querySelectorAll("[data-nav]").forEach((a) => { const on = a.dataset.nav === page; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); });

  // ?assets=1 -> label every image that must be replaced
  if (new URLSearchParams(location.search).has("assets")) {
    document.querySelectorAll("img[data-asset]").forEach((img) => {
      const host = img.parentElement; host.style.position ||= "relative";
      host.insertAdjacentHTML("beforeend", `<span class="asset-badge">${esc(img.dataset.asset)}</span>`);
    });
  }
})();
