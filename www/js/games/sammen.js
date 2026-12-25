// Spil på flere telefoner. Serveren (server/spil.js) styrer reglerne; her vises kun det, den sender.
// V er den sidste besked fra serveren. Den gemmes ikke, for serveren sender den igen, når man kommer tilbage.
{
const F = Faelles, B = Forbindelse;
let V = null, fejl = null, soeger = false, adresse, kladde = '', skjult = false, streger = [], slutter = 0, laas = null, kortVist = false, skiftspil = false;
const navn = id => esc(V.spillere.find(p => p.id === id)?.navn ?? 'En, der er gået');
const navne = ids => F.og(ids.map(navn));
const knap = (id, a, tekst, v, kl = 'knap') => `<button class="${kl}" id="${id}" data-do="gor" data-a="${a}" ${v === undefined ? '' : `data-v="${esc(v)}"`}>${tekst}</button>`;
const st = () => App.state.sammen;
const link = () => `${adresse}/?kode=${V.kode}`;

/* Før spillet */
const ind = s => {
  const mangler = adresse === '' || adresse === null;
  return `<div class="side ark"><div class="baand">${F.top('')}<h1>Spil på flere telefoner</h1><svg class="motiv" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#0b2018" stroke-width="4"><rect x="8" y="30" width="32" height="54" rx="7" fill="#a9d3f0" transform="rotate(-10 24 57)"/><rect x="60" y="30" width="32" height="54" rx="7" fill="#f0b9cb" transform="rotate(10 76 57)"/><rect x="32" y="16" width="36" height="64" rx="7" fill="#fff"/></g><path d="M41 47l7 7 12-14" fill="none" stroke="#3b9a57" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  <div class="papir">
    ${fejl ? `<p class="fejl" role="alert">${esc(fejl)}</p>` : ''}${B.status === 'forbinder' || soeger ? '<p class="hint" role="status">Forbinder …</p>' : ''}
    ${s.kode && s.noegle ? `<section class="igen"><p>I var i gang med spil <b>${esc(s.kode)}</b>.</p><button type="button" class="knap hvid" id="tilbageind" data-do="tilbageind">Gå tilbage til spillet</button></section>` : ''}
    <section><h2>Dit navn</h2><input id="ditnavn" data-input="ditnavn" value="${esc(s.navn)}" maxlength="14" autocomplete="off" enterkeyhint="done" aria-label="Dit navn" placeholder="Skriv dit navn"></section>
    <section><h2>Har du en kode?</h2><div class="kodelinje"><input id="kode" data-input="kode" value="${esc(s.skriv || '')}" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="Kode på fire bogstaver" placeholder="ABCD"><button type="button" class="knap" id="deltag" data-do="deltag">Vær med</button></div></section>
    <section><h2>Eller start et nyt spil</h2><div class="spilvalg">${Object.keys(FLERE).map(id => App.games.find(g => g.id === id)).map(g => `<button type="button" id="vaelg-${g.id}" data-do="opret" data-v="${g.id}">${spilikon(g.id)}<span>${esc(g.navn)}</span></button>`).join('')}</div></section>
    ${mangler || s.adresse || s.visadr ? `<section><h2>Serverens adresse</h2>
      <p class="hint">${adresse === '' ? 'Der er ikke sat en server op endnu.' : adresse === null ? 'Appen kunne ikke finde serveren. Tjek, om telefonen er på nettet, eller skriv adressen her.' : 'Lad feltet være tomt for at bruge den faste server.'}</p>
      <input id="adresse" data-input="adresse" value="${esc(s.adresse || '')}" autocomplete="off" autocapitalize="none" spellcheck="false" inputmode="url" aria-label="Serverens adresse" placeholder="spil.eksempel.dk"></section>` : '<button class="link" id="visadr" data-do="visadr">Brug en anden server</button>'}</div></div>`;
};
const spilikon = id => { const g = App.games.find(g => g.id === id); return `<svg class="spilikon ${g.farve}" viewBox="-14 -14 128 128" aria-hidden="true">${g.motiv}</svg>`; };

/* Fælles for alle skærme i et spil */
const top = titel => `${F.top(titel, 1).replace(/<button class="rund" id="pointknap".*?<\/button>/s, V.fase === 'lobby' ? '' : '$&')}<div data-del="net" id="net" role="status">${B.status !== 'aaben' ? '<p class="net">Forbinder igen …</p>' : ''}</div>`;
const styrer = (id, a, tekst, vent) => V.vaert ? knap(id, a, tekst) : `<p class="vaerdi">${vent || `${esc(V.styrer)} går videre, når I er klar.`}</p>`;
const klarliste = () => `<ul class="klarliste" id="klarliste" data-del="klar" aria-label="Hvem har svaret">${V.spillere.filter(p => p.med).map(p => `<li class="${p.klar ? 'ja' : ''}${p.online ? '' : ' vaek'}">${esc(p.navn)}<span class="sr">${p.klar ? ' har svaret' : p.online ? ' mangler' : ' er væk'}</span></li>`).join('')}</ul>`;
const tving = () => V.vaert ? knap('luk-runde', 'luk', 'Gå videre uden at vente', undefined, 'link') : '';
const runde = () => ['forbudte-ord', 'mimeleg'].includes(V.spil) ? `Tur ${V.runde} af ${V.runder}` : V.spil === 'tegn-og-gaet' ? `Tegning ${V.runde} af ${V.runder}` : V.spil === 'spionen' ? `Runde ${V.runde} af ${V.runder}` : `Kort ${V.runde} af ${V.runder}`;

const holdnavn = h => `Hold ${h + 1}`;
const paaHold = h => V.spillere.filter(p => p.hold === h);
// Alle kan flytte sig selv, og værten kan flytte alle.
const holdliste = () => Array.from({ length: V.hold.n }, (_, h) => `<h3 class="holdtitel">${holdnavn(h)}</h3><ul class="deltagere">${paaHold(h).map(deltager).join('') || '<li class="ingen">Ingen endnu</li>'}</ul>`).join('');
const deltager = p => { const h = V.hold ? p.hold : V.spillere.indexOf(p) % 4; return `<li class="${p.online ? '' : 'vaek'}"><b class="maerke hold${h + 1}" aria-hidden="true">${esc([...p.navn][0].toUpperCase())}</b><span>${esc(p.navn)}</span><small>${[p.id === V.dig && 'dig', p.navn === V.styrer && p.id !== V.dig && 'starter spillet', !p.online && 'er væk'].filter(Boolean).join(', ')}</small>${V.hold && (V.vaert || p.id === V.dig) ? `<button class="flyt" id="flyt-${p.id}" data-do="gor" data-a="flyt" data-v="${p.id}" aria-label="Flyt ${esc(p.navn)} til et andet hold">Skift hold</button>` : ''}${V.vaert && p.id !== V.dig ? `<button class="vaekknap" id="smid-${p.id}" data-do="gor" data-a="smid" data-v="${p.id}" aria-label="Tag ${esc(p.navn)} ud">${ikon('luk')}</button>` : ''}</li>`; };

const antalnavn = () => V.hold ? 'Ture til hvert hold' : V.prSpiller ? (V.spil === 'tegn-og-gaet' ? 'Tegninger til hver' : 'Ture til hver') : V.spil === 'spionen' ? 'Runder' : 'Antal kort';
const lobby = () => {
  const min = V.min - V.spillere.length, segment = (id, a, l, nu, tekst = n => n) => `<div class="segment">${l.map(n => `<button type="button" id="${id}-${n}" data-do="gor" data-a="${a}" data-tal="${n}" aria-pressed="${n === nu}">${tekst(n)}</button>`).join('')}</div>`;
  return `<div class="side ark"><div class="baand">${top('')}
    <section class="kodekort"><div><p>${V.vaert ? 'Jeres kode' : 'Du er med i spil'}</p><h1 aria-label="Kode ${V.kode.split('').join(' ')}">${V.kode}</h1>
      <button class="link" id="del" data-do="del">${kortVist ? 'Linket er kopieret' : 'Send link'}</button></div><div class="qr">${qr(link())}</div></section></div>
    <div class="papir"><div class="spillinje">${spilikon(V.spil)}<p><b>${esc(V.navn)}</b><small>${V.vaert ? `${V.antal} ${antalnavn().toLowerCase().replace('antal ', '')}` : V.hold ? `${V.hold.n} hold` : 'Hver for sig'}</small></p>${V.vaert ? `<button class="link" id="skiftspil" data-do="skiftspil" aria-expanded="${skiftspil}">${skiftspil ? 'Luk' : 'Skift spil'}</button>` : ''}</div>
    ${V.vaert && skiftspil ? `<div class="spilvalg">${V.spillene.map(([k, n]) => `<button type="button" id="spil-${k}" data-do="gor" data-a="spil" data-v="${k}" aria-pressed="${k === V.spil}">${App.games.some(g => g.id === k) ? spilikon(k) : ''}<span>${esc(n)}</span></button>`).join('')}</div>` : ''}
    <section><h2>${F.ental(V.spillere.length, 'spiller', 'spillere')}</h2>${V.hold ? holdliste() : `<ul class="deltagere">${V.spillere.map(deltager).join('')}</ul>`}</section>
    ${V.vaert ? `${V.holdvalg ? `<section><h2>Hold</h2>${segment('hold', 'hold', V.holdvalg, V.hold?.n || 0, n => n ? `${n} hold` : 'Ingen')}<p class="hint">${V.hold ? 'Kun dit eget hold gætter, og holdet får pointene.' : 'Alle spiller hver for sig.'}</p></section>` : ''}
      <section><h2>Emner</h2><div class="chips">${V.kat.map(([k, n, ja]) => `<button type="button" id="kat-${k}" data-do="gor" data-a="kat" data-v="${k}" aria-pressed="${ja}">${esc(n)}</button>`).join('')}</div></section>
      <section><h2>${antalnavn()}</h2>${segment('antal', 'antal', V.antalvalg, V.antal)}</section>` : ''}</div>
    <div class="bund fast">${fejl ? `<p class="fejl" role="alert">${esc(fejl)}</p>` : ''}${!V.vaert ? `<p class="hint">${esc(V.styrer)} starter spillet.</p>` : min > 0 ? `<button class="knap" id="start" disabled>Mangler ${F.ental(min, 'spiller', 'spillere')}</button>` : knap('start', 'start', 'Start spillet')}</div></div>`;
};
const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR-kode med link til spillet" shape-rendering="crispEdges"><path d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z" fill="#fff"/><path d="${d}" fill="#111"/></svg>`; };

/* Resultatet af en runde: hvad skete der, og hvem fik point */
const resultat = (titel, tekst) => {
  const { ids, pt, hver, hold } = V.pkt, mig = ids.includes(V.dig);
  const faar = hold !== undefined ? `<p class="vaerdi">${holdnavn(hold)} får ${pt} point.</p>` : hver ? `<ul class="stemmer">${[...ids].sort((a, b) => hver[b] - hver[a]).map(i => `<li><span>${navn(i)}</span><b>+${hver[i]}</b></li>`).join('')}</ul>` : `<p class="vaerdi">${pt} point til ${ids.length === V.spillere.length ? 'alle' : navne(ids)}</p>`;
  return `<div class="rundeslut">${mig ? `<b class="plus">+${hver ? hver[V.dig] : pt}</b>` : ''}<h2>${titel}</h2>${tekst || ''}${ids.length ? faar : '<p class="vaerdi">Ingen får point.</p>'}</div>`;
};
const naeste = () => styrer('videre', 'videre', V.runde < V.runder ? 'Næste' : 'Se vinderen');
const folk = (a, uden) => `<div class="gaettere vaelg">${V.spillere.filter(p => p.med && p.id !== uden).map(p => `<button id="p-${p.id}" data-do="gor" data-a="${a}" data-v="${p.id}" aria-pressed="${V.svar === p.id}">${esc(p.navn)}</button>`).join('')}</div>`;
const stemmer = l => `<ul class="stemmer">${(l || []).map(x => `<li><span>${navn(x.id)}</span><b>${x.n}</b></li>`).join('')}</ul>`;
const kort = (ind, kl = '') => `<article class="hemmelig ${kl}">${ind}</article>`;

// Gæt og Krypteret: ledetråde på tid, og alle skriver deres gæt.
const raad = (d, vis, videre) => {
  if (V.fase === 'raad') return [`${ur()}${vis}${d.loest
    ? `<div class="rundeslut"><b class="plus">+${d.loest}</b><h2>${esc(d.ord)}</h2><p class="vaerdi">Du har den! Sig det ikke højt endnu.</p></div>`
    : `<form class="svarlinje" data-send="gaet"><input id="felt" data-input="kladde" maxlength="60" autocomplete="off" enterkeyhint="send" value="${esc(kladde)}" aria-label="Dit gæt" placeholder="Skriv dit gæt"><button class="knap" id="sendsvar">Gæt</button></form>
      <div data-del="mitsvar" id="mitsvar" role="status">${d.forkert ? `<p class="vaerdi">Det er ikke <b>${esc(d.forkert)}</b>. Prøv igen.</p>` : ''}</div>`}${klarliste()}`,
    (d.loest ? '' : `<div data-del="over" id="overboks">${knap('over', 'over', d.over ? 'Venter på de andre' : d.naeste ? `${videre} <small>${d.naeste} point</small>` : 'Jeg giver op', undefined, `knap${d.over ? ' valgt' : ''}`)}</div>`) + (V.vaert ? knap('luk-runde', 'luk', 'Slut kortet og vis svaret', undefined, 'link') : '')];
  return [kort(`<p>Svaret var</p><h1>${esc(d.ord)}</h1>${d.note ? `<p>${esc(d.note)}</p>` : ''}`, 'lille') + resultat(d.loest ? 'Du gættede den!' : V.pkt.ids.length ? 'Du nåede det ikke' : 'Ingen gættede den'), naeste()];
};
// Forbudte ord og Mimeleg: én har turen, og de andre råber.
const tur = (d, o) => {
  const h = V.hold, modstander = h && d.hold !== h.mit;
  const mig = d.tegner === V.dig, vagt = d.vagt === V.dig, n = navn(d.tegner), m = d.vagt ? navn(d.vagt) : '';
  if (V.fase === 'klar') return mig ? [kort(`<p>Nu er det din tur til at</p><h1>${o.gør}</h1><p>${h ? 'Få dit hold til at gætte ordet uden at sige de forbudte ord. Tryk på “Gættet”, når de har det.' : o.dig}</p>${m ? `<p>${m} holder øje med de forbudte ord.</p>` : ''}`), knap('begynd', 'begynd', `Start tiden <small>${d.sek} sekunder</small>`)]
    : [kort(vagt ? `<p>Du er vagt for</p><h1>${n}</h1><p>Du kan se kortet. Tryk på “Forbudt ord”, hvis ${n} siger et af ordene. ${h ? 'Kun ' + holdnavn(d.hold) + ' gætter' : 'Du må ikke gætte med'}.</p>` : modstander ? `<p>Nu er det</p><h1>${holdnavn(d.hold)}</h1><p>${n} skal ${o.gør}. Du kan se kortet, men du må ikke sige noget. ${m} er vagt.</p>` : `<p>Gør dig klar til at gætte</p><h1>${n}</h1><p>skal ${o.gør}${h ? ' for dit hold' : ''}. ${o.dem}</p>`, 'lukket'), tving()];
  const fundet = `<ul class="gaetliste" id="gaetliste" data-del="fundet">${d.tag.filter(t => t.r).slice(-14).reverse().map(t => `<li class="${t.r < 0 ? 'forkert' : ''}"><b>${esc(t.o)}</b> ${t.r < 0 ? 'forbudt ord' : t.p ? navn(t.p) : ''}</li>`).join('')}</ul>`;
  if (V.fase === 'tur') {
    if (!mig && !vagt && !modstander) return [`${ur()}${kort(`<p>Råb, hvad det er!</p><h1>${n}</h1><p>${o.nu}</p>`, 'lukket')}${fundet}`, tving()];
    const k = d.forbud.length ? `<article class="forbudkort"><h1 style="--ord:${Math.max(...d.ord.split(/[ -]/).map(x => x.length))}">${esc(d.ord)}</h1><p>${mig ? 'Du' : n} må ikke sige</p><ul>${d.forbud.map(f => `<li>${esc(f)}</li>`).join('')}</ul></article>` : kort(`<p>${esc(d.emne)}</p><h1 class="${d.ord.length > 20 ? 'lang' : ''}">${esc(d.ord)}</h1>`);
    const fejl = knap('fejl', 'fejl', 'Forbudt ord', undefined, 'knap fejl');
    if (vagt) return [ur() + k, fejl];
    if (!mig) return [`${ur()}${k}${fundet}`, `<p class="vaerdi">${holdnavn(d.hold)} gætter. ${m ? `${m} er vagt.` : ''}</p>${tving()}`];
    return [ur() + k, `${h ? knap('ramt', 'ram', 'Gættet', undefined, 'knap stor') : `<p class="vaerdi">Hvem gættede det?</p><div class="gaettere hurtig">${V.spillere.filter(p => p.med && p.id !== V.dig && p.id !== d.vagt).map(p => `<button id="r-${p.id}" data-do="gor" data-a="ram" data-v="${p.id}">${esc(p.navn)}</button>`).join('')}</div>`}
      <div class="par">${knap('over', 'over', 'Spring over', undefined, 'knap dyb')}${d.forbud.length ? fejl : ''}</div>${d.tag.length ? knap('fortryd', 'fortryd', 'Fortryd det sidste', undefined, 'link') : ''}`];
  }
  const ramt = d.tag.filter(t => t.r > 0).length;
  return [resultat(ramt ? `${F.ental(ramt, 'ord', 'ord')} gættet` : 'Ingen ord gættet') + (d.tag.length ? `<ul class="stemmer">${d.tag.map(t => `<li class="${t.r > 0 ? 'fler' : ''}"><span><b>${esc(t.o)}</b></span><span>${t.r > 0 ? (t.p ? navn(t.p) : 'Gættet') : t.r ? 'Forbudt ord' : 'Ikke gættet'}</span></li>`).join('')}</ul>` : ''), naeste()];
};

const SKAERM = {
  'gaet-en-sang': d => raad(d, `<section class="raad" id="raad" data-del="raad"><p><b>${esc(d.emne)}</b><span>${d.vaerdi} point lige nu</span></p><ol aria-live="polite">${d.raad.map(t => `<li>${esc(t)}</li>`).join('')}</ol></section>`, 'Næste ledetråd'),
  krypteret: d => raad(d, `<section class="hemmelig lille kryptisk" id="raad" data-del="raad"><h1>${esc(d.raad[0])}</h1><p aria-live="polite">${d.raad[1] ? `Hint: ${esc(d.raad[1])}` : 'Sig det højt. Hvad lyder det som?'}</p></section>`, 'Vis hint'),
  'forbudte-ord': d => tur(d, { gør: 'forklare', dig: 'Forklar ordet uden at sige de forbudte ord. Tryk på navnet på den, der gætter det.', dem: 'Råb, når du tror, du har det.', nu: 'forklarer lige nu.' }),
  mimeleg: d => tur(d, { gør: 'mime', dig: 'Vis ordet med kroppen uden at sige noget. Tryk på navnet på den, der gætter det.', dem: 'Råb, når du tror, du har det.', nu: 'mimer lige nu.' }),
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

// Det, der står på sejrsskamlen: spillerne eller holdene.
const deltagere = () => (V.hold ? V.hold.point.map((point, h) => ({ navn: holdnavn(h), point })) : [...V.spillere]).sort((a, b) => b.point - a.point);
const stilling = () => {
  const l = deltagere(), point = [...new Set(l.map(p => p.point))];
  return `<ol class="stilling">${l.map(p => `<li><small>${point.indexOf(p.point) + 1}</small><span>${esc(p.navn)}</span><b>${p.point} point</b></li>`).join('')}</ol>`;
};
const slut = () => F.slutside(deltagere().map(p => ({ navn: p.navn, n: p.point })), { top: top('Spillet er slut'),
  mere: V.hold ? F.holdfolk(V.hold.point.map((_, h) => [holdnavn(h), paaHold(h).map(p => p.navn)])) : '',
  knapper: `${V.vaert ? knap('igen', 'lobby', 'Spil igen, eller skift spil') : `<p class="hint">${esc(V.styrer)} kan starte et nyt spil.</p>`}<button class="link" id="forlad" data-do="forlad">Forlad spillet</button>` });
const spil = () => {
  if (!V.med) return `<div class="side">${top(runde())}${kort('<p>Du er med fra</p><h1>Næste runde</h1><p>De andre er midt i en runde lige nu.</p>', 'lukket')}</div>`;
  if (!SKAERM[V.spil]) return `<div class="side">${top(runde())}${kort('<h1>Opdater appen</h1><p>Din udgave kender ikke spillet endnu.</p>', 'lukket')}</div>`;
  const [midt, bund] = SKAERM[V.spil](V.d);
  return `<div class="side sammenside">${top(runde())}${midt}<div class="bund">${bund}</div></div>`;
};

const REGLER = {
  '': '<p>Én starter et spil og får en kode. De andre skriver koden eller skanner QR-koden, og så er I med på hver jeres telefon.</p><h3>Uden app</h3><p>Den, der ikke har appen, kan åbne linket i sin browser.</p><h3>Ryger forbindelsen?</h3><p>Appen forbinder selv igen, og du beholder dine point. De andre venter 20 sekunder på dig.</p>',
  'gaet-en-sang': '<p>Alle ser de samme ledetråde på deres telefon. Skriv dit gæt, så snart du har en idé. Du må prøve lige så tit, du vil.</p><h3>Point</h3><p>Du får 5 point på den første ledetråd og ét mindre for hver, der kommer. Alle, der gætter den, får point.</p><h3>Ledetråde</h3><p>Der kommer en ny hvert 20. sekund, eller når alle, der mangler, trykker på “Næste ledetråd”.</p><h3>Stavning</h3><p>Små slåfejl og manglende tegn gør ikke noget. Det i parentes behøver du ikke skrive.</p>',
  krypteret: '<p>Teksten er volapyk, men lyder som noget rigtigt, når man siger det højt. Skriv, hvad der egentlig står.</p><h3>Point</h3><p>2 point uden hint og 1 point med. Alle, der gætter det, får point.</p><h3>Hint</h3><p>Det kommer efter 40 sekunder, eller når alle, der mangler, beder om det.</p>',
  'forbudte-ord': '<p>Én forklarer ordet uden at sige de fem forbudte ord, og de andre råber. Tryk på navnet på den, der gætter det, så kommer det næste.</p><h3>Vagten</h3><p>Én anden kan også se kortet og trykker på “Forbudt ord”, hvis der bliver sagt et. Vagten gætter ikke med. I skiftes til at være vagt.</p><h3>Point</h3><p>Den, der gætter, og den, der forklarer, får 1 point for hvert ord. Et forbudt ord koster den, der forklarer, 1 point, men man kan ikke få mindre end 0 i en tur.</p><h3>I hold</h3><p>Vælg hold, før I starter. Kun holdkammeraterne gætter, vagten er fra et andet hold, og holdet får pointene. Hvert hold skal være mindst to, og alle hold får lige mange ture.</p>',
  mimeleg: '<p>Ordet står kun på telefonen hos den, der mimer. Vis det med kroppen, og sig ikke en lyd. De andre råber, hvad de tror.</p><h3>Point</h3><p>Tryk på navnet på den, der gætter det. I får 1 point hver.</p><h3>Det må du ikke</h3><p>Du må ikke tale, forme ord med munden eller pege på ting i rummet.</p>',
  spionen: '<p>Alle ser det samme ord på deres telefon, undtagen spionen. Spørg hinanden på skift, og stem så på den, I tror er spionen.</p><h3>Point</h3><p>Slipper spionen væk, får spionen 2 point. Bliver spionen fundet, må spionen vælge mellem 12 ord. Er det rigtigt, får spionen 1 point. Ellers får alle andre 1 point.</p>',
  'hvem-er-mest': '<p>Vælg den, spørgsmålet passer bedst på. Du må gerne vælge dig selv. Ingen kan se, hvad du svarer, før alle er klar.</p><h3>Point</h3><p>Alle, der valgte den, som fik flest stemmer, får 1 point. Står det lige, får ingen point.</p>',
  'sandt-eller-falsk': '<p>Er påstanden sand eller fundet på? Svar på din egen telefon.</p><h3>Point</h3><p>Alle, der har ret, får 1 point.</p>',
  'sig-det-samme': '<p>Skriv det svar, du tror, de andre skriver.</p><h3>Point</h3><p>Har du skrevet det samme som mindst én anden, får du 1 point. Skriver alle det samme, får alle 2 point. Store bogstaver og små slåfejl gør ikke noget.</p>',
  'tegn-og-gaet': '<p>Én tegner, og de andre skriver deres gæt. Tegningen kommer frem på alle telefoner med det samme.</p><h3>Point</h3><p>Den, der først skriver det rigtige, får 1 point, og det gør den, der tegner, også. Den, der tegner, kan trykke på et gæt, hvis det er godt nok.</p><h3>Det må du ikke</h3><p>Du må ikke tegne bogstaver eller tal.</p>',
};
const ark = s => {
  if (!s.ark) return '';
  if (s.ark === 'stop') return F.sikker('Vil du forlade spillet?', 'De andre kan spille videre uden dig. Du kan også bare lukke appen og komme tilbage senere.',
    '<button class="knap fare" id="forlad" data-do="forlad">Forlad spillet</button><button class="knap hvid" id="luk" data-do="luk">Bliv i spillet</button>');
  const a = { regler: ['Spilleregler', REGLER[V?.spil || ''], 'Luk'], point: ['Stilling', V ? stilling() : '', 'Luk'] }[s.ark];
  return `<dialog aria-labelledby="arktitel"><h2 id="arktitel">${a[0]}</h2>${a[1]}<button class="knap hvid" id="luk" data-do="luk">${a[2]}</button></dialog>`;
};
const vis = s => (!V ? ind(s) : V.fase === 'lobby' ? lobby() : V.fase === 'slut' ? slut() : spil()) + ark(s);

/* Tegn skærmen om. Skriver eller tegner man, skiftes kun de dele ud, der er ændret, så tastatur og streg får fred. */
const PAAVEJ = ['svar', 'tegn', 'raad', 'tur'];
let noegle = '';
const paa = () => App.game()?.id === 'sammen';
const tegn = () => {
  if (!paa()) return;
  const ny = V ? [V.kode, V.spil, V.fase, V.runde, V.med, V.vaert, V.d?.lige, V.d?.ord, V.d?.vagt, V.d?.tag?.length && (V.d.tegner === V.dig)].join() : '';
  const samme = V && ny === noegle && PAAVEJ.includes(V.fase) && !document.querySelector('#app dialog');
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
B.aendret = () => { if (V && PAAVEJ.includes(V.fase)) tegn(); else if (paa()) App.render(); };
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
  B.aabn(adresse, () => s.noegle && (V || hilsen.t === 'igen') ? { t: 'med', kode: s.kode, noegle: s.noegle, igen: true } : { ver: 3, ...hilsen });
};

// Streger sendes samlet, så nettet kan følge med.
let puls = [], pulsUr = 0;
const toem = () => { clearTimeout(pulsUr); pulsUr = 0; while (puls.length) B.send({ t: 'streg', op: 'mere', p: puls.splice(0, 300) }); };
setInterval(() => { if (['tegn', 'raad', 'tur'].includes(V?.fase) && paa()) { const u = document.getElementById('ur'); if (u) u.outerHTML = ur(); } }, 500);
addEventListener('resize', () => { if (paa()) Laerred.tegnAlt(streger); });
document.addEventListener('submit', e => { const a = e.target.dataset.send; if (a && paa()) App.game().handlinger.sendtekst(st(), a); }); // uden at tegne om, så tastaturet bliver oppe
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'kode') App.act('deltag'); });

App.register({
  id: 'sammen', navn: 'Spil på flere telefoner', skjult: true,
  tema: () => V && !['lobby', 'slut'].includes(V.fase) ? FLERE[V.spil] : 'online',
  igang: s => s?.noegle && `Gå tilbage til spil ${s.kode}`,
  start: () => ({ navn: F.kendte(1)[0], kode: '', noegle: '', skriv: '', adresse: '', farve: 0, ark: null }),
  opdater(s) {
    if (App.linkkode) { s.skriv = App.linkkode; App.linkkode = null; }
    if (adresse === undefined && !soeger) { soeger = true; setTimeout(async () => { await findServer(); if (s.noegle && adresse && !V && !s.skriv) forbind({ t: 'igen' }); }); }
  },
  efter: () => {
    if (V?.spil === 'tegn-og-gaet' && ['tegn', 'resultat'].includes(V.fase)) Laerred.efter(streger, {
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
    skiftspil() { skiftspil = !skiftspil; },
    gor(s, v, el) { fejl = null; if (el.dataset.a === 'spil') skiftspil = false; B.send({ t: 'act', a: el.dataset.a, v: el.dataset.tal ? +el.dataset.tal : el.dataset.ja ? el.dataset.ja === '1' : v }); },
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
