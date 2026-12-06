(() => {
  const { esc, ic } = UI; const $ = (s) => document.querySelector(s);
  let songs = [], i = 0, playing = false, t = 0, dur = 210, timer = null, audio = null;
  let spApi = null, ctrl = null, spMode = false, wantPlay = false, ended = false;
  const covers = {};
  const SPOT = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|episode|album|playlist)\/([A-Za-z0-9]+)/;
  const spUri = (l) => { const m = SPOT.exec(l || ""); return m ? `spotify:${m[1]}:${m[2]}` : null; };
  window.onSpotifyIframeApiReady = (api) => { spApi = api; if (spMode) mountSpotify(); };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function drawList() {
    $("#trackList").innerHTML = songs.map((s, k) => `<li class="track ${k === i ? "is-current" : ""}">
      <button type="button" class="track-main" data-k="${k}" aria-label="Play ${esc(s.title)} by ${esc(s.artist)}" ${k === i ? 'aria-current="true"' : ""}>
        <span class="track-num">${k + 1}</span><span class="track-text"><strong>${esc(s.title)}</strong><small>${esc(s.artist)}</small><em>${esc(s.memory)}</em></span></button>
      <button type="button" class="icon-btn ${s.fav ? "is-on" : ""}" data-fav="${s.id}" aria-pressed="${!!s.fav}" aria-label="Favorite ${esc(s.title)}">${ic("heart")}</button>
      ${s.custom ? `<button type="button" class="icon-btn" data-del="${s.id}" aria-label="Remove ${esc(s.title)}">${ic("trash")}</button>` : ""}</li>`).join("");
  }
  function drawNow() {
    const s = songs[i]; if (!s) return;
    $("#npTitle").textContent = s.title; $("#npMeta").textContent = `${s.artist} · ${s.memory}`;
    $("#npFav").classList.toggle("is-on", !!s.fav); $("#npFav").setAttribute("aria-pressed", !!s.fav);
    const link = $("#npLink"); link.classList.toggle("d-none", !s.link); if (s.link) link.href = s.link;
  }
  function drawPlay() {
    $("#npPlay").innerHTML = ic(playing ? "pause" : "play", "ic-lg"); $("#npPlay").setAttribute("aria-label", playing ? "Pause" : "Play");
    $("#vinyl").classList.toggle("spinning", playing);
  }
  function drawTime() { $("#npSeek").value = dur ? (t / dur) * 100 : 0; $("#npTime").textContent = `${fmt(t)} / ${fmt(dur)}`; }
  function mountSpotify() {
    const s = songs[i], uri = spUri(s && s.link); if (!uri || !spApi) return;
    if (ctrl) { ctrl.loadUri(uri); if (wantPlay) setTimeout(() => ctrl && ctrl.play(), 400); return; }
    if (mountSpotify.busy) return; mountSpotify.busy = true;
    spApi.createController($("#spEmbed"), { uri, width: "100%", height: 80 }, (c) => {
      ctrl = c; mountSpotify.busy = false;
      const now = spUri(songs[i] && songs[i].link); if (now && now !== uri) c.loadUri(now);
      c.addListener("playback_update", (e) => onSpotify(e.data));
      c.addListener("ready", () => { if (wantPlay) c.play(); });
    });
  }
  function onSpotify(d) {
    if (!spMode || !d) return;
    playing = !d.isPaused; t = (d.position || 0) / 1000; if (d.duration) dur = d.duration / 1000;
    drawTime(); drawPlay();
    if (d.isPaused && d.duration && d.position >= d.duration - 500 && !ended) { ended = true; load(i + 1, true); }
  }
  async function cover(link) {
    if (link in covers) return covers[link];
    try { const r = await fetch("https://open.spotify.com/oembed?url=" + encodeURIComponent(link)); covers[link] = (await r.json()).thumbnail_url || null; } catch { covers[link] = null; }
    return covers[link];
  }
  function drawCover(s, idx) {
    const lbl = $(".vinyl-label"), card = $(".now-playing");
    lbl.classList.remove("has-cover"); lbl.style.backgroundImage = "";
    card.classList.remove("has-bg"); card.style.removeProperty("--np-cover");
    if (!spMode) return;
    cover(s.link).then((u) => {
      if (!u || idx !== i) return;
      lbl.style.backgroundImage = `url("${u}")`; lbl.classList.add("has-cover");
      card.style.setProperty("--np-cover", `url("${u}")`); card.classList.add("has-bg");
    });
  }
  function load(k, auto) {
    stopTimer(); if (audio) { audio.pause(); audio = null; }
    i = (k + songs.length) % songs.length; t = 0; dur = 210; const s = songs[i];
    spMode = !!spUri(s.link); ended = false; wantPlay = !!auto;
    $("#spWrap").classList.toggle("d-none", !spMode);
    if (!spMode && ctrl) ctrl.pause();
    if (spMode) { mountSpotify(); drawCover(s, i); } else drawCover(s, i);
    if (!spMode && s.audio) { audio = new Audio(s.audio); audio.addEventListener("loadedmetadata", () => { dur = audio.duration; drawTime(); }); audio.addEventListener("ended", () => load(i + 1, true)); audio.addEventListener("timeupdate", () => { t = audio.currentTime; drawTime(); }); }
    drawList(); drawNow(); drawTime();
    if (spMode) { playing = false; drawPlay(); } else setPlaying(!!auto);
  }
  function stopTimer() { clearInterval(timer); timer = null; }
  function setPlaying(on) {
    playing = on; stopTimer();
    if (audio) { on ? audio.play().catch(() => { playing = false; drawPlay(); }) : audio.pause(); }
    else if (on) timer = setInterval(() => { t += 1; if (t >= dur) return load(i + 1, true); drawTime(); }, 1000);
    drawPlay();
  }
  async function refresh(keepId) { songs = await Api.getSongs(); i = Math.max(0, songs.findIndex((s) => s.id === keepId)); drawList(); drawNow(); }

  document.addEventListener("click", async (e) => {
    const m = e.target.closest(".track-main"); if (m) return load(+m.dataset.k, true);
    const f = e.target.closest("[data-fav]"); if (f) { await Api.toggleFavorite(f.dataset.fav); return refresh(songs[i].id); }
    const d = e.target.closest("[data-del]"); if (d) { const cur = songs[i].id; await Api.removeSong(d.dataset.del); await refresh(cur === d.dataset.del ? songs[0].id : cur); if (cur === d.dataset.del) load(0, false); UI.toast("Song removed"); }
  });
  $("#npPlay").addEventListener("click", () => {
    if (spMode) { wantPlay = !playing; if (ctrl) ctrl.togglePlay(); else UI.toast("Spotify player is still loading"); return; }
    setPlaying(!playing);
  });
  $("#npNext").addEventListener("click", () => load(i + 1, playing));
  $("#npFav").addEventListener("click", async () => { await Api.toggleFavorite(songs[i].id); refresh(songs[i].id); });
  $("#npSeek").addEventListener("input", (e) => { t = (e.target.value / 100) * dur; if (audio) audio.currentTime = t; if (spMode && ctrl) ctrl.seek(t); drawTime(); });

  const form = $("#addSongForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); form.classList.add("was-validated"); if (!form.checkValidity()) return;
    try {
      const s = await Api.addSong({ title: $("#songTitle").value.trim(), artist: $("#songArtist").value.trim(), memory: $("#songMemory").value.trim() || "a song that makes me think of you", link: $("#songLink").value.trim(), audio: "" });
      form.reset(); form.classList.remove("was-validated"); bootstrap.Modal.getInstance($("#addSongModal")).hide(); await refresh(s.id); load(i, false); UI.toast("Song added");
    } catch { UI.toast("Could not save the song (storage full?)"); }
  });
  Api.getSongs().then((l) => { songs = l; load(0, false); });
})();
