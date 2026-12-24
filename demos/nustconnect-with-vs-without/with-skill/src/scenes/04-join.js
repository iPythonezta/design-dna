// The logo becomes the landing page's logo, the promise becomes its headline -> the "Get started" button unfolds into the
// sign-up form -> the form folds back into the button, which is an envelope, then the way in.
import { $, $$, h, icon, typed } from '../engine/dom.js';
import { stand } from '../engine/world.js';

const FX = 1158;
const FW = 690;

export default function join(ctx) {
  const { film, S, ptr, gsap, guides, phrases, mark, markWord } = ctx;
  const { bot } = S;
  let t = film.scene('join');

  /* ---------- step: the landing page */
  film.to(mark, { x: 72, y: 28 + 420, scale: 52 / 1920, duration: 0.95, ease: 'cam' }, t);
  film.to(markWord, { x: 140 - 642, y: 34 - 418, scale: 0.25, transformOrigin: '0 0', duration: 0.95, ease: 'cam' }, t + 0.03);

  const back = film.root('back', `
    <svg class="abs" width="1920" height="1080" fill="none" stroke-width="2">
      <path class="rule" d="M0 108H1920" stroke="rgba(20,20,20,.16)"/>
      <path class="r1" d="M326 398H1593" stroke="rgba(20,20,20,.3)"/>
      ${[0, 1, 2].map((i) => `<path class="r2" d="M1593 ${450 + i * 52}H1152" stroke="rgba(20,20,20,.16)"/>`).join('')}
    </svg>
    <div class="nav">${['Home', 'Explore services', 'About'].map((x) => `<span>${x}</span>`).join('')}<div><b>Login</b><b class="in">Register</b></div></div>
    <div class="find"><div class="tab">${icon('search', 30)}</div><div class="bar"><i class="brk"></i><span></span><em class="caret"></em>${icon('arrow', 30)}</div></div>
    <div class="list">${['RideShare', 'Marketplace', 'Review Hub', 'And much more'].map((x, i) => `<p class="${i > 2 ? 'dim' : ''}"><i></i>${x}</p>`).join('')}</div>`);
  const front = film.root('front', `
    <p class="k abs hk" style="left:76px;top:716px;color:var(--ink)">For verified NUST students</p>
    <div class="lead"><p><span>Everything connected</span><b>: rides, marketplace,</b></p><p><b>reviews, opportunities and support in one place.</b></p></div>
    <div class="go"><span class="g1">Get started ${icon('arrow', 30)}</span><span class="g2">Create account ${icon('arrow', 30)}</span><span class="g3">Go to dashboard</span><span class="g4">NC</span></div>
    <div class="scroll"><span>Scroll</span><i>${icon('arrowDown', 32)}</i></div>`);

  const [p1, p2, p3] = phrases;
  film.to(p1.el, { x: 72, y: 768, scale: 1, '--g': 1, duration: 0.9, ease: 'cam' }, t + 0.3);
  film.to(p2.el, { x: 72, y: 889, scale: 1, '--g': 1, duration: 0.95, ease: 'cam' }, t + 0.06);
  const lead = 28 / 96;
  film.to(p3.el, { x: 1214 - 20 * lead, y: 846 + 20 - 58 * lead, scale: lead, duration: 0.95, ease: 'cam' }, t);
  film.set($('i', p3.el), { autoAlpha: 0 }, t + 1.1);
  film.rise($$('.lead b', front), t + 1.1, { y: 16, scale: 1, stagger: 0.1 });
  film.rise($('.hk', front), t + 1.0, { y: 20, scale: 1 });

  film.set(bot, { on: 1, s: 1, x: 960, y: 1760, rx: 0.05, ry: -0.42, hy: -0.6, hx: 0.16, hz: 0.22, ped: 1, size: 1, open: 1, wander: 0, gx: 0, gy: 0, smile: 0 }, t);
  film.to(bot, { y: 636, duration: 1.2, ease: 'cam' }, t + 0.12);

  film.draw($('.rule', back), t + 0.35, 0.8);
  film.rise($$('.nav > *', back), t + 0.7, { y: -26, scale: 1, stagger: 0.06 });
  film.draw($('.r1', back), t + 0.95, 0.7);
  film.draw($$('.r2', back), t + 1.05, 0.55, { stagger: 0.08 });
  film.rise($$('.list p', back), t + 1.15, { y: 0, x: 40, scale: 1, stagger: 0.08 });
  film.rise($('.tab', back), t + 1.0, { y: 40, scale: 1 });
  gsap.set($('.bar', back), { clipPath: 'inset(-14px 105% -14px -14px)' });
  film.to($('.bar', back), { clipPath: 'inset(-14px -14px -14px -14px)', duration: 0.6 }, t + 1.05);
  const words = typed($('.bar span', back), 'Scientific calculator');
  film.to(words, { n: words.length, duration: 0.95, ease: 'none' }, t + 1.45);
  film.rise($('.go', front), t + 1.35, { y: 30 });
  film.rise($$('.scroll > *', front), t + 1.5, { y: 20, scale: 1 });
  film.to(bot, { wander: 0.5, duration: 0.2 }, t + 2.4);
  film.stop(t + 2.7);

  /* ---------- step: the button unfolds into the form */
  t = film.T;
  const go = $('.go', front);
  ptr.enter(1360, 1002, t, 0.7);
  ptr.click(t + 0.72);
  t += 0.86;
  film.leave($$('.nav > *', back), t, { y: -26 });
  film.leave($$('.list p', back), t, { y: 0, x: 50 });
  film.leave($$('.tab', back), t, { y: 30 });
  film.to($('.bar', back), { clipPath: 'inset(-14px 105% -14px -14px)', duration: 0.35, ease: 'power2.in' }, t);
  film.to($$('.rule, .r1, .r2', back), { drawSVG: '100% 100%', duration: 0.45, ease: 'power2.in' }, t);
  film.leave($$('.lead b, .scroll > *, .hk', front), t, { y: 0 });
  back.until(t + 0.7);
  guides.to(t + 0.1, [351, 702, 1056], { strong: [2] });

  film.to(p1.el, { y: 742, scale: 0.64, duration: 0.95, ease: 'cam' }, t);
  film.to(p2.el, { y: 819.5, scale: 0.64, duration: 0.95, ease: 'cam' }, t + 0.04);
  film.set($('i', p3.el), { autoAlpha: 1 }, t);
  film.to(p3.el, { x: 72, y: 897, scale: 0.64, '--g': 1, duration: 0.95, ease: 'cam' }, t + 0.08);
  film.to(bot, { x: 600, y: stand(816, 0.86), s: 0.86, ry: 0.42, hy: 0.62, hz: -0.2, wander: 0, duration: 1.05, ease: 'cam' }, t);

  const row = (y, inner) => `<div class="row" style="top:${y}px">${inner}</div>`;
  const half = (label, id) => `<div style="width:334px"><p class="lab">${label}</p><div class="field ${id}"><span></span></div></div>`;
  const form = film.root('front', `
    <div class="note"><p class="lab">Verified NUST community: sign-up needs a NUST email</p></div>
    ${row(92, '<p class="t2" style="font-size:56px;white-space:nowrap">Join the NUST Community</p><p class="body" style="font-size:26px;margin-top:12px;line-height:1.4">Institutional email verification is required to keep our community trusted.</p>')}
    ${row(274, '<p class="lab">Full name</p><div class="field name"><span></span><em class="caret"></em></div>')}
    ${row(400, '<p class="lab">NUST email address</p><div class="field mail"><span class="a"></span><span class="b"></span><span class="c"></span><em class="caret"></em><u></u></div><p class="err">Use your NUST email, for example name@students.nust.edu.pk</p>')}
    ${row(566, `<div class="two">${half('Department / School', 'dep')}${half('Batch', 'bat')}</div>`)}
    ${row(692, `<div class="two">${half('Password', 'pw1')}${half('Confirm password', 'pw2')}</div>`)}
    ${row(824, `<div class="terms"><i>${icon('check', 26, 3)}</i><span>I accept the Terms and Privacy Policy</span></div>`)}`, '', t);
  const rows = $$('.row', form);
  const BY = 892;
  gsap.set(go, { zIndex: 3 });
  front.style.zIndex = 2;
  film.to(go, { left: FX, top: BY, width: FW, height: 80, duration: 0.9, ease: 'cam' }, t + 0.05);
  gsap.set($$('.g2, .g3, .g4', go), { yPercent: 130 });
  film.to($('.g1', go), { yPercent: -130, duration: 0.3, ease: 'power2.in' }, t + 0.1);
  film.to($('.g2', go), { yPercent: 0, duration: 0.45 }, t + 0.42);
  // Every row starts inside the button and climbs to its place, the last one first.
  rows.slice().reverse().forEach((r, i) => {
    const y = parseFloat(r.style.top);
    gsap.set(r, { y: BY - y - 40, autoAlpha: 0 });
    film.to(r, { y: 0, duration: 0.75, ease: 'nc' }, t + 0.62 + i * 0.07);
    film.to(r, { autoAlpha: 1, duration: 0.25, ease: 'none' }, t + 0.7 + i * 0.07);
  });
  film.rise($('.note', form), t + 0.9, { y: 20, scale: 1 });

  const type = (sel, text, at, d) => { const w = typed($(sel, form), text); film.to(w, { n: w.length, duration: d, ease: 'none' }, at); return w; };
  const carets = $$('.caret', form);
  gsap.set(carets, { autoAlpha: 0 });
  gsap.set($('.err', form), { height: 0, autoAlpha: 0 });
  const a = t + 1.45;
  ptr.move(1470, 340, a - 0.55, 0.5);
  ptr.click(a - 0.1);
  film.set(carets[0], { autoAlpha: 1 }, a).set(carets[0], { autoAlpha: 0 }, a + 0.72);
  type('.name span', 'Noor Chaudhry', a + 0.05, 0.6);
  ptr.move(1500, 470, a + 0.35, 0.4);
  film.set(carets[1], { autoAlpha: 1 }, a + 0.75);
  type('.mail .a', 'noor@', a + 0.85, 0.25);
  const wrong = type('.mail .b', 'gmail.com', a + 1.1, 0.42);
  ptr.leave(a + 1.0);
  film.to(bot, { hx: 0.2, gx: 30, duration: 0.3 }, a);
  const e = a + 1.75;
  film.to($('.mail', form), { borderColor: '#ab2a1c', duration: 0.2 }, e);
  film.to($('.err', form), { height: 40, autoAlpha: 1, duration: 0.35 }, e);
  // Noor notices.
  film.to(bot, { hz: 0.16, hx: 0.05, gx: 10, size: 1.1, duration: 0.4, ease: 'settle' }, e + 0.05);
  film.stop(e + 0.7);

  /* ---------- step: the right address, and a password nobody watches */
  t = film.T;
  film.to(wrong, { n: 0, duration: 0.3, ease: 'none' }, t);
  film.to($('.err', form), { height: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, t + 0.1);
  film.to($('.mail', form), { borderColor: 'rgba(20,20,20,.45)', duration: 0.2 }, t + 0.2);
  type('.mail .c', 'students.nust.edu.pk', t + 0.35, 0.7);
  film.to(bot, { hz: -0.2, hx: 0.18, gx: 34, size: 1, duration: 0.35 }, t + 0.2);
  film.to($('.mail', form), { borderColor: '#14b8a6', boxShadow: '0 0 0 2px #14b8a6', duration: 0.25 }, t + 1.1);
  film.to($('.mail u', form), { scale: 1, duration: 0.35, ease: 'settle' }, t + 1.12);
  gsap.set($('.mail u', form), { scale: 0, yPercent: -50 });
  film.set(carets[1], { autoAlpha: 0 }, t + 1.15);
  type('.dep span', 'SEECS', t + 1.2, 0.22);
  type('.bat span', '2026', t + 1.4, 0.18);
  // The real page does this too: the robot shuts its eyes while a password is typed.
  film.to(bot, { open: 0.05, hy: 0.32, hx: 0.24, hz: -0.1, gx: 0, armL: 0.25, armR: 0.25, duration: 0.3 }, t + 1.55);
  type('.pw1 span', '••••••••••', t + 1.75, 0.5);
  type('.pw2 span', '••••••••••', t + 2.3, 0.5);
  gsap.set($('.terms svg', form), { scale: 0 });
  const tag = h(`<div class="peek"><p class="k" style="color:var(--ink)">Eyes shut while</p><p class="k" style="color:var(--ink)">a password is typed</p></div>`, form);
  film.rise($$('p', tag), t + 1.9, { y: 24, scale: 1 });
  film.stop(t + 3.1);

  /* ---------- step: form -> button -> envelope -> verified -> the way in */
  t = film.T;
  film.leave($$('p', tag), t, { y: -16 });
  film.to(bot, { open: 1, hy: 0.62, hx: 0.16, hz: -0.2, gx: 30, armL: 0, armR: 0, duration: 0.35 }, t);
  film.to($('.terms i', form), { backgroundColor: '#141414', duration: 0.15 }, t + 0.1);
  film.to($('.terms svg', form), { scale: 1, duration: 0.25, ease: 'settle' }, t + 0.1);
  ptr.enter(1500, 935, t, 0.55);
  ptr.click(t + 0.6);
  let b = t + 0.75;
  rows.forEach((r, i) => {
    const y = parseFloat(r.style.top);
    film.to(r, { y: BY - y - 20, scaleY: 0.5, duration: 0.45, ease: 'power2.in' }, b + i * 0.045);
    film.to(r, { autoAlpha: 0, duration: 0.15, ease: 'none' }, b + 0.3 + i * 0.045);
  });
  ptr.leave(b);
  film.to($('.g2', go), { yPercent: -130, duration: 0.3, ease: 'power2.in' }, b + 0.35);
  film.to(go, { left: FX, top: 300, width: 216, height: 146, duration: 0.8, ease: 'cam' }, b + 0.45);
  const env = h('<svg class="flap" width="216" height="146" viewBox="0 0 216 146" fill="none"><path d="M8 8 108 84 208 8" stroke="#f7f5f1" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>', go);
  film.draw($('path', env), b + 1.05, 0.4);
  const msg = film.root('front', `
    <div class="says" style="top:482px"><p class="t2 m1">Check your inbox</p><p class="t2 m2">Email verified</p></div>
    <p class="body abs s1" style="left:${FX}px;top:566px;width:690px">We sent a verification link to <b style="color:var(--ink)">noor@students.nust.edu.pk</b>. Open it to activate your account. The link is valid for 24 hours.</p>
    <p class="body abs s2" style="left:${FX}px;top:566px;width:690px">Your NUST email is confirmed. Welcome to the community.</p>
    <div class="vb"><i>${icon('check', 40, 3)}</i><span>Verified student</span></div>`, '', b + 1);
  gsap.set($$('.m1, .m2', msg), { yPercent: 110 });
  film.to($('.m1', msg), { yPercent: 0, duration: 0.5 }, b + 1.05);
  film.rise($('.s1', msg), b + 1.15, { y: 24, scale: 1 });
  gsap.set($('.s2', msg), { autoAlpha: 0, y: 24 });
  const vb = $('.vb', msg);
  const full = $('span', vb).offsetWidth + 136;
  gsap.set(vb, { x: FX + 64, y: 336, width: 88, scale: 0, transformOrigin: '44px 44px' });
  gsap.set($('span', vb), { autoAlpha: 0, x: -30 });
  // The link is opened: the flap turns up and the tick comes out.
  b += 2.2;
  film.to($('path', env), { attr: { d: 'M8 8 108 -62 208 8' }, duration: 0.35, ease: 'cam' }, b);
  film.to(vb, { scale: 1, y: 180, duration: 0.55, ease: 'settle' }, b + 0.15);
  film.to(vb, { x: FX, width: full, duration: 0.55, ease: 'cam' }, b + 0.6);
  film.to($('span', vb), { autoAlpha: 1, x: 0, duration: 0.4 }, b + 0.8);
  film.to($('path', env), { opacity: 0, duration: 0.15 }, b + 0.55);
  film.to(go, { top: 720, width: FW, height: 80, duration: 0.75, ease: 'cam' }, b + 0.6);
  film.to(vb, { y: 356, duration: 0.6, ease: 'cam' }, b + 0.75);
  film.to($('.g3', go), { yPercent: 0, duration: 0.45 }, b + 1.1);
  film.to($('.m1', msg), { yPercent: -110, duration: 0.3, ease: 'power2.in' }, b + 0.35);
  film.to($('.m2', msg), { yPercent: 0, duration: 0.5 }, b + 0.6);
  film.to($('.s1', msg), { autoAlpha: 0, y: -16, duration: 0.25 }, b + 0.3);
  film.to($('.s2', msg), { autoAlpha: 1, y: 0, duration: 0.45 }, b + 0.7);
  // A small jump.
  film.to(bot, { smile: 1, armL: 2.3, armR: 2.3, foreL: 0.2, foreR: 0.2, duration: 0.35, ease: 'power2.out' }, b + 0.45);
  film.to(bot, { air: 70, duration: 0.26, ease: 'power2.out' }, b + 0.5).to(bot, { air: 0, duration: 0.26, ease: 'power2.in' }, b + 0.76);
  film.to(bot, { air: 34, duration: 0.18, ease: 'power2.out' }, b + 1.02).to(bot, { air: 0, duration: 0.18, ease: 'power2.in' }, b + 1.2);
  film.to(bot, { armL: 0, armR: 0, foreL: 0, foreR: 0, duration: 0.45, ease: 'power2.inOut' }, b + 1.45);
  form.until(b + 0.2);
  Object.assign(ctx, { go, goRoot: front, vb, msg, form });
  film.stop(b + 1.95);
}
