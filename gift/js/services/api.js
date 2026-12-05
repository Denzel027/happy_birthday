/* Service layer. Every method is async and returns plain data, so a backend can replace the
   localStorage bodies later (e.g. `return fetch('/api/songs').then(r => r.json())`) without touching pages. */
window.Api = (() => {
  const P = APP_CONFIG.STORAGE_PREFIX;
  const read = (k, d) => { try { const v = localStorage.getItem(P + k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch { return false; } };
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const today = () => new Date().toISOString().slice(0, 10);

  return {
    /* profile */
    async getProfile() { return { name: APP_CONFIG.HER_NAME, ...read("profile", {}) }; },
    async saveProfile(p) { write("profile", p); return p; },

    /* songs */
    async getSongs() { return [...MOCK.songs, ...read("songs", [])].map((s) => ({ ...s, fav: !!read("favs", {})[s.id] })); },
    async addSong(s) { const list = read("songs", []); const song = { ...s, id: uid("u"), custom: true }; list.push(song); if (!write("songs", list)) throw new Error("storage"); return song; },
    async removeSong(id) { write("songs", read("songs", []).filter((s) => s.id !== id)); },
    async toggleFavorite(id) { const f = read("favs", {}); f[id] = !f[id]; write("favs", f); return f[id]; },

    /* photos */
    async getPhotos() { return [...MOCK.photos, ...read("photos", [])]; },
    async addPhoto(p) { const list = read("photos", []); const photo = { ...p, id: uid("u"), frame: ["white", "pink", "black"][list.length % 3], custom: true }; list.push(photo); if (!write("photos", list)) throw new Error("storage"); return photo; },
    async removePhoto(id) { write("photos", read("photos", []).filter((p) => p.id !== id)); },

    /* verses */
    async getVerses() { return [...MOCK.verses, ...read("verses", [])]; },
    async addVerse(v) { const list = read("verses", []); const verse = { ...v, id: uid("u"), custom: true }; list.push(verse); write("verses", list); write("bag", []); return verse; },
    async pullVerse() { // random, never repeats until every verse has been drawn
      const all = await this.getVerses(); let bag = read("bag", []).filter((id) => all.some((v) => v.id === id));
      if (!bag.length) { bag = all.map((v) => v.id).sort(() => Math.random() - 0.5); const last = read("last", null); if (bag[0] === last && bag.length > 1) bag.push(bag.shift()); }
      const id = bag.shift(); write("bag", bag); write("last", id);
      const pulls = read("pulls", { d: today(), n: 0 }); if (pulls.d !== today()) { pulls.d = today(); pulls.n = 0; } pulls.n++; write("pulls", pulls);
      return all.find((v) => v.id === id);
    },
    async getPullStats() { const all = await this.getVerses(); const p = read("pulls", { d: today(), n: 0 }); return { total: all.length, today: p.d === today() ? p.n : 0 }; },
    async getSavedVerses() { const ids = read("saved", []); const all = await this.getVerses(); return ids.map((id) => all.find((v) => v.id === id)).filter(Boolean); },
    async toggleSavedVerse(id) { let s = read("saved", []); const on = !s.includes(id); s = on ? [...s, id] : s.filter((x) => x !== id); write("saved", s); return on; },
    isSaved(id) { return read("saved", []).includes(id); }
  };
})();
