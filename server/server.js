// Kortspil på flere telefoner: viser hjemmesiden og holder styr på rummene. Alt ligger i hukommelsen og bliver slettet igen.
//   PORT (3137), VAERT (127.0.0.1)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt, timingSafeEqual } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { Rum, nu } from './spil.js';

const WWW = fileURLToPath(new URL('../www', import.meta.url));
const TYPER = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const BOGSTAVER = 'ABCDEFGHJKLMNPRSTUVXYZ'; // uden I, O, Q og W, som er lette at forveksle
const MAX_RUM = 500, TOMT = 30 * 60e3, GLEMT = 3 * 3600e3;

const rum = new Map(), forbindelser = new Map(); // spiller -> ws

const web = http.createServer(async (req, res) => {
  const svar = (kode, type, krop) => { res.writeHead(kode, { 'content-type': type, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' }); res.end(req.method === 'HEAD' ? undefined : krop); };
  if (!['GET', 'HEAD'].includes(req.method)) return svar(405, 'text/plain', '');
  let sti;
  try { sti = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return svar(400, 'text/plain', ''); }
  if (sti === '/kortspil.json') { res.setHeader('access-control-allow-origin', '*'); return svar(200, TYPER['.json'], '{"kortspil":1}'); }
  const fil = normalize(join(WWW, sti === '/' ? 'index.html' : sti));
  if (!fil.startsWith(WWW + sep) || !TYPER[extname(fil)]) return svar(404, 'text/plain; charset=utf-8', 'Siden findes ikke');
  try { svar(200, TYPER[extname(fil)], await readFile(fil)); } catch { svar(404, 'text/plain; charset=utf-8', 'Siden findes ikke'); }
});

const send = (ws, m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const visAlle = r => { for (const p of r.spillere) send(forbindelser.get(p), r.vis(p)); };
const nyKode = () => { for (;;) { const k = Array.from({ length: 4 }, () => BOGSTAVER[randomInt(BOGSTAVER.length)]).join(''); if (!rum.has(k)) return k; } };
const ensNoegle = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b.padEnd(a.length)));

// Bremse pr. adresse, så ingen kan prøve sig frem til koder eller fylde serveren med rum.
const bremse = new Map();
const forMange = (ip, slags, max) => { const n = `${slags} ${ip}`, x = (bremse.get(n) || 0) + 1; bremse.set(n, x); return x > max; };
setInterval(() => bremse.clear(), 60e3).unref();

const wss = new WebSocketServer({ server: web, path: '/ws', maxPayload: 8192 });
wss.on('connection', (ws, req) => {
  // Serveren lytter kun lokalt, så adressen i headeren kommer fra vores egen Caddy eller tunnel.
  const ip = req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',').at(-1).trim() || req.socket.remoteAddress;
  if (wss.clients.size > 3000) return ws.close(1013);
  ws.levende = true; ws.kvote = 0;
  ws.on('pong', () => { ws.levende = true; });
  ws.on('error', () => {});
  const tilslut = (r, p) => {
    if (ws.p && ws.p !== p) forlad();
    const gammel = forbindelser.get(p);
    forbindelser.set(p, ws); ws.r = r; ws.p = p; r.online(p, true);
    if (gammel && gammel !== ws) { gammel.p = gammel.r = null; send(gammel, { t: 'andet' }); gammel.close(); }
    send(ws, { t: 'inde', kode: r.kode, noegle: p.noegle });
    visAlle(r);
    if (r.fase !== 'lobby' && r.d.streger) send(ws, { t: 'tegning', streger: r.d.streger });
  };
  const forlad = () => {
    const { r, p } = ws; if (!p) return;
    ws.p = ws.r = null; forbindelser.delete(p); r.fjern(p);
    if (r.spillere.length) visAlle(r); else rum.delete(r.kode);
  };
  ws.on('message', (data, binaer) => {
    if (binaer || ++ws.kvote > 80) return;
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== 'object') return;
    try {
      if (m.t === 'opret') {
        if (rum.size >= MAX_RUM || forMange(ip, 'opret', 20)) return send(ws, { t: 'fejl', tekst: 'Serveren har travlt. Prøv igen om lidt.' });
        const r = new Rum(nyKode(), m.spil), p = r.tilfoej(m.navn, +m.ver || 1);
        rum.set(r.kode, r); tilslut(r, p);
      } else if (m.t === 'med') {
        const r = rum.get(String(m.kode).toUpperCase().trim()), p = r && m.noegle && r.spillere.find(p => ensNoegle(m.noegle, p.noegle));
        if (p) return tilslut(r, p);
        if (m.igen) return send(ws, { t: 'slut', tekst: r ? 'Du er ikke længere med i spillet.' : 'Spillet findes ikke længere.' });
        if (!r) return send(ws, { t: 'fejl', felt: 'kode', tekst: forMange(ip, 'kode', 30) ? 'For mange forsøg. Vent et minut.' : 'Der er ikke noget spil med den kode.' });
        if (forMange(ip, 'med', 60)) return send(ws, { t: 'fejl', tekst: 'For mange forsøg. Vent et minut.' });
        tilslut(r, r.tilfoej(m.navn, +m.ver || 1));
      } else if (!ws.p) return;
      else if (m.t === 'forlad') forlad();
      else if (m.t === 'streg') { if (ws.r.streg(ws.p, m)) for (const p of ws.r.spillere) if (p !== ws.p) send(forbindelser.get(p), m); }
      else if (m.t === 'act') {
        const r = ws.r, d = r.d, ud = r.act(ws.p, m.a, m.v);
        if (ud?.smidt) { const x = forbindelser.get(ud.smidt); forbindelser.delete(ud.smidt); if (x) { x.p = x.r = null; send(x, { t: 'slut', tekst: 'Du er taget ud af spillet.' }); } }
        if (r.d !== d && r.d.streger) for (const p of r.spillere) send(forbindelser.get(p), { t: 'tegning', streger: [] });
        visAlle(r);
      }
    } catch (e) {
      if (e.tilSpiller) send(ws, { t: 'fejl', tekst: e.message });
      else console.error('Fejl i', ws.r?.spil, m.t, m.a, e);
    }
  });
  ws.on('close', () => { if (ws.p && forbindelser.get(ws.p) === ws) { forbindelser.delete(ws.p); ws.r.online(ws.p, false); visAlle(ws.r); } });
});

setInterval(() => {
  for (const ws of wss.clients) ws.kvote = 0;
  for (const r of rum.values()) {
    if (r.tik()) visAlle(r);
    const tomt = r.spillere.every(p => !p.online && nu.tid() - p.vaekSiden > TOMT);
    if (tomt || nu.tid() - r.brugt > GLEMT) { for (const p of r.spillere) { const ws = forbindelser.get(p); send(ws, { t: 'slut', tekst: 'Spillet er lukket, fordi det har stået stille længe.' }); if (ws) ws.p = ws.r = null; forbindelser.delete(p); } rum.delete(r.kode); }
  }
}, 1000);
setInterval(() => { for (const ws of wss.clients) { if (!ws.levende) { ws.terminate(); continue; } ws.levende = false; ws.ping(); send(ws, { t: 'p' }); } }, 15000);

const port = +process.env.PORT || 3137;
web.listen(port, process.env.VAERT || '127.0.0.1', () => console.log(`Kortspil kører på port ${port}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
