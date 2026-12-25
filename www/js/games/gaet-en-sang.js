{
const ALLE = Object.values(SANG_KORT).flatMap(k => k.kort);
const kort = id => ALLE.find(k => k[0] === id);
const pulje = s => s.kat.flatMap(k => SANG_KORT[k].kort.map(c => c[0]));
const navn = (s, i) => s.spillere[i].trim() || `Spiller ${i + 1}`;
const paaTur = s => s.laeser === 'tur';
const laeserNr = s => paaTur(s) ? s.i % s.spillere.length : -1;
const sum = (s, p) => s.log.reduce((n, r) => n + (r.p === p ? r.pt : 0), 0);
const ental = (n, en, flere) => `${n} ${n === 1 ? en : flere}`;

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

const top = (s, titel, spil) => `<header class="top"><button class="rund" id="tilbage" data-do="${spil ? 'ark' : 'hjem'}" data-v="stop" aria-label="${spil ? 'Forlad spillet' : 'Tilbage til alle spil'}">${ikon(spil ? 'luk' : 'tilbage')}</button>
  <p>${titel}</p>${spil ? `<button class="rund" id="pointknap" data-do="ark" data-v="point" aria-label="Vis pointkort">${ikon('point')}</button>` : ''}
  <button class="rund" id="reglerknap" data-do="ark" data-v="regler" aria-label="Spilleregler">${ikon('hjaelp')}</button></header>`;

const segment = (navn, valg, nu) => `<div class="segment">${valg.map(([v, t]) =>
  `<button id="${navn}-${v}" data-do="${navn}" data-v="${v}" aria-pressed="${v == nu}">${t}</button>`).join('')}</div>`;

const opsaetning = s => {
  const n = antalKort(s), min = paaTur(s) ? 2 : 1;
  return `<div class="side">${top(s, '')}<h1 class="titel">${logo}<span class="sr">Gæt en Sang</span></h1>
  <form class="panel">
    <fieldset><legend>Hvem gætter med?</legend>
      ${s.spillere.map((p, i) => `<div class="spiller"><input id="spiller-${i}" data-input="navn" data-i="${i}" value="${esc(p)}" placeholder="Spiller ${i + 1}" maxlength="14" autocomplete="off" enterkeyhint="done" aria-label="Navn på spiller ${i + 1}">
        ${s.spillere.length > min ? `<button class="rund" type="button" data-do="fjern" data-v="${i}" aria-label="Fjern ${esc(navn(s, i))}">${ikon('luk')}</button>` : ''}</div>`).join('')}
      ${s.spillere.length < 8 ? `<button type="button" class="tilfoej" id="tilfoej" data-do="tilfoej">${ikon('plus')}Tilføj spiller</button>` : ''}
    </fieldset>
    <fieldset><legend>Oplæser</legend>${segment('laeser', [['tur', 'Skifter på tur'], ['fast', 'Samme hele tiden']], s.laeser)}
      <p class="hint">${paaTur(s) ? 'Alle er med på listen. Den, der læser op, kan ikke få point på kortet.' : 'Oplæseren er ikke med på listen og kæmper ikke om point.'}</p></fieldset>
    <fieldset><legend>Sange</legend><div class="chips">${Object.entries(SANG_KORT).map(([k, v]) =>
      `<button type="button" id="kat-${k}" data-do="kat" data-v="${k}" aria-pressed="${s.kat.includes(k)}">${v.navn}</button>`).join('')}</div></fieldset>
    <fieldset><legend>Længde</legend>${segment('antal', [[5, 'Kort'], [10, 'Mellem'], [20, 'Lang']], s.antal)}
      <p class="hint">${ental(n, 'kort', 'kort')}${paaTur(s) ? `. Alle læser op ${ental(n / s.spillere.length, 'gang', 'gange')}` : ''}.</p></fieldset>
  </form>
  <div class="bund"><button class="knap" id="start" data-do="start">Start spillet</button></div></div>`;
};

const videregiv = s => `<div class="side midt">${top(s, `Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
  <button class="stor-bunke" data-do="vend" aria-label="Vend kortet">${bagside}</button>
  <div class="besked"><h1>${paaTur(s) ? `Giv telefonen til ${esc(navn(s, laeserNr(s)))}` : 'Klar til næste kort?'}</h1>
  <p>Kun oplæseren må se skærmen.</p></div>
  <div class="bund"><button class="knap" id="vend" data-do="vend">Vend kortet</button></div></div>`;

const spil = s => {
  const k = kort(s.bunke[s.i]), r = s.log[s.i], pt = 5 - s.traad, vis = s.kig || r;
  const rest = pulje(s).some(id => !s.bunke.includes(id));
  return `<div class="side">${top(s, `Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
  <article class="kort${s.ny ? ' ny' : ''}"><h1>${logo}<span class="sr">Gæt en Sang</span></h1>
    <ol>${k.slice(1).map((t, i) => { const aaben = i <= s.traad || r;
      return `<li class="${aaben ? (i === s.traad && !r ? 'nu' : '') : 'skjult'}">${noder(5 - i)}<span>${aaben ? esc(t) : `<span class="sr">Skjult ledetråd</span>`}</span></li>`; }).join('')}</ol>
    <button class="svar" id="svar" data-do="kig" ${r ? 'disabled' : ''} aria-pressed="${!!vis}"><span>Svar</span><strong>${vis ? esc(k[0]) : 'Tryk for at se'}</strong></button>
  </article>
  ${r ? `<div class="resultat"><h2>${r.p < 0 ? 'Ingen gættede den' : `${esc(navn(s, r.p))} får ${r.pt} point`}</h2>
      <button class="knap" id="videre" data-do="videre">${s.i + 1 < s.bunke.length ? 'Næste kort' : 'Se vinderen'}</button>
      <button class="link" id="fortryd" data-do="fortryd">Fortryd</button></div>`
    : `<div class="styring">${s.traad < 4 ? `<button class="knap hvid" id="naeste" data-do="traad">Næste ledetråd</button>` : ''}
      <h2>Hvem gættede den? <span>${pt} point</span></h2>
      <div class="gaettere">${s.spillere.map((_, i) => i === laeserNr(s) ? '' : `<button id="point-${i}" data-do="point" data-v="${i}">${esc(navn(s, i))}</button>`).join('')}</div>
      <div class="smaa"><button class="link" id="ingen" data-do="point" data-v="-1">Ingen gættede den</button>${rest ? '<button class="link" id="skift" data-do="skift">Skift kort</button>' : ''}</div></div>`}</div>`;
};

const pointkort = s => `<div class="scroll"><table><thead><tr><th scope="col">Kort</th>${s.spillere.map((_, i) => `<th scope="col">${esc(navn(s, i))}</th>`).join('')}</tr></thead>
  <tbody>${s.log.map((r, n) => `<tr><th scope="row">${n + 1}</th>${s.spillere.map((_, i) => `<td>${r.p === i ? r.pt : r.l === i ? '<small>læser</small>' : '–'}</td>`).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">I alt</th>${s.spillere.map((_, i) => `<td>${sum(s, i)}</td>`).join('')}</tr></tfoot></table></div>`;

const slut = s => {
  const liste = s.spillere.map((_, i) => ({ i, n: sum(s, i) })).sort((a, b) => b.n - a.n), max = liste[0].n;
  const v = liste.filter(p => p.n === max).map(p => esc(navn(s, p.i)));
  return `<div class="side">${top(s, 'Spillet er slut')}
  <div class="besked vinder"><h1>${!max ? 'Ingen fik point' : v.length > 1 ? `Uafgjort mellem ${v.slice(0, -1).join(', ')} og ${v.at(-1)}` : `${v[0]} vinder!`}</h1></div>
  <ol class="stilling">${liste.map(p => `<li class="${max && p.n === max ? 'forrest' : ''}"><span>${esc(navn(s, p.i))}</span><b>${p.n}</b><i style="width:${max ? p.n / max * 100 : 0}%"></i></li>`).join('')}</ol>
  <section class="panel"><h2>Pointkort</h2>${pointkort(s)}</section>
  <div class="bund"><button class="knap" id="igen" data-do="start">Spil igen</button><button class="link" id="aendr" data-do="opsaet">Skift spillere eller sange</button></div></div>`;
};

const ark = s => {
  if (!s.ark) return '';
  const a = {
    regler: ['Spilleregler', `<p>Gæt sangen med så få ledetråde som muligt. Jo hurtigere du gætter, jo flere point får du.</p>
      <h3>Oplæseren</h3><p>Én læser op og holder telefonen. Oplæseren kender svaret og kan derfor ikke få point på kortet. Man må gerne tage hensyn til alder. Er I i tvivl eller uenige, har oplæseren det sidste ord.</p>
      <h3>Sådan spiller I</h3><p>Hvert kort har fem ledetråde, der bliver lettere og lettere. Læs den første højt, og lad alle gætte, før I går videre. Tryk på den, der gættede rigtigt.</p>
      <ul class="skala">${[5, 4, 3, 2, 1].map(n => `<li>${noder(n)}<span>${n} point</span></li>`).join('')}</ul>`, 'Luk'],
    point: ['Pointkort', s.log.length ? pointkort(s) : '<p>Der er ingen point endnu. De kommer, når det første kort er spillet.</p>', 'Luk'],
    stop: ['Vil du holde pause?', `<p>Spillet bliver gemt på telefonen, så I kan fortsætte senere.</p><button class="knap" id="pause" data-do="pause">Hold pause</button><button class="link" id="afslut" data-do="opsaet">Stop spillet og start forfra</button>`, 'Spil videre'],
  }[s.ark];
  return `<dialog aria-labelledby="arktitel"><h2 id="arktitel">${a[0]}</h2>${a[1]}<button class="knap hvid" id="luk" data-do="luk">${a[2]}</button></dialog>`;
};

const nytKort = s => { s.traad = 0; s.kig = false; s.skaerm = 'videregiv'; };

App.register({
  id: 'gaet-en-sang', navn: 'Gæt en Sang', tema: 'sang', farve: '#2f9a26',
  beskrivelse: 'Fem ledetråde. Jo færre I bruger, jo flere point.',
  fakta: `2 til 9 personer, ${ALLE.length} kort`,
  forside: () => bagside,
  igang: s => ['videregiv', 'spil'].includes(s.skaerm) && `I er nået til kort ${s.i + 1} af ${s.bunke.length}`,
  start: () => ({ skaerm: 'opsaetning', spillere: ['', '', ''], laeser: 'tur', antal: 10, kat: Object.keys(SANG_KORT), set: [], bunke: [], log: [], i: 0, traad: 0, kig: false, ark: null }),
  vis: s => ({ opsaetning, videregiv, spil, slut })[s.skaerm](s) + ark(s),
  handlinger: {
    navn(s, v, el) { s.spillere[el.dataset.i] = v; },
    tilfoej(s) { s.spillere.push(''); setTimeout(() => document.getElementById(`spiller-${s.spillere.length - 1}`)?.focus()); },
    fjern(s, v) { s.spillere.splice(v, 1); },
    laeser(s, v) { s.laeser = v; if (v === 'tur' && s.spillere.length < 2) s.spillere.push(''); },
    antal(s, v) { s.antal = +v; },
    kat(s, v) {
      if (!s.kat.includes(v)) s.kat.push(v);
      else if (s.kat.length > 1) s.kat = s.kat.filter(k => k !== v);
    },
    start(s) {
      // Kort, I ikke har set før, kommer først.
      const n = antalKort(s), alle = shuffle(pulje(s)), nye = alle.filter(id => !s.set.includes(id));
      const bunke = [...nye, ...alle.filter(id => s.set.includes(id))].slice(0, n);
      if (nye.length < n) s.set = s.set.filter(id => !alle.includes(id));
      Object.assign(s, { bunke, log: [], i: 0, ark: null });
      nytKort(s); scrollTo(0, 0);
    },
    vend(s) {
      s.skaerm = 'spil'; s.ny = true; setTimeout(() => { s.ny = false; }); scrollTo(0, 0);
      if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]);
    },
    traad(s) { if (s.traad < 4) s.traad++; App.say(kort(s.bunke[s.i])[s.traad + 1]); },
    kig(s) { s.kig = !s.kig; },
    point(s, v) { if (!s.log[s.i]) s.log[s.i] = { p: +v, pt: +v < 0 ? 0 : 5 - s.traad, l: laeserNr(s) }; },
    fortryd(s) { s.log.length = s.i; },
    skift(s) {
      const fri = shuffle(pulje(s).filter(id => !s.bunke.includes(id)));
      const ny = fri.find(id => !s.set.includes(id)) || fri[0];
      if (!ny) return;
      s.bunke[s.i] = ny; s.traad = 0; s.kig = false; this.vend(s);
    },
    videre(s) { if (++s.i < s.bunke.length) nytKort(s); else s.skaerm = 'slut'; scrollTo(0, 0); },
    opsaet(s) { s.skaerm = 'opsaetning'; s.ark = null; scrollTo(0, 0); },
    ark(s, v) { s.ark = v; },
    luk(s) { s.ark = null; },
    pause(s) { s.ark = null; location.hash = ''; },
  },
});
}
