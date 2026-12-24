// The light on the wall. Each spot is one mirror's reflection, worked out per pixel:
// the mirror that lights a point on the wall is the one facing halfway between the lamp and that point.
import * as THREE from "three";
import { ROWS } from "./math";
import type { Look } from "./looks";

/** Size of the spots. 1 is roughly true to life for this ball and wall. */
const SPOT_SIZE = 0.74;

const lamps = [
  [0.85, 0.4, -0.35],
  [-0.82, 0.3, -0.45],
  [0.15, 0.75, -0.65],
  [-0.3, -0.55, -0.6],
  [0.5, 0.1, -0.8], // this one throws the finest specks
].map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize());

const fragment = /* glsl */ `
precision highp float;
uniform vec2 res, center;
uniform vec4 quiet;             // an ellipse kept darker, so text on top stays readable
uniform float hush, radius, dist, gain, blur, burst, prism, pale, shade, soft;
uniform mat3 turn;
uniform vec3 lamp[5], color[5];
const float PI = 3.14159265, ROWS = ${ROWS}.;

float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31 + p.y); }

// crisp spots are square like the mirrors, blurry ones go round
float spot(vec2 o, float size, float softness) {
  vec2 q = abs(o) / size; q.x /= 1. + blur * 3.;
  float n = mix(4., 2., smoothstep(.35, .8, softness));
  float e = pow(pow(q.x, n) + pow(q.y, n), 1. / n);
  return smoothstep(1. + softness, 1. - softness, e);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec3 eye = vec3((res * .5 - center) / radius, dist), ray = vec3((px - center) / radius - eye.xy, -dist);
  vec3 wall = eye + ray * ((dist + 4.6) / dist); wall.z += dot(wall.xy, wall.xy) * .012;
  float far = length(wall); vec3 toWall = turn * (wall / far);
  vec3 sum = vec3(0.); float step = PI / ROWS;

  for (int i = 0; i < 5; i++) {
    vec3 l = turn * lamp[i], h = normalize(l + toWall);
    // which mirror is it?
    float lat = asin(clamp(h.y, -1., 1.)), row = floor((lat / PI + .5) * ROWS), rowLat = ((row + .5) / ROWS - .5) * PI;
    float n = max(5., floor(cos(rowLat) * ROWS * 2. + .5)), odd = mod(row, 2.) * .5;
    float lon = atan(h.z, h.x) / (2. * PI) * n - odd, cell = floor(lon + .5);
    vec2 key = vec2(mod(cell, n) + float(i) * 61., row + 3.);
    float a = hash(key), b = hash(key + 17.7), c = hash(key + 41.3), f = hash(key + 73.1);
    // glued on a little crooked, so the spots scatter
    float tLat = rowLat + (b - .5) * step * .56, tLon = (cell + odd + (a - .5) * .56) / n * 2. * PI;
    vec3 normal = vec3(cos(tLat) * cos(tLon), sin(tLat), cos(tLat) * sin(tLon));
    float facing = dot(normal, l); vec3 beam = 2. * facing * normal - l;
    vec3 e1 = normalize(cross(vec3(0., 1., 0.) + normal * .001, beam)), e2 = cross(beam, e1), miss = toWall - beam;
    vec2 o = vec2(dot(miss, e1), dot(miss, e2));
    float an = (f - .5) * 1.5; o = mat2(cos(an), -sin(an), sin(an), cos(an)) * o; o.y *= .8 + .5 * b;

    float size = (.115 / far + .004) * (.5 + 1.05 * c * c) * soft * (i == 4 ? .42 : 1.);
    float softness = clamp(.3 + .07 * far * b * b + .35 * (1. - c) + blur * .4, .3, .98);
    float bright = (f * f * 1.3 + .07) / (1. + blur * .55) * smoothstep(.02, .12, a) * smoothstep(.28, .5, facing);
    float split = prism * size * (.25 + a * .6);
    vec3 s = vec3(spot(o - vec2(split, 0.), size, softness), spot(o, size, softness), spot(o + vec2(split, 0.), size, softness));
    float halo = exp(-dot(o, o) / (size * size * 6.)) * .16;
    float edge = smoothstep(.5, .34, max(abs(lon - cell), abs(lat - rowLat) / step));
    sum += color[i] * (s + halo) * edge * bright * 26. / (far * far + 8.);
  }

  sum *= gain * (.93 + .14 * hash(px));
  vec2 q = (px - quiet.xy) / quiet.zw; sum *= 1. - hush * exp(-dot(q, q));
  float r = length(px - center) / radius;
  sum += burst * (color[0] * .9 + .1) * (exp(-r * r * .16) * 1.1 + exp(-r * .55) * .45);
  sum = 1. - exp(-sum * 1.25);
  float top = max(sum.r, max(sum.g, sum.b)); sum = mix(sum, vec3(top), pale);
  vec2 v = (px / res - .5) * 2.;
  gl_FragColor = vec4(sum, clamp(max(top, shade * smoothstep(.5, 1.9, dot(v, v))), 0., 1.));
}`;

export class Light {
  readonly canvas = document.createElement("canvas");
  readonly uniforms = {
    res: { value: new THREE.Vector2() },
    center: { value: new THREE.Vector2() },
    quiet: { value: new THREE.Vector4(1, 1, 1, 1) },
    hush: { value: 0 },
    radius: { value: 100 },
    dist: { value: 10 },
    turn: { value: new THREE.Matrix3() },
    lamp: { value: lamps },
    color: { value: lamps.map(() => new THREE.Color()) },
    gain: { value: 0 },
    blur: { value: 0 },
    burst: { value: 0 },
    prism: { value: 0 },
    pale: { value: 0 },
    shade: { value: 0 },
    soft: { value: SPOT_SIZE },
  };
  private renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true });
  private scene = new THREE.Scene();
  private camera = new THREE.Camera();
  private goal = lamps.map(() => new THREE.Color());
  private matrix = new THREE.Matrix4();
  private look?: Look["light"];

  constructor() {
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: "void main() { gl_Position = vec4(position.xy, 0., 1.); }",
      fragmentShader: fragment,
      transparent: true,
      depthTest: false,
      blending: THREE.NoBlending,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    this.scene.add(quad);
  }

  setLook(look: Look["light"], now: boolean) {
    this.look = look;
    this.goal.forEach((c, i) => c.set(look.colors[i % 4]));
    if (now) {
      this.uniforms.color.value.forEach((c, i) => c.copy(this.goal[i]));
      for (const k of ["gain", "prism", "pale", "shade"] as const) this.uniforms[k].value = look[k];
    }
  }

  resize(w: number, h: number, radius: number, dist: number, centerY: number, phone: boolean) {
    this.renderer.setSize(w, h, false); // one sample per CSS pixel is plenty for soft light
    const u = this.uniforms;
    u.res.value.set(w, h);
    u.center.value.set(w / 2, h - centerY);
    u.radius.value = radius;
    u.dist.value = dist;
    u.soft.value = SPOT_SIZE * (phone ? 1.12 : 1);
  }

  /** `reading` runs from 0 on the landing to 1 on the page; `speed` is how fast the ball turns. */
  render(turn: THREE.Quaternion, reading: number, speed: number, burst: number, now: boolean) {
    const u = this.uniforms;
    const look = this.look!;
    const ease = (from: number, to: number, k: number) => (now ? to : from + (to - from) * k);
    const level = 1 + (look.reading - 1) * reading;
    u.color.value.forEach((c, i) => c.lerp(this.goal[i], now ? 1 : 0.06));
    u.gain.value = ease(u.gain.value, look.gain * level, 0.08);
    u.shade.value = ease(u.shade.value, look.shade * level, 0.06);
    u.prism.value = ease(u.prism.value, look.prism, 0.06);
    u.pale.value = ease(u.pale.value, look.pale, 0.08);
    u.blur.value = ease(u.blur.value, Math.min(speed * 0.05, 1.6), 0.2);
    u.burst.value = burst * look.burst;
    u.turn.value.setFromMatrix4(this.matrix.makeRotationFromQuaternion(turn)).transpose();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}
