import { gsap } from 'gsap';
import { svg, g, rect, circle, path, line, text, h, box, C } from '../lib/dom.js';
import { App } from '../lib/app.js';
import { robotIn } from '../lib/shared.js';
import { node, pop, icon, wire, draw, tag } from '../lib/fx.js';
import { cast } from '../lib/person.js';
import { GROUND } from './title.js';
import iCheck from 'lucide-static/icons/check.svg';

export default function signup(deck) {
  deck.scene('signup', { bg: C.paper, enter: 1.22 }, (sc) => {
    /* arriving through the robot's face: the page opens inside its black screen */
    const back = sc.add(svg());
    back.append(rect(0, GROUND - 4, 1920, 8, { fill: C.ink }), rect(0, GROUND + 4, 1920, 150, { fill: C.tint }));
    const robot = robotIn(sc, { sx: 430, sy: 610, px: 172, ry: 0.4, hy: 0.62, hx: 0.12, hz: -0.1, op: 0 });
    const app = new App({ x: 850, y: 150, w: 990, h: 850, pages: ['reg0', 'regbad', 'reg3', 'verified'] });
    sc.add(app.el);
    const Z = 1.92, X = 988;
    Object.assign(app.st, { cx: X, cy: 235, z: Z, mx: 1150, my: 420, mo: 0 });

    /* the envelope and her card */
    const top = sc.add(svg());
    const flap = path('M-150-92L0 18L150-92Z', { fill: C.amberL, stroke: C.ink, 'stroke-width': 6, 'stroke-linejoin': 'round' });
    const letter = g({}, [rect(-128, -86, 256, 172, { fill: C.surface, stroke: C.ink, 'stroke-width': 5 }), text(0, -34, 'Verify your email', { 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 600 }), rect(-104, -6, 208, 50, { fill: C.teal }), text(0, 28, 'Open the link', { 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 600 })]);
    const mail = node(1345, 560, [rect(-150, -92, 300, 190, { fill: C.sand, stroke: C.ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }), letter, path('M-150-92V98H150V-92L0 26Z', { fill: C.amberL, stroke: C.ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }), flap], { opacity: 0 });
    const used = node(1345, 800, g({}, [text(0, 0, 'works once, for 24 hours', { 'text-anchor': 'middle', 'font-size': 33, 'font-weight': 500 })]), { opacity: 0 });

    const face = cast.hania({ x: 0, y: 420, s: 1.05, turn: 0.15, mouth: 0.9 });
    const cardArt = g({}, [
      rect(-330, -205, 660, 410, { fill: C.surface, stroke: C.ink, 'stroke-width': 6 }), rect(-330, -205, 660, 70, { fill: C.ink }),
      text(-300, -158, 'NUSTConnect', { 'font-size': 36, 'font-weight': 600, style: `fill:${C.paper}` }),
      g({ html: '<clipPath id="card-face"><rect x="-296" y="-108" width="220" height="264" rx="60"/></clipPath>' }),
      rect(-296, -108, 220, 264, { rx: 60, fill: C.tealL }), g({ 'clip-path': 'url(#card-face)' }, g({ transform: 'translate(-190 44)' }, face.el)),
      text(-44, -52, 'Hania Tariq', { 'font-size': 52, 'font-weight': 600 }), text(-44, 0, 'SEECS · Batch 2026', { 'font-size': 32, style: `fill:${C.text2}` }),
      rect(-44, 34, 340, 3, { fill: C.border }),
    ]);
    const card = node(1345, 575, cardArt, { opacity: 0 });
    const badge = node(126, 104, [rect(-172, -36, 344, 72, { fill: C.tealL, stroke: C.teal, 'stroke-width': 4 }), icon(iCheck, 40, C.teal7, 2.6, -132, 0), text(-98, 11, 'Verified student', { 'font-size': 33, 'font-weight': 600, style: `fill:${C.teal7}` })], { opacity: 0 });
    const ring = circle(126, 104, 60, { fill: 'none', stroke: C.teal, 'stroke-width': 10, opacity: 0 });
    cardArt.append(ring, badge);
    top.append(mail, used, card);
    // black screen of the robot's face, opening like an iris
    const iris = sc.add(box(0, 0, 1920, 1080, { style: { background: '#000' } }));
    sc.frame((t, clock) => { app.draw(); face.draw(clock); });

    const f = (label) => app.$('reg0', `input[autocomplete="${label}"]`);
    const inputs = () => app.$$('reg0', 'input');

    /* 1. a Gmail address is refused */
    sc.seg({ id: 'gmail', cap: 'Only a NUST email address gets in.', stamp: '', capAt: 0.7 }, (at, tl) => {
      tl.fromTo(iris, { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%,0 0,50% 50%,50% 50%,50% 50%,50% 50%,50% 50%)' }, { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%,0 0,-20% -20%,-20% 120%,120% 120%,120% -20%,-20% -20%)', duration: 0.95, ease: 'power3.inOut' }, at + 0.05);
      tl.set(iris, { display: 'none' }, at + 1.02);
      app.show(tl, 'reg0', at);
      tl.set(robot, { op: 1 }, at + 0.02);
      tl.fromTo(robot, { sy: 1300 }, { sy: 610, duration: 1.1, ease: 'power3.out' }, at + 0.35);
      tl.to(app.st, { mo: 1, duration: 0.2 }, at + 1.0);
      const [name, email] = inputs();
      app.point(tl, at + 0.9, 'reg0', name, 0.6, [-90, 0]).click(tl, at + 1.5);
      app.type(tl, at + 1.6, 'reg0', name, 'Hania Tariq', 0.55);
      app.point(tl, at + 2.1, 'reg0', email, 0.4, [-60, 0]).click(tl, at + 2.45);
      app.type(tl, at + 2.55, 'reg0', email, 'hania@gmail.com', 0.8);
      tl.to(robot, { lx: 0.35, ly: 0.1, hx: 0.08, duration: 0.5 }, at + 1.5);
      // fast-forward over the other fields, then submit
      app.look(tl, at + 3.45, { cy: 655 }, 0.75);
      const btn = app.byText('reg0', 'Create Account', 'button');
      app.point(tl, at + 3.5, 'reg0', btn, 0.75, [40, 0]).click(tl, at + 4.3);
      app.show(tl, 'regbad', at + 4.45);
      app.look(tl, at + 4.5, { cy: 235 }, 0.6);
      const em = app.$$('regbad', 'input')[1];
      const err = app.byText('regbad', 'Use your NUST email');
      const r = app.rect('regbad', em);
      const mark = h('div', { style: { position: 'absolute', left: `${r.x - 6}px`, top: `${r.y - 6}px`, width: `${r.w + 12}px`, height: `${r.h + 34}px`, outline: `3px solid ${C.danger}`, opacity: 0 } });
      app.pages.regbad.el.append(mark);
      tl.fromTo(mark, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, at + 4.95);
      tl.fromTo([em, err], { x: 0 }, { x: 7, duration: 0.06, repeat: 5, yoyo: true, ease: 'sine.inOut', immediateRender: false }, at + 5.0);
      app.point(tl, at + 4.6, 'regbad', em, 0.6, [150, 70]);
      // the robot shakes its head
      tl.to(robot, { lx: 0, hx: 0.05, duration: 0.2 }, at + 4.8);
      tl.to(robot, { hy: 0.95, duration: 0.17, ease: 'sine.inOut' }, at + 5.0).to(robot, { hy: 0.32, duration: 0.24, ease: 'sine.inOut' }, at + 5.17).to(robot, { hy: 0.9, duration: 0.24, ease: 'sine.inOut' }, at + 5.41).to(robot, { hy: 0.4, duration: 0.24, ease: 'sine.inOut' }, at + 5.65).to(robot, { hy: 0.62, duration: 0.3, ease: 'sine.inOut' }, at + 5.89);
      sc.mark = mark;
    });

    /* 2. the NUST address works; the robot looks away for the password */
    sc.seg({ id: 'password', cap: 'The robot shuts its eyes while she types her password.' }, (at, tl) => {
      const [name, email, p1, p2, box1] = app.$$('regbad', 'input');
      const err = app.byText('regbad', 'Use your NUST email');
      app.point(tl, at + 0.05, 'regbad', email, 0.4, [-60, 0]).click(tl, at + 0.45);
      app.type(tl, at + 0.55, 'regbad', email, 'hania.demo@students.nust.edu.pk', 1.0);
      tl.to([sc.mark, err], { opacity: 0, duration: 0.2 }, at + 1.1);
      tl.to(email, { borderColor: '#8c877c', duration: 0.2 }, at + 1.1);
      tl.to(robot, { hx: 0.3, duration: 0.18, ease: 'sine.inOut' }, at + 1.6).to(robot, { hx: 0.02, duration: 0.2, ease: 'sine.inOut' }, at + 1.78).to(robot, { hx: 0.12, duration: 0.2 }, at + 1.98);
      tl.to(robot, { smile: 1, duration: 0.12 }, at + 1.6).to(robot, { smile: 0, duration: 0.12 }, at + 2.3);
      const pr = app.rect('regbad', p1);
      app.look(tl, at + 1.9, { cy: Math.min(pr.y + 40, 660) }, 0.7);
      app.point(tl, at + 1.95, 'regbad', p1, 0.6, [-80, 0]).click(tl, at + 2.6);
      tl.set(p1, { attr: { type: 'text' } }, at);
      tl.set(p2, { attr: { type: 'text' } }, at);
      // eyes shut, head turned, hands up
      tl.to(robot, { eye: 0.05, duration: 0.16 }, at + 2.55);
      tl.to(robot, { hy: -0.25, hx: -0.05, hz: 0.12, ry: 0.15, duration: 0.5, ease: 'back.out(1.6)' }, at + 2.55);
      app.type(tl, at + 2.75, 'regbad', p1, 'Campus2026', 1.0, { mask: true });
      app.point(tl, at + 3.8, 'regbad', p2, 0.3, [-80, 0]).click(tl, at + 4.1);
      app.type(tl, at + 4.2, 'regbad', p2, 'Campus2026', 0.8, { mask: true });
      const btn = app.byText('regbad', 'Create Account', 'button');
      app.point(tl, at + 5.1, 'regbad', btn, 0.5, [40, 0]).click(tl, at + 5.65);
      tl.to(robot, { eye: 1, duration: 0.2 }, at + 5.6);
      tl.to(robot, { hy: 0.62, hx: 0.12, hz: -0.1, ry: 0.4, duration: 0.6, ease: 'power2.inOut' }, at + 5.6);
      app.show(tl, 'reg3', at + 5.85);
      app.look(tl, at + 5.85, { cy: 355, z: Z }, 0.01);
      app.point(tl, at + 5.9, 'reg3', [1180, 520], 0.6);
    });

    /* 3. the link, once */
    sc.seg({ id: 'verified', cap: 'One emailed link confirms it. Now she is verified.' }, (at, tl) => {
      tl.to(app.st, { mo: 0, duration: 0.2 }, at);
      tl.fromTo(mail, { x: 1345, y: 470, opacity: 0 }, { opacity: 1, duration: 0.1 }, at + 0.1);
      tl.fromTo(mail.inner, { scale: 0.3, rotation: -14 }, { scale: 1.45, rotation: 0, duration: 0.6, ease: 'back.out(1.5)' }, at + 0.1);
      tl.to(app.cam, { opacity: 0.12, duration: 0.4 }, at + 0.1);
      tl.fromTo(flap, { scaleY: 1, svgOrigin: '0 -92' }, { scaleY: -0.8, svgOrigin: '0 -92', duration: 0.35, ease: 'power2.inOut' }, at + 0.75);
      tl.fromTo(letter, { y: 0 }, { y: -128, duration: 0.5, ease: 'back.out(1.4)' }, at + 0.95);
      tl.fromTo(used, { opacity: 0, y: 830 }, { opacity: 1, y: 800, duration: 0.4 }, at + 1.2);
      tl.to(robot, { hy: 0.75, hx: 0.05, duration: 0.5 }, at + 0.4);
      // click: letter flips into her card
      tl.fromTo(letter.childNodes[2], { attr: { fill: C.teal } }, { attr: { fill: C.teal2 }, duration: 0.12, repeat: 1, yoyo: true, immediateRender: false }, at + 2.0);
      tl.to(mail.inner, { scaleX: 0, duration: 0.25, ease: 'power2.in' }, at + 2.3);
      tl.to([mail, used], { opacity: 0, duration: 0.05 }, at + 2.52);
      app.show(tl, 'verified', at + 2.4);
      tl.set(card, { opacity: 1 }, at + 2.54);
      tl.fromTo(card.inner, { scaleX: 0, scaleY: 1.1 }, { scaleX: 1.1, scaleY: 1.1, duration: 0.4, ease: 'power3.out' }, at + 2.54);
      // stamp
      tl.set(badge, { opacity: 1 }, at + 3.15);
      tl.fromTo(badge.inner, { scale: 2.6, rotation: -16 }, { scale: 1, rotation: -3, duration: 0.24, ease: 'power3.in' }, at + 3.15);
      tl.fromTo(ring, { attr: { r: 60 }, opacity: 0.9 }, { attr: { r: 250 }, opacity: 0, duration: 0.55, ease: 'power2.out', immediateRender: false }, at + 3.4);
      tl.to(card, { y: 584, duration: 0.07, repeat: 1, yoyo: true }, at + 3.38);
      tl.to(robot, { smile: 1, duration: 0.12 }, at + 3.45);
      tl.to(robot, { bounce: 0.09, duration: 0.14, repeat: 3, yoyo: true, ease: 'sine.inOut' }, at + 3.45);
      tl.to(robot, { outL: 0.9, outR: 0.9, duration: 0.3, ease: 'back.out(2)' }, at + 3.45);
      tl.to(face.st, { open: 0.5, duration: 0.2 }, at + 3.5);
    });
    sc.out((at, tl) => {
      tl.to(robot, { sx: -400, duration: 0.7, ease: 'power2.in' }, at);
      tl.to(card, { x: 1800, y: 216, duration: 0.7, ease: 'power3.inOut' }, at + 0.05);
      tl.to(card.inner, { scale: 0.09, duration: 0.7, ease: 'power3.inOut' }, at + 0.05);
      tl.to(app.el, { opacity: 0, duration: 0.35 }, at + 0.35);
      tl.to(card, { opacity: 0, duration: 0.15 }, at + 0.75);
    });
  });
}
