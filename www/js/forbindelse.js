// Forbindelsen til serveren, når I spiller på flere telefoner. Finder selv adressen og forbinder igen, hvis nettet ryger.
const Forbindelse = {
  // Her står serverens adresse, skrevet baglæns i base64, så den ikke kan læses direkte. Det skjuler den, men er ikke en lås. Filen kan rettes på GitHub, uden at appen skal installeres igen.
  ADRESSEFIL: 'https://raw.githubusercontent.com/yupthatpandadk/kortspil/main/server.json',
  ws: null, forsoeg: 0, sidst: 0, ur: 0, vil: null, status: 'lukket', modtag: null, aendret: null,

  rens(t) {
    t = String(t || '').trim(); if (!t) return '';
    try { const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`); return u.origin; } catch { return ''; }
  },
  async hent(url) {
    const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw 0;
    return r.json();
  },
  // 1: siden kommer selv fra serveren. 2: en adresse, man har skrevet. 3: adressen på GitHub.
  async find(egen) {
    const app = window.capacitorExports?.Capacitor.isNativePlatform();
    if (!app && /^https?:$/.test(location.protocol)) try { if ((await this.hent('/kortspil.json')).kortspil) return location.origin; } catch {}
    if (egen) return egen;
    try { return this.rens(atob([...((await this.hent(this.ADRESSEFIL)).a || '')].reverse().join(''))); } catch { return null; } // null: kunne ikke spørge
  },

  saet(st) { if (this.status !== st) { this.status = st; this.aendret?.(); } },
  // hilsen() giver den besked, der sendes først, hver gang der er forbindelse.
  aabn(adresse, hilsen) {
    this.luk(); this.vil = { adresse, hilsen }; this.forsoeg = 0; this.saet('forbinder'); this.prov();
  },
  prov() {
    clearTimeout(this.ur);
    if (!this.vil) return;
    const v = this.vil; let ws;
    try { ws = this.ws = new WebSocket(`${v.adresse.replace(/^http/, 'ws')}/ws`); } catch { this.igen(); return; }
    this.sidst = Date.now();
    const vent = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => { clearTimeout(vent); if (this.ws !== ws) return ws.close(); this.sidst = Date.now(); ws.send(JSON.stringify(v.hilsen())); };
    ws.onmessage = e => {
      if (this.ws !== ws) return;
      this.sidst = Date.now();
      const m = JSON.parse(e.data);
      if (m.t !== 'p') { this.forsoeg = 0; this.saet('aaben'); this.modtag?.(m); }
    };
    ws.onclose = () => { clearTimeout(vent); if (this.ws === ws) { this.ws = null; this.igen(); } };
  },
  igen() {
    if (!this.vil) return;
    this.forsoeg++; this.saet('forbinder');
    clearTimeout(this.ur); this.ur = setTimeout(() => this.prov(), Math.min(8000, 400 * 2 ** this.forsoeg));
  },
  // Telefonen er tændt igen: tjek straks i stedet for at vente.
  vaagn() {
    if (!this.vil) return;
    if (!this.ws) { this.forsoeg = 0; this.prov(); } else if (Date.now() - this.sidst > 20000) this.ws.close();
  },
  send(m) { if (this.ws?.readyState === 1) { this.ws.send(JSON.stringify(m)); return true; } return false; },
  luk() { this.vil = null; clearTimeout(this.ur); const ws = this.ws; this.ws = null; ws?.close(); this.saet('lukket'); },
};
addEventListener('visibilitychange', () => { if (!document.hidden) Forbindelse.vaagn(); });
addEventListener('online', () => Forbindelse.vaagn());
setInterval(() => { if (Forbindelse.ws && Date.now() - Forbindelse.sidst > 40000) Forbindelse.ws.close(); }, 5000);
