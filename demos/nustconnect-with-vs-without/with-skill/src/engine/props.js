// Things that belong to the story, built from the robot's own materials: the shared car and the calculator.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Bake, addBaked, canvasTexture, frameGeometry, plateGeometry, RING } from './robot.js';

/* ---------- car: nose towards +x, about 4.2 units long, wheels on y = 0 */
export const carState = (o = {}) => ({ on: 0, x: 960, y: 860, z: 0, s: 1, rx: 0, ry: 0, rz: 0, roll: 0, bob: 1, shadow: 1, ...o });
const WHEEL = 0.4;

export class Car {
  constructor(kit) {
    const { mats } = kit;
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);

    const b = new Bake()
      .box('shell', [4.2, 0.66, 2.1], 0.28, [0, 0.74, 0])
      .box('light', [1.15, 0.16, 1.86], 0.07, [1.28, 1.08, 0]) // bonnet
      .box('light', [0.46, 0.16, 1.86], 0.07, [-1.8, 1.08, 0]) // boot
      .box('darker', [2.36, 0.12, 1.72], 0.05, [-0.4, 1.05, 0]) // open cabin
      .box('dark', [0.2, 0.42, 1.6], 0.08, [-1.5, 1.22, 0]) // back rest
      .box('dark', [0.16, 0.34, 1.5], 0.07, [-0.22, 1.16, 0])
      .box('dark', [0.2, 0.2, 1.7], 0.08, [2.06, 0.55, 0]) // bumpers
      .box('dark', [0.2, 0.2, 1.7], 0.08, [-2.06, 0.55, 0])
      .add('dark', frameGeometry([1.8, 0.52, 0.12], [1.66, 0.38, 0.08], 0.05, 0.015), [0.98, 1.36, 0], [0, Math.PI / 2, 0]); // windscreen frame
    for (const z of [-0.62, 0.62]) b.cyl('light', 0.17, 0.17, 0.3, [1.98, 0.82, z], [0, 0, Math.PI / 2]);
    for (const z of [-1.0, 1.0]) for (const x of [-1.3, 1.3]) b.cyl('darker', 0.46, 0.46, 0.12, [x, 0.46, z], [Math.PI / 2, 0, 0], 40);
    addBaked(this.body, b.done(), mats);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.38), new THREE.MeshStandardMaterial({ color: 0xcdece6, transparent: true, opacity: 0.28, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
    glass.position.set(1.0, 1.36, 0);
    glass.rotation.y = Math.PI / 2;
    this.body.add(glass);

    // The ring's teal-to-amber gradient runs along the side.
    const { g, texture } = canvasTexture(512, 8);
    const grad = g.createLinearGradient(0, 0, 512, 0);
    [RING[3], RING[2], RING[1], RING[0]].forEach((c, i) => grad.addColorStop(i / 3, c));
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 8);
    texture.needsUpdate = true;
    const stripe = new THREE.Mesh(new RoundedBoxGeometry(4.23, 0.1, 2.13, 4, 0.05), new THREE.MeshPhysicalMaterial({ map: texture, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.2, roughness: 0.5, clearcoat: 0.3 }));
    stripe.position.y = 0.72;
    this.body.add(stripe);
    const lamp = new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff0cc, emissiveIntensity: 1.1 });
    for (const z of [-0.62, 0.62]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), lamp); m.position.set(2.12, 0.82, z); m.scale.x = 0.4; this.body.add(m); }
    const plate = canvasTexture(256, 72);
    plate.g.fillStyle = '#f7f5f1'; plate.g.fillRect(0, 0, 256, 72);
    plate.g.fillStyle = '#141414'; plate.g.font = '500 50px "IBM Plex Mono", monospace'; plate.g.textAlign = 'center'; plate.g.textBaseline = 'middle'; plate.g.fillText('CS 344', 128, 39);
    const plateMesh = new THREE.Mesh(plateGeometry(0.62, 0.18, 0.03), new THREE.MeshStandardMaterial({ map: plate.texture, roughness: 0.6 }));
    plateMesh.position.set(2.175, 0.55, 0); plateMesh.rotation.y = Math.PI / 2;
    this.body.add(plateMesh);

    const wheel = new Bake().cyl('dark', WHEEL, WHEEL, 0.3, [0, 0, 0], [Math.PI / 2, 0, 0], 40).cyl('light', 0.24, 0.24, 0.32, [0, 0, 0], [Math.PI / 2, 0, 0], 32).box('dark', [0.36, 0.07, 0.33], 0.02).box('dark', [0.07, 0.36, 0.33], 0.02).done();
    this.wheels = [-1.3, 1.3].flatMap((x) => [-0.98, 0.98].map((z) => { const w = addBaked(new THREE.Group(), wheel, mats); w.position.set(x, WHEEL, z); this.root.add(w); return w; }));

    // Seats: driver, front passenger, two in the back. Robots sit at half size, facing the nose.
    this.seats = [[0.36, 0.44], [0.36, -0.44], [-0.98, 0.44], [-0.98, -0.44]].map(([x, z]) => { const a = new THREE.Object3D(); a.position.set(x, 1.2, z); a.rotation.y = Math.PI / 2; a.scale.setScalar(0.54); this.body.add(a); return a; });
  }

  apply(s, clock) {
    this.body.position.y = -0.05 + Math.sin(clock * 9) * 0.012 * s.bob;
    this.body.rotation.z = Math.sin(clock * 5.3) * 0.006 * s.bob;
    for (const w of this.wheels) w.rotation.z = -s.roll;
  }
}

/* ---------- calculator: 1.15 x 2.1 units, screen on +z, the owner's mark on the back */
export const calcState = (o = {}) => ({ on: 0, x: 960, y: 540, z: 0.6, s: 1, rx: 0, ry: 0, rz: 0, expr: '', res: '0', mark: 0, press: 0, shadow: 0, ground: 900, ...o });

export class Calculator {
  constructor(kit) {
    const { mats } = kit;
    this.root = new THREE.Group();
    const keysPale = new Bake();
    const b = new Bake()
      .box('dark', [1.15, 2.1, 0.2], 0.09)
      .box('darker', [1.0, 0.62, 0.05], 0.03, [0, 0.64, 0.1])
      .box('darker', [0.42, 0.13, 0.03], 0.02, [0.24, 0.89, 0.12]); // solar strip
    const cols = 5;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < cols; c++) {
        const top = r < 2;
        const w = 0.155;
        const x = -0.4 + c * 0.2;
        const y = 0.17 - r * 0.205;
        const mat = r === 3 && c > 2 ? 'amber' : r === 5 && c === 4 ? 'teal' : top ? 'darker' : 'light';
        keysPale.box(mat, [w, top ? 0.1 : 0.14, 0.06], 0.028, [x, y, 0.115]);
      }
    }
    addBaked(this.root, b.done(), mats);
    addBaked(this.root, keysPale.done(), mats);

    this.lcd = canvasTexture(768, 384);
    const lcd = new THREE.Mesh(plateGeometry(0.88, 0.44, 0.03), new THREE.MeshBasicMaterial({ map: this.lcd.texture, toneMapped: false }));
    lcd.position.set(0, 0.6, 0.131);
    this.root.add(lcd);

    // Back: "NC" scratched in by hand. It fades in with `mark`.
    this.back = canvasTexture(512, 512);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: this.back.texture, transparent: true, toneMapped: false }));
    back.position.set(0, 0.2, -0.102);
    back.rotation.y = Math.PI;
    this.root.add(back);
    const g = this.back.g;
    g.clearRect(0, 0, 512, 512);
    g.lineCap = g.lineJoin = 'round';
    const scratch = (width, colour, dx) => {
      g.strokeStyle = colour; g.lineWidth = width;
      g.beginPath();
      g.moveTo(110 + dx, 360); g.lineTo(122 + dx, 158); g.lineTo(214 + dx, 352); g.lineTo(226 + dx, 150);
      g.moveTo(398 + dx, 196); g.bezierCurveTo(352 + dx, 132, 276 + dx, 168, 276 + dx, 258); g.bezierCurveTo(276 + dx, 350, 356 + dx, 378, 404 + dx, 318);
      g.stroke();
    };
    scratch(20, '#e9e4d9', 0);
    scratch(5, '#8b857a', 7);
    this.back.texture.needsUpdate = true;
    this.shown = '';
  }

  apply(s) {
    const key = `${s.expr}|${s.res}`;
    if (key === this.shown) return;
    this.shown = key;
    const { g, texture } = this.lcd;
    g.fillStyle = '#c3cfbd';
    g.fillRect(0, 0, 768, 384);
    g.fillStyle = '#0a100b';
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    const small = Math.min(112, Math.floor(700 / (0.6 * Math.max(1, s.expr.length))));
    g.strokeStyle = g.fillStyle;
    g.lineWidth = 5;
    const write = (text, x, y) => { g.fillText(text, x, y); g.strokeText(text, x, y); };
    g.font = `500 ${small}px "IBM Plex Mono", monospace`;
    write(s.expr, 34, 118);
    g.textAlign = 'right';
    const big = s.res.length > 6 ? 150 : 190;
    g.font = `500 ${big}px "IBM Plex Mono", monospace`;
    write(s.res, 736, 334);
    texture.needsUpdate = true;
  }
}
