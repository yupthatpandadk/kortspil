// Lærredet til at tegne på med fingeren. Bruges af Tegn og gæt på én og flere telefoner.
// En streg er { f: farve, p: [x, y, x, y …] } målt i lærredets bredde. { ryd: 1 } sletter alt før den.
const Laerred = {
  FARVER: [['#1c1c1c', 'Sort'], ['#e5343c', 'Rød'], ['#1f6fe0', 'Blå'], ['#2a9a3a', 'Grøn'], ['#ffc21f', 'Gul'], ['#8a5230', 'Brun']],
  c: null, g: null,

  palet: valgt => `<div class="palet">${Laerred.FARVER.map(([f, t], i) => `<button id="farve-${i}" data-do="farve" data-v="${i}" aria-label="${t}" aria-pressed="${valgt === i}" style="--f:${f}"></button>`).join('')}
    <button class="viskeknap" id="farve-9" data-do="farve" data-v="9" aria-label="Viskelæder" aria-pressed="${valgt === 9}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l6 6-9 10H7l-4-4z" fill="#ff9ab0" stroke="#0e2b52" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 10l6 6" stroke="#0e2b52" stroke-width="2"/></svg></button></div>
    <div class="par"><button class="knap hvid" id="stregvaek" data-do="stregvaek">Fortryd streg</button><button class="knap hvid" id="ryd" data-do="ryd">Slet alt</button></div>`,

  streg(st, fra = 0) {
    if (!this.g || !st.p) return;
    const g = this.g, b = this.c.clientWidth, p = st.p;
    g.strokeStyle = st.f === 9 ? '#fff' : (this.FARVER[st.f] || this.FARVER[0])[0];
    g.lineWidth = b * (st.f === 9 ? .08 : .017); g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(p[fra] * b, p[fra + 1] * b);
    if (p.length === 2) g.lineTo(p[0] * b + .01, p[1] * b);
    for (let i = fra + 2; i < p.length; i += 2) g.lineTo(p[i] * b, p[i + 1] * b);
    g.stroke();
  },
  tegnAlt(streger) {
    const c = this.c, d = devicePixelRatio || 1;
    if (!c) return;
    c.width = c.clientWidth * d; c.height = c.clientHeight * d;
    this.g = c.getContext('2d'); this.g.scale(d, d);
    this.g.fillStyle = '#fff'; this.g.fillRect(0, 0, c.clientWidth, c.clientHeight);
    streger.slice(streger.findLastIndex(x => x.ryd) + 1).forEach(st => this.streg(st));
  },
  // Kaldes efter hver tegning af skærmen. maa() siger, om man må tegne nu.
  efter(streger, { maa = () => false, farve, ny, mere, slut } = {}) {
    const c = this.c = document.getElementById('laerred');
    if (!c) { this.g = null; return; }
    this.tegnAlt(streger);
    if (!maa()) return;
    let nu = null;
    const pkt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width].map(v => Math.round(v * 1000) / 1000); };
    c.onpointerdown = e => {
      if (nu || !maa()) return;
      e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {}
      nu = { id: e.pointerId, st: { f: farve(), p: pkt(e) } };
      streger.push(nu.st); this.streg(nu.st); ny?.(nu.st);
    };
    c.onpointermove = e => {
      if (e.pointerId !== nu?.id || !maa()) return;
      const p = nu.st.p, n = p.length;
      for (const h of e.getCoalescedEvents?.() || [e]) { const [x, y] = pkt(h); if (Math.hypot(x - p.at(-2), y - p.at(-1)) > .004) p.push(x, y); }
      if (p.length > n) { this.streg(nu.st, n - 2); mere?.(p.slice(n)); }
    };
    c.onpointerup = c.onpointercancel = e => { if (e.pointerId === nu?.id) { nu = null; slut?.(); } };
  },
};
