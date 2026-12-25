// Små tegninger til emnerne på opsætningsskærmen. Alle er tegnet i et felt på 40 x 40.
// Et nyt emne skal bare have en tegning her med samme nøgle, ellers bliver det vist uden.
const EMNEIKON = (() => {
  const M = '#12382b', R = '#d8434c', G = '#3b9a57', Y = '#ffc93c', B = '#3f8fd0', S = '#9a5b34', H = '#fff', P = '#e58aae', L = '#7a55bd';
  const s = (d, b = 3, f = M) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const p = (d, f = M) => `<path d="${d}" fill="${f}"/>`;
  const c = (x, y, r, f = M) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const flag = `<rect x="3" y="8" width="34" height="25" rx="2.5" fill="${R}"/>` + p('M13 8h5v25h-5zM3 18h34v5H3z', H);
  const paw = p('M20 18c6 0 11 7 11 12 0 6-6 5-11 5s-11 1-11-5c0-5 5-12 11-12z', S) + [[8, 18], [16, 10], [25, 10], [33, 18]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="5.5" fill="${S}"/>`).join('');
  const globus = c(20, 20, 16, B) + p('M10 9c5-3 9-2 9 2 0 5-7 4-7 9 0 4-4 3-7 1 0-5 2-9 5-12zM22 20c4-3 10-1 12 2-1 6-4 10-9 12-4-3-1-6-3-9-1-2-1-4 0-5zM24 6c4 1 7 3 9 7-3 2-8 0-9-3z', G);
  return {
    ting: p('M13 5h14l6 15H7z', Y) + s('M20 20v12M12 34h16', 4) + s('M27 21v6', 2.5),
    mad: p('M20 13c-4-4-14-3-14 8 0 9 6 15 10 15 2 0 2-1 4-1s2 1 4 1c4 0 10-6 10-15 0-11-10-12-14-8z', R) + s('M20 12c0-3 1-5 3-7') + p('M23 9c2-4 6-5 9-4-1 4-5 6-9 4z', G),
    steder: p('M2 34L15 11l8 14 4-6 11 15z', G) + p('M15 11l5 9-5 3-5-3z', H) + c(31, 9, 4.5, Y),
    dyr: paw,
    havdyr: p('M27 20L38 11v18z', '#2b74b3') + p('M3 20c5-10 20-12 27 0-7 12-22 10-27 0z', B) + c(10, 18, 2, H) + s('M17 15q4 5 0 10', 2.2, H),
    legetoej: `<rect x="4" y="21" width="15" height="15" rx="2" fill="${R}"/><rect x="21" y="21" width="15" height="15" rx="2" fill="${B}"/><rect x="12.5" y="4" width="15" height="15" rx="2" fill="${Y}"/>`,
    eventyr: p('M5 30L3 11l9 7 8-12 8 12 9-7-2 19z', Y) + p('M5 30h30v5H5z', '#d99a00') + c(20, 24, 3, R),
    tegneserie: p('M20 2l4 8 8-5-1 9 8 2-6 6 5 7-9 0-1 8-7-5-7 6-1-9-9 0 5-7-7-5 9-3-2-9 8 5z', Y) + s('M20 13v9M20 28v.1', 4, R),
    superhelt: p('M20 3l15 5c0 14-4 23-15 29C9 31 5 22 5 8z', B) + p('M22 9l-9 13h6l-2 10 10-14h-6z', Y),
    sange: s('M14 30V9l19-4v21', 3.4) + `<ellipse cx="10" cy="30" rx="5.5" ry="4.3" fill="${R}"/><ellipse cx="29" cy="26.5" rx="5.5" ry="4.3" fill="${R}"/>`,
    verden: globus,
    jul: p('M20 3l9 12h-5l8 10h-6l8 9H6l8-9H8l8-10h-5z', G) + p('M17 34h6v4h-6z', S) + c(20, 4, 3, Y) + c(16, 20, 2, R) + c(23, 28, 2, R) + c(13, 30, 2, Y),
    hverdag: p('M6 14h22v13a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z', B) + s('M28 18h3a4 4 0 0 1 0 9h-3', 3, B) + s('M13 9q-2-2 0-5M21 9q-2-2 0-5', 2.4),
    danmark: flag,
    ordsprog: p('M7 5h26a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H19l-9 8v-8H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z', L) + s('M14 13v5l-2 3M25 13v5l-2 3', 4, H),
    film: p('M4 16h32v19H4z') + p('M3 9l31-6 1.5 7-31 6z', Y) + s('M12 7l3 7M22 5l3 7', 3) + p('M17 20l9 5.5-9 5.5z', H),
    skole: p('M20 9C15 5 9 5 3 7v25c6-2 12-2 17 2z', B) + p('M20 9c5-4 11-4 17-2v25c-6-2-12-2-17 2z', '#2b74b3') + s('M8 14q4-1 7 1M8 20q4-1 7 1M25 15q3-2 7-1M25 21q3-2 7-1', 2, H),
    job: p('M4 12h32a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2z', S) + s('M14 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4', 3) + p('M2 20h36v3H2z', '#6d3d1f') + p('M17 18h6v7h-6z', Y),
    handling: c(25, 6, 4, R) + s('M22 13l-8 2-4 6M22 13l-3 11 7 5v8M19 24l-4 6-8 2M22 14l5 6 6-1', 4),
    scene: p('M12 17L20 1l8 16z', L) + c(20, 2.5, 2.5, Y) + c(20, 26, 11, '#ffd9b8') + c(16, 24, 1.7) + c(24, 24, 1.7) + c(20, 27.5, 2.6, R) + s('M15 31q5 4 10 0', 2.2),
    hjem: p('M20 3L2 19h5v17h26V19h5z', R) + p('M10 18h20v18H10z', '#ffe9c2') + p('M17 25h7v11h-7z', S),
    kendt: p('M20 2l5.5 12 13 1.5-9.7 8.8L31.5 37 20 30.5 8.5 37l2.7-12.7L1.5 15.5l13-1.5z', Y),
    natur: p('M6 30C2 14 14 4 35 5c1 20-9 32-24 28z', G) + s('M5 37C11 25 18 18 26 13', 2.6),
    folk: c(13, 13, 6, B) + p('M2 34c0-16 22-16 22 0z', B) + c(27, 15, 6, R) + p('M16 36c0-16 22-16 22 0z', R),
    fest: s('M14 21q4 8 6 17M27 18q-5 9-7 20', 2) + `<ellipse cx="13" cy="12" rx="8" ry="9.5" fill="${R}"/><ellipse cx="28" cy="11" rx="8" ry="9.5" fill="${Y}"/>`,
    vildt: p('M20 4c12 0 18 6 18 13s-6 13-18 13C8 30 2 24 2 17S8 4 20 4z', L) + c(9, 32, 3.2, L) + c(4.5, 37, 2, L) + s('M16 14a4 4 0 1 1 6 3.5c-1.5.900-2 1.5-2 3M20 25v.1', 3, H),
    krop: p('M20 36C2 24 1 14 5 8.5 9 3.5 17 4 20 10c3-6 11-6.5 15-1.5C39 14 38 24 20 36z', R) + s('M4 20h9l3-6 5 11 3-5h12', 2.6, H),
    born: p('M25 6c6 0 9 4 9 8 0 3-2 5-4 7 4 8-2 14-11 14C9 35 3 29 3 20c5 4 10 3 14-1-2-7 2-13 8-13z', Y) + p('M33 11l6 2-6 3z', '#e8772e') + c(27, 12, 1.8),
    dansk: flag,
  };
})();
