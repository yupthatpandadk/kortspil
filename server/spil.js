// Reglerne for spil på flere telefoner. Serveren bestemmer alt, og hver telefon får kun det at se, som spilleren må se.
import { readFileSync } from 'node:fs';
import { randomInt, randomBytes } from 'node:crypto';
import vm from 'node:vm';

const sti = f => new URL(`../www/js/games/${f}.js`, import.meta.url);
const KORT = vm.runInNewContext(`const linjer = t => t.trim().split('\\n').map(l => l.trim());
  ${['ord-kort', 'hvem-er-mest-kort', 'sandt-eller-falsk-kort', 'sig-det-samme-kort', 'gaet-en-sang-kort', 'gaet-kort', 'krypteret-kort', 'forbudte-ord-kort'].map(f => readFileSync(sti(f), 'utf8')).join('\n')}
  ;({ ORD_KORT, MEST_KORT, FAKTA_KORT, SAMME_KORT, SANG_KORT, GAET_KORT, KRYPT_KORT, FORBUD_KORT })`);
const ord = l => Object.fromEntries(l.map(k => [k, KORT.ORD_KORT[k]]));

export const nu = { tid: () => Date.now() }; // testen kan stille uret
const bland = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const af = a => a[randomInt(a.length)];
const VENT = 20000; // så længe venter spillet på en telefon, der er væk

// Gør to svar sammenlignelige: "En Hund!" og "hund" er det samme.
export const rens = t => String(t).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim().replace(/^(en|et|den|det|de|at) (?=.)/, '');
const afstand = (a, b) => {
  let r = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; }
  return r[b.length];
};
// Tåler én slåfejl i lange ord, men ikke i tal.
export const ens = (a, b) => { a = rens(a); b = rens(b); return a === b || (Math.min(a.length, b.length) >= 6 && !/\d/.test(a + b) && afstand(a, b) <= 1); };

// Til hele svar som sangtitler: tåler flere slåfejl, manglende mellemrum og tegn, og at det i parentes er udeladt.
const tal = t => t.replace(/\D/g, '');
export const naer = (gaet, svar) => {
  const pak = t => rens(String(t).replace(/['’]/g, '').replace(/&/g, ' og ')).replace(/aa/g, 'å').replace(/ /g, '');
  const a = pak(gaet);
  return !!a && [svar, svar.replace(/\(.*?\)/g, '')].map(pak).some(b => b && tal(a) === tal(b) && (a === b
    || (b.length >= 3 && !/ /.test(rens(svar)) && ['en', 'et', 'n', 't'].some(e => a === b + e))
    || (Math.min(a.length, b.length) >= 6 && afstand(a, b) <= Math.max(1, Math.floor(b.length / 7)))));
};

// Ledetråde på tid: alle skriver deres gæt, og jo før man har den, jo flere point.
const raadspil = ({ navn, kat, antal, sek, vaerdi, raad, note = () => '' }) => ({
  navn, kat, antal, sek, min: 2,
  runde(r) {
    const [k, o] = r.kort();
    r.d = { emne: kat[k].navn, ord: o[0], raad: raad(o), note: note(o), nr: 0, loest: {}, over: {}, forkert: {} };
    r.fase = 'raad'; r.slutter = nu.tid() + sek * 1000;
  },
  act(r, p, a, v) {
    const d = r.d;
    if (r.fase !== 'raad' || p.id in d.loest) return;
    if (a === 'gaet' && typeof v === 'string' && rens(v)) {
      const t = v.trim().slice(0, 60);
      if (naer(t, d.ord)) d.loest[p.id] = vaerdi[d.nr]; else d.forkert[p.id] = t;
    } else if (a === 'over') d.over[p.id] = true;
    else return;
    this.videre(r);
  },
  // Næste ledetråd, når alle, der mangler, har bedt om den. Runden slutter, når alle har gættet den.
  videre(r) {
    if (r.fase !== 'raad') return;
    const d = r.d, mangler = r.med().filter(p => !(p.id in d.loest));
    if (!mangler.length) return this.luk(r);
    if (mangler.every(p => d.over[p.id] || (!p.online && nu.tid() - p.vaekSiden >= VENT))) this.frem(r);
  },
  frem(r) {
    if (r.d.nr + 1 >= r.d.raad.length) return this.luk(r);
    r.d.nr++; r.d.over = {}; r.slutter = nu.tid() + sek * 1000;
  },
  luk(r) { r.fordel(r.d.loest); },
  vaek(r) { this.videre(r); },
  vis(r, p) {
    const d = r.d, slut = r.fase === 'resultat', pt = d.loest[p.id];
    return { emne: d.emne, raad: slut ? d.raad : d.raad.slice(0, d.nr + 1), ialt: d.raad.length, vaerdi: vaerdi[d.nr], naeste: vaerdi[d.nr + 1], sek, over: !!d.over[p.id], forkert: d.forkert[p.id], loest: pt,
      ...(!slut && { rest: r.rest() }), ...((slut || pt) && { ord: d.ord, note: d.note }) };
  },
});

// Ture på tid: én viser eller forklarer, og de andre råber. Den, der har turen, trykker på navnet på den, der gættede.
// Med vagt: vagten kan også se kortet og melder forbudte ord.
// Med hold: kun holdet gætter, vagten er fra et andet hold, og holdet får pointene.
const turspil = ({ navn, kat, min, vagt, hold }) => ({
  navn, kat, min, hold, antal: [1, 2, 3], prSpiller: true, sek: 60,
  runde(r) {
    const h = r.hold ? r.naesteHold() : undefined;
    const p = r.med().filter(p => !r.hold || p.hold === h).sort((a, b) => a.tegnet - b.tegnet)[0]; p.tegnet++;
    if (r.hold) r.holdture[h]++;
    r.d = { tegner: p.id, vagt: null, tag: [], sidst: 0, hold: h };
    if (vagt) this.nyVagt(r);
    r.fase = 'klar';
  },
  nyVagt(r) {
    const l = r.med().filter(p => p.id !== r.d.tegner && (!r.hold || p.hold !== r.d.hold)).sort((a, b) => (a.vagt || 0) - (b.vagt || 0)), p = r.hold || l.length > 1 ? l[0] : null;
    if (p) p.vagt = (p.vagt || 0) + 1;
    r.d.vagt = p?.id ?? null;
  },
  act(r, p, a, v) {
    const d = r.d, tur = p.id === d.tegner;
    if (r.fase === 'klar' && tur && a === 'begynd') { r.fase = 'tur'; r.slutter = nu.tid() + this.sek * 1000; [d.emne, d.kort] = this.nyt(r); return; }
    if (r.fase !== 'tur') return;
    if (a === 'fortryd' && tur && d.tag.length) { const t = d.tag.pop(); d.kort = t.kort; d.emne = t.emne; return; }
    if (nu.tid() - d.sidst < 400) return; // dobbelttryk
    const gaetter = a === 'ram' && tur && (r.hold || v !== d.tegner && v !== d.vagt && r.med().some(q => q.id === v));
    if (!gaetter && !(a === 'over' && tur) && !(a === 'fejl' && vagt && (tur || p.id === d.vagt))) return;
    d.tag.push({ kort: d.kort, emne: d.emne, r: gaetter ? 1 : a === 'fejl' ? -1 : 0, ...(gaetter && !r.hold && { p: v }) });
    d.sidst = nu.tid(); [d.emne, d.kort] = this.nyt(r);
  },
  nyt(r) { const [k, o] = r.kort(); return [kat[k].navn, [].concat(o)]; },
  luk(r) {
    const d = r.d, hver = {};
    if (r.fase === 'tur') d.tag.push({ kort: d.kort, r: 0 });
    if (r.hold) return r.givHold(d.hold, Math.max(0, d.tag.reduce((n, t) => n + t.r, 0)));
    for (const t of d.tag) if (t.p) hver[t.p] = (hver[t.p] || 0) + 1;
    hver[d.tegner] = Math.max(0, d.tag.reduce((n, t) => n + t.r, 0));
    r.fordel(hver);
  },
  vaek(r, p) {
    if (r.fase === 'resultat') return;
    if (p.id === r.d.tegner) this.luk(r); else if (p.id === r.d.vagt) this.nyVagt(r);
  },
  vis(r, p) {
    const d = r.d, ser = r.fase === 'tur' && (p.id === d.tegner || p.id === d.vagt || (r.hold > 0 && p.med && p.hold !== d.hold));
    return { hold: d.hold, tegner: d.tegner, vagt: d.vagt, sek: this.sek, tag: d.tag.map(t => ({ o: t.kort[0], r: t.r, p: t.p })),
      ...(r.fase === 'tur' && { rest: r.rest() }), ...(ser && { emne: d.emne, ord: d.kort[0], forbud: d.kort.slice(1) }) };
  },
});

// Hvert spil: runde(r) lægger en ny runde, svar(r, p, v) gemmer et svar, luk(r) gør runden op, vis(r, p) er det, spilleren må se.
const SPIL = {
  spionen: {
    navn: 'Hvem er spionen?', min: 3, kat: ord(['steder', 'mad', 'dyr', 'ting', 'job']), antal: [3, 5, 8],
    runde(r) {
      const [k, o] = r.kort(), med = r.med();
      r.d = { emne: this.kat[k].navn, ord: o, spion: af(med).id, foerst: af(med).navn, valg: bland([o, ...bland(this.kat[k].kort.filter(x => x !== o)).slice(0, 11)]), omvalg: 0 };
      r.fase = 'snak';
    },
    act(r, p, a, v) {
      if (a === 'stem' && r.fase === 'snak' && r.vaert(p)) { r.fase = 'svar'; r.svar = {}; return true; }
      if (a === 'gaet' && r.fase === 'gaet' && p.id === r.d.spion && r.d.valg.includes(v)) { this.slut(r, v); return true; }
    },
    gyldigt: (r, p, v) => v !== p.id && r.med().some(q => q.id === v),
    luk(r) {
      if (r.fase === 'gaet') return this.slut(r, null);
      const t = r.tael(), [a, b] = t;
      if (!a || (b && a.n === b.n)) {
        if (a && !r.d.omvalg++) { r.svar = {}; r.d.lige = true; return; }
        r.d.fundet = false; r.d.stemmer = t; r.giv([r.d.spion], 2); return;
      }
      r.d.stemmer = t; r.d.fundet = a.id === r.d.spion;
      if (r.d.fundet) r.fase = 'gaet'; else r.giv([r.d.spion], 2);
    },
    slut(r, v) { r.d.gaettet = v; r.giv(v === r.d.ord ? [r.d.spion] : r.med().map(p => p.id).filter(i => i !== r.d.spion), 1); },
    vaek(r, p) { if (p.id === r.d.spion && r.fase !== 'resultat') { r.d.flygtet = true; r.giv([], 0); } },
    vis(r, p) {
      const d = r.d, slut = r.fase === 'resultat', v = { emne: d.emne, foerst: d.foerst, lige: !!d.lige, spion: p.id === d.spion };
      if (p.id !== d.spion && p.med || slut) v.ord = d.ord;
      if (slut || r.fase === 'gaet') Object.assign(v, { hvem: d.spion, fundet: d.fundet, stemmer: d.stemmer, gaettet: d.gaettet, flygtet: d.flygtet });
      if (r.fase === 'gaet' && p.id === d.spion) v.valg = d.valg;
      return v;
    },
  },
  'hvem-er-mest': {
    navn: 'Hvem er mest…?', min: 3, kat: KORT.MEST_KORT, antal: [10, 15, 25],
    runde(r) { r.d = { tekst: r.kort()[1] }; r.fase = 'svar'; },
    gyldigt: (r, p, v) => r.med().some(q => q.id === v),
    luk(r) {
      const t = r.tael(), [a, b] = t; r.d.stemmer = t;
      const enig = a && a.n > 1 && (!b || a.n > b.n); r.d.mest = enig ? a.id : null;
      r.giv(enig ? Object.keys(r.svar).filter(i => r.svar[i] === a.id) : [], 1);
    },
    vis: r => ({ tekst: r.d.tekst, ...(r.fase === 'resultat' && { stemmer: r.d.stemmer, mest: r.d.mest }) }),
  },
  'sandt-eller-falsk': {
    navn: 'Sandt eller falsk', min: 2, kat: KORT.FAKTA_KORT, antal: [10, 15, 25],
    runde(r) { r.d = { k: r.kort()[1] }; r.fase = 'svar'; },
    gyldigt: (r, p, v) => typeof v === 'boolean',
    luk(r) { r.giv(Object.keys(r.svar).filter(i => r.svar[i] === r.d.k[1]), 1); },
    vis: r => ({ tekst: r.d.k[0], ...(r.fase === 'resultat' && { sandt: r.d.k[1], hvorfor: r.d.k[2], svar: r.svar }) }),
  },
  'sig-det-samme': {
    navn: 'Sig det samme', min: 2, kat: KORT.SAMME_KORT, antal: [5, 10, 20],
    runde(r) { r.d = { tekst: r.kort()[1] }; r.fase = 'svar'; },
    laes: v => typeof v === 'string' && rens(v) ? v.trim().slice(0, 40) : undefined,
    gyldigt: () => true,
    luk(r) {
      const g = [];
      for (const [id, t] of Object.entries(r.svar)) { const x = g.find(x => ens(x.t, t)); x ? x.p.push(id) : g.push({ t, p: [id] }); }
      r.d.grupper = g.sort((a, b) => b.p.length - a.p.length);
      const alle = g.length === 1 && g[0].p.length > 1 && g[0].p.length === r.med().length;
      r.giv(g.filter(x => x.p.length > 1).flatMap(x => x.p), alle ? 2 : 1);
    },
    vis: r => ({ tekst: r.d.tekst, ...(r.fase === 'resultat' && { grupper: r.d.grupper }) }),
  },
  'tegn-og-gaet': {
    navn: 'Tegn og gæt', min: 2, kat: ord(['dyr', 'mad', 'ting', 'steder', 'handling']), antal: [1, 2, 3], prSpiller: true, sek: 90,
    runde(r) {
      const p = r.med().sort((a, b) => a.tegnet - b.tegnet)[0]; p.tegnet++;
      r.d = { tegner: p.id, ord: r.kort()[1], gaet: [], streger: [], punkter: 0 };
      r.fase = 'klar';
    },
    act(r, p, a, v) {
      const d = r.d, tegner = p.id === d.tegner;
      if (r.fase === 'klar' && tegner && a === 'andet') { d.ord = r.kort()[1]; return true; }
      if (r.fase === 'klar' && tegner && a === 'begynd') { r.fase = 'tegn'; r.slutter = nu.tid() + this.sek * 1000; return true; }
      if (r.fase !== 'tegn') return;
      if (a === 'gaet' && !tegner && p.med && typeof v === 'string' && rens(v)) {
        const t = v.trim().slice(0, 40); d.gaet.push({ p: p.id, t }); if (d.gaet.length > 60) d.gaet.shift();
        if (ens(t, d.ord)) this.rigtigt(r, p.id);
        return true;
      }
      // Den, der tegner, kan godkende et gæt, der er godt nok.
      if (a === 'godkend' && tegner && d.gaet[v]) { this.rigtigt(r, d.gaet[v].p); return true; }
    },
    rigtigt(r, id) { r.d.vinder = id; r.giv([id, r.d.tegner], 1); },
    luk(r) { r.giv([], 0); },
    vaek(r, p) { if (p.id === r.d.tegner && r.fase !== 'resultat') r.giv([], 0); },
    vis(r, p) {
      const d = r.d, t = p.id === d.tegner;
      return { tegner: d.tegner, gaet: d.gaet, sek: this.sek, ...(r.fase === 'tegn' && { rest: r.rest() }), ...((t || r.fase === 'resultat') && { ord: d.ord }), ...(r.fase === 'resultat' && { vinder: d.vinder }) };
    },
  },
  'gaet-en-sang': raadspil({ navn: 'Gæt', kat: { ...KORT.GAET_KORT, ...KORT.SANG_KORT }, antal: [5, 10, 15], sek: 20, vaerdi: [5, 4, 3, 2, 1], raad: o => o.slice(1, 6) }),
  krypteret: raadspil({ navn: 'Krypteret', kat: KORT.KRYPT_KORT, antal: [5, 10, 20], sek: 40, vaerdi: [2, 1], raad: o => [o[1], o[2]], note: o => o[3] }),
  'forbudte-ord': turspil({ navn: 'Forbudte ord', kat: KORT.FORBUD_KORT, min: 3, vagt: true, hold: [0, 2, 3, 4] }),
  mimeleg: turspil({ navn: 'Mimeleg', kat: ord(['handling', 'dyr', 'job', 'ting', 'scene']), min: 2 }),
};
// Appen siger, hvor ny den er: 1 kan kun de fem første spil (til og med 2.1), 2 kan alle ni (2.2), og 3 kan også hold.
const NYE = ['gaet-en-sang', 'krypteret', 'forbudte-ord', 'mimeleg'];
export const SPILLENE = Object.keys(SPIL);

const FEJL = t => Object.assign(new Error(t), { tilSpiller: true });
const rensNavn = n => String(n ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);

export class Rum {
  constructor(kode, spil) {
    this.kode = kode; this.spillere = []; this.brugt = nu.tid(); this.vaelgSpil(spil);
    this.holdpoint = []; this.holdture = [];
    this.fase = 'lobby'; this.runde = 0; this.runder = 0; this.svar = {}; this.d = {}; this.set = new Set(); this.pkt = null;
  }
  get g() { return SPIL[this.spil]; }
  vaelgSpil(id) {
    if (!SPILLENE.includes(id)) throw FEJL('Det spil findes ikke.');
    this.spil = id; this.kat = Object.keys(this.g.kat); this.hold = 0; this.antal = this.antalvalg()[this.g.prSpiller ? 0 : 1];
  }
  krav() { return this.hold ? 3 : NYE.includes(this.spil) ? 2 : 1; }

  /* Hold */
  antalvalg() { return this.hold ? [2, 3, 5] : this.g.antal; }
  min() { return this.hold ? this.hold * 2 : this.g.min; }
  paaHold(h) { return this.spillere.filter(p => p.hold === h); }
  saetHold(n) {
    this.hold = n; this.antal = n ? 3 : this.g.antal[0];
    this.spillere.forEach((p, i) => { p.hold = n ? i % n : 0; });
  }
  mindsteHold() { return this.hold ? [...Array(this.hold).keys()].sort((a, b) => this.paaHold(a).length - this.paaHold(b).length)[0] : 0; }
  // Et hold skal være mindst to for at have en tur, og der skal være mindst to hold.
  klareHold() { const l = [...Array(this.hold).keys()].filter(h => this.paaHold(h).length > 1); return l.length > 1 ? l : []; }
  naesteHold() { return this.klareHold().filter(h => this.holdture[h] < this.antal).sort((a, b) => this.holdture[a] - this.holdture[b])[0]; }
  givHold(h, pt) { this.holdpoint[h] += pt; this.pkt = { ids: pt ? this.paaHold(h).map(p => p.id) : [], pt, hold: h }; this.fase = 'resultat'; }

  tilfoej(navn, ver = 3) {
    navn = rensNavn(navn);
    if (!navn) throw FEJL('Skriv dit navn først.');
    if (this.spillere.length >= 10) throw FEJL('Der er ikke plads til flere i spillet.');
    if (this.spillere.some(p => p.navn.toLowerCase() === navn.toLowerCase())) throw FEJL(`Der er allerede en, der hedder ${navn}. Vælg et andet navn.`);
    if (ver < this.krav() && this.igang()) throw FEJL(`Du skal have den nyeste udgave af appen for at spille ${this.g.navn}.`);
    const p = { ver, hold: this.mindsteHold(), id: randomBytes(4).toString('hex'), noegle: randomBytes(16).toString('hex'), navn, point: 0, online: true, vaekSiden: 0, med: false, tegnet: 0 };
    this.spillere.push(p);
    return p;
  }
  fjern(p) {
    this.spillere = this.spillere.filter(q => q !== p);
    delete this.svar[p.id];
    if (p.med && this.igang()) { this.g.vaek?.(this, p); this.tjek(); }
    if (this.igang() && this.spillere.length < 2) this.fase = 'slut';
  }
  online(p, ja) { p.online = ja; p.vaekSiden = ja ? 0 : nu.tid(); }

  igang() { return !['lobby', 'slut'].includes(this.fase); }
  med() { return this.spillere.filter(p => p.med); }
  // Den første, der er til stede, styrer spillet. Falder værten ud, tager den næste over.
  vaerten() { return this.spillere.find(p => p.online || nu.tid() - p.vaekSiden < VENT) || this.spillere[0]; }
  vaert(p) { return this.vaerten() === p; }

  kort() {
    const alle = this.kat.flatMap(k => this.g.kat[k].kort.map((o, i) => ({ k, o, id: `${this.spil}/${k}/${i}` })));
    let fri = alle.filter(x => !this.set.has(x.id));
    if (!fri.length) { alle.forEach(x => this.set.delete(x.id)); fri = alle; }
    const x = af(fri); this.set.add(x.id);
    return [x.k, x.o];
  }
  tael() {
    const n = {}; for (const v of Object.values(this.svar)) n[v] = (n[v] || 0) + 1;
    return Object.entries(n).map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n);
  }
  giv(ids, pt) {
    this.pkt = { ids, pt };
    for (const p of this.spillere) if (ids.includes(p.id)) p.point += pt;
    this.fase = 'resultat';
  }
  fordel(hver) {
    hver = Object.fromEntries(Object.entries(hver).filter(([, n]) => n > 0));
    this.pkt = { ids: Object.keys(hver), pt: 0, hver };
    for (const p of this.spillere) p.point += hver[p.id] || 0;
    this.fase = 'resultat';
  }
  rest() { return Math.max(0, Math.ceil((this.slutter - nu.tid()) / 1000)); }
  nyRunde() {
    for (const p of this.spillere) p.med = true;
    this.svar = {}; this.pkt = null; this.slutter = 0;
    this.g.runde(this);
  }
  // Når alle har svaret, gøres runden op. En telefon, der har været væk længe, venter vi ikke på.
  tjek() {
    if (this.fase !== 'svar') return;
    const mangler = this.med().filter(p => !(p.id in this.svar) && (p.online || nu.tid() - p.vaekSiden < VENT));
    if (!mangler.length) this.g.luk(this);
  }
  // Kaldes hvert sekund. Giver true, når noget er ændret.
  tik() {
    const foer = this.fase, runder = this.svar, nr = this.d.nr;
    if (this.fase === 'raad') { if (nu.tid() >= this.slutter) this.g.frem(this); else this.g.videre(this); }
    if (['tegn', 'tur'].includes(this.fase) && nu.tid() >= this.slutter) this.g.luk(this);
    const vaek = id => { const p = this.spillere.find(q => q.id === id); return !p || (!p.online && nu.tid() - p.vaekSiden >= VENT); };
    if (['klar', 'tegn', 'tur'].includes(this.fase) && vaek(this.d.tegner)) this.g.luk(this);
    if (this.fase === 'gaet' && vaek(this.d.spion)) this.g.luk(this);
    this.tjek();
    const v = this.spillere.length ? this.vaerten().id : null, nyVaert = v !== this.sidsteVaert; this.sidsteVaert = v;
    return nyVaert || foer !== this.fase || runder !== this.svar || nr !== this.d.nr;
  }

  act(p, a, v) {
    this.brugt = nu.tid();
    const g = this.g, vaert = this.vaert(p);
    if (this.fase === 'lobby') {
      if (a === 'flyt' && this.hold) { const q = this.spillere.find(q => q.id === v); if (q && (vaert || q === p)) q.hold = (q.hold + 1) % this.hold; return; }
      if (!vaert) return;
      if (a === 'spil') this.vaelgSpil(v);
      else if (a === 'antal' && this.antalvalg().includes(v)) this.antal = v;
      else if (a === 'hold' && g.hold?.includes(v) && p.ver >= 3) this.saetHold(v);
      else if (a === 'kat' && Object.hasOwn(g.kat, v)) {
        if (!this.kat.includes(v)) this.kat.push(v); else if (this.kat.length > 1) this.kat = this.kat.filter(k => k !== v);
      } else if (a === 'smid') { const q = this.spillere.find(q => q.id === v && q !== p); if (q) { this.fjern(q); return { smidt: q }; } }
      else if (a === 'start') {
        if (this.spillere.length < this.min()) throw FEJL(`I skal være mindst ${this.min()} for at spille ${g.navn}${this.hold ? ` med ${this.hold} hold` : ''}`);
        if (this.hold && this.klareHold().length < this.hold) throw FEJL('Der skal være mindst to på hvert hold.');
        const gamle = this.spillere.filter(q => q.ver < this.krav());
        if (gamle.length) throw FEJL(`${gamle.map(q => q.navn).join(' og ')} skal have den nyeste udgave af appen, før I kan spille ${g.navn}${this.hold ? ' i hold' : ''}.`);
        for (const q of this.spillere) { q.point = 0; q.tegnet = 0; q.vagt = 0; }
        this.runde = 1; this.runder = this.antal * (this.hold || (g.prSpiller ? this.spillere.length : 1));
        this.holdpoint = Array(this.hold).fill(0); this.holdture = Array(this.hold).fill(0); this.nyRunde();
      }
      return;
    }
    if (a === 'lobby' && vaert) { this.fase = 'lobby'; return; }
    if (a === 'videre' && vaert && this.fase === 'resultat') {
      // Er et hold blevet for lille, falder resten af dets ture væk.
      if (this.hold) this.runder = this.runde + this.klareHold().reduce((n, h) => n + this.antal - this.holdture[h], 0);
      if (this.runde >= this.runder || this.spillere.length < 2) this.fase = 'slut'; else { this.runde++; this.nyRunde(); }
      return;
    }
    if (a === 'luk' && vaert && ['svar', 'gaet', 'tegn', 'klar', 'raad', 'tur'].includes(this.fase)) { g.luk(this); return; }
    if (a === 'svar' && this.fase === 'svar' && p.med) {
      if (g.laes) v = g.laes(v);
      if (v === undefined || !g.gyldigt(this, p, v)) return;
      this.svar[p.id] = v; this.tjek(); return;
    }
    if (p.med) g.act?.(this, p, a, v);
  }

  // Tegning: { op: 'ny', f, p } | { op: 'mere', p } | { op: 'vaek' } | { op: 'ryd' }. Giver true, når den skal sendes videre.
  streg(p, m) {
    const d = this.d;
    if (this.spil !== 'tegn-og-gaet' || this.fase !== 'tegn' || p.id !== d.tegner) return false;
    if (m.op === 'ny' || m.op === 'mere') {
      if (!Array.isArray(m.p) || m.p.length > 400 || m.p.length % 2 || !m.p.every(x => Number.isFinite(x) && x >= -1 && x <= 3)) return false;
      if ((d.punkter += m.p.length) > 60000 || d.streger.length > 2000) return false;
      if (m.op === 'ny') { if (!m.p.length || !Number.isInteger(m.f) || m.f < 0 || m.f > 9) return false; d.streger.push({ f: m.f, p: [...m.p] }); }
      else { const st = d.streger.at(-1); if (!st?.p) return false; st.p.push(...m.p); }
    } else if (m.op === 'vaek') d.streger.pop();
    else if (m.op === 'ryd') { if (d.streger.length && !d.streger.at(-1).ryd) d.streger.push({ ryd: 1 }); }
    else return false;
    this.brugt = nu.tid();
    return true;
  }

  vis(p) {
    const g = this.g, v = {
      t: 'vis', kode: this.kode, spil: this.spil, navn: g.navn, fase: this.fase, runde: this.runde, runder: this.runder,
      dig: p.id, med: p.med, vaert: this.vaert(p), styrer: this.vaerten().navn, min: this.min(), ...(this.hold && { hold: { n: this.hold, mit: p.hold, point: this.holdpoint } }),
      spillere: this.spillere.map(q => ({ id: q.id, navn: q.navn, point: q.point, hold: q.hold, online: q.online, med: q.med, klar: (this.fase === 'svar' && q.id in this.svar) || (this.fase === 'raad' && q.id in this.d.loest) })),
    };
    if (this.fase === 'lobby') Object.assign(v, { kat: Object.entries(g.kat).map(([k, x]) => [k, x.navn, this.kat.includes(k)]), antal: this.antal, antalvalg: this.antalvalg(), ...(g.hold && { holdvalg: g.hold }), prSpiller: !!g.prSpiller, spillene: SPILLENE.filter(k => p.ver >= 2 || !NYE.includes(k)).map(k => [k, SPIL[k].navn]) });
    else if (this.fase !== 'slut') { v.d = g.vis(this, p); if (this.fase === 'svar') v.svar = this.svar[p.id]; if (this.fase === 'resultat') v.pkt = this.pkt; }
    return v;
  }
}
