{
const F = Faelles, { navn, ental } = F;
// Sangene ligger i deres egen fil; de andre slags i gaet-kort.js. En ny slags kort skal også have en farve i style.css (.kat-…).
const KORT = { ...SANG_KORT, ...GAET_KORT };
const ALLE = Object.values(KORT).flatMap(k => k.kort);
const erSang = k => k in SANG_KORT;
const katFor = id => Object.keys(KORT).find(k => KORT[k].kort.some(c => c[0] === id));
const nuKat = s => katFor(s.bunke[s.i]);
const kort = id => ALLE.find(k => k[0] === id);
const pulje = s => s.kat.flatMap(k => KORT[k].kort.map(c => c[0]));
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
// Stjerner i stedet for noder på de kort, der ikke er sange.
const stjerner = n => `<svg class="noder" viewBox="0 0 61 26" style="width:61px" aria-hidden="true">${Array.from({ length: n }, (_, i) =>
  `<path class="stjerne" transform="translate(${6 + i * 12} 13)" d="M0-6.4L1.9-2.3 6.2-1.9 3 1.1 3.9 5.4 0 3.2-3.9 5.4-3 1.1-6.2-1.9-1.9-2.3z"/>`).join('')}</svg>`;
const maerke = (n, sang) => sang ? noder(n) : stjerner(n);
const titel = kat => KORT[kat].titel || ['en', 'Sang'];
const logo = kat => {
  const [en, hvad] = kat ? titel(kat) : [];
  return `<span class="logo${hvad?.length > 13 ? ' langt' : hvad?.length > 8 ? ' halvlangt' : hvad ? '' : ' solo'}" aria-hidden="true"><b>Gæt</b>${hvad ? ` <i>${en}</i> <b>${hvad}</b>` : ''}</span>`;
};
const NODE = '<ellipse cx="105" cy="296" rx="36" ry="27" transform="rotate(-20 105 296)"/><ellipse cx="213" cy="276" rx="36" ry="27" transform="rotate(-20 213 276)"/><path d="M125 180l122-24v118h-14v-76l-94 18v78h-14z"/>';
const SPOERG = '<path d="M98 196c4-34 28-52 60-52 34 0 58 20 58 50 0 24-13 36-29 47-12 8-15 13-15 25h-36c0-24 9-36 26-48 12-8 17-13 17-23 0-10-8-17-21-17-14 0-22 7-24 22z"/><circle cx="154" cy="298" r="21"/>';
const bagside = kat => { const figur = kat && erSang(kat) ? NODE : SPOERG; return `<span class="bagside"><svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path class="f2" d="M0 0h300v420H0z"/><path class="f1" d="M0 0h300v120C210 70 90 190 0 130z"/>
  <path class="f3" d="M0 330c90-70 190 40 300-40v130H0z"/><path d="M0 385c110-50 200 20 300-20v55H0z" fill="#fff"/>
  <g opacity=".3" transform="translate(9 9)">${figur}</g><g fill="#fff">${figur}</g></svg>${logo(kat)}</span>`; };

// "Sange" er én kategori. Når den er slået til, kan man vælge genrer under den.
const genrer = s => s.kat.filter(erSang);
const kategorier = s => {
  const chip = (k, v, paa, handling = 'kat') => `<button type="button" id="kat-${k}" data-do="${handling}" data-v="${k}" aria-pressed="${paa}">${v}</button>`;
  const sange = genrer(s).length > 0;
  return `<fieldset><legend>Hvad skal I gætte?</legend><div class="chips">
      ${chip('sange', 'Sange', sange, 'sange').replace('aria-pressed', `aria-expanded="${sange}" aria-pressed`)}${Object.entries(GAET_KORT).map(([k, v]) => chip(k, v.navn, s.kat.includes(k))).join('')}</div>
    ${sange ? `<div class="genrer${s.nyGenre ? ' ind' : ''}" role="group" aria-labelledby="genretitel"><h3 id="genretitel">Hvilke sange?</h3>
      <div class="chips">${Object.entries(SANG_KORT).map(([k, v]) => chip(k, v.navn, s.kat.includes(k))).join('')}</div></div>` : ''}</fieldset>`;
};

const opsaetning = s => {
  const n = antalKort(s), min = paaTur(s) ? 2 : 1;
  return `<div class="side">${F.top('')}<h1 class="titel">${logo()}<span class="sr">Gæt</span></h1>
  <form class="panel">
    ${F.spillere(s, min, 'Hvem gætter med?')}
    <fieldset><legend>Oplæser</legend>${F.segment('laeser', [['tur', 'Skifter på tur'], ['fast', 'Samme hele tiden']], s.laeser)}
      <p class="hint">${paaTur(s) ? 'Alle er med på listen. Den, der læser op, kan ikke få point på kortet.' : 'Oplæseren er ikke med på listen og kæmper ikke om point.'}</p></fieldset>
    ${kategorier(s)}
    <fieldset><legend>Længde</legend>${F.segment('antal', [[5, 'Kort'], [10, 'Mellem'], [20, 'Lang']], s.antal)}
      <p class="hint">${ental(n, 'kort', 'kort')}${paaTur(s) ? `. Alle læser op ${ental(n / s.spillere.length, 'gang', 'gange')}` : ''}.</p></fieldset>
  </form>
  <div class="bund"><button class="knap" id="start" data-do="start">Start spillet</button>${F.flere()}</div></div>`;
};

const videregiv = s => `<div class="side midt">${F.top(`Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
  <button class="stor-bunke" data-do="vend" aria-label="Vend kortet">${bagside(nuKat(s))}</button>
  <div class="besked"><h1>${paaTur(s) ? `Giv telefonen til ${esc(navn(s, laeserNr(s)))}` : 'Klar til næste kort?'}</h1>
  <p>Kun oplæseren må se skærmen.</p></div>
  <div class="bund"><button class="knap" id="vend" data-do="vend">Vend kortet</button></div></div>`;

const spil = s => {
  const kat = nuKat(s), k = kort(s.bunke[s.i]), r = s.log[s.i], pt = 5 - s.traad, vis = s.kig || r;
  const rest = F.andet(s, pulje(s));
  return `<div class="side">${F.top(`Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
  <article class="kort${s.ny ? ' ny' : ''}"><h1>${logo(kat)}<span class="sr">Gæt ${titel(kat).join(" ")}</span></h1>
    <ol>${k.slice(1).map((t, i) => { const aaben = i <= s.traad || r;
      return `<li class="${aaben ? (i === s.traad && !r ? 'nu' : '') : 'skjult'}">${maerke(5 - i, erSang(kat))}<span>${aaben ? esc(t) : `<span class="sr">Skjult ledetråd</span>`}</span></li>`; }).join('')}</ol>
    <button class="svar" id="svar" data-do="kig" ${r ? 'disabled' : ''} aria-pressed="${!!vis}"><span>Svar</span><strong>${vis ? esc(k[0]) : 'Tryk for at se'}</strong></button>
  </article>
  ${r ? F.resultat(s, r)
    : `<div class="styring">${s.traad < 4 ? `<button class="knap hvid" id="naeste" data-do="traad">Næste ledetråd</button>` : ''}
      ${F.hvem(s, pt)}
      <div class="smaa">${rest ? '<button class="link" id="skift" data-do="skift">Skift kort</button>' : ''}</div></div>`}</div>${F.popup(s, { point: pt, svar: vis && k[0], undtagen: laeserNr(s) })}`;
};

const REGLER = `<p>Gæt svaret med så få ledetråde som muligt. Jo hurtigere du gætter, jo flere point får du.</p>
      <h3>Oplæseren</h3><p>Én læser op og holder telefonen. Oplæseren kender svaret og kan derfor ikke få point på kortet. Man må gerne tage hensyn til alder. Er I i tvivl eller uenige, har oplæseren det sidste ord.</p>
      <h3>Sådan spiller I</h3><p>Hvert kort har fem ledetråde, der bliver lettere og lettere. Læs den første højt, og sig, om I skal gætte en sang, et dyr eller noget andet. Lad alle gætte, før I går videre. Tryk på den, der gættede rigtigt.</p>
      <ul class="skala">${[5, 4, 3, 2, 1].map(n => `<li>${maerke(n)}<span>${n} point</span></li>`).join('')}</ul>`;

const nytKort = s => { s.traad = 0; s.kig = false; s.skaerm = 'videregiv'; };

App.register({
  id: 'gaet-en-sang', navn: 'Gæt', tema: s => ['videregiv', 'spil'].includes(s.skaerm) ? `sang kat-${nuKat(s)}` : 'sang',
  beskrivelse: 'Sange, dyr, helte og mere. Fem ledetråde pr. kort.',
  fakta: `2 til 9 personer, ${ALLE.length} kort`,
  forside: () => bagside(),
  igang: s => ['videregiv', 'spil'].includes(s.skaerm) && `I er nået til kort ${s.i + 1} af ${s.bunke.length}`,
  start: () => ({ skaerm: 'opsaetning', spillere: ['', '', ''], laeser: 'tur', antal: 10, kat: Object.keys(KORT), set: [], bunke: [], log: [], i: 0, traad: 0, kig: false, ark: null }),
  vis: s => ({ opsaetning, videregiv, spil, slut: () => F.slut(s) })[s.skaerm](s) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    laeser(s, v) { s.laeser = v; if (v === 'tur' && s.spillere.length < 2) s.spillere.push(''); },
    // Den sidste kategori og den sidste genre kan ikke slås fra.
    kat(s, v) {
      if (!s.kat.includes(v)) s.kat.push(v);
      else if (s.kat.length > 1 && !(erSang(v) && genrer(s).length === 1)) s.kat = s.kat.filter(k => k !== v);
    },
    sange(s) {
      const nu = genrer(s);
      if (!nu.length) { // de genrer, man valgte sidst, kommer tilbage
        s.kat.push(...(s.genrer || Object.keys(SANG_KORT)));
        s.nyGenre = true; setTimeout(() => { s.nyGenre = false; });
      } else if (s.kat.length > nu.length) { s.genrer = nu; s.kat = s.kat.filter(k => !erSang(k)); }
    },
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
    videre(s) { s.ark = null; if (++s.i < s.bunke.length) nytKort(s); else s.skaerm = 'slut'; scrollTo(0, 0); },
  },
});
}
