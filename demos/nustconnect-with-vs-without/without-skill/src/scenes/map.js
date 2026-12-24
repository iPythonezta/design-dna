import { gsap } from 'gsap';
import { svg, g, rect, circle, path, text, C } from '../lib/dom.js';
import { App } from '../lib/app.js';
import { campus, label, ground, iso } from '../lib/iso.js';
import { node, pop, icon, wire, draw, along, cameraPath } from '../lib/fx.js';
import iCar from 'lucide-static/icons/car.svg';
import iPin from 'lucide-static/icons/map-pin.svg';

/** The road becomes the campus map. */
export default function map(deck) {
  deck.scene('map', { bg: '#EFECE6', enter: 0.35, under: true }, (sc) => {
    const art = sc.add(svg());
    const world = g();
    art.append(world);
    const c = campus();
    world.append(c.root);
    const route = wire(ground([[-16, 84.5], [-4, 82.6], [9.4, 79.6], [21, 90.4], [36, 94.8], [50, 95.6], [59, 92]]), { 'stroke-width': 13 });
    const halo = wire(ground([[-16, 84.5], [-4, 82.6], [9.4, 79.6], [21, 90.4], [36, 94.8], [50, 95.6], [59, 92]]), { 'stroke-width': 22, stroke: C.ink, opacity: 0.18 });
    // the line lies on the road, so it goes under the buildings
    c.root.insertBefore(halo, c.root.lastChild);
    c.root.insertBefore(route, c.root.lastChild);
    const labels = c.buildings.map((b) => label(b, b.place, { size: 38 }));
    world.append(...labels);
    const [gx, gy] = iso(-6, 83);
    const mover = node(gx, gy, [path('M-15-34L0-8L15-34Z', { fill: C.ink }), circle(0, -58, 36, { fill: C.ink }), icon(iCar, 42, C.teal2, 2, 0, -58)]);
    world.append(mover);
    const seecs = c.places.SEECS;
    const pin = node(seecs.sx, seecs.sy - 118, [path('M0 0C-34-44-50-64-50-94A50 50 0 0 1 50-94C50-64 34-44 0 0Z', { fill: C.amber, stroke: C.ink, 'stroke-width': 6 }), circle(0, -94, 19, { fill: C.ink })], { opacity: 0 });
    const name = node(seecs.sx + 66, seecs.sy - 206, [rect(0, -33, 176, 66, { fill: C.ink }), text(88, 17, 'SEECS', { 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 600, style: `fill:${C.paper}` })], { opacity: 0 }, '0 0');
    world.append(pin, name);

    const band = sc.add(svg());
    band.append(rect(0, 0, 1920, 128, { fill: C.paper }), rect(0, 126, 1920, 3, { fill: C.border }));
    const app = new App({ x: 76, y: 160, w: 470, h: 840, pages: ['map'], host: false });
    sc.add(app.el);
    const seecsCard = app.byText('map', 'SEECS', 'button,li,article,a');
    for (let e = seecsCard.parentElement; e && !e.classList.contains('nc-root'); e = e.parentElement) if (getComputedStyle(e).overflowY !== 'visible') Object.assign(e.style, { overflow: 'visible', maxHeight: 'none', height: 'auto' }); // let the list run on under our own camera
    const cardR = app.rect('map', seecsCard);
    Object.assign(app.st, { cx: cardR.cx + 4, cy: 640, z: 1.33, mx: cardR.cx + 40, my: 760, mo: 0 });

    const [, my] = iso(51, 51);
    const view = cameraPath([{ x: gx, y: gy - 30, z: 5 }, { x: 0, y: my + 42, z: 0.675 }, { x: -330, y: 710, z: 0.8 }, { x: seecs.sx - 200, y: seecs.sy - 90, z: 1.32 }, { x: seecs.sx + 10, y: seecs.sy - 60, z: 8 }]);
    const st = { p: 0, mk: 0 };
    sc.frame(() => {
      const cam = view(st.p);
      world.setAttribute('transform', `translate(${(960 - cam.x * cam.z).toFixed(2)} ${(600 - cam.y * cam.z).toFixed(2)}) scale(${cam.z.toFixed(4)})`);
      const p = along(route, st.mk);
      if (st.mk > 0) mover.setAttribute('transform', `translate(${p[0]} ${p[1]})`);
      app.draw();
    });

    sc.seg({ id: 'campus', cap: 'First day on campus. Where is anything?', stamp: 'Mon 08:20', capAt: 0.35 }, (at, tl) => {
      app.show(tl, 'map', at);
      tl.fromTo(sc.root, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, at);
      tl.fromTo(st, { p: 0 }, { p: 1, duration: 1.7, ease: 'power2.inOut' }, at + 0.1);
      tl.fromTo(app.el, { x: -640 }, { x: -640, duration: 0.01 }, at);
      c.buildings.forEach((b, i) => { if (b.place !== 'Main Gate') tl.fromTo(b.inner, { scaleX: 0.4, scaleY: 0 }, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'back.out(1.5)' }, at + 0.85 + i * 0.1); });
      c.trees.forEach((n, i) => tl.fromTo(n.inner, { scale: 0 }, { scale: 1, duration: 0.45, ease: 'back.out(2)' }, at + 0.75 + (n.px + n.py + 28) * 0.0062));
      labels.forEach((l, i) => { tl.fromTo(l, { opacity: 0 }, { opacity: 1, duration: 0.15 }, at + 1.95 + i * 0.09); tl.fromTo(l.inner, { scale: 0.6 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, at + 1.95 + i * 0.09); });
      tl.to(mover, { opacity: 1, duration: 0.1 }, at);
    });

    sc.seg({ id: 'seecs', cap: 'The campus map shows her the way to SEECS, no login needed.' }, (at, tl) => {
      const sy = seecs.sy;
      tl.to(st, { p: 2, duration: 1.0, ease: 'power2.inOut' }, at);
      tl.fromTo(band, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at);
      tl.fromTo(app.el, { x: -640 }, { x: 0, duration: 0.8, ease: 'power3.out', immediateRender: false }, at + 0.1);
      tl.to(app.st, { mo: 1, duration: 0.2 }, at + 0.7);
      app.look(tl, at + 0.9, { cy: cardR.cy - 60 }, 1.0);
      app.point(tl, at + 0.9, 'map', seecsCard, 1.0, [30, 10]).click(tl, at + 1.95);
      const mk = app.mark('map', seecsCard, 5);
      app.showMark(tl, at + 2.0, mk);
      tl.to(labels.filter((l, i) => c.buildings[i].place !== 'SEECS'), { opacity: 0, duration: 0.4 }, at + 2.0);
      draw(tl, halo, at + 2.15, 1.9, 'power1.inOut');
      draw(tl, route, at + 2.15, 1.9, 'power1.inOut');
      tl.fromTo(st, { mk: 0.001 }, { mk: 1, duration: 1.9, ease: 'power1.inOut', immediateRender: false }, at + 2.15);
      tl.to(st, { p: 3, duration: 2.0, ease: 'power2.inOut' }, at + 2.5);
      tl.set(pin, { opacity: 1 }, at + 4.1);
      tl.to(labels.find((l, i) => c.buildings[i].place === 'SEECS'), { opacity: 0, duration: 0.2 }, at + 3.9);
      tl.fromTo(pin, { y: sy - 520 }, { y: sy - 112, duration: 0.45, ease: 'power3.in' }, at + 4.1);
      tl.fromTo(pin.inner, { scaleY: 1 }, { scaleY: 0.78, scaleX: 1.12, duration: 0.09, repeat: 1, yoyo: true, immediateRender: false }, at + 4.55);
      tl.fromTo(seecs.inner, { scaleY: 1 }, { scaleY: 1.05, duration: 0.14, repeat: 1, yoyo: true, immediateRender: false }, at + 4.55);
      tl.to(mover, { opacity: 0, duration: 0.2 }, at + 4.1);
      pop(tl, name, at + 4.6, 0.4);
    });
    sc.out((at, tl) => {
      tl.to(app.el, { x: -640, duration: 0.45, ease: 'power2.in' }, at);
      tl.to(st, { p: 4, duration: 0.95, ease: 'power2.in' }, at);
      tl.to([pin, name], { opacity: 0, duration: 0.2 }, at + 0.2);
      tl.to(sc.root, { opacity: 0, duration: 0.25, ease: 'none' }, at + 0.75);
    });
  });
}
