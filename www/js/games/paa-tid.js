// To spil med samme motor: ture på tid, hvor de andre gætter så mange ord som muligt.
// Faser: 'klar' (hvem skal til?), 'spil' (uret går), 'opgoer' (ret og tæl sammen).
{
const F = Faelles;
const UDFALD = { '1': 'Gættet', '0': 'Sprunget over', '-1': 'Forbudt ord' };

const paaTid = ({ id, navn, antal, farve, motiv, enhed, gør, emner, ords, regler, min, maks, startdata, vejledning, kort, fejl, setup }) => {
  const pulje = s => s.kat.flatMap(k => emner[k].kort.map(ords));
  const ture = s => s.bunke.length, hvem = s => s.i % s.spillere.length;
  const point = s => Math.max(0, s.tag.reduce((n, t) => n + t.r, 0));
  const nyt = s => {
    let fri = pulje(s).filter(o => o !== s.nu && !s.set.includes(o));
    if (!fri.length) { const alle = pulje(s); s.set = s.set.filter(o => !alle.includes(o)); fri = alle.filter(o => o !== s.nu); }
    s.nu = fri[Math.floor(Math.random() * fri.length)]; s.set.push(s.nu); F.vend(s);
  };
  const klar = s => Object.assign(s, { skaerm: 'spil', fase: 'klar', tag: [], rest: s.tid, gaar: false });
  const svar = (s, r) => { if (s.fase === 'spil' && s.gaar && F.roligt(250)) { s.tag.push({ o: s.nu, r }); nyt(s); App.say(s.nu); } };

  const spil = s => {
    const n = esc(F.navn(s, hvem(s))), runde = Math.floor(s.i / s.spillere.length) + 1;
    const runder = `Runde ${runde} af ${ture(s) / s.spillere.length}`, top = F.top(runder, 1);
    // Står der navne på holdet, skiftes de til at have telefonen.
    const folk = s.hold ? F.paaHold(s, hvem(s)) : [], en = folk.length > 1 ? folk[(runde - 1) % folk.length] : null;
    const hold = en && `<p><b>${esc(en)}</b> ${gør}, og ${F.og(folk.filter((_, i) => i !== (runde - 1) % folk.length).map(esc))} gætter.</p>`;
    if (s.fase === 'klar') return `<div class="side">${top}<article class="hemmelig lukket"><p>Nu er det</p><h1>${n}</h1>${vejledning(s, hold)}</article>
      <div class="bund"><button class="knap" id="begynd" data-do="begynd">Start tiden <small>${s.tid} sekunder</small></button></div></div>`;
    if (s.fase === 'spil') return `<div class="side">${F.top(s.hold ? `${n} gætter` : `${n} ${gør}`, 1, runder)}${Ur.vis(s)}
      ${s.gaar ? kort(s) : `<article class="hemmelig lukket"><h1>Pause</h1><p>${n} har ${s.rest} sekunder tilbage.</p></article>`}
      <div class="bund">${s.gaar ? `<button class="knap stor" id="rigtigt" data-do="rigtigt">Gættet</button><div class="par"><button class="knap dyb" id="over" data-do="over">Spring over</button>${fejl ? '<button class="knap fejl" id="fejl" data-do="fejl">Forbudt ord</button>' : ''}</div>`
        : '<button class="knap" id="fortsaet" data-do="fortsaet">Fortsæt</button>'}</div></div>`;
    const p = point(s);
    return `<div class="side">${top}<div class="besked"><h1>Tiden er gået</h1><p>${n} får <b>${p} point</b>. Tryk på et ord for at rette det.</p></div>
      <ul class="opgoer">${s.tag.map((t, k) => `<li><button id="ret-${k}" data-do="ret" data-v="${k}" class="r${t.r}"><b>${esc(t.o)}</b><span>${UDFALD[t.r]}</span></button></li>`).join('')}</ul>
      <div class="bund"><button class="knap" id="videre" data-do="videre">${s.i + 1 < ture(s) ? `Videre til ${esc(F.navn(s, (s.i + 1) % s.spillere.length))}` : 'Se vinderen'}</button></div></div>`;
  };

  App.register({
    id, navn, antal, farve, motiv, forside: () => F.forside(navn, motiv),
    igang: s => s.skaerm === 'spil' && `I er nået til runde ${Math.floor(s.i / s.spillere.length) + 1} af ${ture(s) / s.spillere.length}`,
    start: () => F.start(min, emner, { antal: 3, tid: 60, raekke: 'Runde', ...startdata }),
    opdater(s) { Ur.opdater(s); F.klargoer(s); },
    vis: s => (s.skaerm === 'spil' ? spil(s) : s.skaerm === 'slut' ? F.slut(s) : F.opsaetning(s, { min, maks, alle: emner, enhed, ...setup?.(s),
      felter: `<div class="to">${F.valg('Sekunder pr. tur', 'tid', [30, 60, 90], s.tid, 'sekunder')}${F.valg('Runder', 'antal', [2, 3, 5], s.antal, 'runder')}</div>`,
      resume: `${s.antal * s.spillere.length} ture, ${F.minutter(s.antal * s.spillere.length, s.tid + 20)}` })) + F.ark(s, regler),
    handlinger: {
      ...F.handlinger,
      tid(s, v) { s.tid = +v; },
      hold(s, v) { if (+v === s.hold) return; 
        if (+v) s.folk = F.fordel(s.spillere.filter(n => n.trim()), s.andre.length); // de samme spillere, nu på hold
        else if (s.folk) s.andre = s.folk.length ? [...s.folk.map(p => p[0]), ...Array(8).fill('')].slice(0, Math.max(min, Math.min(8, s.folk.length))) : s.andre;
        [s.spillere, s.andre] = [+v ? s.andre.map(() => '') : s.andre, s.spillere]; s.hold = +v; s.ret = null;
      },
      start(s) { Object.assign(s, { bunke: Array(s.antal * s.spillere.length).fill(0), trin: s.spillere.length, log: [], i: 0, ark: null }); klar(s); F.vend(s); },
      begynd(s) { if (!F.roligt()) return; s.fase = 'spil'; s.rest = s.tid; nyt(s); Ur.start(s); },
      fortsaet(s) { Ur.start(s); },
      rigtigt: s => svar(s, 1), over: s => svar(s, 0), fejl: s => svar(s, -1),
      tidsup(s) { s.tag.push({ o: s.nu, r: 0 }); s.fase = 'opgoer'; scrollTo(0, 0); },
      ret(s, v) { if (F.roligt(0)) s.tag[v].r = s.tag[v].r === 1 ? 0 : s.tag[v].r === 0 ? (fejl ? -1 : 1) : 1; },
      videre(s) { if (!F.roligt()) return; s.log[s.i] = { p: [hvem(s)], pt: point(s) }; if (F.naeste(s)) klar(s); },
    },
  });
};

const FORBUD = Object.fromEntries(Object.values(FORBUD_KORT).flatMap(k => k.kort).map(([o, ...f]) => [o, f]));
paaTid({
  id: 'forbudte-ord', navn: 'Forbudte ord', antal: '4+', farve: 'forbud', gør: 'forklarer', enhed: 'kort',
  motiv: '<path d="M14 12h72a9 9 0 0 1 9 9v40a9 9 0 0 1-9 9H48L30 87V70H14a9 9 0 0 1-9-9V21a9 9 0 0 1 9-9z" fill="#fff" stroke="#3d0b0f" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="41" r="19" fill="none" stroke="#e5343c" stroke-width="8"/><path d="M37 28l26 26" stroke="#e5343c" stroke-width="8"/>',
  emner: FORBUD_KORT, ords: k => k[0], min: 2, maks: 4, fejl: true, startdata: { hold: 1, spillere: ['', ''] },
  vejledning: (s, hold) => `${hold || '<p>Vælg én på holdet, der forklarer. Holdkammeraterne gætter.</p>'}<p>En fra et andet hold kigger med og holder øje med de forbudte ord.</p>`,
  kort: s => `<article class="forbudkort${s.ny ? ' ny' : ''}"><h1 style="--ord:${Math.max(...s.nu.split(/[ -]/).map(o => o.length))}">${esc(s.nu)}</h1><p>Du må ikke sige</p><ul>${FORBUD[s.nu].map(f => `<li>${esc(f)}</li>`).join('')}</ul></article>`,
  regler: `<p>Få dit hold til at gætte så mange ord som muligt, før tiden er gået.</p>
    <h3>Sådan spiller I</h3><p>Del jer i hold med mindst to på hvert. Én forklarer ordet på skærmen, og resten af holdet gætter. En fra et andet hold kigger med.</p>
    <h3>Det må du ikke</h3><p>Du må ikke sige de fem forbudte ord, selve ordet eller en del af det. Du må heller ikke mime eller sige, hvad ordet rimer på.</p>
    <h3>Point</h3><p>Et gættet ord giver 1 point. Siger du et forbudt ord, koster det 1 point. Det er gratis at springe over. Man kan ikke få mindre end 0 i en tur.</p>
    <h3>Til sidst</h3><p>Når tiden er gået, kan I rette de ord, der blev talt forkert.</p>`,
});

const MIME = Object.fromEntries(['handling', 'dyr', 'job', 'ting', 'scene'].map(k => [k, ORD_KORT[k]]));
const EMNE = Object.fromEntries(Object.values(MIME).flatMap(k => k.kort.map(o => [o, k.navn])));
paaTid({
  id: 'mimeleg', navn: 'Mimeleg', antal: '2–8', farve: 'mime', gør: 'mimer', enhed: 'ord',
  motiv: '<path d="M20 78c8-12 52-12 60 0l5 18H15z" fill="#fff" stroke="#23104f" stroke-width="5"/><path d="M18 88h64" stroke="#23104f" stroke-width="6"/><circle cx="50" cy="46" r="29" fill="#fff" stroke="#23104f" stroke-width="5"/><path d="M22 31c4-22 48-28 58-6 3 7-50 14-58 6z" fill="#23104f"/><path d="M38 40v11M62 40v11" stroke="#23104f" stroke-width="6" stroke-linecap="round"/><path d="M40 60q10 9 20 0" fill="none" stroke="#e5343c" stroke-width="5" stroke-linecap="round"/><circle cx="31" cy="55" r="4" fill="#ff9ab0"/><circle cx="69" cy="55" r="4" fill="#ff9ab0"/>',
  emner: MIME, ords: o => o, min: 2, startdata: { hold: 0, andre: ['', ''] },
  setup: s => ({ kat: 'Hvad skal I mime?', foer: `<section>${F.segment('hold', [[0, 'Hver for sig'], [1, 'I hold']], s.hold)}</section>` }),
  vejledning: (s, hold) => `${hold || `<p>${s.hold ? 'Vælg én på holdet, der mimer. Holdkammeraterne gætter.' : 'Du skal mime, og de andre gætter.'}</p>`}<p>Hold telefonen, så kun den, der mimer, kan se ordet.</p>`,
  kort: s => `<article class="hemmelig${s.ny ? ' ny' : ''}"><p>${esc(EMNE[s.nu])}</p><h1 class="${s.nu.length > 20 ? 'lang' : ''}">${esc(s.nu)}</h1></article>`,
  regler: `<p>Telefonen viser dig, hvad de andre skal gætte. Vis det med kroppen, og sig ikke en lyd.</p>
    <h3>Sådan spiller I</h3><p>Hold telefonen, så kun du kan se ordet, og start tiden. Tryk på “Gættet”, når nogen siger det rigtige, så kommer det næste ord. Er det for svært, så spring over.</p>
    <h3>Det må du ikke</h3><p>Du må ikke tale, sige lyde, forme ord med munden eller pege på ting i rummet.</p>
    <h3>Point</h3><p>Du får 1 point for hvert ord, de andre gætter. Spiller I i hold, er det kun dit eget hold, der gætter, og holdet, der får point.</p>
    <h3>Til sidst</h3><p>Når tiden er gået, kan I rette de ord, der blev talt forkert.</p>`,
});
}
