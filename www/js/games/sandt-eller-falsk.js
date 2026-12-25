{
const F = Faelles, ALLE = Object.values(FAKTA_KORT).flatMap(k => k.kort), OPSLAG = new Map(ALLE.map(k => [k[0], k]));
const pulje = s => s.kat.flatMap(k => FAKTA_KORT[k].kort.map(r => r[0]));
const forside = F.forside('Sandt eller falsk', '<g stroke="#3b1500" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="14" width="50" height="50" rx="12" fill="#3fbf5a" transform="rotate(-8 28 39)"/><path d="M16 41l9 9 17-22" fill="none" stroke="#fff" stroke-width="8"/><rect x="46" y="44" width="50" height="50" rx="12" fill="#e5343c" transform="rotate(7 71 69)"/><path d="M61 59l20 20M81 59L61 79" fill="none" stroke="#fff" stroke-width="8"/></g>');
const svar = s => OPSLAG.get(s.bunke[s.i]);
const dom = s => svar(s)[1] ? 'Sandt' : 'Falsk';

const spil = s => {
  const r = s.log[s.i], inde = s.ark === 'gaet';
  return `<div class="side">${F.top(`Kort ${s.i + 1} af ${s.bunke.length}`, 1)}
    <article class="hemmelig spm fakta-kort${s.ny ? ' ny' : ''}"><h1>${esc(s.bunke[s.i])}</h1>${s.vist ? `<p class="dom ${dom(s)}">${dom(s)}</p><p>${esc(svar(s)[2])}</p>` : ''}</article>
    <div class="styring bund hoej">${r ? (inde ? '' : udfald(s, r)) : s.vist ? (inde ? '' : '<button class="knap" id="hvem" data-do="ark" data-v="gaet">Hvem havde ret?</button>')
      : `<p class="vaerdi">Tommelfingeren op for sandt og ned for falsk. Vis den alle sammen på én gang.</p><button class="knap" id="afsloer" data-do="afsloer">Vis svaret</button><button class="link" id="skift" data-do="skift">Skift påstand</button>`}</div></div>${popup(s, r)}`;
};
const udfald = (s, r) => F.udkom(s, { pt: r.p.length ? 1 : 0, titel: !r.p.length ? 'Alle tog fejl' : r.p.length === s.spillere.length ? 'Alle havde ret' : `${F.og(r.p.map(i => esc(F.navn(s, i))))} havde ret`,
  tekst: r.p.length ? '<p class="vaerdi">1 point til hver</p>' : '', naeste: 'Næste kort' });
const popup = (s, r) => {
  if (s.ark !== 'gaet') return '';
  if (r) return udfald(s, r);
  const n = s.valgt.length;
  return F.pop(`<h2 id="arktitel" class="dom ${dom(s)}">${dom(s)}</h2><p class="losning">${esc(svar(s)[2])}</p><h3>Hvem havde ret?</h3>${F.vaelg(s)}
    <button class="knap" id="giv" data-do="giv">${n ? 'Giv 1 point til hver' : 'Alle tog fejl'}</button>`);
};
const REGLER = `<p>Er påstanden sand, eller er den fundet på?</p>
  <h3>Sådan spiller I</h3><p>Læs påstanden højt. Tæl til tre, og vis tommelfingeren alle sammen: op for sandt og ned for falsk. Tryk så på “Vis svaret”.</p>
  <h3>Point</h3><p>Alle, der havde ret, får 1 point.</p>`;
const nyt = s => { Object.assign(s, { skaerm: 'spil', vist: false, valgt: [] }); if (!s.set.includes(s.bunke[s.i])) s.set.push(s.bunke[s.i]); };

App.register({
  id: 'sandt-eller-falsk', navn: 'Sandt eller falsk', tema: 'farvespil sandt',
  beskrivelse: 'Mærkelige påstande. Er de rigtige eller fundet på?',
  fakta: `2 til 8 personer, ${ALLE.length} påstande`,
  forside: () => forside,
  igang: s => s.skaerm === 'spil' && `I er nået til kort ${s.i + 1} af ${s.bunke.length}`,
  start: () => F.start(2, FAKTA_KORT, { antal: 15 }),
  opdater: s => { // er en påstand rettet i en ny udgave af appen, så træk en anden
    if (s.skaerm === 'spil' && !svar(s)) { s.bunke[s.i] = F.andet(s, pulje(s)); s.vist = false; s.ark = null; }
  },
  vis: s => (s.skaerm === 'spil' ? spil(s) : s.skaerm === 'slut' ? F.slut(s) : F.opsaetning(s, {
    titel: 'Sandt eller falsk', min: 2, alle: FAKTA_KORT, felter: F.felt('Længde', 'antal', [[10, 'Kort'], [15, 'Mellem'], [25, 'Lang']], s.antal, `${s.antal} påstande.`) })) + F.ark(s, REGLER),
  handlinger: {
    ...F.handlinger,
    start(s) { Object.assign(s, { bunke: F.traek(s, pulje(s), s.antal), log: [], i: 0, ark: null }); nyt(s); F.vend(s); },
    skift(s) { const ny = F.andet(s, pulje(s)); if (ny) { s.bunke[s.i] = ny; nyt(s); App.say(ny); } },
    afsloer(s) { s.vist = true; s.ark = 'gaet'; },
    giv(s) { if (!s.log[s.i]) s.log[s.i] = { p: [...s.valgt], pt: 1 }; },
    videre(s) { if (F.naeste(s)) { nyt(s); F.vend(s); } },
  },
});
}
