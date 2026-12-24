// The item card turns into the blackboard of Room 204 -> board and desk turn into a lost and a found post, their shared words
// add up on the calculator itself -> a scratched "NC" proves who owns it.
import { $, $$, h, icon, box, typed } from '../engine/dom.js';
import { stand, K } from '../engine/world.js';
import { SERVICES } from './shared.js';

const mark = (k, text) => `<mark data-k="${k}">${text}</mark>`;
const POSTS = [
  { x: 640, badge: 'Lost', cls: 'new', title: `Black ${mark(1, 'Casio')} ${mark(1, 'Scientific')} ${mark(1, 'Calculator')}`, text: `Left my black Casio calculator in ${mark(1, 'SEECS')} 2nd floor classroom during lab.`, cat: mark(0, 'Electronics'), place: mark(2, 'SEECS'), by: 'NC', who: 'Noor Chaudhry', day: mark(3, 'Wednesday') },
  { x: 1448, badge: 'Found', cls: 'ink', title: `${mark(1, 'Casio')} fx-991EX ${mark(1, 'Scientific')} ${mark(1, 'Calculator')}`, text: `Found on a desk in ${mark(1, 'SEECS')} Room 204 after the afternoon Signals lecture.`, cat: mark(0, 'Electronics'), place: mark(2, 'SEECS Block'), by: 'AM', who: 'Ayesha Malik', day: mark(3, 'Wednesday') },
];
const REASONS = [['Same category', 25], ['Matching words', 50], ['Similar location', 15], ['Within 7 days', 10]];

export default function lost(ctx) {
  const { film, S, ptr, cap, head, gsap, item, info } = ctx;
  const { bot, calc, am } = S;
  let t = film.scene('lost');

  /* ---------- step: left behind */
  film.leave($$('.item > *', info), t, { x: 40, y: 0 });
  info.until(t + 0.5);
  film.to($$('.ghost', item), { autoAlpha: 0, duration: 0.15 }, t);
  const BX = 1010;
  film.to(item, { x: BX, y: 116, width: 640, height: 316, backgroundColor: '#2e2d2a', borderColor: '#141414', duration: 0.85, ease: 'cam' }, t + 0.1);
  film.to($('.pic', item), { left: 0, top: 0, width: 640, height: 316, backgroundColor: 'rgba(205,236,230,0)', duration: 0.85, ease: 'cam' }, t + 0.1);
  head.hide(t);
  cap.to(t + 0.35, { k: 'Wednesday, SEECS Room 204', box: 'One calculator,', line: 'left behind.' });

  const room = film.root('back', `<svg class="abs" width="1920" height="1080" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g class="chalk" stroke="#f7f5f1" stroke-width="4"><path d="M${BX + 60} 330H${BX + 580}" stroke-opacity=".5"/><path d="M${BX + 60} 390V262" stroke-opacity=".5"/><path class="wave" d="M${BX + 60} 330q32 -120 64 0${'t64 0'.repeat(7)}" stroke="#5fe3d3" stroke-width="6"/></g>
      <g class="clock"><circle cx="1770" cy="190" r="56" fill="#f7f5f1" stroke="#2e2d2a" stroke-width="5"/><path class="hr" d="M1770 190V160" stroke="#2e2d2a" stroke-width="7"/><path class="mn" d="M1770 190V148" stroke="#2e2d2a" stroke-width="4"/><circle cx="1770" cy="190" r="6" fill="#14b8a6"/></g></svg>
    <p class="abs t3 title204" style="left:${BX + 58}px;top:140px;color:#f7f5f1">Signals lecture</p>`, '', t);
  gsap.set($$('.hr', room), { svgOrigin: '1770 190', rotation: 60 });
  gsap.set($$('.mn', room), { svgOrigin: '1770 190', rotation: 0 });
  film.rise($('.clock', room), t + 0.5, { y: 0, scale: 0.4 });
  film.rise($('.title204', room), t + 0.7, { y: 24, scale: 1 });
  film.draw($$('.chalk path', room), t + 0.85, 0.7, { stagger: 0.12 });
  const desk = film.root('front', '<div class="dtop"></div><div class="dfront"><p class="lab">SEECS Room 204</p></div>', '', t);
  gsap.set($('.dtop', desk), { x: 960, y: 690, width: 900, height: 26 });
  gsap.set($('.dfront', desk), { x: 1010, y: 716, width: 800, height: 364 });
  gsap.set($$('.dtop, .dfront', desk), { y: '+=440' });
  film.to($$('.dtop, .dfront', desk), { y: '-=440', duration: 0.75, ease: 'cam' }, t + 0.2);

  // Noor sits through the lecture, then goes home without it.
  const hop = (to, at, d, lift) => { film.to(bot, { ...to, duration: d, ease: 'power1.inOut' }, at); film.to(bot, { air: lift, duration: d / 2, ease: 'power2.out' }, at).to(bot, { air: 0, duration: d / 2, ease: 'power2.in' }, at + d / 2); };
  hop({ x: 1230, y: stand(850, 0.7), ry: 0.1, hx: 0.05, hy: 0.1, smile: 0 }, t + 0.3, 0.7, 260);
  film.to(calc, { x: 1530, y: 616, rx: -0.42, ry: -0.2, rz: 0, z: 0.9, s: 0.42, duration: 0.7, ease: 'power2.inOut' }, t + 0.3);
  film.to(bot, { armLx: -0.4, armRx: -0.4, foreL: 0, foreR: 0, duration: 0.4 }, t + 0.7);
  film.to(bot, { hx: -0.18, hy: 0.35, shadow: 0, duration: 0.4 }, t + 1.0);
  film.to($$('.mn', room), { rotation: 1080, duration: 1.5, ease: 'power1.inOut' }, t + 1.0);
  film.to($$('.hr', room), { rotation: 150, duration: 1.5, ease: 'power1.inOut' }, t + 1.0);
  film.to(bot, { armLx: 0, armRx: 0, duration: 0.3 }, t + 2.4);
  hop({ x: 330, y: stand(676, 0.7), ry: 0.3, hy: 0.2, hx: 0 }, t + 2.45, 0.75, 240);
  film.to(bot, { shadow: 1, duration: 0.2 }, t + 3.0);
  // Empty hands.
  film.to(bot, { armLx: -0.9, armRx: -0.9, foreL: -0.4, foreR: -0.4, armL: 0.15, armR: 0.15, hx: 0.34, hy: 0.05, duration: 0.4 }, t + 3.35);
  film.to(bot, { sad: 1, duration: 0.3 }, t + 3.6);
  film.stop(t + 4.2);

  /* ---------- step: the app compares the two posts */
  t = film.T;
  head.to(t + 0.1, SERVICES[6]);
  cap.to(t + 0.2, { k: 'Suggested match, owner only', box: 'The app does', line: 'the looking.' });
  film.to(bot, { armLx: 0, armRx: 0, foreL: 0, foreR: 0, armL: 0, armR: 0, sad: 0, hx: 0, hy: 0.45, ry: 0.36, duration: 0.45 }, t);
  film.leave([$('.title204', room), $('.clock', room)], t, { y: 0 });
  film.to($$('.chalk path', room), { drawSVG: '100% 100%', duration: 0.3, ease: 'power2.in' }, t);
  room.until(t + 0.5);
  film.to(item, { x: POSTS[0].x, y: 72, width: 400, height: 616, backgroundColor: '#f7f5f1', borderColor: '#d2cdc2', duration: 0.85, ease: 'cam' }, t + 0.1);
  film.to($('.dfront', desk), { x: POSTS[1].x, y: 72, width: 400, height: 616, backgroundColor: '#f7f5f1', borderColor: '#d2cdc2', duration: 0.85, ease: 'cam' }, t + 0.14);
  film.to($('.dfront p', desk), { autoAlpha: 0, duration: 0.2 }, t);
  film.to($('.dtop', desk), { x: 1040, y: 330, width: 408, height: 3, duration: 0.8, ease: 'cam' }, t + 0.14);
  film.to(calc, { x: 1244, y: 298, s: 1.02, rx: 0, ry: 0, z: 0.7, duration: 0.95, ease: 'cam' }, t + 0.1);
  const posts = film.root('front', '', '', t);
  POSTS.forEach((p, i) => {
    p.el = h(`<div class="post" style="left:${p.x}px;top:72px"><p><span class="badge ${p.cls}">${p.badge}</span></p><p class="pt">${p.title}</p><p class="px">${p.text}</p><p class="pm">${icon('laptop', 26)}${p.cat}</p><p class="pm">${icon('pin', 26)}${p.place}</p><p class="pm">${icon('calendar', 26)}${p.day}</p><p class="pw"><i class="av">${p.by}</i>${p.who}</p></div>`, posts);
    film.rise([...p.el.children], t + 0.65 + i * 0.1, { y: 40, scale: 1, stagger: 0.05 });
  });
  const sums = h(`<div class="sums">${REASONS.map(([r, n]) => `<p><b>+${n}</b>${r}</p>`).join('')}</div>`, posts);
  let total = 0;
  let expr = '';
  const a = t + 1.7;
  REASONS.forEach(([, n], i) => {
    const at = a + i * 0.62;
    POSTS.forEach((p, side) => {
      const marks = $$(`[data-k="${i}"]`, p.el);
      film.to(marks, { backgroundSize: '100% 100%', color: '#0c6a62', duration: 0.25, stagger: 0.04, ease: 'power2.out' }, at);
      marks.slice(0, 4).forEach((m, j) => {
        const b = box(m);
        const fly = h(`<span class="fly">${m.textContent}</span>`, posts);
        gsap.set(fly, { x: b.x, y: b.y - 4, autoAlpha: 0 });
        film.set(fly, { autoAlpha: 1 }, at + 0.14 + j * 0.03);
        film.to(fly, { motionPath: { path: [{ x: b.x, y: b.y - 4 }, { x: (b.x + 1200) / 2, y: Math.min(b.y, 220) - 80 }, { x: 1190, y: 190 }], curviness: 1.2 }, scale: 0.35, duration: 0.5, ease: 'power2.in' }, at + 0.16 + j * 0.03);
        film.to(fly, { autoAlpha: 0, duration: 0.06, ease: 'none' }, at + 0.6 + j * 0.03);
        void side;
      });
    });
    total += n;
    expr += `${expr ? '+' : ''}${n}`;
    film.set(calc, { expr, res: String(total) }, at + 0.66);
    film.to(calc, { s: 1.07, duration: 0.08, ease: 'power2.out' }, at + 0.66).to(calc, { s: 1.02, duration: 0.2 }, at + 0.74);
    film.rise($$('p', sums)[i], at + 0.62, { y: 18, scale: 1, d: 0.35 });
  });
  const hit = h('<span class="hit">100% match</span>', posts);
  const z = a + 4 * 0.62 + 0.35;
  gsap.set(hit, { scale: 0 });
  film.to(hit, { scale: 1, duration: 0.4, ease: 'settle' }, z);
  film.to(bot, { smile: 1, armR: 2, foreR: 0.2, duration: 0.35 }, z + 0.05).to(bot, { armR: 0, foreR: 0, duration: 0.45 }, z + 0.75);
  film.stop(z + 1.2);

  /* ---------- step: proof */
  t = film.T;
  cap.to(t + 0.2, { k: 'The finder checks first', box: 'Prove it is yours.', line: 'Get it back.' });
  film.leave([...POSTS[0].el.children, ...$$('p', sums)], t, { y: -20, stagger: 0.008 });
  film.to(hit, { scale: 0, duration: 0.25, ease: 'power2.in' }, t);
  film.leave([...POSTS[1].el.children].slice(0, 6), t, { y: -20, stagger: 0.008 });
  film.to($('.dtop', desk), { width: 0, duration: 0.3, ease: 'power2.in' }, t).set($('.dtop', desk), { autoAlpha: 0 }, t + 0.3);
  film.to(item, { width: 540, duration: 0.7, ease: 'cam' }, t + 0.1);
  // The finder's card closes onto the avatar, and the avatar is a person.
  const avb = box($('.pw .av', POSTS[1].el));
  film.to($('.dfront', desk), { x: avb.x, y: avb.y, width: avb.w, height: avb.h, borderRadius: 14, backgroundColor: '#141414', borderColor: '#141414', duration: 0.55, ease: 'cam' }, t + 0.1);
  film.to($('.pw', POSTS[1].el), { color: 'rgba(29,28,26,0)', duration: 0.2 }, t);
  const s0 = avb.w / (0.9 * K);
  film.set(am, { on: 1, s: s0, x: avb.cx, y: avb.cy + 1.56 * s0 * K, ry: 0, rx: 0, hy: 0, hx: 0, text: 'AM', shadow: 0 }, t + 0.62);
  film.set([$('.dfront', desk), $('.pw .av', POSTS[1].el)], { autoAlpha: 0 }, t + 0.66);
  film.to(am, { x: 1620, y: stand(676, 0.7), s: 0.7, ry: -0.36, rx: 0.05, hy: -0.35, duration: 0.8, ease: 'cam' }, t + 0.64);
  film.to(am, { shadow: 1, duration: 0.3 }, t + 1.2);
  film.to(calc, { x: 1330, y: 330, s: 1.1, ry: Math.PI - 0.25, rx: 0.05, duration: 1.1, ease: 'cam' }, t + 0.35);
  const form = film.root('front', `<div class="claim"><p class="t3">Request to claim</p><p class="lab" style="margin-top:34px">Identifying proof</p><div class="area"><span></span><em class="caret"></em></div><div class="cta"><span class="q1">Submit claim request</span><span class="q2">Pending</span><span class="q3">Approved</span></div></div>`, '', t);
  gsap.set($$('.q2, .q3', form), { yPercent: 120 });
  film.rise([...$('.claim', form).children], t + 0.55, { y: 40, scale: 1, stagger: 0.07 });
  const proof = typed($('.area span', form), 'My initials are scratched on the back: NC.');
  film.to(proof, { n: proof.length, duration: 1.1, ease: 'none' }, t + 1.15);
  film.to(calc, { ry: Math.PI + 0.12, duration: 1.0, ease: 'sine.inOut' }, t + 1.45);
  const c = t + 2.65;
  ptr.enter(960, 600, c - 0.55, 0.5);
  ptr.click(c);
  const cta = $('.cta', form);
  film.to($('.q1', cta), { yPercent: -120, duration: 0.28, ease: 'power2.in' }, c + 0.1);
  film.to($('.q2', cta), { yPercent: 0, duration: 0.4 }, c + 0.3);
  film.to(cta, { backgroundColor: '#f9e3b8', borderColor: '#f59e0b', color: '#6b4100', duration: 0.3 }, c + 0.12);
  ptr.leave(c + 0.2);
  // The finder looks at the back, compares and agrees.
  film.to(am, { hy: -0.62, hx: 0.12, duration: 0.35 }, c + 0.35);
  film.to(am, { hx: 0.36, duration: 0.17, ease: 'sine.inOut' }, c + 0.95).to(am, { hx: 0.06, duration: 0.17, ease: 'sine.inOut' }, c + 1.12).to(am, { hx: 0.34, duration: 0.17, ease: 'sine.inOut' }, c + 1.29).to(am, { hx: 0.05, duration: 0.2, ease: 'sine.inOut' }, c + 1.46);
  film.to($('.q2', cta), { yPercent: -120, duration: 0.28, ease: 'power2.in' }, c + 1.4);
  film.to($('.q3', cta), { yPercent: 0, duration: 0.4 }, c + 1.6);
  film.to(cta, { backgroundColor: '#14b8a6', borderColor: '#14b8a6', color: '#141414', duration: 0.3 }, c + 1.45);
  const d = c + 1.8;
  film.to(calc, { motionPath: { path: [{ x: 1330, y: 330 }, { x: 800, y: 90 }, { x: 384, y: 520 }], curviness: 1.2 }, duration: 0.95, ease: 'power2.inOut' }, d);
  film.to(calc, { s: 0.42, rx: -0.12, ry: 0.36 + Math.PI * 2, rz: 0.05, z: 1.0, duration: 0.95, ease: 'power2.inOut' }, d);
  film.to(bot, { armLx: -0.95, armRx: -0.95, foreL: -0.45, foreR: -0.45, duration: 0.45 }, d + 0.4);
  film.to(bot, { hx: 0.3, hy: 0.12, gy: 14, smile: 1, duration: 0.4 }, d + 0.7);
  film.to(bot, { air: 34, duration: 0.15, ease: 'power2.out' }, d + 0.98).to(bot, { air: 0, duration: 0.17, ease: 'power2.in' }, d + 1.13);
  film.to(calc, { y: 486, duration: 0.15, ease: 'power2.out' }, d + 0.98).to(calc, { y: 520, duration: 0.17, ease: 'power2.in' }, d + 1.13);
  film.to(am, { armL: 2.1, foreL: 0.2, duration: 0.35 }, d + 0.5).to(am, { foreLz: 0.5, duration: 0.16, ease: 'sine.inOut', repeat: 3, yoyo: true }, d + 0.8).to(am, { armL: 0, foreL: 0, duration: 0.45 }, d + 1.5);
  posts.until(t + 0.75);
  desk.until(t + 0.75);
  Object.assign(ctx, { claimRoot: form });
  film.stop(d + 1.95);
}
