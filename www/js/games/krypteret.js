{
const F = Faelles;
const ALLE = Object.values(KRYPT_KORT).flatMap(k => k.kort);
const kort = id => ALLE.find(k => k[0] === id);
const pulje = s => s.kat.flatMap(k => KRYPT_KORT[k].kort.map(c => c[0]));
// Nye kategorier slås selv til, hvis man i forvejen spiller med alle de gamle.
const opdater = s => {
  const alle = Object.keys(KRYPT_KORT), kendt = s.kendt || ['mad', 'hverdag', 'danmark', 'ordsprog'];
  if (kendt.length === alle.length) return;
  if (kendt.every(k => s.kat.includes(k))) s.kat.push(...alle.filter(k => !kendt.includes(k)));
  s.kendt = alle;
};
const antalKort = s => Math.min(s.antal, pulje(s).length);
const point = s => s.hint ? 1 : 2;

const tale = `<svg class="tale" viewBox="0 0 48 40" aria-hidden="true"><path d="M17 4C8 4 3 10 3 18c0 6 3 9 4 12v6h14v-5h5c3 0 4-2 4-4v-5l3-1-3-7C29 8 25 4 17 4z" fill="currentColor"/><path d="M37 17l7-4M38 22h7M37 27l7 4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
const forside = `<span class="kryptbunke"><b>Kry<br>pte<br>ret</b><span>${tale}</span></span>`;

const opsaetning = s => `<div class="side">${F.top('')}<h1 class="krypttitel">Krypteret</h1>
  <form class="panel">
    ${F.spillere(s, 2, 'Hvem spiller?')}
    ${F.kategorier(s, KRYPT_KORT, 'Kort')}
    <fieldset><legend>Længde</legend>${F.segment('antal', [[10, 'Kort'], [20, 'Mellem'], [30, 'Lang']], s.antal)}
      <p class="hint">${antalKort(s)} kort.</p></fieldset>
  </form>
  <div class="bund"><button class="knap" id="start" data-do="start">Start spillet</button>${F.flere()}</div></div>`;

const spil = s => {
  const [svar, krypt, hint, note] = kort(s.bunke[s.i]), r = s.log[s.i];
  const top = F.top(`Kort ${s.i + 1} af ${s.bunke.length}`, 1);
  if (!s.vist) return `<div class="side">${top}
    <article class="krypt${s.ny ? ' ny' : ''}"><h1>${esc(krypt)}</h1><p class="${s.hint ? '' : 'tom'}">${s.hint ? `Hint: ${esc(hint)}` : `${tale}Læs det højt`}</p></article>
    <div class="styring bund"><p class="vaerdi">${point(s)} point til den, der gætter det</p>
      <button class="knap" id="vis" data-do="vis">Vis svaret</button>
      <div class="smaa">${s.hint ? '' : '<button class="link" id="hint" data-do="hint">Vis hint (1 point)</button>'}
        ${F.andet(s, pulje(s)) ? '<button class="link" id="skift" data-do="skift">Skift kort</button>' : ''}</div></div></div>`;
  return `<div class="side">${top}
    <article class="loesning${s.ny ? ' ny' : ''}"><span>Krypteret</span><h1 style="--ord:${Math.max(...svar.split(' ').map(o => o.length))}">${esc(svar)}</h1><p class="haint">Hint: ${esc(hint)}</p><p>${esc(note)}</p><p class="lyd">“${esc(krypt)}”</p></article>
    ${r ? F.resultat(s, r) : F.hvem(s, point(s))}</div>${F.popup(s, { point: point(s), svar })}`;
};

const REGLER = `<p>Teksten på kortet er volapyk, men lyder som noget rigtigt, når man siger det højt. Find ud af, hvad der egentlig står.</p>
  <h3>Sådan spiller I</h3><p>Læg telefonen, så alle kan se den, og læs teksten højt. Prøv hurtigt, langsomt og med forkert tryk. Den første, der siger det rigtige, får point.</p>
  <h3>Svaret</h3><p>Tror I, at nogen har den, så tryk på “Vis svaret” og derefter på den, der gættede rigtigt.</p>
  <h3>Point</h3><p>2 point uden hint. 1 point, hvis I har brugt hintet.</p>`;

const nytKort = s => {
  Object.assign(s, { hint: false, vist: false, skaerm: 'spil' });
  if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]);
  vend(s);
};
const vend = s => { s.ny = true; setTimeout(() => { s.ny = false; }); scrollTo(0, 0); };

App.register({
  id: 'krypteret', navn: 'Krypteret', tema: 'kryptspil',
  beskrivelse: 'Læs volapykken højt, og hør, hvad der står.',
  fakta: `2 til 8 personer, ${ALLE.length} kort`,
  forside: () => forside,
  igang: s => s.skaerm === 'spil' && `I er nået til kort ${s.i + 1} af ${s.bunke.length}`,
  // Navnene følger med fra Gæt, hvis de er skrevet der.
  start: () => {
    const kendte = App.state['gaet-en-sang']?.spillere || [];
    return { skaerm: 'opsaetning', spillere: kendte.length > 1 ? [...kendte] : ['', '', ''], antal: 10, kat: Object.keys(KRYPT_KORT), kendt: Object.keys(KRYPT_KORT), set: [], bunke: [], log: [], i: 0, hint: false, vist: false, ark: null };
  },
  opdater,
  vis: s => (s.skaerm === 'spil' ? spil(s) : s.skaerm === 'slut' ? F.slut(s) : opsaetning(s)) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    start(s) { Object.assign(s, { bunke: F.traek(s, pulje(s), antalKort(s)), log: [], i: 0, ark: null }); nytKort(s); },
    hint(s) { s.hint = true; App.say(`Hint: ${kort(s.bunke[s.i])[2]}`); },
    vis(s) { s.vist = true; s.ark = 'gaet'; vend(s); App.say(kort(s.bunke[s.i])[0]); },
    point(s, v) { if (!s.log[s.i]) s.log[s.i] = { p: +v, pt: +v < 0 ? 0 : point(s) }; },
    skift(s) { const ny = F.andet(s, pulje(s)); if (ny) { s.bunke[s.i] = ny; nytKort(s); } },
    videre(s) { s.ark = null; if (++s.i < s.bunke.length) nytKort(s); else { s.skaerm = 'slut'; scrollTo(0, 0); } },
  },
});
}
