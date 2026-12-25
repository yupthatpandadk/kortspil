// Spiller alle spillene igennem uden netværk. Kør: npm test
import assert from 'node:assert/strict';
import { Rum, SPILLENE, nu, ens, naer } from './spil.js';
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
assert(naer('hist hvor vejen slaar en bugt', 'Hist, hvor vejen slår en bugt') && naer('spiderman', 'Spider-Man') && naer('played a live', 'Played-A-Live (The Bongo Song)') && naer('elefanten', 'Elefant') && naer('dont stop me now', 'Don’t Stop Me Now') && !naer('', 'APT.') && !naer('25 minutes', '35 Minutes') && !naer('løve', 'Tiger') && !naer('...', 'APT.'));
{ // gæt: ledetråde på tid, og svaret er skjult, til man har gættet det
  const [r, p] = nyt('gaet-en-sang', 3); r.act(p[0], 'start'); const d = r.d;
  assert.equal(r.vis(p[1]).d.raad.length, 1); assert.equal(r.vis(p[1]).d.ord, undefined); assert.equal(r.vis(p[1]).d.rest, 20);
  r.act(p[0], 'gaet', 'xyzzy'); assert.equal(r.vis(p[0]).d.forkert, 'xyzzy'); assert.equal(r.vis(p[1]).d.forkert, undefined);
  r.act(p[0], 'gaet', d.ord); assert.equal(r.vis(p[0]).d.ord, d.ord); assert.equal(r.vis(p[1]).d.ord, undefined); assert(r.vis(p[1]).spillere[0].klar);
  r.act(p[1], 'over'); assert.equal(d.nr, 0); r.act(p[2], 'over'); assert.equal(d.nr, 1); t += 20000; assert(r.tik()); assert.equal(d.nr, 2);
  r.act(p[1], 'gaet', d.ord.toLowerCase()); assert.equal(r.fase, 'raad'); r.online(p[2], false); for (let i = 0; i < 90 && r.fase === 'raad'; i++) { t += 1000; r.tik(); }
  assert.equal(r.fase, 'resultat'); assert.deepEqual(p.map(q => q.point), [5, 3, 0]);
}
{ // krypteret: 2 point uden hint, 1 med
  const [r, p] = nyt('krypteret', 2); r.act(p[0], 'start'); const d = r.d; r.act(p[0], 'gaet', d.ord); r.act(p[1], 'over'); assert.equal(r.vis(p[1]).d.raad.length, 2);
  r.act(p[1], 'gaet', d.ord); assert.equal(r.fase, 'resultat'); assert.deepEqual(p.map(q => q.point), [2, 1]); r.act(p[0], 'videre'); r.fjern(p[1]); assert.equal(r.fase, 'slut');
}
{ // forbudte ord: kun den, der forklarer, og vagten ser kortet
  const [r, p] = nyt('forbudte-ord', 4); r.act(p[0], 'start'); const { tegner, vagt } = r.d; assert(vagt && vagt !== tegner); const T = p.find(q => q.id === tegner), W = p.find(q => q.id === vagt), G = p.filter(q => q !== T && q !== W);
  r.act(G[0], 'begynd'); assert.equal(r.fase, 'klar'); r.act(T, 'begynd'); assert.equal(r.vis(T).d.forbud.length, 5); assert.equal(r.vis(W).d.ord, r.vis(T).d.ord); assert.equal(r.vis(G[0]).d.ord, undefined);
  const tryk = (q, a, v) => { t += 500; r.act(q, a, v); };
  tryk(T, 'ram', G[0].id); r.act(T, 'ram', G[0].id); assert.equal(r.d.tag.length, 1, 'dobbelttryk'); tryk(T, 'ram', W.id); tryk(G[0], 'ram', G[0].id); tryk(G[0], 'fejl'); assert.equal(r.d.tag.length, 1);
  const foer = r.vis(T).d.ord; tryk(T, 'over'); tryk(T, 'fortryd'); assert.equal(r.vis(T).d.ord, foer); tryk(T, 'ram', G[1].id); tryk(W, 'fejl');
  const tredje = nyt('forbudte-ord', 2); assert.throws(() => tredje[0].act(tredje[1][0], 'start'));
  r.fjern(W); assert(r.d.vagt && r.d.vagt !== tegner); t += 61000; assert(r.tik()); assert.equal(T.point, 1); assert.equal(G[0].point + G[1].point, 2);
  r.act(r.vaerten(), 'videre'); assert.notEqual(r.d.tegner, tegner);
}
{ // forbudte ord i hold
  const [r, p] = nyt('forbudte-ord', 5); r.act(p[1], 'hold', 2); assert.equal(r.hold, 0); r.act(p[0], 'hold', 2); assert.deepEqual(p.map(q => q.hold), [0, 1, 0, 1, 0]);
  r.act(p[1], 'flyt', p[2].id); assert.equal(p[2].hold, 0); r.act(p[1], 'flyt', p[1].id); assert.equal(p[1].hold, 0); assert.throws(() => r.act(p[0], 'start'), /to på hvert/); r.act(p[0], 'flyt', p[1].id);
  r.act(p[0], 'antal', 1); r.act(p[0], 'antal', 2); r.act(p[0], 'start'); assert.equal(r.runder, 4);
  const set = [];
  for (let i = 0; i < 4; i++) {
    const T = p.find(q => q.id === r.d.tegner), W = p.find(q => q.id === r.d.vagt), M = p.find(q => q.hold === T.hold && q !== T); set.push(T.hold); assert.notEqual(W.hold, T.hold);
    r.act(T, 'begynd'); assert.equal(r.vis(M).d.ord, undefined); assert(p.filter(q => q.hold !== T.hold).every(q => r.vis(q).d.ord));
    t += 500; r.act(M, 'ram'); assert.equal(r.d.tag.length, 0); r.act(T, 'ram'); t += 500; r.act(T, 'ram'); t += 500; r.act(W, 'fejl'); t += 61000; r.tik();
    assert.equal(r.pkt.pt, 1); assert.equal(r.pkt.hold, T.hold); assert(r.pkt.ids.includes(M.id) && !r.pkt.ids.includes(W.id)); r.act(p[0], 'videre');
  }
  assert.deepEqual(set, [0, 1, 0, 1]); assert.equal(r.fase, 'slut'); assert.deepEqual(r.vis(p[0]).hold.point, [2, 2]); assert(p.every(q => q.point === 0));
  r.act(p[0], 'lobby'); r.act(p[0], 'start'); const ny = r.tilfoej('Sen'); assert.equal(ny.hold, 1); assert.throws(() => r.tilfoej('Gammel', 2), /nyeste/);
  r.fjern(ny); r.fjern(p[1]); r.act(r.vaerten(), 'luk'); r.act(r.vaerten(), 'videre'); assert.equal(r.fase, 'slut', 'kun ét hold tilbage');
  const [q, w] = nyt('forbudte-ord', 7); q.act(w[0], 'hold', 3); q.act(w[0], 'start'); assert.equal(q.runder, 9); q.fjern(w.find(x => x.hold === 2)); q.act(q.vaerten(), 'luk'); q.act(q.vaerten(), 'videre'); assert.equal(q.runder, 6); for (let i = 0; i < 20 && q.fase !== 'slut'; i++) { if (q.fase === 'klar') assert.notEqual(q.d.hold, 2); q.act(q.vaerten(), 'luk'); q.act(q.vaerten(), 'videre'); } assert.equal(q.fase, 'slut'); assert.deepEqual(q.holdture, [3, 3, 0]);
  q.act(q.vaerten(), 'lobby'); q.act(q.vaerten(), 'spil', 'mimeleg'); assert.equal(q.hold, 0); q.act(q.vaerten(), 'hold', 2); assert.equal(q.hold, 0);
}
{ // mimeleg: kun den, der mimer, ser ordet
  const [r, p] = nyt('mimeleg', 2); r.act(p[0], 'start'); const T = p.find(q => q.id === r.d.tegner), A = p.find(q => q !== T); r.act(T, 'begynd'); assert(r.vis(T).d.ord); assert.equal(r.vis(A).d.ord, undefined); assert.equal(r.d.vagt, null);
  t += 500; r.act(T, 'fejl'); assert.equal(r.d.tag.length, 0); r.act(T, 'ram', A.id); r.act(p[0], 'luk'); assert.deepEqual(p.map(q => q.point), [1, 1]);
}
{ // en gammel app kan ikke komme ind i de nye spil
  const r = new Rum('ABCD', 'spionen'), a = r.tilfoej('A'), b = r.tilfoej('B', 1); r.act(a, 'spil', 'mimeleg'); assert.throws(() => r.act(a, 'start'), /nyeste/); r.fjern(b); const c = r.tilfoej('C'); r.act(a, 'start'); assert(r.igang()); assert.throws(() => r.tilfoej('D', 1), /nyeste/); assert(c);
  const q = new Rum('ABCE', 'spionen'); assert.equal(q.vis(q.tilfoej('A', 1)).spillene.length, 5);
}
for (const s of SPILLENE) { const [r, p] = nyt(s, 5); assert.throws(() => { const [q, w] = nyt(s, 1); q.act(w[0], 'start'); }); for (const a of ['stem', 'gaet', 'godkend', 'videre', 'luk', '__proto__']) r.act(p[0], a, '__proto__'); r.act(p[0], 'kat', 'toString'); r.act(p[0], 'start'); assert(r.igang()); }
console.log('Alle regler virker');
