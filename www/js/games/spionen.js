{
const F = Faelles, EMNER = Object.fromEntries(['steder', 'mad', 'dyr', 'ting', 'job'].map(k => [k, ORD_KORT[k]]));
const ANTAL = Object.values(EMNER).reduce((n, k) => n + k.kort.length, 0);
// Et kort er "emne:ord", så spionen kan få emnet at vide.
const pulje = s => s.kat.flatMap(k => EMNER[k].kort.map(o => `${k}:${o}`));
const del = s => { const [k, ord] = s.bunke[s.i].split(':'); return { emne: EMNER[k].navn, ord }; };

const forside = F.forside('Hvem er spionen?', `<path d="M20 46c10-8 50-8 60 0l12 5c-14 9-70 9-84 0z" fill="#b9c4f2"/><path d="M28 45c1-20 7-28 13-28 5 0 5 3 9 3s4-3 9-3c6 0 12 8 13 28-12 5-32 5-44 0z" fill="#dfe5fb"/><path d="M27 40c14 5 32 5 46 0v7c-14 5-32 5-46 0z" fill="#ff5a4d"/><circle cx="34" cy="68" r="12" fill="#fff" stroke="#0f1838" stroke-width="5"/><circle cx="66" cy="68" r="12" fill="#fff" stroke="#0f1838" stroke-width="5"/><path d="M46 66q4-3 8 0" fill="none" stroke="#0f1838" stroke-width="5"/><circle cx="38" cy="69" r="4.5" fill="#0f1838"/><circle cx="70" cy="69" r="4.5" fill="#0f1838"/>`);

const spil = s => {
  const { emne, ord } = del(s), r = s.log[s.i], top = F.top(`Runde ${s.i + 1} af ${s.bunke.length}`, 1);
  if (s.fase === 'raek') return `<div class="side">${top}
    <article class="hemmelig lukket${s.ny ? ' ny' : ''}"><p>Giv telefonen til</p><h1>${esc(F.navn(s, s.n))}</h1><p>De andre må ikke kigge med.</p></article>
    <div class="bund"><button class="knap" id="vis" data-do="vis">Vis mit ord</button></div></div>`;
  // De to kort ligner hinanden, så ingen kan se på afstand, hvem der er spionen.
  if (s.fase === 'se') return `<div class="side">${top}
    <article class="hemmelig">${s.n === s.spion ? `<p>Du er</p><h1>Spionen</h1><p>Emnet er ${esc(emne.toLowerCase())}. Lad, som om du kender ordet.</p>` : `<p>Ordet er</p><h1>${esc(ord)}</h1><p>Én af de andre er spion og kender ikke ordet.</p>`}</article>
    <div class="bund"><button class="knap" id="skjul" data-do="skjul">Skjul igen</button></div></div>`;
  return `<div class="side">${top}
    <article class="hemmelig snak"><h1>Find spionen</h1><p><b>${esc(F.navn(s, s.foerst))}</b> begynder og stiller en af de andre et spørgsmål om ordet.</p>
      <p>Den, der svarer, spørger den næste. Vær ikke for tydelig, for spionen lytter med.</p></article>
    <div class="styring bund">${r ? (s.ark === 'gaet' ? '' : udfald(s, r)) : s.ark === 'gaet' ? '' : `<button class="knap" id="hvem" data-do="ark" data-v="gaet">${s.anklaget < 0 ? 'Vi er klar til at stemme' : 'Gættede spionen ordet?'}</button>
      ${s.anklaget < 0 ? '<button class="link" id="igense" data-do="igense">Se ordene igen</button>' : ''}`}</div></div>${popup(s, r)}`;
};

const udfald = (s, r) => {
  const { ord } = del(s), spion = esc(F.navn(s, s.spion));
  const titel = r.pt === 2 ? `${spion} var spionen og slap væk` : r.p.includes(s.spion) ? `${spion} gættede ordet` : `${spion} er afsløret`;
  const faar = r.pt === 2 || r.p.includes(s.spion) ? `Spionen får ${r.pt} point` : 'Alle andre får 1 point';
  return F.udkom(s, { pt: r.pt, titel, tekst: `<p class="losning">Ordet var: ${esc(ord)}</p><p class="vaerdi">${faar}</p>`, naeste: 'Næste runde' });
};

const popup = (s, r) => {
  if (s.ark !== 'gaet') return '';
  if (r) return udfald(s, r);
  if (s.anklaget < 0) return F.pop(`<h2 id="arktitel">Hvem fik flest stemmer?</h2><p>Peg alle sammen på én gang. Står det lige, så stem igen.</p>
    <div class="gaettere">${s.spillere.map((_, i) => `<button id="anklag-${i}" data-do="anklag" data-v="${i}">${esc(F.navn(s, i))}</button>`).join('')}</div>`);
  return F.pop(`<h2 id="arktitel">I fandt spionen!</h2><p class="losning">${esc(F.navn(s, s.spion))} har ét forsøg til at gætte ordet.</p>
    <p>Lad spionen gætte højt, og se så, om det passer: <button type="button" class="slor" id="slor" data-do="slor">${s.slor ? esc(del(s).ord) : 'Vis ordet'}</button></p>
    <div class="gaettere"><button id="gaet-1" data-do="spiongaet" data-v="1">Rigtigt</button><button id="gaet-0" data-do="spiongaet" data-v="0">Forkert</button></div>
    <button class="link" id="omstem" data-do="omstem">Stem igen</button>`);
};

const REGLER = `<p>Alle får det samme ord at se, undtagen spionen. Find ud af, hvem det er.</p>
  <h3>Sådan spiller I</h3><p>Send telefonen rundt, så alle ser deres kort i hemmelighed. Spionen får kun emnet at vide.</p>
  <p>Stil så hinanden spørgsmål om ordet, for eksempel “Hvornår var du der sidst?”. Spørg sådan, at I kan høre, hvem der kender ordet, uden at røbe det for spionen.</p>
  <h3>Afstemning</h3><p>Når I er klar, peger alle på én gang på den, de tror er spionen.</p>
  <h3>Point</h3><p>Peger I på den forkerte, får spionen 2 point. Finder I spionen, må spionen gætte på ordet: Er det rigtigt, får spionen 1 point. Ellers får alle andre 1 point.</p>`;

const nyt = s => {
  Object.assign(s, { skaerm: 'spil', fase: 'raek', n: 0, anklaget: -1, slor: false, spion: Math.floor(Math.random() * s.spillere.length), foerst: Math.floor(Math.random() * s.spillere.length) });
  if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]);
  F.vend(s);
};
let ses = false; // et kort, der er vendt, bliver lukket, hvis appen åbnes igen

App.register({
  id: 'spionen', navn: 'Hvem er spionen?', tema: 'farvespil spion',
  beskrivelse: 'Alle kender ordet undtagen én. Find spionen.',
  fakta: `4 til 8 personer, ${ANTAL} ord`,
  forside: () => forside,
  igang: s => s.skaerm === 'spil' && `I er nået til runde ${s.i + 1} af ${s.bunke.length}`,
  start: () => F.start(4, EMNER, { antal: 5, raekke: 'Runde' }),
  opdater: s => { if (s.fase === 'se' && !ses) s.fase = 'raek'; },
  vis: s => (s.skaerm === 'spil' ? spil(s) : s.skaerm === 'slut' ? F.slut(s) : F.opsaetning(s, {
    titel: 'Hvem er spionen?', min: 4, alle: EMNER, felter: F.felt('Runder', 'antal', [[3, '3'], [5, '5'], [8, '8']], s.antal, 'Der er en ny spion i hver runde.') })) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    start(s) { Object.assign(s, { bunke: F.traek(s, pulje(s), s.antal), log: [], i: 0, ark: null }); nyt(s); },
    vis(s) { if (F.roligt()) { s.fase = 'se'; ses = true; } },
    skjul(s) {
      if (!F.roligt()) return;
      ses = false;
      if (++s.n < s.spillere.length) { s.fase = 'raek'; F.vend(s); } else s.fase = 'snak';
    },
    igense(s) { Object.assign(s, { fase: 'raek', n: 0 }); },
    anklag(s, v) { s.anklaget = +v; if (+v !== s.spion) s.log[s.i] = { p: [s.spion], pt: 2 }; },
    slor(s) { s.slor = true; },
    spiongaet(s, v) { s.log[s.i] = { p: v === '1' ? [s.spion] : s.spillere.map((_, i) => i).filter(i => i !== s.spion), pt: 1 }; },
    omstem(s) { s.anklaget = -1; s.slor = false; },
    fortryd(s) { s.log.length = s.i; s.anklaget = -1; s.slor = false; s.ark = 'gaet'; },
    videre(s) { if (F.naeste(s)) nyt(s); },
  },
});
}
