import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { W, H, RING, clamp, rng } from './dom.js';

/**
 * The project's own robot (client/src/core/robot/robotScene.js), rebuilt so the deck's timeline can drive it:
 * every pose is plain numbers in `st`, the parts can move apart for the "inside the app" view, and the face can show
 * eyes, a text or any drawing. One canvas covers the stage; `sx`, `sy` place the robot on it in stage pixels.
 */
function ringTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const gradient = g.createConicGradient(-Math.PI * 0.08, 256, 256);
  RING.forEach((colour, i) => gradient.addColorStop(i / RING.length, colour));
  gradient.addColorStop(1, RING[0]);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function fitUvs(geometry, w, h) {
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, (position.getX(i) + w / 2) / w, (position.getY(i) + h / 2) / h);
  return geometry;
}
function frameGeometry([ow, oh, or], [iw, ih, ir], depth, bevel) {
  const s = roundedRect(ow, oh, or);
  s.holes.push(roundedRect(iw, ih, ir));
  return fitUvs(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 14 }), ow, oh);
}
const plateGeometry = (w, h, r) => fitUvs(new THREE.ShapeGeometry(roundedRect(w, h, r), 16), w, h);

function createFace() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let key = '';
  return {
    texture,
    /** eye: 0 closed .. 1 open; lx, ly: gaze -1..1; text replaces the eyes; mix 0..1 fades the content in. */
    draw({ eye, lx, ly, text, mix, smile }) {
      const k = [eye.toFixed(2), lx.toFixed(2), ly.toFixed(2), text, mix.toFixed(2), smile.toFixed(2)].join('|');
      if (k === key) return;
      key = k;
      g.globalAlpha = 1; g.shadowBlur = 0; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
      g.fillStyle = '#fff'; g.shadowColor = 'rgba(255,255,255,.8)'; g.shadowBlur = 18; g.globalAlpha = mix;
      if (text) {
        g.font = `500 ${text.length > 2 ? 150 : 330}px "Schibsted Grotesk", Arial, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(text, 256, 272);
      } else {
        for (const [x, y] of [[196, 262], [316, 252]]) {
          const cx = x + lx * 46, cy = y + ly * 40;
          if (smile > 0.02) {
            // happy eyes: arcs
            g.lineWidth = 20; g.lineCap = 'round'; g.strokeStyle = '#fff';
            g.beginPath(); g.arc(cx, cy + 16, 32, Math.PI * (1.5 - 0.42 * smile), Math.PI * (1.5 + 0.42 * smile)); g.stroke();
          } else {
            g.beginPath(); g.ellipse(cx, cy, 30, 38 * Math.max(0.08, eye), 0, 0, Math.PI * 2); g.fill();
          }
        }
      }
      texture.needsUpdate = true;
    },
  };
}

function createRobot(face) {
  const ceramic = (color, roughness) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.45, clearcoatRoughness: 0.3, envMapIntensity: 0.9 });
  const shell = ceramic(0xeeebe6, 0.38), shellLight = ceramic(0xf8f6f2, 0.34);
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1b1f, roughness: 0.55, metalness: 0.3, envMapIntensity: 0.9 });
  const darker = new THREE.MeshStandardMaterial({ color: 0x0f0f12, roughness: 0.8, envMapIntensity: 0.9 });
  const ringMap = ringTexture();
  const ringMaterial = new THREE.MeshPhysicalMaterial({ map: ringMap, emissive: 0xffffff, emissiveMap: ringMap, emissiveIntensity: 0.22, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35 });
  const screenMaterial = new THREE.MeshPhysicalMaterial({ color: 0x050507, roughness: 0.12, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xffffff, emissiveMap: face.texture, emissiveIntensity: 1.6 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x14b8a6, emissiveIntensity: 0.55, roughness: 0.5 });
  const amber = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.5, roughness: 0.5 });

  const add = (parent, geometry, material, [x, y, z] = [0, 0, 0], rotation) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    if (rotation) m.rotation.set(...rotation);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (parent, [w, h, d], r, material, position) => add(parent, new RoundedBoxGeometry(w, h, d, 5, r), material, position);
  const ball = (parent, r, material, position) => add(parent, new THREE.SphereGeometry(r, 24, 18), material, position);

  const robot = new THREE.Group();
  const rand = rng(9);

  /* head: the face assembly is its own group so it can slide forward */
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  robot.add(headPivot);
  const head = new THREE.Group();
  head.position.y = 0.78;
  headPivot.add(head);
  box(head, [1.5, 1.42, 1.3], 0.2, shell);
  box(head, [1.28, 1.14, 0.9], 0.1, dark, [0.02, 0.1, -0.36]);
  const chip = new THREE.BoxGeometry(1, 0.03, 0.02);
  for (let i = 0; i < 26; i++) {
    const width = 0.04 + rand() * 0.12, x = () => -0.55 + rand() * 1.1;
    add(head, chip, darker, [x(), 0.2 + rand() * 0.48, -0.82]).scale.x = width;
    add(head, chip, darker, [x(), 0.68, -0.2 - rand() * 0.55], [-Math.PI / 2, 0, 0]).scale.x = width;
  }
  const mask = new THREE.Group();
  head.add(mask);
  add(mask, frameGeometry([1.5, 1.44, 0.3], [1.08, 1.02, 0.2], 0.1, 0.03), ringMaterial, [0, 0, 0.6]);
  add(mask, frameGeometry([1.1, 1.04, 0.2], [0.86, 0.8, 0.14], 0.08, 0.025), shellLight, [0, 0, 0.62]);
  add(mask, plateGeometry(0.92, 0.86, 0.15), darker, [0, 0, 0.655]);
  const screen = add(mask, plateGeometry(0.9, 0.84, 0.14), screenMaterial, [0, 0, 0.66]);
  screen.castShadow = screen.receiveShadow = false;
  // seen only when the mask slides off
  const socket = add(head, plateGeometry(1.12, 1.06, 0.2), darker, [0, 0, 0.655]);
  socket.castShadow = false;
  const sideways = [0, 0, Math.PI / 2];
  for (const side of [-1, 1]) {
    add(head, new THREE.CylinderGeometry(0.22, 0.22, 0.14, 40), shell, [side * 0.78, -0.02, -0.12], sideways);
    add(head, new THREE.CylinderGeometry(0.14, 0.14, 0.06, 32), shellLight, [side * 0.87, -0.02, -0.12], sideways);
  }
  add(head, new THREE.TorusGeometry(0.17, 0.022, 10, 30, Math.PI * 1.1), dark, [0.8, -0.32, -0.12], [0, Math.PI / 2, Math.PI * 0.35]);

  /* torso */
  const torso = new THREE.Group();
  robot.add(torso);
  add(torso, new THREE.CylinderGeometry(0.2, 0.24, 0.3, 24), dark, [0, 0.62, 0]);
  box(torso, [1.22, 1.12, 0.92], 0.24, shell);
  box(torso, [1, 0.14, 0.7], 0.06, shellLight, [0, 0.56, 0]);
  [-0.09, 0, 0.09].forEach((x, i) => {
    const colour = RING[(i * 2) % RING.length];
    const led = new THREE.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 1.6 });
    ball(torso, 0.035, led, [x, 0.3, 0.465]).castShadow = false;
  });
  for (const x of [-0.24, 0.24]) {
    box(torso, [0.22, 0.34, 0.06], 0.03, darker, [x, -0.17, 0.44]);
    add(torso, new THREE.TorusGeometry(0.07, 0.022, 8, 20, Math.PI), dark, [x, -0.06, 0.47]);
  }
  box(torso, [0.9, 0.22, 0.7], 0.08, dark, [0, -0.62, 0]);

  const arms = [-1, 1].map((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.66, 0.3, 0);
    torso.add(shoulder);
    ball(shoulder, 0.2, dark);
    box(shoulder, [0.3, 0.58, 0.32], 0.1, shell, [side * 0.1, -0.36, 0]);
    ball(shoulder, 0.13, dark, [side * 0.12, -0.68, 0]);
    const forearm = new THREE.Group();
    forearm.position.set(side * 0.12, -0.68, 0);
    shoulder.add(forearm);
    box(forearm, [0.32, 0.44, 0.34], 0.1, shellLight, [side * 0.04, -0.28, 0.05]);
    box(forearm, [0.1, 0.2, 0.12], 0.04, shellLight, [side * -0.1, -0.48, 0.12]);
    return { shoulder, forearm, side };
  });

  /* legs */
  const legs = new THREE.Group();
  robot.add(legs);
  for (const side of [-1, 1]) {
    ball(legs, 0.12, dark, [side * 0.26, -0.76, 0]);
    box(legs, [0.3, 0.34, 0.3], 0.09, shell, [side * 0.26, -0.98, 0]);
    add(legs, new THREE.CylinderGeometry(0.09, 0.09, 0.1, 16), dark, [side * 0.26, -1.18, 0]);
    box(legs, [0.36, 0.2, 0.5], 0.08, shellLight, [side * 0.27, -1.32, 0.06]);
  }

  /* pedestal: a plain block that can open into a stack of storage drums (the database) */
  const base = new THREE.Group();
  robot.add(base);
  const stone = new THREE.MeshStandardMaterial({ color: 0x2a2928, roughness: 0.9, envMapIntensity: 0.9 });
  const block = add(base, new THREE.BoxGeometry(1.7, 1.6, 1.7), stone, [0, -2.22, 0]);
  block.castShadow = false;
  const drums = new THREE.Group();
  base.add(drums);
  const drumMats = [teal, shellLight, amber];
  const disks = [0, 1, 2].map((i) => {
    const grp = new THREE.Group();
    drums.add(grp);
    add(grp, new THREE.CylinderGeometry(0.72, 0.72, 0.3, 56), dark, [0, 0, 0]);
    add(grp, new THREE.CylinderGeometry(0.735, 0.735, 0.05, 56), drumMats[i], [0, 0.03, 0]).castShadow = false;
    return grp;
  });
  drums.visible = false;

  return { robot, headPivot, head, mask, torso, arms, legs, base, block, drums, disks };
}

function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xfff6ee, 0xd9d2c8, 0.7));
  const key = new THREE.DirectionalLight(0xfff3e6, 1.7);
  key.position.set(-3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 4.4, bottom: -4 });
  key.shadow.bias = -0.0005;
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff0e6, 1.2);
  rim.position.set(4, 2, -4);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffc9a0, 2.2, 6);
  fill.position.set(-3.2, 1.2, 0.6);
  scene.add(fill);
}

export const POSE = {
  sx: 960, sy: 640, px: 170, // where the robot's chest is on the stage, and how many stage pixels one unit is
  ry: -0.42, rx: 0, hy: -0.6, hx: 0.16, hz: 0.22, // body yaw / pitch, head yaw / pitch / roll
  eye: 1, lx: 0, ly: 0, smile: 0, num: 0, mix: 1, // num > 0 shows that number instead of eyes
  fy: 0, // 0 = look at the chest, 1 = the face is exactly at sx, sy (for flying into the screen)
  armL: 0, armR: 0, foreL: 0, foreR: 0, outL: 0, outR: 0, // arm swing (radians), forearm bend, sideways lift
  bounce: 0, idle: 1,
  headUp: 0, maskOut: 0, legsDown: 0, baseDown: 0, baseShow: 1, open: 0, armsOut: 0, // exploded view
  op: 1,
};

export class Robot {
  constructor() {
    const canvas = document.createElement('canvas');
    canvas.className = 'robot';
    this.canvas = canvas;
    this.st = { ...POSE };
    this.ok = false;
    try {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.debug.checkShaderErrors = false;
      renderer.setPixelRatio(1);
      renderer.setSize(W, H, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer = renderer;
      this.scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
      addLights(this.scene);
      this.face = createFace();
      this.parts = createRobot(this.face);
      this.scene.add(this.parts.robot);
      this.camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
      this.ok = true;
    } catch (e) {
      console.warn('WebGL is not available; the robot is hidden.', e);
    }
  }

  /** Compile everything up front so the first appearance does not stutter. */
  warm() {
    if (this.ok) { this.draw(0); this.renderer.compile(this.scene, this.camera); this.draw(0.01); }
  }

  draw(clock) {
    if (!this.ok) return;
    const t = this.st, p = this.parts;
    this.canvas.style.opacity = t.op;
    if (t.op <= 0.002) return;
    const k = t.idle;
    // Perspective camera whose distance gives `px` stage pixels per unit at the robot, shifted so the chest sits at sx, sy.
    const dist = H / 2 / Math.tan((15 * Math.PI) / 180) / t.px;
    this.camera.position.set(0, 0.55 + t.fy * 1.01, dist);
    this.camera.lookAt(0, 0.3 + t.fy * 1.26, 0);
    this.camera.setViewOffset(W, H, W / 2 - t.sx, H / 2 - t.sy, W, H);
    p.robot.position.y = Math.sin(clock * 1.4) * 0.02 * k + t.bounce;
    p.robot.rotation.set(t.rx, t.ry, 0);
    p.headPivot.rotation.set(t.hx + Math.sin(clock * 0.9) * 0.02 * k, t.hy, t.hz + Math.sin(clock * 0.7) * 0.02 * k);
    p.headPivot.position.y = 0.78 + t.headUp;
    p.mask.position.z = t.maskOut;
    for (const { shoulder, forearm, side } of p.arms) {
      const L = side < 0;
      shoulder.position.x = side * (0.66 + t.armsOut);
      shoulder.rotation.set(Math.sin(clock * 1.4 + side) * 0.05 * k + (L ? t.armL : t.armR), 0, side * (0.16 + (L ? t.outL : t.outR)));
      forearm.rotation.x = -0.35 + Math.sin(clock * 1.4 + side) * 0.06 * k + (L ? t.foreL : t.foreR);
    }
    p.legs.position.y = -t.legsDown;
    p.base.position.y = -t.baseDown;
    p.block.visible = t.baseShow > 0.5 && t.open < 0.5;
    p.drums.visible = t.open >= 0.5;
    p.disks.forEach((d, i) => d.position.set(0, -2.6 + i * (0.34 + 0.34 * clamp(t.open - 1, 0, 1)), 0));
    const bt = (clock + 1.1) % 4.3;
    const blink = bt < 0.18 ? Math.abs(1 - bt / 0.09) : 1;
    this.face.draw({ eye: Math.min(t.eye, k ? Math.max(blink, 1 - k) : 1), lx: t.lx, ly: t.ly, text: Math.round(t.num) > 0 ? String(Math.round(t.num)) : '', mix: t.mix, smile: t.smile });
    this.renderer.render(this.scene, this.camera);
  }
}
