// One lovingly made poop, used everywhere.
import {THREE,C,mat,mesh,box,ball,cyl,limb} from './kit.js';
import {bake} from './world.js';
const PI=Math.PI;
export const BR=['#7a4a24','#8a5730','#69401f'];
// q = parent, s = size (1 = knee high), face = eyes and a smile
export function poop(q,s=1,c=0,face=1,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);q.add(g);const col=typeof c==='string'?[c,c]:[BR[c%3],BR[(c+1)%3]];
  [[.5,.2,.2],[.41,.17,.48],[.3,.14,.72],[.19,.1,.92]].forEach(([r,t,h],i)=>{const m=mesh(new THREE.TorusGeometry(r*.62,t,8,18),col[i%2],g,Math.sin(i*2)*.03,h-.02,Math.cos(i*2)*.03,.025);m.rotation.x=PI/2;m.rotation.y=(i%2?1:-1)*.07;ball(g,r*.62,col[i%2],0,h-.02,0,0,10).scale.y=.5});
  limb(g,[0,.98,0],[.07,1.16,.02],.085,col[0],.02);ball(g,.06,col[0],.13,1.18,.03,.018,8);
  if(face){for(const e of[-1,1]){ball(g,.13,'#ffffff',e*.17,.56,.34,.018,11);ball(g,.06,C.ink,e*.16,.56,.455,0,8)}const m=mesh(new THREE.TorusGeometry(.13,.028,6,14,PI),C.ink,g,0,.36,.53,0);m.rotation.z=PI;m.rotation.x=-.15}
  return g}
export const poopG=(s=1,c=0,f=1)=>{const g=new THREE.Group();poop(g,s,c,f);return bake(g)};
export const toiletG=(gold=0)=>{const g=new THREE.Group(),w=gold?C.mustard:'#ffffff';cyl(g,.32,.24,.5,w,0,.25,0,.025,16);cyl(g,.4,.36,.14,w,0,.55,.02,.025,18);const t=mesh(new THREE.TorusGeometry(.32,.075,8,22),gold?'#ffe08a':'#e6ecf4',g,0,.64,.02,.02);t.rotation.x=PI/2;cyl(g,.27,.27,.02,'#8a5730',0,.62,.02,0,16);box(g,.75,.6,.28,w,0,.95,-.4,.025);box(g,.8,.08,.34,w,0,1.28,-.4,.02);box(g,.16,.05,.05,gold?'#ffffff':C.steel,-.2,1.12,-.24,.008);return bake(g)};
