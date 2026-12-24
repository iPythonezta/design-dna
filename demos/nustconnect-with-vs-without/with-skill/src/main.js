import { Film, Player, gsap } from './engine/film.js';
import { World, S } from './engine/world.js';
import { Caption } from './engine/caption.js';
import { Pointer } from './engine/pointer.js';
import { Guides } from './engine/guides.js';
import { Head } from './engine/head.js';
import { $, h } from './engine/dom.js';
import { scenes } from './scenes/index.js';

const FONTS = ['400 40px "Schibsted Grotesk"', '500 40px "Schibsted Grotesk"', '600 40px "Schibsted Grotesk"', '400 40px "IBM Plex Mono"', '500 40px "IBM Plex Mono"'];

async function start() {
  await Promise.all(FONTS.map((f) => document.fonts.load(f, 'NUSTConnect 0123')));
  const stage = $('#stage');
  const film = new Film();
  const world = new World($('#gl'));
  const cap = new Caption(film);
  const ptr = new Pointer(film);
  const guides = new Guides(film);
  const head = new Head(film);

  // Reads 3D positions for a pose that the timeline reaches later.
  const measure3d = (id, state, points) => {
    const saved = { ...S[id] };
    Object.assign(S[id], { idle: 0, on: 1 }, state);
    world.pose(0);
    const out = points(world.robots[id] ?? world[id]);
    Object.assign(S[id], saved);
    return out;
  };

  const ctx = { film, world, S, cap, ptr, guides, head, gsap, stage, measure3d };
  for (const scene of scenes) scene(ctx);

  // Progress rail, as on the landing page: one dot per scene and a ring that travels.
  const rail = h('<div id="rail"><b></b></div>', film.root('top', '', '', -1));
  const gap = 520 / (film.scenes.length - 1);
  film.scenes.forEach((s, i) => {
    const dot = h('<i></i>', rail);
    dot.style.top = `${i * gap}px`;
    if (i) film.to($('b', rail), { y: i * gap, duration: 0.8, ease: 'cam' }, s.start);
  });
  gsap.set(rail, { autoAlpha: 0 });
  film.set(rail, { autoAlpha: 1 }, film.railFrom ?? 0.5);

  film.prime();
  world.warm();
  const player = new Player(film);
  let clock = 0;
  let last = performance.now();
  let frozen = false;

  const fit = () => {
    const k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${k})`;
    world.fit(k);
  };
  window.addEventListener('resize', fit);
  fit();

  const draw = () => { film.render(player.t); world.render(clock); };
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (frozen) return;
    clock += dt;
    if (player.tick(dt)) film.render(player.t);
    world.render(clock);
  };

  // ---- reduced motion: steps change with a short cross-fade. M switches the full animation on or off.
  let still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hint = still ? h('<div id="hint">Your system asks for less motion. Press M to play the full animation.</div>', stage) : null;
  const go = (d) => {
    hint?.remove();
    if (!still) { if (d > 0) player.next(); else player.prev(); remember(); return; }
    stage.style.opacity = 0;
    setTimeout(() => { player.jump(player.target + d); draw(); stage.style.opacity = 1; remember(); }, 160);
  };
  const remember = () => { try { history.replaceState(null, '', `#${player.target + 1}`); } catch { /* file URLs may refuse */ } };

  const NEXT = ['ArrowRight', 'PageDown', ' ', 'Enter'];
  const BACK = ['ArrowLeft', 'PageUp', 'Backspace'];
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (NEXT.includes(e.key)) go(1);
    else if (BACK.includes(e.key)) go(-1);
    else if (e.key === 'Home' || e.key === 'End') { player.jump(e.key === 'Home' ? 0 : film.stops.length - 1); draw(); remember(); }
    else if (e.key === 'm' || e.key === 'M') { still = !still; hint?.remove(); }
    else if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
    else return;
    e.preventDefault();
  });

  let quiet;
  const awake = () => { document.body.classList.remove('idle'); clearTimeout(quiet); quiet = setTimeout(() => document.body.classList.add('idle'), 1500); };
  window.addEventListener('mousemove', awake);
  awake();

  const asked = parseInt(location.hash.slice(1), 10);
  if (asked > 1) player.jump(asked - 1);
  draw();
  stage.classList.add('ready');
  requestAnimationFrame(loop);

  // For checking the film from a script: deck.seek(time) shows any moment, deck.freeze(true) stops the clock.
  window.deck = {
    film, player, world, S,
    freeze: (on = true) => { frozen = on; },
    seek: (t, c = t) => { frozen = true; clock = c; player.t = t; film.render(t); world.render(c); },
    info: () => ({ stops: film.stops.map((s) => ({ t: +s.t.toFixed(2), scene: film.scenes[s.scene].id })), scenes: film.scenes.map((s) => ({ id: s.id, start: +s.start.toFixed(2) })), duration: film.duration }),
  };
}

start().catch((err) => { document.body.insertAdjacentHTML('beforeend', `<pre style="position:absolute;left:20px;top:20px;color:#ab2a1c;font-size:18px">${err.stack}</pre>`); throw err; });
