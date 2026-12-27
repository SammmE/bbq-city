// Fighting. Aimed swings, blocks and parries for anything you swing, and aiming, recoil, magazines and headshots for anything you shoot.
import { THREE, C, box, limb, mat, basic } from './kit.js';
import { ITEMS } from './data.js';
import { SET } from './settings.js';
const PI = Math.PI, R = Math.random, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, out = k => 1 - (1 - k) ** 3, io = k => k * k * (3 - 2 * k);
// w wind-up, r swing, c recovery (seconds), L reach (m), st stamina, b how much a held block stops, n how many people one swing can hit, s sound
export const MELEE = {
  bat: { w: .2, r: .17, c: .2, L: 2.6, st: 5, b: .7, n: 2, s: 'wood' }, gold: { w: .25, r: .18, c: .24, L: 2.6, st: 7, b: .75, n: 2, s: 'clang' }, fish: { w: .21, r: .17, c: .22, L: 2.4, st: 5, b: .5, n: 3, s: 'slap' },
  fist: { w: .15, r: .15, c: .2, L: 2.05, st: 3, b: .55, n: 1, s: 'hit', jab: 1 },
  pan: { w: .22, r: .16, c: .2, L: 2.2, st: 5, b: .95, n: 1, s: 'clang', refl: 1 }, noodle: { w: .13, r: .15, c: .12, L: 3.3, st: 3, b: .35, n: 3, s: 'slap' }, chair: { w: .36, r: .21, c: .34, L: 2.6, st: 10, b: .92, n: 4, s: 'clang' },
  stop: { w: .4, r: .22, c: .36, L: 3.1, st: 11, b: .96, n: 4, s: 'clang', refl: 1, stun: 1 }, chicken: { w: .1, r: .13, c: .09, L: 2.1, st: 2.5, b: .3, n: 1, s: 'squeak' }, chucks: { w: .09, r: .12, c: .07, L: 2.15, st: 3, b: .2, n: 2, s: 'wood', self: 1 },
  mop: { w: .27, r: .17, c: .28, L: 3.7, st: 7, b: .65, n: 2, s: 'wood', stab: 1.45 }, sword: { w: .42, r: .23, c: .4, L: 3.3, st: 12, b: .85, n: 5, s: 'blade' }, plunger: { w: .16, r: .15, c: .16, L: 2.3, st: 3, b: .4, n: 1, s: 'pop' },
  cone: { w: .26, r: .16, c: .3, L: 2.8, st: 7, b: .6, n: 1, s: 'hit', stab: 1.3, lance: 1 }, crowbar: { w: .21, r: .16, c: .2, L: 2.5, st: 5, b: .75, n: 2, s: 'clang' }, mallet: { w: .5, r: .2, c: .42, L: 2.7, st: 13, b: .7, n: 3, s: 'squeak', slam: 1 }
};
// mag size, reload time, z how far aiming zooms, k kick up and sideways, y sight height, p where it sits when you aim, t muzzle
export const GUNS = {
  pistol: { mag: 12, rel: 1, z: .78, k: [.022, .008], y: .232, p: -.52, t: [.14, -.28], s: .8 }, rifle: { mag: 30, rel: 1.5, z: .62, k: [.009, .009], y: .262, p: -.46, t: [.14, -.72], s: .7 }, mini: { mag: 200, rel: 2.8, z: .82, k: [.005, .013], y: .33, p: -.72, t: [.12, -.76], s: .75, hy: 1 },
  hrifle: { mag: 5, rel: 2, z: .3, k: [.06, .012], y: .24, p: -.42, t: [.14, -.86], s: 1.5, scope: 1 }, xbow: { mag: 1, rel: .85, z: .55, k: [.018, .004], y: .25, p: -.5, t: [.14, -.6], s: 0 }, pump: { mag: 6, rel: .42, z: .76, k: [.055, .018], y: .225, p: -.5, t: [.15, -.86], s: 1.3, shell: 1 }
};
const IDLE = [.42, -.55, -.95, -.28, 0, .2],
  COCK = [[.6, -.42, -.85, -1.0, 0, -1.45], [-.1, -.42, -.85, -1.0, 0, 1.5], [.3, -.12, -.75, .75, 0, .12], [.36, -.4, -.42, -1.32, 0, .08]],
  END = [[-.32, -.5, -.85, -1.5, 0, 1.5], [.6, -.5, -.85, -1.5, 0, -1.4], [.16, -.72, -.95, -2.05, 0, .06], [.2, -.32, -1.55, -1.5, 0, .04]], BLK = [.44, -.52, -.78, -.2, .1, 1.02], BACK = [.62, -.75, -.6, .3, 0, -.6];
export function makeCombat(G) {
  const { me, cam, vm, sfx, bits, toast, W } = G, cb = {}, st = document.createElement('style');
  st.textContent = `#x.off{display:none}#xh,#hm{position:absolute;left:50%;top:50%;width:0;height:0}#xh i{position:absolute;background:#fff;border:2px solid var(--ink);border-radius:4px;box-sizing:border-box}#xh .a{width:7px;height:16px;margin-left:-3.5px}#xh .b{height:7px;width:16px;margin-top:-3.5px}
#xh .d{width:34px;height:9px;margin:-4.5px -17px;opacity:0;background:#ffbf3f;transition:opacity .15s}#xh .w{width:0;height:0}#hm i{position:absolute;width:20px;height:7px;margin:-3.5px -10px;border-radius:4px;background:#fff;border:2px solid var(--ink);box-sizing:border-box;opacity:0}
#cbt{position:absolute;left:50%;top:calc(50% + 46px);transform:translateX(-50%);font-size:26px;opacity:0;white-space:nowrap}#ammo{position:absolute;right:18px;bottom:16px;font-size:46px;line-height:1;text-align:right;display:none}#ammo small{font-size:24px;opacity:.8;margin-left:8px}
#scope{position:fixed;inset:0;display:none;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0 36vmin,#120a1e 36.6vmin)}#scope:before,#scope:after{content:'';position:absolute;background:#120a1e}#scope:before{left:50%;top:14vh;bottom:14vh;width:2px;margin-left:-1px}#scope:after{top:50%;left:calc(50% - 36vmin);width:72vmin;height:2px;margin-top:-1px}#hud.sc #x,#hud.sc #xh{display:none}`; document.head.append(st);
  const hud = document.getElementById('hud'), mk = (id, h = '', cls = '') => { const e = document.createElement('div'); e.id = id; e.className = cls; e.innerHTML = h; hud.append(e); return e };
  const sco = document.createElement('div'); sco.id = 'scope'; hud.before(sco); const X = document.getElementById('x'), xh = mk('xh', '<i class="a"></i><i class="a"></i><i class="b"></i><i class="b"></i><i class="d"></i>'), hm = mk('hm', '<i></i><i></i><i></i><i></i>'), txt = mk('cbt', '', 'o'), ammo = mk('ammo', '', 'o'), xi = [...xh.children], hi = [...hm.children]; let hmT = 0, txT = 0, dirT = 0;
  // ---------- state
  let ph = 0, t = 0, dir = 0, seen = new Set(), landed = 0, queue = 0, hv = 0, k0 = 'bat', alt = false, gt = 9, lastUp = -9, stag = 0, rip = 0, stop = 0, from = IDLE, cur = [...IDLE], mx = 0, my = 0, sx = 0, sy = 0, next = 0, T = 0, eq = 0, kT = 0, kick = 0, pa = 0, pang = 0, lastD = 0;
  let gunT = 0, buf = 0, rel = 0, relM = 1, ads = 0, rv = 0, kp = 0, ky = 0, kr = 0, spin = 0, flash = 0, blm = 0, aimTog = false; const mags = {}; cb.kp = cb.ky = cb.kr = 0;
  const held = () => G.held(), mel = () => { const k = held(); return ITEMS[k]?.weapon ? MELEE[k] || MELEE.bat : null }, gun = () => ITEMS[held()]?.gun ? GUNS[held()] || GUNS.pistol : null;
  const free = () => !me.dead && !me.seat && !(me.ride >= 0 && !G.openRide()) && !me.loot && !me.part && me.carry < 0 && !(me.rc >= 0) && !me.placing && !(me.prop >= 0) && !(me.poo > 0) && !(me.slp > 0) && !G.blocked() && !G.phoneOn() && !(me.jl && held() !== 'fist');
  const say = (s, c = '#fff') => { txt.textContent = s; txt.style.color = c; txT = .75 }, mark = (c, big) => { hmT = big ? .32 : .17; hm.style.setProperty('--c', c); for (const e of hi) e.style.background = c };
  const fw = () => [-Math.sin(me.yaw), -Math.cos(me.yaw)], eye = () => cam.position.y, slow = () => (me.curse.arm && !me.fists ? 1.35 : 1) * (me.wind ? 1.5 : 1), tired = v => { me.lung = Math.max(0, me.lung - v); me.rest = .55; if (me.lung <= 0 && !me.wind) { me.wind = 1; sfx('cough', .5) } };
  // is there a wall between me and that spot?
  const wall = (x, z, y = me.y + 1.2) => { const d = Math.hypot(x - me.x, z - me.z), L = G.cols(); for (let s = .35; s < d - .35; s += .3) { const a = me.x + (x - me.x) * s / d, b = me.z + (z - me.z) * s / d; if (L.some(c => !c.down && a > c.x0 && a < c.x1 && b > c.z0 && b < c.z1 && y < (c.h ?? 2.4))) return true } return false };
  const targets = () => { const l = G.foes().filter(f => f.zone === me.zone); if (me.zone === 'city' && !G.night()) for (const p of G.peds) if (!(p.fl > 0) && p.x !== undefined) l.push({ k: 'ped', o: p, x: p.x, z: p.z, r: .4, y0: me.y - .4, y1: me.y + 1.95 }); for (const [id, q] of G.pals) if (q.p.zn === me.zone && !q.p.dd) l.push({ k: 'pal', o: q, id, x: q.x, z: q.z, r: .42, y0: q.y, y1: q.y + 2 }); return l };
  const headY = f => f.y0 + (f.y1 - f.y0) * .79;
  // ---------- hands
  const aimDir = () => { const a = Math.abs(mx), b = Math.abs(my); if (Math.hypot(mx, my) < 9) return next; return a > b * 1.1 ? mx > 0 ? 1 : 0 : my > 0 ? 2 : 3 };
  function begin(k) { k0 = k; const M = MELEE[k] || MELEE.bat; dir = aimDir(); if (M.jab) dir = dir === 2 || dir === 3 ? dir : next; lastD = dir; next = dir === 0 ? 1 : dir === 1 ? 0 : 1 - next & 1; ph = 1; t = 0; hv = 0; landed = 0; seen = new Set(); queue = 0; from = [...cur]; alt = false; gt = 9; me.sw++; me.sd = dir; sfx('swing', .35) }
  cb.swing = k => { if (stag > 0 || kick > .25) return; if (ph === 1 || ph === 2) { queue = 1; return } if (ph === 3 && !landed && t < (MELEE[k0] || MELEE.bat).c * .5) { queue = 1; return } begin(k) };
  function strikeAt(f, M, mul, fx, fz, hd) {
    const I = ITEMS[k0], kn = (I.knock || 1) * 7 * (1 + hv * .6), hp = f.o?.hp; let d = (I.dmg || 1) * mul * (hd ? 1.5 : 1); d = Math.round(d * 10) / 10;
    if (f.k === 'ped') { G.fling(f.o.i, fx * (5 + hv * 4), fz * (5 + hv * 4)) } else if (f.k === 'pal') { G.send('bonk', f.id, +(fx * cl(kn, -11, 11)).toFixed(1), +(fz * cl(kn, -11, 11)).toFixed(1), dir) } else { G.hurtFoe(f, d, fx * kn, fz * kn); if (M.stun || hv > .8) G.stun(f, fx * kn, fz * kn) }
    const dead = hp !== undefined && hp > 0 && f.o.hp <= 0; sfx(M.s === 'hit' ? 'hit' : 'm_' + M.s, .9); if (M.s !== 'hit') sfx('hit', .4); mark(dead ? '#ff5a4a' : hd ? '#ffbf3f' : '#fff', dead); if (dead) sfx('kill', .7); else if (hd && !M.jab) say('BONK', '#ffbf3f'); if (rip > 0 && mul > 1.6) say('RIPOSTE', '#b4e24a');
    const y = cl(eye() + Math.tan(me.pitch) * Math.hypot(f.x - me.x, f.z - me.z), f.y0 + .3, f.y1); for (let i = 0; i < 5 + hv * 6; i++)bits.puff(f.x - fx * f.r * .7, y, f.z - fz * f.r * .7, i % 2 ? '#ffe14d' : '#fff', { vx: (R() - .5) * 7 + fx * 3, vy: R() * 4, vz: (R() - .5) * 7 + fz * 3, r: .05 + R() * .1, life: .3 + R() * .2, g: 7 }); return dead
  }
  // the blade sweeps from one side to the other, so turning into a swing makes it land sooner
  function sweep(u0, u1, M) {
    const e0 = cut(u0), e1 = cut(u1), [fx, fz] = fw(), rx = -fz, rz = fx, I = ITEMS[k0], A = 1.25, a0 = lerp(A, -A, e0) * (dir === 1 ? -1 : 1), a1 = lerp(A, -A, e1) * (dir === 1 ? -1 : 1), lo = Math.min(a0, a1), hi2 = Math.max(a0, a1);
    const L = M.L * (dir === 3 ? 1.14 : 1) * (me.crouch ? .9 : 1), run = M.lance && dir === 3 ? 1 + Math.min(1.6, me.move * 1.05) : 1, mul = (dir === 2 ? 1.3 : dir === 3 ? (M.stab || .95) : 1) * (1 + hv * .75) * (rip > 0 ? 2 : 1) * run;
    if (seen.size < M.n && (dir < 2 || e1 > .45)) for (const f of targets()) {
      if (seen.has(f.o) || seen.size >= M.n) continue; const dx = f.x - me.x, dz = f.z - me.z, d = Math.hypot(dx, dz); if (d > L + f.r) continue; const fd = dx * fx + dz * fz, ang = Math.atan2(dx * rx + dz * rz, fd), pad = d < f.r + .7 ? 1 : Math.atan(f.r / d) + .1; if (dir < 2 ? ang + pad < lo || ang - pad > hi2 : Math.abs(ang) > pad + (dir === 2 ? .2 : .08)) continue;
      const y = eye() + Math.tan(me.pitch) * d; if (y < f.y0 - .75 || y > f.y1 + .8 || me.y > f.y1 || me.y + 2.5 < f.y0) continue; if (d > 1.3 && wall(f.x, f.z)) continue;
      const hd = f.k !== 'b' && f.k !== 'an' && (dir === 2 ? me.pitch > -.32 : y > headY(f)), n = seen.size; seen.add(f.o); strikeAt(f, M, mul * (n ? .7 : 1), fx, fz, hd); landed++; stop = Math.max(stop, .045 + hv * .04 + (M.w > .3 ? .03 : 0)); G.shake(.1 + hv * .16 + (M.w > .3 ? .1 : 0)); kr += (dir === 1 ? 1 : -1) * .02
    }
    if (M.slam && dir === 2 && e0 < .9 && e1 >= .9) { const x = me.x + fx * 2, z = me.z + fz * 2; G.shake(.5 + hv * .4); sfx('boom', .35); for (let i = 0; i < 22; i++) { const a = i * .286; bits.puff(x, me.y + .2, z, i % 2 ? '#ffd0e4' : '#fff', { vx: Math.cos(a) * 9, vy: 1.5, vz: Math.sin(a) * 9, r: .18, life: .4, grow: 1.5 }) } for (const f of targets()) if (!seen.has(f.o) && f.k !== 'ped' && Math.hypot(f.x - x, f.z - z) < 3.1 + f.r && me.y < f.y1 && me.y + 2 > f.y0 && !wall(f.x, f.z)) { seen.add(f.o); const q = Math.hypot(f.x - x, f.z - z) || 1; strikeAt(f, M, .6 * (1 + hv), (f.x - x) / q, (f.z - z) / q, 0); landed++ } }
  }
  const cut = u => u < .12 ? u * 1.2 : io(cl((u - .05) / .95));
  function endSwing(M) { ph = 3; t = 0; from = [...cur]; if (!landed) { tired(M.st * .4); if (M.self && R() < .09) { sfx('m_wood'); G.damage(3); G.shake(.3); say('OW. THAT WAS YOU', '#ff8a7a') } } rip = 0; hv = 0; if (queue && landed && stag <= 0) begin(held()) }
  // ---------- blocking. d is the damage coming in, s where it comes from, f the one who threw it. Gives back what gets through.
  const facing = (s, w = 1.15) => { const [fx, fz] = fw(), dx = s.x - me.x, dz = s.z - me.z, d = Math.hypot(dx, dz); return d < .35 || (dx * fx + dz * fz) / d > Math.cos(w) };
  const clang = (v = 1) => { sfx('parry', v); const [fx, fz] = fw(); for (let i = 0; i < 12; i++)bits.puff(me.x + fx * .9, eye() - .15, me.z + fz * .9, i % 3 ? '#ffe14d' : '#fff', { vx: fx * 3 + (R() - .5) * 8, vy: R() * 5 - 1, vz: fz * 3 + (R() - .5) * 8, r: .035 + R() * .05, life: .35, g: 9, ink: 0 }) };
  const perfect = () => gt < .3;
  function parry() { rip = 1.3; kick = 0; me.lung = Math.min(100, me.lung + 12); me.wind = 0; clang(); say('PARRY', '#b4e24a'); G.shake(.22); stop = .06; pa = .25; gt = .12 }
  cb.guard = (d, s, f) => {
    const M = mel(); if (!alt || !M || stag > 0 || !(ph === 0 || ph === 3) || !facing(s)) return d; if (perfect()) { parry(); if (f) G.stun(f, -(me.x - s.x) * 4, -(me.z - s.z) * 4, 1); cb.parried = (cb.parried || 0) + 1; return 0 }
    tired(Math.min(40, d * (1.35 - M.b) * 1.5)); sfx('m_' + (M.s === 'hit' ? 'wood' : M.s), .8); G.shake(.2); pa = .2; if (me.wind) { broken(); return Math.round(d * .8) } say('BLOCK'); return Math.round(d * (1 - M.b) * 10) / 10
  };
  function broken() { stag = .85; alt = false; ph = 0; from = [...cur]; t = 0; say('GUARD BROKEN', '#ff5a4a'); sfx('hurt', .7); G.shake(.5) }
  // something is flying at me: 0 it hits, 1 it goes back where I look, 2 it stops here
  cb.bounce = s => { const M = mel(); if (!M || !facing({ x: me.x - (s.vx || 0), z: me.z - (s.vz || 0) })) return 0; const bat = ph === 2 && t / M.r > .1, b = alt && stag <= 0 && (ph === 0 || ph === 3); if (!bat && !b) return 0; if (bat || perfect() || M.refl) { const d = G.look(), v = bat ? 30 : 22; s.vx = d.x * v; s.vy = d.y * v + 2; s.vz = d.z * v; s.t = 2.5; s.mine = 1; clang(.8); if (bat) { sfx('m_' + (M.s === 'hit' ? 'wood' : M.s)); say('HOME RUN', '#ffbf3f') } else say('RETURN TO SENDER', '#b4e24a'); return 1 } tired(7); sfx('m_wood', .7); pa = .2; return 2 };
  // a friend hit me
  cb.bonk = (id, kx, kz) => { const q = G.pals.get(id); if (!q) return 0; const M = mel(); if (alt && M && stag <= 0 && (ph === 0 || ph === 3) && facing(q)) { if (perfect()) { parry(); G.send('pry', id); return 1 } tired(12 * (1.35 - M.b)); me.kx += kx * .25; me.kz += kz * .25; sfx('m_' + (M.s === 'hit' ? 'wood' : M.s), .8); pa = .2; if (me.wind) broken(); else { say('BLOCK'); return 1 } } return 0 };
  cb.pried = () => { stag = .75; ph = 0; t = 0; alt = false; queue = 0; from = [...cur]; clang(); G.shake(.4); say('PARRIED', '#ff8a7a') };
  cb.stagger = v => { stag = Math.max(stag, v) };
  // ---------- the boot
  cb.boot = () => { if (kick > 0 || stag > 0 || !free() || ph === 2) return; kick = .55; kT = 0; ph = 0; queue = 0; tired(9); sfx('swing', .6); me.sw++; me.sd = 4; setTimeout(() => { if (me.dead || stag > 0) return; const [fx, fz] = fw(); let n = 0; for (const f of targets()) { const dx = f.x - me.x, dz = f.z - me.z, d = Math.hypot(dx, dz); if (n > 1 || d > 1.75 + f.r || (dx * fx + dz * fz) / (d || 1) < .6 && d > .8 || me.y > f.y1 || me.y + 1.6 < f.y0 || wall(f.x, f.z)) continue; n++; if (f.k === 'ped') G.fling(f.o.i, fx * 7, fz * 7); else if (f.k === 'pal') G.send('bonk', f.id, +(fx * 11).toFixed(1), +(fz * 11).toFixed(1), 4); else { G.hurtFoe(f, .4, fx * 13, fz * 13); G.stun(f, fx * 13, fz * 13) } mark('#fff') } if (n) { sfx('hit'); sfx('fart', .12); G.shake(.3) } }, 130) };
  // ---------- guns
  const bbs = () => me.inv.bb || 0, mag = k => { const I = ITEMS[k].gun, X = GUNS[k]; const m = mags[k] ?? X.mag; return I.free ? m : Math.min(m, bbs()) };
  cb.mag = mag; cb.reload = () => { const k = held(), X = gun(); if (!X || rel > 0 || !free()) return; const I = ITEMS[k].gun, m = mag(k), mx2 = I.free ? X.mag : Math.min(X.mag, bbs()); if (m >= mx2) { if (!I.free && !bbs()) toast('Out of BBs. Pellet Palace has more.', 1.5); return } rel = relM = X.rel * (me.curse.arm ? 1.3 : 1); aimTog = false; sfx('mag', .7) };
  function tick(k, X, dt) { gunT -= dt; buf -= dt; if (rel > 0) { rel -= dt; if (rel <= 0) { const I = ITEMS[k].gun, top = I.free ? X.mag : Math.min(X.mag, bbs()); if (X.shell) { mags[k] = Math.min(top, mag(k) + 1); sfx('shell'); if (mags[k] < top && buf <= 0) rel = relM = X.rel } else { mags[k] = top; sfx('mag2') } } } if (buf > 0 && gunT <= 0 && (rel <= 0 || X.shell)) { buf = 0; cb.fire(k) } }
  cb.fire = k => {
    const I = ITEMS[k].gun, X = GUNS[k]; if (stag > 0 || kick > .2) return; if (gunT > 0) { if (gunT < .2) buf = .22; return } if (rel > 0) { if (X.shell && mag(k) > 0) { buf = .2; rel = 0 } return }
    if (!I.free && !bbs()) { gunT = .35; sfx('dry'); toast('Out of BBs. Pellet Palace has more.', 1.5); return } if (mag(k) <= 0) { cb.reload(); return }
    gunT = I.rate; mags[k] = mag(k) - 1; if (!I.free) me.inv.bb--; me.sw++; me.sd = 5; const a = ads; rv = Math.min(1.6, rv + 1); flash = .05; blm = Math.min(1, blm + (I.auto ? .16 : .5)); if (I.quiet) sfx('twang'); else sfx('shot', X.s); if (k === 'hrifle') sfx('boom', .22); G.gunshot(I.quiet);
    const cr = me.crouch ? .7 : 1, sp = (I.pel ? I.spread * (a > .6 ? .75 : 1) : I.spread * lerp(1.25, .16, a)) * (1 + me.move * lerp(.9, .35, a)) * (1 + blm * lerp(1.1, .5, a)) * cr * (1 + G.F.sway * .8 + G.F.drunk), o = cam.getWorldPosition(new THREE.Vector3()), cs = G.cols(), fl = G.floor(), fs = G.foes().filter(f => f.zone === me.zone), dm = new Map();
    for (let i = 0; i < (I.pel || 1); i++) {
      const an = R() * 6.283, q = Math.sqrt(R()) * sp, d = new THREE.Vector3(Math.cos(an) * q, Math.sin(an) * q, -1).normalize().applyQuaternion(cam.quaternion), hz = d.x * d.x + d.z * d.z || 1e-6; let best = null, bt = I.pel ? 28 : 70, hd = 0;
      for (const f of fs) { const s = ((f.x - o.x) * d.x + (f.z - o.z) * d.z) / hz; if (s < 0 || s > bt) continue; const px = o.x + d.x * s - f.x, pz = o.z + d.z * s - f.z, py = o.y + d.y * s; if (px * px + pz * pz < f.r * f.r * 1.25 && py > f.y0 - .1 && py < f.y1 + .15) { best = f; bt = s; hd = f.k !== 'b' && f.k !== 'an' && py > headY(f) } }
      for (let s = .4; s < bt; s += .35) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s; if (y < fl - .05 || cs.some(c => !c.down && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && y < (c.h ?? 2.4))) { best = null; bt = s; break } }
      const v = 95, q2 = new THREE.Vector3(lerp(.24, 0, a), lerp(-.2, -.06, a), X.t[1] - .3).applyQuaternion(cam.quaternion).add(o), hx = o.x + d.x * bt, hy = o.y + d.y * bt, hz2 = o.z + d.z * bt; bits.puff(q2.x, q2.y, q2.z, '#fff6c8', { vx: (hx - q2.x) / bt * v, vy: (hy - q2.y) / bt * v, vz: (hz2 - q2.z) / bt * v, r: I.pel ? .028 : .04, life: Math.min(.5, bt / v + .02), ink: 0, drag: 0 });
      if (best) { const e = dm.get(best) || { d: 0, h: 0 }; e.d += I.d * (hd ? 2 : 1); e.h = e.h || hd; e.x = d.x; e.z = d.z; dm.set(best, e); bits.puff(hx, hy, hz2, hd ? '#ffbf3f' : '#fff', { r: .07, life: .18, grow: 2, ink: 0 }) } else if (bt < 60) for (let j = 0; j < (I.auto || I.pel ? 1 : 3); j++)bits.puff(hx - d.x * .1, hy, hz2 - d.z * .1, j ? '#c9b8a8' : '#fff', { vx: (R() - .5) * 2 - d.x * 2, vy: R() * 2, vz: (R() - .5) * 2 - d.z * 2, r: .05, life: .22, ink: 0, g: 5 })
    }
    for (const [f, e] of dm) { const hp = f.o.hp; G.hurtFoe(f, Math.round(e.d * 10) / 10, e.x * (I.pel ? 9 : 4), e.z * (I.pel ? 9 : 4), true); const dead = hp > 0 && f.o.hp <= 0; mark(dead ? '#ff5a4a' : e.h ? '#ffbf3f' : '#fff', dead); sfx(dead ? 'kill' : e.h ? 'ding' : 'tick', .6); if (e.h && !I.auto) say(dead ? 'BRAIN FREEZE' : 'HEADSHOT', '#ffbf3f') }
    // kick: part of it stays, the rest comes back by itself
    const u = X.k[0] * lerp(1, .72, a) * cr, s2 = X.k[1] * (R() - .5) * 2; kp += u; ky += s2; kr += (R() - .5) * u * .8; me.pitch = cl(me.pitch + u * .3, -1.45, 1.45); G.shake(k === 'hrifle' || I.pel ? .22 : .03); if (!I.quiet && !I.pel) { const c = new THREE.Vector3(.3, -.18, -.5).applyQuaternion(cam.quaternion).add(o), [fx, fz] = fw(); bits.puff(c.x, c.y, c.z, C.mustard, { vx: -fz * 2.4, vy: 2.2, vz: fx * 2.4, r: .022, life: .5, g: 9, ink: 0 }) }
    if (I.pel) setTimeout(() => sfx('pump', .7), 210); if (mags[k] <= 0 && (I.free || bbs() > 0)) setTimeout(() => { if (held() === k) cb.reload() }, I.free ? 60 : 260)
  };
  // ---------- input
  cb.can = () => !!(mel() || gun()) && free();
  cb.alt = (on, tog) => { if (!on) { if (!tog) alt = false; return } if (!cb.can()) return; if (gun()) { if (tog) aimTog = !aimTog; else alt = true; return } if (stag > 0 || ph === 2) return; if (ph === 1) { ph = 0; t = 0; from = [...cur]; queue = 0 } alt = true; gt = T - lastUp < .42 ? 1 : 0; lastUp = T; hv = 0; sfx('swing', .2) };
  cb.off = () => { alt = false; aimTog = false; queue = 0 };
  cb.moved = (dx, dy) => { mx += dx; my += dy; sx += dx; sy += dy };
  cb.sens = () => ads > .05 && gun() ? lerp(1, .25 + GUNS[held()].z * .6, ads) : 1;
  cb.zoom = () => { const X = gun(); return X ? lerp(1, X.z, io(cl(ads))) : 1 }; cb.quick = () => ads > .02 && !!gun();
  cb.speed = () => { const M = mel(); if (stag > 0) return .45; if (gun() && ads > .4) return .58; if (!M) return 1; return alt ? .62 : ph === 1 ? .86 : 1 };
  cb.noRun = () => alt || (aimTog && !!gun()); cb.busy = () => ph > 0 || alt || stag > 0; cb.pub = () => (alt && free() ? { gd: 1 } : me.sd ? { sd: me.sd } : {});
  Object.defineProperties(cb, { ads: { get: () => ads }, ph: { get: () => ph }, blocking: { get: () => alt && !!mel() }, stag: { get: () => stag }, rip: { get: () => rip }, rel: { get: () => rel }, dir: { get: () => dir } });
  // phone players: hold to block, tap to aim
  const tb = document.querySelector('#tb [data-k="alt"]'); if (tb) { tb.addEventListener('pointerdown', () => cb.alt(true, !!gun())); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) tb.addEventListener(e, () => { if (!gun()) cb.alt(false) }) }
  // a star over somebody who is about to hit you
  const gm = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); const p = f => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 8 : 28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.fill() }; g.lineWidth = 7; g.strokeStyle = C.ink; p('#ffbf3f'); g.stroke(); p('#fff2a0'); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: x, depthTest: false, fog: false }) })(), stars = [];
  cb.warn = (x, y, z, big = 1) => { let s = stars.find(q => q.t <= 0); if (!s) { if (stars.length > 7) return; s = { m: new THREE.Sprite(gm), t: 0 }; s.m.renderOrder = 9; G.scene.add(s.m); stars.push(s) } s.t = .3; s.b = big; s.m.position.set(x, y, z); sfx('glint', .35) };
  // swoosh behind the blade
  const N = 11, tp = new Float32Array(N * 2 * 3), tg = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3) } tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); const tc = new Float32Array(N * 2 * 4); for (let i = 0; i < N; i++)for (let j = 0; j < 2; j++)tc.set([1, 1, 1, (1 - i / (N - 1)) * (j ? .55 : .1)], (i * 2 + j) * 4); tg.setAttribute('color', new THREE.BufferAttribute(tc, 4)); tg.setIndex(ix);
  const trail = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2, depthWrite: false, fog: false })); trail.frustumCulled = false; trail.visible = false; cam.add(trail);
  const eu = new THREE.Euler(), mt = new THREE.Matrix4(), qt = new THREE.Quaternion(), v1 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), mir = () => me.curse.arm ? -1 : 1;
  const swingPose = u => { const e = cut(cl(u)), a = COCK[dir], b = END[dir], p = a.map((v, i) => lerp(v, b[i], e)); if (dir < 2) { p[2] -= Math.sin(e * PI) * .4; p[1] -= Math.sin(e * PI) * .09; p[3] = lerp(a[3], b[3], Math.min(1, e * 2.2)) } if (dir === 2) p[2] -= Math.sin(e * PI) * .2; return p };
  function drawTrail(M) { const L = Math.min(1.5, .95 + (M.L - 2.4) * .4), u = t / M.r; trail.visible = ph === 2 && !M.jab && u > .12 && u < 1.05; if (!trail.visible) return; for (let i = 0; i < N; i++) { const p = swingPose(Math.max(.02, u - i * .055)); eu.set(p[3], p[4], p[5]); mt.compose(v1.set(p[0], p[1], p[2]), qt.setFromEuler(eu), one); for (let j = 0; j < 2; j++) { v1.set(0, j ? L : L * .45, 0).applyMatrix4(mt); tp.set([v1.x * mir(), v1.y, v1.z], (i * 2 + j) * 3) } } tg.attributes.position.needsUpdate = true }
  const fl = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: '#ffe88a', transparent: true, opacity: .95, side: 2, depthWrite: false, fog: false }); for (let i = 0; i < 3; i++) { const s = new THREE.Shape(); for (let j = 0; j < 10; j++) { const a = j * PI / 5 + i, r = j % 2 ? .045 : .15; s.lineTo(Math.cos(a) * r, Math.sin(a) * r) } const q = new THREE.Mesh(new THREE.ShapeGeometry(s), m); if (i) q.rotation.y = i > 1 ? PI / 2 : 0; if (i > 1) q.position.z = -.08; fl.add(q) } }
  const boot = new THREE.Group(); limb(boot, [0, 0, .75], [0, 0, .12], .13, '#3f5f9a', .014); box(boot, .24, .36, .15, C.ink, 0, .02, 0, .014); box(boot, .26, .38, .05, C.coral, 0, .02, -.09, .014); boot.visible = false; cam.add(boot);
  // ---------- every frame, before the camera is placed
  cb.step = (dt, time) => {
    T = time; const k = held(), M = mel(), X = gun(), ok = free(); if (!ok) { if (ph || alt || aimTog) { ph = 0; alt = false; aimTog = false; queue = 0 } } if (!M && ph) ph = 0;
    mx *= Math.exp(-9 * dt); my *= Math.exp(-9 * dt); sx *= Math.exp(-11 * dt); sy *= Math.exp(-11 * dt); gt += dt; stag = Math.max(0, stag - dt); rip = Math.max(0, rip - dt); kick = Math.max(0, kick - dt); kT += dt; pa = Math.max(0, pa - dt); eq = Math.min(1, eq + dt * 4.5); if (alt && M) me.rest = Math.max(me.rest || 0, .12); blm = Math.max(0, blm - dt * 2.2);
    const rec = Math.exp(-11 * dt); kp *= rec; ky *= rec; kr *= rec; rv = Math.max(0, rv - dt * (X?.shell || X?.scope ? 4 : 9)); flash -= dt; cb.kp = kp; cb.ky = ky; cb.kr = kr;
    if (X && ok) { tick(k, X, dt); if (ITEMS[k].gun.auto && G.down()) cb.fire(k) } else { rel = 0; buf = 0 }
    const want = X && ok && (alt || aimTog) && rel <= 0 ? 1 : 0; ads = cl(ads + (want ? 1 : -1) * dt * (X?.scope ? 5 : X?.hy ? 4 : 7)); if (!X) ads = 0;
    if (stop > 0) stop -= dt; else if (M && ph) {
      t += dt / (ph === 1 ? slow() * (rip > 0 ? .6 : 1) : ph === 3 ? slow() : 1);
      if (ph === 1 && t >= M.w) { if (G.down() && hv < 1 && !M.jab) { t = M.w; hv = Math.min(1, hv + dt / .42); if (hv >= 1) sfx('glint', .5) } else { if (hv < .25) hv = 0; ph = 2; t = 0; tired(M.st * (1 + hv * .6)); sfx('swing', M.w > .3 ? 1.4 : 1); if (dir === 3) { const [fx, fz] = fw(); me.kx += fx * (M.lance ? 4.5 : 2.5); me.kz += fz * (M.lance ? 4.5 : 2.5) } } }
      if (ph === 2) { const u = t / M.r; pang = pang > u ? 0 : pang; sweep(pang, Math.min(1, u), M); pang = u; if (u >= 1) { pang = 0; endSwing(M) } } else pang = 0;
      if (ph === 3 && queue && t >= M.c * .5 && stag <= 0) begin(k); else if (ph === 3 && t >= M.c) { ph = 0; t = 0 }
    }
    // stars, marks, crosshair
    cb.tickNums(dt);
    for (const s of stars) { s.t -= dt; s.m.visible = s.t > 0; if (s.t > 0) { const q = Math.sin(cl(s.t / .3) * PI); s.m.scale.setScalar((.35 + .5 * q) * s.b); gm.rotation = s.t * 4 } }
    hmT -= dt; txT -= dt; txt.style.opacity = cl(txT * 4); txt.style.transform = `translateX(-50%) scale(${1 + cl((txT - .62) * 4, 0, .5)})`; const ho = cl(hmT * 12); hi.forEach((e, i) => { const a = PI / 4 + i * PI / 2, r = 13 + cl(hmT * 3) * 12; e.style.opacity = ho; e.style.transform = `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${a}rad)` });
    const g = X && ok, sp = g ? cl(8 + (ITEMS[k].gun.spread * 520 * lerp(1.25, .3, ads)) * (1 + me.move * .9) * (1 + blm * 1.1) + rv * 9, 6, 110) : 0, hide = ads > .7 && !X?.pel; xi.slice(0, 4).forEach((e, i) => { e.style.display = g && !hide ? 'block' : 'none'; if (g) e.style.transform = i < 2 ? `translateY(${(i ? 1 : -1) * sp - 8}px)` : `translateX(${(i > 2 ? 1 : -1) * sp - 8}px)` });
    const dv = xi[4]; if (M && ok && (ph === 1 || alt)) { dirT = .2 } dirT -= dt; dv.style.opacity = M && ok && dirT > 0 && ph > 0 ? .95 : 0; const DA = [[-1, 0], [1, 0], [0, 1], [0, -1]][dir]; dv.style.transform = `translate(${DA[0] * 42}px,${DA[1] * 42}px) rotate(${dir < 2 ? 90 : 0}deg) scaleX(${1 + hv * .8})`; dv.style.background = hv >= 1 ? '#ff5a4a' : rip > 0 ? '#b4e24a' : '#ffbf3f';
    const sc = !!(X?.scope && ads > .82 && ok); sco.style.display = sc ? 'block' : 'none'; hud.classList.toggle('sc', sc); cb.scoped = sc; ammo.style.display = X && ok ? 'block' : 'none'; if (X && ok) { const s = rel > 0 && !X.shell ? '…' : mag(k) + '', s2 = ITEMS[k].gun.free ? '∞' : Math.max(0, bbs() - mag(k)) + '', key = s + '/' + s2; if (cb.ak !== key) { cb.ak = key; ammo.innerHTML = `${s}<small>${s2}</small>` } }
    if (tb) { const w = X ? 'Aim' : M ? 'Block' : ''; if (cb.tw !== w) { cb.tw = w; tb.textContent = w || 'Block'; tb.style.opacity = w ? 1 : .4 } }
    boot.visible = kick > .05 && ok; if (boot.visible) { const q = Math.sin(cl(kT / .34) * PI); boot.position.set(.12 * mir(), -.75 + q * .42, -.35 - q * .85); boot.rotation.x = .55 - q * .35 }
  };
  const act = () => G.running();
  cb.equip = k => { eq = 0; rel = 0; ads = 0; ph = 0; t = 0; hv = 0; buf = 0; if (ITEMS[k]?.weapon || ITEMS[k]?.gun) sfx('swing', .25); fl.removeFromParent(); if (GUNS[k] && ITEMS[k].gun && !ITEMS[k].gun.quiet) { fl.position.set(0, GUNS[k].t[0], GUNS[k].t[1] - .08); vm.add(fl) } };
  // ---------- where the thing in your hand is
  cb.pose = (k, time, bob) => {
    const M = ITEMS[k]?.weapon ? MELEE[k] || MELEE.bat : null, X = ITEMS[k]?.gun ? GUNS[k] || GUNS.pistol : null; if (!M && !X) { trail.visible = false; return false } const e = 1 - out(eq), sw = cl(sx * .0011, -.07, .07), sh = cl(sy * .0011, -.06, .06), b = Math.sin(time * 8) * .014 * me.move, b2 = Math.cos(time * 4) * .012 * me.move;
    if (M) {
      let p; if (me.swT > 0) { const q = Math.sin((1 - me.swT / .38) * PI); p = [.42 - q * .35, -.55, -.95 - q * .15, -.28 - q * 1.15, q * .5, .2 + q * .75] }
      else if (stag > 0) p = from.map((v, i) => lerp(v, BACK[i], out(cl(1 - (stag - .35) * 2.2)))); else if (ph === 1) { const q = out(cl(t / M.w)); p = from.map((v, i) => lerp(v, COCK[dir][i], q)); if (hv > 0) { p[0] += Math.sin(time * 50) * .006 * hv; p[3] += (dir === 2 ? .3 : 0) * hv; p[2] += .08 * hv } }
      else if (ph === 2) p = swingPose(t / M.r); else if (ph === 3) { const q = io(cl(t / M.c)); p = from.map((v, i) => lerp(v, (alt ? BLK : IDLE)[i], q)) } else { const q = 1 - Math.exp(-(alt ? 26 : 13) * (cb.dt || .016)); p = cur.map((v, i) => lerp(v, (alt ? BLK : IDLE)[i], q)) }
      if (M.jab && ph) { const s = ph === 2 ? Math.sin(cl(t / M.r) * PI) : 0, sd = dir === 1 ? -1 : 1; p = ph === 1 ? [.4 * sd, -.42, -.62, 0, 0, 0] : ph === 2 ? [lerp(.34 * sd, 0, s), -.36 + s * .12, -.62 - s * .75, -.1, 0, 0] : [.36 * sd, -.46, -.75, 0, 0, 0] }
      cur = p; const pk = pa > 0 ? Math.sin(pa * 16) * .09 : 0; vm.position.set(p[0] - sw + b2, p[1] + Math.abs(b) + sh - e * .8 + pk, p[2] + pk); vm.rotation.set(p[3] - e * .9, p[4] + sw, p[5] + sw * 1.2); drawTrail(M); return true
    }
    trail.visible = false; const a = io(cl(ads)), r = cl(rel > 0 ? Math.sin(cl(1 - rel / relM) * PI) * 1.25 : 0), run = act() && me.move > 1 && a < .1 && rv <= 0 ? 1 : 0; cb.rn = lerp(cb.rn || 0, run, 1 - Math.exp(-9 * (cb.dt || .016))); const rn = cb.rn, X0 = lerp(.26, 0, a), Y0 = lerp(-.36, -X.y, a), Z0 = lerp(-.62, X.p, a), kb = lerp(1, .55, a);
    vm.position.set(X0 - sw * (1 - a * .7) + b2 * (1 - a * .8) - rn * .06, Y0 + (Math.abs(b) * (1 - a * .85)) + sh * (1 - a * .7) - e * .6 - r * .1 + rv * .01 * kb - rn * .05, Z0 + rv * .075 * kb + (X.shell && gunT > 0 && gunT < .55 ? Math.sin(gunT / .55 * PI) * .05 : 0)); vm.rotation.set(rv * .09 * kb - e * .8 - r * .18 - rn * .35, .03 * (1 - a) + sw * (1 - a) + rn * .7, r * .6 + sw * .8 * (1 - a)); fl.visible = flash > 0; if (flash > 0) fl.rotation.z = R() * 6; vm.visible = vm.visible && !cb.scoped; return true
  };
  // friends' arms, seen from outside. The thing they hold sits in front of them and swings around them.
  cb.friend = (q, p, dt) => {
    const n = +p.sw || 0, A = q.a.p, h = q.h, g = ITEMS[p.it]?.gun, w = ITEMS[p.it]?.weapon; if (n !== q.sw) { q.sw = n; q.sd = p.sd | 0; q.st = q.sd === 5 ? .14 : w ? .46 : .3 }
    h.rotation.order = 'YXZ'; h.position.set(.45, .75, .35); h.rotation.set(g ? 0 : .9, 0, 0); const two = v => { A.armR.rotation.set(v, 0, -.25); if (A.armL) A.armL.rotation.set(v, 0, .55) };
    if (q.st > 0) {
      q.st -= dt; const u = cl(1 - q.st / (q.sd === 5 ? .14 : w ? .46 : .3)); if (q.sd === 5) { two(-1.45); h.position.set(.18, 1.12 + Math.sin(u * PI) * .05, .45); h.rotation.set(0, PI, 0) } else if (q.sd === 4) { A.legR.rotation.x = -1.6 * Math.sin(u * PI) } else if (!w) { A.armR.rotation.x = -2.6 * Math.sin(u * PI) - .4; h.rotation.x = .9 - 1.6 * Math.sin(u * PI) }
      else { const e = u < .45 ? -out(u / .45) : lerp(-1, 1.05, io((u - .45) / .55)), s = q.sd === 1 ? 1 : -1; if (q.sd === 2) { two(e < 0 ? -1.2 + 1.7 * e : lerp(-2.4, -.8, e)); h.position.set(.2, 1.35 - Math.max(0, e) * .5, .3); h.rotation.set(e < 0 ? .3 + 1.1 * e : lerp(.3, 1.9, e), 0, 0) } else if (q.sd === 3) { two(-1.4); h.position.set(.2, 1.1, .25 + Math.max(-.3, e) * .5); h.rotation.set(1.5, 0, 0) } else { two(-1.4); h.position.set(.1 + e * s * -.35, 1.1, .4); h.rotation.set(1.45, e * s * -1.35, 0) } }
    }
    else if (p.gd) { two(-1.45); if (g) { h.position.set(.1, 1.2, .4); h.rotation.set(0, PI, 0) } else { h.position.set(.35, 1.02, .5); h.rotation.set(.1, 0, 1.0) } } else if (g) { h.rotation.set(.35, PI, 0) }
  };
  // numbers that pop off the practice dummies
  const nums = []; cb.num = (x, y, z, d) => {
    let n = nums.find(q => q.t <= 0); if (!n) { if (nums.length > 9) n = nums.reduce((a, b) => a.t < b.t ? a : b); else { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; n = { c: c.getContext('2d'), tx, m: new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, fog: false })) }; n.m.scale.set(.9, .45, 1); G.scene.add(n.m); nums.push(n) } }
    const g = n.c; g.clearRect(0, 0, 128, 64); g.font = '46px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = C.ink; const s = String(Math.round(d * 10) / 10); g.strokeText(s, 64, 34); g.fillStyle = d >= 5 ? '#ff7a5a' : d >= 2.5 ? '#ffbf3f' : '#fff'; g.fillText(s, 64, 34); n.tx.needsUpdate = true; n.t = .9; n.x = x + (R() - .5) * .5; n.y = y; n.z = z + (R() - .5) * .5
  };
  cb.tickNums = dt => { for (const n of nums) { n.t -= dt; n.m.visible = n.t > 0; if (n.t > 0) { n.y += dt * .9; n.m.position.set(n.x, n.y, n.z); n.m.material.opacity = cl(n.t * 3) } } };
  return cb
}
