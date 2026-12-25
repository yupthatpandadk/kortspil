// Byggeklodser, som spillene deler: spillere, point, topbjælke, valg og dialoger.
// Et spils tilstand har: spillere [navn], log [{ p: spillernr, liste af numre eller -1, pt: point, l: evt. oplæser }],
// ark (åben dialog) og evt. trin (hvor mange linjer i loggen der hører til ét kort).
const Faelles = {
  navn: (s, i) => s.spillere[i].trim() || `Spiller ${i + 1}`,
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

  spillere(s, min, titel) {
    return `<fieldset><legend>${titel}</legend>
      ${s.spillere.map((p, i) => `<div class="spiller"><input id="spiller-${i}" data-input="navn" data-i="${i}" value="${esc(p)}" placeholder="Spiller ${i + 1}" maxlength="14" autocomplete="off" enterkeyhint="done" aria-label="Navn på spiller ${i + 1}">
        ${s.spillere.length > min ? `<button class="rund" type="button" data-do="fjern" data-v="${i}" aria-label="Fjern ${esc(this.navn(s, i))}">${ikon('luk')}</button>` : ''}</div>`).join('')}
      ${s.spillere.length < 8 ? `<button type="button" class="tilfoej" id="tilfoej" data-do="tilfoej">${ikon('plus')}Tilføj spiller</button>` : ''}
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
    return `<div class="scroll"><table><thead><tr><th scope="col">Kort</th>${s.spillere.map((_, i) => `<th scope="col">${esc(this.navn(s, i))}</th>`).join('')}</tr></thead>
      <tbody>${kort.map((l, n) => `<tr><th scope="row">${n + 1}</th>${s.spillere.map((_, i) => `<td>${this.sum(s, i, l) || (l[0].l === i ? '<small>læser</small>' : '–')}</td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">I alt</th>${s.spillere.map((_, i) => `<td>${this.sum(s, i)}</td>`).join('')}</tr></tfoot></table></div>`;
  },

  slut(s) {
    const liste = s.spillere.map((_, i) => ({ i, n: this.sum(s, i) })).sort((a, b) => b.n - a.n), max = liste[0].n;
    const v = liste.filter(p => p.n === max).map(p => esc(this.navn(s, p.i)));
    return `<div class="side">${this.top('Spillet er slut')}
      <div class="besked vinder"><h1>${!max ? 'Ingen fik point' : v.length > 1 ? `Uafgjort mellem ${v.slice(0, -1).join(', ')} og ${v.at(-1)}` : `${v[0]} vinder!`}</h1></div>
      <ol class="stilling">${liste.map(p => `<li class="${max && p.n === max ? 'forrest' : ''}"><span>${esc(this.navn(s, p.i))}</span><b>${p.n}</b><i style="width:${max ? p.n / max * 100 : 0}%"></i></li>`).join('')}</ol>
      <section class="panel"><h2>Pointkort</h2>${this.pointkort(s)}</section>
      <div class="bund"><button class="knap" id="igen" data-do="start">Spil igen</button><button class="link" id="aendr" data-do="opsaet">Skift spillere eller kort</button></div></div>`;
  },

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
    navn(s, v, el) { s.spillere[el.dataset.i] = v; },
    tilfoej(s) { s.spillere.push(''); setTimeout(() => document.getElementById(`spiller-${s.spillere.length - 1}`)?.focus()); },
    fjern(s, v) { s.spillere.splice(v, 1); },
    antal(s, v) { s.antal = +v; },
    kat(s, v) {
      if (!s.kat.includes(v)) s.kat.push(v);
      else if (s.kat.length > 1) s.kat = s.kat.filter(k => k !== v);
    },
    fortryd(s) { s.log.length = s.i; s.ark = 'gaet'; },
    opsaet(s) { s.skaerm = 'opsaetning'; s.ark = null; scrollTo(0, 0); },
    ark(s, v) { s.ark = v; },
    luk(s) { s.ark = null; },
    pause(s) { s.ark = null; location.hash = ''; },
  },
};
