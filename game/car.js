// The buildable car: model, paint, and driving physics.
import { THREE, C, mat, mesh, box, ball, cyl, limb, glow, inkM } from './kit.js';
import { bake } from './world.js';
export const PARTS = ['w1', 'w2', 'w3', 'w4', 'engine', 'hood', 'doorL', 'doorR', 'fendL', 'fendR', 'bumper', 'body'];
export const PNAME = { w1: 'wheel', w2: 'wheel', w3: 'wheel', w4: 'wheel', engine: 'engine', hood: 'hood', doorL: 'door', doorR: 'door', fendL: 'fender', fendR: 'fender', bumper: 'bumper', body: 'cab' };
export const PAINTS = [C.mustard, C.coral, C.teal, C.grape, '#ff8fc0', '#3f7fe0', '#f4f0ff', '#3a3352'];
const WZ = 1.34, WR = .43, AR = .54, WX = .87;

// outline that follows any shape: push vertices out along their averaged normals
export function solid(p, geo, c, x = 0, y = 0, z = 0, o = .03) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); const m = mesh(g, c, p, x, y, z, 0); if (!o) return m;
  const P = g.attributes.position, N = g.attributes.normal, M = new Map(), k = i => [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 500)).join();
  for (let i = 0; i < P.count; i++) { const q = k(i); let l = M.get(q); if (!l) M.set(q, l = []); const n = [N.getX(i), N.getY(i), N.getZ(i)]; if (!l.some(a => a[0] * n[0] + a[1] * n[1] + a[2] * n[2] > .95)) l.push(n) }
  const h = g.clone(), H = h.attributes.position; for (let i = 0; i < P.count; i++) { const s = [0, 0, 0]; for (const n of M.get(k(i))) for (let j = 0; j < 3; j++)s[j] += n[j]; const l = Math.hypot(...s) || 1, f = Math.min(1.7, Math.max(1, 3 / l * .6)); H.setXYZ(i, P.getX(i) + s[0] / l * o * f, P.getY(i) + s[1] / l * o * f, P.getZ(i) + s[2] / l * o * f) } m.add(new THREE.Mesh(h, inkM)); return m
}
// side profile (z,y points, optional wheel arch) pulled out to a width
export function slab(p, pts, w, c, x, arch, o = .025) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++)s.lineTo(...pts[i]); if (arch !== undefined) { const y = pts[0][1], a = Math.asin((y - WR) / AR); s.lineTo(arch + Math.cos(a) * AR, y); s.absarc(arch, WR, AR, a, Math.PI - a, false) } s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 9 }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); return solid(p, g, c, x, 0, 0, o)
}

export function makeCar(scene) {
  const root = new THREE.Group(), K = C.mustard, parts = {}, piece = (n, f) => { const s = new THREE.Group(); f(s); const b = bake(s), bb = new THREE.Box3().setFromObject(b), o = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), w = new THREE.Group(); if (n[0] === 'w') o.set(Math.sign(o.x) * WX, WR, Math.sign(o.z) * WZ); b.position.sub(o); const hub = new THREE.Group(); hub.add(b); w.add(hub); w.home = o; w.half = n[0] === 'w' ? .17 : sz.y / 2; w.position.copy(o); root.add(w); parts[n] = w };
  const F = new THREE.Group(); box(F, 1.42, .13, 3.75, '#5d5778', 0, .44, 0, .025); for (const s of [-1, 1]) cyl(F, .055, .055, 1.6, C.steel, 0, WR, s * WZ, .015, 8).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { box(F, .52, .16, .55, C.coral, s * .38, .62, -.35, .02); box(F, .52, .6, .14, C.coral, s * .38, .88, -.64, .02).rotation.x = -.14 } cyl(F, .06, .06, .5, C.steel, .5, .36, -2, .015, 8).rotation.x = Math.PI / 2; box(F, 1.4, .3, .1, '#5d5778', 0, .62, .62, .02); root.add(bake(F));
  [['w1', 1, 1], ['w2', -1, 1], ['w3', 1, -1], ['w4', -1, -1]].forEach(([n, sx, sz]) => piece(n, g => { const t = cyl(g, WR, WR, .27, '#332a45', sx * WX, WR, sz * WZ, .022, 20); t.rotation.z = Math.PI / 2; for (const [r, w, c] of [[.27, .3, C.cream], [.09, .34, C.coral]]) cyl(g, r, r, w, c, sx * WX, WR, sz * WZ, .008, 14).rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const a = i * 1.2566; ball(g, .032, '#5d5778', sx * (WX + .15), WR + Math.cos(a) * .18, sz * WZ + Math.sin(a) * .18, 0, 6) } }));
  piece('body', g => {
    slab(g, [[-.32, .42], [-.32, 1.0], [-1.95, .94], [-2.08, .8], [-2.08, .5]], 1.78, K, 0, -WZ); box(g, 1.84, .08, .24, K, 0, .985, .56, .02); box(g, 1.86, .09, 1.0, K, 0, .44, .14, .02);
    const gl = '#9be8f2'; slab(g, [[-1.62, .98], [.5, .99], [.0, 1.52], [-1.28, 1.52]], 1.5, gl, 0, undefined, 0); slab(g, [[-1.36, 1.5], [.06, 1.5], [-.02, 1.6], [-1.28, 1.6]], 1.62, K, 0); for (const s of [-1, 1]) { limb(g, [s * .79, 1.0, .52], [s * .77, 1.53, .02], .045, K, .018); limb(g, [s * .79, .98, -1.62], [s * .77, 1.53, -1.28], .055, K, .018); limb(g, [s * .785, 1.0, -.42], [s * .77, 1.53, -.42], .04, K, .016); box(g, .3, .13, .06, C.coral, s * .66, .78, -2.09, .015) }
    box(g, 1.8, .18, .16, C.steel, 0, .52, -2.1, .022); box(g, .44, .16, .04, C.cream, 0, .72, -2.1, .012); for (const s of [-1, 1]) box(g, .05, .12, 1, C.ink, s * .55, 1.65, -.65, 0); box(g, .85, .26, .55, C.wood, -.12, 1.83, -.7, .02).rotation.y = .12; box(g, .4, .22, .36, C.coral, .4, 1.8, -.35, .018).rotation.y = -.2; ball(g, .15, C.teal, .36, 2.02, -.72, .015, 10)
  });
  piece('hood', g => { slab(g, [[.68, .95], [2.0, .86], [2.04, .92], [.68, 1.03]], 1.3, C.teal, 0); slab(g, [[.69, 1.03], [2.02, .925], [2.02, .935], [.69, 1.045]], .3, C.cream, 0, undefined, 0); box(g, .42, .12, .4, '#3a3352', 0, 1.06, 1.15, .018) });
  piece('engine', g => { box(g, .7, .32, .72, C.steel, 0, .68, 1.32, .022); for (const s of [-1, 1]) for (const z of [-.2, 0, .2]) cyl(g, .06, .06, .1, C.coral, s * .17, .86, 1.32 + z, .01, 8); cyl(g, .2, .2, .06, '#3a3352', 0, .7, 1.72, .012, 12).rotation.x = Math.PI / 2; box(g, .18, .14, .3, C.lime, .42, .72, 1.2, .012) });
  for (const s of [-1, 1]) {
    piece(s > 0 ? 'fendL' : 'fendR', g => { slab(g, [[2.0, .5], [2.04, .84], [1.9, .9], [.66, .985], [.64, .42]], .24, K, s * .77, WZ) });
    piece(s > 0 ? 'doorL' : 'doorR', g => { const c = s > 0 ? K : C.coral; slab(g, [[.62, .49], [.62, .99], [-.31, .99], [-.31, .49]], .1, c, s * .86); box(g, .05, .05, .18, C.steel, s * .925, .85, -.16, .01); limb(g, [s * .88, 1, .5], [s * 1.02, 1.1, .48], .02, C.ink, 0); box(g, .06, .14, .2, c, s * 1.03, 1.13, .47, .014) })
  }
  piece('bumper', g => { box(g, 1.86, .2, .18, C.steel, 0, .5, 2.12, .022); box(g, 1.24, .3, .1, '#3a3352', 0, .72, 2.03, .02); for (let i = 0; i < 5; i++)box(g, .12, .18, .04, C.cream, -.36 + i * .18, .7, 2.09, .01); for (const s of [-1, 1]) { cyl(g, .17, .17, .14, '#fffbe0', s * .62, .76, 2.06, .02, 16).rotation.x = Math.PI / 2; cyl(g, .075, .075, .02, C.ink, s * .6, .75, 2.14, 0, 12).rotation.x = Math.PI / 2; const b = box(g, .34, .05, .08, C.ink, s * .62, .955, 2.06, 0); b.rotation.z = s * .22 } });
  // spikes (upgrade) and headlight glow
  const sp = new THREE.Group(); for (let i = 0; i < 7; i++) { const k = cyl(sp, .005, .07, .4, C.steel, -.78 + i * .26, .5, 2.38, .014, 7); k.rotation.x = Math.PI / 2 } const spikes = bake(sp); spikes.position.sub(parts.bumper.home); spikes.visible = false; parts.bumper.add(spikes);
  const lights = [-1, 1].map(s => { const q = glow(parts.bumper, '#ffe9a0', 1.5, s * .62, .26, .2, .75); q.visible = false; return q });
  // first-person dashboard
  const I = new THREE.Group(); slab(I, [[.3, .72], [.3, .96], [.42, 1.02], [.66, 1.0], [.66, .72]], 1.62, '#4b3a66', 0); box(I, .44, .16, .04, '#24163a', .4, 1.045, .36, .01).rotation.x = -.3; for (const s of [-1, 1]) { limb(I, [s * .8, 1.0, .52], [s * .77, 1.53, .02], .035, K, .012); box(I, .08, .06, 1.1, K, s * .84, .99, -.1, .01) } box(I, 1.6, .05, 1.35, K, 0, 1.6, -.6, .014); box(I, .3, .09, .03, '#24163a', 0, 1.47, .06, .008); box(I, .26, .06, .01, '#9be8f2', 0, 1.47, .04, 0);
  for (const u of [-.03, .03]) { const q = box(I, .045, .045, .045, '#ffffff', u, 1.34 - u * .4, .14, .006); q.rotation.set(.4, .5 + u * 9, .2); box(I, .006, .1, .006, C.ink, u * .5, 1.41 - u * .2, .14, 0) }
  const inside = bake(I), sw = new THREE.Group(); mesh(new THREE.TorusGeometry(.165, .022, 8, 24), '#3a3352', sw, 0, 0, 0, 0); box(sw, .3, .035, .025, C.steel, 0, 0, 0, 0); box(sw, .035, .15, .025, C.steel, 0, -.075, 0, 0); ball(sw, .045, C.coral, 0, 0, -.01, .008, 10); for (const s of [-1, 1]) ball(sw, .052, '#e8a878', s * .15, .06, -.02, .008, 10); const sg = bake(sw), steer = new THREE.Group(); steer.add(sg); root.userData.hands = sg; const sh = new THREE.Group(); sh.position.set(.4, 1.03, .2); sh.rotation.x = -.4; sh.add(steer); inside.add(sh); inside.visible = false; root.add(inside);
  // paint: remember which vertices are body colored
  const base = new THREE.Color(K), masks = []; root.traverse(o => { const a = o.isMesh && o.geometry.attributes.color; if (!a) return; const l = []; for (let i = 0; i < a.count; i++)if (Math.abs(a.getX(i) - base.r) + Math.abs(a.getY(i) - base.g) + Math.abs(a.getZ(i) - base.b) < .01) l.push(i); if (l.length) masks.push([a, l]) });
  let cur = 0; const paint = i => { i = ((i | 0) % PAINTS.length + PAINTS.length) % PAINTS.length; if (i === cur) return; cur = i; const c = new THREE.Color(PAINTS[i]); for (const [a, l] of masks) { for (const j of l) a.setXYZ(j, c.r, c.g, c.b); a.needsUpdate = true } };
  scene.add(root); return { root, parts, inside, steer, spikes, lights, paint }
}

// ---------- driving: small fixed steps, real sideways slip, jumps ----------
export function drive(c, dt, { th, st, brake, boost, on, nw, pull, gv = 19 }, push, ground) {
  const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n, Q = c.K || {}, max = Math.max(.01, (Q.max || (c.v8 ? 29 : 16)) * Math.pow(nw / 4, .6) * (boost ? 1.55 : 1)), ac = on ? (Q.ac || (c.v8 ? 15 : 9)) * (boost ? 2 : 1) : 0, gr = Q.grip || 1, tq = Q.turn || 1; let imp = 0, landed = 0;
  c.vx ??= 0; c.vz ??= 0; c.w ??= 0; c.y ??= 0; c.vy ??= 0;
  for (let i = 0; i < n; i++) {
    const s = Math.sin(c.r), k = Math.cos(c.r); let f = c.vx * s + c.vz * k, l = c.vx * k - c.vz * s; const g0 = ground(c.x, c.z), air = c.y > g0 + .06;
    if (!air) {
      f += th * ac * (th * f < 0 ? 2.3 : 1 - Math.min(1, Math.max(0, Math.abs(f) / max)) ** 2 * (th * f > 0 ? 1 : 0)) * h; f *= Math.exp(-(th ? .05 : .42) * h); if (brake) f *= Math.exp(-1.5 * h); if (!on) f *= Math.exp(-1.2 * h); l *= Math.exp(-(brake ? 1.5 : Math.abs(f) > 18 ? 5.5 : 9) * (nw / 4) * gr * h);
      const v = Math.min(Math.abs(f), 30), turn = Math.min(v / 3.2, 1) * (2.25 - v * .043) * (brake ? 1.4 : 1) * tq * Math.sign(f); c.w += ((st + pull * Math.min(1, v / 8)) * turn - c.w) * Math.min(1, 11 * h)
    }
    c.r += c.w * h; c.vx = s * f + k * l; c.vz = k * f - s * l; c.sp = f; c.lat = l;
    const ox = c.x, oz = c.z; c.x += c.vx * h; c.z += c.vz * h; const g1 = ground(c.x, c.z);
    if (g1 > c.y + .55) { c.x = ox; c.z = oz; imp = Math.max(imp, Math.hypot(c.vx, c.vz)); c.vx *= -.3; c.vz *= -.3 }
    else if (c.y <= g1 + .001 || (!air && c.vy <= .1 && g1 >= g0 - .02)) { const rise = (g1 - c.y) / h; if (c.vy < -7) landed = Math.max(landed, -c.vy); c.vy = Math.max(0, Math.min(11, rise)); c.y = g1 }
    else { c.vy -= gv * h; c.y += c.vy * h; if (c.y < g1) { if (c.vy < -7) landed = Math.max(landed, -c.vy); c.y = g1; c.vy = 0 } }
    if (c.y < 2.2) for (const q of [1.3, 0, -1.3]) { const S = Math.sin(c.r), K = Math.cos(c.r), p = { x: c.x + S * q, z: c.z + K * q }, px = p.x, pz = p.z, hit = push(p, .9); if (hit) { c.x += p.x - px; c.z += p.z - pz; const L = Math.hypot(hit.x, hit.z) || 1, nx = hit.x / L, nz = hit.z / L, vn = c.vx * nx + c.vz * nz; if (vn < 0) { imp = Math.max(imp, -vn); c.vx -= 1.28 * vn * nx; c.vz -= 1.28 * vn * nz; c.w += (K * nx - S * nz) * q * -vn * .1 } } }
    c.w = Math.max(-4, Math.min(4, c.w))
  }
  c.sp = c.vx * Math.sin(c.r) + c.vz * Math.cos(c.r); return { imp, landed }
}

export function parked(p, x, z, ry, c) { const g = new THREE.Group(); g.position.set(x, .02, z); g.rotation.y = ry; p.add(g); slab(g, [[2.0, .42], [2.02, .86], [.7, 1.0], [-1.95, .95], [-2.05, .45]], 1.7, c, 0); slab(g, [[-1.6, .96], [.55, .98], [.05, 1.5], [-1.2, 1.5]], 1.5, '#6fb9cc', 0, undefined, 0); slab(g, [[-1.25, 1.48], [.1, 1.48], [0, 1.58], [-1.15, 1.58]], 1.56, c, 0); for (const s of [-1, 1]) { for (const w of [-1, 1]) { const t = cyl(g, .4, .4, .24, '#332a45', s * .82, .4, w * 1.3, .02, 14); t.rotation.z = Math.PI / 2; const h = cyl(g, .2, .2, .27, C.cream, s * .82, .4, w * 1.3, 0, 10); h.rotation.z = Math.PI / 2 } ball(g, .13, '#fff3b0', s * .58, .72, 1.98, .015, 8); box(g, .26, .12, .06, C.coral, s * .6, .74, -2.03, .01); limb(g, [s * .72, 1, .5], [s * .72, 1.5, .05], .035, c, .012); limb(g, [s * .72, 1, -1.55], [s * .72, 1.5, -1.2], .04, c, .012) } box(g, 1.6, .14, .12, C.steel, 0, .45, 2.05, .015) }
