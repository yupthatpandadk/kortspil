// Reglerne for spil på flere telefoner. Serveren bestemmer alt, og hver telefon får kun det at se, som spilleren må se.
import { readFileSync } from 'node:fs';
import { randomInt, randomBytes } from 'node:crypto';
import vm from 'node:vm';

const sti = f => new URL(`../www/js/games/${f}.js`, import.meta.url);
const KORT = vm.runInNewContext(`const linjer = t => t.trim().split('\\n').map(l => l.trim());
  ${['ord-kort', 'hvem-er-mest-kort', 'sandt-eller-falsk-kort', 'sig-det-samme-kort'].map(f => readFileSync(sti(f), 'utf8')).join('\n')}
  ;({ ORD_KORT, MEST_KORT, FAKTA_KORT, SAMME_KORT })`);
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
      return { tegner: d.tegner, gaet: d.gaet, sek: this.sek, ...(r.fase === 'tegn' && { rest: Math.max(0, Math.ceil((r.slutter - nu.tid()) / 1000)) }), ...((t || r.fase === 'resultat') && { ord: d.ord }), ...(r.fase === 'resultat' && { vinder: d.vinder }) };
    },
  },
};
export const SPILLENE = Object.keys(SPIL);

const FEJL = t => Object.assign(new Error(t), { tilSpiller: true });
const rensNavn = n => String(n ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);

export class Rum {
  constructor(kode, spil) {
    this.kode = kode; this.spillere = []; this.brugt = nu.tid(); this.vaelgSpil(spil);
    this.fase = 'lobby'; this.runde = 0; this.runder = 0; this.svar = {}; this.d = {}; this.set = new Set(); this.pkt = null;
  }
  get g() { return SPIL[this.spil]; }
  vaelgSpil(id) {
    if (!SPILLENE.includes(id)) throw FEJL('Det spil findes ikke.');
    this.spil = id; this.kat = Object.keys(this.g.kat); this.antal = this.g.antal[this.g.prSpiller ? 0 : 1];
  }

  tilfoej(navn) {
    navn = rensNavn(navn);
    if (!navn) throw FEJL('Skriv dit navn først.');
    if (this.spillere.length >= 10) throw FEJL('Der er ikke plads til flere i spillet.');
    if (this.spillere.some(p => p.navn.toLowerCase() === navn.toLowerCase())) throw FEJL(`Der er allerede en, der hedder ${navn}. Vælg et andet navn.`);
    const p = { id: randomBytes(4).toString('hex'), noegle: randomBytes(16).toString('hex'), navn, point: 0, online: true, vaekSiden: 0, med: false, tegnet: 0 };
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
    const foer = this.fase, runder = this.svar;
    if (this.fase === 'tegn' && nu.tid() >= this.slutter) this.g.luk(this);
    const vaek = id => { const p = this.spillere.find(q => q.id === id); return !p || (!p.online && nu.tid() - p.vaekSiden >= VENT); };
    if (['klar', 'tegn'].includes(this.fase) && vaek(this.d.tegner)) this.g.luk(this);
    if (this.fase === 'gaet' && vaek(this.d.spion)) this.g.luk(this);
    this.tjek();
    const v = this.spillere.length ? this.vaerten().id : null, nyVaert = v !== this.sidsteVaert; this.sidsteVaert = v;
    return nyVaert || foer !== this.fase || runder !== this.svar;
  }

  act(p, a, v) {
    this.brugt = nu.tid();
    const g = this.g, vaert = this.vaert(p);
    if (this.fase === 'lobby') {
      if (!vaert) return;
      if (a === 'spil') this.vaelgSpil(v);
      else if (a === 'antal' && g.antal.includes(v)) this.antal = v;
      else if (a === 'kat' && Object.hasOwn(g.kat, v)) {
        if (!this.kat.includes(v)) this.kat.push(v); else if (this.kat.length > 1) this.kat = this.kat.filter(k => k !== v);
      } else if (a === 'smid') { const q = this.spillere.find(q => q.id === v && q !== p); if (q) { this.fjern(q); return { smidt: q }; } }
      else if (a === 'start') {
        if (this.spillere.length < g.min) throw FEJL(`I skal være mindst ${g.min} for at spille ${g.navn}`);
        for (const q of this.spillere) { q.point = 0; q.tegnet = 0; }
        this.runde = 1; this.runder = this.antal * (g.prSpiller ? this.spillere.length : 1); this.nyRunde();
      }
      return;
    }
    if (a === 'lobby' && vaert) { this.fase = 'lobby'; return; }
    if (a === 'videre' && vaert && this.fase === 'resultat') {
      if (this.runde >= this.runder || this.spillere.length < 2) this.fase = 'slut'; else { this.runde++; this.nyRunde(); }
      return;
    }
    if (a === 'luk' && vaert && ['svar', 'gaet', 'tegn', 'klar'].includes(this.fase)) { g.luk(this); return; }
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
      dig: p.id, med: p.med, vaert: this.vaert(p), styrer: this.vaerten().navn, min: g.min,
      spillere: this.spillere.map(q => ({ id: q.id, navn: q.navn, point: q.point, online: q.online, med: q.med, klar: this.fase === 'svar' && q.id in this.svar })),
    };
    if (this.fase === 'lobby') Object.assign(v, { kat: Object.entries(g.kat).map(([k, x]) => [k, x.navn, this.kat.includes(k)]), antal: this.antal, antalvalg: g.antal, prSpiller: !!g.prSpiller, spillene: SPILLENE.map(k => [k, SPIL[k].navn]) });
    else if (this.fase !== 'slut') { v.d = g.vis(this, p); if (this.fase === 'svar') v.svar = this.svar[p.id]; if (this.fase === 'resultat') v.pkt = this.pkt; }
    return v;
  }
}
