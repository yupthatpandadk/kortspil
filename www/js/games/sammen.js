// Spil på flere telefoner. Serveren (server/spil.js) styrer reglerne; her vises kun det, den sender.
// V er den sidste besked fra serveren. Den gemmes ikke, for serveren sender den igen, når man kommer tilbage.
{
const F = Faelles, B = Forbindelse;
let V = null, fejl = null, soeger = false, adresse, kladde = '', skjult = false, streger = [], slutter = 0, laas = null, kortVist = false;
const navn = id => esc(V.spillere.find(p => p.id === id)?.navn ?? 'En, der er gået');
const navne = ids => F.og(ids.map(navn));
const knap = (id, a, tekst, v, kl = 'knap') => `<button class="${kl}" id="${id}" data-do="gor" data-a="${a}" ${v === undefined ? '' : `data-v="${esc(v)}"`}>${tekst}</button>`;
const st = () => App.state.sammen;
const link = () => `${adresse}/?kode=${V.kode}`;

/* Før spillet */
const ind = s => {
  const mangler = adresse === '' || adresse === null;
  return `<div class="side">${F.top('')}<h1 class="farvetitel">Spil på flere telefoner</h1>
  <form class="panel">
    ${fejl ? `<p class="fejl" role="alert">${esc(fejl)}</p>` : ''}
    ${s.kode && s.noegle ? `<div class="igen"><p>I var i gang med spil <b>${esc(s.kode)}</b>.</p><button type="button" class="knap hvid" id="tilbageind" data-do="tilbageind">Gå tilbage til spillet</button></div>` : ''}
    <fieldset><legend>Dit navn</legend><input id="ditnavn" data-input="ditnavn" value="${esc(s.navn)}" maxlength="14" autocomplete="off" enterkeyhint="done" aria-label="Dit navn" placeholder="Skriv dit navn"></fieldset>
    <fieldset><legend>Har du en kode?</legend><div class="kodelinje"><input id="kode" data-input="kode" value="${esc(s.skriv || '')}" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="Kode på fire bogstaver" placeholder="ABCD"><button type="button" class="knap" id="deltag" data-do="deltag">Vær med</button></div></fieldset>
    <fieldset><legend>Eller start et nyt spil</legend><div class="spilvalg">${Object.entries(FLERE).map(([id, k]) => `<button type="button" class="${k}" id="vaelg-${id}" data-do="opret" data-v="${id}">${esc(App.games.find(g => g.id === id).navn)}</button>`).join('')}</div></fieldset>
  </form>
  ${B.status === 'forbinder' || soeger ? '<p class="besked" role="status">Forbinder …</p>' : ''}
  ${mangler || s.adresse || s.visadr ? `<form class="panel"><fieldset><legend>Serverens adresse</legend>
      <p class="hint">${adresse === '' ? 'Der er ikke sat en server op endnu.' : adresse === null ? 'Appen kunne ikke finde serveren. Tjek, om telefonen er på nettet, eller skriv adressen her.' : 'Lad feltet være tomt for at bruge den faste server.'}</p>
      <input id="adresse" data-input="adresse" value="${esc(s.adresse || '')}" autocomplete="off" autocapitalize="none" spellcheck="false" inputmode="url" aria-label="Serverens adresse" placeholder="spil.eksempel.dk"></fieldset></form>` : '<button class="link" id="visadr" data-do="visadr">Brug en anden server</button>'}</div>`;
};

/* Fælles for alle skærme i et spil */
const top = titel => `${F.top(titel, 1).replace(/<button class="rund" id="pointknap".*?<\/button>/s, V.fase === 'lobby' ? '' : '$&')}<div data-del="net" id="net" role="status">${B.status !== 'aaben' ? '<p class="net">Forbinder igen …</p>' : ''}</div>`;
const styrer = (id, a, tekst, vent) => V.vaert ? knap(id, a, tekst) : `<p class="vaerdi">${vent || `${esc(V.styrer)} går videre, når I er klar.`}</p>`;
const klarliste = () => `<ul class="klarliste" id="klarliste" data-del="klar" aria-label="Hvem har svaret">${V.spillere.filter(p => p.med).map(p => `<li class="${p.klar ? 'ja' : ''}${p.online ? '' : ' vaek'}">${esc(p.navn)}<span class="sr">${p.klar ? ' har svaret' : p.online ? ' mangler' : ' er væk'}</span></li>`).join('')}</ul>`;
const tving = () => V.vaert ? knap('luk-runde', 'luk', 'Gå videre uden at vente', undefined, 'link') : '';
const runde = () => V.spil === 'tegn-og-gaet' ? `Tegning ${V.runde} af ${V.runder}` : V.spil === 'spionen' ? `Runde ${V.runde} af ${V.runder}` : `Kort ${V.runde} af ${V.runder}`;

const lobby = () => {
  const min = V.min - V.spillere.length;
  return `<div class="side">${top('')}
    <section class="kodekort"><p>${V.vaert ? 'Vis koden til de andre' : 'Du er med i spil'}</p><h1 aria-label="Kode ${V.kode.split('').join(' ')}">${V.kode}</h1>
      <div class="qr">${qr(link())}</div><p>Skan koden, eller åbn <b>${esc(adresse.replace(/^https?:\/\//, ''))}</b></p>
      <button class="knap hvid" id="del" data-do="del">${kortVist ? 'Linket er kopieret' : 'Send link'}</button></section>
    <section class="panel"><fieldset><legend>${F.ental(V.spillere.length, 'spiller', 'spillere')}</legend><ul class="deltagere">${V.spillere.map(p => `<li class="${p.online ? '' : 'vaek'}"><span>${esc(p.navn)}${p.id === V.dig ? ' (dig)' : ''}${p.online ? '' : ' er væk'}</span>${V.vaert && p.id !== V.dig ? `<button class="rund" id="smid-${p.id}" data-do="gor" data-a="smid" data-v="${p.id}" aria-label="Tag ${esc(p.navn)} ud">${ikon('luk')}</button>` : ''}</li>`).join('')}</ul></fieldset>
    ${V.vaert ? `<fieldset><legend>Spil</legend><div class="chips">${V.spillene.map(([k, n]) => `<button type="button" id="spil-${k}" data-do="gor" data-a="spil" data-v="${k}" aria-pressed="${k === V.spil}">${esc(n)}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Emner</legend><div class="chips">${V.kat.map(([k, n, ja]) => `<button type="button" id="kat-${k}" data-do="gor" data-a="kat" data-v="${k}" aria-pressed="${ja}">${esc(n)}</button>`).join('')}</div></fieldset>
      <fieldset><legend>${V.prSpiller ? 'Tegninger til hver' : V.spil === 'spionen' ? 'Runder' : 'Antal kort'}</legend><div class="segment">${V.antalvalg.map(n => `<button type="button" id="antal-${n}" data-do="gor" data-a="antal" data-tal="${n}" aria-pressed="${n === V.antal}">${n}</button>`).join('')}</div></fieldset>`
      : `<p>I skal spille <b>${esc(V.navn)}</b>.</p>`}</section>
    <div class="bund">${fejl ? `<p class="fejl" role="alert">${esc(fejl)}</p>` : ''}${!V.vaert ? `<p class="vaerdi">${esc(V.styrer)} starter spillet.</p>` : min > 0 ? `<button class="knap" id="start" disabled>Mangler ${F.ental(min, 'spiller', 'spillere')}</button>` : knap('start', 'start', `Start ${esc(V.navn)}`)}</div></div>`;
};
const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR-kode med link til spillet" shape-rendering="crispEdges"><path d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z" fill="#fff"/><path d="${d}" fill="#111"/></svg>`; };

/* Resultatet af en runde: hvad skete der, og hvem fik point */
const resultat = (titel, tekst) => {
  const { ids, pt } = V.pkt, mig = ids.includes(V.dig);
  return `<div class="rundeslut">${mig ? `<b class="plus">+${pt}</b>` : ''}<h2>${titel}</h2>${tekst || ''}${ids.length ? `<p class="vaerdi">${pt} point til ${ids.length === V.spillere.length ? 'alle' : navne(ids)}</p>` : '<p class="vaerdi">Ingen får point.</p>'}</div>`;
};
const naeste = () => styrer('videre', 'videre', V.runde < V.runder ? 'Næste' : 'Se vinderen');
const folk = (a, uden) => `<div class="gaettere vaelg">${V.spillere.filter(p => p.med && p.id !== uden).map(p => `<button id="p-${p.id}" data-do="gor" data-a="${a}" data-v="${p.id}" aria-pressed="${V.svar === p.id}">${esc(p.navn)}</button>`).join('')}</div>`;
const stemmer = l => `<ul class="stemmer">${(l || []).map(x => `<li><span>${navn(x.id)}</span><b>${x.n}</b></li>`).join('')}</ul>`;
const kort = (ind, kl = '') => `<article class="hemmelig ${kl}">${ind}</article>`;

const SKAERM = {
  spionen(d) {
    const ordkort = skjult ? kort('<p>Dit kort er skjult</p><h1>• • •</h1>', 'lille') : d.spion ? kort(`<p>Du er</p><h1>Spionen</h1><p>Emnet er ${esc(d.emne.toLowerCase())}. Lad, som om du kender ordet.</p>`, 'lille') : kort(`<p>Ordet er</p><h1>${esc(d.ord)}</h1><p>Én af de andre er spion og kender ikke ordet.</p>`, 'lille');
    const mit = ordkort + `<button class="link" id="skjul" data-do="skjul">${skjult ? 'Vis mit kort' : 'Skjul mit kort'}</button>`;
    if (V.fase === 'snak') return [`${mit}<p class="vaerdi"><b>${esc(d.foerst)}</b> begynder og stiller en anden et spørgsmål om ordet. Den, der svarer, spørger den næste.</p>`, V.vaert ? knap('stem', 'stem', 'Vi er klar til at stemme') : `<p class="vaerdi">${esc(V.styrer)} starter afstemningen.</p>`];
    if (V.fase === 'svar') return [`<h2 class="spg">Hvem er spionen?</h2>${d.lige ? '<p class="vaerdi">Det stod lige. Stem igen.</p>' : ''}${folk('svar', V.dig)}${klarliste()}`, tving()];
    if (V.fase === 'gaet') return [`<h2 class="spg">I fandt spionen!</h2>${stemmer(d.stemmer)}${d.valg ? `<p class="vaerdi">Hvad var ordet? Du har ét forsøg.</p><div class="gaettere ordvalg">${d.valg.map((o, i) => `<button id="o-${i}" data-do="gor" data-a="gaet" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : `<p class="vaerdi">${navn(d.hvem)} prøver at gætte ordet.</p>`}`, tving()];
    const h = navn(d.hvem);
    return [kort(`<p>Ordet var</p><h1>${esc(d.ord)}</h1>`, 'lille') + (d.flygtet ? resultat('Spionen forlod spillet') : d.fundet ? resultat(d.gaettet === d.ord ? `${h} gættede ordet` : `${h} er afsløret`, d.gaettet && d.gaettet !== d.ord ? `<p>Spionen gættede på ${esc(d.gaettet)}.</p>` : '') : resultat(`${h} var spionen og slap væk`)) + stemmer(d.stemmer), naeste()];
  },
  'hvem-er-mest'(d) {
    if (V.fase === 'svar') return [kort(`<h1>${esc(d.tekst)}</h1>`, 'spm lille') + folk('svar') + klarliste(), tving()];
    return [kort(`<h1>${esc(d.tekst)}</h1>`, 'spm lille') + resultat(d.mest ? `${navn(d.mest)} fik flest stemmer` : 'I kunne ikke blive enige') + stemmer(d.stemmer), naeste()];
  },
  'sandt-eller-falsk'(d) {
    const k = kort(`<h1>${esc(d.tekst)}</h1>${V.fase === 'svar' ? '' : `<p class="dom ${d.sandt ? 'Sandt' : 'Falsk'}">${d.sandt ? 'Sandt' : 'Falsk'}</p><p>${esc(d.hvorfor)}</p>`}`, 'spm lille');
    if (V.fase === 'svar') return [k + `<div class="par sf">${[[1, 'Sandt'], [0, 'Falsk']].map(([v, t]) => `<button class="knap ${t}" id="sf-${v}" data-do="gor" data-a="svar" data-ja="${v}" aria-pressed="${V.svar === !!v}">${t}</button>`).join('')}</div>${klarliste()}`, tving()];
    const r = d.svar[V.dig];
    return [k + resultat(r === undefined ? 'Du svarede ikke' : r === d.sandt ? 'Du havde ret' : 'Du tog fejl'), naeste()];
  },
  'sig-det-samme'(d) {
    const k = kort(`<h1>${esc(d.tekst)}</h1>`, 'spm lille');
    if (V.fase === 'svar') return [k + `<form class="svarlinje" data-send="svar"><input id="felt" data-input="kladde" maxlength="40" autocomplete="off" enterkeyhint="send" value="${esc(kladde)}" aria-label="Dit svar" placeholder="Skriv det, de andre skriver"><button class="knap" id="sendsvar">Svar</button></form>
      <div data-del="mitsvar" id="mitsvar">${V.svar ? `<p class="vaerdi">Du har svaret <b>${esc(V.svar)}</b>. Du kan rette det, til alle er klar.</p>` : ''}</div>${klarliste()}`, tving()];
    const { ids, pt } = V.pkt;
    return [k + resultat(!ids.length ? 'Ingen sagde det samme' : pt === 2 ? 'Alle sagde det samme!' : ids.includes(V.dig) ? 'Du har en makker' : 'Du stod alene') + `<ul class="stemmer">${d.grupper.map(g => `<li class="${g.p.length > 1 ? 'fler' : ''}"><span><b>${esc(g.t)}</b><br>${navne(g.p)}</span>${g.p.length > 1 ? `<b>${g.p.length}</b>` : ''}</li>`).join('')}</ul>`, naeste()];
  },
  'tegn-og-gaet'(d) {
    const mig = d.tegner === V.dig, n = navn(d.tegner);
    if (V.fase === 'klar') return mig ? [kort(`<p>Tegn</p><h1>${esc(d.ord)}</h1><p>Kun du kan se ordet. Tegningen vises på de andres telefoner.</p>`), knap('begynd', 'begynd', `Begynd at tegne <small>${d.sek} sekunder</small>`) + knap('andet', 'andet', 'Et andet ord', undefined, 'link')]
      : [kort(`<p>Gør dig klar til at gætte</p><h1>${n}</h1><p>skal tegne og ser på sit ord.</p>`, 'lukket'), tving()];
    const l = `<div class="laerred firkant"><canvas id="laerred" aria-label="Tegning af ${n}"></canvas></div>`;
    const gaet = `<ul class="gaetliste" id="gaetliste" data-del="gaet" aria-live="polite">${d.gaet.map((g, i) => [g, i]).slice(-12).reverse().map(([g, i]) => `<li>${mig ? `<button data-do="gor" data-a="godkend" data-tal="${i}" id="gk-${i}" aria-label="Godkend ${esc(g.t)} fra ${navn(g.p)}"><b>${esc(g.t)}</b> ${navn(g.p)}</button>` : `<b>${esc(g.t)}</b> ${navn(g.p)}`}</li>`).join('')}</ul>`;
    if (V.fase === 'tegn') return [`${ur()}${mig ? `<p class="ditord">Tegn: <b>${esc(d.ord)}</b></p>` : ''}${l}${mig ? `${Laerred.palet(st().farve)}<p class="vaerdi">Tryk på et gæt, hvis det er godt nok.</p>` : `<form class="svarlinje" data-send="gaet"><input id="felt" data-input="kladde" maxlength="40" autocomplete="off" enterkeyhint="send" value="${esc(kladde)}" aria-label="Dit gæt" placeholder="Hvad er det?"><button class="knap" id="sendsvar">Gæt</button></form>`}${gaet}`, ''];
    return [l + resultat(d.vinder ? `${navn(d.vinder)} gættede den` : 'Ingen gættede den', `<p class="losning">Ordet var: ${esc(d.ord)}</p>`), naeste()];
  },
};
const rest = () => Math.max(0, Math.ceil((slutter - Date.now()) / 1000));
const ur = () => Ur.vis({ rest: rest(), tid: V.d.sek });

const stilling = () => {
  const l = [...V.spillere].sort((a, b) => b.point - a.point), max = l[0].point;
  return `<ol class="stilling">${l.map(p => `<li class="${max && p.point === max ? 'forrest' : ''}"><span>${esc(p.navn)}</span><b>${p.point}</b><i style="width:${max ? p.point / max * 100 : 0}%"></i></li>`).join('')}</ol>`;
};
const slut = () => {
  const max = Math.max(...V.spillere.map(p => p.point)), v = V.spillere.filter(p => p.point === max).map(p => esc(p.navn));
  return `<div class="side">${top('Spillet er slut')}<div class="besked vinder"><h1>${!max ? 'Ingen fik point' : v.length > 2 ? 'Uafgjort!' : v.length > 1 ? `Uafgjort mellem ${F.og(v)}` : `${v[0]} vinder!`}</h1></div>${F.podie([...V.spillere].sort((a, b) => b.point - a.point).map(p => ({ navn: p.navn, n: p.point })))}
    <div class="bund">${V.vaert ? knap('igen', 'lobby', 'Spil igen, eller vælg et andet spil') : `<p class="vaerdi">${esc(V.styrer)} kan starte et nyt spil.</p>`}<button class="link" id="forlad" data-do="forlad">Forlad spillet</button></div></div>`;
};
const spil = () => {
  if (!V.med) return `<div class="side">${top(runde())}${kort('<p>Du er med fra</p><h1>Næste runde</h1><p>De andre er midt i en runde lige nu.</p>', 'lukket')}</div>`;
  const [midt, bund] = SKAERM[V.spil](V.d);
  return `<div class="side sammenside">${top(runde())}${midt}<div class="bund">${bund}</div></div>`;
};

const REGLER = {
  '': '<p>Én starter et spil og får en kode. De andre skriver koden eller skanner QR-koden, og så er I med på hver jeres telefon.</p><h3>Uden app</h3><p>Den, der ikke har appen, kan åbne linket i sin browser.</p><h3>Ryger forbindelsen?</h3><p>Appen forbinder selv igen, og du beholder dine point. De andre venter 20 sekunder på dig.</p>',
  spionen: '<p>Alle ser det samme ord på deres telefon, undtagen spionen. Spørg hinanden på skift, og stem så på den, I tror er spionen.</p><h3>Point</h3><p>Slipper spionen væk, får spionen 2 point. Bliver spionen fundet, må spionen vælge mellem 12 ord. Er det rigtigt, får spionen 1 point. Ellers får alle andre 1 point.</p>',
  'hvem-er-mest': '<p>Vælg den, spørgsmålet passer bedst på. Du må gerne vælge dig selv. Ingen kan se, hvad du svarer, før alle er klar.</p><h3>Point</h3><p>Alle, der valgte den, som fik flest stemmer, får 1 point. Står det lige, får ingen point.</p>',
  'sandt-eller-falsk': '<p>Er påstanden sand eller fundet på? Svar på din egen telefon.</p><h3>Point</h3><p>Alle, der har ret, får 1 point.</p>',
  'sig-det-samme': '<p>Skriv det svar, du tror, de andre skriver.</p><h3>Point</h3><p>Har du skrevet det samme som mindst én anden, får du 1 point. Skriver alle det samme, får alle 2 point. Store bogstaver og små slåfejl gør ikke noget.</p>',
  'tegn-og-gaet': '<p>Én tegner, og de andre skriver deres gæt. Tegningen kommer frem på alle telefoner med det samme.</p><h3>Point</h3><p>Den, der først skriver det rigtige, får 1 point, og det gør den, der tegner, også. Den, der tegner, kan trykke på et gæt, hvis det er godt nok.</p><h3>Det må du ikke</h3><p>Du må ikke tegne bogstaver eller tal.</p>',
};
const ark = s => {
  if (!s.ark) return '';
  const a = { regler: ['Spilleregler', REGLER[V?.spil || ''], 'Luk'], point: ['Stilling', V ? stilling() : '', 'Luk'],
    stop: ['Vil du forlade spillet?', '<p>De andre kan spille videre uden dig. Du kan også bare lukke appen og komme tilbage senere.</p><button class="knap" id="forlad" data-do="forlad">Forlad spillet</button>', 'Bliv i spillet'] }[s.ark];
  return `<dialog aria-labelledby="arktitel"><h2 id="arktitel">${a[0]}</h2>${a[1]}<button class="knap hvid" id="luk" data-do="luk">${a[2]}</button></dialog>`;
};
const vis = s => (!V ? ind(s) : V.fase === 'lobby' ? lobby() : V.fase === 'slut' ? slut() : spil()) + ark(s);

/* Tegn skærmen om. Skriver eller tegner man, skiftes kun de dele ud, der er ændret, så tastatur og streg får fred. */
let noegle = '';
const paa = () => App.game()?.id === 'sammen';
const tegn = () => {
  if (!paa()) return;
  const ny = V ? [V.kode, V.spil, V.fase, V.runde, V.med, V.vaert, V.d?.lige, V.d?.ord].join() : '';
  const samme = V && ny === noegle && ['svar', 'tegn'].includes(V.fase) && !document.querySelector('#app dialog');
  noegle = ny;
  if (!samme) { App.render(); return; }
  const t = document.createElement('template'); t.innerHTML = vis(App.now());
  for (const e of t.content.querySelectorAll('[data-del]')) { const g = document.getElementById(e.id); if (g && g.outerHTML !== e.outerHTML) g.replaceWith(e); }
  for (const e of t.content.querySelectorAll('[aria-pressed]')) document.getElementById(e.id)?.setAttribute('aria-pressed', e.getAttribute('aria-pressed'));
};

/* Forbindelsen */
const vaagen = async () => { try { if (V && !document.hidden && (!laas || laas.released)) laas = await navigator.wakeLock.request('screen'); } catch {} };
document.addEventListener('visibilitychange', vaagen);
const ud = tekst => { const s = st(); V = null; fejl = tekst || null; s.kode = s.noegle = ''; s.ark = null; streger = []; B.luk(); laas?.release?.().catch(() => {}); laas = null; App.save(); tegn(); };
B.aendret = () => { if (V && ['svar', 'tegn'].includes(V.fase)) tegn(); else if (paa()) App.render(); };
B.modtag = m => {
  const s = st();
  if (m.t === 'inde') { s.kode = m.kode; s.noegle = m.noegle; s.skriv = ''; fejl = null; App.save(); }
  else if (m.t === 'vis') {
    const nyRunde = !V || V.runde !== m.runde || V.fase === 'lobby';
    if (nyRunde) { kladde = ''; skjult = false; streger = []; }
    if (V && V.fase !== m.fase) { fejl = null; if (paa()) scrollTo(0, 0); App.say(m.fase === 'resultat' ? 'Resultatet er klar' : ''); }
    V = m; if (m.d?.rest !== undefined) slutter = Date.now() + m.d.rest * 1000;
    vaagen(); tegn();
  } else if (m.t === 'tegning') { streger = m.streger; Laerred.tegnAlt(streger); }
  else if (m.t === 'streg') {
    if (m.op === 'ny') { const x = { f: m.f, p: m.p }; streger.push(x); Laerred.streg(x); }
    else if (m.op === 'mere') { const x = streger.at(-1); if (x?.p) { const n = x.p.length; x.p.push(...m.p); Laerred.streg(x, n - 2); } }
    else { m.op === 'vaek' ? streger.pop() : streger.push({ ryd: 1 }); Laerred.tegnAlt(streger); }
  } else if (m.t === 'fejl') { fejl = m.tekst; if (!V) B.luk(); if (paa()) App.render(); }
  else if (m.t === 'slut') ud(m.tekst);
  else if (m.t === 'andet') { B.luk(); V = null; fejl = 'Du spiller nu videre i et andet vindue.'; if (paa()) App.render(); }
};
const findServer = async () => { soeger = true; const s = st(), egen = s.adresse; const a = await B.find(egen); soeger = false; if (egen === st().adresse) adresse = a; if (paa() && !V) App.render(); return adresse; };
const forbind = async hilsen => {
  const s = st(); fejl = null;
  if (!s.navn.trim() && hilsen.t !== 'igen') { fejl = 'Skriv dit navn først.'; App.render(); return; }
  if (!adresse) await findServer();
  if (!adresse) { fejl = 'Appen har ingen server at forbinde til.'; App.render(); return; }
  // Når forbindelsen har været nede, går man ind igen med sin egen nøgle.
  B.aabn(adresse, () => s.noegle && (V || hilsen.t === 'igen') ? { t: 'med', kode: s.kode, noegle: s.noegle, igen: true } : hilsen);
};

// Streger sendes samlet, så nettet kan følge med.
let puls = [], pulsUr = 0;
const toem = () => { clearTimeout(pulsUr); pulsUr = 0; while (puls.length) B.send({ t: 'streg', op: 'mere', p: puls.splice(0, 300) }); };
setInterval(() => { if (V?.fase === 'tegn' && paa()) { const u = document.getElementById('ur'); if (u) u.outerHTML = ur(); } }, 500);
addEventListener('resize', () => { if (paa()) Laerred.tegnAlt(streger); });
document.addEventListener('submit', e => { const a = e.target.dataset.send; if (a && paa()) App.game().handlinger.sendtekst(st(), a); }); // uden at tegne om, så tastaturet bliver oppe
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'kode') App.act('deltag'); });

App.register({
  id: 'sammen', navn: 'Spil på flere telefoner', skjult: true, beskrivelse: '', fakta: '', forside: () => '',
  tema: () => `farvespil ${V ? FLERE[V.spil] : 'online'}`,
  igang: s => s?.noegle && `Gå tilbage til spil ${s.kode}`,
  start: () => ({ navn: F.kendte(1)[0], kode: '', noegle: '', skriv: '', adresse: '', farve: 0, ark: null }),
  opdater(s) {
    if (App.linkkode) { s.skriv = App.linkkode; App.linkkode = null; }
    if (adresse === undefined && !soeger) { soeger = true; setTimeout(async () => { await findServer(); if (s.noegle && adresse && !V && !s.skriv) forbind({ t: 'igen' }); }); }
  },
  efter: () => {
    if (V?.fase === 'tegn' || V?.fase === 'resultat') Laerred.efter(streger, {
      maa: () => V?.fase === 'tegn' && V.d.tegner === V.dig && B.status === 'aaben', farve: () => st().farve,
      ny: x => { toem(); B.send({ t: 'streg', op: 'ny', f: x.f, p: x.p }); }, mere: p => { puls.push(...p); pulsUr ||= setTimeout(toem, 45); }, slut: toem });
  },
  vis,
  handlinger: {
    ark: F.handlinger.ark, luk: F.handlinger.luk,
    ditnavn(s, v) { s.navn = v; }, kode(s, v, el) { s.skriv = el.value = v.toUpperCase().replace(/[^A-Z]/g, ''); },
    adresse(s, v) { s.adresse = B.rens(v); adresse = s.adresse || undefined; }, // tomt felt: find den faste server igen
    kladde(s, v) { kladde = v; },
    visadr(s) { s.visadr = true; },
    deltag(s) { if (s.skriv.length !== 4) { fejl = 'Koden er på fire bogstaver.'; return; } s.noegle = ''; forbind({ t: 'med', kode: s.skriv, navn: s.navn }); },
    opret(s, v) { s.noegle = ''; forbind({ t: 'opret', spil: v, navn: s.navn }); },
    tilbageind() { forbind({ t: 'igen' }); },
    gor(s, v, el) { fejl = null; B.send({ t: 'act', a: el.dataset.a, v: el.dataset.tal ? +el.dataset.tal : el.dataset.ja ? el.dataset.ja === '1' : v }); },
    sendtekst(s, a) { const t = kladde.trim(); if (t && B.send({ t: 'act', a, v: t })) { kladde = ''; const f = document.getElementById('felt'); if (f) f.value = ''; } },
    skjul() { skjult = !skjult; },
    farve(s, v) { s.farve = +v; },
    stregvaek() { toem(); streger.pop(); B.send({ t: 'streg', op: 'vaek' }); },
    ryd() { toem(); if (streger.length && !streger.at(-1).ryd) { streger.push({ ryd: 1 }); B.send({ t: 'streg', op: 'ryd' }); } },
    forlad() { B.send({ t: 'forlad' }); ud(); },
    async del() {
      const url = link();
      try { if (navigator.share) { await navigator.share({ title: 'Kortspil', text: `Spil med! Koden er ${V.kode}`, url }); return; } } catch { return; }
      try { await navigator.clipboard.writeText(url); kortVist = true; setTimeout(() => { kortVist = false; if (paa() && V?.fase === 'lobby') App.render(); }, 2500); App.render(); } catch {}
    },
  },
});
}
