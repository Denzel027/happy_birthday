(() => {
  const { esc, ic } = UI; const $ = (s) => document.querySelector(s);
  let photos = [];
  const tile = (i, ratio, tilt = "") => { const p = photos[i]; return `<div class="ratio ${ratio}"><button type="button" class="ph-tile frame-${p.frame} ${tilt}" data-idx="${i}" aria-label="Open photo: ${esc(p.caption)}"><img src="${esc(p.src)}" alt="${esc(p.alt || p.caption)}" loading="lazy" ${p.custom ? "" : `data-asset="${esc(p.src.split("/").pop())}"`}><span class="cap">${esc(p.caption)}</span></button></div>`; };
  const add = (ratio) => `<div class="ratio ${ratio}"><button type="button" class="ph-add" data-bs-toggle="modal" data-bs-target="#addPhotoModal">${ic("plus", "ic-lg")}<span>add her photo</span></button></div>`;

  function render() {
    $("#bentoMobile").innerHTML = `<div class="d-flex flex-column gap-2">
      <div class="row g-2"><div class="col-8">${tile(0, "ratio-1x1", "tilt-l")}</div><div class="col-4 d-flex flex-column gap-2">${tile(1, "ratio-1x1", "tilt-r")}${tile(2, "ratio-1x1")}</div></div>
      <div class="row g-2"><div class="col-4">${tile(3, "r-tall-m")}</div><div class="col-8 d-flex flex-column gap-2">${tile(4, "r-wide-m", "tilt-l")}<div class="row g-2"><div class="col-6">${tile(5, "r-port")}</div><div class="col-6">${tile(6, "r-port", "tilt-r")}</div></div></div></div>
      <div class="row g-2"><div class="col-6">${tile(7, "r-b8")}</div><div class="col-6">${add("r-b8")}</div></div></div>`;
    $("#bentoDesktop").innerHTML = `<div class="d-flex flex-column gap-3">
      <div class="row g-3"><div class="col-4">${tile(0, "ratio-1x1", "tilt-l")}</div>
        <div class="col-5 d-flex flex-column gap-3"><div class="row g-3"><div class="col-6">${tile(1, "r-d-s", "tilt-r")}</div><div class="col-6">${tile(2, "r-d-s")}</div></div>${tile(4, "r-d-w", "tilt-l")}</div>
        <div class="col-3">${tile(3, "r-d-t", "tilt-r")}</div></div>
      <div class="row g-3"><div class="col-3">${tile(7, "r-d-r")}</div><div class="col-3">${tile(5, "r-d-r", "tilt-r")}</div><div class="col-3">${tile(6, "r-d-r", "tilt-l")}</div><div class="col-3">${add("r-d-r")}</div></div></div>`;
    const extra = photos.slice(8);
    $("#moreWrap").classList.toggle("d-none", !extra.length);
    $("#morePhotos").innerHTML = extra.map((p, k) => `<div class="col-6 col-md-4 col-lg-3 position-relative">${tile(k + 8, "ratio-1x1")}<button type="button" class="btn btn-sm btn-kuromi photo-remove" data-remove="${p.id}" aria-label="Remove photo ${esc(p.caption)}">${ic("trash")}</button></div>`).join("");
  }
  async function load() { photos = await Api.getPhotos(); render(); }

  // lightbox
  let cur = 0; const lbEl = $("#lightbox"), lb = bootstrap.Modal.getOrCreateInstance(lbEl);
  function show(i) { cur = (i + photos.length) % photos.length; const p = photos[cur]; $("#lbImg").src = p.src; $("#lbImg").alt = p.alt || p.caption; $("#lbCap").textContent = p.caption; $("#lbCount").textContent = `${cur + 1} / ${photos.length}`; }
  const open = (i) => { show(i); lb.show(); };
  document.addEventListener("click", async (e) => {
    const t = e.target.closest(".ph-tile"); if (t) return open(+t.dataset.idx);
    const rm = e.target.closest("[data-remove]"); if (rm) { await Api.removePhoto(rm.dataset.remove); await load(); UI.toast("Photo removed"); }
  });
  $("#openGallery").addEventListener("click", () => open(0));
  $("#lbPrev").addEventListener("click", () => show(cur - 1)); $("#lbNext").addEventListener("click", () => show(cur + 1));
  lbEl.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });

  // add photo
  const form = $("#addPhotoForm"), err = $("#addPhotoError");
  function shrink(file) { return new Promise((res, rej) => { const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const k = Math.min(1, 1100 / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.8)); }; im.src = fr.result; }; fr.readAsDataURL(file); }); }
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); err.classList.add("d-none"); const f = $("#photoFile").files[0];
    form.classList.add("was-validated"); if (!form.checkValidity() || !f) return;
    try {
      const src = await shrink(f); const caption = $("#photoCaption").value.trim() || "new memory";
      await Api.addPhoto({ src, caption, alt: caption }); form.reset(); form.classList.remove("was-validated");
      bootstrap.Modal.getInstance($("#addPhotoModal")).hide(); await load(); UI.toast("Photo added");
    } catch { err.textContent = "Could not save this photo. Try a smaller image (browser storage may be full)."; err.classList.remove("d-none"); }
  });
  load();
})();
