// The NUSTConnect robot, ported from client/src/core/robot/robotScene.js (same shapes, colours and lights).
// Here it holds no motion of its own: apply(state, clock) poses it, so the timeline can seek to any moment.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './dom.js';

export const RING = ['#14b8a6', '#5fe3d3', '#fde3ae', '#f59e0b', '#fde3ae', '#5fe3d3'];

/* ---------- shapes */
export function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/** UVs cover the shape exactly once. */
function fitUvs(geometry, w, h) {
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, (position.getX(i) + w / 2) / w, (position.getY(i) + h / 2) / h);
  return geometry;
}
export function frameGeometry([ow, oh, or], [iw, ih, ir], depth, bevel) {
  const s = roundedRect(ow, oh, or);
  s.holes.push(roundedRect(iw, ih, ir));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 14 });
  return fitUvs(g, ow, oh);
}
export const plateGeometry = (w, h, r) => fitUvs(new THREE.ShapeGeometry(roundedRect(w, h, r), 16), w, h);

/* ---------- materials shared by everything 3D */
export function createKit() {
  const ceramic = (color, roughness) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.45, clearcoatRoughness: 0.3, envMapIntensity: 0.9 });
  const mats = {
    shell: ceramic(0xeeebe6, 0.38),
    light: ceramic(0xf8f6f2, 0.34),
    dark: new THREE.MeshStandardMaterial({ color: 0x1b1b1f, roughness: 0.55, metalness: 0.3, envMapIntensity: 0.9 }),
    darker: new THREE.MeshStandardMaterial({ color: 0x0f0f12, roughness: 0.8, envMapIntensity: 0.9 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x2a2928, roughness: 0.9, envMapIntensity: 0.9 }),
    teal: new THREE.MeshPhysicalMaterial({ color: 0x14b8a6, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.8 }),
    amber: new THREE.MeshPhysicalMaterial({ color: 0xf0a024, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.8 }),
  };
  return { mats, robotParts: robotParts() };
}

/** Collects simple shapes and merges them into one geometry per material: few draw calls, same look. */
export class Bake {
  constructor() { this.byMat = new Map(); }
  add(mat, geometry, [x, y, z] = [0, 0, 0], rotation, scale) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rotation ?? [0, 0, 0]))),
      new THREE.Vector3(...(scale ?? [1, 1, 1])),
    );
    g.applyMatrix4(m);
    if (!this.byMat.has(mat)) this.byMat.set(mat, []);
    this.byMat.get(mat).push(g);
    return this;
  }
  box(mat, [w, h, d], r, pos, rot) { return this.add(mat, new RoundedBoxGeometry(w, h, d, 5, r), pos, rot); }
  ball(mat, r, pos) { return this.add(mat, new THREE.SphereGeometry(r, 24, 18), pos); }
  cyl(mat, r1, r2, len, pos, rot, seg = 32) { return this.add(mat, new THREE.CylinderGeometry(r1, r2, len, seg), pos, rot); }
  done() { return [...this.byMat].map(([mat, list]) => ({ mat, geometry: mergeGeometries(list) })); }
}

export function addBaked(group, baked, mats) {
  for (const { mat, geometry } of baked) {
    const mesh = new THREE.Mesh(geometry, mats[mat]);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

/** Every part of the robot, once. All robots share these geometries. */
function robotParts() {
  const random = rng(7);
  const side = [0, 0, Math.PI / 2];
  const head = new Bake().box('shell', [1.5, 1.42, 1.3], 0.2).box('dark', [1.28, 1.14, 0.9], 0.1, [0.02, 0.1, -0.36]);
  const chip = new THREE.BoxGeometry(1, 0.03, 0.02);
  for (let i = 0; i < 26; i++) {
    const width = 0.04 + random() * 0.12;
    const x = () => -0.55 + random() * 1.1;
    head.add('darker', chip, [x(), 0.2 + random() * 0.48, -0.82], undefined, [width, 1, 1]);
    head.add('darker', chip, [x(), 0.68, -0.2 - random() * 0.55], [-Math.PI / 2, 0, 0], [width, 1, 1]);
  }
  for (const s of [-1, 1]) {
    head.cyl('shell', 0.22, 0.22, 0.14, [s * 0.78, -0.02, -0.12], side, 40).cyl('light', 0.14, 0.14, 0.06, [s * 0.87, -0.02, -0.12], side);
  }
  head.add('dark', new THREE.TorusGeometry(0.17, 0.022, 10, 30, Math.PI * 1.1), [0.8, -0.32, -0.12], [0, Math.PI / 2, Math.PI * 0.35]);

  const torso = new Bake().box('shell', [1.22, 1.12, 0.92], 0.24).box('light', [1, 0.14, 0.7], 0.06, [0, 0.56, 0]);
  for (const x of [-0.24, 0.24]) {
    torso.box('darker', [0.22, 0.34, 0.06], 0.03, [x, -0.17, 0.44]).add('dark', new THREE.TorusGeometry(0.07, 0.022, 8, 20, Math.PI), [x, -0.06, 0.47]);
  }
  const upperArm = (s) => new Bake().ball('dark', 0.2).box('shell', [0.3, 0.58, 0.32], 0.1, [s * 0.1, -0.36, 0]).ball('dark', 0.13, [s * 0.12, -0.68, 0]);
  const foreArm = (s) => new Bake().box('light', [0.32, 0.44, 0.34], 0.1, [s * 0.04, -0.28, 0.05]).box('light', [0.1, 0.2, 0.12], 0.04, [s * -0.1, -0.48, 0.12]);
  const leg = (s) => new Bake().ball('dark', 0.12).box('shell', [0.3, 0.34, 0.3], 0.09, [0, -0.22, 0]).cyl('dark', 0.09, 0.09, 0.1, [0, -0.42, 0], undefined, 16).box('light', [0.36, 0.2, 0.5], 0.08, [s * 0.01, -0.56, 0.06]);

  return {
    head: head.done(),
    ring: frameGeometry([1.5, 1.44, 0.3], [1.08, 1.02, 0.2], 0.1, 0.03),
    face: new Bake().add('light', frameGeometry([1.1, 1.04, 0.2], [0.86, 0.8, 0.14], 0.08, 0.025), [0, 0, 0.62]).add('darker', plateGeometry(0.92, 0.86, 0.15), [0, 0, 0.655]).done(),
    screen: plateGeometry(0.9, 0.84, 0.14),
    neck: new Bake().cyl('dark', 0.2, 0.24, 0.3, [0, 0.62, 0], undefined, 24).done(),
    torso: torso.done(),
    hips: new Bake().box('dark', [0.9, 0.22, 0.7], 0.08, [0, -0.62, 0]).done(),
    upper: { '-1': upperArm(-1).done(), 1: upperArm(1).done() },
    fore: { '-1': foreArm(-1).done(), 1: foreArm(1).done() },
    leg: { '-1': leg(-1).done(), 1: leg(1).done() },
    grad: new Bake().box('dark', [1.06, 0.2, 0.98], 0.06, [0, 0.8, -0.05]).box('darker', [1.5, 0.07, 1.5], 0.02, [0, 0.93, -0.05], [0, Math.PI / 4, 0]).cyl('amber', 0.06, 0.06, 0.04, [0, 0.98, -0.05]).box('amber', [0.98, 0.025, 0.04], 0.01, [0.49, 0.975, -0.05]).cyl('amber', 0.02, 0.05, 0.42, [0.99, 0.76, -0.05], undefined, 12).done(),
    stone: new THREE.BoxGeometry(1.7, 1.6, 1.7),
    led: new THREE.SphereGeometry(0.035, 24, 18),
  };
}

/* ---------- face and ring textures */
const mix = (a, b, t) => a + (b - a) * t;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

function canvasTexture(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { g: canvas.getContext('2d'), texture };
}
export { canvasTexture };

function drawRing(g, colours, saturation) {
  const gradient = g.createConicGradient(-Math.PI * 0.08, 256, 256);
  const tone = (c) => {
    const [r, gr, b] = hex(c);
    const grey = (r * 0.3 + gr * 0.59 + b * 0.11) * 0.55 + 90;
    return `rgb(${[r, gr, b].map((v) => Math.round(mix(grey, v, saturation))).join()})`;
  };
  colours.forEach((c, i) => gradient.addColorStop(i / colours.length, tone(c)));
  gradient.addColorStop(1, tone(colours[0]));
  g.fillStyle = gradient;
  g.fillRect(0, 0, 512, 512);
}

const EYES = [[196, 262, -1], [316, 252, 1]];
function drawFace(g, size, f) {
  const k = size / 512;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.globalAlpha = 1;
  g.shadowBlur = 0;
  g.fillStyle = '#000';
  g.fillRect(0, 0, 512, 512);
  if (f.eyes > 0.01) {
    for (const [x, y, s] of EYES) {
      const cx = x + f.gx;
      const cy = y + f.gy;
      const rx = 30 * f.size;
      const full = 38 * f.size;
      g.globalAlpha = f.eyes;
      g.fillStyle = '#fff';
      g.shadowColor = 'rgba(255,255,255,.8)';
      g.shadowBlur = 18 * k;
      g.beginPath();
      g.ellipse(cx, cy, rx, Math.max(full * f.open, 3), 0, 0, Math.PI * 2);
      g.fill();
      g.shadowBlur = 0;
      g.globalAlpha = 1;
      g.fillStyle = '#000';
      if (f.smile > 0.01) {
        g.beginPath();
        g.ellipse(cx, cy + full * mix(2.4, 0.62, f.smile), rx * 1.3, full * 1.05, 0, 0, Math.PI * 2);
        g.fill();
      }
      if (f.sad > 0.01) {
        g.save();
        g.translate(cx, cy);
        g.rotate(s * 0.5 * f.sad);
        g.fillRect(-90, -160, 180, 160 - full * mix(1.2, 0.18, f.sad));
        g.restore();
      }
    }
  }
  if (f.text && f.eyes < 0.99) {
    g.globalAlpha = 1 - f.eyes;
    g.fillStyle = '#fff';
    g.shadowColor = 'rgba(255,255,255,.7)';
    g.shadowBlur = 14 * k;
    g.font = `500 ${f.text.length > 1 ? 230 : 330}px "Schibsted Grotesk", Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(f.text, 256, 272);
    g.shadowBlur = 0;
  }
}

/** One blink every few seconds, at repeatable moments. */
function blinkAt(clock, seed) {
  const n = Math.floor(clock / 3.7);
  const start = n * 3.7 + 0.4 + rng(n * 31 + seed)() * 2.8;
  const k = (clock - start) / 0.18;
  return k > 0 && k < 1 ? Math.abs(1 - 2 * k) * 0.9 + 0.1 : 1;
}

/** Quick glances with rests in between, at repeatable moments. */
function glanceAt(clock, seed) {
  const n = Math.floor(clock / 1.6);
  const spot = (i) => { const r = rng(i * 17 + seed); return r() < 0.35 ? [0, 0] : [(r() - 0.5) * 56, (r() - 0.5) * 30]; };
  const k = Math.min(1, (clock - n * 1.6) / 0.14);
  const [a, b] = [spot(n - 1), spot(n)];
  return [mix(a[0], b[0], k), mix(a[1], b[1], k)];
}

/** Everything the timeline can change on a robot. x, y are stage pixels of the middle of the body. */
export const botState = (o = {}) => ({
  on: 1, x: 960, y: 600, z: 0, s: 1, rx: 0.05, ry: 0, rz: 0,
  hx: 0, hy: 0, hz: 0, // head
  gx: 0, gy: 0, open: 1, smile: 0, sad: 0, size: 1, eyes: 1, text: '', // screen
  armL: 0, armR: 0, armLx: 0, armRx: 0, foreL: 0, foreR: 0, foreLz: 0, foreRz: 0,
  gait: 0, stride: 0, // walking: swing and phase
  air: 0, // pixels above the ground
  wander: 0, grad: 0, ped: 0, shadow: 1, ring: 1, glow: 0.22, idle: 1, ex: 0, seat: 0, seatNo: 0, led: 1, ...o,
});

let seeds = 0;
export class Robot {
  constructor(kit, { ring = RING, face = 512 } = {}) {
    const { mats, robotParts: p } = kit;
    this.seed = ++seeds;
    this.faceSize = face;
    this.colours = ring;
    this.root = new THREE.Group();
    const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

    this.body = group(this.root);
    this.headPivot = group(this.body, 0, 0.78);
    this.head = addBaked(group(this.headPivot, 0, 0.78), p.head, mats);
    this.face = addBaked(group(this.head), p.face, mats);

    this.ringTex = canvasTexture(512, 512);
    this.ringMat = new THREE.MeshPhysicalMaterial({ map: this.ringTex.texture, emissive: 0xffffff, emissiveMap: this.ringTex.texture, emissiveIntensity: 0.22, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35 });
    const ringMesh = new THREE.Mesh(p.ring, this.ringMat);
    ringMesh.position.z = 0.6;
    ringMesh.castShadow = ringMesh.receiveShadow = true;
    this.face.add(ringMesh);

    this.faceTex = canvasTexture(face, face);
    this.screen = new THREE.Mesh(p.screen, new THREE.MeshPhysicalMaterial({ color: 0x050507, roughness: 0.12, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.3, emissive: 0xffffff, emissiveMap: this.faceTex.texture, emissiveIntensity: 1.6 }));
    this.screen.position.z = 0.66;
    this.face.add(this.screen);

    this.cap = addBaked(group(this.head), p.grad, mats);
    this.neck = addBaked(group(this.body), p.neck, mats);
    this.torso = addBaked(group(this.body), p.torso, mats);
    this.leds = [-0.09, 0, 0.09].map((x, i) => {
      const c = ring[(i * 2) % ring.length];
      const led = new THREE.Mesh(p.led, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6 }));
      led.position.set(x, 0.3, 0.465);
      this.torso.add(led);
      return led;
    });
    this.hips = addBaked(group(this.body), p.hips, mats);
    this.arms = [-1, 1].map((side) => {
      const shoulder = addBaked(group(this.body, side * 0.66, 0.3), p.upper[side], mats);
      const fore = addBaked(group(shoulder, side * 0.12, -0.68), p.fore[side], mats);
      return { shoulder, fore, side };
    });
    this.legs = [-1, 1].map((side) => ({ side, leg: addBaked(group(this.body, side * 0.26, -0.76), p.leg[side], mats) }));
    this.stone = new THREE.Mesh(p.stone, mats.stone);
    this.stone.position.y = -2.22;
    this.stone.receiveShadow = true;
    this.root.add(this.stone);
    this.drawnFace = '';
    this.drawnRing = -1;
  }

  /** Poses every joint. Placement on the stage is done by the world. */
  apply(s, clock) {
    const t = clock + this.seed * 1.7;
    const k = s.idle;
    const e = s.ex;
    this.body.position.y = Math.sin(t * 1.4) * 0.02 * k;
    this.headPivot.position.set(0, 0.78 + e * 0.75, 0);
    this.headPivot.rotation.set(s.hx + Math.sin(t * 0.9) * 0.02 * k, s.hy, s.hz + Math.sin(t * 0.7) * 0.02 * k);
    this.face.position.z = e * 1.25;
    this.neck.position.y = e * 0.32;
    this.hips.position.y = -e * 0.42;
    for (const { shoulder, fore, side } of this.arms) {
      const L = side < 0;
      const swing = Math.sin(s.stride + (L ? 0 : Math.PI)) * s.gait * 0.7;
      shoulder.position.x = side * (0.66 + e * 0.85);
      shoulder.rotation.set((L ? s.armLx : s.armRx) + swing + Math.sin(t * 1.4 + side) * 0.05 * k, 0, side * (0.16 + (L ? s.armL : s.armR)));
      fore.rotation.set(-0.35 + (L ? s.foreL : s.foreR) + Math.sin(t * 1.4 + side) * 0.06 * k, 0, side * (L ? s.foreLz : s.foreRz));
    }
    for (const { leg, side } of this.legs) {
      leg.position.y = -0.76 - e * 0.85;
      leg.rotation.x = Math.sin(s.stride + (side < 0 ? Math.PI : 0)) * s.gait;
    }
    this.cap.visible = s.grad > 0.001;
    this.cap.scale.setScalar(Math.max(0.001, s.grad));
    this.stone.visible = s.ped > 0.001;
    this.stone.scale.y = Math.max(0.001, s.ped);
    this.stone.position.y = -1.42 - 0.8 * s.ped - e * 1.35;

    const gz = s.wander > 0.01 ? glanceAt(t, this.seed) : [0, 0];
    const f = { eyes: s.eyes, open: s.open * (s.idle > 0 && s.open > 0.5 ? blinkAt(t, this.seed) : 1), gx: s.gx + gz[0] * s.wander, gy: s.gy + gz[1] * s.wander, size: s.size, smile: s.smile, sad: s.sad, text: s.text };
    const key = Object.values(f).map((v) => (typeof v === 'number' ? v.toFixed(2) : v)).join('|');
    if (key !== this.drawnFace) {
      this.drawnFace = key;
      drawFace(this.faceTex.g, this.faceSize, f);
      this.faceTex.texture.needsUpdate = true;
    }
    if (s.ring !== this.drawnRing) {
      this.drawnRing = s.ring;
      drawRing(this.ringTex.g, this.colours, s.ring);
      this.ringTex.texture.needsUpdate = true;
    }
    this.ringMat.emissiveIntensity = s.glow * (0.35 + 0.65 * s.ring);
    this.leds.forEach((led) => { led.material.emissiveIntensity = 1.6 * s.led; });
  }
}
