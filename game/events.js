// Rare events. The host picks one, everyone plays it from the same start time and seed.
import { THREE, C, mat, pick, rnd, mesh, box, ball, cyl, limb, glow } from './kit.js';
import { bake, actor } from './world.js';
export const EVENTS = {
  blood: { n: 'BLOOD MOON', msg: 'More zombies. They’re worth double. The moon is furious.', dur: 150, night: 1 },
  money: { n: 'IT’S RAINING MONEY', msg: 'Somebody shook the casino.', dur: 24 },
  meteor: { n: 'METEOR SHOWER', msg: 'Look up. Then run.', dur: 26 },
  ufo: { n: 'UFO', msg: 'They’re shopping for people.', dur: 45 },
  float: { n: 'LOW GRAVITY HOUR', msg: 'Gravity forgot to pay its bill.', dur: 45 },
  gold: { n: 'GOLDEN ZOMBIE', msg: 'He’s loaded and he’s fast. Get him.', dur: 60 },
  dale: { n: 'GIANT DALE', msg: 'Dale took something. Dale is big now.', dur: 50 },
  goose: { n: 'A GOOSE', msg: 'There is a goose. It knows your name.', dur: 45 }
};
const wrap = f => { const g = new THREE.Group(); f(g); return bake(g) };
export function makeEvents(G) {
  const { W, me } = G; let ufo, dale, goose, rock, run = null, rocks = [], gs = null, ab = null;
  const sr = (s, i) => { const v = Math.sin(s * 127.1 + i * 311.7) * 43758.5453; return v - Math.floor(v) };
  const build = {
    ufo() { ufo = wrap(q => { const d = ball(q, 5, '#9fa6bd', 0, 0, 0, .2, 24); d.scale.y = .28; ball(q, 2.2, '#9be8f2', 0, 1.1, 0, .12, 16).scale.y = .8; for (let i = 0; i < 10; i++)ball(q, .42, mat([C.lime, C.pink, C.mustard][i % 3], 1), Math.cos(i * .628) * 4.2, -.35, Math.sin(i * .628) * 4.2, .04, 8); for (const s of [-1, 1]) { ball(q, .32, C.lime, s * .6, 1.9, 1.1, .03, 10) } }); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.6, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#b4ff6a', transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false })); b.position.y = -7.5; ufo.add(b); G.scene.add(ufo) },
    dale() { dale = actor({ hat: 'cap', shirt: C.pink }); dale.scale.setScalar(13); G.scene.add(dale) },
    goose() { goose = wrap(q => { const b = ball(q, .42, '#ffffff', 0, .62, 0, .03, 14); b.scale.z = 1.4; limb(q, [0, .85, .4], [0, 1.45, .62], .12, '#ffffff', .025); ball(q, .19, '#ffffff', 0, 1.55, .66, .025, 12); const k = mesh(new THREE.ConeGeometry(.1, .34, 8), '#ff8a2a', q, 0, 1.52, .94, .015); k.rotation.x = 1.57; for (const s of [-1, 1]) { ball(q, .035, C.ink, s * .12, 1.6, .79, 0, 6); const w = box(q, .12, .06, .02, C.ink, s * .11, 1.68, .8, 0); w.rotation.z = s * .5; limb(q, [s * .16, .35, 0], [s * .16, .03, .05], .03, '#ff8a2a', .008); box(q, .2, .04, .26, '#ff8a2a', s * .16, .02, .12, .01); ball(q, .3, '#e8ecf6', s * .36, .68, -.05, .02, 10).scale.set(.35, .7, 1.3) } }); G.scene.add(goose) }
  };
  rock = wrap(q => { ball(q, 1, '#5a4a66', 0, 0, 0, .08, 7); ball(q, .7, mat('#ff7a2a', .9), .2, .7, 0, 0, 8); ball(q, .45, mat('#ffd23e', 1), .25, 1.4, 0, 0, 8) });
  let next = 70;
  function start(k, s0, sd) { end(); run = { k, s: s0, sd, i: -1 }; const E = EVENTS[k]; if (!E) return run = null; build[k]?.(); if (k === 'goose') { if (G.host()) { const P = G.players().filter(p => p.zone === 'city'), b = P.length ? pick(P) : { x: 0, z: 30 }, a = Math.random() * 6.28; gs = { x: b.x + Math.cos(a) * 14, z: b.z + Math.sin(a) * 14, hp: 6, cd: 0, st: 0 } } else gs = { x: 0, z: -300, hp: 6, cd: 0, st: 0 } } if (me.zone[0] !== 'd') { G.banner(E.n, E.msg); G.sfx('alarm') } }
  function end() { if (!run) return; for (const m of [ufo, dale, goose]) if (m) G.scene.remove(m); for (const r of rocks) G.scene.remove(r.m); rocks = []; ufo = dale = goose = gs = null; run = null }
  return {
    get cur() { return run?.k }, start, end, snap: () => W.ev, get goose() { return gs }, hitGoose(d, by) { if (!gs) return; G.sfx('honk'); if (!G.host()) { const n = performance.now(); if (n - (this.gl || 0) > 180) { this.gl = n; G.send('ghit', +d.toFixed(1)) } return } gs.hp -= d; gs.st = .6; if (gs.hp <= 0) { G.send('gdie', by || G.id()); this.goosed(by || G.id()) } }, goosed(id) { if (!gs) return; G.bits.boom(gs.x, 1, gs.z, 2, 0); if (id === G.id()) { G.cash(35); G.toast('You beat the goose. It dropped $35 and a grudge.') } else G.toast('Your friend beat the goose.'); G.scene.remove(goose); gs = goose = null }, get gp() { return gs && [+gs.x.toFixed(1), +gs.z.toFixed(1), gs.st > 0 ? 1 : 0] },
    step(dt, T) {
      if (G.host() && G.playing()) { next -= dt; if (!W.ev && next < 0) { next = rnd(75, 140); const n = G.night(), l = n ? ['blood', 'blood', 'meteor', 'ufo', 'gold', 'goose', 'float'] : ['money', 'meteor', 'ufo', 'float', 'gold', 'dale', 'goose', 'money']; let k = pick(l); if (k === 'blood' && !n) k = 'ufo'; W.ev = [k, Math.round(W.s * 10) / 10, Math.floor(Math.random() * 9999)]; if (k === 'gold') G.goldZ() } }
      if (W.ev && (!run || run.s !== W.ev[1])) start(...W.ev); if (!W.ev && run) end(); if (!run) return; const t = W.s - run.s, E = EVENTS[run.k], vis = me.zone === 'city'; if (t > E.dur || t < -3 || E.night && !G.night()) { if (G.host()) W.ev = null; end(); return }
      if (run.k === 'money' && vis && Math.random() < dt * 2.2) G.dropCash(me.x + rnd(-13, 13), me.z + rnd(-13, 13));
      if (run.k === 'meteor') {
        const i = Math.floor(t / 1.25); if (i > run.i && t < E.dur - 3) { run.i = i; const P = G.players().filter(p => p.zone === 'city'), b = P.length ? P[i % P.length] : { x: 0, z: 0 }, x = b.x + (sr(run.sd, i) - .5) * 44, z = b.z + (sr(run.sd, i + 50) - .5) * 44; if (G.host()) G.meteor(x, z); }
        for (const r of rocks) r.m.visible = vis
      }
      rocks = rocks.filter(r => { r.t += dt; const k = r.t / 1.7; r.m.position.set(r.x + (1 - k) * 26, (1 - k) * 62, r.z - (1 - k) * 18); r.m.rotation.z = .5; if (vis && Math.random() < .6) G.bits.puff(r.m.position.x, r.m.position.y, r.m.position.z, pick(['#ff7a2a', '#5a4a66']), { r: .8, life: .7, vy: 2 }); if (k >= 1) { G.scene.remove(r.m); if (r.mine) G.meteorHit(r.x, r.z); return false } return true });
      if (ufo) { const a = T * .18 + run.sd, x = Math.cos(a) * 34, z = Math.sin(a * 2) * 30; ufo.visible = vis; ufo.position.set(x, 17 + Math.sin(T * 2) * .6, z); ufo.rotation.y = T * 1.4; const D = Math.hypot(me.x - x, me.z - z); if (vis && !me.seat && D < 3.2 && !ab) { ab = 0; G.sfx('charge'); G.toast('Oh no.', 2) } if (ab !== null) { ab += dt; me.vy = 3.4; me.kx = (x - me.x) * 3; me.kz = (z - me.z) * 3; if (ab > 2.6 || !vis) { ab = null; me.vy = 2; if (vis) G.ufoGift() } } G.beam?.(x, z) } else ab = null;
      if (dale) { const z = 70 - t * 3.1, x = run.sd % 2 ? 0 : -52; dale.visible = vis; dale.position.set(x, .1, z); dale.rotation.y = Math.PI; dale.anim(t * .22, 1); const st = Math.floor(t * .22 * 9 / Math.PI); if (st !== run.st) { run.st = st; const D = Math.hypot(me.x - x, me.z - z); if (vis) { G.sfx('boom', Math.max(.08, .7 - D / 90)); G.shake(Math.max(0, 1 - D / 45)); if (D < 5.5) { G.damage(20); me.vy = 9; me.kx = (me.x - x) * 5; me.kz = (me.z - z) * 5; G.toast('“Sorry, didn’t see you down there.”') } } } }
      if (gs && goose) {
        goose.visible = vis; gs.st -= dt; gs.cd -= dt;
        if (G.host()) { let b = null, bd = 1e9; for (const p of G.players()) if (p.zone === 'city' && !p.car) { const d = Math.hypot(p.x - gs.x, p.z - gs.z); if (d < bd) { bd = d; b = p } } if (b) { const dx = b.x - gs.x, dz = b.z - gs.z, D = Math.hypot(dx, dz) || 1, s = gs.st > 0 ? -5 : D > 1.7 ? 5.1 : 0, p = { x: gs.x + dx / D * s * dt, z: gs.z + dz / D * s * dt }; G.push(p, .4); gs.x = p.x; gs.z = p.z; gs.r = Math.atan2(dx, dz) } }
        else if (Array.isArray(W.gp)) { const k = 1 - Math.exp(-9 * dt), x = +W.gp[0] || 0, z = +W.gp[1] || 0; if (Math.hypot(x - gs.x, z - gs.z) > 9) { gs.x = x; gs.z = z } const dx = x - gs.x, dz = z - gs.z; if (Math.hypot(dx, dz) > .05) gs.r = Math.atan2(dx, dz); gs.x += dx * k; gs.z += dz * k }
        goose.rotation.y = gs.r || 0; const dx = me.x - gs.x, dz = me.z - gs.z, D = Math.hypot(dx, dz) || 1; if (vis && !me.seat) { if (D < 1.95 && gs.cd < 0 && me.y < 1.5) { gs.cd = 1; G.damage(5); G.sfx('honk'); me.kx += dx * 6; me.kz += dz * 6 } if (Math.random() < dt * .7) G.sfx('honk', Math.max(.1, 1 - D / 25)) } goose.position.set(gs.x, .12 + Math.abs(Math.sin(T * 11)) * .14, gs.z)
      }
    },
    addRock(x, z, mine) { const m = rock.clone(); G.scene.add(m); rocks.push({ m, x, z, t: 0, mine }) }
  }
}
