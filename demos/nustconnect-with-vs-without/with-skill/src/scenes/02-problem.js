// The three title boxes become the first three questions of a new student -> the questions drop into group chats and sink
// -> the chat windows line up as five problems.
import { h, $, $$, box, icon, driven, counter } from '../engine/dom.js';
import { stand } from '../engine/world.js';

const QUESTIONS = [
  { icon: 'car', text: 'A ride to campus by 8', x: 470, y: 112, look: [-0.75, -0.12] },
  { icon: 'pin', text: 'Where is SEECS?', x: 552, y: 262, look: [-0.7, 0.0] },
  { icon: 'calculator', text: 'A used calculator', x: 440, y: 412, look: [-0.72, 0.16] },
  { icon: 'star', text: 'Is this teacher good?', x: 1392, y: 190, look: [0.6, -0.05] },
  { icon: 'mountain', text: 'Murree on Saturday?', x: 1408, y: 344, look: [0.62, 0.1] },
];

// Where each question gets lost. The first five windows later become the five problems.
const CHATS = [
  { name: 'H-12 Rides', q: 0, x: 60, y: 56, r: -3, c: '#14b8a6', m: ['Full now, sorry', 'Which gate?', 'Fuel share 300?', 'Good morning all', 'Anyone from G-11?', 'Admin please pin this'] },
  { name: 'Freshies 2026', q: 1, x: 424, y: 128, r: 2, c: '#f59e0b', m: ['Happy birthday Ali!', 'Notes for MATH-101?', 'Forwarded many times', 'Same question here', 'Scroll up', 'No idea, new here too'] },
  { name: 'SEECS Buy & Sell', q: 2, x: 780, y: 36, r: -1.5, c: '#5d5952', m: ['Selling: kettle', 'Price?', 'DM me', 'Is this group active?', 'Sold already', 'Selling: cycle'] },
  { name: 'Teacher reviews', q: 3, x: 1520, y: 44, r: 2.5, c: '#0c6a62', m: ['Which course?', 'He is fine I guess', 'Deleted message', 'Ask a senior', 'Wrong group', 'Who is this?'] },
  { name: 'Murree plan', q: 4, x: 1496, y: 352, r: -2, c: '#f59e0b', m: ['+1', 'Who is driving?', '+1', 'How much each?', 'Maybe', 'Next week then?'] },
  { name: 'Lost & Found (old)', x: 96, y: 372, r: 2, c: '#a29d92', back: 1, m: ['Lost: blue bottle', 'Lost: ID card', 'Found: one glove', 'Lost: keys', 'Any update?', 'Lost: umbrella'] },
  { name: 'Hostel H-10', x: 470, y: 420, r: -2.5, c: '#2e2d2a', m: ['Wi-Fi down again', 'Who took my chair', 'Mess menu?', 'Wi-Fi is back', 'Quiet please', 'Water is off'] },
  { name: 'Internships', x: 846, y: 340, r: 3, c: '#14b8a6', back: 1, m: ['Link expired', 'Is this real?', 'Deadline was Monday', 'CV format?', 'Any for freshmen?', 'Forwarded'] },
  { name: 'FYP parts', x: 1540, y: 660, r: 1.5, c: '#5d5952', m: ['ESP32 available', 'Need breadboard', 'Price please', 'Gone', 'Need by today', 'Anyone in lab 2?'] },
  { name: 'Society events', x: 1010, y: 610, r: -2, c: '#f59e0b', back: 1, m: ['Register now!!', 'Poster attached', 'Venue changed', 'Time changed', 'Cancelled', 'New date soon'] },
];

const PROBLEMS = [
  ['Scattered', 'Rides, items and answers hide in different groups and sites.'],
  ['Unverified', 'Anyone can join a group. Nobody checks who they are.'],
  ['Slow, costly', 'Searching takes time. Travelling alone takes money.'],
  ['Unheard', 'No safe place to ask, no way to follow a complaint.'],
  ['Lost in week one', 'New students get no map, no FAQ and no reviews.'],
];

// One small drawing per problem. Each holds one teal dot: the thing nobody can find.
const DRAWINGS = [
  '<path d="M10 18h54v40H10zM92 4h50v36H92zM176 30h58v42h-58zM52 78h50v36H52zM138 84h44v30h-44zM252 6h40v32h-40z"/><circle class="f" cx="205" cy="51" r="9"/>',
  '<rect x="14" y="16" width="88" height="88" rx="25"/><path d="M46 48c0-9 6-14 13-14s13 5 13 12c0 10-13 10-13 20M59 80v1"/><path class="g" d="M132 34h150M132 60h112M132 86h70"/><circle class="f" cx="102" cy="104" r="11"/>',
  '<circle cx="60" cy="60" r="46"/><path d="M60 32v28l20 14"/><path class="g" d="M136 100h140M136 100V74h44v26M184 100V48h44v52M232 100V20h44v80"/><circle class="f" cx="60" cy="60" r="8"/>',
  '<path d="M12 14h132v62H64L38 100V76H12z"/><path d="M40 45h.5M78 45h.5M116 45h.5" stroke-width="10"/><path class="g" d="M176 28c12 10 12 26 0 36M200 18c20 16 20 40 0 56M226 10c26 20 26 52 0 72"/><circle class="f" cx="284" cy="46" r="9"/>',
  '<path class="g" d="M10 104c50 0 46-42 92-42s34 40 82 40 44-46 62-58"/><path d="M264 6c-14 0-25 11-25 24 0 18 25 38 25 38s25-20 25-38c0-13-11-24-25-24z"/><circle class="f" cx="264" cy="30" r="9"/>',
];

export default function problem(ctx) {
  const { film, S, cap, gsap, tags, titleRoot } = ctx;
  const { bot } = S;
  let t = film.scene('problem');

  /* ---------- step: Noor and five questions */
  film.to($$('.word .l > i', titleRoot), { yPercent: -112, duration: 0.35, stagger: 0.012, ease: 'power2.in' }, t);
  film.leave($$('.mask p, .team p', titleRoot), t, { y: 0 });
  const G = 936;
  film.set(bot, { wander: 0, shadow: 0 }, t);
  film.to(bot, { s: 1, x: 1184, y: stand(G, 1), ry: 0, rx: 0.05, hy: -0.1, hx: 0.1, duration: 1.25, ease: 'cam' }, t);
  film.to(bot, { shadow: 1, duration: 0.5 }, t + 0.9);

  const lines = film.root('back', '<svg class="abs" width="1920" height="1080" fill="none" stroke="rgba(20,20,20,.3)" stroke-width="2"></svg>', '', t);
  const extra = [3, 4].map(() => { const el = h('<div class="qbox" style="--g:0"><div class="clip"></div></div>', titleRoot); return { el }; });
  const all = [...tags, ...extra];
  QUESTIONS.forEach((q, i) => {
    const { el, was } = all[i];
    const now = h(`<span class="now">${icon(q.icon, 36)}<span>${q.text}</span></span>`, $('.clip', el));
    const w = now.offsetWidth + 50;
    gsap.set(now, { yPercent: 115 });
    q.el = el;
    q.w = w;
    const at = t + 0.25 + i * 0.32;
    if (was) {
      film.to(was, { yPercent: -110, duration: 0.3, ease: 'power2.in' }, at);
      film.to(el, { x: q.x, y: q.y, width: w, height: 84, duration: 0.85, ease: 'cam' }, at);
      film.to(el, { '--g': 0, duration: 0.5 }, at + 0.2);
    } else {
      gsap.set(el, { x: 1160 + (q.x > 1160 ? 60 : -60), y: 380, width: w, height: 84, scale: 0.2, autoAlpha: 0, transformOrigin: '0 50%' });
      film.to(el, { autoAlpha: 1, duration: 0.15, ease: 'none' }, at);
      film.to(el, { x: q.x, y: q.y, scale: 1, duration: 0.7, ease: 'settle' }, at);
    }
    film.to(now, { yPercent: 0, duration: 0.45 }, at + 0.35);
    const left = q.x < 1160;
    const line = h(`<svg><path d="M${left ? q.x + w : q.x} ${q.y + 42} H${left ? 990 : 1334}"/></svg>`).firstElementChild;
    $('svg', lines).append(line);
    film.draw(line, at + 0.6, 0.35, { ease: 'power2.out' });
    film.to(bot, { hy: q.look[0], hx: q.look[1], gx: q.look[0] * 34, gy: q.look[1] * 60, duration: 0.3, ease: 'power2.out' }, at + 0.35);
  });
  film.to(bot, { hy: -0.1, hx: 0.04, gx: 0, gy: 0, hz: 0.12, duration: 0.45 }, t + 2.55);
  cap.to(t + 1.15, { k: 'Meet Noor, first semester, SEECS', box: 'First week at NUST.', line: 'Five questions.', at: 'bl' });
  film.stop(t + 3.1);

  /* ---------- step: ten group chats, and the questions sink */
  t = film.T;
  const front = film.root('front', '', '', t);
  const back = film.root('back', '', '', t);
  film.to($$('path', lines), { drawSVG: '0% 0%', duration: 0.25, ease: 'power2.in' }, t);
  lines.until(t + 0.4);
  CHATS.forEach((c, i) => {
    const mine = c.q !== undefined ? QUESTIONS[c.q] : null;
    const msgs = c.m.slice();
    if (mine) msgs.splice(2, 0, mine.text);
    c.el = h(`<div class="chat" style="--c:${c.c}"><div class="hd"><i></i><span>${c.name}</span><u>3</u></div><div class="msgs">${[...msgs, ...c.m.slice(1, 5)].map((m) => `<div class="m ${mine && m === mine.text ? 'me' : ''}">${m}</div>`).join('')}</div></div>`, c.back ? back : front);
    gsap.set(c.el, { x: c.x, y: c.y });
    const at = t + 0.1 + i * 0.13;
    const list = $('.msgs', c.el);
    const scroll = (n) => -50 * n;
    if (mine) {
      // The question itself becomes the message bubble.
      const me = box($('.m.me', c.el));
      const k = me.h / 84;
      film.to(mine.el, { x: me.x, y: me.y, scale: k, transformOrigin: '0 0', rotation: c.r, duration: 0.65, ease: 'cam' }, at);
      film.set(mine.el, { autoAlpha: 0 }, at + 0.62);
      gsap.set($('.m.me', c.el), { autoAlpha: 0 });
      film.set($('.m.me', c.el), { autoAlpha: 1 }, at + 0.62);
      gsap.set(c.el, { rotation: c.r, scale: 0.12, autoAlpha: 0, transformOrigin: `${me.cx - c.x}px ${me.cy - c.y}px` });
      film.to(c.el, { autoAlpha: 1, duration: 0.12, ease: 'none' }, at + 0.3);
      film.to(c.el, { scale: 1, duration: 0.6, ease: 'settle' }, at + 0.3);
    } else {
      gsap.set(c.el, { rotation: c.r, scale: 0.1, autoAlpha: 0, x: 1160 - 170, y: 300 });
      film.to(c.el, { autoAlpha: 1, duration: 0.12, ease: 'none' }, at + 0.35);
      film.to(c.el, { x: c.x, y: c.y, scale: 1, duration: 0.7, ease: 'nc' }, at + 0.35);
    }
    // New messages keep pushing the list up until the question is gone.
    const steps = [0.55, 0.95, 1.2, 1.5, 1.75];
    steps.forEach((d, n) => film.to(list, { y: scroll(n + 1), duration: 0.2, ease: 'power2.out' }, at + 1.1 + d + (i % 3) * 0.07));
    const unread = counter($('.hd u', c.el), 3, (v) => (v > 99 ? '99+' : String(Math.round(v))));
    film.to(unread, { v: 60 + i * 9, duration: 2.0, ease: 'power1.in' }, at + 1.1);
  });
  // Noor looks from window to window, then gives up.
  [[-0.7, -0.1], [0.6, -0.15], [-0.45, 0.15], [0.65, 0.12], [-0.75, 0.05], [0.4, 0.2]].forEach(([hy, hx], i) =>
    film.to(bot, { hy, hx, hz: i % 2 ? -0.06 : 0.06, gx: hy * 40, gy: hx * 60, size: 1.12, duration: 0.22, ease: 'power2.out' }, t + 0.55 + i * 0.36));
  film.to(bot, { hy: 0, hx: 0.34, hz: 0, gx: 0, gy: 10, sad: 1, size: 1, duration: 0.6, ease: 'power2.inOut' }, t + 2.8);
  film.to(bot, { armL: -0.08, armR: -0.08, foreL: 0.25, foreR: 0.25, duration: 0.6 }, t + 2.8);
  cap.to(t + 1.5, { k: 'Ten group chats later', box: 'Everyone posts.', line: 'Nobody finds it.' });
  titleRoot.until(t + 1.6);
  film.stop(t + 3.7);

  /* ---------- step: the windows line up as five problems */
  t = film.T;
  const W = 355.2;
  const top = 262;
  cap.to(t, { k: 'The problem', box: 'Campus life is scattered.', line: '', at: 'bl', y: 836 });
  film.to(bot, { x: 960, y: 414, s: 1, sad: 0, hx: 0.12, hy: 0, gy: 0, shadow: 0, armL: 0.5, armR: 0.5, duration: 0.9, ease: 'cam' }, t);
  CHATS.forEach((c, i) => {
    const col = i % 5;
    const at = t + 0.08 + col * 0.07;
    if (i >= 5) {
      film.to(c.el, { x: 72 + col * W, y: top + 90, rotation: 0, scale: 0.7, duration: 0.6, ease: 'cam' }, at);
      film.set(c.el, { autoAlpha: 0 }, at + 0.55);
      return;
    }
    const p = h(`<div class="prob"><p class="n">0${i + 1}</p><p class="h">${PROBLEMS[i][0]}</p><p class="p">${PROBLEMS[i][1]}</p><svg viewBox="0 0 300 120">${DRAWINGS[i]}</svg></div>`, c.el);
    film.draw($$('svg path, svg rect, svg circle:not(.f)', p), t + 0.95 + i * 0.22, 0.6, { stagger: 0.06 });
    gsap.set($('.f', p), { scale: 0, transformOrigin: '50% 50%' });
    film.to($('.f', p), { scale: 1, duration: 0.35, ease: 'settle' }, t + 1.35 + i * 0.22);
    gsap.set(p, { autoAlpha: 0 });
    film.set(c.el, { zIndex: 2 }, at);
    film.to(c.el, { x: 72 + i * W, y: top, width: W + 2, height: 500, rotation: 0, borderColor: 'rgba(20,20,20,.45)', duration: 0.75, ease: 'cam' }, at);
    film.to(p, { autoAlpha: 1, duration: 0.25, ease: 'none' }, at + 0.35);
    const parts = $$('p', p);
    gsap.set(parts, { y: 30, opacity: 0 });
    film.to(parts, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06 }, t + 0.75 + i * 0.22);
    film.to(bot, { hy: (i - 2) * 0.32, gx: (i - 2) * 14, gy: 16, duration: 0.24, ease: 'power2.out' }, t + 0.75 + i * 0.22);
  });
  film.to(bot, { hy: 0, gx: 0, gy: 0, hz: -0.08, duration: 0.4 }, t + 2.1);
  back.until(t + 1.1);
  ctx.columns = CHATS.slice(0, 5).map((c) => c.el);
  ctx.columnsRoot = front;
  film.stop(t + 3.0);
}
