// Appens skal: forside, navigation (hash), lagring og dialoger. Spillene ligger i js/games/.
//
// Et spil registreres med:
//   App.register({ id, navn, beskrivelse, fakta, skjult (vises ikke på forsiden), tema (css-klasse eller funktion af s), forside(), igang(s), start(), vis(s), handlinger, opdater?(s), efter?(s) })
//   start() -> ny tilstand (ren JSON), vis(s) -> HTML, handlinger[navn](s, værdi, element) ændrer s.
//   Knapper bruger data-do="navn" og evt. data-v="værdi".
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const IKON = {
  tilbage: '<path d="M15 5l-7 7 7 7"/>',
  luk: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  hjaelp: '<path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9M12 17.5v.1"/>',
  point: '<path d="M4 5h16v14H4zM4 10h16M10 5v14M15 5v14"/>',
};
const ikon = n => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;

const App = {
  games: [], state: {}, KEY: 'kortspil-v1',

  register(g) { this.games.push(g); },

  start() {
    const boot = d => {
      let saved = d && d.state;
      if (!saved) try { saved = JSON.parse(localStorage.getItem(this.KEY)); } catch {}
      this.state = saved || {};
      // Et delt link ser sådan ud: …/?kode=ABCD
      const kode = new URLSearchParams(location.search).get('kode');
      if (kode) { this.linkkode = kode.slice(0, 4).toUpperCase(); history.replaceState(null, '', location.pathname + '#sammen'); }
      this.render();
    };
    addEventListener('hashchange', () => { this.render(); scrollTo(0, 0); });
    const root = document.getElementById('app');
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-do]');
      if (b) this.act(b.dataset.do, b.dataset.v, b);
      else if (e.target.matches('dialog.pop')) { // tryk uden for popuppen
        const r = e.target.getBoundingClientRect();
        if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) this.act('luk');
      }
    });
    // Tekstfelter gemmes uden at tegne skærmen om, så tastaturet bliver oppe.
    root.addEventListener('input', e => {
      const n = e.target.dataset.input;
      if (n) { this.game().handlinger[n](this.now(), e.target.value, e.target); this.save(); }
    });
    root.addEventListener('submit', e => e.preventDefault());
    const hot = window.claude?.hot;
    hot?.snapshot?.(() => ({ state: this.state }));
    hot?.ready ? hot.ready(boot) : boot(hot?.data);
  },

  game() { return this.games.find(g => g.id === location.hash.slice(1)); },
  now() { const g = this.game(), s = this.state[g.id] ??= g.start(); g.opdater?.(s); return s; },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch {} },
  say(t) { document.getElementById('live').textContent = t; },

  act(name, v, el) {
    if (name === 'hjem') { location.hash = ''; return; }
    if (name === 'spil') { location.hash = v; return; }
    const g = this.game(), pop = document.querySelector('dialog.pop');
    const run = () => { this.lukker = false; g.handlinger[name](this.state[g.id], v, el); this.save(); this.render(); };
    if (this.lukker) return; // popuppen er på vej ud; et ekstra tryk må ikke springe et kort over
    if (pop && ['luk', 'videre'].includes(name)) {
      this.lukker = true;
      pop.classList.add('ud');
      setTimeout(run, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
    } else run();
  },

  // Tilbage-knappen på Android. Giver false, når appen må lukke.
  back() {
    const g = this.game();
    if (!g) return false;
    if (this.now().ark) this.act('luk');
    else document.getElementById('tilbage').click();
    return true;
  },

  render() {
    const root = document.getElementById('app'), focus = document.activeElement?.id, g = this.game();
    document.body.className = !g ? 'hjem' : typeof g.tema === 'function' ? g.tema(this.now()) : g.tema;
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
    const popFoer = root.querySelector('dialog.pop'), rul = popFoer?.scrollTop;
    root.innerHTML = g ? g.vis(this.now()) : this.home();
    if (g) g.efter?.(this.now()); // fx tegning på et lærred, når skærmen er på plads
    const d = root.querySelector('dialog');
    if (popFoer) d?.classList.add('aaben'); // den er allerede oppe og skal ikke glide ind igen
    if (d) { d.tabIndex = -1; d.showModal(); const samme = popFoer && focus && d.querySelector(`#${focus}`); (samme || d).focus({ preventScroll: true }); d.scrollTop = samme ? rul : 0; d.addEventListener('cancel', e => { e.preventDefault(); this.act('luk'); }); }
    else if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  },

  home() {
    return `<div class="side forside"><h1>Kortspil</h1>
      <button class="flere" id="flere" data-do="spil" data-v="sammen"><svg viewBox="0 0 60 48" aria-hidden="true"><g stroke="#12351a" stroke-width="3"><rect x="4" y="12" width="20" height="33" rx="4" fill="#7cd6ff" transform="rotate(-10 14 28)"/><rect x="36" y="12" width="20" height="33" rx="4" fill="#ff9cc6" transform="rotate(10 46 28)"/><rect x="19" y="4" width="22" height="38" rx="4" fill="#fff"/></g><path d="M25 17l5 5 6-9" fill="none" stroke="#2f9a26" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span><b>Spil på flere telefoner</b>${esc(this.games.find(g => g.skjult)?.igang(this.state.sammen) || "Del en kode, og vær med på hver jeres telefon")}</span></button>
      <div class="spilliste">${this.games.filter(g => !g.skjult).map(g => {
        const s = this.state[g.id], igang = s && g.igang(s);
        return `<section class="valg"><button class="bunke ${String(g.tema).split("farvespil ")[1] || ""}" data-do="spil" data-v="${g.id}" aria-label="Åbn ${esc(g.navn)}">${g.forside()}</button>
          <h2>${esc(g.navn)}</h2><p>${esc(g.beskrivelse)}</p><p class="fakta">${esc(igang || g.fakta)}</p>
          <button class="knap" id="aabn-${g.id}" data-do="spil" data-v="${g.id}">${igang ? 'Fortsæt' : 'Spil'}</button></section>`;
      }).join('')}</div>
      <p class="snart">Der kommer flere spil i kassen.</p></div>`;
  },
};
