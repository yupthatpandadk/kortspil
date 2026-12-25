{
const F = Faelles, PR = 4; // emner pr. kort
const ALLE = Object.values(SAMME_KORT).flatMap(k => k.kort);
const pulje = s => s.kat.flatMap(k => SAMME_KORT[k].kort);
const og = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} og ${l.at(-1)}` : l[0];
const point = (s, n) => n < 2 ? 0 : n === s.spillere.length ? 2 : 1;

const boble = (tekst, k) => `<svg class="boble ${k}" viewBox="0 0 100 84" aria-hidden="true"><path d="M12 4h76a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H42L24 81V64H12a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8z"/><text x="50" y="44" text-anchor="middle">${tekst}</text></svg>`;
const forside = `<span class="sammebunke"><b>Sig det<br>samme</b>${boble('Is!', 'en')}${boble('Is!', 'to')}</span>`;

const opsaetning = s => `<div class="side">${F.top('')}<h1 class="sammetitel">Sig det samme</h1>
  <form class="panel">
    ${F.spillere(s, 3, 'Hvem spiller?')}
    ${F.kategorier(s, SAMME_KORT, 'Emner')}
    <fieldset><legend>Længde</legend>${F.segment('antal', [[5, 'Kort'], [10, 'Mellem'], [15, 'Lang']], s.antal)}
      <p class="hint">${s.antal} kort med ${PR} emner på hvert.</p></fieldset>
  </form>
  <div class="bund"><button class="knap" id="start" data-do="start">Start spillet</button></div></div>`;

// Hvem fik point for emne nr. n
const hvem = (s, n) => s.log[n].p.map(i => esc(F.navn(s, i)));

const spil = s => {
  const kort = Math.floor(s.i / PR), foerste = kort * PR, r = s.log[s.i], taeller = s.fase === 'tael';
  const linjer = s.bunke.slice(foerste, foerste + PR).map((t, k) => {
    const n = foerste + k;
    if (n < s.i) return `<li class="faerdig"><span>${esc(t)}</span><small>${s.log[n].pt ? `${s.log[n].pt > 1 ? 'Alle' : og(hvem(s, n))} +${s.log[n].pt}` : 'Ingen point'}</small></li>`;
    if (n > s.i) return '<li class="kommer"><span class="sr">Skjult emne</span></li>';
    return `<li class="nu" aria-current="step"><h1>${esc(t)}</h1></li>`;
  }).join('');
  const knapper = r ? (s.ark === 'gaet' ? '' : resultat(s, r))
    : taeller ? '<div class="nedtaelling"><b id="tal">3</b></div>'
    : s.fase === 'svar' ? (s.ark === 'gaet' ? '' : `<button class="knap" id="hvem" data-do="ark" data-v="gaet">Hvem sagde det samme?</button><button class="link" id="om" data-do="tael">Tæl ned igen</button>`)
    : `<p class="vaerdi">Tænk på et svar. Sig det alle sammen, når der står NU.</p>
      <button class="knap" id="tael" data-do="tael">Tæl ned</button>
      <button class="link" id="skift" data-do="skift">Skift emne</button>`;
  return `<div class="side">${F.top(`Kort ${kort + 1} af ${s.bunke.length / PR}`, 1)}
    <article class="sammekort${s.ny ? ' ny' : ''}"><ol>${linjer}</ol>${boble('', 'maerke')}</article>
    <div class="styring bund sammeknap">${knapper}</div></div>${popup(s, r)}`;
};

const udfald = (s, r) => `<h2 id="arktitel">${!r.pt ? 'Ingen sagde det samme' : r.p.length === s.spillere.length ? 'Alle sagde det samme!' : `${og(hvem(s, s.i))} sagde det samme`}</h2>
  ${r.pt ? `<p class="vaerdi">${r.pt} point til hver</p>` : ''}`;
const videre = s => `<button class="knap" id="videre" data-do="videre">${s.i + 1 === s.bunke.length ? 'Se vinderen' : (s.i + 1) % PR ? 'Næste emne' : 'Næste kort'}</button>
  <button class="link" id="fortryd" data-do="fortryd">Fortryd</button>`;
const resultat = (s, r) => `<div class="resultat">${udfald(s, r)}${videre(s)}</div>`;

const popup = (s, r) => {
  if (s.ark !== 'gaet') return '';
  const emne = `<p class="losning">${esc(s.bunke[s.i])}</p>`;
  if (r) return `<dialog class="pop resultat" aria-labelledby="arktitel">${r.pt ? `<div class="konfetti" aria-hidden="true">${'<i></i>'.repeat(16)}</div><b class="plus">+${r.pt}</b>` : ''}
    ${udfald(s, r)}${videre(s)}</dialog>`;
  const n = s.valgt.length, alle = n === s.spillere.length;
  return `<dialog class="pop" aria-labelledby="arktitel"><h2 id="arktitel">Hvem sagde det samme?</h2>${emne}
    <div class="gaettere vaelg">${s.spillere.map((_, i) => `<button id="vaelg-${i}" data-do="vaelg" data-v="${i}" aria-pressed="${s.valgt.includes(i)}">${esc(F.navn(s, i))}</button>`).join('')}</div>
    <button class="link" id="alle" data-do="alle">${alle ? 'Fjern alle' : 'Vælg alle'}</button>
    <button class="knap" id="giv" data-do="giv" ${n === 1 ? 'disabled' : ''}>${!n ? 'Ingen sagde det samme' : n === 1 ? 'Vælg mindst to' : `Giv ${point(s, n)} point til hver`}</button>
    <button class="rund lukpop" id="luk" data-do="luk" aria-label="Luk">${ikon('luk')}</button></dialog>`;
};

const REGLER = `<p>Det gælder ikke om at svare klogt, men om at svare det samme som de andre.</p>
  <h3>Sådan spiller I</h3><p>Læg telefonen, så alle kan se den, og læs emnet højt. Tænk på et svar, og sig det ikke endnu. Tryk på “Tæl ned”, og sig jeres svar i kor, når der står NU.</p>
  <h3>Point</h3><p>Har du sagt det samme som mindst én anden, får du 1 point. Siger alle det samme, får alle 2 point.</p>
  <h3>To grupper</h3><p>Siger to is og to andre kage, har alle fire en makker. Så får de alle point.</p>
  <h3>Er I i tvivl?</h3><p>Bestem selv, om to svar er ens nok. Vil I være helt sikre, så skriv svarene ned først.</p>`;

let ur; // nedtællingen lever kun, mens skærmen er åben
const stopUr = () => { clearInterval(ur); ur = 0; };
const vend = s => { s.ny = true; setTimeout(() => { s.ny = false; }); scrollTo(0, 0); };
const nyt = s => {
  Object.assign(s, { fase: 'klar', valgt: [], skaerm: 'spil' });
  if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]);
};

App.register({
  id: 'sig-det-samme', navn: 'Sig det samme', tema: 'sammespil',
  beskrivelse: 'Svar i kor, og få point for at tænke ens.',
  fakta: `3 til 8 personer, ${ALLE.length} emner`,
  forside: () => forside,
  igang: s => s.skaerm === 'spil' && `I er nået til kort ${Math.floor(s.i / PR) + 1} af ${s.bunke.length / PR}`,
  // Navnene følger med fra et af de andre spil.
  start: () => {
    const kendte = Object.values(App.state).map(t => t.spillere || []).find(p => p.some(n => n.trim())) || [];
    return { skaerm: 'opsaetning', spillere: [...kendte, '', '', ''].slice(0, Math.max(3, kendte.length)), antal: 10, kat: Object.keys(SAMME_KORT), set: [], bunke: [], log: [], trin: PR, i: 0, fase: 'klar', valgt: [], ark: null };
  },
  // Blev appen lukket midt i en nedtælling, begynder den forfra.
  opdater: s => { if (s.fase === 'tael' && !ur) s.fase = 'klar'; },
  vis: s => (s.skaerm === 'spil' ? spil(s) : s.skaerm === 'slut' ? F.slut(s) : opsaetning(s)) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    start(s) { Object.assign(s, { bunke: F.traek(s, pulje(s), s.antal * PR), log: [], i: 0, ark: null }); nyt(s); vend(s); },
    skift(s) { const ny = F.andet(s, pulje(s)); if (ny) { s.bunke[s.i] = ny; nyt(s); App.say(ny); } },
    tael(s) {
      stopUr();
      s.fase = 'tael';
      const trin = ['2', '1', 'NU!'];
      App.say('3');
      ur = setInterval(() => {
        const tal = document.getElementById('tal');
        if (App.game()?.id !== 'sig-det-samme' || !tal) { stopUr(); if (s.fase === 'tael') s.fase = 'klar'; App.save(); return; }
        if (!trin.length) { stopUr(); App.act('sagt'); return; }
        const t = trin.shift(), ny = tal.cloneNode();
        ny.textContent = t; ny.className = t === 'NU!' ? 'nu' : '';
        tal.replaceWith(ny); // nyt element, så animationen kører igen
        App.say(t);
      }, 900);
    },
    sagt(s) { s.fase = 'svar'; s.ark = 'gaet'; },
    ark(s, v) { stopUr(); if (s.fase === 'tael') s.fase = 'klar'; s.ark = v; },
    vaelg(s, v) { s.valgt = s.valgt.includes(+v) ? s.valgt.filter(i => i !== +v) : [...s.valgt, +v].sort(); },
    alle(s) { s.valgt = s.valgt.length === s.spillere.length ? [] : s.spillere.map((_, i) => i); },
    giv(s) { if (!s.log[s.i] && s.valgt.length !== 1) s.log[s.i] = { p: [...s.valgt], pt: point(s, s.valgt.length) }; },
    videre(s) {
      s.ark = null;
      if (++s.i >= s.bunke.length) { s.skaerm = 'slut'; scrollTo(0, 0); return; }
      nyt(s);
      if (s.i % PR === 0) vend(s);
    },
  },
});
}
