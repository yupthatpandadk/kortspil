// Byggeklodser, som spillene deler: spillere, point, topbjælke, valg og dialoger.
// Et spils tilstand har: spillere [navn], log [{ p: spillernr, liste af numre eller -1, pt: point, l: evt. oplæser }],
// ark (åben dialog) og evt. trin (hvor mange linjer i loggen der hører til ét kort).
// Med s.hold er det hold og ikke enkelte spillere, der får point.
const linjer = t => t.trim().split('\n').map(l => l.trim());
// Spil, der også kan spilles med en telefon til hver, og deres farver.
const FLERE = { 'gaet-en-sang': 'gaetfler', krypteret: 'kryptfler', spionen: 'spion', 'forbudte-ord': 'forbud', mimeleg: 'mime', 'hvem-er-mest': 'mest', 'tegn-og-gaet': 'tegn', 'sandt-eller-falsk': 'sandt', 'sig-det-samme': 'samme' };
const Faelles = {
  kald: s => s.hold ? 'Hold' : 'Spiller',
  navn: (s, i) => s.spillere[i].trim() || `${Faelles.kald(s)} ${i + 1}`,
  og: l => l.length > 1 ? `${l.slice(0, -1).join(', ')} og ${l.at(-1)}` : l[0],
  // Navnene følger med fra et af de andre spil.
  kendte(min) {
    const k = Object.values(App.state).filter(t => !t.hold).map(t => t.spillere || []).find(p => p.some(n => n.trim())) || [];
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

  top: (titel, spil) => `<header class="top"><button class="rund" id="tilbage" data-do="${spil ? 'ark' : 'hjem'}" data-v="stop" aria-label="${spil ? 'Forlad spillet' : 'Tilbage til alle spil'}">${ikon(spil ? 'luk' : 'tilbage')}</button>
    <p>${titel}</p>${spil ? `<button class="rund" id="pointknap" data-do="ark" data-v="point" aria-label="Vis pointkort">${ikon('point')}</button>` : ''}
    <button class="rund" id="reglerknap" data-do="ark" data-v="regler" aria-label="Spilleregler">${ikon('hjaelp')}</button></header>`,

  segment: (navn, valg, nu) => `<div class="segment">${valg.map(([v, t]) =>
    `<button type="button" id="${navn}-${v}" data-do="${navn}" data-v="${v}" aria-pressed="${v == nu}">${t}</button>`).join('')}</div>`,

  spillere(s, min, titel, maks = 8) {
    const kald = this.kald(s);
    return `<fieldset><legend>${titel}</legend>
      ${s.spillere.map((p, i) => `<div class="spiller"><input id="spiller-${i}" data-input="navn" data-i="${i}" value="${esc(p)}" placeholder="${kald} ${i + 1}" maxlength="14" autocomplete="off" enterkeyhint="done" aria-label="Navn på ${kald.toLowerCase()} ${i + 1}">
        ${s.spillere.length > min ? `<button class="rund" type="button" data-do="fjern" data-v="${i}" aria-label="Fjern ${esc(this.navn(s, i))}">${ikon('luk')}</button>` : ''}</div>`).join('')}
      ${s.spillere.length < maks ? `<button type="button" class="tilfoej" id="tilfoej" data-do="tilfoej">${ikon('plus')}Tilføj ${kald.toLowerCase()}</button>` : ''}
    </fieldset>`;
  },
  kategorier: (s, alle, titel) => `<fieldset><legend>${titel}</legend><div class="chips">${Object.entries(alle).map(([k, v]) =>
    `<button type="button" id="kat-${k}" data-do="kat" data-v="${k}" aria-pressed="${s.kat.includes(k)}">${v.navn}</button>`).join('')}</div></fieldset>`,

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
  // Står flere lige, deler de trin.
  podie(l) {
    if (!l[0]?.n) return `<ol class="stilling">${l.map(p => `<li><span>${esc(p.navn)}</span><b>${p.n}</b></li>`).join('')}</ol>`;
    const point = [...new Set(l.map(p => p.n))], stille = document.querySelector('.skammel') ? ' stille' : '';
    const trin = point.slice(0, 3).map((n, k) => {
      const hold = l.filter(p => p.n === n), vis = hold.slice(0, 3);
      return `<li class="trin${k + 1}"><div class="folk">${k ? '' : '<svg class="kongekrone" viewBox="0 0 40 26" aria-hidden="true"><path d="M3 23L1 6l10 7L20 2l9 11 10-7-2 17z" fill="#ffc21f" stroke="#3b2500" stroke-width="2.5" stroke-linejoin="round"/></svg>'}
        <div class="medaljer" aria-hidden="true">${vis.map(p => `<i>${esc(p.navn.match(/^(?:Spiller|Hold) (\d+)$/)?.[1] || [...p.navn][0].toUpperCase())}</i>`).join('')}</div>
        <span>${vis.map(p => esc(p.navn)).join('<br>')}${hold.length > 3 ? `<br>og ${hold.length - 3} til` : ''}</span></div>
        <div class="klods"><b><span class="sr">Plads </span>${k + 1}</b><small>${n} point</small></div></li>`;
    }).join('');
    const rest = l.filter(p => point.indexOf(p.n) > 2);
    return `<ol class="skammel${stille}">${trin}</ol>${rest.length ? `<ol class="stilling">${rest.map(p => `<li><span>${point.indexOf(p.n) + 1}. ${esc(p.navn)}</span><b>${p.n}</b><i style="width:${p.n / l[0].n * 100}%"></i></li>`).join('')}</ol>` : ''}`;
  },

  slut(s, ekstra = '') {
    const liste = s.spillere.map((_, i) => ({ i, n: this.sum(s, i) })).sort((a, b) => b.n - a.n), max = liste[0].n;
    const v = liste.filter(p => p.n === max).map(p => esc(this.navn(s, p.i)));
    return `<div class="side">${this.top('Spillet er slut')}
      <div class="besked vinder"><h1>${!max ? 'Ingen fik point' : v.length > 2 ? 'Uafgjort!' : v.length > 1 ? `Uafgjort mellem ${v.join(' og ')}` : `${v[0]} vinder!`}</h1></div>
      ${this.podie(liste.map(p => ({ navn: this.navn(s, p.i), n: p.n })))}
      ${ekstra}<section class="panel"><h2>Pointkort</h2>${this.pointkort(s)}</section>
      <div class="bund"><button class="knap" id="igen" data-do="start">Spil igen</button><button class="link" id="aendr" data-do="opsaet">Skift spillere eller kort</button></div></div>`;
  },

  // Bunken på forsiden: titel og en lille tegning i et felt på 100 x 100.
  forside: (navn, tegning) => `<span class="farvebunke"><b>${navn}</b><svg viewBox="0 0 100 100" aria-hidden="true">${tegning}</svg></span>`,
  // Link til at spille det samme spil på flere telefoner.
  flere: () => Object.hasOwn(FLERE, App.game().id) ? '<button class="link" id="flere" data-do="flere">Spil på flere telefoner</button>' : '',
  // Hele opsætningen for et spil med "farvespil" som tema.
  opsaetning(s, { titel, min, maks, hvem = 'Hvem spiller?', alle, kat = 'Emner', foer = '', felter = '' }) {
    return `<div class="side">${this.top('')}<h1 class="farvetitel">${titel}</h1>
      <form class="panel">${foer}${this.spillere(s, min, hvem, maks)}${this.kategorier(s, alle, kat)}${felter}</form>
      <div class="bund"><button class="knap" id="start" data-do="start">Start spillet</button>${this.flere()}</div></div>`;
  },
  felt(titel, navn, valg, nu, hint) { return `<fieldset><legend>${titel}</legend>${this.segment(navn, valg, nu)}${hint ? `<p class="hint">${hint}</p>` : ''}</fieldset>`; },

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

  ark(s, regler) {
    if (!s.ark || s.ark === 'gaet') return '';
    const a = {
      regler: ['Spilleregler', regler, 'Luk'],
      point: ['Pointkort', s.log.length ? this.pointkort(s) : '<p>Der er ingen point endnu. De kommer, når det første kort er spillet.</p>', 'Luk'],
      stop: ['Vil du holde pause?', `<p>Spillet bliver gemt på telefonen, så I kan fortsætte senere.</p><button class="knap" id="pause" data-do="pause">Hold pause</button><button class="link" id="afslut" data-do="opsaet">Stop spillet og start forfra</button>`, 'Spil videre'],
    }[s.ark];
    return `<dialog aria-labelledby="arktitel"><h2 id="arktitel">${a[0]}</h2>${a[1]}<button class="knap hvid" id="luk" data-do="luk">${a[2]}</button></dialog>`;
  },

  handlinger: {
    flere(s) { (App.state.sammen ??= App.games.find(g => g.id === 'sammen').start()).spil = App.game().id; location.hash = 'sammen'; },
    navn(s, v, el) { s.spillere[el.dataset.i] = v; },
    tilfoej(s) { s.spillere.push(''); setTimeout(() => document.getElementById(`spiller-${s.spillere.length - 1}`)?.focus()); },
    fjern(s, v) { s.spillere.splice(v, 1); },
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
  vis: s => `<div class="ur${s.rest <= 10 ? ' snart-slut' : ''}" id="ur"><i style="width:${s.rest / s.tid * 100}%"></i><b>${s.rest}</b><span class="sr">sekunder tilbage</span></div>`,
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
