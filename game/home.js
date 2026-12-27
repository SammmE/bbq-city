// Buying a house, filling it with nonsense, and throwing parties in it.
import { THREE, C, mat, mesh, box, ball, cyl, limb, sign, glow, pick, rnd } from './kit.js';
import { bake, actor } from './world.js';
import { FU } from './interiors.js';
import { dance } from './cutscene.js';
const PI = Math.PI, R = Math.random, cl = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = f => { const g = new THREE.Group(); f(g); return bake(g) };
export const HX = {}; // filled in by the game
export const TIERS = [{ n: 'Cardboard Duplex', price: 400, W: 10, D: 8, H: 3.1, desc: 'The other half of the duplex is also cardboard.' }, { n: 'Normal-ish House', price: 2500, W: 15, D: 11, H: 3.9, desc: 'It has walls. All of them.' }, { n: 'McMansion', price: 9000, W: 24, D: 17, H: 6.6, desc: 'Four columns. None of them hold anything up.' }];
const big = (g, k, s) => { const q = new THREE.Group(); q.scale.setScalar(s); g.add(q); FU[k](q) };
// name, price, width, depth, model, what you can do with it
export const FURN = [
  ['Couch', 60, 2.5, 1, g => FU.couch(g, C.grape), 'Sit on the couch', ['You sit. Nobody has ever sat this hard.', 'You find $0 and a chip. You eat the chip.'], 4],
  ['Beanbag', 30, 1, 1, g => FU.beanbag(g), 'Fall into the beanbag', ['You will never stand up from this with dignity.'], 3],
  ['TV', 120, 1.8, .5, g => FU.tv(g), 'Watch TV', ['It’s a show about a guy watching TV.', 'The news is about you. They used the bad photo.', 'Dale’s infomercial is on. It has been on for nine hours.'], 2],
  ['Table', 35, 1.6, 1, g => FU.table(g)],
  ['Chair', 15, .6, .6, g => FU.chair(g)],
  ['Plant', 12, .6, .6, g => FU.plant(g), 'Talk to the plant', ['It’s a great listener. Better than Kevin.']],
  ['Lamp', 25, .5, .5, g => FU.lamp(g)],
  ['Bookshelf', 70, 1.7, .5, g => FU.shelf(g), 'Read a book', ['“How to Win Friends and Rob Them.” Chapter one is just a map to your house.']],
  ['Cat', 100, .5, .5, g => FU.cat(g), 'Pet the cat', ['The cat allows it. Once.', 'It bites you. That’s a yes.'], 2],
  ['Fish tank', 200, 1.6, .7, g => FU.tank(g), 'Stare at the fish', ['The fish stares back. It knows about the vault.']],
  ['Piano', 300, 1.7, .9, g => FU.piano(g), 'Play the piano', ['You know one song. It’s three notes. It’s beautiful.'], 0, 'win'],
  ['Drums', 150, 1.8, 1.4, g => FU.drums(g), 'Play the drums', ['The neighbors have moved out.'], 0, 'beat'],
  ['Treadmill', 110, 1, 2, g => FU.treadmill(g), 'Run on the treadmill', ['You ran zero miles, but fast.']],
  ['Indoor toilet throne', 75, .8, .9, g => big(g, 'toilet', 1.25), 'Use the throne', ['In front of everyone. Powerful.', 'You think about the Log of Gogebic. Someday.'], 3],
  ['Statue', 500, 1, 1, g => FU.statue(g), 'Admire the statue', ['It’s you if you were made of rock and had a jawline.']],
  ['Ball pit', 220, 2.6, 2.6, g => FU.pit(g), 'Enter the ball pit', ['There’s something else in here. It’s warm. It’s a churro.'], 4],
  ['Disco ball', 250, .1, .1, (g, H) => { limb(g, [0, H, 0], [0, H - .7, 0], .02, C.ink, .004); ball(g, .36, '#dfe8ff', 0, H - 1.05, 0, .03, 16); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - i / 12.5, r = Math.sqrt(Math.max(0, 1 - y * y)); box(g, .09, .09, .03, mat(['#ff9ae8', '#9fe8ff', '#fff2a0'][i % 3], 1), Math.cos(a) * r * .36, H - 1.05 + y * .36, Math.sin(a) * r * .36, 0) } }],
  ['Hot tub', 800, 2.6, 2.6, g => { cyl(g, 1.35, 1.3, .85, C.wood, 0, .43, 0, .05, 26); cyl(g, 1.15, 1.15, .87, mat('#5fd8f0', .25), 0, .44, 0, 0, 26); for (let i = 0; i < 16; i++) { const a = i * .393; box(g, .08, .84, .04, '#7a4a2a', Math.cos(a) * 1.34, .42, Math.sin(a) * 1.34, 0).rotation.y = -a } for (let i = 0; i < 14; i++)ball(g, rnd(.05, .12), '#ffffff', rnd(-.8, .8), .9, rnd(-.8, .8), 0, 7) }, 'Get in the hot tub', ['Full clothes. Phone in pocket. No regrets.', 'It’s not hot. It’s Kevin temperature.'], 25],
  ['Jukebox', 300, 1.1, .8, g => { box(g, 1.1, 1.5, .7, C.coral, 0, .75, 0, .04); cyl(g, .55, .55, .7, C.coral, 0, 1.5, 0, .04, 22).rotation.x = PI / 2; cyl(g, .42, .42, .74, mat('#ffe08a', .8), 0, 1.5, 0, 0, 22).rotation.x = PI / 2; for (let i = 0; i < 5; i++)box(g, .1, .75, .05, mat([C.lime, C.pink, C.mustard, '#7fe8ff', C.grape][i], .8), -.34 + i * .17, .6, .36, .008) }, 'Play the jukebox', ['It plays one song. It’s the song. You know the one.'], 0, 'god'],
  ['Log of Gogebic replica', 400, .9, .9, g => { const P = [[0, 0, 0], [.12, .7, 0], [-.1, 1.4, .05], [.1, 2.1, 0], [-.02, 2.7, 0]]; cyl(g, .5, .6, .2, '#ffffff', 0, .1, 0, .03, 20); for (let i = 0; i < 4; i++)limb(g, P[i].map((v, k) => v + (k === 1 ? .2 : 0)), P[i + 1].map((v, k) => v + (k === 1 ? .2 : 0)), .24 - i * .035, '#7a4a20', .03); for (const s of [-1, 1]) { ball(g, .09, '#ffffff', .1 + s * .1, 2.35, .17, .012, 9); ball(g, .045, C.ink, .1 + s * .1, 2.35, .25, 0, 6) } sign(g, '1:5 SCALE', .8, .2, C.ink, C.mustard, 0, .12, .62) }, 'Salute the Log', ['You feel small. That’s the point.']],
  ['Neon sign', 90, 2, .2, g => { for (const s of [-1, 1]) cyl(g, .04, .05, 1.7, C.ink, s * .8, .85, 0, .01, 7); sign(g, 'LIVE LAUGH LOOT', 2.3, .6, C.ink, '#ff7ad0', 0, 1.75, .03, 1); sign(g, 'LIVE LAUGH LOOT', 2.3, .6, C.ink, '#ff7ad0', 0, 1.75, -.03, 1).rotation.y = PI }],
  ['Solid gold goose', 2000, 1.2, 1.2, g => { const y = '#ffcf2e'; cyl(g, .6, .7, .4, C.ink, 0, .2, 0, .03, 20); const b = ball(g, .5, y, 0, .95, 0, .03, 18); b.scale.set(.85, .8, 1.25); limb(g, [0, 1.1, .45], [0, 1.85, .6], .12, y, .02); ball(g, .2, y, 0, 1.95, .64, .02, 12); const k = mesh(new THREE.ConeGeometry(.09, .3, 9), C.coral, g, 0, 1.92, .92, .012); k.rotation.x = PI / 2; for (const s of [-1, 1]) ball(g, .04, C.ink, s * .14, 2, .76, 0, 6); glow(g, '#ffe08a', 3, 0, 1.2, 0, .4) }, 'Honk at the goose', ['It honks back. It’s solid gold. It should not be able to do that.'], 0, 'honk']];
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', b36 = v => Math.round(cl((v + 13) * 40, 0, 1295)).toString(36).padStart(2, '0');
export const MAXF = 22, packF = l => l.map(q => A[q.k] + b36(q.x) + b36(q.z) + (q.r & 15).toString(16)).join(''), readF = s => { const o = []; s = String(s || '').slice(0, MAXF * 6); for (let i = 0; i + 6 <= s.length; i += 6) { const k = A.indexOf(s[i]), x = parseInt(s.slice(i + 1, i + 3), 36) / 40 - 13, z = parseInt(s.slice(i + 3, i + 5), 36) / 40 - 13, r = parseInt(s[i + 5], 16); if (FURN[k] && Number.isFinite(x) && Number.isFinite(z) && Number.isFinite(r)) o.push({ k, x, z, r }) } return o };
const mc = {}; export const furnMesh = (k, H) => { const key = k + (k === 16 ? '_' + H : ''); if (!mc[key]) { const g = new THREE.Group(); FURN[k][4](g, H); mc[key] = bake(g) } return mc[key].clone() };
const GUEST = [{ g: 1, hat: 'hair', hatc: C.pink, shirt: C.lime }, { g: 0, hat: 'cap', shirt: C.coral, skin: '#9a6240' }, { g: 1, skin: '#c98658', shirt: C.teal }, { g: 0, hat: 'top', shirt: C.ink, stache: 1 }, { gob: 1, shirt: '#5d5778', tie: C.coral }, { g: 0, skin: '#7fb8ff', nose: '#5a90e0', shirt: C.mustard, alien: 1 }, { g: 1, hat: 'hard', shirt: C.grape, skin: '#e8a878' }, { g: 0, hat: 'hair', hatc: C.lime, shirt: C.pink }];

export function makeHome(b, o) {
  const T = TIERS[o.t] || TIERS[0], { W, D, H } = T, cx = b.id * 40 - 2200, cz = 900, g = new THREE.Group(); g.position.set(cx, 0, cz); const cols = [], spots = [], base = [], bs = [];
  const block = (x, z, w, d, l = base) => l.push({ x0: cx + x - w / 2, x1: cx + x + w / 2, z0: cz + z - d / 2, z1: cz + z + d / 2 }), spot = (x, z, label, fn, r = 1.9, l = bs) => l.push({ x: cx + x, z: cz + z, label, fn, r });
  const put = (q, k, x, z, r = 0, w = 0, d = 0, ...a) => { const u = new THREE.Group(); u.position.set(x, 0, z); u.rotation.y = r * PI / 2; q.add(u); FU[k](u, ...a); if (w) block(x, z, w, d) };
  g.add(wrap(q => {
    const S = (t, x, y, z, w, h, bg, fg, r = 0, gl = 0) => { sign(q, t, w, h, bg, fg, x, y, z, gl).rotation.y = r }, wl = ['#c99a62', '#9fd0c4', '#f3ead8'][o.t], fl = ['#b98a52', '#b57a45', '#efe6da'][o.t];
    const f = box(q, W, .2, D, fl, 0, -.1, 0, 0); f.userData.tx = o.t === 2 ? 9 : 2; box(q, W, .2, D, ['#a87c48', '#fff0d8', '#ffffff'][o.t], 0, H + .1, 0, 0); for (const s of [-1, 1]) { box(q, W, H, .2, wl, 0, H / 2, s * (D / 2 + .1), 0); box(q, .2, H, D, wl, s * (W / 2 + .1), H / 2, 0, 0) }
    box(q, 1.7, 2.8, .14, C.cream, 0, 1.4, D / 2 - .06, .035); box(q, 1.3, 2.5, .14, o.t ? C.coral : '#a87c48', 0, 1.25, D / 2 - .1, .018); ball(q, .08, C.mustard, -.45, 1.2, D / 2 - .22, .015);
    if (o.t === 0) {
      for (const [x, y, z, w, r] of [[-3, 2.3, -D / 2 + .02, 2.6, .1], [2, .6, -D / 2 + .02, 3, -.08], [0, 1.6, -D / 2 + .02, 1.8, .3]]) { const t = box(q, w, .2, .03, '#e8cf9a', x, y, z, 0); t.rotation.z = r }
      S('THIS SIDE UP', W / 2 - .02, 1.7, -1, 2.6, .6, '#c99a62', C.ink, -PI / 2); S('FRAGILE (ME)', -W / 2 + .02, 1.8, 1.4, 2.4, .6, '#c99a62', C.coral, PI / 2); S('(WINDOW)', 2.4, 1.8, -D / 2 + .03, 1.5, 1.1, '#9be8f2', C.ink); put(q, 'mattress', -W / 2 + 1, -D / 2 + 1.4, 0, 1.4, 2.1); put(q, 'boxes', W / 2 - 1.1, -D / 2 + 1, 0, 1.4, 1.2); cyl(q, .02, .02, .6, C.ink, 0, H - .3, 0, 0, 6); ball(q, .12, mat('#fff2b0', 1), 0, H - .65, 0, .01, 10); glow(g, '#ffdf9a', 3, 0, H - .7, 0, .4); put(q, 'crt', W / 2 - 1.2, 1.4, 3, .8, .7)
    }
    if (o.t === 1) {
      box(q, W, .9, .05, '#ffffff', 0, .45, -D / 2 + .03, .01); for (const s of [-1, 1]) box(q, .05, .9, D, '#ffffff', s * (W / 2 - .03), .45, 0, .01); box(q, W, .07, .1, C.wood, 0, .93, -D / 2 + .05, 0); for (const x of [-3, 3]) { box(q, 2.4, 1.5, .1, C.cream, x, 2.3, -D / 2 + .06, .03); box(q, 2.1, 1.2, .04, mat('#9fe0ff', .5), x, 2.3, -D / 2 + .12, 0); for (const s of [-1, 1]) box(q, .4, 1.9, .12, C.coral, x + s * 1.4, 2.25, -D / 2 + .16, .02) }
      put(q, 'bed', -W / 2 + 1.2, -D / 2 + 1.5, 0, 1.7, 2.3, C.teal); put(q, 'fridge', W / 2 - .8, -D / 2 + .7, 0, 1.2, 1, '#eaf4f6'); put(q, 'stove', W / 2 - 2.1, -D / 2 + .6, 0, 1.1, 1); put(q, 'counter', W / 2 - 3.8, -D / 2 + .6, 0, 2.1, 1); put(q, 'dresser', -W / 2 + .5, 2.2, 1, .7, 1.7); for (const x of [-3.6, 3.6]) { cyl(q, .02, .02, .7, C.ink, x, H - .35, 0, 0, 6); mesh(new THREE.ConeGeometry(.42, .34, 18, 1, true), C.mustard, q, x, H - .75, 0, .02); ball(q, .13, mat('#fff2b0', 1), x, H - .86, 0, 0, 10); glow(g, '#ffdf9a', 2.8, x, H - .9, 0, .35) }
    }
    if (o.t === 2) {
      for (const x of [-7, 7]) for (const z of [-4, 4]) { cyl(q, .42, .46, H - .7, '#ffffff', x, H / 2, z, .04, 18); box(q, 1.2, .35, 1.2, C.mustard, x, .18, z, .03); box(q, 1.2, .35, 1.2, C.mustard, x, H - .18, z, .03); block(x, z, 1, 1) } for (let i = -5; i <= 5; i++)box(q, .04, .012, D, '#d8cbb8', i * 2.1, .007, 0, 0); for (let i = -3; i <= 3; i++)box(q, W, .012, .04, '#d8cbb8', 0, .008, i * 2.2, 0);
      const rug = box(q, 3, .03, D - 1.5, '#b3264a', 0, .02, .4, .02); for (const s of [-1, 1]) box(q, .18, .035, D - 1.5, C.mustard, s * 1.25, .022, .4, 0);
      // pool, grand bed, chandelier, giant portrait
      box(q, 5.4, .5, 4, '#ffffff', 8.6, .25, 5.2, .05); box(q, 4.8, .52, 3.4, mat('#4fd0ee', .25), 8.6, .26, 5.2, 0); block(8.6, 5.2, 5.4, 4); S('NO RUNNING. NO SWIMMING.', W / 2 - .05, 2.6, 5.2, 4, .5, C.teal, '#ffffff', -PI / 2);
      box(q, 3.4, .25, 4.4, C.mustard, -W / 2 + 2.6, .12, -D / 2 + 2.6, .03); { const u = new THREE.Group(); u.position.set(-W / 2 + 2.6, .25, -D / 2 + 2.5); u.scale.setScalar(1.35); q.add(u); FU.bed(u, C.grape) } block(-W / 2 + 2.6, -D / 2 + 2.5, 2.8, 3.4);
      put(q, 'fridge', W / 2 - .8, -D / 2 + .7, 0, 1.2, 1, C.mustard); put(q, 'counter', W / 2 - 2.8, -D / 2 + .6, 0, 2.6, 1, 2.5, '#ffffff'); put(q, 'dresser', -W / 2 + .5, 3, 1, .7, 1.7); cyl(q, .05, .05, 1.2, C.mustard, 0, H - .6, 0, 0, 8); for (const [r, y, n] of [[1.5, H - 1.4, 12], [.9, H - 1.9, 8]]) { mesh(new THREE.TorusGeometry(r, .06, 7, 30), C.mustard, q, 0, y, 0, .015).rotation.x = PI / 2; for (let i = 0; i < n; i++) { const a = i / n * 6.283; ball(q, .1, mat('#fff6d0', 1), Math.cos(a) * r, y + .14, Math.sin(a) * r, .01, 8) } } glow(g, '#ffe8b0', 6, 0, H - 1.5, 0, .4);
      box(q, 4.4, 3.3, .12, C.mustard, 0, 3.6, -D / 2 + .08, .05); box(q, 3.9, 2.8, .06, C.grape, 0, 3.6, -D / 2 + .16, 0); S('THE BOSS', 0, 1.65, -D / 2 + .1, 2, .4, C.ink, C.mustard)
    }
    box(q, 1.9, .04, 1, C.lime, 0, .03, D / 2 - 1.05, .02); S('GO AWAY', 0, .055, D / 2 - 1.05, 1.6, .5, C.lime, C.ink);
  }));
  if (o.t === 2) { const a = actor(o.look || { g: 0 }); a.scale.setScalar(1.15); a.position.set(0, 2.1, -D / 2 + .3); a.scale.z = .12; g.add(a); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.9, .9), new THREE.MeshBasicMaterial({ color: C.mustard })); m.position.set(0, 2.45, -D / 2 + .62); m.visible = false; g.add(m) }
  const bed = [[-W / 2 + 2.1, -D / 2 + 1.8], [-W / 2 + 2.4, -D / 2 + 2], [-W / 2 + 4.4, -D / 2 + 3]][o.t]; spot(0, D / 2 - .3, 'Leave', () => HX.leave()); spot(bed[0], bed[1], 'Sleep', () => HX.sleep(o.mine), 2);
  if (o.t) spot(W / 2 - (o.t === 2 ? .8 : .8), -D / 2 + 1.7, o.mine ? 'Raid the fridge' : 'Raid their fridge', () => HX.fridge(b.id)); if (o.t) spot(-W / 2 + 1.4, o.t === 2 ? 3 : 2.2, 'Change your look', () => HX.look()); if (o.t === 2) spot(5.6, 5.2, 'Jump in the pool', () => HX.use(['It’s 4 inches deep. You jumped from the diving side.'], 15, 'splash'), 2.4);
  // ---- furniture
  const holder = new THREE.Group(); g.add(holder); let key = null, list = []; const guests = [];
  function set(f) { if (f === key) return; key = f; list = readF(f); holder.clear(); cols.length = spots.length = 0; cols.push(...base); spots.push(...bs); list.forEach((q, i) => { const F = FURN[q.k], m = furnMesh(q.k, H), a = q.r * PI / 8; m.position.set(q.x, 0, q.z); m.rotation.y = a; holder.add(m); const s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)), w = F[2] * c + F[3] * s, d = F[2] * s + F[3] * c; if (w > .3) block(q.x, q.z, w * .94, d * .94, cols); const fx = q.x + Math.sin(a) * (F[3] / 2 + .25), fz = q.z + Math.cos(a) * (F[3] / 2 + .25); if (F[5]) { spot(fx, fz, F[5], () => HX.use(F[6], F[7] || 0, F[8]), 1.7 + F[3] / 3, spots); spots[spots.length - 1].use = 1 } if (o.mine) spots.push({ x: cx + q.x, z: cz + q.z, r: 2.6 + Math.max(F[2], F[3]) / 3, decor: 1, label: 'Pick up the ' + F[0].toLowerCase(), fn: () => HX.pickup(i) }) }) }
  set(o.f || '');
  // ---- party
  const dots = [...Array(18)].map((_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.28, 14), new THREE.MeshBasicMaterial({ color: ['#ff5fb0', '#5fe0ff', '#ffe14d', '#9be04a', '#c080ff'][i % 5], transparent: true, opacity: .75, depthWrite: false })); m.rotation.x = -PI / 2; m.visible = false; g.add(m); return m });
  const home = {
    group: g, cols, spots, set, home: 1, bed, mine: o.mine, tier: o.t, W, D, H, party: false, get club() { return home.party }, get list() { return list }, bounds: { x0: cx - W / 2 + .35, x1: cx + W / 2 - .35, z0: cz - D / 2 + .35, z1: cz + D / 2 - .35 }, spawn: { x: cx, z: cz + D / 2 - 1.2 }, cx, cz, dark: false,
    tick(T) {
      const disco = home.party || list.some(q => q.k === 16); dots.forEach((m, i) => { m.visible = disco; if (disco) m.position.set(Math.sin(T * .7 + i * 1.7) * (W / 2 - .6), .05 + i * .001, Math.cos(T * .5 + i * 2.3) * (D / 2 - .6)) });
      if (home.party && !guests.length) for (let i = 0; i < [4, 6, 8][o.t]; i++) { const a = actor(GUEST[i]); let x = 0, z = 0; for (let k = 0; k < 30; k++) { const h = n => { const v = Math.sin((b.id + 1) * 12.9 + i * 78.2 + k * 3.7 + n * 5.1) * 43758.5; return v - Math.floor(v) }; x = (h(1) - .5) * (W - 2.4); z = (h(2) - .5) * (D - 3.4) - .4; if (!cols.some(c => cx + x > c.x0 - .45 && cx + x < c.x1 + .45 && cz + z > c.z0 - .45 && cz + z < c.z1 + .45) && !guests.some(q => Math.hypot(q.position.x - x, q.position.z - z) < 1.1)) break } a.position.set(x, 0, z); g.add(a); guests.push(a) }
      if (!home.party && guests.length) { for (const a of guests) g.remove(a); guests.length = 0 } guests.forEach((a, i) => { a.anim(0, 0); a.position.y = dance(a, T, i); a.rotation.y = Math.sin(T * .9 + i) * 1.2 + i })
    }
  };
  return home
}

// ---------- the office where you make the mistake
export function buildRealty(q) {
  const { g, F, W, D, Hh, cx, cz, cl: col, keep, spots } = q, S = (t, x, y, z, w, h, b, f, r = 0, gl = 0) => { sign(F, t, w, h, b, f, x, y, z, gl).rotation.y = r };
  S('CONDEMNED REALTY', 0, 3.3, -D / 2 + .15, 6.4, .9, C.ink, C.mustard, 0, 1); S('IF YOU CAN SMELL IT, YOU CAN SELL IT', 0, 2.62, -D / 2 + .15, 5.2, .4, C.coral, '#ffffff');
  box(F, 3.6, 1.1, .95, '#96663f', 0, .55, -3, .05); box(F, 3.9, .12, 1.2, C.wood, 0, 1.16, -3, .03); col(0, -3, 3.9, 1.2); box(F, .5, .04, .65, '#ffffff', -.8, 1.24, -2.95, .01); cyl(F, .1, .09, .24, C.coral, 1.3, 1.34, -3, .012, 10); S('SHEILA', .4, 1.36, -2.62, .8, .22, C.mustard, C.ink); keep(0, -4, 0, { g: 1, hat: 'hair', hatc: '#e8c060', shirt: C.coral, skin: '#e8a878', pants: C.ink });
  spots.push({ x: cx, z: cz - 1.8, label: 'Talk to Sheila', fn: () => HX.toast(pick(['“Pick a model, any model. You get a deed. Then you pick which house. The people living there will be fine.”', '“Location, location, location. I don’t know what it means. It’s on my mug.”', '“The mansion has good bones. We found them during the inspection.”']), 6) });
  const M = [g => { box(g, 1.1, .7, .9, '#c99a62', 0, .35, 0, .03); for (const s of [-1, 1]) { const f = box(g, 1.15, .04, .6, '#c99a62', 0, .86, s * .24, .015); f.rotation.x = s * .6 } box(g, .24, .4, .03, '#8a5a2a', 0, .2, .46, .008); box(g, 1.12, .09, .03, '#e8cf9a', 0, .5, .455, 0) },
  g => { box(g, 1.2, .75, .95, C.teal, 0, .38, 0, .03); const r = mesh(new THREE.CylinderGeometry(.02, .82, .5, 4), C.coral, g, 0, 1, 0, .03); r.rotation.y = PI / 4; box(g, .22, .42, .04, C.cream, 0, .21, .49, .01); for (const s of [-1, 1]) box(g, .26, .26, .04, mat('#ffe08a', .8), s * .36, .45, .49, .012); box(g, .14, .4, .14, C.brick, .35, 1.15, -.1, .015) },
  g => { box(g, 1.7, .95, 1, '#fff4e4', 0, .48, 0, .03); const r = mesh(new THREE.CylinderGeometry(.4, 1.12, .36, 4), C.grape, g, 0, 1.13, 0, .03); r.rotation.y = PI / 4; r.scale.z = .7; for (let i = 0; i < 4; i++)cyl(g, .05, .05, .8, '#ffffff', -.42 + i * .28, .4, .62, .012, 10); box(g, 1.1, .1, .35, C.mustard, 0, .84, .6, .015); for (const s of [-1, 1]) for (const y of [.35, .7]) box(g, .2, .22, .04, mat('#ffe08a', .8), s * .65, y, .52, .01); cyl(g, .16, .16, .05, mat('#5fd8f0', .5), 0, .03, .95, .01, 14) }];
  M.forEach((f, i) => {
    const x = -4.4 + i * 4.4, z = 1.1; cyl(F, .95, 1.05, .9, '#ffffff', x, .45, z, .04, 26); cyl(F, .98, .98, .06, C.lime, x, .92, z, .015, 26); const m = new THREE.Group(); m.position.set(x, .95, z); F.add(m); f(m); col(x, z, 1.7, 1.7); S(TIERS[i].n.toUpperCase(), x, .62, z + 1.06, 1.6, .24, C.ink, '#ffffff'); S('$' + TIERS[i].price, x, .33, z + 1.09, 1, .26, C.mustard, C.ink); glow(g, '#fff0b0', 2.6, x, 1.6, z, .3);
    spots.push({ x: cx + x, z: cz + z + 1.3, get label() { return HX.label(i) }, fn: () => HX.buy(i), r: 2.1 })
  });
  for (const s of [-1, 1]) { const u = new THREE.Group(); u.position.set(s * (W / 2 - .7), 0, -3.8); F.add(u); FU.plant(u); col(s * (W / 2 - .7), -3.8, .7, .7) } ['SOLD (HAUNTED)', 'SOLD (TO ITSELF)', 'NOT A CRIME SCENE'].forEach((t, i) => { const z = -2 + i * 2; box(F, .08, 1.1, 1.5, '#ffffff', -W / 2 + .08, 2.1, z, .02); box(F, .09, .7, 1.2, [C.teal, C.brick, C.grape][i], -W / 2 + .1, 2.25, z, .01); S(t, -W / 2 + .17, 1.72, z, 1.4, .24, C.coral, '#ffffff', PI / 2) }); S('NO REFUNDS. NO EYE CONTACT.', W / 2 - .1, 2.4, 0, 4, .6, '#ffffff', C.ink, -PI / 2)
}
