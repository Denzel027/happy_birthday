(() => {
  const { esc, ic } = UI; const $ = (s) => document.querySelector(s);
  let current = null, busy = false, mood = "any";

  (() => { const cols = ["#ffd1e8", "#ccb5f5", "#fff", "#ff5fa8", "#ede3ff", "#ffcc59"]; let g = ""; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 20; k++) { const x = 40 + rnd() * 150, y = k < 2 ? 18 + k * 8 : 110 + rnd() * 180, r = k < 2 ? (k ? 12 : -14) : rnd() * 120 - 60;
      g += `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="56" height="26" rx="4" fill="${cols[k % 6]}" stroke="#2b1642" stroke-opacity=".25"/><rect x="7" y="7" width="38" height="2" rx="1" fill="#2b1642" fill-opacity=".35"/><rect x="7" y="15" width="24" height="2" rx="1" fill="#2b1642" fill-opacity=".35"/></g>`; }
    $("#jarSlips").innerHTML = g; })();

  async function stats() { const s = await Api.getPullStats(mood); $("#jarStats").textContent = `${s.total} in the jar · ${s.today} pulled today`; }
  function drawCard() {
    $("#verseEmpty").classList.toggle("d-none", !!current); $("#verseBody").classList.toggle("d-none", !current);
    if (!current) return;
    $("#verseText").textContent = `“${current.text}”`; $("#verseRef").textContent = current.type === "quote" ? `— ${current.ref}` : `${current.ref} · ${current.custom ? "yours" : "KJV"}`;
    const on = Api.isSaved(current.id); $("#saveVerse").setAttribute("aria-pressed", on); $("#saveVerse").querySelector("span").textContent = on ? "Saved" : "Save";
  }
  async function pull() {
    if (busy) return; busy = true; const jar = $("#jar");
    jar.classList.add("shaking");
    const wait = document.body.classList.contains("animations-enabled") ? 600 : 0; await new Promise((r) => setTimeout(r, wait));
    jar.classList.remove("shaking"); const next = await Api.pullVerse(mood); if (next) current = next; else UI.toast("Nothing in the jar for that mood yet"); drawCard(); stats();
    const c = $("#verseCard"); c.classList.remove("reveal"); void c.offsetWidth; c.classList.add("reveal");
    c.scrollIntoView({ block: "nearest" });
    busy = false;
  }
  document.querySelectorAll("[data-pull]").forEach((b) => b.addEventListener("click", pull));
  document.querySelectorAll("[data-mood]").forEach((b) => b.addEventListener("click", () => {
    mood = b.dataset.mood;
    document.querySelectorAll("[data-mood]").forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
    stats();
  }));

  $("#saveVerse").addEventListener("click", async () => { if (!current) return; const on = await Api.toggleSavedVerse(current.id); drawCard(); drawSaved(); UI.toast(on ? "Saved" : "Removed from saved"); });
  $("#shareVerse").addEventListener("click", async () => {
    if (!current) return; const text = `“${current.text}” — ${current.ref}`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); UI.toast("Copied"); } } catch {  }
  });

  async function drawSaved() {
    const list = await Api.getSavedVerses(); $("#savedCount").textContent = list.length;
    $("#savedList").innerHTML = list.length ? list.map((v) => `<li class="saved-item"><p class="mb-1">“${esc(v.text)}”</p><div class="d-flex justify-content-between align-items-center"><strong class="text-pink">${esc(v.ref)}</strong><button type="button" class="icon-btn" data-unsave="${v.id}" aria-label="Remove ${esc(v.ref)} from saved">${ic("trash")}</button></div></li>`).join("") : `<li class="text-muted">Nothing saved yet. Pull one and tap Save.</li>`;
  }
  document.addEventListener("click", async (e) => { const u = e.target.closest("[data-unsave]"); if (u) { await Api.toggleSavedVerse(u.dataset.unsave); drawSaved(); drawCard(); } });

  const form = $("#addVerseForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); form.classList.add("was-validated"); if (!form.checkValidity()) return;
    const m = $("#moodInput").value; await Api.addVerse({ type: "verse", text: $("#verseInput").value.trim(), ref: $("#refInput").value.trim(), mood: m === "any" ? [] : [m] });
    form.reset(); form.classList.remove("was-validated"); bootstrap.Modal.getInstance($("#addVerseModal")).hide(); stats(); UI.toast("Added to the jar");
  });

  let last = 0;
  const onMotion = (e) => { const a = e.accelerationIncludingGravity; if (!a) return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (m > 28 && Date.now() - last > 1800) { last = Date.now(); pull(); } };
  if (window.DeviceMotionEvent) {
    if (typeof DeviceMotionEvent.requestPermission === "function") {
      const b = $("#enableShake"); b.classList.remove("d-none");
      b.addEventListener("click", async () => { try { if ((await DeviceMotionEvent.requestPermission()) === "granted") { window.addEventListener("devicemotion", onMotion); b.classList.add("d-none"); UI.toast("Shake to pull is on"); } } catch { UI.toast("Motion access was not allowed"); } });
    } else window.addEventListener("devicemotion", onMotion);
  }
  drawCard(); drawSaved(); stats();
})();
