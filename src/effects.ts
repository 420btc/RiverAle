import * as T from 'three';
import { R, rnd, scene, canvas } from './core';

// partículas
function cloud(n, size, op) {
  const q = new T.BufferGeometry(),
    p = new Float32Array(n * 3);
  q.setAttribute('position', new T.BufferAttribute(p, 3));
  const [c, x] = canvas(32);
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(16, 16, 14, 0, 7);
  x.fill();
  const o = new T.Points(
    q,
    new T.PointsMaterial({
      map: new T.CanvasTexture(c),
      size,
      transparent: true,
      opacity: op,
      depthWrite: false,
    }),
  );
  o.frustumCulled = false;
  o.renderOrder = 3;
  scene.add(o);
  return { p, q, v: [] };
}
const snow = cloud(700, 0.15, 0.85),
  spray = cloud(500, 0.2, 0.95);
for (let i = 0; i < 700; i++) snow.p.set([rnd(-25, 25), rnd(0, 18), rnd(-25, 25)], i * 3);
spray.p.fill(-9);
let si = 0;
function burst(x, z, vx, vz, n, s, y = 0.1) {
  while (n--) {
    spray.p.set([x, y, z], si * 3);
    spray.v[si] = [vx + rnd(-s, s), rnd(0.5, 2.5), vz + rnd(-s, s), rnd(0.4, 0.9)];
    si = (si + 1) % 500;
  }
}

const [gc, gx] = canvas(32),
  gr = gx.createLinearGradient(0, 0, 32, 0);
gr.addColorStop(0, 'rgba(255,255,255,0)');
gr.addColorStop(0.5, '#fff');
gr.addColorStop(1, 'rgba(255,255,255,0)');
gx.fillStyle = gr;
gx.fillRect(0, 0, 32, 32);
const MAX = 16000;
function ribbon(half, color, opacity, map, order) {
  const a = new T.BufferAttribute(new Float32Array(MAX * 18), 3),
    uv = new Float32Array(MAX * 12),
    q = new T.BufferGeometry();
  for (let i = 0; i < MAX; i++) uv.set([0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0], i * 12);
  q.setAttribute('position', a);
  q.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const m = new T.Mesh(
    q,
    new T.MeshBasicMaterial({
      color,
      opacity,
      map,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = order;
  scene.add(m);
  return { a, half };
}
const halo = ribbon(0.17, 0x9fc4ff, 0.42, new T.CanvasTexture(gc), 2),
  line = ribbon(0.018, 0xfbf8ff, 0.95, null, 3);
const [dc, dg] = canvas(32);
dg.fillStyle = '#fff';
dg.beginPath();
dg.arc(16, 16, 13, 0, 7);
dg.fill();
const dotTex = new T.CanvasTexture(dc);
function dots(n, size, color, opacity, blending = T.NormalBlending) {
  const a = new T.BufferAttribute(new Float32Array(n * 3).fill(-9), 3),
    q = new T.BufferGeometry();
  q.setAttribute('position', a);
  const o = new T.Points(
    q,
    new T.PointsMaterial({
      map: dotTex,
      size,
      color,
      opacity,
      blending,
      transparent: true,
      depthWrite: false,
    }),
  );
  o.frustumCulled = false;
  o.renderOrder = 4;
  scene.add(o);
  let i = 0;
  return {
    m: o.material,
    add(x, z) {
      a.array.set([x, 0.04, z], i * 3);
      i = (i + 1) % n;
      a.needsUpdate = true;
    },
  };
}
const flakes = dots(9000, 0.15, 0xeef0ff, 0.85),
  glints = [
    dots(700, 0.34, 0xbfe8ff, 1, T.AdditiveBlending),
    dots(700, 0.34, 0xffc8ec, 1, T.AdditiveBlending),
  ];
let ti = 0;
function mark(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz) || 1,
    nx = -dz / len,
    nz = dx / len;
  for (const [r, y] of [
    [halo, 0.01],
    [line, 0.018],
  ]) {
    const X = nx * r.half,
      Z = nz * r.half;
    r.a.array.set(
      [
        a[0] + X,
        y,
        a[1] + Z,
        a[0] - X,
        y,
        a[1] - Z,
        b[0] + X,
        y,
        b[1] + Z,
        b[0] + X,
        y,
        b[1] + Z,
        a[0] - X,
        y,
        a[1] - Z,
        b[0] - X,
        y,
        b[1] - Z,
      ],
      ti * 18,
    );
  }
  ti = (ti + 1) % MAX;
  for (let k = 0; k < 2; k++)
    if (R() < 0.6) {
      const o = (R() - 0.5) * (R() + 0.15),
        f = R();
      flakes.add(a[0] + dx * f + nx * o, a[1] + dz * f + nz * o);
    }
  if (R() < 0.1) glints[(R() * 2) | 0].add(b[0] + rnd(-0.35, 0.35), b[1] + rnd(-0.35, 0.35));
}

export { snow, spray, burst, halo, line, flakes, glints, mark, ti };
