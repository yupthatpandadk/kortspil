{
const F = Faelles, EMNER = Object.fromEntries(['dyr', 'mad', 'ting', 'steder', 'handling', 'scene'].map(k => [k, ORD_KORT[k]]));
const ALLE = Object.values(EMNER).flatMap(k => k.kort);
const pulje = s => s.kat.flatMap(k => EMNER[k].kort);
const FARVER = [['#1c1c1c', 'Sort'], ['#e5343c', 'Rød'], ['#1f6fe0', 'Blå'], ['#2a9a3a', 'Grøn'], ['#ffc21f', 'Gul'], ['#8a5230', 'Brun']];
const tegner = s => s.i % s.spillere.length;

const forside = F.forside('Tegn og gæt', '<path d="M10 80c14-30 22 10 34-10s12-22 20-6 12 14 26 2" fill="none" stroke="#e5343c" stroke-width="6" stroke-linecap="round"/><g transform="rotate(38 60 40)" stroke="#0e2b52" stroke-width="4.5" stroke-linejoin="round"><path d="M50 12h20v48H50z" fill="#ffd84a"/><path d="M50 12h20V6a5 5 0 0 0-5-5H55a5 5 0 0 0-5 5z" fill="#ff9ab0"/><path d="M50 60h20L60 80z" fill="#fff"/><path d="M57 74h6l-3 6z" fill="#0e2b52"/></g>');

const spil = s => {
  const n = esc(F.navn(s, tegner(s))), r = s.log[s.i], ord = esc(s.bunke[s.i]), inde = s.ark === 'gaet', top = F.top(`Tegning ${s.i + 1} af ${s.bunke.length}`, 1);
  if (s.fase === 'klar') return `<div class="side">${top}<article class="hemmelig lukket${s.ny ? ' ny' : ''}"><p>Giv telefonen til</p><h1>${n}</h1><p>Du skal tegne. De andre må ikke se ordet.</p></article>
    <div class="bund"><button class="knap" id="vis" data-do="vis">Vis ordet</button></div></div>`;
  if (s.fase === 'se') return `<div class="side">${top}<article class="hemmelig"><p>Tegn</p><h1 class="${s.bunke[s.i].length > 20 ? 'lang' : ''}">${ord}</h1><p>Husk ordet. Det forsvinder, når du begynder.</p></article>
    <div class="bund"><button class="knap" id="begynd" data-do="begynd">Begynd at tegne <small>${s.tid} sekunder</small></button><button class="link" id="skift" data-do="skift">Et andet ord</button></div></div>`;
  const pause = s.fase === 'tegn' && !s.gaar && !s.ark;
  return `<div class="side tegneside">${top}${s.fase === 'tegn' ? Ur.vis(s) : ''}
    <div class="laerred"><canvas id="laerred" aria-label="Tegning af ${n}"></canvas>${pause ? '<button class="knap" id="fortsaet" data-do="fortsaet">Fortsæt</button>' : ''}</div>
    ${s.fase === 'tegn' ? `<div class="palet">${FARVER.map(([f, t], i) => `<button id="farve-${i}" data-do="farve" data-v="${i}" aria-label="${t}" aria-pressed="${s.farve === i}" style="--f:${f}"></button>`).join('')}
        <button class="viskeknap" id="farve-9" data-do="farve" data-v="9" aria-label="Viskelæder" aria-pressed="${s.farve === 9}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l6 6-9 10H7l-4-4z" fill="#ff9ab0" stroke="#0e2b52" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 10l6 6" stroke="#0e2b52" stroke-width="2"/></svg></button></div>
      <div class="par"><button class="knap hvid" id="stregvaek" data-do="stregvaek">Fortryd streg</button><button class="knap hvid" id="ryd" data-do="ryd">Slet alt</button></div>
      <div class="bund"><button class="knap" id="hvem" data-do="ark" data-v="gaet">Den er gættet!</button></div>`
      : `<div class="styring bund">${inde ? '' : r ? udfald(s, r) : '<button class="knap" id="hvem" data-do="ark" data-v="gaet">Hvem gættede den?</button>'}</div>`}</div>${popup(s, r)}`;
};
const udfald = (s, r) => F.udkom(s, { pt: r.pt, titel: r.pt ? `${esc(F.navn(s, r.p[0]))} gættede den` : 'Ingen gættede den',
  tekst: `<p class="losning">Ordet var: ${esc(s.bunke[s.i])}</p>${r.pt ? `<p class="vaerdi">1 point til ${F.og(r.p.map(i => esc(F.navn(s, i))))}</p>` : ''}`, naeste: 'Næste tegning' });
const popup = (s, r) => {
  if (s.ark !== 'gaet') return '';
  if (r) return udfald(s, r);
  return F.pop(`<h2 id="arktitel">${s.rest > 0 ? 'Hvem gættede den?' : 'Tiden er gået'}</h2><p>${s.rest > 0 ? 'Uret står stille, mens I vælger.' : 'Nåede nogen at gætte den?'}</p>
    <div class="gaettere">${s.spillere.map((_, i) => i === tegner(s) ? '' : `<button id="point-${i}" data-do="point" data-v="${i}">${esc(F.navn(s, i))}</button>`).join('')}</div>
    <button class="link" id="ingen" data-do="point" data-v="-1">Ingen gættede den</button>`);
};

const REGLER = `<p>Tegn ordet med en finger, og få de andre til at gætte det.</p>
  <h3>Sådan spiller I</h3><p>Den, der skal tegne, ser ordet alene. Læg så telefonen, så alle kan se tegningen blive til. De andre gætter højt, så meget de vil.</p>
  <h3>Det må du ikke</h3><p>Du må ikke tegne bogstaver eller tal, og du må ikke tale eller mime.</p>
  <h3>Point</h3><p>Den, der gætter først, får 1 point. Den, der tegnede, får også 1 point.</p>`;

// Stregerne ligger i tilstanden som { f: farve, p: [x, y, x, y …] } målt i lærredets bredde. { ryd: 1 } sletter alt før den.
let c, g;
const streg = (s, st, fra = 0) => {
  const b = c.clientWidth, p = st.p;
  g.strokeStyle = g.fillStyle = st.f === 9 ? '#fff' : FARVER[st.f][0];
  g.lineWidth = b * (st.f === 9 ? .08 : .017); g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(p[fra] * b, p[fra + 1] * b);
  if (p.length === 2) g.lineTo(p[0] * b + .01, p[1] * b);
  for (let i = fra + 2; i < p.length; i += 2) g.lineTo(p[i] * b, p[i + 1] * b);
  g.stroke();
};
const efter = s => {
  c = document.getElementById('laerred');
  if (!c) return;
  const d = devicePixelRatio || 1;
  c.width = c.clientWidth * d; c.height = c.clientHeight * d;
  g = c.getContext('2d'); g.scale(d, d);
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.clientWidth, c.clientHeight);
  s.streger.slice(s.streger.findLastIndex(x => x.ryd) + 1).forEach(st => streg(s, st));
  if (s.fase !== 'tegn' || !s.gaar) return;
  let nu = null;
  const pkt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width].map(v => Math.round(v * 1000) / 1000); };
  c.onpointerdown = e => { if (nu || !s.gaar) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} nu = { id: e.pointerId, st: { f: s.farve, p: pkt(e) } }; s.streger.push(nu.st); streg(s, nu.st); };
  c.onpointermove = e => {
    if (e.pointerId !== nu?.id) return;
    const p = nu.st.p, foer = p.length - 2;
    for (const h of e.getCoalescedEvents?.() || [e]) { const [x, y] = pkt(h); if (Math.hypot(x - p.at(-2), y - p.at(-1)) > .004) p.push(x, y); }
    if (p.length - 2 > foer) streg(s, nu.st, foer);
  };
  c.onpointerup = c.onpointercancel = e => { if (e.pointerId === nu?.id) { nu = null; App.save(); } };
};
addEventListener('resize', () => { if (App.game()?.id === 'tegn-og-gaet' && document.getElementById('laerred')) efter(App.now()); });

const nyt = s => {
  Object.assign(s, { skaerm: 'spil', fase: 'klar', streger: [], farve: 0, rest: s.tid, gaar: false });
  if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]);
};
let ses = false; // et ord, der er vist, bliver skjult, hvis appen åbnes igen

App.register({
  id: 'tegn-og-gaet', navn: 'Tegn og gæt', tema: 'farvespil tegn',
  beskrivelse: 'Tegn med fingeren, mens de andre gætter.',
  fakta: `3 til 8 personer, ${ALLE.length} ord`,
  forside: () => forside,
  igang: s => s.skaerm === 'spil' && `I er nået til tegning ${s.i + 1} af ${s.bunke.length}`,
  start: () => F.start(3, EMNER, { antal: 2, tid: 90, raekke: 'Tegning' }),
  opdater: s => { Ur.opdater(s); if (s.fase === 'se' && !ses) s.fase = 'klar'; },
  efter,
  vis: s => (s.skaerm === 'spil' ? spil(s) : s.skaerm === 'slut' ? F.slut(s) : F.opsaetning(s, {
    titel: 'Tegn og gæt', min: 3, alle: EMNER, kat: 'Hvad skal I tegne?', felter: F.felt('Tid', 'tid', [[60, '60 sek.'], [90, '90 sek.'], [120, '2 min.']], s.tid)
      + F.felt('Tegninger til hver', 'antal', [[1, '1'], [2, '2'], [3, '3']], s.antal, `${s.antal * s.spillere.length} tegninger i alt.`) })) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    tid(s, v) { s.tid = +v; },
    start(s) { Object.assign(s, { bunke: F.traek(s, pulje(s), s.antal * s.spillere.length), log: [], i: 0, ark: null }); nyt(s); F.vend(s); },
    vis(s) { if (F.roligt()) { s.fase = 'se'; ses = true; } },
    skift(s) { const ny = F.andet(s, pulje(s)); if (ny) { s.bunke[s.i] = ny; s.set.push(ny); } },
    begynd(s) { if (!F.roligt()) return; ses = false; s.fase = 'tegn'; Ur.start(s); scrollTo(0, 0); },
    fortsaet(s) { Ur.start(s); },
    farve(s, v) { s.farve = +v; },
    stregvaek(s) { s.streger.pop(); },
    ryd(s) { if (s.streger.length && !s.streger.at(-1).ryd) s.streger.push({ ryd: 1 }); },
    tidsup(s) { s.fase = 'svar'; s.ark = 'gaet'; },
    point(s, v) { if (s.log[s.i] || !F.roligt(0)) return; s.fase = 'svar'; s.gaar = false; s.log[s.i] = +v < 0 ? { p: [], pt: 0 } : { p: [+v, tegner(s)], pt: 1 }; },
    videre(s) { if (F.naeste(s)) { nyt(s); F.vend(s); } },
  },
});
}
