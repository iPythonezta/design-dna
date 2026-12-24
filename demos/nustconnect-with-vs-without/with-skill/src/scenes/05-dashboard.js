// The way in (the ink button) becomes the avatar, a headline box becomes the outline around "Noor", the split line becomes the
// sidebar's edge -> the sidebar's entries fly out into an index of all fifteen services.
import { $, $$, h, icon, box, counter } from '../engine/dom.js';
import { stand } from '../engine/world.js';
import { SERVICES, GROUPS } from './shared.js';

const COL = [72, 540, 1008, 1476];

export default function dashboard(ctx) {
  const { film, S, ptr, cap, gsap, guides, phrases, mark, markWord, go, vb, msg } = ctx;
  const { bot } = S;
  let t = film.scene('dashboard');

  /* ---------- step: the page assembles around Noor */
  ptr.enter(1420, 762, t, 0.55);
  ptr.click(t + 0.6);
  t += 0.74;
  film.to($('.g3', go), { yPercent: -130, duration: 0.25, ease: 'power2.in' }, t);
  film.to(go, { left: 1596, top: 18, width: 56, height: 56, borderRadius: 16, duration: 0.85, ease: 'cam' }, t + 0.1);
  film.to($('.g4', go), { yPercent: 0, duration: 0.4 }, t + 0.75);
  film.to(vb, { x: 1580, y: 2, scale: 0.3, width: 88, duration: 0.8, ease: 'cam' }, t + 0.05);
  film.to($('span', vb), { autoAlpha: 0, duration: 0.2 }, t);
  film.to(vb, { autoAlpha: 0, duration: 0.12 }, t + 0.74);
  film.leave($$('.m2, .s2', msg), t, { y: -20 });
  msg.until(t + 1);
  ptr.leave(t + 0.1);
  guides.to(t, [354, 1921, 1922], { strong: [0] });

  film.to(mark, { x: 30, y: 24 + 420, scale: 44 / 1920, duration: 0.8, ease: 'cam' }, t);
  film.to(markWord, { x: 88 - 642, y: 29 - 418, scale: 0.21, duration: 0.8, ease: 'cam' }, t);

  const [p1, p2, p3] = phrases;
  film.to($$('.note', ctx.form), { autoAlpha: 0, duration: 0.2 }, t);
  for (const [p, at] of [[p1, t], [p3, t + 0.05]]) {
    film.to($('span', p.el), { yPercent: -110, duration: 0.28, ease: 'power2.in' }, at);
    film.to(p.el, { width: 0, '--g': 0, duration: 0.4, ease: 'power2.in' }, at + 0.12);
    film.set(p.el, { autoAlpha: 0 }, at + 0.54);
  }
  const name = h('<span>Noor</span>', $('.clip', p2.el));
  const nameW = name.offsetWidth;
  gsap.set(name, { yPercent: 115 });
  film.to(p2.span, { yPercent: -115, duration: 0.3, ease: 'power2.in' }, t);
  film.to(name, { yPercent: 0, duration: 0.45 }, t + 0.6);

  film.to(bot, { ped: 0, duration: 0.35, ease: 'power2.in' }, t);
  film.set(bot, { shadow: 0 }, t);
  film.to(bot, { x: 1560, y: 548, s: 1, ry: -0.26, hy: -0.16, hx: 0.05, hz: 0, gx: 0, duration: 1.05, ease: 'cam' }, t + 0.05);
  film.to(bot, { air: 90, duration: 0.5, ease: 'power2.out' }, t + 0.1).to(bot, { air: 0, duration: 0.5, ease: 'power2.in' }, t + 0.6);

  const sideY = (k) => 126 + (k - 88) * 1.425;
  const SIDE = [153, 186, 219, 252, 318, 351, 384, 417, 483, 516, 549, 615, 648, 681, 714].map(sideY);
  const page = film.root('back', `
    <svg class="abs" width="1920" height="1080" fill="none" stroke="rgba(20,20,20,.18)" stroke-width="2"><path class="l1" d="M0 91H1920"/></svg>
    <div class="on" style="top:${sideY(88) - 26}px"><i class="brk"></i>${icon('dashboard', 26)}<span>Dashboard</span></div>
    <div class="tsearch">${icon('search', 26)}<span>Search services, rides, items, reviews…</span></div>
    <div class="tbell">${icon('bell', 28)}</div>
    <p class="tname">Noor Chaudhry</p>
    <p class="hello">Welcome back,</p>
    <p class="body abs hello2" style="left:402px;top:404px;font-size:27px">Everything happening around your campus, in one place.</p>`, '', t);
  const low = film.root('front', `
    <div class="low"><div class="stats">${[['Active rides', 0], ['Marketplace listings', 0], ['Saved reviews', 5], ['Upcoming events', 0]].map(([l, v]) => `<div><p class="lab" style="font-size:18px">${l}</p><p class="num">${v}</p>${v ? '<span class="badge new" style="font-size:17px;height:32px">Sample data</span>' : ''}</div>`).join('')}</div>
    <p class="qa">Quick access</p>
    <div class="quick">${[['car', 'RideShare', 'Find or offer a seat'], ['bag', 'Marketplace', 'Buy and sell on campus'], ['star', 'Review Hub', 'Teachers, cafes, hostels'], ['pin', 'Campus Map', 'Find any building'], ['briefcase', 'Opportunities', 'Internships and referrals'], ['lifebuoy', 'Student Support', 'Report a problem']].map(([ic, n, d]) => `<div>${icon(ic, 32)}<p>${n}<small>${d}</small></p>${icon('arrow', 26)}</div>`).join('')}</div></div>`, '', t);

  // "One community." rolls out of its box, "Noor" rolls in.
  film.to(p2.el, { x: 402 + $('.hello', page).offsetWidth + 16, y: 302, scale: 0.63, width: nameW + 46, duration: 0.9, ease: 'cam' }, t + 0.1);
  film.draw($('.l1', page), t + 0.35, 0.7);
  gsap.set($('.tsearch', page), { clipPath: 'inset(0 100% 0 0)' });
  film.to($('.tsearch', page), { clipPath: 'inset(0 0% 0 0)', duration: 0.6 }, t + 0.55);
  film.rise($$('.tbell, .tname', page), t + 0.7, { y: -20, scale: 1 });
  film.rise($('.hello', page), t + 0.55, { y: 40, scale: 1 });
  film.rise($('.hello2', page), t + 0.75, { y: 24, scale: 1 });
  gsap.set($('.low', low), { y: 640 });
  film.to($('.low', low), { y: 0, duration: 0.85, ease: 'cam' }, t + 0.35);
  film.rise($$('.stats > div', low), t + 0.85, { y: 50, scale: 1, stagger: 0.06 });
  film.rise($$('.qa, .quick > div', low), t + 1.0, { y: 60, scale: 1, stagger: 0.05 });
  const five = counter($$('.num', low)[2], 0);
  film.to(five, { v: 5, duration: 0.7, ease: 'power1.out' }, t + 1.0);

  // The sidebar entries. They are built at their later place in the index and start inside the sidebar.
  const svc = film.root('front', '', 'svcs', t);
  const heads = GROUPS.map((g, i) => {
    const el = h(`<p class="gh">${g}</p>`, svc);
    const first = SERVICES.findIndex((s) => s.g === i);
    gsap.set(el, { x: 30, y: SIDE[first] - 53, scale: 0.72 });
    return el;
  });
  const cells = SERVICES.map((s, i) => {
    const el = h(`<div class="svc"><i class="sq"></i>${icon(s.icon, 34)}<p class="nm">${s.name}</p><p class="ds">${s.text}</p></div>`, svc);
    gsap.set(el, { x: 24, y: SIDE[i] - 46, scale: 0.66 });
    gsap.set($$('.sq, .ds', el), { autoAlpha: 0 });
    gsap.set($('.nm', el), { y: 16 });
    return el;
  });
  const side = [...heads, ...cells].sort((a, b) => gsap.getProperty(a, 'y') - gsap.getProperty(b, 'y'));
  gsap.set(side, { opacity: 0 });
  side.forEach((el, i) => {
    const y = gsap.getProperty(el, 'y');
    gsap.set(el, { y: y - 46 });
    film.to(el, { y, opacity: 1, duration: 0.45 }, t + 0.45 + i * 0.028);
  });
  film.rise($('.on', page), t + 0.4, { y: -40, scale: 1 });
  film.to(bot, { hz: 0.1, gx: -30, duration: 0.4 }, t + 1.5).to(bot, { hz: 0, gx: 0, wander: 0.6, duration: 0.5 }, t + 2.3);
  film.stop(t + 2.6);

  /* ---------- step: fifteen services */
  t = film.T;
  film.leave($$('.on, .tsearch, .tbell, .tname, .hello, .hello2', page), t, { y: -20 });
  film.to($('.l1', page), { drawSVG: '100% 100%', duration: 0.5, ease: 'power2.in' }, t);
  film.to($('.low', low), { y: 640, duration: 0.7, ease: 'cam' }, t);
  low.until(t + 0.8);
  film.to(name, { yPercent: -115, duration: 0.25, ease: 'power2.in' }, t);
  // The outline around the name grows into the headline's outline.
  cap.to(t + 0.35, { k: 'One dashboard', box: 'Fifteen services,', line: 'one student account.', at: 'bl', y: 712 });
  film.to(p2.el, { x: 72, y: 768, scale: 1, duration: 0.55, ease: 'cam' }, t);
  film.to(p2.el, { autoAlpha: 0, duration: 0.15, ease: 'none' }, t + 0.45);
  film.to([mark, markWord], { y: '-=90', autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, t);
  film.to(go, { scale: 0.2, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, t);
  guides.to(t + 0.05, [516, 984, 1452]);

  cells.forEach((el, i) => {
    const s = SERVICES[i];
    const n = SERVICES.slice(0, i).filter((x) => x.g === s.g).length;
    const at = t + 0.12 + i * 0.03;
    s.x = COL[s.g];
    s.y = 148 + n * 118;
    film.to(el, { motionPath: { path: [{ x: s.x + 40, y: s.y + 80 }, { x: s.x, y: s.y }], curviness: 1 }, scale: 1, duration: 0.85, ease: 'cam' }, at);
    film.to($$('.sq, .ds', el), { autoAlpha: 1, duration: 0.3 }, at + 0.55);
    film.to($('.nm', el), { y: 0, duration: 0.35 }, at + 0.5);
  });
  heads.forEach((el, i) => film.to(el, { x: COL[i], y: 78, scale: 1, duration: 0.8, ease: 'cam' }, t + 0.1 + i * 0.05));
  film.to(bot, { x: 1236, y: stand(1012, 0.72), s: 0.72, ry: -0.06, hy: -0.35, hx: -0.16, smile: 0, wander: 0, duration: 1.0, ease: 'cam' }, t + 0.1);
  film.to(bot, { shadow: 1, duration: 0.3 }, t + 0.9);
  [[-0.8, -0.16], [-0.4, -0.24], [0.05, -0.28], [0.5, -0.22]].forEach(([hy, hx], i) => film.to(bot, { hy, hx, gx: hy * 30, duration: 0.3, ease: 'power2.inOut' }, t + 1.1 + i * 0.32));
  film.to(bot, { hy: -0.22, hx: -0.12, gx: -12, wander: 0.5, duration: 0.4 }, t + 2.5);
  page.until(t + 0.6);
  Object.assign(ctx, { svc, cells, heads });
  film.stop(t + 2.8);
}
