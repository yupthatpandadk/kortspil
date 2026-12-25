{
const F = Faelles, { navn, ental } = F;
const ALLE = Object.values(SANG_KORT).flatMap(k => k.kort);
const kort = id => ALLE.find(k => k[0] === id);
const pulje = s => s.kat.flatMap(k => SANG_KORT[k].kort.map(c => c[0]));
const paaTur = s => s.laeser === 'tur';
const laeserNr = s => paaTur(s) ? s.i % s.spillere.length : -1;
// Når oplæseren skifter, rundes op, så alle læser lige mange kort.
const antalKort = s => {
  const max = pulje(s).length, n = s.spillere.length;
  if (!paaTur(s)) return Math.min(s.antal, max);
  return Math.min(Math.ceil(s.antal / n), Math.floor(max / n)) * n;
};

// 1–5 noder: så mange point er ledetråden værd.
const noder = n => {
  const x = i => 6 + i * 11, w = n * 11 + 6;
  return `<svg class="noder" viewBox="0 0 ${w} 26" style="width:${w}px" aria-hidden="true">
    ${Array.from({ length: n }, (_, i) => `<ellipse cx="${x(i)}" cy="21" rx="4.6" ry="3.5" transform="rotate(-20 ${x(i)} 21)"/><path d="M${x(i) + 4} 20V4"/>`).join('')}
    ${n > 1 ? `<path class="bjaelke" d="M${x(0) + 3.2} 5H${x(n - 1) + 4.8}"/>` : ''}</svg>`;
};
const logo = `<span class="logo" aria-hidden="true"><b>Gæt</b> <i>en</i> <b>Sang</b></span>`;
const bagside = `<span class="bagside"><svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="300" height="420" fill="#4cb52f"/><path d="M0 0h300v120C210 70 90 190 0 130z" fill="#79d143"/>
  <path d="M0 330c90-70 190 40 300-40v130H0z" fill="#23821f"/><path d="M0 385c110-50 200 20 300-20v55H0z" fill="#fff"/>
  <g fill="#17621b" opacity=".45" transform="translate(9 9)"><ellipse cx="105" cy="296" rx="36" ry="27" transform="rotate(-20 105 296)"/><ellipse cx="213" cy="276" rx="36" ry="27" transform="rotate(-20 213 276)"/><path d="M125 180l122-24v118h-14v-76l-94 18v78h-14z"/></g>
  <g fill="#fff"><ellipse cx="105" cy="296" rx="36" ry="27" transform="rotate(-20 105 296)"/><ellipse cx="213" cy="276" rx="36" ry="27" transform="rotate(-20 213 276)"/><path d="M125 180l122-24v118h-14v-76l-94 18v78h-14z"/></g>
  <path d="M80 290c4-10 16-17 28-17M188 270c4-10 16-17 28-17" stroke="#cdeebb" stroke-width="6" fill="none" stroke-linecap="round"/></svg>${logo}</span>`;

const opsaetning = s => {
  const n = antalKort(s), min = paaTur(s) ? 2 : 1;
  return `<div class="side">${F.top('')}<h1 class="titel">${logo}<span class="sr">Gæt en Sang</span></h1>
  <form class="panel">
    ${F.spillere(s, min, 'Hvem gætter med?')}
    <fieldset><legend>Oplæser</legend>${F.segment('laeser', [['tur', 'Skifter på tur'], ['fast', 'Samme hele tiden']], s.laeser)}
      <p class="hint">${paaTur(s) ? 'Alle er med på listen. Den, der læser op, kan ikke få point på kortet.' : 'Oplæseren er ikke med på listen og kæmper ikke om point.'}</p></fieldset>
    ${F.kategorier(s, SANG_KORT, 'Sange')}
    <fieldset><legend>Længde</legend>${F.segment('antal', [[5, 'Kort'], [10, 'Mellem'], [20, 'Lang']], s.antal)}
      <p class="hint">${ental(n, 'kort', 'kort')}${paaTur(s) ? `. Alle læser op ${ental(n / s.spillere.length, 'gang', 'gange')}` : ''}.</p></fieldset>
  </form>
  <div class="bund"><button class="knap" id="start" data-do="start">Start spillet</button></div></div>`;
};

const videregiv = s => `<div class="side midt">${F.top(`Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
  <button class="stor-bunke" data-do="vend" aria-label="Vend kortet">${bagside}</button>
  <div class="besked"><h1>${paaTur(s) ? `Giv telefonen til ${esc(navn(s, laeserNr(s)))}` : 'Klar til næste kort?'}</h1>
  <p>Kun oplæseren må se skærmen.</p></div>
  <div class="bund"><button class="knap" id="vend" data-do="vend">Vend kortet</button></div></div>`;

const spil = s => {
  const k = kort(s.bunke[s.i]), r = s.log[s.i], pt = 5 - s.traad, vis = s.kig || r;
  const rest = F.andet(s, pulje(s));
  return `<div class="side">${F.top(`Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
  <article class="kort${s.ny ? ' ny' : ''}"><h1>${logo}<span class="sr">Gæt en Sang</span></h1>
    <ol>${k.slice(1).map((t, i) => { const aaben = i <= s.traad || r;
      return `<li class="${aaben ? (i === s.traad && !r ? 'nu' : '') : 'skjult'}">${noder(5 - i)}<span>${aaben ? esc(t) : `<span class="sr">Skjult ledetråd</span>`}</span></li>`; }).join('')}</ol>
    <button class="svar" id="svar" data-do="kig" ${r ? 'disabled' : ''} aria-pressed="${!!vis}"><span>Svar</span><strong>${vis ? esc(k[0]) : 'Tryk for at se'}</strong></button>
  </article>
  ${r ? F.resultat(s, r)
    : `<div class="styring">${s.traad < 4 ? `<button class="knap hvid" id="naeste" data-do="traad">Næste ledetråd</button>` : ''}
      <h2>Hvem gættede den? <span>${pt} point</span></h2>
      ${F.gaettere(s, laeserNr(s))}
      <div class="smaa"><button class="link" id="ingen" data-do="point" data-v="-1">Ingen gættede den</button>${rest ? '<button class="link" id="skift" data-do="skift">Skift kort</button>' : ''}</div></div>`}</div>`;
};

const REGLER = `<p>Gæt sangen med så få ledetråde som muligt. Jo hurtigere du gætter, jo flere point får du.</p>
      <h3>Oplæseren</h3><p>Én læser op og holder telefonen. Oplæseren kender svaret og kan derfor ikke få point på kortet. Man må gerne tage hensyn til alder. Er I i tvivl eller uenige, har oplæseren det sidste ord.</p>
      <h3>Sådan spiller I</h3><p>Hvert kort har fem ledetråde, der bliver lettere og lettere. Læs den første højt, og lad alle gætte, før I går videre. Tryk på den, der gættede rigtigt.</p>
      <ul class="skala">${[5, 4, 3, 2, 1].map(n => `<li>${noder(n)}<span>${n} point</span></li>`).join('')}</ul>`;

const nytKort = s => { s.traad = 0; s.kig = false; s.skaerm = 'videregiv'; };

App.register({
  id: 'gaet-en-sang', navn: 'Gæt en Sang', tema: 'sang', farve: '#2f9a26',
  beskrivelse: 'Fem ledetråde. Jo færre I bruger, jo flere point.',
  fakta: `2 til 9 personer, ${ALLE.length} kort`,
  forside: () => bagside,
  igang: s => ['videregiv', 'spil'].includes(s.skaerm) && `I er nået til kort ${s.i + 1} af ${s.bunke.length}`,
  start: () => ({ skaerm: 'opsaetning', spillere: ['', '', ''], laeser: 'tur', antal: 10, kat: Object.keys(SANG_KORT), set: [], bunke: [], log: [], i: 0, traad: 0, kig: false, ark: null }),
  vis: s => ({ opsaetning, videregiv, spil, slut: () => F.slut(s) })[s.skaerm](s) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    laeser(s, v) { s.laeser = v; if (v === 'tur' && s.spillere.length < 2) s.spillere.push(''); },
    start(s) {
      Object.assign(s, { bunke: F.traek(s, pulje(s), antalKort(s)), log: [], i: 0, ark: null });
      nytKort(s); scrollTo(0, 0);
    },
    vend(s) {
      s.skaerm = 'spil'; s.ny = true; setTimeout(() => { s.ny = false; }); scrollTo(0, 0);
      if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]);
    },
    traad(s) { if (s.traad < 4) s.traad++; App.say(kort(s.bunke[s.i])[s.traad + 1]); },
    kig(s) { s.kig = !s.kig; },
    point(s, v) { if (!s.log[s.i]) s.log[s.i] = { p: +v, pt: +v < 0 ? 0 : 5 - s.traad, l: laeserNr(s) }; },
    skift(s) {
      const ny = F.andet(s, pulje(s));
      if (!ny) return;
      s.bunke[s.i] = ny; s.traad = 0; s.kig = false; this.vend(s);
    },
    videre(s) { if (++s.i < s.bunke.length) nytKort(s); else s.skaerm = 'slut'; scrollTo(0, 0); },
  },
});
}
