// A goose who waits in line.
import { THREE, C, ball, limb, mesh } from './kit.js';
import { bake } from './world.js';
export function model() { const g = new THREE.Group(); ball(g, .34, '#ffffff', 0, .35, 0, .024, 14).scale.set(.9, .85, 1.25); limb(g, [0, .5, .26], [0, 1.02, .36], .1, '#ffffff', .018); ball(g, .15, '#ffffff', 0, 1.12, .38, .018, 12); const b = mesh(new THREE.ConeGeometry(.065, .24, 8), '#ff8a2a', g, 0, 1.1, .58, .01); b.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { ball(g, .03, C.ink, s * .09, 1.17, .48, 0, 7); limb(g, [s * .11, .12, 0], [s * .12, -.5, .02], .03, '#ff8a2a', .007); ball(g, .2, '#e6ecf6', s * .27, .38, -.05, .014, 10).scale.set(.35, .7, 1.3) } const q = new THREE.Group(); q.add(bake(g)); return q }
