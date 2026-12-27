// Character creator: options, how they turn into a character, and the creator screen.
import { THREE, C } from './kit.js';
import { actor } from './world.js';
const EY = ['#5a3622', '#3f7fe0', '#3aa35c', '#8a8fa8', '#c98a3a', '#ff5fb0', '#d8304a', '#7a4fd0'];
const SK = ['#f8d4b4', '#e8a878', '#d49468', '#c98658', '#9a6240', '#7d4c30', '#5a3622', '#8fd16a', '#7fd8ff', '#c9a0ff'], CL = [C.coral, C.blue, C.mustard, C.teal, C.pink, C.grape, '#f4f0ff', '#3a3352', '#8fd16a', '#7a4a2a', '#c0392b', '#5fe0ff'], HC = ['#2b1a14', '#5a3622', '#a8622e', '#e8c060', '#c0392b', '#ff8fc0', '#7a4fd0', '#24b3a8', '#b4e24a', '#e8ecf6'];
export const AV = [
  { k: 'skin', n: 'Skin', c: SK }, { k: 'body', n: 'Build', o: ['Regular', 'Skinny', 'Wide', 'Tall', 'Tiny'] },
  { k: 'hair', n: 'Hair', o: ['Bald', 'Short', 'Curls', 'Mohawk', 'Long', 'Bun', 'Afro', 'Spikes', 'Pigtails'] }, { k: 'hairc', n: 'Hair color', c: HC },
  { k: 'hat', n: 'Hat', o: ['None', 'Cap', 'Beanie', 'Top hat', 'Cowboy', 'Crown', 'Hard hat', 'Traffic cone'] }, { k: 'hatc', n: 'Hat color', c: CL },
  { k: 'face', n: 'Face', o: ['Nothing', 'Shades', 'Glasses', 'Mustache', 'Beard', 'Eyepatch', 'Clown nose', 'Freckles'] }, { k: 'mood', n: 'Mood', o: ['Blank', 'Smile', 'Grumpy', 'Shocked'] },
  { k: 'top', n: 'Top', o: ['T-shirt', 'Stripes', 'Hoodie', 'Suit', 'Overalls', 'Hawaiian', 'Dress', 'Tank top', 'Jersey'] }, { k: 'shirt', n: 'Top color', c: CL }, { k: 'pants', n: 'Bottom color', c: CL },
  { k: 'sex', n: 'Body type', o: ['Guy', 'Girl', 'In between'] }, { k: 'eye', n: 'Eye color', c: EY }, { k: 'make', n: 'Makeup', o: ['None', 'Lipstick', 'Glam', 'Goth'] }, { k: 'bot', n: 'Bottoms', o: ['Pants', 'Shorts', 'Skirt', 'Cargo pants'] }, { k: 'shoe', n: 'Shoe color', c: CL }];
const ORDER = ['sex', 'body', 'skin', 'eye', 'mood', 'face', 'make', 'hair', 'hairc', 'hat', 'hatc', 'top', 'shirt', 'bot', 'pants', 'shoe'];
const len = a => (a.c || a.o).length;
export const defAv = () => [1, 0, 1, 0, 1, 6, 0, 0, 0, 0, 1, 0, 0, 0, 0, 6], randAv = () => AV.map(a => Math.floor(Math.random() * len(a)));
export const cleanAv = v => AV.map((a, i) => { const n = Math.floor(Number((Array.isArray(v) ? v[i] : 0) ?? defAv()[i])); return n >= 0 && n < len(a) ? n : 0 });
export const skinOf = v => SK[v[0]], sleeveOf = v => CL[v[9]];
export const avOpts = v => ({ av: 1, skin: SK[v[0]], body: v[1], hair: v[2], hairc: HC[v[3]], hat2: v[4], hatc: CL[v[5]], face: v[6], mood: v[7], top: v[8], shirt: CL[v[9]], pants: CL[v[10]], nose: '#' + new THREE.Color(SK[v[0]]).multiplyScalar(.86).getHexString(), sex: v[11], eyec: EY[v[12]], make: v[13], bot: v[14], shoe: CL[v[15]] });
export const SCALE = [[1, 1, 1], [.84, 1.04, .84], [1.22, .97, 1.2], [1, 1.17, 1], [.86, .76, .86]];
// swap one vertex color for another on an already baked model
export function recolor(root, from, to) { const f = new THREE.Color(from), t = new THREE.Color(to); root.traverse(o => { const a = o.isMesh && o.geometry.attributes.color; if (!a) return; const K = 'm' + from; let l = o.geometry.userData[K]; if (!l) { l = []; for (let i = 0; i < a.count; i++)if (Math.abs(a.getX(i) - f.r) + Math.abs(a.getY(i) - f.g) + Math.abs(a.getZ(i) - f.b) < .006) l.push(i); o.geometry.userData[K] = l } for (const i of l) a.setXYZ(i, t.r, t.g, t.b); if (l.length) a.needsUpdate = true }) }
let PV = null;
export function creator(el, start, { onSave, onCancel, note }) {
  let v = [...start]; const cv = el('canvas', { className: 'avc' }), list = el('div', { className: 'avl' }), wrap = el('div', { className: 'av' }, el('div', { className: 'avp' }, cv, el('div', { className: 'acts' }, el('button', { type: 'button', className: 'plain', textContent: 'Face', onclick(e) { zoom = zoom ? 0 : 1; if (zoom) rot = .25; e.target.textContent = zoom ? 'Whole body' : 'Face' } }), el('button', { type: 'button', textContent: 'Surprise me', onclick() { v = randAv(); draw(); make() } }))), list);
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 30); R.setSize(300, 400, false); cam.aspect = .75; cam.updateProjectionMatrix(); cam.position.set(0, 1.5, 5.2); cam.lookAt(0, 1.16, 0); let zoom = 0;
  const d = new THREE.DirectionalLight('#fff0cc', 2.6); d.position.set(3, 5, 5); sc.add(new THREE.HemisphereLight('#d6f2ff', '#e0a890', 1.8), d); let a = null, rot = .3, drag = null, live = true, t = 0, ly = 1.16;
  const make = () => { if (a) sc.remove(a); a = actor(avOpts(v)); sc.add(a) };
  cv.onpointerdown = e => { drag = e.clientX; cv.setPointerCapture(e.pointerId) }; cv.onpointermove = e => { if (drag !== null) { rot += (e.clientX - drag) * .012; drag = e.clientX } }; cv.onpointerup = () => { drag = null };
  const loop = () => { if (!live || !cv.isConnected && t > .5) { stop(); return } requestAnimationFrame(loop); t += .016; if (drag === null && !zoom) rot += Math.cos(t * .35) * .0075; a.rotation.y = rot; { const b = SCALE[v[1]][1], k = .12; cam.position.y += ((zoom ? 1.78 * b : 1.5) - cam.position.y) * k; cam.position.z += ((zoom ? 2.7 : 5.2) - cam.position.z) * k; ly += ((zoom ? 1.74 * b : 1.16) - ly) * k; cam.lookAt(0, ly, 0) } a.anim(t, .15, Math.sin(t * .5) > .6); R.render(sc, cam) };
  const stop = () => { if (!live) return; live = false; R.dispose(); R.forceContextLoss(); PV = null }; PV?.(); PV = stop;
  const draw = () => { list.replaceChildren(...ORDER.map(k => AV.findIndex(q => q.k === k)).map(i => [AV[i], i]).map(([q, i]) => el('div', { className: 'avr' }, el('span', {}, q.n), q.c ? el('div', { className: 'sw' }, ...q.c.map((c, j) => { const b = el('button', { type: 'button', className: j === v[i] ? 'on' : '', ariaLabel: `${q.n} ${j + 1}`, onclick() { v[i] = j; draw(); make() } }); b.style.background = c; return b })) : el('div', { className: 'stepper' }, el('button', { type: 'button', textContent: '‹', ariaLabel: `Previous ${q.n}`, onclick() { v[i] = (v[i] + q.o.length - 1) % q.o.length; draw(); make() } }), el('b', {}, q.o[v[i]]), el('button', { type: 'button', textContent: '›', ariaLabel: `Next ${q.n}`, onclick() { v[i] = (v[i] + 1) % q.o.length; draw(); make() } }))))) };
  draw(); make(); loop();
  return [el('h2', { textContent: 'Your character' }), ...(note ? [el('p', { textContent: note })] : []), wrap, el('div', { className: 'acts' }, el('button', { textContent: 'Looks good', onclick() { stop(); onSave(v) } }), el('button', { className: 'plain', textContent: 'Cancel', onclick() { stop(); onCancel() } }))]
}
