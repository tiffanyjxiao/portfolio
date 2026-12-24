// The mirror ball: about 900 little mirrors that can fly apart.
import * as THREE from "three";
import { ROWS, clamp, mix, seeded, smooth } from "./math";
import type { Look } from "./looks";

const FOV = 35;
const TAN = Math.tan((FOV * Math.PI) / 360);
const TOWARD_YOU = new THREE.Vector3(0, 0, 1);

type Mirror = {
  home: THREE.Vector3;
  tilt: THREE.Quaternion;
  normal: THREE.Vector3;
  axis: THREE.Vector3;
  tumble: number;
  a: number;
  b: number;
  /** where it flies to, always out of view */
  to: THREE.Vector3;
  /** 0 for the mirrors facing you, which leave first; 1 for the back of the ball */
  late: number;
};

export class Ball {
  readonly canvas = document.createElement("canvas");
  readonly mirrors: Mirror[];
  readonly turn = new THREE.Quaternion();
  /** camera distance, in ball radii */
  dist = 10;
  private renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
  private group = new THREE.Group();
  private tiles: THREE.InstancedMesh;
  private core: THREE.Mesh;
  private rooms = new Map<Look["room"], THREE.Texture>();
  private pmrem = new THREE.PMREMGenerator(this.renderer);
  private reach = 1;
  private at = new THREE.Object3D();
  private v = new THREE.Vector3();
  private w = new THREE.Vector3();
  private q = new THREE.Quaternion();
  private euler = new THREE.Euler();

  constructor() {
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.mirrors = makeMirrors();
    const size = (Math.PI / ROWS) * 0.9;
    this.tiles = new THREE.InstancedMesh(
      new THREE.BoxGeometry(size, size, 0.011),
      new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.07 }),
      this.mirrors.length,
    );
    this.tiles.frustumCulled = false;
    this.core = new THREE.Mesh(
      new THREE.SphereGeometry(0.985, 48, 32),
      new THREE.MeshStandardMaterial({ color: 0x0b1414, metalness: 0.6, roughness: 0.6 }),
    );
    this.group.add(this.tiles, this.core);
    this.scene.add(this.group);
  }

  setLook(room: Look["room"]) {
    if (!this.rooms.has(room)) this.rooms.set(room, this.makeRoom(room));
    this.scene.environment = this.rooms.get(room)!;
    this.renderer.toneMappingExposure = room.exposure;
  }

  resize(w: number, h: number, radius: number) {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.dist = h / 2 / radius / TAN;
    this.reach = Math.hypot(w, h) / 2 / radius;
    this.camera.aspect = w / h;
    this.camera.position.z = this.dist;
    this.camera.far = this.dist + 40;
    this.camera.updateProjectionMatrix();
  }

  pose(spin: number, tilt: number) {
    return this.turn.setFromEuler(this.euler.set(tilt, spin, 0.06));
  }

  /** Plan the opening from how the ball is turned now, so it always opens toward you. */
  aim() {
    for (const m of this.mirrors) {
      this.v.copy(m.home).applyQuaternion(this.turn);
      m.late = (1 - this.v.z) / 2;
      const angle = Math.atan2(this.v.y, this.v.x) + (m.a - 0.5) * 0.5;
      const out = this.reach * (1.25 + m.a * 0.6);
      m.to.set(Math.cos(angle) * out, Math.sin(angle) * out, mix(0.1, 0.75, m.b) * this.dist);
    }
  }

  render(open: number, zoom: number, y: number, time: number) {
    const { at, v, w, q } = this;
    this.group.position.y = y;
    this.core.visible = open < 0.02;
    this.core.scale.setScalar(zoom);
    this.mirrors.forEach((m, i) => {
      const t = clamp((open - m.late * 0.42) / 0.58);
      const e = smooth(t) * (0.35 + 0.65 * t);
      v.copy(m.home).applyQuaternion(this.turn).multiplyScalar(zoom);
      at.quaternion.copy(this.turn).multiply(m.tilt);
      if (e > 0) {
        w.copy(m.to);
        w.y -= y;
        w.applyAxisAngle(TOWARD_YOU, (1 - e) * 1.1); // swirl the way the ball was turning
        v.lerp(w, e);
        at.quaternion.premultiply(q.setFromAxisAngle(m.axis, e * m.tumble + (time / 2600) * e * (0.4 + m.b)));
      }
      at.position.copy(v);
      at.scale.setScalar(zoom);
      at.updateMatrix();
      this.tiles.setMatrixAt(i, at.matrix);
    });
    this.tiles.instanceMatrix.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }

  /** A small pretend room for the mirrors to reflect. */
  private makeRoom(room: Look["room"]) {
    const scene = new THREE.Scene();
    const sphere = new THREE.SphereGeometry(20, 32, 24);
    const [top, middle, bottom] = [room.top, room.middle, room.bottom].map((c) => new THREE.Color(c));
    const spots = sphere.attributes.position;
    const colors: number[] = [];
    for (let i = 0; i < spots.count; i++) {
      const h = spots.getY(i) / 20;
      const c = middle.clone().lerp(h > 0 ? top : bottom, Math.min(1, Math.abs(h) * 1.2));
      colors.push(c.r, c.g, c.b);
    }
    sphere.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    scene.add(new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    for (const [color, brightness, x, y, z, size] of room.lamps) {
      const lamp = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size * 1.3),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(brightness), side: THREE.DoubleSide }),
      );
      lamp.position.set(x, y, z);
      lamp.lookAt(0, 0, 0);
      scene.add(lamp);
    }
    return this.pmrem.fromScene(scene, 0.01).texture;
  }

  dispose() {
    this.rooms.forEach((t) => t.dispose());
    this.pmrem.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}

function makeMirrors(): Mirror[] {
  const random = seeded(77);
  const at = new THREE.Object3D();
  const mirrors: Mirror[] = [];
  for (let i = 0; i < ROWS; i++) {
    const lat = ((i + 0.5) / ROWS - 0.5) * Math.PI;
    const n = Math.max(5, Math.round(Math.cos(lat) * ROWS * 2));
    for (let j = 0; j < n; j++) {
      const lon = ((j + (i % 2) * 0.5) / n) * Math.PI * 2;
      const home = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
      at.position.copy(home);
      at.lookAt(home.clone().multiplyScalar(2));
      at.rotateX((random() - 0.5) * 0.13); // glued on by hand
      at.rotateY((random() - 0.5) * 0.13);
      mirrors.push({
        home,
        tilt: at.quaternion.clone(),
        normal: TOWARD_YOU.clone().applyQuaternion(at.quaternion),
        axis: new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
        tumble: 2 + random() * 7,
        a: random(),
        b: random(),
        to: new THREE.Vector3(),
        late: 0,
      });
    }
  }
  return mirrors;
}
