// Spiller alle spillene igennem uden netværk. Kør: npm test
import assert from 'node:assert/strict';
import { Rum, SPILLENE, nu, ens } from './spil.js';
let t = 1e6; nu.tid = () => t;
const nyt = (spil, n) => { const r = new Rum('ABCD', spil), p = Array.from({ length: n }, (_, i) => r.tilfoej(`P${i}`)); return [r, p]; };

assert(ens('En Hund!', 'hund') && ens('chokolade', 'chokolde') && !ens('hest', 'hist') && !ens('kat', 'hat') && ens('Æbleskive', 'æbleskive'));

{ // spionen: kun spionen mangler ordet, og ingen telefon kan se, hvem det er
  const [r, p] = nyt('spionen', 4); r.act(p[1], 'start'); assert.equal(r.fase, 'lobby'); r.act(p[0], 'start');
  const spion = p.find(q => q.id === r.d.spion), andre = p.filter(q => q !== spion);
  assert(!JSON.stringify(r.vis(spion)).includes(JSON.stringify(r.d.ord))); assert.equal(r.vis(andre[0]).d.ord, r.d.ord);
  for (const q of andre) assert.equal(r.vis(q).d.hvem, undefined);
  r.act(p[0], 'stem'); r.act(andre[0], 'svar', andre[0].id); assert.equal(Object.keys(r.svar).length, 0, 'ikke stemme på sig selv');
  for (const q of andre) r.act(q, 'svar', spion.id); r.act(spion, 'svar', andre[0].id);
  assert.equal(r.fase, 'gaet'); assert.equal(r.vis(andre[0]).d.valg, undefined); assert.equal(r.vis(spion).d.valg.length, 12);
  assert.equal(r.vis(spion).d.ord, undefined);
  r.act(andre[0], 'gaet', r.d.ord); assert.equal(r.fase, 'gaet'); r.act(spion, 'gaet', r.d.ord);
  assert.equal(r.fase, 'resultat'); assert.equal(spion.point, 1);
  r.act(p[0], 'videre'); assert.equal(r.runde, 2); r.act(p[0], 'stem');
  for (let k = 0; k < 2; k++) for (const [a, b] of [[0, 1], [1, 0], [2, 1], [3, 0]]) r.act(p[a], 'svar', p[b].id); // lige to gange
  assert.equal(r.fase, 'resultat'); assert.deepEqual(r.pkt.pt, 2);
  r.act(p[0], 'videre'); r.fjern(r.spillere.find(q => q.id === r.d.spion)); assert.equal(r.fase, 'resultat'); assert(r.d.flygtet);
}
{ // mest: kun flertallet får point
  const [r, p] = nyt('hvem-er-mest', 4); r.act(p[0], 'start');
  r.act(p[0], 'svar', p[1].id); r.act(p[1], 'svar', p[1].id); r.act(p[2], 'svar', p[3].id); assert.equal(r.fase, 'svar'); assert.equal(r.vis(p[3]).d.stemmer, undefined);
  r.online(p[3], false); r.tik(); assert.equal(r.fase, 'svar'); t += 21000; r.tik(); assert.equal(r.fase, 'resultat');
  assert.deepEqual(p.map(q => q.point), [1, 1, 0, 0]);
  r.online(p[0], false); t += 21000; assert(r.vaert(p[1])); r.act(p[1], 'videre'); assert.equal(r.runde, 2);
}
{ // sandt: svaret er skjult, til alle har svaret
  const [r, p] = nyt('sandt-eller-falsk', 2); r.act(p[0], 'start'); assert.equal(r.vis(p[1]).d.sandt, undefined);
  r.act(p[0], 'svar', r.d.k[1]); r.act(p[1], 'svar', 'x'); assert.equal(r.fase, 'svar'); r.act(p[1], 'svar', !r.d.k[1]); assert.deepEqual(p.map(q => q.point), [1, 0]);
}
{ // samme
  const [r, p] = nyt('sig-det-samme', 4); r.act(p[0], 'antal', 5); r.act(p[0], 'start');
  ['En is', 'is!', 'kage', '  '].forEach((x, i) => r.act(p[i], 'svar', x)); assert.equal(r.fase, 'svar'); r.act(p[3], 'svar', 'Kage'); assert.deepEqual(p.map(q => q.point), [1, 1, 1, 1]);
  r.act(p[0], 'videre'); p.forEach(q => r.act(q, 'svar', 'pizza')); assert.deepEqual(p.map(q => q.point), [3, 3, 3, 3]);
  const ny = r.tilfoej('Sen'); assert(!ny.med); r.act(p[0], 'videre'); assert(ny.med);
  assert.throws(() => r.tilfoej('p1')); assert.throws(() => r.tilfoej('  '));
}
{ // tegn
  const [r, p] = nyt('tegn-og-gaet', 3); r.act(p[0], 'start'); assert.equal(r.runder, 3);
  const T = p.find(q => q.id === r.d.tegner), G = p.filter(q => q !== T); assert.equal(r.vis(G[0]).d.ord, undefined); assert.equal(r.vis(T).d.ord, r.d.ord);
  assert(!r.streg(T, { op: 'ny', f: 0, p: [0, 0] })); r.act(T, 'begynd');
  assert(r.streg(T, { op: 'ny', f: 0, p: [.1, .1] })); assert(r.streg(T, { op: 'mere', p: [.2, .2] })); assert(!r.streg(G[0], { op: 'ryd' })); assert(!r.streg(T, { op: 'ny', f: 0, p: ['x', 1] })); assert(!r.streg(T, { op: 'ny', f: 0, p: [NaN, 1] }));
  r.act(G[0], 'gaet', 'noget helt andet'); assert.equal(r.fase, 'tegn'); r.act(G[1], 'gaet', r.d.ord.toUpperCase()); assert.equal(r.fase, 'resultat'); assert.equal(G[1].point, 1); assert.equal(T.point, 1);
  r.act(p[0], 'videre'); const T2 = p.find(q => q.id === r.d.tegner); assert.notEqual(T2, T); r.act(T2, 'begynd'); t += 91000; assert(r.tik()); assert.equal(r.fase, 'resultat');
  r.act(p[0], 'videre'); r.act(p.find(q => q.id === r.d.tegner), 'begynd'); r.act(p[0], 'luk'); r.act(p[0], 'videre'); assert.equal(r.fase, 'slut'); r.act(p[0], 'lobby'); assert.equal(r.fase, 'lobby');
}
for (const s of SPILLENE) { const [r, p] = nyt(s, 5); assert.throws(() => { const [q, w] = nyt(s, 1); q.act(w[0], 'start'); }); for (const a of ['stem', 'gaet', 'godkend', 'videre', 'luk', '__proto__']) r.act(p[0], a, '__proto__'); r.act(p[0], 'kat', 'toString'); r.act(p[0], 'start'); assert(r.igang()); }
console.log('Alle regler virker');
