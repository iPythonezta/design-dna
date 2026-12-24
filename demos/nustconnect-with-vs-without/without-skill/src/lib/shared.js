import { h } from './dom.js';
import { Robot, POSE } from './robot.js';

let robot;
export const getRobot = () => (robot ??= new Robot());

/** Lets a scene use the one 3D robot. Returns the pose numbers to tween. */
export function robotIn(sc, init = {}, style = {}) {
  const slot = h('div', { class: 'robot-slot', style });
  sc.add(slot);
  const st = { ...POSE, ...init };
  sc.frame((t, clock) => {
    if (st.op <= 0.002) return; // never take the canvas from a scene that is still using it
    const r = getRobot();
    if (r.canvas.parentNode !== slot) slot.append(r.canvas);
    r.st = st;
    r.draw(clock);
  });
  st.slot = slot;
  return st;
}
const ctx = document.createElement('canvas').getContext('2d');
export function measure(str, font) { ctx.font = font; return ctx.measureText(str).width; }
