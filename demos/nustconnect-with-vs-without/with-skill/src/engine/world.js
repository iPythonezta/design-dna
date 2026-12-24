// The 3D layer: one fixed camera, everything placed in stage pixels so 3D and page elements line up exactly.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createKit, Robot, botState, RING } from './robot.js';
import { Car, carState, Calculator, calcState } from './props.js';

const DIST = 11.6; // the landing page's camera distance
const HALF = Math.tan((15 * Math.PI) / 180);
/** Stage pixels per 3D unit at depth z. At z = 0 the robot has the size it has on the landing page. */
export const unit = (z = 0) => 1080 / (2 * (DIST - z) * HALF);
export const K = unit(0);
/** Body position (stage y) for a robot of size s whose feet stand on `ground`. */
export const stand = (ground, s = 1) => ground - 1.42 * s * K;

/** Every 3D value the timeline can change. */
export const S = {
  bot: botState({ s: 7.6 }),
  ak: botState({ on: 0, text: 'AK', eyes: 0 }),
  am: botState({ on: 0, text: 'AM', eyes: 0 }),
  br: botState({ on: 0, text: 'BR', eyes: 0 }),
  za: botState({ on: 0, text: 'ZA', eyes: 0 }),
  car: carState(),
  calc: calcState(),
  gl: { alpha: 1 },
};

const RINGS = {
  ak: ['#f59e0b', '#fde3ae', '#f7f5f1', '#fde3ae'],
  am: ['#14b8a6', '#cdece6', '#5fe3d3', '#cdece6'],
  br: ['#5d5952', '#c9c4b9', '#a29d92', '#e3dfd6'],
  za: ['#0c6a62', '#5fe3d3', '#fde3ae', '#14b8a6'],
};

function blobTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  r.addColorStop(0, 'rgba(20,20,20,.42)');
  r.addColorStop(0.55, 'rgba(20,20,20,.16)');
  r.addColorStop(1, 'rgba(20,20,20,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 60);
    this.camera.position.z = DIST;
    this.camera.updateMatrixWorld();

    this.scene.add(new THREE.HemisphereLight(0xfff6ee, 0xd9d2c8, 0.7));
    this.key = new THREE.DirectionalLight(0xfff3e6, 1.7);
    this.key.position.set(-3, 5, 4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    Object.assign(this.key.shadow.camera, { left: -6.5, right: 6.5, top: 5, bottom: -5, near: -4, far: 16 });
    this.key.shadow.bias = -0.0006;
    this.key.shadow.radius = 5;
    this.scene.add(this.key);
    const rim = new THREE.DirectionalLight(0xfff0e6, 1.2);
    rim.position.set(4, 2, -4);
    this.scene.add(rim);
    this.fill = new THREE.PointLight(0xffc9a0, 2.2, 6);
    this.scene.add(this.fill);

    const kit = createKit();
    const blob = new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, toneMapped: false });
    const shadow = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blob.clone()); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; this.scene.add(m); return m; };
    this.robots = {};
    for (const id of ['bot', 'ak', 'am', 'br', 'za']) {
      const r = new Robot(kit, id === 'bot' ? { ring: RING, face: 1024 } : { ring: RINGS[id], face: 512 });
      r.blob = shadow();
      this.scene.add(r.root);
      this.robots[id] = r;
    }
    this.car = new Car(kit);
    this.car.blob = shadow();
    this.scene.add(this.car.root);
    this.calc = new Calculator(kit);
    this.calc.blob = shadow();
    this.scene.add(this.calc.root);
    this.v = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), q0: new THREE.Quaternion() };
    this.blank = false;
  }

  place(obj, px, py, z) {
    const k = unit(z);
    obj.position.set((px - 960) / k, (540 - py) / k, z);
  }

  /** Stage position of a point that belongs to a 3D object, for labels and handoffs. */
  project(obj, x = 0, y = 0, z = 0) {
    obj.updateWorldMatrix(true, false);
    const p = new THREE.Vector3(x, y, z).applyMatrix4(obj.matrixWorld).project(this.camera);
    return { x: 960 + p.x * 960, y: 540 - p.y * 540 };
  }

  fit(scale) {
    this.renderer.setPixelRatio(Math.min(2, Math.max(0.25, scale * window.devicePixelRatio)));
    this.renderer.setSize(1920, 1080, false);
    this.blank = false;
  }

  pose(clock) {
    const { v } = this;
    const c = S.car;
    this.car.root.visible = c.on > 0;
    this.car.blob.visible = c.on > 0 && c.shadow > 0;
    if (c.on) {
      this.place(this.car.root, c.x, c.y, c.z);
      this.car.root.scale.setScalar(c.s);
      this.car.root.rotation.set(c.rx, c.ry, c.rz);
      this.car.apply(c, clock);
      this.car.blob.position.copy(this.car.root.position);
      this.car.blob.scale.set(5.4 * c.s * Math.cos(c.ry) + 0.8, 2.9 * c.s, 1);
      this.car.blob.material.opacity = c.shadow;
      this.car.root.updateMatrixWorld(true);
    }
    for (const id in this.robots) {
      const r = this.robots[id];
      const s = S[id];
      r.root.visible = s.on > 0;
      r.blob.visible = s.on > 0 && s.shadow > 0.01 && s.ped < 0.01 && s.seat < 0.5;
      if (!s.on) continue;
      r.apply(s, clock);
      this.place(r.root, s.x, s.y - s.air, s.z);
      r.root.scale.setScalar(s.s);
      r.root.rotation.set(s.rx, s.ry, s.rz);
      if (r.blob.visible) {
        this.place(r.blob, s.x, s.y + 1.4 * s.s * K, s.z);
        const spread = Math.max(0.3, 1 - s.air / 500);
        r.blob.scale.set(2.1 * s.s * spread, 1.5 * s.s * spread, 1);
        r.blob.material.opacity = s.shadow * spread;
      }
      if (s.seat > 0) {
        // Between its own place and a seat in the car.
        this.car.seats[s.seatNo].matrixWorld.decompose(v.p, v.q, v.s);
        r.root.position.lerp(v.p, s.seat);
        v.q0.setFromEuler(r.root.rotation);
        r.root.quaternion.copy(v.q0.slerp(v.q, s.seat));
        r.root.scale.setScalar(s.s + (v.s.x - s.s) * s.seat);
      }
    }
    const b = this.robots.bot.root.position;
    this.fill.position.set(b.x - 3.2 * S.bot.s, b.y + 1.2 * S.bot.s, b.z + 0.6);

    const n = S.calc;
    this.calc.root.visible = n.on > 0;
    this.calc.blob.visible = n.on > 0 && n.shadow > 0.01;
    if (n.on) {
      this.calc.apply(n);
      this.place(this.calc.root, n.x, n.y, n.z);
      this.calc.root.scale.setScalar(n.s);
      this.calc.root.rotation.set(n.rx, n.ry, n.rz);
      if (this.calc.blob.visible) {
        this.place(this.calc.blob, n.x, n.ground, n.z);
        this.calc.blob.scale.set(1.9 * n.s, 0.9 * n.s, 1);
        this.calc.blob.material.opacity = n.shadow;
      }
    }
  }

  render(clock) {
    this.pose(clock);
    const any = S.gl.alpha > 0.001 && (S.car.on || S.calc.on || Object.keys(this.robots).some((id) => S[id].on));
    this.canvas.style.opacity = S.gl.alpha;
    if (!any) {
      if (!this.blank) { this.renderer.clear(); this.blank = true; }
      return;
    }
    this.blank = false;
    this.renderer.render(this.scene, this.camera);
  }

  /** Draws everything once with all objects visible, so no shader is compiled during the talk. */
  warm() {
    const saved = Object.fromEntries(Object.entries(S).map(([k, s]) => [k, s.on]));
    for (const s of Object.values(S)) if ('on' in s) s.on = 1;
    this.pose(0);
    this.robots.bot.stone.visible = this.robots.am.cap.visible = true;
    this.renderer.render(this.scene, this.camera);
    for (const [k, s] of Object.entries(S)) if ('on' in s) s.on = saved[k];
  }
}
