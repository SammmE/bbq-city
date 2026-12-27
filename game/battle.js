// Aura battles. Turn based, but you have to dance.
import { THREE, C, mat, mesh, box, ball, cyl, sign, rnd, pick } from './kit.js';
import { bake, actor } from './world.js';
import { tik } from './places.js';
const PI = Math.PI, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), R = Math.random, TY = { Smooth: ['#5fd8ff', 'Goofy'], Hype: ['#ff7a5a', 'Smooth'], Goofy: ['#a8ee5a', 'Hype'] }, VB = Object.keys(TY), AR = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, KeyW: 1, ArrowDown: 2, KeyS: 2, ArrowRight: 3, KeyD: 3 }, GL = ['←', '↑', '↓', '→'];
const MV = [{ n: 'Moonwalk', t: 'Smooth', p: 17, len: 4, s: 3 }, { n: 'The Griddy', t: 'Hype', p: 20, len: 5, s: 0 }, { n: 'The Worm', t: 'Goofy', p: 25, len: 7, s: 4 }, { n: 'Aura stare', p: 0, len: 0, s: 5 }], CM = [['does a silent nod', 12, 5], ['hits the one with the arms', 15, 1], ['hits all four poses in one second', 18, 2], ['moonwalks through your personal space', 16, 3], ['does TOO MUCH', 24, 6]];
export function makeBattle({ scene, bits, sfx, el, shake }) {
  let S = null; let X = 0, Z = 0, F0 = [0, 1], R0 = [1, 0], foeA = null; const Y = 0, D = 3.7, L = (f, r) => [X + F0[0] * f + R0[0] * r, Z + F0[1] * f + R0[1] * r];
  // X,Z is Chan2much, F0 points from him to you
  function build(o) {
    const g = new THREE.Group(); scene.add(g); X = o.at.x; Z = o.at.z; F0 = o.dir; R0 = [-F0[1], F0[0]];
    const q = new THREE.Group(), P = L(D, 0); for (const [x, z, r, c] of [[P[0], P[1], 1.3, '#5fd8ff'], [X, Z, 1.45, '#ff70c0']]) { const m = mesh(new THREE.RingGeometry(r * .72, r, 40), mat(c, 1), q, x, .03, z, 0); m.rotation.x = -PI / 2; const n = mesh(new THREE.RingGeometry(r * .3, r * .42, 30), mat('#ffffff', 1), q, x, .03, z, 0); n.rotation.x = -PI / 2 } g.add(bake(q));
    const you = actor(o.you); you.rotation.order = 'YXZ'; g.add(you); o.me.x = P[0]; o.me.z = P[1]; o.me.yaw = Math.atan2(F0[0], F0[1]); foeA = o.foe; return { g, you, foe: o.foe, P }
  }
  const kb = (t, f, c = '') => el('button', { type: 'button', className: c, onclick: f }, ...(Array.isArray(t) ? t : [t]));
  const api = {
    get on() { return !!S }, get st() { return S && { st: S.st, hp: [S.a, S.b], seq: S.seq, i: S.i, vibe: S.vibe, p: S.p } },
    start(o) {
      return new Promise(res => {
        const s = build(o), hpA = el('i'), hpB = el('i'), vb = el('b'), msg = el('div', { className: 'aum' }), act = el('div', { className: 'aua' }), ui = el('div', { id: 'au' }, el('div', { className: 'aup foe' }, el('span', {}, 'Chan2much'), vb, el('div', { className: 'aub' }, hpB), el('small', { textContent: 'Aura' })), el('div', { className: 'aup you' }, el('span', {}, o.name || 'You'), el('div', { className: 'aub' }, hpA), el('small', { textContent: 'Aura' })), el('div', { className: 'aubx' }, msg, act)); document.body.append(ui); document.body.classList.add('staged');
        S = { ...s, ui, hpA, hpB, vb, msg, act, res, a: 100, b: 120, a0: 100, b0: 120, t: 0, st: 'say', q: [], boost: 1, vibe: pick(VB), ds: -1, fs: -1, beat: 0 }; vibe(); say('Chan2much wants to aura battle!', 1.7); say('“You walked up to me like that? In THOSE shoes?”', 2, menu); sfx('alarm')
      })
    },
    key(e) { if (!S || e.repeat) return; const c = e.code; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault(); if (S.st === 'menu') { const n = +c.replace(/Digit|Numpad/, ''); if (n >= 1 && n <= 4) choose(n - 1); else if (c === 'Escape') run() } else if (S.st === 'dance' && c in AR) hit(AR[c]); else if (S.st === 'guard' && (c === 'Space' || c === 'Enter')) guard(); else if (S.st === 'say' && (c === 'Space' || c === 'Enter' || c === 'KeyE') && S.t > .25) S.t = 99 },
    step(dt, T, cam) {
      const s = S; if (!s) return; s.t += dt; if ((s.beat -= dt) < 0) { s.beat = .45; sfx('beat', .55) }
      if (s.st === 'say' && s.t > s.dur) { const n = s.next; if (s.q.length) show(s.q.shift()); else { s.st = ''; n?.() } }
      else if (s.st === 'dance') { s.bar.style.width = cl(1 - s.t / s.lim) * 100 + '%'; if (s.t > s.lim) done() }
      else if (s.st === 'guard') { s.p = Math.abs((s.t * .95) % 2 - 1); s.nd.style.left = s.p * 100 + '%'; if (s.t > 2.6) guard(1) }
      s.a0 += (s.a - s.a0) * Math.min(1, dt * 5); s.b0 += (s.b - s.b0) * Math.min(1, dt * 5); s.hpA.style.width = s.a0 + '%'; s.hpB.style.width = s.b0 / 1.2 + '%';
      const yr = Math.atan2(-F0[0], -F0[1]), fr = yr + PI, pose = (a, k, x, z, r) => { a.rotation.order = 'YXZ'; if (k < 0) { a.rotation.set(0, r, 0); a.anim(T, 0); a.position.set(x, 0, z); return } const o = tik(a, T, k); a.rotation.y = r + (k === 6 ? T * 6 : 0); a.position.set(x + o.dx, o.y, z) }; const gx = foeA.parent?.position.x || 0, gz = foeA.parent?.position.z || 0; pose(s.you, s.ds, s.P[0], s.P[1], yr); pose(s.foe, s.fs, X - gx, Z - gz, fr); s.you.position.x += s.ha > 0 ? Math.sin(T * 50) * .08 : 0; s.foe.position.x += s.hb > 0 ? Math.sin(T * 50) * .08 : 0; s.ha -= dt; s.hb -= dt;
      if ((s.ds >= 0 || s.fs >= 0) && R() < dt * 14) { const y = s.ds >= 0, c = y ? '#5fd8ff' : '#ff70c0'; bits.puff((y ? s.P[0] : X) + rnd(-.9, .9), rnd(0, .4), (y ? s.P[1] : Z) + rnd(-.9, .9), c, { vy: rnd(1.4, 2.8), r: .07, life: 1.1, ink: 0 }) }
      { const w = Math.sin(T * .4) * .12, c = L(D + 3.5, 1.55 + w), l = L(D * .38, -.12); cam.position.set(c[0], 2.35, c[1]); cam.up.set(0, 1, 0); cam.lookAt(l[0], .72, l[1]) } cam.fov = cam.aspect < 1 ? 72 : 50; cam.updateProjectionMatrix()
    }
  };
  const show = ([t, d, n]) => { const s = S; s.st = 'say'; s.t = 0; s.dur = d; s.next = n; s.msg.textContent = t; s.act.replaceChildren() }, say = (t, d = 1.8, n) => { if (S.st === 'say' && (S.q.length || S.dur) && S.t < S.dur && S.msg.textContent) S.q.push([t, d, n]); else show([t, d, n]) };
  function vibe() { const s = S; s.vb.textContent = s.vibe; s.vb.style.background = TY[s.vibe][0] }
  function menu() { const s = S; s.st = 'menu'; s.t = 0; s.ds = s.fs = -1; const w = VB.find(k => TY[k][1] === s.vibe); s.msg.textContent = `He’s feeling ${s.vibe.toLowerCase()}. ${w} moves beat that.`; s.act.className = 'aua'; s.act.replaceChildren(...MV.map((m, i) => { const b = kb([el('b', { textContent: `${i + 1}. ${m.n}` }), el('small', { textContent: m.t ? `${m.t}, ${m.len} steps` : 'Next move hits double' })], () => choose(i)); if (m.t) b.style.background = TY[m.t][0]; return b })) }
  function run() { say('You can’t run from aura.', 1.4, menu) }
  function choose(i) {
    const s = S, m = MV[i]; if (s.st !== 'menu') return; sfx('click'); s.m = m; s.ds = m.s; if (!m.len) { s.boost = 2; s.a = Math.min(100, s.a + 8); say('You stare. You say nothing. Your aura is charging.', 2, foeTurn); return }
    s.st = 'dance'; s.t = 0; s.i = 0; s.ok = 0; s.lim = m.len * .62 + 1.1; s.seq = [...Array(m.len)].map(() => Math.floor(R() * 4)); s.cells = s.seq.map(k => el('span', { textContent: GL[k] })); s.cells[0].className = 'now'; s.bar = el('i'); s.msg.textContent = 'Hit the arrows!'; s.act.className = 'aud'; s.act.replaceChildren(el('div', { className: 'aus' }, ...s.cells), el('div', { className: 'aut' }, s.bar), el('div', { className: 'auk' }, ...GL.map((g, k) => kb(g, () => hit(k)))))
  }
  function hit(k) { const s = S; if (s.st !== 'dance') return; const g = s.seq[s.i] === k; s.cells[s.i].className = g ? 'ok' : 'bad'; if (g) { s.ok++; sfx('click') } else sfx('no', .5); s.i++; if (s.i >= s.seq.length) done(); else s.cells[s.i].className = 'now' }
  function done() { const s = S, m = s.m, acc = s.ok / m.len, beats = TY[m.t][1] === s.vibe, weak = TY[s.vibe][1] === m.t, e = beats ? 1.6 : weak ? .6 : 1, d = Math.round(m.p * (.25 + .75 * acc) * e * s.boost * (acc === 1 ? 1.2 : 1)); s.boost = 1; s.st = ''; s.b = Math.max(0, s.b - d); s.hb = .5; shake(.2); sfx('hit'); say(`You hit ${m.n}! ${acc === 1 ? 'Not a single miss. ' : acc < .5 ? 'Your legs had other plans. ' : ''}`, 1.3); say(beats ? 'It’s super effective. The mall is screaming.' : weak ? 'It’s not very effective. Somebody coughed.' : 'That was kinda tough.', 1.5, () => s.b <= 0 ? end(1) : foeTurn()) }
  function foeTurn() { const s = S; s.ds = -1; s.vibe = pick(VB.filter(v => v !== s.vibe)); vibe(); s.c = pick(s.b < 45 ? CM : CM.slice(0, 4)); s.fs = s.c[2]; say(`Chan2much ${s.c[0]}!`, 1.3, () => { s.st = 'guard'; s.t = 0; s.nd = el('i', { className: 'mn' }); const z = el('i', { className: 'mz' }); z.style.left = '37%'; z.style.width = '26%'; s.msg.textContent = 'Stay unbothered! Press Space in the green.'; s.act.className = 'aud'; s.act.replaceChildren(el('div', { className: 'mbar' }, z, s.nd), kb('Stay unbothered', () => guard())) }) }
  function guard(late) { const s = S; if (s.st !== 'guard') return; s.st = ''; const g = !late && s.p > .36 && s.p < .64, d = Math.round(s.c[1] * (g ? .35 : 1) * (.9 + R() * .2)); s.a = Math.max(0, s.a - d); s.ha = .5; if (!g) { sfx('hurt'); shake(.4) } else sfx('blink'); say(g ? 'You didn’t even blink. Barely any aura lost.' : 'You flinched. Everyone saw.', 1.6, () => s.a <= 0 ? end(0) : menu()) }
  function end(w) { const s = S; s.ds = w ? 6 : -1; s.fs = w ? -1 : 0; sfx(w ? 'win' : 'no'); say(w ? '“…Okay. Respect. That was too much. And I’m Chan2much.”' : '“It’s okay. Not everybody has it. You really don’t have it.”', 2.8, () => { scene.remove(s.g); s.ui.remove(); document.body.classList.remove('staged'); S = null; foeA.rotation.order = 'XYZ'; foeA.rotation.x = 0; s.res(!!w) }) }
  api.kill = () => { const s = S; if (!s) return; scene.remove(s.g); s.ui.remove(); document.body.classList.remove('staged'); S = null; s.res(null) };
  return api
}
