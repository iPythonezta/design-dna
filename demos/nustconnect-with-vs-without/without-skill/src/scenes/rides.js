import { gsap } from 'gsap';
import { svg, g, rect, circle, path, text, C } from '../lib/dom.js';
import { App } from '../lib/app.js';
import { node, pop, icon, wire, draw, along, tag } from '../lib/fx.js';
import { cast } from '../lib/person.js';
import { handPhone } from '../lib/world.js';
import { GROUND } from './title.js';
import iCheck from 'lucide-static/icons/check.svg';
import iSeat from 'lucide-static/icons/armchair.svg';

/** Dashboard, search, then a ride request that travels between two real screens. */
export default function rides(deck) {
  deck.scene('app', { bg: C.paper, enter: 0.45 }, (sc) => {
    const back = sc.add(svg());
    back.append(rect(0, GROUND + 4, 1920, 150, { fill: C.tint }), rect(0, GROUND - 4, 1920, 8, { fill: C.ink }));
    const thread = wire('M1606 640C1560 660 1540 610 1462 600');
    back.append(thread);
    const app = new App({ x: 90, y: 156, w: 1360, h: 840, pages: ['dash', 'search', 'rides', 'rides1', 'ride', 'rideok', 'ridebell'] });
    const his = new App({ x: 985, y: 156, w: 865, h: 500, pages: ['ridedriver', 'ridedriver2'] });
    sc.add(app.el);
    sc.add(his.el);
    gsap.set(his.el, { x: 1000 });
    const base = { cx: 640, cy: 372, z: 1360 / 1280 };
    Object.assign(app.st, base, { mx: 900, my: 300, mo: 0 });

    const front = sc.add(svg());
    const hania = cast.hania({ x: 2080, y: GROUND, s: 1.3, face: -1, turn: 0.75, walk: 1, dist: 0 });
    hania.nearProp.append(handPhone());
    const ahmed = cast.ahmed({ x: 2140, y: 1016, s: 0.86, face: -1, turn: 0.6, walk: 1 });
    ahmed.nearProp.append(handPhone(C.sand));
    const link = wire('M585 806C760 900 1160 900 1335 806', { 'stroke-width': 9 });
    const ask = node(0, 0, [circle(0, 0, 58, { fill: C.ink }), icon(iSeat, 64, C.teal2, 2)], { opacity: 0 });
    const yes = node(0, 0, [circle(0, 0, 58, { fill: C.teal }), icon(iCheck, 68, C.ink, 3)], { opacity: 0 });
    front.append(link, hania.el, ahmed.el, ask, yes);
    const trip = { a: 0, b: 1 };
    let aimed = 1;
    sc.frame((t, clock) => {
      app.draw();
      his.draw();
      // she watches the pointer
      const px = app.w / 2 + 90 + (app.st.mx - app.st.cx) * app.st.z, py = 206 + app.viewH / 2 + (app.st.my - app.st.cy) * app.st.z;
      if (app.st.mo > 0.5 && aimed) { hania.st.lookX = gsap.utils.clamp(-1, 1, (hania.st.x - px) / 700); hania.st.lookY = gsap.utils.clamp(-1, 1, (py - 420) / 420); }
      hania.draw(clock);
      ahmed.draw(clock);
      const p = along(link, trip.a), q = along(link, trip.b);
      ask.setAttribute('transform', `translate(${p[0]} ${p[1]})`);
      yes.setAttribute('transform', `translate(${q[0]} ${q[1]})`);
    });

    /* 1. dashboard */
    sc.seg({ id: 'dashboard', cap: 'One login opens the whole campus.', stamp: 'Mon 07:24' }, (at, tl) => {
      app.show(tl, 'dash', at);
      tl.fromTo(app.el, { y: 1000 }, { y: 0, duration: 0.9, ease: 'power3.out' }, at);
      tl.fromTo(hania.st, { x: 2080, dist: 400 }, { x: 1700, dist: 400 + 380 / 1.3, duration: 1.3, ease: 'power1.out' }, at);
      tl.to(hania.st, { walk: 0, nx: 60, ny: -262, duration: 0.4, ease: 'power2.out' }, at + 1.1);
      draw(tl, thread, at + 1.35, 0.5);
      const nav = app.$$('dash', 'aside a').slice(1), groups = app.$$('dash', 'aside p, aside h2, aside h3').slice(0, 6);
      tl.fromTo(nav, { x: -230 }, { x: 0, duration: 0.5, ease: 'power3.out', stagger: 0.045 }, at + 0.55);
      if (groups.length) tl.fromTo(groups, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.06 }, at + 0.8);
      const main = app.$('dash', 'main');
      const h1 = main.querySelector('h1');
      tl.fromTo(h1.parentElement.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.12 }, at + 0.7);
      const bot = app.$('dash', '.dash-robot');
      tl.fromTo(bot, { clipPath: 'inset(0 0 100% 0)', y: 240 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.8, ease: 'power3.out' }, at + 0.95);
      const stats = ['Active Rides', 'Marketplace Listings', 'Saved Reviews', 'Upcoming Events'].map((s) => app.byText('dash', s, 'div,li,article,a,section')).filter(Boolean);
      tl.fromTo(stats, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.09 }, at + 1.25);
      const quick = app.$$('dash', 'main a').filter((a) => app.rect('dash', a).y > 540 && app.rect('dash', a).h > 40);
      tl.fromTo(quick, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)', stagger: 0.07 }, at + 1.6);
      app.look(tl, at + 2.7, { cy: 560 }, 1.3);
      tl.to(hania.st, { lookY: 0.4, lookX: 1, duration: 0.6 }, at + 2.7);
      app.look(tl, at + 4.4, { cy: base.cy }, 1.0);
      tl.to(hania.st, { lookY: -0.2, mouth: 0.9, duration: 0.6 }, at + 4.4);
    });

    /* 2. global search */
    sc.seg({ id: 'search', cap: 'One search asks every module at once.' }, (at, tl) => {
      const input = app.$('dash', 'header input');
      tl.to(app.st, { mo: 1, duration: 0.2 }, at);
      app.point(tl, at, 'dash', input, 0.7, [-60, 0]);
      app.look(tl, at + 0.25, { cx: 560, cy: 190, z: 2.05 }, 0.9);
      app.click(tl, at + 0.95);
      app.type(tl, at + 1.15, 'dash', input, 'calculator', 0.75);
      app.show(tl, 'search', at + 2.15);
      app.look(tl, at + 2.15, { cx: 716, cy: 350, z: 1.42 }, 0.8);
      const cards = app.$$('search', 'main a').filter((a) => app.rect('search', a).h > 40);
      const r0 = app.rect('search', cards[0]), r1 = app.rect('search', cards[1]), r2 = app.rect('search', cards[2]);
      const m1 = app.mark('search', [r0.x, r0.y - 26, r0.w, r1.y + r1.h - r0.y + 26], 6), m2 = app.mark('search', [r2.x, r2.y - 26, r2.w, r2.h + 26], 6);
      tl.fromTo(cards, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out', stagger: 0.13 }, at + 2.35);
      app.showMark(tl, at + 3.05, m1).showMark(tl, at + 3.4, m2);
      app.point(tl, at + 2.4, 'search', [1080, 300], 0.8);
    });

    /* 3. filter eight rides to one */
    sc.seg({ id: 'find', cap: 'From F-10 to H-12: eight rides become one.' }, (at, tl) => {
      const nav = app.byText('search', 'RideShare', 'aside a');
      app.look(tl, at, base, 0.7, 'power2.inOut');
      app.point(tl, at + 0.1, 'search', nav, 0.7).click(tl, at + 0.8);
      app.show(tl, 'rides', at + 0.95);
      const [from, to] = app.$$('rides', 'main input');
      app.look(tl, at + 1.15, { cx: 768, cy: 400, z: 1.34 }, 0.8);
      app.point(tl, at + 1.15, 'rides', from, 0.6, [-30, 0]).click(tl, at + 1.75);
      app.type(tl, at + 1.85, 'rides', from, 'F-10', 0.35);
      app.point(tl, at + 2.25, 'rides', to, 0.35, [-30, 0]).click(tl, at + 2.6);
      app.type(tl, at + 2.7, 'rides', to, 'H-12', 0.35);
      const btn = app.byText('rides', 'Search Rides', 'button');
      app.point(tl, at + 3.1, 'rides', btn, 0.4).click(tl, at + 3.5);
      const cards = app.byText('rides', 'Ahmed Khan', '*').closest('li,article') || null;
      const list = [...cards.parentElement.children];
      list.slice(1).forEach((el, i) => {
        const hh = app.rect('rides', el).h;
        tl.fromTo(el, { height: hh, opacity: 1, x: 0 }, { height: 0, minHeight: 0, opacity: 0, x: 90, paddingTop: 0, paddingBottom: 0, duration: 0.4, ease: 'power2.inOut' }, at + 3.75 + i * 0.07);
        tl.set(el, { overflow: 'hidden' }, at + 3.75);
      });
      app.show(tl, 'rides1', at + 4.65);
      const card = app.byText('rides1', 'Ahmed Khan', '*').closest('li,article');
      const mk = app.mark('rides1', card, 6);
      app.showMark(tl, at + 4.75, mk);
      app.look(tl, at + 4.4, { cy: 420 }, 0.6);
      app.point(tl, at + 4.7, 'rides1', app.byText('rides1', 'View Details', 'a'), 0.5);
    });

    /* 4. request and answer */
    sc.seg({ id: 'request', cap: 'She asks Ahmed for a seat, and he accepts.' }, (at, tl) => {
      app.click(tl, at);
      app.show(tl, 'ride', at + 0.15);
      app.look(tl, at + 0.15, { cx: 768, cy: 300, z: 1.3 }, 0.01);
      const btn = app.byText('ride', 'Request Seat · PKR', 'button') || app.byText('ride', 'Request Seat', 'button');
      const br = app.rect('ride', btn);
      // two screens side by side
      tl.set(thread, { opacity: 0 }, at + 0.5);
      tl.to(app.el, { x: -20, width: 865, height: 500, duration: 0.9, ease: 'power3.inOut' }, at + 0.55);
      tl.to(app.view, { height: 450, duration: 0.9, ease: 'power3.inOut' }, at + 0.55);
      tl.to(app, { w: 865, viewH: 450, duration: 0.9, ease: 'power3.inOut' }, at + 0.55);
      app.look(tl, at + 0.55, { cx: 540, cy: br.cy - 96, z: 1.5 }, 0.9);
      tl.to(hania.st, { walk: 1, duration: 0.15 }, at + 0.45);
      tl.set(hania.st, { face: -1 }, at + 0.45);
      tl.to(hania.st, { x: 505, y: 1016, s: 0.86, dist: '+=1250', duration: 1.25, ease: 'power2.inOut' }, at + 0.45);
      tl.to(hania.st, { walk: 0, duration: 0.25 }, at + 1.7).set(hania.st, { face: 1 }, at + 1.72);
      app.point(tl, at + 1.1, 'ride', btn, 0.75).click(tl, at + 1.95);
      app.show(tl, 'rideok', at + 2.1);
      app.look(tl, at + 2.1, { cx: 758, cy: 308, z: 1.5 }, 0.01);
      tl.to(app.st, { mo: 0, duration: 0.2 }, at + 2.2);
      // Ahmed arrives with his own screen
      his.show(tl, 'ridedriver', at);
      for (const pg of ['ridedriver', 'ridedriver2']) his.byText(pg, 'Seat requests', 'h2,h3').parentElement.style.width = '560px'; // the same card in a narrower column
      const acc = his.byText('ridedriver', 'Accept', 'button'), ar = his.rect('ridedriver', acc);
      Object.assign(his.st, { cx: 552, cy: ar.cy - 30, z: 1.5, mx: 520, my: ar.cy - 100, mo: 0 });
      tl.to(his.el, { x: 0, duration: 0.9, ease: 'power3.out' }, at + 1.0);
      tl.fromTo(ahmed.st, { x: 2140, dist: 0 }, { x: 1412, dist: 840, duration: 1.3, ease: 'power1.out' }, at + 1.0);
      tl.to(ahmed.st, { walk: 0, nx: 56, ny: -262, duration: 0.35 }, at + 2.1);
      // the request travels along the thread
      draw(tl, link, at + 2.35, 0.7, 'power2.inOut');
      tl.fromTo(ask, { opacity: 0 }, { opacity: 1, duration: 0.1 }, at + 2.4);
      tl.fromTo(trip, { a: 0 }, { a: 1, duration: 0.9, ease: 'power2.inOut' }, at + 2.4);
      tl.to(ask, { opacity: 0, duration: 0.12 }, at + 3.25);
      const row = his.byText('ridedriver', 'Hania Tariq', 'li,div,tr') || acc.parentElement;
      const mk = his.mark('ridedriver', acc.closest('li') || acc.parentElement, 8);
      his.showMark(tl, at + 3.3, mk);
      tl.to(ahmed.st, { brow: 1, mouth: 0.9, lookY: 0.4, duration: 0.3 }, at + 3.3);
      tl.to(his.st, { mo: 1, duration: 0.15 }, at + 3.35);
      his.point(tl, at + 3.4, 'ridedriver', acc, 0.7).click(tl, at + 4.15);
      his.show(tl, 'ridedriver2', at + 4.3);
      // and the answer comes back
      tl.fromTo(yes, { opacity: 0 }, { opacity: 1, duration: 0.1 }, at + 4.45);
      tl.fromTo(trip, { b: 1 }, { b: 0, duration: 0.85, ease: 'power2.inOut' }, at + 4.45);
      tl.to(yes, { opacity: 0, duration: 0.12 }, at + 5.25);
      app.show(tl, 'ridebell', at + 5.2);
      app.look(tl, at + 5.2, { cx: 880, cy: 190, z: 1.5 }, 0.01);
      const note = app.byText('ridebell', 'Seat request accepted', '*').closest('li,a,button') || app.byText('ridebell', 'Seat request accepted');
      const nm = app.mark('ridebell', note, 4);
      app.showMark(tl, at + 5.45, nm);
      app.look(tl, at + 5.3, { cx: 880, cy: 128, z: 1.95 }, 0.7);
      tl.to(hania.st, { mouth: 1, open: 0.45, brow: 0.8, ny: -330, duration: 0.35, ease: 'back.out(2)' }, at + 5.5);
      tl.to(hania.st, { y: 990, duration: 0.16, ease: 'power2.out', repeat: 1, yoyo: true }, at + 5.5);
      aimed = 1;
    });
    sc.out((at, tl) => {
      tl.to(app.el, { y: -1000, duration: 0.7, ease: 'power3.in' }, at);
      tl.to(his.el, { y: -1000, duration: 0.7, ease: 'power3.in' }, at + 0.08);
      tl.to(link, { opacity: 0, duration: 0.2 }, at);
      tl.to(ahmed.st, { x: 2300, face: 1, walk: 1, dist: '+=520', duration: 0.8, ease: 'power1.in' }, at);
      tl.to(hania.st, { x: -300, face: -1, walk: 1, dist: '+=460', duration: 0.8, ease: 'power1.in' }, at);
    });
  });
}
