// The city, building interiors, tunnels and character rigs.
import {THREE,C,g3,inkM,WINLIT,WINDARK,mat,basic,rnd,seed,pick,mesh,box,ball,cyl,limb,canvasTex,sign,glow,eyes,building,bomb,trash,wheel} from './kit.js';
import {parked} from './car.js';
import {detail,texOf} from './look.js';
import {buildPerson,goblin} from './people.js';
import {buildMore,MOVED,highAt} from './south.js';

// ---------- baking: merge a group of little meshes into a few big ones ----------
const toonV=detail(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:g3})),basicV=new THREE.MeshBasicMaterial({vertexColors:true});
export function bake(g){
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new Map(),keep=[],m4=new THREE.Matrix4();
  g.traverse(o=>{if(o===g)return;if(o.isSprite||o.isLight||(o.isMesh&&(o.material.map||o.material.transparent||o.isInstancedMesh))){keep.push(o);return}
    if(!o.isMesh)return;const M=o.material;let k=M===inkM?inkM:M===WINLIT?WINLIT:M===WINDARK?WINDARK:(M.isMeshBasicMaterial||M.emissiveIntensity>.5&&M.emissive&&M.userData)&&(M.isMeshBasicMaterial||M.emissiveIntensity>.5)?basicV:toonV;
    if(M.isMeshToonMaterial&&M.emissiveIntensity<=.5)k=toonV;
    let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld));if(!B.has(k))B.set(k,[]);B.get(k).push([q,M.color,o.userData.tx??texOf(M.color)])});
  const out=new THREE.Group();out.position.copy(g.position);out.quaternion.copy(g.quaternion);out.scale.copy(g.scale);
  for(const[k,l]of B){let n=0;l.forEach(([q])=>n+=q.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),Q=new Float32Array(n*3),X=new Float32Array(n);let i=0;
    for(const[q,c,x]of l){X.fill(x,i,i+q.attributes.position.count);P.set(q.attributes.position.array,i*3);N.set(q.attributes.normal.array,i*3);for(let j=0;j<q.attributes.position.count;j++){Q[(i+j)*3]=c.r;Q[(i+j)*3+1]=c.g;Q[(i+j)*3+2]=c.b}i+=q.attributes.position.count}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(Q,3));if(k===toonV)G.setAttribute('tx',new THREE.BufferAttribute(X,1));
    const m=new THREE.Mesh(G,k);m.castShadow=k===toonV;m.receiveShadow=k===toonV;out.add(m)}
  for(const o of keep){const w=m4.multiplyMatrices(inv,o.matrixWorld);w.decompose(o.position,o.quaternion,o.scale);o.castShadow=false;out.add(o)}
  return out}

// ---------- characters ----------
const rigs={},blobG=new THREE.CircleGeometry(.48,18),blobM=new THREE.MeshBasicMaterial({color:C.ink,transparent:true,opacity:.28,depthWrite:false});
export function actor(o={}){
  const key=JSON.stringify(o);
  if(!rigs[key]){const zz=o.zombie,sk=o.skin||(zz?'#8fd16a':'#e8a878'),sh=o.shirt||C.coral,R=new THREE.Group();
    const piece=(n,x,y,z,f,par)=>{const q=new THREE.Group();f(q);const b=bake(q);b.name=n;b.position.set(x,y,z);(par||R).add(b);return b};
    if(o.gob)goblin(piece,o);else if(!o.coon)buildPerson(piece,o);else{
    for(const s of[-1,1]){piece(s<0?'legL':'legR',s*.15,.66,0,q=>{limb(q,[0,0,0],[s*.02,-.5,0],.105,o.pants||C.blue);box(q,.22,.14,.36,C.ink,s*.02,-.58,.06,.02)});
      piece(s<0?'armL':'armR',s*.33,1.2,0,q=>{limb(q,[0,0,0],[s*.05,-.46,.02],.085,zz?sk:sh);ball(q,.125,sk,s*.05,-.56,.03,.02)})}
    piece('body',0,.98,0,q=>{mesh(new THREE.CapsuleGeometry(.3,.38,6,16),sh,q,0,0,0,.035);if(!zz&&!o.coon){cyl(q,.315,.315,.07,C.ink,0,-.21,0,0,16);box(q,.12,.09,.05,C.mustard,0,-.21,.3,.006)}if(o.av)topOf(q,o,sh);if(zz)box(q,.24,.16,.05,sk,.1,-.15,.29,.015)});
    if(o.coon)piece('tail',0,.75,-.25,q=>{for(let i=0;i<6;i++)ball(q,.17-.012*i,i%2?'#24163a':'#8a8fa0',0,.02+i*.07,-.1-i*.13,.018,9)});
    piece('head',0,1.72,0,h=>{const r=.43;if(o.coon){ball(h,r,'#8a8fa0',0,0,0,.035,18);box(h,.8,.24,.12,'#24163a',0,.08,.36,.01);eyes(h,r,0);ball(h,.2,'#d8dbe6',0,-.14,.4,.02,10);ball(h,.07,'#24163a',0,-.06,.6,.008,8);for(const s of[-1,1]){const e=ball(h,.16,'#8a8fa0',s*.3,.38,0,.022,9);e.scale.z=.5;ball(h,.08,C.pink,s*.3,.39,.07,0,7)}box(h,.9,.5,.5,o.shirt||C.grape,0,-.02,-.24,.02);return}ball(h,r,sk,0,0,0,.035,18).scale.y=1.05;eyes(h,r,zz?1:0);
      if(zz){box(h,.36,.17,.1,'#4a1833',0,-.2,.39,.02);box(h,.07,.08,.05,'#fff7d0',-.09,-.15,.45,.01);box(h,.07,.08,.05,'#fff7d0',.08,-.24,.45,.01);box(h,.13,.26,.05,C.pink,.06,-.36,.46,.02);ball(h,.17,'#ff8aa8',.17,.34,.02,.02)}
      else{for(const s of[-1,1]){ball(h,.1,sk,s*.43,-.02,0,.018,9).scale.x=.5;if(!o.av){const b=box(h,.17,.04,.05,o.hatc&&o.hat==='hair'?o.hatc:'#3a2418',s*.17,.27,.36,0);b.rotation.z=-s*.12}}if(o.av)faceOf(h,o,sk);else box(h,.24,.05,.06,C.ink,0,-.2,.4,0);if(o.face!==6)ball(h,.08,o.nose||'#d98a62',0,-.04,.46,.015)}
      const c=o.hatc;if(o.hat==='cap'){ball(h,.45,c||C.teal,0,.09,-.03,.025).scale.y=.92;box(h,.5,.06,.36,c||C.teal,0,.24,.5,.02)}
      if(o.hat==='top'){cyl(h,.55,.55,.06,C.ink,0,.33,0,0);cyl(h,.36,.32,.5,C.ink,0,.6,0,0);cyl(h,.34,.335,.1,C.coral,0,.42,0,0)}
      if(o.hat==='hair')for(let i=0;i<9;i++)ball(h,.17,c||C.pink,Math.cos(i*.8)*.3,.33+(i%3)*.08,Math.sin(i*.8)*.26-.08,.02,9);
      if(o.stache)for(const s of[-1,1]){const m=ball(h,.13,'#2b1a14',s*.12,-.13,.44,.012,9);m.scale.set(1.3,.55,.6);m.rotation.z=-s*.25}
      if(o.hat==='cop'){cyl(h,.44,.44,.2,'#1b2c58',0,.33,-.02,.025,18);cyl(h,.56,.46,.16,'#1b2c58',0,.48,-.02,.025,18);box(h,.6,.05,.32,C.ink,0,.26,.42,.015);cyl(h,.1,.1,.03,C.mustard,0,.42,.47,.01,6).rotation.x=Math.PI/2}
      if(o.hat==='hard'){ball(h,.46,C.mustard,0,.12,0,.025);cyl(h,.56,.56,.05,C.mustard,0,.2,0,.02)}});}
        if(o.av&&o.body){const s=SCALES[o.body];R.children.forEach(c=>{c.scale.set(...s);c.position.multiply(new THREE.Vector3(...s))})}rigs[key]=R}
  const ks=Object.keys(rigs);if(ks.length>46){const v=ks.find(k=>k!==key),o=rigs[v];delete rigs[v];o.traverse(q=>q.isMesh&&q.geometry.dispose())}
  const g=rigs[key].clone();const bl=new THREE.Mesh(blobG,blobM);bl.rotation.x=-Math.PI/2;bl.position.y=.03;g.add(bl);g.userData.z=!!o.zombie;const p={};g.traverse(c=>{if(c.name)p[c.name]=c});g.p=p;
  // walk cycle: t = time, m = 0..1 how much they move
  g.anim=(t,m,wave)=>{const s=Math.sin(t*9)*.75*m;p.legL.rotation.x=s;p.legR.rotation.x=-s;if(p.shinL){p.shinL.rotation.x=.08+Math.max(0,Math.sin(t*9-1.1))*1.05*m;p.shinR.rotation.x=.08+Math.max(0,-Math.sin(t*9-1.1))*1.05*m;p.foreL.rotation.x=-.18-.5*m;p.foreR.rotation.x=wave?-.2:-.18-.5*m}if(g.userData.z){p.armL.rotation.x=-1.45+Math.sin(t*3)*.15;p.armR.rotation.x=-1.25+Math.cos(t*3.4)*.15;p.head.rotation.z=Math.sin(t*2)*.18;p.body.rotation.x=.12}else{p.armL.rotation.x=-s*.8;p.armR.rotation.x=wave?0:s*.8;p.armR.rotation.z=wave?2.5+Math.sin(t*7)*.25:0;p.head.rotation.z=Math.sin(t*1.7)*.05}p.head.position.y=(o.gob?1.45:1.72)+Math.abs(Math.sin(t*9))*.05*m;if(o.body)p.head.position.y*=SCALES[o.body][1]};
  return g}
const SCALES=[[1,1,1],[.84,1.04,.84],[1.22,.97,1.2],[1,1.17,1],[.86,.76,.86]];

export const ZSHIRTS=[C.coral,C.blue,C.mustard,C.teal,C.pink,C.grape];
export function nameTag(txt){const t=canvasTex(512,96,(c,w,h)=>{c.font='56px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.lineWidth=14;c.lineJoin='round';c.strokeStyle=C.ink;c.strokeText(txt,w/2,h/2);c.fillStyle='#fff';c.fillText(txt,w/2,h/2)});const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(2.1,.4,1);s.position.y=2.65;return s}

// ---------- city ----------
export const LAMPM=new THREE.MeshBasicMaterial({color:C.mustard});
// where you can walk and drive in the city (overlapping rectangles)
export const REG=[[-113.4,113.4,-61.4,61.4],[LOTX(-17),17,55,73],[-130,-108,-5.4,5.4],[-264,-122,-61,61],[108,130,-5.4,5.4],[122,268,-61,61],[-300.6,-260,-61,61],[-262,-128,-174,-58],[158,232,-165,-56],[122,338,-61,61],[122,338,58,186],[-264,121.4,55,304],[-300.6,-260,-61,304],[-129,159,-177,-56]];
export const SEA=[-478,-300,-179,300],ISLE={x:-440,z:0,r:26};
// wooden decks over the water
export const DECKS=[{x0:-342,x1:-303,z0:16,z1:20,h:.6},{x0:-342,x1:-335,z0:10.5,z1:25.5,h:.6},{x0:-303.1,x1:-298.5,z0:16,z1:20,h:.6,a:'x',f:-1},{x0:-415,x1:-400,z0:-2,z1:2,h:.6},{x0:-419,x1:-414.9,z0:-2,z1:2,h:.6,a:'x',f:1},{x0:-331,x1:-303,z0:-44,z1:-40,h:.6},{x0:-303.1,x1:-298.5,z0:-44,z1:-40,h:.6,a:'x',f:-1},{x0:-352,x1:-348,z0:-101,z1:-90,h:.6},{x0:-352,x1:-348,z0:-105,z1:-100.9,h:.6,a:'z',f:1},{x0:-345,x1:-303,z0:147.5,z1:152.5,h:.6},{x0:-345,x1:-337,z0:141.5,z1:158.5,h:.6},{x0:-303.1,x1:-298.5,z0:147.5,z1:152.5,h:.6,a:'x',f:-1}];
// the big island: an ellipse, how far you are from its shore, and its two hills
export const CAMP={x:-397,z:-132,rx:72,rz:44};
export function campD(x,z){const a=(x-CAMP.x)/CAMP.rx,b=(z-CAMP.z)/CAMP.rz,k=Math.hypot(a,b),l=Math.hypot(a/CAMP.rx,b/CAMP.rz)||1e-6;return k<1e-3?-CAMP.rz:k*(k-1)/l}
const HILLS=[[-352,-150,6.4,7.6],[-404,-160,2.6,8]];
export function campH(x,z){const s=campD(x,z);if(s>-1)return 0;let h=0;for(const[a,b,k,r]of HILLS)h+=k*Math.exp(-((x-a)**2+(z-b)**2)/(2*r*r));return Math.max(0,h-.06)*Math.min(1,(-1-s)/9)}
// how deep you stand in the water
export function swimD(x,z){if(x>-303)return 0;const c=v=>Math.min(1,Math.max(0,v));return Math.min(c((-303-x)/7),c((Math.hypot(x-ISLE.x,z-ISLE.z)-ISLE.r)/5),c(campD(x,z)/4))*.75}
function LOTX(v){return v}
export const MANHOLES=[[0,0],[-52,3],[52,3],[3,-52],[3,49]].map(([x,z])=>({x,z}));
export const LOT={x0:-17,x1:17,z0:61,z1:73};
const HC=[C.mustard,C.pink,C.teal,C.brick,C.blue,C.coral,C.grape];
export const BLOCKS=[[-26,-26],[26,-26],[-26,26],[26,26],[-78,26],[-78,-26],[78,26],[78,-26]];
// ramps: rise from 0 to h along an axis. f = +1/-1 direction, 0 = flat top
export const RAMPS=[{x0:193.95,x1:196.05,z0:-120.6,z1:-117,h:5,f:0},{x0:193.95,x1:196.05,z0:-117,z1:-105,h:5,a:'z',f:-1},{x0:-94,x1:-87,z0:-36,z1:-28,h:2.7,a:'x',f:1},{x0:-71,x1:-63,z0:-36,z1:-28,h:2.7,a:'x',f:-1},{x0:-92,x1:-86,z0:-17,z1:-11,h:1.5,a:'x',f:1},{x0:-86,x1:-74,z0:-17,z1:-11,h:1.5,f:0},{x0:-74,x1:-68,z0:-17,z1:-11,h:1.5,a:'x',f:-1},{x0:-66,x1:-61,z0:-42,z1:-37,h:1.9,a:'z',f:-1},{x0:73,x1:80,z0:-2.6,z1:2.6,h:1.8,a:'x',f:1},{x0:-29,x1:-22,z0:-2.6,z1:2.6,h:1.6,a:'x',f:-1},
  {x0:169,x1:181,z0:-5,z1:5,h:4.6,a:'x',f:1},{x0:205,x1:219,z0:-5.5,z1:5.5,h:4.6,a:'x',f:-1},{x0:178,x1:186,z0:-20,z1:-13,h:2.2,a:'x',f:1},{x0:202,x1:210,z0:-20,z1:-13,h:2.2,a:'x',f:-1},{x0:186,x1:202,z0:-20,z1:-13,h:2.2,f:0},{x0:-226,x1:-219,z0:-2.6,z1:2.6,h:1.8,a:'x',f:-1}];
export const TRAMPS=[{x:91,z:-14},{x:66,z:-38},{x:-82,z:-38},{x:194,z:14},{x:168,z:-14}];
export function ground(x,z){for(const r of x<-290?DECKS:RAMPS)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1){if(!r.f)return r.h;const t=r.a==='x'?(x-r.x0)/(r.x1-r.x0):(z-r.z0)/(r.z1-r.z0);return r.h*(r.f>0?t:1-t)}return x<-320&&z<-80?campH(x,z):x>-290&&(z>72||z<-72)?highAt(x,z):0}
export function makeCity(scene){
  seed(11);const root=new THREE.Group();scene.add(root);const B=[],trashes=[],cols=[],lampPos=[],nightThings=[];
  const G=new THREE.Group();box(G,700,.1,560,'#c79a78',0,-.32,0,0);const RX=[-104,-52,0,52,104],RZ=[-52,0,52],nearR=(v,L)=>L.some(q=>Math.abs(v-q)<7);
  for(const r of RX){box(G,11,.2,115,C.road,r,-.1,0,0);for(let k=-46;k<=46;k+=5)if(!nearR(k,RZ))box(G,.3,.02,2.2,C.mustard,r,.012,k,0)}
  for(const r of RZ){box(G,219,.2,11,C.road,0,-.101+.004*(r/52),r,0);for(let k=-100;k<=100;k+=5)if(!nearR(k,RX))box(G,2.2,.02,.3,C.mustard,k,.012,r,0)}
  BLOCKS.forEach(([cx,cz],i)=>{const lawn=i===7?'#7cc257':i===5?'#8a86a0':i===4?'#6f8f58':pick(['#b98f6f','#9bbf62','#c7a27e']);box(G,41,.3,41,C.walk,cx,0,cz,.03);box(G,32.6,.02,32.6,lawn,cx,.16,cz,0);for(let k=0;k<13;k++){box(G,41,.012,.05,'#a98670',cx,.155,cz-19+k*3.2,0);box(G,.05,.012,41,'#a98670',cx-19+k*3.2,.155,cz,0)}});
  for(const s of[-1,1]){box(G,12,.3,150,C.walk,s*115.5,0,0,.03);box(G,254,.3,12,C.walk,0,-.002,s*63.5,.03)}
  for(const a of RX)for(const b of RZ)for(let i=0;i<6;i++)for(const s of[-1,1]){if(Math.abs(a+s*8)<108)box(G,2.2,.02,.85,C.cream,a+s*7,.013,b-3.8+i*1.52,0);if(Math.abs(b+s*8)<56)box(G,.85,.02,2.2,C.cream,a-3.8+i*1.52,.013,b+s*7,0)}
  // west side roads and pavement
  box(G,152,.2,11,C.road,-185,-.1,0,0);box(G,11,.2,115,C.road,-195,-.102,0,0);for(let k=-258;k<-110;k+=5)if(Math.abs(k+195)>8)box(G,2.2,.02,.3,C.mustard,k,.012,0,0);for(let k=-54;k<=54;k+=5)if(Math.abs(k)>8)box(G,.3,.02,2.2,C.mustard,-195,.012,k,0);
  for(const s of[-1,1]){box(G,79,.3,58,C.walk,-150,0,s*34.5,.03);box(G,66,.3,58,C.walk,-233.5,0,s*34.5,.03);for(let k=0;k<30;k++){if(Math.abs(-263+k*5+195)<6)continue;box(G,.05,.012,58,'#a98670',-263+k*5,.155,s*34.5,0)}for(let i=0;i<6;i++)for(const x of[-188,-202])box(G,2.2,.02,.85,C.cream,x,.013,-3.8+i*1.52,0)}
  box(G,16,.2,11,C.road,119,-.1,0,0);
  { // speedway
    box(G,150,.1,126,'#8fc75a',195,-.12,0,0)}
  box(G,34,.06,13,'#8d7f9c',0,.16,67,.02);for(const x of[-11,-5.5,5.5,11])box(G,.15,.02,6,C.cream,x,.2,66,0);
  for(const m of MANHOLES){cyl(G,.95,.95,.05,C.steel,m.x,.02,m.z,.04,18);cyl(G,.72,.72,.06,'#7d8399',m.x,.03,m.z,0,18)}
  root.add(bake(G));

  const add=(kind,x,z,ry,w,h,d,col,o={})=>{const id=B.length,g=new THREE.Group();const b=building(g,0,0,0,w,h,d,col,o);
    if(kind==='boom')bomb(b,1.7,0,h+2.05,1.6);
    if(kind==='vape'){const v=new THREE.Group();v.position.set(0,h+2.3,2.6);v.rotation.z=-.22;b.add(v);box(v,1.3,3.3,.9,C.teal,0,0,0,.07);box(v,.8,.8,.1,C.lime,0,-.5,.48,.03);cyl(v,.28,.4,.7,C.ink,0,2,0,0);for(const[a,c,s]of[[1,5,.75],[2.3,6.3,1],[1.6,8,1.25]])for(const[p,q,r]of[[0,0,1],[.9,-.1,.7],[-.9,-.1,.75],[.1,.55,.7]])ball(b,r*s,'#f3d9ff',a+p*s,h+c+q*s,2.6,.04)}
    if(kind==='casino'){box(b,16,8,1,C.coral,0,4.2,d/2+.2,.1);box(b,4.4,4.2,.3,C.ink,0,2.1,d/2+.7,.05);for(const s of[-1,1])box(b,1.95,3.9,.3,WINLIT,s*1.05,1.95,d/2+.85,0);sign(b,'LUCKY LARRY’S\nCASINO',17,6.2,C.ink,C.mustard,0,11,d/2+1);for(let i=0;i<=22;i++)for(const y of[7.75,14.25])ball(b,.24,mat([C.coral,'#fff2a0',C.teal][i%3],1),-8.6+i*.782,y,d/2+1.3,.03,6);
      for(const s of[-1,1]){const q=box(b,3,3,3,'#ffffff',s*9.6,16,3,.1);q.rotation.set(.4,s*.6,.25);[[0,0],[-.8,.8],[.8,-.8],[.8,.8],[-.8,-.8]].forEach(([u,v])=>{cyl(q,.28,.28,.05,C.coral,u,v,1.51,0,10).rotation.x=Math.PI/2;cyl(q,.28,.28,.05,C.coral,-s*1.51,u,v,0,10).rotation.z=Math.PI/2})}}
    const roof=h+.35;if(kind==='bar'){cyl(b,1.1,1,2.2,C.mustard,0,roof+1.3,1.6,.09,18);cyl(b,1.2,1.2,.5,'#ffffff',0,roof+2.6,1.6,.08,18);for(const[u,v]of[[-.7,.3],[.6,.5],[0,.7]])ball(b,.55,'#ffffff',u,roof+2.7+v*.4,1.6+v*.5,.07,10);mesh(new THREE.TorusGeometry(.7,.2,8,18),C.mustard,b,1.35,roof+1.3,1.6,.07)}
    if(kind==='guns'){for(const[q,c]of[[1.7,'#ffffff'],[1.2,C.coral],[.7,'#ffffff'],[.3,C.coral]])cyl(b,q,q,.3+.1*(1.7-q),c,0,roof+1.8,1.8,q>1.5?.08:0,24).rotation.x=Math.PI/2}
    if(kind==='arcade'){cyl(b,.2,.2,2.2,C.steel,0,roof+1.2,1.4,.06,10);ball(b,.85,C.coral,0,roof+2.7,1.4,.09,18);box(b,3,.6,2.2,C.ink,0,roof+.3,1.4,.06);for(let i=0;i<2;i++)ball(b,.3,mat([C.lime,'#5fe0ff'][i],1),.8+i*.5,roof+.7,2.1-i*.4,.05,10)}
    if(kind==='police'){box(b,3,.7,1.4,C.ink,0,roof+.35,1.6,.06);ball(b,.8,mat('#3f7fe0',1),-.8,roof+1,1.6,.07,14);ball(b,.8,mat('#ff3a50',1),.8,roof+1,1.6,.07,14);for(const s of[-1,1])cyl(b,.35,.4,5,C.cream,s*3.4,2.5,d/2+1.2,.05,12)}
    if(kind==='club'){for(let i=0;i<5;i++){const q=limb(b,[-3.2+i*1.6,roof+.4,1.5],[-3+i*1.6,roof+3.4,1.2],.42,'#b5532a',.08);ball(b,.36,'#fff3df',-3.2+i*1.6,roof+.35,1.5,.06,10)}limb(b,[-4,roof+1.6,1.6],[4,roof+2.2,1.6],.5,'#8a3a1e',.08);for(let i=0;i<=14;i++)ball(b,.2,mat([C.pink,'#fff2a0',C.coral][i%3],1),-8+i*1.143,5.5,d/2+.5,.03,6)}
    if(kind==='bank'){for(let i=0;i<4;i++)cyl(b,.42,.48,6,'#ffffff',-5.2+i*3.47,3,d/2+1.1,.06,14);box(b,13,1,2.4,'#ffffff',0,6.4,d/2+.6,.07);cyl(b,1.6,1.6,.4,C.mustard,0,roof+1.7,1.4,.08,24).rotation.x=Math.PI/2;sign(b,'$',1.6,1.6,C.mustard,'#ffffff',0,roof+1.7,1.55)}
    if(kind==='gym'){const q=cyl(b,.22,.22,6,C.steel,0,roof+1.6,1.4,.05,10);q.rotation.z=Math.PI/2;for(const s of[-1,1])for(const[u,k]of[[2.2,1.3],[2.8,1]])cyl(b,k,k,.5,C.ink,s*u,roof+1.6,1.4,.08,18).rotation.z=Math.PI/2}
    if(kind==='dealer'){const q=new THREE.Group();q.position.set(0,roof,0);q.rotation.z=.1;b.add(q);parked(q,0,.2,Math.PI/2,C.coral)}
    if(kind==='church'){const G2='#ffcf3a';for(const s of[-1,1]){box(b,3.4,h+5,3.4,'#f4ecff',s*(w/2-1),(h+5)/2,d/2-1,.08);mesh(new THREE.ConeGeometry(2.9,5,4),'#5a2fa0',b,s*(w/2-1),h+7.4,d/2-1,.09).rotation.y=Math.PI/4;ball(b,.42,mat(G2,1),s*(w/2-1),h+10.2,d/2-1,.05,10);for(let i=0;i<3;i++)box(b,1.2,2.2,.2,mat(['#ff8fc0','#7ff0e0','#ffd86a'][i],.7),s*(w/2-1),4+i*3.6,d/2+.75,.05)}
      box(b,6,8,4,'#f4ecff',0,h+4,1,.08);mesh(new THREE.ConeGeometry(4.6,8,4),'#5a2fa0',b,0,h+12,1,.1).rotation.y=Math.PI/4;sign(b,'B',3.6,3.6,G2,'#5a2fa0',0,h+17.6,1.2,1);sign(b,'SERMON ALL DAY.\nNOBODY LEAVES EARLY.',11,2.6,C.ink,G2,0,h-2.4,d/2+.7,1);const m=mesh(new THREE.TorusGeometry(2.6,.3,8,28),G2,b,0,h+4.4,3.2,.05);for(let i=0;i<8;i++)box(b,.16,2.4,.1,mat(['#ff6b57','#ffbf3f','#24b3a8','#ff8fc0'][i%4],.6),Math.sin(i*.785)*1.3,h+4.4+Math.cos(i*.785)*1.3,3.15,.02).rotation.z=-i*.785;for(let i=0;i<5;i++)for(const s of[-1,1])ball(b,.2,mat('#fff2a0',1),s*(3+i*2),6.4,d/2+.9,.03,6)}
    if(kind==='hunt'){const r=mesh(new THREE.CylinderGeometry(w*.42,w*.42,d+1.4,3),'#5a3a24',b,0,h+1.6,0,.1);r.rotation.set(Math.PI/2,0,0);r.rotation.order='YXZ';r.rotation.set(-Math.PI/2,Math.PI/2*0,Math.PI);r.scale.set(1.35,1,.62);for(const s of[-1,1]){limb(b,[s*.4,h+1.1,d/2+.9],[s*1.5,h+2.7,d/2+.9],.12,'#ffe9c4',.04);limb(b,[s*1.5,h+2.7,d/2+.9],[s*1.1,h+3.7,d/2+.9],.1,'#ffe9c4',.04);limb(b,[s*1.1,h+2.1,d/2+.9],[s*2.4,h+2.6,d/2+.9],.1,'#ffe9c4',.04)}}
    if(kind==='geeked'){sign(b,'THE\nGEEKED',9,6,C.ink,C.lime,0,h+4,d/2+.2,1,.02);box(b,16,1.6,3,C.mustard,0,5.6,d/2+1.2,.08);sign(b,'SIX MOVIES. ALL BAD.',14,1.1,'#fff6e0',C.ink,0,5.6,d/2+2.65);for(let i=0;i<=20;i++)for(const y of[4.75,6.5])ball(b,.17,mat([C.coral,'#fff2a0',C.lime][i%3],1),-7.8+i*.78,y,d/2+2.8,.03,6);for(const s of[-1,1])for(let i=0;i<4;i++)ball(b,.7,i%2?'#fff3c0':'#ffe08a',s*(6.4+i*.5),h+1+Math.abs(i%2)*.6,d/2-1.5,.05,9)}
    if(kind==='beat'){const q=new THREE.Group();q.position.set(0,roof+2.1,1.4);q.rotation.z=.75;b.add(q);limb(q,[0,-1.9,0],[0,1.1,0],.16,C.wood,.05);limb(q,[0,.7,0],[0,2.3,0],.34,C.wood,.06);ball(q,.24,C.mustard,0,-2,0,.04,10);const r=new THREE.Group();r.position.set(0,roof+2.1,1.1);r.rotation.z=-.75;b.add(r);limb(r,[0,-1.9,0],[0,.8,0],.12,C.steel,.04);cyl(r,1.05,.95,.3,'#4a4658',0,1.8,0,.06,20).rotation.x=Math.PI/2}
    if(kind==='drip'){box(b,2.4,2,.5,C.pink,0,roof+1.4,1.6,.07);for(const s of[-1,1]){const q=box(b,1.2,.7,.5,C.pink,s*1.6,roof+2,1.6,.07);q.rotation.z=-s*.5}}
    if(o.board){const q=new THREE.Group();q.position.set(0,h+2.4,1);b.add(q);sign(q,o.board,w*.9,2.6,pick([C.ink,C.coral,C.teal,C.grape]),'#ffffff',0,0,0);for(const s of[-1,1])limb(b,[s*w*.3,h,.6],[s*w*.3,h+2.4,.8],.09,C.ink,0)}
    const m=bake(g);m.position.set(x,.15,z);m.rotation.y=ry;root.add(m);
    const side=Math.abs(Math.sin(ry))>.5,W=side?d:w,D=side?w:d,f=d/2+.9,rb=rubble(w,d,col);rb.position.set(x,.15,z);rb.rotation.y=ry;rb.visible=false;root.add(rb);
    const e={id,kind,x,z,ry,w,d,h,col,mesh:m,rubble:rb,hp:kind==='casino'?3:1,maxhp:kind==='casino'?3:1,down:false,x0:x-W/2,x1:x+W/2,z0:z-D/2,z1:z+D/2,door:{x:x+Math.sin(ry)*f,z:z+Math.cos(ry)*f},name:(o.shop||'house').replace('\n',' ')};B.push(e);cols.push(e);return e};
  const shops={'-1,1,1':['boom',9,C.coral,{shop:'BOOM DEPOT',awn:C.ink,sbg:C.mustard,sfg:'#ffffff',door:C.ink,srot:.04}],'1,1,1':['vape',8,C.grape,{shop:'CLOUD 9 VAPES',awn:C.lime,sbg:C.pink,sfg:'#ffffff',srot:-.04}],'-1,-1,0':['pawn',10,C.teal,{shop:'PAWN SHOP',awn:C.mustard,sfg:C.lime,srot:-.03}],'1,-1,0':['noodles',13,C.brick,{shop:'NOODLES',awn:C.teal,sfg:C.cream,roof:'tank'}]};
  const ADS=['VAPE? MAYBE.','DALE FOR MAYOR','SCATTY SEES YOU','WE BUY TEETH','LAWYER? NO.','SLEEP IS A SCAM','LOST: GOOSE','CALL YOUR MOM'];let adN=0;
  const house=(x,z,ry,w)=>add('house',x,z,ry,w,rnd(7.5,15),9,pick(HC),{board:B.length%5===3?ADS[adN++%8]:'',lean:rnd(-.7,.7),roof:pick(['tank','ac','',''] ),door:pick([C.teal,C.blue,C.coral,C.grape]),trim:pick([C.cream,'#ffffff',C.cream])});
  for(const sx of[-1,1])for(const sz of[-1,1])for(let i=0;i<3;i++){const z=sz*(15+i*11),s=shops[[sx,sz,i]];if(s)add(s[0],sx*14.6,z,-sx*Math.PI/2,10,s[1],9,s[2],s[3]);else house(sx*14.6,z,-sx*Math.PI/2,9.6);house(sx*37.4,z,sx*Math.PI/2,9.6)}
  [['guns',8,'#5f7a4a',{shop:'PELLET PALACE',awn:C.ink,sbg:'#3a4a2c',sfg:C.mustard}],['bar',9,'#7a3f2c',{shop:'THE TIPSY RAT',awn:C.mustard,sbg:C.ink,sfg:C.lime,srot:-.04}],['arcade',10,'#33206b',{shop:'ARCADE',awn:'#ff5fb0',sbg:C.ink,sfg:'#5fe0ff'}]].forEach(([k,h,c,o],i)=>add(k,66.6,15+i*11,-Math.PI/2,10,h,9,c,o));
  add('store',89.4,15,Math.PI/2,10,8,9,C.coral,{shop:'OPEN-ISH 24/7',awn:'#ffffff',sbg:'#ffffff',sfg:C.coral});add('realty',89.4,26,Math.PI/2,9.6,8,9,'#e8c060',{shop:'CONDEMNED REALTY',awn:C.coral,sbg:C.ink,sfg:C.mustard,srot:.05,door:C.coral});house(89.4,37,Math.PI/2,9.6);house(-66.6,15,Math.PI/2,9.6);add('library',-66.6,26,Math.PI/2,9.6,10,9,'#b5654a',{shop:'LIBRARY-ISH',awn:'#2f4f3a',sbg:'#2f4f3a',sfg:C.cream,srot:-.02,door:'#2f4f3a',trim:C.cream});house(-66.6,37,Math.PI/2,9.6);
  for(let k=-55;k<=55;k+=11)for(const s of[-1,1])if(k)house(s*118.6,k,-s*Math.PI/2,10);for(let k=-110;k<=110;k+=11){if(Math.abs(k)>12)house(...(MOVED['n'+k]||[k,-66.6,0]),10);if(Math.abs(k)>18)house(...(MOVED['s'+k]||[k,66.6,Math.PI]),10)}
  add('casino',0,-68,0,26,13,11,C.grape,{taper:.97,trim:C.mustard});
  add('garage',0,78,Math.PI,18,7,9,C.teal,{shop:'DALE’S GARAGE',awn:C.coral,sbg:C.coral,sfg:'#ffffff',srot:.02});
  // west side
  const N=(k,x,w,h,c,o)=>add(k,x,-14.8,0,w,h,9.5,c,o),So=(k,x,w,h,c,o)=>add(k,x,14.8,Math.PI,w,h,9.5,c,o);
  N('police',-148,20,9,'#5b7fc0',{shop:'POLICE-ISH',awn:C.ink,sbg:'#1b2c58',sfg:'#ffffff',door:'#1b2c58'});N('bank',-170,15,8,'#e8dcc0',{shop:'BANK OF DALE',awn:C.mustard,sbg:'#ffffff',sfg:'#3aa35c',srot:0});N('gym',-210,13,8,C.mustard,{shop:'SWOLE FOODS',awn:C.coral,sbg:C.ink,sfg:C.coral});N('drip',-223,10,8,'#ffb3d1',{shop:'DRIP',awn:C.grape,sbg:C.grape,sfg:'#ffffff'});
  So('club',-146,18,8,'#3a1230',{shop:'BBQ CLUB',awn:C.coral,sbg:C.ink,sfg:'#ff5fb0',door:C.coral,srot:.03});So('dealer',-167,17,7,C.teal,{shop:'WHEELS & DEALS',awn:'#ffffff',sbg:C.coral,sfg:'#ffffff',srot:-.02});
  for(const x of[-235,-246])house(x,-14.8,0,10);for(const x of[-182.5])house(x,14.8,Math.PI,9);for(const x of[-208,-219,-230,-241])house(x,14.8,Math.PI,10);for(const s of[-1,1])for(const z of[31,42,53])for(const e of[-1,1])house(-195+e*14.6,s*z,-e*Math.PI/2,10);
  { // fight club: only reachable from the tunnels
    const id=B.length,d0=new THREE.Group(),e={id,kind:'fight',name:'the fight club',tun:1,x:9999,z:9999,ry:Math.PI,w:1,d:1,h:1,col:C.brick,mesh:d0,rubble:new THREE.Group(),hp:1,down:false,x0:9998,x1:9999,z0:9998,z1:9999,door:{x:22,z:2.6}};B.push(e);B.push({...e,id:B.length,kind:'cbase',name:'the basement',tun:2,mesh:new THREE.Group(),rubble:new THREE.Group(),door:{x:0,z:-61}});
    const M=add('mall',-222,-98,Math.PI/2,42,11,24,'#ffc2dc',{shop:'DALE MALL',awn:C.teal,sbg:C.coral,sfg:'#ffffff',srot:0,taper:.99}),A=add('akers',-175,-86,-Math.PI/2,24,44,13,'#d9d2c0',{shop:'AKERS HALL',awn:'#18453b',sbg:'#18453b',sfg:'#ffffff',srot:0,trim:'#18453b',taper:.985,door:'#18453b',roof:'ac'});M.hp=M.maxhp=A.hp=A.maxhp=3;const sub=(kind,p,name,px,pz,yaw)=>B.push({...e,id:B.length,kind,name,tun:3,parent:p.id,px,pz,yaw,mesh:new THREE.Group(),rubble:new THREE.Group(),door:{x:9999,z:9999}});sub('college',M,'Gogebic Community College',0,-10.4,Math.PI);sub('quad',A,'room 412',3.8,-3.4,Math.PI)}
  for(const s of[-1,1])cols.push({x0:s<0?-24:17.2,x1:s<0?-17.2:24,z0:62,z1:82});
  for(const sx of[-1,1])for(const sz of[-1,1]){for(const[a,b]of[[23,20],[29,33],[8.6,20.5],[43.6,31.5],[26,9]])trashes.push({x:sx*a+rnd(-.5,.5),z:sz*b});
    for(const[a,b]of[[24,13],[28,26],[23.5,38]]){const T=new THREE.Group(),x=sx*a,z=sz*b,h=rnd(2,3);cyl(T,.16,.25,h,C.wood,x,h/2,z,.05,7);const q=pick([C.lime,'#7ed08a','#ffb3d1']);for(const[u,v,r]of[[0,.5,1.25],[.7,0,.85],[-.7,.1,.9],[0,1.3,.8]])ball(T,r,q,x+u,h+v,z+u*.4,.05,8);root.add(bake(T));cols.push({x0:x-.25,x1:x+.25,z0:z-.25,z1:z+.25})}}
  trashes.push({x:-13,z:62.8},{x:13,z:62.8},{x:60.6,z:20.5},{x:60.6,z:31.5},{x:78,z:20},{x:78,z:33},{x:95.6,z:20.5},{x:-60.6,z:20.5},{x:-60.6,z:31.5},{x:64,z:-12},{x:92,z:-40},{x:-64,z:-12});
  trashes.push({x:-138,z:-9},{x:-159.5,z:9},{x:-180,z:-9},{x:-216.8,z:-9},{x:-235.5,z:9},{x:-250,z:9},{x:-188,z:24},{x:-202,z:-24},{x:-188,z:-48},{x:-202,z:48},{x:146,z:48},{x:240,z:50});
  const tree=(T,x,z,h,cs)=>{cyl(T,.16,.25,h,C.wood,x,h/2,z,.05,7);const q=pick(cs);for(const[u,v,r]of[[0,.5,1.25],[.7,0,.85],[-.7,.1,.9],[0,1.3,.8]])ball(T,r,q,x+u,h+v,z+u*.4,.05,8);cols.push({x0:x-.25,x1:x+.25,z0:z-.25,z1:z+.25,h:3.4})},bench=(T,x,z,r)=>{const g=new THREE.Group();g.position.set(x,.15,z);g.rotation.y=r;T.add(g);box(g,1.8,.1,.5,C.wood,0,.5,0,.025);box(g,1.8,.4,.08,C.wood,0,.85,-.22,.025);for(const s of[-.7,.7])box(g,.1,.5,.45,C.ink,s,.25,0,0)};
  { // park
    const T=new THREE.Group(),X=78,Z=-26;cyl(T,7.4,7.4,.16,'#e8dcc0',X,.2,Z,.05,36);cyl(T,6.8,6.8,.17,'#4fc3e8',X,.215,Z,0,36);cyl(T,1.6,1.9,.8,C.steel,X,.55,Z,.05,18);cyl(T,.5,.7,1,C.steel,X,1.4,Z,.04,12);const st=actorStatue();st.position.set(X,1.9,Z);T.add(st);cols.push({x0:X-1.6,x1:X+1.6,z0:Z-1.6,z1:Z+1.6,h:3.6});
    for(const[x,z]of[[65,-14],[70,-40],[92,-36],[88,-41],[65,-26],[91,-22],[80,-12],[72,-12],[84,-40]])tree(T,x,z,rnd(2,3),[C.lime,'#7ed08a','#ffb3d1']);for(let i=0;i<6;i++){const a=i*1.047;bench(T,X+Math.sin(a)*9,Z+Math.cos(a)*9,a+Math.PI)}
    for(let i=0;i<40;i++){const x=rnd(63,93),z=rnd(-41,-11);if(Math.hypot(x-X,z-Z)<8.5)continue;cyl(T,.02,.02,.35,'#3aa35c',x,.33,z,0,5);ball(T,.1,pick([C.coral,C.pink,C.mustard,'#ffffff']),x,.55,z,.012,6)}
    for(let i=0;i<5;i++){const a=i*1.3,x=X+Math.cos(a)*4.3,z=Z+Math.sin(a)*4.3;ball(T,.32,'#ffffff',x,.45,z,.025,10).scale.z=1.3;ball(T,.17,'#3aa35c',x,.8,z+.3,.018,8);box(T,.14,.05,.16,'#ff8a2a',x,.78,z+.48,.01)}
    sign(T,'DALE MEMORIAL PARK',6,.9,'#3aa35c','#ffffff',61.6,2.2,-17,0,0).rotation.y=-Math.PI/2;for(const z of[-19.4,-14.6])box(T,.16,2,.16,C.wood,61.7,1.1,z,.02);root.add(bake(T))}
  { // graveyard
    const T=new THREE.Group();for(let i=0;i<5;i++)for(let j=0;j<6;j++){if(rnd()<.14)continue;const x=-94+i*3.9+rnd(-.3,.3),z=12+j*5.2,r=rnd(-.12,.12),q=new THREE.Group();q.position.set(x,.15,z);q.rotation.set(rnd(-.1,.1),rnd(-.2,.2),r);T.add(q);const c=pick(['#9fa6bd','#8a8fa8','#b4b9cc']);if(rnd()<.7){box(q,.9,1,.24,c,0,.5,0,.035);cyl(q,.45,.45,.24,c,0,1,0,.035,16).rotation.x=Math.PI/2}else{box(q,.24,1.5,.2,c,0,.75,0,.03);box(q,.9,.22,.2,c,0,1.05,0,.03)}box(q,1,.12,1.8,'#7a5f48',0,.06,1.1,.02)}
    for(const[x,z]of[[-96,24],[-79,40],[-77,12]]){limb(T,[x,.1,z],[x+.3,2.6,z],.2,'#4a3a4a',.03);for(const[u,v,w]of[[1.3,3.8,.3],[-1,3.6,-.4],[.2,4.4,.8]])limb(T,[x+.25,2.3,z],[x+u,v,z+w],.09,'#4a3a4a',.025)}
    for(let i=0;i<13;i++)for(const x of[-97.6,-75.4]){const z=9.8+i*2.7;if(x>-80&&i===6)continue;box(T,.08,1.3,.08,C.ink,x,.8,z,0);box(T,.05,.06,2.7,C.ink,x,1.2,z+1.35,0);box(T,.05,.06,2.7,C.ink,x,.6,z+1.35,0)}
    box(T,4.4,3.2,3.6,'#9fa6bd',-86,1.75,42.6,.07);mesh(new THREE.ConeGeometry(3.4,1.8,4),'#6d6786',T,-86,4.2,42.6,.08).rotation.y=Math.PI/4;box(T,1.5,2.3,.2,C.ink,-86,1.3,40.75,.04);cols.push({x0:-88.2,x1:-83.8,z0:40.8,z1:44.4,h:5});sign(T,'REST-ISH IN PEACE',5,.8,C.ink,'#d8d0f0',-75.2,2.3,26,0,.03).rotation.y=Math.PI/2;root.add(bake(T))}
  { // stunt park + road ramps
    const T=new THREE.Group();for(const r of RAMPS){const w=r.x1-r.x0,d=r.z1-r.z0,g=new THREE.BoxGeometry(w,r.h,d),p=g.attributes.position;if(r.f)for(let i=0;i<p.count;i++)if(p.getY(i)>0){const t=r.a==='x'?p.getX(i)/w+.5:p.getZ(i)/d+.5;p.setY(i,-r.h/2+Math.max(.02,(r.f>0?t:1-t)*r.h))}g.computeVertexNormals();const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2,base=Math.abs(cz)<4?.02:.12;mesh(g.toNonIndexed(),C.mustard,T,cx,base+r.h/2,cz,.05).geometry.computeVertexNormals();
      if(r.f){const L=r.a==='x'?w:d,W=r.a==='x'?d:w;for(let i=0;i<3;i++){const t=.2+i*.3,q=box(T,r.a==='x'?.5:W,.03,r.a==='x'?W:.5,C.coral,r.a==='x'?r.x0+L*t:cx,base+(r.f>0?t:1-t)*r.h+.02,r.a==='x'?cz:r.z0+L*t,0),an=Math.atan2(r.h,L)*r.f;if(r.a==='x')q.rotation.z=an;else q.rotation.x=-an}}}
    for(let i=0;i<4;i++){const x=-84.6+i*3.6;parked(T,x,-32,0,pick([C.coral,C.teal,C.pink,C.blue]));cols.push({x0:x-.9,x1:x+.9,z0:-34.1,z1:-29.9,h:1.6})}for(let i=0;i<7;i++){const x=rnd(-93,-72),z=rnd(-41.5,-39);for(let k=0;k<3;k++)cyl(T,.42,.42,.26,'#332a45',x,.3+k*.27,z,.03,12);cols.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,small:1,h:1})}
    sign(T,'NO STUNTS (WINK)',6.5,1,C.coral,'#ffffff',-61.2,2.6,-20,0,-.03).rotation.y=Math.PI/2;for(const z of[-23,-17])box(T,.16,2.2,.16,C.ink,-61.3,1.2,z,0);
    for(const t of TRAMPS){cyl(T,1.7,1.7,.5,C.blue,t.x,.4,t.z,.05,24);cyl(T,1.4,1.4,.52,'#24163a',t.x,.41,t.z,0,24)}
    // speedway: start gate, grandstand, jump cars, tires
    for(const z of[25.2,42.8]){cyl(T,.3,.35,7,C.ink,165.9,3.5,z,.05,10);cols.push({x0:165.5,x1:166.3,z0:z-.4,z1:z+.4,h:7})}sign(T,'DALE 500',17,2.2,C.coral,'#ffffff',165.9,7.4,34).rotation.y=-Math.PI/2;
    for(let i=0;i<5;i++)box(T,46,.9,1.6,i%2?C.cream:C.coral,190,.55+i*.9,47.5+i*1.6,.05);cols.push({x0:167,x1:213,z0:46.7,z1:56,h:5});for(let i=0;i<70;i++){const k=Math.floor(rnd(5)),x=rnd(169,211),y=1.2+k*.9,z=47.5+k*1.6;mesh(new THREE.CapsuleGeometry(.24,.4,3,8),pick(HC),T,x,y+.2,z,.025);ball(T,.3,pick(['#e8a878','#c98658','#9a6240','#f4c9a0']),x,y+.85,z,.025,9);for(const s of[-1,1])ball(T,.07,'#ffffff',x+s*.1,y+.9,z-.27,0,6)}
    for(let i=0;i<5;i++){const x=184.5+i*4;parked(T,x,0,0,pick([C.coral,C.teal,C.pink,C.blue,C.lime]));cols.push({x0:x-.9,x1:x+.9,z0:-2.1,z1:2.1,h:1.6})}
    for(const[x,z]of[[262,16],[246,-14],[238,18]])tree(T,x,z,rnd(2,3),[C.lime,'#7ed08a']);sign(T,'DALE SPEEDWAY',9,1.4,C.ink,C.mustard,126,3.4,-10,0,.03).rotation.y=-Math.PI/2;for(const z of[-13.6,-6.4])box(T,.2,3,.2,C.wood,126.2,1.5,z,.02);
    box(T,1.4,1.1,.8,C.wood,164,.55,44.6,.04);sign(T,'RACES $20',1.3,.45,C.coral,'#ffffff',164,.6,44.15).rotation.y=Math.PI;cols.push({x0:163.2,x1:164.8,z0:44.1,z1:45.1,h:1.2});
    const PK=[[-47.8,-30],[-47.8,18],[56.2,30],[-4.3,18],[4.3,-26],[47.8,-20],[-56.2,-34],[99.8,28],[-99.8,10],[-133,-4.3],[-160,4.3],[-243,4.3],[-190.7,40],[-199.3,-36]];PK.forEach(([x,z],i)=>{parked(T,x,z,i%2?Math.PI:0,pick([C.coral,C.teal,C.pink,C.blue,C.grape,'#f4f0ff']));cols.push({x0:x-.9,x1:x+.9,z0:z-2.1,z1:z+2.1,h:1.6})});
    for(const[cx,cz]of BLOCKS)for(const[u,v]of[[-18.9,-12],[18.9,12]]){const x=cx+u,z=cz+v;cyl(T,.17,.2,.7,C.coral,x,.5,z,.025,10);ball(T,.17,C.coral,x,.88,z,.02,8);for(const s of[-1,1])cyl(T,.07,.07,.12,C.mustard,x+s*.2,.62,z,.01,8).rotation.z=Math.PI/2;box(T,.6,.9,.5,C.blue,x,.9,z+5,.03);box(T,.4,.06,.03,C.ink,x,1.15,z+5.26,0);for(const q of[-.2,.2])box(T,.08,.35,.08,C.ink,x+q,.3,z+5,0)}
    root.add(bake(T))}
  const oldT=trashes.length,putTrash=t=>{const g=new THREE.Group();trash(g,0,0,{});const a=bake(g);a.position.set(t.x,.15,t.z);root.add(a);const g2=new THREE.Group();trash(g2,0,0,{});g2.children[0].children.slice(-1)[0].position.set(.6,.1,.3);const b=bake(g2);b.position.copy(a.position);b.visible=false;root.add(b);t.full=a;t.empty=b;cols.push({x0:t.x-.4,x1:t.x+.4,z0:t.z-.4,z1:t.z+.4,small:1});return[a,b]};trashes.forEach(putTrash);
  const L=new THREE.Group();const lampAt=(x,z,dx,dz)=>{cyl(L,.09,.15,5.2,C.ink,x,2.7,z,0,7);limb(L,[x,5.3,z],[x+dx*1.3,5.5,z+dz*1.3],.07,C.ink,0);lampPos.push(new THREE.Vector3(x+dx*1.5,5.2,z+dz*1.5));cols.push({x0:x-.15,x1:x+.15,z0:z-.15,z1:z+.15})};
  for(const s of[-1,1])for(const k of[-33,-12,20,40])lampAt(s*6.1,k,-s,0);for(const s of[-1,1]){for(const k of[-78,-26,26,78]){lampAt(k,s*6.1,0,-s);lampAt(k,s*58.2,0,-s)}for(const k of[-26,26]){lampAt(s*58.2,k,-s,0);lampAt(s*110.2,k,-s,0)}for(const x of[-126,-156,-184,-206,-232,-256])lampAt(x,s*6.1,0,-s);for(const z of[-44,-22,22,44])lampAt(-195+s*6.1,z,-s,0);for(const x of s>0?[176,212,238]:[147.5,174.5,222.5])lampAt(x,s>0?44.6:-26.6,0,-s)}
  root.add(bake(L));for(const p of lampPos){const g=new THREE.Mesh(new THREE.BoxGeometry(.8,.28,.6),LAMPM);g.position.copy(p);root.add(g);const s=glow(root,'#ffc860',4.5,p.x,p.y,p.z,.6);nightThings.push(s)}
  // distant skyline
  const S=new THREE.Group();for(let i=0;i<64;i++){const a=i/64*6.283,r=rnd(1,1.2),h=rnd(14,44),bw=rnd(10,17),bc=pick(HC);if(Math.cos(a)*r*292<152||(Math.sin(a)<0&&Math.cos(a)*r*292<-104)||(Math.sin(a)<0&&Math.cos(a)*r*292>138&&Math.cos(a)*r*292<252)||Math.cos(a)*r*292>96&&Math.sin(a)*r*112>-30)continue;box(S,bw,h,10,bc,Math.cos(a)*r*292,h/2,Math.sin(a)*r*112,.15,.94).rotation.y=-a}for(let i=0;i<30;i++){const s=i<14,h=16+(i*37%26),bw=11+(i*13%6);box(S,bw,h,10,HC[i%HC.length],s?112+i*17:356,h/2,s?206+(i%3)*5:-44+(i-14)*16,.15,.94).rotation.y=s?0:Math.PI/2}root.add(bake(S));
  // Dale's stall
  const D=new THREE.Group();box(D,2.5,1.05,.9,C.wood,0,.55,.2,.05);for(const X of[-1.2,1.2])cyl(D,.06,.06,2.9,C.ink,X,1.45,.2,0);for(let i=0;i<6;i++)box(D,.46,.1,1.6,i%2?C.cream:C.teal,-1.15+i*.46,2.95,.2,.03).rotation.x=.2;sign(D,'STUFF',1.7,.5,C.coral,'#ffffff',0,.55,.72,0,-.04);ball(D,.17,C.lime,-.8,1.25,.2,.02);wheel(D,-.25,1.4,.25,.32).rotation.y=1.3;bomb(D,.2,.75,1.3,.3);
  const st=bake(D);st.position.set(12.5,.15,67);st.rotation.y=-1.9;root.add(st);cols.push({x0:11.4,x1:13.6,z0:65.8,z1:68.4});
  // last in the list, so nobody's house number changes
  {const p=B.find(b=>b.kind==='police'),e=B.find(b=>b.kind==='cbase');B.push({...e,id:B.length,kind:'jail',name:'jail',tun:3,parent:p.id,px:-5.3,pz:-.8,yaw:-Math.PI/2,down:false,mesh:new THREE.Group(),rubble:new THREE.Group(),door:{x:9999,z:9999}})}
  // the mega church, its basement, and the two buildings on the big island
  {const e=B.find(b=>b.kind==='cbase'),c=add('church',-250,-98,Math.PI/2,28,13,15,'#f4ecff',{shop:'PASTOR BEN’S MEGA CHURCH',awn:'#5a2fa0',sbg:'#5a2fa0',sfg:'#ffcf3a',srot:0,trim:'#ffcf3a',taper:.985,door:'#5a2fa0'});c.hp=c.maxhp=2;B.push({...e,id:B.length,kind:'crypt',name:'Pastor Ben’s basement',tun:3,parent:c.id,px:-13.4,pz:-6.6,yaw:-Math.PI/2,down:false,mesh:new THREE.Group(),rubble:new THREE.Group(),door:{x:9999,z:9999}});
    add('hunt',-412,-112,Math.PI/2+.0,14,6,10,'#9a6238',{shop:'BUCK’S HUNTING STUFF',awn:'#7a8a4a',sbg:'#5a3216',sfg:C.mustard,srot:-.03,trim:'#c89562',door:'#5a6a3a'});add('geeked',-444,-138,Math.PI/2,28,11,18,'#5a1a3a',{shop:'THE GEEKED',awn:C.lime,sbg:C.ink,sfg:C.lime,srot:0,trim:C.mustard,taper:.99,door:C.coral});add('beat',-129.9,14.8,Math.PI,11.6,7.4,9.5,'#e0523c',{shop:'BEAT YAH DALE',awn:C.mustard,sbg:C.ink,sfg:'#ffffff',srot:-.02,trim:'#ffffff',door:C.mustard})}
  const more=buildMore({root,add,house,cols,trashes,lampPos,nightThings,B,LAMPM,bake});root.add(...trashes.slice(oldT).flatMap(putTrash));
  {const e=B.find(b=>b.kind==='cbase');B.push({...e,id:B.length,kind:'beef',name:'Beef Royale',tun:3,parent:e.id,px:2.4,pz:2.6,yaw:0,down:false,mesh:new THREE.Group(),rubble:new THREE.Group(),door:{x:9999,z:9999}})}
  return{root,B,trashes,cols,lampPos,nightThings,chunks:more.chunks,spin:more.spin,dale:{x:13.2,z:67.2,ry:-1.9}}}
function rubble(w,d,col){const g=new THREE.Group();for(let i=0;i<16;i++){const q=box(g,rnd(.8,2.4),rnd(.4,1.3),rnd(.6,1.8),pick([col,col,C.cream,C.steel]),rnd(-w/2+.8,w/2-.8),rnd(.1,.7),rnd(-d/2+.8,d/2-.8),.05);q.rotation.set(rnd(-.5,.5),rnd(3),rnd(-.5,.5))}for(const[x,h]of[[-w*.45,3],[-w*.2,1.2],[w*.25,1.8],[w*.45,4]])box(g,1.8,h,.6,col,x,h/2,-d/2+.4,.06).rotation.z=rnd(-.08,.08);return bake(g)}

// ---------- tunnels: same x/z as the streets above, 30 m down ----------
export const TY=-30;
export const CRATES=[[14,2.6],[31,-2.6],[46,2.6],[-18,-2.6],[-35,2.6],[-2.6,17],[2.6,34],[2.6,-19],[-2.6,-33],[2.6,-45]].map(([x,z])=>({x,z}));
export const GARY={x:-24,z:2.4},FUNGUY={x:-40,z:2.6};
export function makeTunnels(scene){
  seed(5);const g=new THREE.Group();g.position.y=TY;scene.add(g);const S=new THREE.Group();
  const tm=new THREE.MeshToonMaterial({color:'#7d6fa8',side:THREE.BackSide,gradientMap:g3});
  for(let k=0;k<4;k++){const a=new THREE.Group();a.rotation.y=k*Math.PI/2;S.add(a);const t=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,53,20,1,true),tm);t.rotation.x=Math.PI/2;t.position.set(0,2.3,4.4+26.5);t.userData.keep=1;const gg=new THREE.Group();gg.rotation.y=k*Math.PI/2;gg.add(t);g.add(gg);
    box(a,7.9,.2,53,C.road,0,-.1,30.9,0);box(a,1.6,.05,53,mat('#6be04a',.6),0,.02,30.9,0);const cap=cyl(a,4.6,4.6,.2,C.grape,0,2.3,57.3,0,20);cap.rotation.x=Math.PI/2;
    for(let i=0;i<9;i++)mesh(new THREE.TorusGeometry(4.5,.2,6,22),i%2?C.grape:C.teal,a,0,2.3,5+i*6.4,0);
    for(let i=0;i<8;i++){const s=i%2?1:-1,c=i%2?'#ff70c0':'#ffc860';ball(a,.2,mat(c,1),s*3.3,4.4,9+i*6,0,8);glow(a,c,3,s*3.1,4.4,9+i*6,.6)}
    for(let i=0;i<5;i++){const x=(i%2?-1:1)*rnd(2.7,3.2),z=12+i*9+rnd(3),s=rnd(.6,1.5),c=pick([C.coral,C.pink,C.teal,C.mustard]),q=new THREE.Group();q.position.set(x,0,z);q.scale.setScalar(s);q.rotation.y=Math.PI;a.add(q);cyl(q,.22,.32,1.1,C.cream,0,.55,0,.04);mesh(new THREE.SphereGeometry(.8,14,7,0,7,0,1.57),mat(c,.35),q,0,1,0,.04);[[.3,.55,.4],[-.35,.5,.45],[0,.72,.1]].forEach(([u,b,d])=>ball(q,.13,'#ffffff',u,b+1,d,0,8));for(const e of[-.12,.12]){ball(q,.1,'#ffffff',e,.7,.25,.02,8);ball(q,.045,basic(C.ink),e,.7,.34,0,6)}}}
  box(S,9,.2,9,C.road,0,-.1,0,0);box(S,9.4,.2,9.4,C.grape,0,6.9,0,0);
  for(const m of MANHOLES)for(const s of[-.3,.3]){cyl(S,.05,.05,7,C.steel,m.x+s,3.5,m.z,.02,6);if(s>0)for(let i=0;i<12;i++)box(S,.6,.06,.06,C.steel,m.x,.4+i*.5,m.z,.01)}
  box(S,2.2,3,.3,C.ink,22,1.5,3.45,.04);box(S,1.7,2.6,.3,C.coral,22,1.3,3.35,.03);sign(S,'NOTHING HERE',2.6,.6,C.ink,C.coral,22,3.3,3.3).rotation.y=Math.PI;{const q=new THREE.Group();q.position.set(FUNGUY.x,0,FUNGUY.z);S.add(q);box(q,2.4,.9,.7,C.wood,0,.45,-.75,.04);for(let i=0;i<5;i++){const c=[C.coral,C.pink,'#7fe8ff',C.lime,C.grape][i];cyl(q,.06,.08,.22,C.cream,-.9+i*.45,1.0,-.75,.012,8);mesh(new THREE.SphereGeometry(.17,12,6,0,7,0,1.57),mat(c,.7),q,-.9+i*.45,1.1,-.75,.014)}}
  g.add(bake(S));for(const m of MANHOLES)glow(g,'#fff6d0',4,m.x,5.6,m.z,.7);
  for(const c of CRATES){const q=new THREE.Group();box(q,1.3,.8,.9,C.wood,0,.4,0,.04);sign(q,'???',.9,.45,C.ink,C.lime,0,.4,.4,0,.05);[[C.lime,-.4],[C.pink,0],[C.mustard,.4]].forEach(([k,x])=>{cyl(q,.13,.15,.36,mat(k,.7),x,1,.05,.02,10);cyl(q,.07,.07,.1,C.wood,x,1.23,.05,.02,8)});const b=bake(q);b.position.set(c.x,0,c.z);b.lookAt(c.x*(Math.abs(c.x)<3?0:1),0,c.z*(Math.abs(c.z)<3?0:1));if(Math.abs(c.x)<3)b.rotation.y=-Math.sign(c.x)*Math.PI/2;else b.rotation.y=c.z>0?Math.PI:0;g.add(b);c.mesh=b}
  return g}
export const inTunnel=(x,z)=>(Math.abs(x)<3.4&&Math.abs(z)<56.5)||(Math.abs(z)<3.4&&Math.abs(x)<56.5);


function actorStatue(){const g=new THREE.Group(),c='#b4b9cc';for(const s of[-1,1])limb(g,[s*.15,.62,0],[s*.17,0,0],.12,c,.03);mesh(new THREE.CapsuleGeometry(.32,.4,5,12),c,g,0,.98,0,.035);ball(g,.44,c,0,1.72,0,.035,16);ball(g,.46,c,0,1.82,-.03,.03,14).scale.y=.9;box(g,.5,.06,.36,c,0,1.95,.5,.02);limb(g,[.32,1.2,0],[.75,1.75,.2],.1,c,.03);limb(g,[-.32,1.2,0],[-.45,.75,.2],.1,c,.03);return g}
