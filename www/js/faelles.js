// Byggeklodser, som spillene deler: spillere, point, topbjælke, valg og dialoger.
// Et spils tilstand har: spillere [navn], log [{ p: spillernr, liste af numre eller -1, pt: point, l: evt. oplæser }],
// ark (åben dialog) og evt. trin (hvor mange linjer i loggen der hører til ét kort).
// Med s.hold er det hold og ikke enkelte spillere, der får point. Så er spillere holdene, og folk er [[navn, holdnr], …].
const linjer = t => t.trim().split('\n').map(l => l.trim());
// Spil, der også kan spilles med en telefon til hver, og deres farver.
const FLERE = { 'gaet-en-sang': 'gaetfler', krypteret: 'kryptfler', spionen: 'spion', 'forbudte-ord': 'forbud', mimeleg: 'mime', 'hvem-er-mest': 'mest', 'tegn-og-gaet': 'tegn', 'sandt-eller-falsk': 'sandt', 'sig-det-samme': 'samme' };
const Faelles = {
  kald: s => s.hold ? 'Hold' : 'Spiller',
  navn: (s, i) => s.spillere[i].trim() || `${Faelles.kald(s)} ${i + 1}`,
  og: l => l.length > 1 ? `${l.slice(0, -1).join(', ')} og ${l.at(-1)}` : l[0],
  // Navnene følger med fra et af de andre spil.
  kendte(min) {
    const k = Object.values(App.state).map(t => t.hold ? (t.folk || []).map(p => p[0]) : t.spillere || []).find(p => p.some(n => n.trim())) || [];
    return [...k, ...Array(min).fill('')].slice(0, Math.max(min, k.length));
  },
  start(min, alle, mere) {
    return { skaerm: 'opsaetning', spillere: this.kendte(min), kat: Object.keys(alle), set: [], bunke: [], log: [], i: 0, ark: null, valgt: [], ...mere };
  },
  sum: (s, p, log = s.log) => log.reduce((n, r) => n + ([].concat(r.p).includes(p) ? r.pt : 0), 0),
  ental: (n, en, flere) => `${n} ${n === 1 ? en : flere}`,

  // Kort, der ikke er set før, kommer først. Når alle er set, begynder bunken forfra.
  traek(s, ids, n) {
    const alle = shuffle(ids), nye = alle.filter(id => !s.set.includes(id));
    const bunke = [...nye, ...alle.filter(id => s.set.includes(id))].slice(0, n);
    if (nye.length < n) s.set = s.set.filter(id => !alle.includes(id));
    return bunke;
  },
  // Et andet kort end dem, der allerede er i bunken.
  andet(s, ids) {
    const fri = shuffle(ids.filter(id => !s.bunke.includes(id)));
    return fri.find(id => !s.set.includes(id)) || fri[0];
  },

  // Bjælken øverst. Inde i et spil kan der stå en linje mere under titlen.
  hvor: '', // hvor langt man er, fx 'kort 5 af 12'. Står på pauseskærmen.
  top: (titel, spil, under) => (Faelles.hvor = (under || titel).toLowerCase().replace(/ /g, '\xa0'), `<header class="top"><button class="rund" id="tilbage" data-do="${spil ? 'ark' : 'hjem'}" data-v="stop" aria-label="${spil ? 'Forlad spillet' : 'Tilbage til alle spil'}">${ikon(spil ? 'luk' : 'tilbage')}</button>
    <p>${under ? `<b>${titel}</b>${under}` : titel}</p>${spil ? `<button class="rund" id="pointknap" data-do="ark" data-v="point" aria-label="Vis pointkort">${ikon('point')}</button>` : ''}
    <button class="rund" id="reglerknap" data-do="ark" data-v="regler" aria-label="Spilleregler">${ikon('hjaelp')}</button></header>`),

  segment: (navn, valg, nu, enhed) => `<div class="segment">${valg.map(([v, t]) =>
    `<button type="button" id="${navn}-${v}" data-do="${navn}" data-v="${v}" aria-pressed="${v == nu}"${enhed ? ` aria-label="${t} ${enhed}"` : ''}>${t}</button>`).join('')}</div>`,

  /* Opsætning: navne, emner og længde på ét ark papir */
  graense: { min: 1, maks: 8 },
  // Holdene får spillerne på skift, så de bliver lige store.
  fordel: (navne, n) => navne.map((p, i) => [p, i % n]),
  paaHold: (s, h) => (s.folk || []).filter(p => p[1] === h).map(p => p[0]),
  // Kaldes, før opsætningen bliver vist, så også gemte spil fra ældre udgaver får spillere på holdene.
  klargoer(s) {
    if (s.skaerm !== 'opsaetning' || !s.hold || s.folk) return;
    s.folk = this.fordel(this.kendte(0).filter(n => n.trim()), s.spillere.length);
    s.spillere = s.spillere.map(() => '');
  },
  navnefelt(s, fuldt) {
    const ret = s.ret != null && !s.hold;
    return `<form class="navnefelt"><input id="nytnavn" data-input="nytnavn" value="${esc(s.nyt || '')}" maxlength="14" autocomplete="off" enterkeyhint="${ret ? 'done' : 'next'}" ${fuldt ? 'disabled' : ''}
      aria-label="${ret ? `Navn på spiller ${s.ret + 1}` : 'Navn på en spiller'}" placeholder="${fuldt ? 'Der er ikke plads til flere' : ret ? `Navn på spiller ${s.ret + 1}` : 'Skriv et navn'}"><button class="gem" id="tilfoej" data-do="tilfoej" ${fuldt ? 'disabled' : ''}>${ret ? 'Gem' : 'Tilføj'}</button></form>`;
  },
  brik: (navn, i, tryk, hvad, vaek) => `<li class="brik"><button type="button" id="brik-${i}" data-do="${tryk}" data-v="${i}" aria-label="${esc(hvad)}">${esc(navn)}</button>${vaek ? `<button type="button" class="vaekknap" data-do="fjern" data-v="${i}" aria-label="Fjern ${esc(navn)}">${ikon('luk')}</button>` : ''}</li>`,
  spillere(s, titel) {
    const { min, maks } = this.graense, n = s.spillere.length;
    return `<section><h2>${titel}</h2>${this.navnefelt(s, n >= maks && s.ret == null && s.spillere.every(p => p.trim()))}
      <ul class="brikker">${s.spillere.map((p, i) => this.brik(this.navn(s, i), i, 'ret_navn', `Ret ${this.navn(s, i)}`, n > min || p.trim()).replace('class="brik', `class="brik${p.trim() ? '' : ' tom'}${s.ret === i ? ' rettes' : ''}`)).join('')}</ul>
      <p class="hint">Tryk på et navn for at rette det.</p></section>`;
  },
  holdvalg(s) {
    const n = s.spillere.length;
    return `<section><div class="linje"><h2>Antal hold</h2>${this.segment('antalhold', [[2, '2'], [3, '3'], [4, '4']], n, 'hold')}</div>${this.navnefelt(s, s.folk.length >= 24)}
      <ol class="holdliste">${s.spillere.map((_, h) => `<li class="hold${h + 1}"><b class="holdnr"><span class="sr">Hold </span>${h + 1}</b><ul class="brikker">${s.folk.map((p, i) => p[1] === h ? this.brik(p[0], i, 'flyt', `Flyt ${p[0]} til hold ${(h + 1) % n + 1}`, true) : '').join('') || '<li class="ingen">Ingen navne endnu</li>'}</ul></li>`).join('')}</ol>
      <div class="linje"><p class="hint">${s.folk.length ? 'Tryk på et navn for at skifte hold.' : 'I kan også starte uden navne.'}</p>${s.folk.length > 1 ? `<button type="button" class="bland" id="bland" data-do="bland"><svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3c6 0 6 12 12 12h3M3 18h3c2.5 0 4-2 5-4.5M13 10c1.2-2.4 2.6-4 5-4h3M18 3l3 3-3 3M18 15l3 3-3 3"/></svg>Bland hold</button>` : ''}</div></section>`;
  },
  emnefelt: (navn, id, paa, tegning, handling = 'kat', mere = '') => `<button type="button" class="emne" id="kat-${id}" data-do="${handling}" data-v="${id}" aria-pressed="${paa}" ${mere}><svg viewBox="0 0 40 40" aria-hidden="true">${EMNEIKON[tegning] || ''}</svg><span>${navn.replace('figurer', '&shy;figurer')}</span></button>`,
  // felter er [[tegning, html], …]; de står fire eller tre på hver linje, alt efter hvad der går op.
  emnefelter: l => `<div class="emner${[4, 7, 8].includes(l.length) ? ' fire' : ''}">${l.join('')}</div>`,
  kategorier(s, alle, titel, enhed = 'kort') {
    const n = s.kat.reduce((n, k) => n + alle[k].kort.length, 0);
    return `<section><div class="linje"><h2>${titel}</h2><span class="hint">${n} ${enhed}</span></div>
      ${this.emnefelter(Object.entries(alle).map(([k, v]) => this.emnefelt(v.navn, k, s.kat.includes(k), v.navn === 'Dyr og mennesker' ? 'dyr' : k)))}</section>`;
  },
  valg: (titel, navn, valg, nu, enhed) => `<section><h2>${titel}</h2>${Faelles.segment(navn, valg.map(v => [].concat(v)).map(([v, t = v]) => [v, t]), nu, enhed)}</section>`,
  minutter: (antal, sek) => `cirka ${Faelles.ental(Math.max(1, Math.round(antal * sek / 60)), 'minut', 'minutter')}`,
  // Hele opsætningen. foer og felter er ekstra valg, og resume er den lille tekst på startknappen.
  opsaetning(s, { min, maks = 8, hvem = 'Hvem spiller?', alle, kat = 'Emner', enhed, foer = '', emner, felter = '', resume }) {
    const g = App.game();
    this.graense = { min, maks };
    return `<div class="side ark"><div class="baand">${this.top('')}<h1>${esc(g.navn)}</h1><svg class="motiv" viewBox="0 0 100 100" aria-hidden="true">${g.motiv}</svg></div>
      <div class="papir">${foer}${s.hold ? this.holdvalg(s) : this.spillere(s, hvem)}${emner || this.kategorier(s, alle, kat, enhed)}${felter}
        ${Object.hasOwn(FLERE, g.id) ? '<button class="link" id="flere" data-do="flere">Spil på flere telefoner i stedet</button>' : ''}</div>
      <div class="bund fast"><button class="knap" id="start" data-do="begyndspil"><span>Start spillet</span> <small>${resume}</small></button></div></div>`;
  },

  // Popup: først "Hvem gættede den?", derefter hvem der fik point. Åbnes med s.ark = 'gaet'.
  popup(s, { point, svar, undtagen = -1 }) {
    if (s.ark !== 'gaet') return '';
    const r = s.log[s.i], losning = svar ? `<p class="losning">${esc(svar)}</p>` : '';
    if (r) return `<dialog class="pop resultat" aria-labelledby="arktitel">
      ${r.p < 0 ? '' : `<div class="konfetti" aria-hidden="true">${'<i></i>'.repeat(16)}</div><b class="plus">+${r.pt}</b>`}
      ${this.udfald(s, r)}${losning}${this.videre(s)}</dialog>`;
    return `<dialog class="pop" aria-labelledby="arktitel"><h2 id="arktitel">Hvem gættede den?</h2>${losning}<p class="vaerdi">${point} point</p>
      <div class="gaettere">${s.spillere.map((_, i) => i === undtagen ? '' : `<button id="point-${i}" data-do="point" data-v="${i}">${esc(this.navn(s, i))}</button>`).join('')}</div>
      <button class="link" id="ingen" data-do="point" data-v="-1">Ingen gættede den</button>
      <button class="rund lukpop" id="luk" data-do="luk" aria-label="Luk">${ikon('luk')}</button></dialog>`;
  },
  udfald(s, r) { return `<h2 id="arktitel">${r.p < 0 ? 'Ingen gættede den' : `${esc(this.navn(s, r.p))} får ${r.pt} point`}</h2>`; },
  videre: s => `<button class="knap" id="videre" data-do="videre">${s.i + 1 < s.bunke.length ? 'Næste kort' : 'Se vinderen'}</button>
      <button class="link" id="fortryd" data-do="fortryd">Fortryd</button>`,
  // Samme resultat på selve skærmen, hvis popuppen er lukket.
  resultat(s, r) { return s.ark === 'gaet' ? '' : `<div class="resultat">${this.udfald(s, r)}${this.videre(s)}</div>`; },
  hvem: (s, point) => s.ark === 'gaet' ? '' : `<button class="knap" id="hvem" data-do="ark" data-v="gaet">Hvem gættede den? <small>${point} point</small></button>`,

  pointkort(s) {
    const t = s.trin || 1, kort = Array.from({ length: Math.ceil(s.log.length / t) }, (_, n) => s.log.slice(n * t, n * t + t));
    return `<div class="scroll"><table><thead><tr><th scope="col">${s.raekke || 'Kort'}</th>${s.spillere.map((_, i) => `<th scope="col">${esc(this.navn(s, i))}</th>`).join('')}</tr></thead>
      <tbody>${kort.map((l, n) => `<tr><th scope="row">${n + 1}</th>${s.spillere.map((_, i) => `<td>${this.sum(s, i, l) || (l[0].l === i ? '<small>læser</small>' : '–')}</td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">I alt</th>${s.spillere.map((_, i) => `<td>${this.sum(s, i)}</td>`).join('')}</tr></tfoot></table></div>`;
  },

  // Sejrsskammel med første-, anden- og tredjepladsen og en liste over resten. l er sorteret med flest point først.
  // Står flere lige, deler de trin. Giver [skammel, resten].
  podie(l) {
    const point = [...new Set(l.map(p => p.n))], alleNul = !l[0]?.n, stille = document.querySelector('.skammel') ? ' stille' : '';
    const liste = r => r.length ? `<ol class="stilling">${r.map(p => `<li><small>${point.indexOf(p.n) + 1}</small><span>${esc(p.navn)}</span><b>${p.n} point</b></li>`).join('')}</ol>` : '';
    if (alleNul) return ['', liste(l)];
    const trin = point.slice(0, 3).map((n, k) => {
      const hold = l.filter(p => p.n === n), vis = hold.slice(0, 3);
      return `<li class="trin${k + 1}"><div class="folk">${k ? '' : '<svg class="kongekrone" viewBox="0 0 40 26" aria-hidden="true"><path d="M3 23L1 6l10 7L20 2l9 11 10-7-2 17z" fill="#ffc93c"/></svg>'}
        <span>${vis.map(p => esc(p.navn)).join('<br>')}${hold.length > 3 ? `<br>og ${hold.length - 3} til` : ''}</span></div>
        <div class="klods"><b><span class="sr">Plads </span>${k + 1}</b><small>${n} point</small></div></li>`;
    }).join('');
    return [`<ol class="skammel${stille}">${trin}</ol>`, liste(l.filter(p => point.indexOf(p.n) > 2))];
  },
  vinder(l) {
    const max = l[0].n, v = l.filter(p => p.n === max).map(p => esc(p.navn));
    return `<h1 class="vinder">${!max ? 'Ingen fik point' : v.length > 2 ? 'Uafgjort' : v.length > 1 ? `Uafgjort mellem ${v.join(' og ')}` : `${v[0]} vinder`}</h1>`;
  },
  // Resultatet: skamlen står på det hvide ark med resten og knapperne.
  slutside(l, { mere = '', knapper, top }) {
    const [skammel, resten] = this.podie(l);
    return `<div class="side ark slutside"><div class="baand">${top}${this.vinder(l)}${skammel}</div><div class="papir">${resten}${mere}<div class="bund">${knapper}</div></div></div>`;
  },
  holdfolk: l => l.some(([, n]) => n.length) ? `<ul class="holdfolk">${l.map(([navn, n]) => n.length ? `<li><b>${navn}</b><span>${n.map(esc).join(', ')}</span></li>` : '').join('')}</ul>` : '',

  slut(s, ekstra = '') {
    const l = s.spillere.map((_, i) => ({ navn: this.navn(s, i), n: this.sum(s, i) })).sort((a, b) => b.n - a.n);
    return this.slutside(l, {
      top: `<header class="top"><button class="rund" id="tilbage" data-do="hjem" aria-label="Tilbage til alle spil">${ikon('luk')}</button><p></p><button class="link" id="pointknap" data-do="ark" data-v="point">Se pointkort</button></header>`,
      mere: ekstra + (s.hold ? this.holdfolk(s.spillere.map((_, h) => [this.navn(s, h), this.paaHold(s, h)])) : ''),
      knapper: `<button class="knap" id="igen" data-do="start">Spil igen</button><div class="par"><button class="knap hvid" id="aendr" data-do="opsaet">Ret opsætning</button><button class="knap hvid" id="andetspil" data-do="andetspil">Vælg et andet spil</button></div>` });
  },

  // Bunken på forsiden: titel og en lille tegning i et felt på 100 x 100.
  forside: (navn, tegning) => `<span class="farvebunke"><b>${navn}</b><svg viewBox="0 0 100 100" aria-hidden="true">${tegning}</svg></span>`,

  // Vælg flere spillere i popuppen. Handlingerne vaelg og alle ligger nedenfor.
  vaelg(s) {
    const alle = s.valgt.length === s.spillere.length;
    return `<div class="gaettere vaelg">${s.spillere.map((_, i) => `<button id="vaelg-${i}" data-do="vaelg" data-v="${i}" aria-pressed="${s.valgt.includes(i)}">${esc(this.navn(s, i))}</button>`).join('')}</div>
      <button class="link" id="alle" data-do="alle">${alle ? 'Fjern alle' : 'Vælg alle'}</button>`;
  },
  pop: ind => `<dialog class="pop" aria-labelledby="arktitel">${ind}<button class="rund lukpop" id="luk" data-do="luk" aria-label="Luk">${ikon('luk')}</button></dialog>`,
  // Udfaldet af en runde: i popuppen, eller på selve skærmen, hvis den er lukket.
  udkom(s, { pt, titel, tekst = '', naeste }) {
    const ind = `<h2 id="arktitel">${titel}</h2>${tekst}<button class="knap" id="videre" data-do="videre">${s.i + 1 < s.bunke.length ? naeste : 'Se vinderen'}</button>
      <button class="link" id="fortryd" data-do="fortryd">Fortryd</button>`;
    return s.ark === 'gaet' ? `<dialog class="pop resultat" aria-labelledby="arktitel">${pt ? `<div class="konfetti" aria-hidden="true">${'<i></i>'.repeat(16)}</div><b class="plus">+${pt}</b>` : ''}${ind}</dialog>`
      : `<div class="resultat">${ind}</div>`;
  },
  // Et dobbelttryk må ikke ramme den næste knap samme sted på skærmen.
  sidst: 0,
  roligt(ms = 450) { const nu = Date.now(), ok = nu - this.sidst > ms; if (ok) this.sidst = nu; return ok; },
  // Gå til næste runde. Giver false, når spillet er slut.
  naeste(s) {
    s.ark = null; scrollTo(0, 0);
    if (++s.i < s.bunke.length) return true;
    s.skaerm = 'slut'; return false;
  },
  vend(s) { s.ny = true; setTimeout(() => { s.ny = false; }); scrollTo(0, 0); },

  // Pauseskærmen kommer op fra bunden, når man trykker på krydset. Kortene har spillets farver.
  pause() {
    const navn = App.game().navn, sted = navn.endsWith('?') ? `${navn} ${this.hvor[0].toUpperCase()}${this.hvor.slice(1)}` : `${navn}, ${this.hvor}`;
    const raekke = (id, handling, v, tegning, navn, tekst) => `<button class="raekke" id="${id}" data-do="${handling}" data-v="${v}"><span class="felt"><svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">${tegning}</svg></span><span><b>${navn}</b><small>${tekst}</small></span><svg class="ikon pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
    return `<dialog class="pop bundark" aria-labelledby="arktitel"><div class="linje"><div><h2 id="arktitel">Pause</h2><p>${esc(sted)}</p></div>
      <svg class="pausekort" viewBox="0 0 84 76" aria-hidden="true"><rect class="bag" x="14" y="12" width="42" height="56" rx="8" transform="rotate(-13 35 40)"/><rect class="bag" x="30" y="10" width="42" height="56" rx="8" transform="rotate(12 51 38)"/><rect class="for" x="21" y="8" width="44" height="60" rx="9"/><path d="M36.5 30.5v15M49.5 30.5v15"/></svg></div>
      <button class="knap" id="luk" data-do="luk"><svg class="afspil" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>Spil videre</button>
      <div class="raekker">${raekke('pause', 'pause', '', '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6"/>', 'Gå til forsiden', 'Spillet er gemt til senere.')}${raekke('afslut', 'ark', 'stopnu', '<rect x="6" y="6" width="12" height="12" rx="2"/>', 'Stop spillet', 'Pointene bliver slettet.')}</div></dialog>`;
  },
  sikker: (titel, tekst, knapper) => `<dialog class="pop bundark" aria-labelledby="arktitel"><h2 id="arktitel">${titel}</h2><p>${tekst}</p><div class="valgene">${knapper}</div></dialog>`,

  ark(s, regler) {
    if (!s.ark || s.ark === 'gaet') return '';
    if (s.ark === 'stop') return this.pause();
    if (s.ark === 'stopnu') return this.sikker('Vil I stoppe spillet?', `I er nået til ${this.hvor}. Pointene bliver slettet, men jeres navne og emner bliver husket.`,
      '<button class="knap fare" id="stopnu" data-do="opsaet">Stop spillet</button><button class="knap hvid" id="behold" data-do="ark" data-v="stop">Behold spillet</button>');
    const a = {
      regler: ['Spilleregler', regler, 'Luk'],
      point: ['Pointkort', s.log.length ? this.pointkort(s) : '<p>Der er ingen point endnu. De kommer, når det første kort er spillet.</p>', 'Luk'],
    }[s.ark];
    return `<dialog aria-labelledby="arktitel"><h2 id="arktitel">${a[0]}</h2>${a[1]}<button class="knap hvid" id="luk" data-do="luk">${a[2]}</button></dialog>`;
  },

  handlinger: {
    flere(s) { (App.state.sammen ??= App.games.find(g => g.id === 'sammen').start()).spil = App.game().id; location.hash = 'sammen'; },
    nytnavn(s, v) { s.nyt = v; },
    // Et skrevet navn går til den første plads uden navn. Er feltet tomt, kommer der en plads mere.
    tilfoej(s) {
      const n = (s.nyt || '').trim(), felt = document.getElementById('nytnavn');
      if (s.hold) {
        const antal = h => s.folk.filter(p => p[1] === h).length;
        if (n) s.folk.push([n, s.spillere.map((_, h) => h).sort((a, b) => antal(a) - antal(b))[0]]);
      } else if (s.ret != null) { s.spillere[s.ret] = n; s.ret = null; }
      else {
        const plads = n ? s.spillere.findIndex(p => !p.trim()) : -1;
        if (plads >= 0) s.spillere[plads] = n; else if (s.spillere.length < Faelles.graense.maks) s.spillere.push(n);
      }
      s.nyt = '';
      if (n || s.hold) felt?.focus(); // så tastaturet bliver oppe til det næste navn
    },
    ret_navn(s, v) { s.ret = s.ret === +v ? null : +v; s.nyt = s.ret == null ? '' : s.spillere[v]; if (s.ret != null) document.getElementById('nytnavn')?.focus(); },
    flyt(s, v) { s.folk[v][1] = (s.folk[v][1] + 1) % s.spillere.length; },
    bland(s) { s.folk = Faelles.fordel(shuffle(s.folk.map(p => p[0])), s.spillere.length); },
    antalhold(s, v) { if (+v === s.spillere.length) return; s.spillere = Array(+v).fill(''); s.folk = Faelles.fordel(s.folk.map(p => p[0]), +v); },
    // Et navn, der er skrevet, men ikke tilføjet, skal også med.
    begyndspil(s) { const h = App.game().handlinger; if ((s.nyt || '').trim()) h.tilfoej(s); s.nyt = ''; s.ret = null; h.start(s); },
    andetspil(s) { s.skaerm = 'opsaetning'; s.ark = null; location.hash = ''; },
    fjern(s, v) {
      s.ret = null;
      if (s.hold) s.folk.splice(v, 1);
      else if (s.spillere.length > Faelles.graense.min) s.spillere.splice(v, 1);
      else s.spillere[v] = '';
    },
    antal(s, v) { s.antal = +v; },
    kat(s, v) {
      if (!s.kat.includes(v)) s.kat.push(v);
      else if (s.kat.length > 1) s.kat = s.kat.filter(k => k !== v);
    },
    vaelg(s, v) { s.valgt = s.valgt.includes(+v) ? s.valgt.filter(i => i !== +v) : [...s.valgt, +v].sort(); },
    alle(s) { s.valgt = s.valgt.length === s.spillere.length ? [] : s.spillere.map((_, i) => i); },
    fortryd(s) { s.log.length = s.i; s.ark = 'gaet'; },
    opsaet(s) { s.skaerm = 'opsaetning'; s.ark = null; scrollTo(0, 0); },
    ark(s, v) { s.ark = v; },
    luk(s) { s.ark = null; },
    pause(s) { s.ark = null; location.hash = ''; },
  },
};

// Nedtælling 3-2-1 før alle svarer på én gang. Bruger s.fase: 'klar' | 'tael' | 'svar', og kalder handlingen "sagt" til sidst.
const Taeller = {
  ur: 0,
  stop(s) { clearInterval(this.ur); this.ur = 0; if (s?.fase === 'tael') s.fase = 'klar'; },
  start(s, sidste) {
    this.stop();
    s.fase = 'tael';
    const id = App.game().id, trin = ['2', '1', sidste];
    App.say('3');
    this.ur = setInterval(() => {
      const tal = document.getElementById('tal');
      if (App.game()?.id !== id || !tal) { this.stop(s); App.save(); return; }
      if (!trin.length) { this.stop(); App.act('sagt'); return; }
      const t = trin.shift(), ny = tal.cloneNode();
      ny.textContent = t; ny.className = t === sidste ? 'nu' : '';
      tal.replaceWith(ny); // nyt element, så animationen kører igen
      App.say(t);
    }, 900);
  },
  // Blev appen lukket midt i en nedtælling, begynder den forfra.
  opdater(s) { if (s.fase === 'tael' && !this.ur) s.fase = 'klar'; },
  vis: '<div class="nedtaelling"><b id="tal">3</b></div>',
};

// Tid på en tur. s.rest er sekunder tilbage, s.gaar er sand, mens uret går. Uret står stille, når en dialog er åben,
// og går på pause, hvis man forlader spillet. Kalder handlingen "tidsup", når tiden er gået.
const Ur = {
  ur: 0, lyd: null,
  stop() { clearInterval(this.ur); this.ur = 0; },
  start(s) {
    this.stop();
    s.gaar = true;
    try { this.lyd ??= new AudioContext(); this.lyd.resume(); } catch {}
    const id = App.game().id;
    this.ur = setInterval(() => {
      if (App.game()?.id !== id || App.state[id] !== s || s.skaerm !== 'spil' || !s.gaar) { this.stop(); s.gaar = false; App.save(); return; }
      if (s.ark) return;
      s.rest--;
      const v = document.getElementById('ur');
      if (v) { v.outerHTML = this.vis(s); }
      if (s.rest === 10) App.say('10 sekunder tilbage');
      if (s.rest > 0) { App.save(); return; }
      this.stop(); s.gaar = false; this.bip();
      Faelles.sidst = Date.now() + 700; // man når tit at trykke én gang for meget
      App.say('Tiden er gået');
      App.act('tidsup');
    }, 1000);
  },
  opdater(s) { if (s.gaar && !this.ur) s.gaar = false; },
  vis: s => `<div class="ur${s.rest <= 10 ? ' snart-slut' : ''}" id="ur"><b>${Math.floor(s.rest / 60)}:${String(s.rest % 60).padStart(2, '0')}</b><span class="sr">tilbage</span><span class="streg"><i style="width:${s.rest / s.tid * 100}%"></i></span>${s.tag ? `<small>${Math.max(0, s.tag.reduce((n, t) => n + t.r, 0))} point</small>` : ''}</div>`,
  bip() {
    navigator.vibrate?.(400);
    try {
      const l = this.lyd, t = l.currentTime;
      for (const [n, hz] of [660, 520, 390].entries()) {
        const o = l.createOscillator(), g = l.createGain();
        o.type = 'triangle'; o.frequency.value = hz;
        g.gain.setValueAtTime(.35, t + n * .2); g.gain.exponentialRampToValueAtTime(.001, t + n * .2 + .19);
        o.connect(g).connect(l.destination); o.start(t + n * .2); o.stop(t + n * .2 + .2);
      }
    } catch {}
  },
};
