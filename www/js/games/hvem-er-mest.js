{
const F = Faelles, ALLE = Object.values(MEST_KORT).flatMap(k => k.kort);
const pulje = s => s.kat.flatMap(k => MEST_KORT[k].kort);
// En hånd, der peger ind mod midten.
const peg = (x, y, v, f) => `<path transform="translate(${x} ${y}) rotate(${v}) scale(.78) translate(-52 -27)" d="M44 27V9a5 5 0 0 1 11 0v13h5a8 8 0 0 1 8 8v8a10 10 0 0 1-10 10H47a10 10 0 0 1-10-10v-6a7 7 0 0 1 7-5z" fill="${f}" stroke="#4a0f35" stroke-width="5" stroke-linejoin="round"/>`;
const forside = F.forside('Hvem er mest…?', peg(50, 80, 0, '#ffd84a') + peg(18, 30, 125, '#fff') + peg(82, 30, -125, '#7cd6ff') + '<text x="50" y="58" text-anchor="middle" font-size="30">?</text>');

const spil = s => {
  const r = s.log[s.i], inde = s.ark === 'gaet';
  return `<div class="side">${F.top(`Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
    <article class="hemmelig spm${s.ny ? ' ny' : ''}"><h1>${esc(s.bunke[s.i])}</h1></article>
    <div class="styring bund hoej">${r ? (inde ? '' : udfald(s, r)) : s.fase === 'tael' ? Taeller.vis
      : s.fase === 'svar' ? (inde ? '' : '<button class="knap" id="hvem" data-do="ark" data-v="gaet">Hvem fik flest fingre?</button><button class="link" id="om" data-do="tael">Tæl ned igen</button>')
      : `<p class="vaerdi">Vælg i hovedet, og peg alle sammen, når der står PEG.</p><button class="knap" id="tael" data-do="tael">Tæl ned</button><button class="link" id="skift" data-do="skift">Skift spørgsmål</button>`}</div></div>${popup(s, r)}`;
};
const udfald = (s, r) => F.udkom(s, r.pt ? { pt: 1, titel: `${esc(F.navn(s, r.m))} fik flest fingre`, tekst: `<p class="vaerdi">1 point til ${F.og(r.p.map(i => esc(F.navn(s, i))))}</p>`, naeste: 'Næste kort' }
  : { titel: 'I kunne ikke blive enige', tekst: '<p class="vaerdi">Ingen får point.</p>', naeste: 'Næste kort' });
const popup = (s, r) => {
  if (s.ark !== 'gaet') return '';
  if (r) return udfald(s, r);
  if (s.mest < 0) return F.pop(`<h2 id="arktitel">Hvem fik flest fingre?</h2><p class="losning">${esc(s.bunke[s.i])}</p>
    <div class="gaettere">${s.spillere.map((_, i) => `<button id="mest-${i}" data-do="mest" data-v="${i}">${esc(F.navn(s, i))}</button>`).join('')}</div>
    <button class="link" id="lige" data-do="lige">Det stod lige</button>`);
  const n = s.valgt.length;
  return F.pop(`<h2 id="arktitel">Hvem pegede på ${esc(F.navn(s, s.mest))}?</h2><p>De tænkte som flertallet og får point.</p>${F.vaelg(s)}
    <button class="knap" id="giv" data-do="giv" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Vælg mindst to' : 'Giv 1 point til hver'}</button><button class="link" id="omvalg" data-do="omvalg">Vælg en anden</button>`);
};
// Hvem har fået flest fingre i hele spillet?
const titel = s => {
  const n = s.spillere.map((_, i) => s.log.filter(r => r.m === i).length), max = Math.max(...n);
  return max ? `<p class="vaerdi">Flest gange i centrum: <b>${F.og(n.flatMap((v, i) => v === max ? [esc(F.navn(s, i))] : []))}</b> (${F.ental(max, 'gang', 'gange')})</p>` : '';
};
const REGLER = `<p>Hvem passer spørgsmålet bedst på? Få point, når du tænker som de fleste andre.</p>
  <h3>Sådan spiller I</h3><p>Læs spørgsmålet højt. Vælg én i hovedet, og sig det ikke. Tryk på “Tæl ned”, og peg alle sammen, når der står PEG. Du må godt pege på dig selv.</p>
  <h3>Point</h3><p>Alle, der pegede på den, som fik flest fingre, får 1 point. Står det lige, får ingen point.</p>
  <h3>Husk</h3><p>Det er for sjov. Er der et spørgsmål, nogen ikke har lyst til, så skift det.</p>`;
const nyt = s => { Object.assign(s, { skaerm: 'spil', fase: 'klar', mest: -1, valgt: [] }); if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]); };

App.register({
  id: 'hvem-er-mest', navn: 'Hvem er mest…?', tema: 'farvespil mest',
  beskrivelse: 'Peg på én gang, og få point for at være enige.',
  fakta: `3 til 8 personer, ${ALLE.length} spørgsmål`,
  forside: () => forside,
  igang: s => s.skaerm === 'spil' && `I er nået til kort ${s.i + 1} af ${s.bunke.length}`,
  start: () => F.start(3, MEST_KORT, { antal: 15, fase: 'klar' }),
  opdater: s => Taeller.opdater(s),
  vis: s => (s.skaerm === 'spil' ? spil(s) : s.skaerm === 'slut' ? F.slut(s, titel(s)) : F.opsaetning(s, {
    titel: 'Hvem er mest…?', min: 3, alle: MEST_KORT, kat: 'Spørgsmål', felter: F.felt('Længde', 'antal', [[10, 'Kort'], [15, 'Mellem'], [25, 'Lang']], s.antal, `${s.antal} spørgsmål.`) })) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    start(s) { Object.assign(s, { bunke: F.traek(s, pulje(s), s.antal), log: [], i: 0, ark: null }); nyt(s); F.vend(s); },
    skift(s) { const ny = F.andet(s, pulje(s)); if (ny) { s.bunke[s.i] = ny; nyt(s); App.say(ny); } },
    tael(s) { Taeller.start(s, 'PEG!'); },
    sagt(s) { s.fase = 'svar'; s.ark = 'gaet'; },
    ark(s, v) { Taeller.stop(s); s.ark = v; },
    mest(s, v) { s.mest = +v; s.valgt = []; },
    omvalg(s) { s.mest = -1; s.valgt = []; },
    lige(s) { s.log[s.i] = { p: [], pt: 0 }; },
    giv(s) { if (!s.log[s.i] && s.valgt.length > 1) s.log[s.i] = { p: [...s.valgt], pt: 1, m: s.mest }; },
    fortryd(s) { s.log.length = s.i; s.mest = -1; s.valgt = []; s.ark = 'gaet'; },
    videre(s) { if (F.naeste(s)) { nyt(s); F.vend(s); } },
  },
});
}
