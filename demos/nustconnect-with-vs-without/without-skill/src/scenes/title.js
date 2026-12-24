import { svg, rect, circle, line, h, box, C } from '../lib/dom.js';
import { robotIn } from '../lib/shared.js';
import { wire, draw } from '../lib/fx.js';

export const GROUND = 930;

export default function title(deck) {
  deck.scene('title', { bg: C.paper }, (sc) => {
    const art = sc.add(svg());
    // faint vertical guides, as on the site's own front page
    [480, 960, 1440].forEach((x) => art.append(line(x, 0, x, 1080, { stroke: C.border, 'stroke-width': 2, opacity: 0.55 })));

    const robot = robotIn(sc, { sx: 1668, sy: 1500, px: 172, eye: 0.05, hy: -0.2, hx: 0.3, hz: 0.1, ry: -0.35 }, { clipPath: `inset(0 0 ${1080 - GROUND}px 0)` });

    const over = sc.add(svg());
    const thread = wire(`M-20 ${GROUND}H1940`, { 'stroke-width': 9 });
    const head = circle(-20, GROUND, 13, { fill: C.teal });
    over.append(rect(0, GROUND, 1920, 150, { fill: C.paper }), thread, head);

    const word = box(100, GROUND - 209, 1400, 206, { class: 'word' });
    const letters = [...'NUSTConnect'].map((ch, i) => h('span', { class: i < 4 ? 'nust' : 'connect' }, h('b', {}, ch)));
    word.append(...letters);
    sc.add(word);

    const lines = ['One campus.', 'One community.', 'Everything connected.'];
    const frames = lines.map((t, i) => {
      const el = h('div', { class: `framed f${i}`, style: { left: '112px', top: `${150 + i * 92}px` } }, h('span', {}, t));
      sc.add(el);
      return el;
    });
    const course = sc.add(h('div', { class: 'course mono' }, 'CS344 Web Engineering · semester project'));

    sc.seg({ id: 'title', cap: '', stamp: '' }, (at, tl) => {
      draw(tl, thread, at + 0.3, 1.7, 'power2.inOut');
      tl.fromTo(head, { attr: { cx: -20 } }, { attr: { cx: 1950 }, duration: 1.7, ease: 'power2.inOut' }, at + 0.3);
      tl.fromTo(letters.map((l) => l.firstChild), { yPercent: 105 }, { yPercent: 0, duration: 0.75, ease: 'power4.out', stagger: 0.062 }, at + 0.95);
      tl.fromTo(robot, { sy: 1500 }, { sy: 512, duration: 1.5, ease: 'power3.out' }, at + 1.55);
      tl.to(robot, { eye: 1, duration: 0.22, ease: 'power2.out' }, at + 2.95);
      tl.to(robot, { hx: 0.02, hz: 0, hy: -0.15, duration: 0.7, ease: 'back.out(1.8)' }, at + 2.9);
      frames.forEach((f, i) => {
        tl.fromTo(f, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power3.inOut' }, at + 2.5 + i * 0.24);
        tl.fromTo(f.firstChild, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, at + 2.8 + i * 0.24);
      });
      tl.fromTo(course, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, at + 3.5);
      // it notices the audience and waves
      tl.to(robot, { outR: 2.25, foreR: 0.3, duration: 0.5, ease: 'power2.inOut' }, at + 3.55);
      tl.to(robot, { outR: 2.62, duration: 0.18, ease: 'sine.inOut', repeat: 3, yoyo: true }, at + 4.05);
      tl.to(robot, { smile: 1, duration: 0.15 }, at + 3.7).to(robot, { smile: 0, duration: 0.15 }, at + 5.0);
      tl.to(robot, { outR: 0, foreR: 0, duration: 0.6, ease: 'power2.inOut' }, at + 4.8);
      tl.to(robot, { hy: -0.62, hx: 0.14, hz: 0.2, duration: 0.9, ease: 'power2.inOut' }, at + 5.0);
    });
    sc.out((at, tl) => {
      // the camera walks right along the thread
      tl.to(sc.root, { x: -1920, duration: 1.25, ease: 'power3.inOut' }, at);
      tl.to(robot, { hy: 0.9, hx: 0.05, hz: -0.05, duration: 0.5, ease: 'power2.out' }, at);
    });
  });
}
