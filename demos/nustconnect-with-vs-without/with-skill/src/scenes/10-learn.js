// Thursday on one card that keeps changing: a claim becomes a review -> its five stars become the people of three posts ->
// the posts turn over into three opportunities with their deadlines.
import { $, $$, h, icon, counter } from '../engine/dom.js';
import { stand } from '../engine/world.js';
import { SERVICES } from './shared.js';

const STAR = 'M12 1.8 15.1 8.2 22.1 9.2 17 14.1 18.2 21.1 12 17.8 5.8 21.1 7 14.1 1.9 9.2 8.9 8.2Z';
const POSTS = [
  { badge: 'Offer', cls: 'ink', title: 'Python tutoring for CS-101', who: 'Sara Khan', tags: ['python', 'tutoring'] },
  { badge: 'Request', cls: 'new', title: 'Looking for a Calculus II study partner', who: 'Hamza Malik', tags: ['calculus', 'maths'] },
  { badge: 'Team', cls: 'ok', title: 'FYP team needs a React developer', who: 'Ali Raza', tags: ['react', 'node'] },
];
const JOBS = [
  { badge: 'Referral', cls: 'new', days: 5, title: 'Alumni Referral: Associate Data Analyst', org: 'Jazz (VEON)', place: 'Islamabad' },
  { badge: 'Referral', cls: 'new', days: 9, title: 'Mechanical Design Trainee Referral', org: 'Fatima Group', place: 'Lahore' },
  { badge: 'Internship', cls: 'ink', days: 12, title: 'Software Engineering Summer Intern', org: 'Systems Limited', place: 'Islamabad, hybrid' },
];
export const CARD = { w: 389, h: 612, gap: 20.5, x: 640, y: 72 };
const cardX = (i) => CARD.x + i * (CARD.w + CARD.gap);

export default function learn(ctx) {
  const { film, S, cap, head, gsap, item, claimRoot } = ctx;
  const { bot, calc, am } = S;
  let t = film.scene('learn');

  /* ---------- step: reviews without names */
  head.to(t + 0.05, SERVICES[8]);
  cap.to(t + 0.1, { k: 'Thursday: is this teacher good?', box: 'Honest reviews,', line: 'no names shown.' });
  film.leave([...$('.claim', claimRoot).children], t, { y: -20 });
  claimRoot.until(t + 0.5);
  film.to(am, { ry: 0.9, hy: 0.2, gait: 0.7, duration: 0.25 }, t + 0.05).to(am, { x: 2140, stride: 9, duration: 0.7, ease: 'power1.in' }, t + 0.15);
  film.set(am, { on: 0, gait: 0, stride: 0 }, t + 0.9);
  // The calculator goes back into the pocket.
  film.to(calc, { s: 0.02, x: 330, y: 500, duration: 0.4, ease: 'power2.in' }, t + 0.05).set(calc, { on: 0 }, t + 0.46);
  film.to(bot, { armLx: 0, armRx: 0, foreL: 0, foreR: 0, hx: 0, hy: 0.45, gy: 0, smile: 0, duration: 0.45 }, t + 0.3);
  film.to(item, { width: 1208, height: 612, duration: 0.8, ease: 'cam' }, t + 0.1);
  const rev = film.root('front', `<div class="rev"><div class="who"><i class="anon"><b>NC</b><em>${icon('userRound', 52, 1.6)}</em></i><p class="t3"><span class="real">Noor Chaudhry</span><span class="bar"></span><span class="fake">Anonymous Student</span></p>
      <svg class="stars" width="330" height="66" viewBox="0 0 330 66">${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${i * 66 + 3} 3) scale(2.45)"><path d="${STAR}" fill="#f59e0b"/></g>`).join('')}</svg></div>
      <p class="rt">Clear and well organised lectures</p>
      <p class="rx">Explains every algorithm with a worked example before the code. Assignments are tough but fair, and office hours actually help.</p>
      <p class="rf"><b>Dr. Sample (CS)</b><span>4.5 from 2 reviews</span><span class="sample">Sample data</span></p></div>`, '', t);
  const q = (s) => $(s, rev);
  film.rise([q('.anon'), q('.real')], t + 0.6, { y: 40, scale: 1 });
  film.rise(q('.rt'), t + 0.75, { y: 40, scale: 1 });
  // The text arrives line by line.
  film.rise(q('.rx'), t + 0.85, { y: 40, scale: 1 });
  film.rise(q('.rf'), t + 0.95, { y: 40, scale: 1 });
  const stars = $$('.stars path', rev);
  gsap.set(stars, { scale: 0, rotation: -72, transformOrigin: '50% 50%' });
  film.to(stars, { scale: 1, rotation: 0, duration: 0.45, stagger: 0.12, ease: 'settle' }, t + 1.15);
  // The name is covered before anybody can read it.
  const n = t + 1.75;
  gsap.set(q('.bar'), { scaleX: 0, transformOrigin: '0 50%' });
  gsap.set(q('.fake'), { autoAlpha: 0 });
  film.to(q('.bar'), { scaleX: 1, duration: 0.35, ease: 'power2.inOut' }, n);
  film.set(q('.real'), { autoAlpha: 0 }, n + 0.36).set(q('.fake'), { autoAlpha: 1 }, n + 0.36);
  film.set(q('.bar'), { transformOrigin: '100% 50%' }, n + 0.5);
  film.to(q('.bar'), { scaleX: 0, duration: 0.35, ease: 'power2.inOut' }, n + 0.5);
  gsap.set(q('.anon em'), { yPercent: 115 });
  film.to(q('.anon b'), { yPercent: -115, duration: 0.3, ease: 'power2.in' }, n + 0.2);
  film.to(q('.anon em'), { yPercent: 0, duration: 0.4 }, n + 0.42);
  film.to(q('.anon'), { backgroundColor: '#e3dfd6', color: '#141414', duration: 0.3 }, n + 0.3);
  film.to(bot, { hx: -0.02, hz: 0.1, smile: 1, duration: 0.35 }, n + 0.6);
  film.stop(n + 1.4);

  /* ---------- step: skills and teams */
  t = film.T;
  head.to(t + 0.05, SERVICES[5]);
  cap.to(t + 0.1, { k: 'Thursday evening', box: 'Swap skills,', line: 'find a team.' });
  film.leave([q('.who > i'), q('.who > p'), q('.rt'), q('.rx'), q('.rf')], t, { y: -24 });
  film.to(bot, { hz: 0, smile: 0, duration: 0.3 }, t);
  const cards = film.root('back', '', '', t);
  const root = film.root('front', '', '', t);
  // One card divides into three.
  film.to(item, { width: CARD.w, duration: 0.75, ease: 'cam' }, t + 0.1);
  const more = [1, 2].map((i) => { const el = h('<div class="tri"></div>', cards); gsap.set(el, { x: CARD.x + 100, y: CARD.y, width: CARD.w, height: CARD.h }); film.to(el, { x: cardX(i), duration: 0.75, ease: 'cam' }, t + 0.1); return el; });
  const face = (i, inner) => h(`<div class="face" style="left:${cardX(i)}px">${inner}</div>`, root);
  const posts = POSTS.map((p, i) => face(i, `<p><span class="badge ${p.cls}">${p.badge}</span></p><p class="ft">${p.title}</p><p class="fw">${p.who}</p><p class="fg">${p.tags.map((x) => `<span class="badge line">${x}</span>`).join('')}</p>`));
  posts.forEach((el, i) => film.rise([...el.children], t + 0.7 + i * 0.1, { y: 40, scale: 1, stagger: 0.05 }));
  // The five stars turn into dots: people.
  const net = film.root('front', '<svg class="abs" width="1920" height="1080" fill="none"><g class="ln" stroke="#141414" stroke-width="4"></g><g class="nd"></g></svg>', '', t);
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, at, parent) => { const el = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => el.setAttribute(k, v)); $(parent, net).append(el); return el; };
  const C = [0, 1, 2].map((i) => ({ x: cardX(i) + CARD.w / 2, y: 196 }));
  const nodes = [
    { x: C[0].x - 90, y: 196, c: '#14b8a6', r: 22 }, { x: C[1].x + 70, y: 196, c: '#f59e0b', r: 22 },
    { x: C[2].x - 84, y: 256, c: '#14b8a6', r: 22 }, { x: C[2].x - 84, y: 136, c: '#14b8a6', r: 22 }, { x: C[2].x + 84, y: 136, c: '#14b8a6', r: 22 },
  ];
  const starBox = (i) => ({ x: CARD.x + 838 + i * 66 + 33, y: 112 + 19 + 33 });
  nodes.forEach((d, i) => {
    const from = starBox(i);
    d.el = mk('circle', { cx: from.x, cy: from.y, r: 26, fill: '#f59e0b', stroke: '#141414', 'stroke-width': 4 }, '.nd');
    gsap.set(d.el, { autoAlpha: 0 });
    const at = t + 0.05 + i * 0.05;
    film.to(stars[i], { scale: 0.4, rotation: 72, duration: 0.2, ease: 'power2.in' }, at).set(stars[i], { autoAlpha: 0 }, at + 0.2);
    film.set(d.el, { autoAlpha: 1 }, at + 0.16);
    film.to(d.el, { attr: { cx: d.x, cy: d.y, r: d.r }, fill: d.c, duration: 0.75, ease: 'cam' }, at + 0.18);
  });
  rev.until(t + 0.6);
  const line = (x1, y1, x2, y2, at, o = {}) => { const p = mk('path', { d: `M${x1} ${y1}L${x2} ${y2}`, ...o }, '.ln'); film.draw(p, at, 0.35); return p; };
  const pop = (x, y, r, fill, at, o = {}) => { const el = mk('circle', { cx: x, cy: y, r, fill, stroke: '#141414', 'stroke-width': 4, ...o }, '.nd'); gsap.set(el, { scale: 0, transformOrigin: '50% 50%' }); film.to(el, { scale: 1, duration: 0.35, ease: 'settle' }, at); return el; };
  const b = t + 1.15;
  // Offer: one person teaches several.
  [-62, 0, 62].forEach((dy, i) => { line(C[0].x - 68, 196, C[0].x + 74, 196 + dy, b + i * 0.08); pop(C[0].x + 90, 196 + dy, 15, '#f7f5f1', b + 0.25 + i * 0.08); });
  // Request: somebody comes along.
  const mate = mk('circle', { cx: C[1].x - 150, cy: 196, r: 22, fill: '#14b8a6', stroke: '#141414', 'stroke-width': 4 }, '.nd');
  gsap.set(mate, { autoAlpha: 0 });
  film.to(mate, { autoAlpha: 1, duration: 0.15 }, b + 0.3).to(mate, { attr: { cx: C[1].x - 70 }, duration: 0.5, ease: 'cam' }, b + 0.35);
  line(C[1].x - 48, 196, C[1].x + 48, 196, b + 0.8);
  // Team: three have started, one place is empty, and Noor takes it.
  const [q1, q2, q3] = [[C[2].x - 84, 256], [C[2].x - 84, 136], [C[2].x + 84, 136]];
  line(...q1, ...q2, b + 0.1); line(...q2, ...q3, b + 0.2); line(...q1, ...q3, b + 0.3);
  const empty = pop(C[2].x + 84, 256, 22, '#f7f5f1', b + 0.35, { 'stroke-dasharray': '7 6' });
  const me = mk('circle', { cx: 330, cy: 476, r: 14, fill: '#14b8a6', stroke: '#141414', 'stroke-width': 4 }, '.nd');
  gsap.set(me, { autoAlpha: 0 });
  const j = b + 0.95;
  film.set(me, { autoAlpha: 1 }, j).to(me, { motionPath: { path: [{ attr: 0, x: 0, y: 0 }, { x: 700, y: -420 }, { x: C[2].x + 84 - 330, y: 256 - 476 }], curviness: 1.2 }, duration: 0.8, ease: 'power2.inOut' }, j);
  film.to(me, { attr: { r: 22 }, duration: 0.3 }, j + 0.5);
  film.set(empty, { autoAlpha: 0 }, j + 0.8);
  line(...q1, C[2].x + 84, 256, j + 0.8); line(...q3, C[2].x + 84, 256, j + 0.86); line(...q2, C[2].x + 84, 256, j + 0.92);
  film.to(bot, { hy: 0.6, hx: -0.1, smile: 1, duration: 0.4 }, j + 0.2);
  film.stop(j + 1.8);

  /* ---------- step: opportunities */
  t = film.T;
  head.to(t + 0.05, SERVICES[9]);
  cap.to(t + 0.1, { k: 'Thinking ahead', box: 'Internships, jobs,', line: 'alumni referrals.' });
  posts.forEach((el) => film.leave([...el.children], t, { y: -20, stagger: 0.01 }));
  film.to(bot, { smile: 0, hx: 0, hy: 0.45, duration: 0.35 }, t);
  // All dots of a card run together into one ring that counts the days left.
  film.to($$('.ln path', net), { drawSVG: '50% 50%', duration: 0.25, ease: 'power2.in' }, t);
  $$('.nd circle', net).forEach((el) => {
    const cx = +gsap.getProperty(el, 'attr.cx') || +el.getAttribute('cx');
    void cx;
    film.to(el, { scale: 0, transformOrigin: '50% 50%', duration: 0.3, ease: 'power2.in' }, t + 0.05);
  });
  const jobs = JOBS.map((p, i) => {
    const el = face(i, `<p><span class="badge ${p.cls}">${p.badge}</span></p><p class="ft">${p.title}</p><p class="fw">${icon('building', 28)}${p.org}</p><p class="fw">${icon('pin', 28)}${p.place}</p>`);
    film.rise([...el.children], t + 0.5 + i * 0.1, { y: 40, scale: 1, stagger: 0.05 });
    return el;
  });
  const rings = JOBS.map((p, i) => {
    const el = h(`<div class="ringd" style="left:${C[i].x - 84}px;top:${112}px"><svg width="168" height="168" viewBox="0 0 168 168" fill="none"><circle cx="84" cy="84" r="72" stroke="#e3dfd6" stroke-width="14"/><circle class="rg" cx="84" cy="84" r="72" stroke="url(#rgd)" stroke-width="14" stroke-linecap="round" transform="rotate(-90 84 84)"/></svg><p><b></b><small>days left</small></p></div>`, root);
    const num = counter($('b', el), 30);
    gsap.set(el, { scale: 0 });
    gsap.set($('.rg', el), { drawSVG: '0% 100%' });
    film.to(el, { scale: 1, duration: 0.45, ease: 'settle' }, t + 0.3 + i * 0.08);
    film.to(num, { v: p.days, duration: 1.0, ease: 'power2.inOut' }, t + 0.7 + i * 0.1);
    film.to($('.rg', el), { drawSVG: `0% ${(p.days / 30) * 100}%`, duration: 1.0, ease: 'power2.inOut' }, t + 0.7 + i * 0.1);
    return el;
  });
  h('<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="rgd" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#14b8a6"/><stop offset=".55" stop-color="#5fe3d3"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs></svg>', root);
  // An alumna or alumnus drops in, cap and all.
  film.set(am, { on: 1, x: 1690, y: stand(1010, 0.43), s: 0.43, ry: -0.3, hy: -0.2, hx: -0.12, text: 'AM', shadow: 0, air: 1100, grad: 1 }, t + 0.7);
  film.to(am, { air: 0, duration: 0.55, ease: 'power2.in' }, t + 0.75);
  film.to(am, { y: stand(1010, 0.43) + 10, duration: 0.08, ease: 'power2.out' }, t + 1.3).to(am, { y: stand(1010, 0.43), shadow: 1, duration: 0.25, ease: 'settle' }, t + 1.38);
  film.to(am, { armR: 2.2, foreR: 0.2, duration: 0.35 }, t + 1.45).to(am, { foreRz: 0.5, duration: 0.16, ease: 'sine.inOut', repeat: 3, yoyo: true }, t + 1.7).to(am, { armR: 0, foreR: 0, duration: 0.4 }, t + 2.4);
  const who = h('<div class="alum"><p class="t4">Ayesha Malik</p><p class="body" style="font-size:25px">Alumni, posts referrals</p></div>', root);
  film.rise([...who.children], t + 1.4, { x: 30, y: 0, scale: 1 });
  Object.assign(ctx, { jobCards: [item, ...more], jobs, rings, learnRoot: root, cardsRoot: cards, alum: who, net });
  film.stop(t + 2.9);
}
