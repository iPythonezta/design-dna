import { gsap } from 'gsap';
import { Deck, fitStage } from './lib/deck.js';
import { getRobot } from './lib/shared.js';
import scenes from './scenes/index.js';

gsap.config({ nullTargetWarn: false, force3D: false });
gsap.ticker.lagSmoothing(0);

async function boot() {
  const stage = document.getElementById('stage');
  fitStage(stage);
  await Promise.all(['400 40px "Schibsted Grotesk"', '500 40px "Schibsted Grotesk"', '600 40px "Schibsted Grotesk"', '400 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"'].map((f) => document.fonts.load(f, 'Aa9→')));
  const deck = new Deck(stage);
  const only = new URLSearchParams(location.search).get('only')?.split(','); // for checking single scenes while editing
  for (const build of scenes) if (!only || only.includes(build.name)) build(deck);
  getRobot().warm();
  deck.finish();
  window.deck = deck;

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); if (!e.repeat) deck.next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); if (!e.repeat) deck.prev(); }
    else if (k === 'Home') deck.jump(0);
    else if (k === 'End') deck.jump(deck.steps.length - 1);
    else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
  });
  const at = parseInt(location.hash.slice(1), 10);
  deck.start(Number.isFinite(at) ? at - 1 : 0);
}
boot();
