import { g, path, rect, circle, line, C } from './dom.js';
import { shade } from './person.js';

let cars = 0;
/** A small hatchback seen from the side, facing right. `seats` are x positions where a Person (scale .5) can sit. */
export class Car {
  constructor({ color = C.teal, plate = '' } = {}) {
    this.st = { x: 0, y: 0, s: 1, face: 1, dist: 0, tilt: 0, shake: 1, op: 1, lights: 0 };
    const dk = shade(color, -0.22), dk2 = shade(color, -0.4);
    this.el = g({ class: 'car' });
    this.shadow = path('M-290 4Q0 22 300 4Q0-10-290 4Z', { fill: C.ink, opacity: 0.16 });
    this.beam = path('M272-112L640-190L700-10L272-84Z', { fill: C.amberL, opacity: 0 });
    this.body = g();
    this.inside = g();
    const inner = path('M-214-150L-176-226Q-170-234-158-234L20-234Q34-234 44-224L112-150L112-104L-214-104Z', { fill: shade(C.ink6, 0.06) });
    const seat = (x) => g({}, [rect(x - 22, -168, 26, 78, { rx: 11, fill: '#4d4a44' }), rect(x - 19, -190, 20, 26, { rx: 8, fill: '#4d4a44' })]);
    const shell = path(
      'M-274-60C-282-92-280-124-270-142C-262-156-246-158-238-166L-196-230Q-184-248-160-248L22-248Q46-248 60-234L128-160C176-156 226-148 254-134C274-124 280-98 276-60Q276-46 262-46L-258-46Q-274-46-274-60Z'
      + 'M-214-158L-84-158L-84-232L-154-232Q-172-232-180-218Z' // rear window
      + 'M-68-158L104-158L46-222Q38-232 22-232L-68-232Z', // front window
      { fill: color, 'fill-rule': 'evenodd' },
    );
    const glass = [path('M-214-158L-84-158L-84-232L-154-232Q-172-232-180-218Z', { fill: C.tealL, opacity: 0.24 }), path('M-68-158L104-158L46-222Q38-232 22-232L-68-232Z', { fill: C.tealL, opacity: 0.24 }),
      path('M-6-232L22-232L-34-158L-60-158Z', { fill: C.white, opacity: 0.2 }), path('M-140-232L-122-232L-178-158L-198-158Z', { fill: C.white, opacity: 0.18 })];
    const detail = [
      path('M-274-60C-275-72-276-84-276-94L278-94C278-82 277-70 276-60Q276-46 262-46L-258-46Q-274-46-274-60Z', { fill: dk }),
      line(-76, -240, -76, -50, { stroke: dk2, 'stroke-width': 3 }), line(112, -150, 104, -60, { stroke: dk2, 'stroke-width': 3 }),
      rect(-62, -136, 30, 8, { rx: 4, fill: dk2 }), rect(-208, -136, 30, 8, { rx: 4, fill: dk2 }),
      path('M254-134C268-127 275-114 277-104L246-104Q236-118 240-134Z', { fill: C.amberL }),
      path('M-270-142C-277-130-279-118-279-108L-262-108L-258-142Z', { fill: C.danger }),
      rect(-290, -72, 44, 22, { rx: 8, fill: C.ink6 }), rect(246, -72, 44, 22, { rx: 8, fill: C.ink6 }),
      path('M92-166q22-14 26 0l-4 12-22 0Z', { fill: dk2 }),
    ];
    const arch = (x) => path(`M${x - 62}-46A62 62 0 0 1 ${x + 62}-46Z`, { fill: C.ink6 });
    this.wheels = [-172, 178].map((x) => {
      const spin = g({}, [circle(0, 0, 25, { fill: C.paper }), circle(0, 0, 8, { fill: C.ink6 }), ...[0, 60, 120, 180, 240, 300].map((a) => line(0, -9, 0, -23, { stroke: C.ink6, 'stroke-width': 5, transform: `rotate(${a})` }))]);
      return { x, el: g({ transform: `translate(${x} -46)` }, [circle(0, 0, 46, { fill: C.ink }), circle(0, 0, 33, { fill: '#3a3935' }), spin]), spin };
    });
    const id = `cabin-${++cars}`;
    this.riders = g({ 'clip-path': `url(#${id})` });
    this.inside.append(g({ html: `<clipPath id="${id}"><path d="M-216-104L-216-156L-184-222Q-174-240-158-240L22-240Q40-240 54-226L116-152L116-104Z"/></clipPath>` }));
    this.inside.append(inner, seat(-164), seat(-30), this.riders);
    this.body.append(this.beam, this.inside, shell, ...glass, ...detail, arch(-172), arch(178));
    if (plate) this.body.append(rect(-262, -100, 6, 2, { fill: 'none' }));
    this.el.append(this.shadow, this.body, ...this.wheels.map((w) => w.el));
    this.draw(0);
  }

  /** Puts a person on a seat: they are drawn behind the bodywork, so only what the windows show is visible. */
  seat(person, x) {
    Object.assign(person.st, { x, y: 14, s: 0.52, walk: 0 });
    person.shadow.setAttribute('opacity', 0);
    this.riders.append(person.el);
    return person;
  }

  draw() {
    const t = this.st;
    this.el.setAttribute('opacity', t.op);
    this.el.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.tilt.toFixed(2)}) scale(${(t.s * t.face).toFixed(4)} ${t.s.toFixed(4)})`);
    const bump = (Math.sin(t.dist / 47) * 1.6 + Math.sin(t.dist / 21) * 0.9) * t.shake;
    this.body.setAttribute('transform', `translate(0 ${bump.toFixed(2)})`);
    this.beam.setAttribute('opacity', t.lights * 0.35);
    for (const w of this.wheels) w.spin.setAttribute('transform', `rotate(${((t.dist / 46) * (180 / Math.PI)).toFixed(1)})`);
  }
}
