// The launch site: eight rocket parts, one bad idea. The cabin is a real room you walk around in while it flies.
import {THREE,C,mat,mesh,box,ball,cyl,limb,sign,canvasTex,pick,rnd} from './kit.js';
import {bake,actor} from './world.js';
const PI=Math.PI,R=Math.random,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),wrap=f=>{const g=new THREE.Group();f(g);return bake(g)};
export const PAD={x:195,z:-122},DOCK={x:0,z:-30},CABIN=5;
export const RP=['engine bell','fuel tank','fins','cabin windows','nose cone','control panel','captain’s lawn chair','warp toaster'];
const HOME=[[172,-84],[219,-88],[165,-106],[225,-112],[170,-140],[222,-142],[181,-152],[212,-153]];
// flight plan: countdown, climb to the clouds, coast up to the dock
const CD=4,ACC=5.5,TOP=300,T1=Math.sqrt(2*TOP/ACC),V1=ACC*T1,LOW=-260,DEC=V1*V1/(2*-LOW),T2=V1/DEC,STAY=75,LEAVE=6;
const hash=n=>{const v=Math.sin(n*127.1+3.7)*43758.5;return v-Math.floor(v)};
const glassM=new THREE.MeshBasicMaterial({color:'#bfeaff',transparent:true,opacity:.02,depthWrite:false,side:THREE.DoubleSide});
// small version you carry around and find in the junk
function partModel(i){return wrap(g=>{
  if(i===0){cyl(g,.25,.55,.75,C.steel,0,.4,0,.03,16);cyl(g,.27,.27,.16,C.coral,0,.82,0,.02,16);cyl(g,.4,.4,.03,'#ff9a3a',0,.03,0,0,16)}
  if(i===1){cyl(g,.4,.4,1,'#fff4e4',0,.5,0,.03,18);cyl(g,.41,.41,.18,C.coral,0,.5,0,0,18);sign(g,'GAS?',.5,.2,C.mustard,C.ink,0,.78,.42)}
  if(i===2)for(let k=0;k<3;k++){const q=box(g,.09,.9,.7,C.coral,(k-1)*.3,.45,0,.025,.5);q.rotation.z=(k-1)*.12}
  if(i===3){for(const s of[-1,1]){box(g,.6,.06,.1,C.cream,0,.45+s*.4,0,.02);box(g,.06,.8,.1,C.cream,s*.3,.45,0,.02)}box(g,.54,.72,.03,mat('#9be8f2',.4),0,.45,0,0)}
  if(i===4){mesh(new THREE.ConeGeometry(.45,1,20),C.coral,g,0,.5,0,.03);ball(g,.09,C.mustard,0,1.02,0,.015)}
  if(i===5){box(g,.9,.5,.4,C.teal,0,.35,0,.03);for(let k=0;k<6;k++)ball(g,.05,mat([C.coral,C.lime,C.mustard][k%3],.6),-.32+k*.13,.5,.2,.008,7);limb(g,[.28,.6,0],[.36,.95,0],.03,C.steel);ball(g,.07,C.coral,.37,.98,0,.01)}
  if(i===6)chair(g);
  if(i===7){box(g,.6,.4,.35,C.steel,0,.25,0,.03);for(const s of[-1,1])box(g,.2,.22,.06,'#d49358',s*.13,.5,0,.012);ball(g,.05,mat('#7fe8ff',1),.31,.25,.1,.01,8);for(let k=0;k<4;k++)limb(g,[-.3,.2+k*.05,-.1],[-.55,.3+k*.1,.1-k*.08],.015,[C.coral,C.lime,C.blue,C.mustard][k],.004)}})}
function chair(g){for(const s of[-1,1]){limb(g,[s*.3,0,.3],[s*.3,.45,-.25],.025,C.steel,.008);limb(g,[s*.3,0,-.3],[s*.3,.45,.25],.025,C.steel,.008);limb(g,[s*.3,.42,-.22],[s*.3,1.05,-.42],.025,C.steel,.008)}for(let k=0;k<5;k++){box(g,.6,.03,.08,k%2?'#ffffff':C.lime,0,.44,-.2+k*.1,.006);box(g,.6,.08,.03,k%2?'#ffffff':C.lime,0,.54+k*.11,-.27-k*.035,.006)}}

export function makeRocket(G){
  const{scene,city,me,bits,sfx,toast,banner,W}=G;const st=W.rk={m:0,b:0,t:0,o:0,f:0};
  // ---- the site
  const col=(x,z,w,d,h)=>{const c={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h};city.cols.push(c);return c};
  const land=wrap(T=>{const{x,z}=PAD;
    box(T,78,.2,112,'#d9a873',x,-.08,-110,0);cyl(T,15,15,.12,'#8a84a0',x,.05,z,0,40);cyl(T,11,11,.13,'#a6a0b8',x,.055,z,0,40);for(let i=0;i<24;i++){const a=i/24*2*PI;const q=box(T,1.6,.03,.6,i%2?C.mustard:C.ink,x+Math.cos(a)*13,.125,z+Math.sin(a)*13,0);q.rotation.y=-a}
    box(T,9,.06,42,C.road,x,.05,-83,0);for(let i=0;i<9;i++)box(T,.35,.03,2.2,C.mustard,x,.09,-64-i*4.4,0);
    // gantry: a ramp up to the hatch
    for(let i=0;i<13;i++){const k=i/12;box(T,2.2,.12,1.08,'#b9c0d4',x,CABIN*(1-k)-.02,-117+k*12,.02)}{const q=box(T,2.1,.1,13,C.steel,x,2.35,-111,.02);q.rotation.x=Math.atan2(5,12)}box(T,2.2,.14,2.8,'#b9c0d4',x,CABIN-.07,-118.4,.03);
    for(const s of[-1,1]){for(let i=0;i<7;i++){const k=i/6;limb(T,[x+s*1.12,CABIN*(1-k),-117+k*12],[x+s*1.12,CABIN*(1-k)+1,-117+k*12],.045,C.mustard,.012)}limb(T,[x+s*1.12,6,-117],[x+s*1.12,1,-105],.05,C.mustard,.014);limb(T,[x+s*1.12,6,-119.3],[x+s*1.12,6,-117],.05,C.mustard,.014)}
    // tower
    for(const a of[-1,1])for(const b of[-1,1])limb(T,[x+5+a,0,z-1+b],[x+5+a,14,z-1+b],.12,C.coral,.03);for(let i=0;i<7;i++){for(const a of[-1,1]){limb(T,[x+5-1,i*2,z-1+a],[x+5+1,i*2+2,z-1+a],.07,C.coral,.02);limb(T,[x+5+a,i*2+2,z-2],[x+5+a,i*2,z],.07,C.coral,.02)}box(T,2.3,.12,2.3,'#ffffff',x+5,i*2+2,z-1,.02)}ball(T,.3,mat('#ff5040',1),x+5,14.5,z-1,.03);
    // mission control: a shed
    box(T,8,3.6,6,'#efe6cc',x-24,1.8,-98,.06);box(T,8.6,.4,6.6,C.coral,x-24,3.8,-98,.05);box(T,1.5,2.5,.1,C.teal,x-26,1.25,-94.96,.02);box(T,3.4,1.4,.1,'#9be8f2',x-22.6,2,-94.96,.03);sign(T,'MISSION CONTROL-ISH',7,.9,C.ink,C.mustard,x-24,4.6,-95,1);limb(T,[x-21,4,-99],[x-21,7,-99],.08,C.steel);{const d=mesh(new THREE.SphereGeometry(1.3,18,8,0,7,0,1.1),'#ffffff',T,x-21,7,-99,.04);d.rotation.x=-2.3}
    // junk piles, cones and barrels
    HOME.forEach(([a,b],i)=>{for(let k=0;k<6;k++){const u=k*1.05+i,r=1.7+(k%2)*.4;k%3===0?mesh(new THREE.TorusGeometry(.42,.17,8,14),'#332a45',T,a+Math.cos(u)*r,.17,b+Math.sin(u)*r,.02).rotation.x=PI/2:box(T,.5+k*.08,.4+(k%2)*.3,.6,[C.steel,C.wood,C.teal,C.grape][(k+i)%4],a+Math.cos(u)*r,.25,b+Math.sin(u)*r,.03).rotation.y=u}});
    for(const[a,b]of[[186,-77],[204,-77],[186,-95],[204,-95],[181,-112],[209,-112]]){mesh(new THREE.ConeGeometry(.35,.9,12),C.coral,T,a,.5,b,.03);cyl(T,.26,.3,.16,'#ffffff',a,.45,b,0,12)}
    for(const s of[-1,1])cyl(T,.22,.28,6,C.ink,x+s*5.6,3,-66,.04,10);sign(T,'CAPE BOOZIE',11,1.7,C.grape,C.mustard,x,6,-66,1);sign(T,'NOBODY HAS DIED THIS WEEK (TODAY IS MONDAY)',11,.8,'#ffffff',C.ink,x,4.6,-66,0);
    for(let i=0;i<20;i++){const a=i<10?157.5:232.5,b=-62-(i%10)*11;box(T,.25,1.5,.25,'#ffffff',a,.75,b,.02);box(T,.12,.18,11,'#ffffff',a,1.15,b-5.5,.015);box(T,.12,.18,11,'#ffffff',a,.6,b-5.5,.015)}box(T,75,.18,.12,'#ffffff',x,1.15,-165.6,.015)});
  city.root.add(land);col(PAD.x-24,-98,8,6,4);col(PAD.x+5,PAD.z-1,2.4,2.4,14);for(const s of[-1,1])col(PAD.x+s*5.6,-66,.6,.6,6);const body=col(PAD.x,PAD.z,3.2,3.2,4.6);
  const tim=actor({g:0,hat:'hard',shirt:'#ffffff',skin:'#c98658',hatc:C.blue});tim.position.set(PAD.x-19.2,0,-95.5);tim.rotation.y=.6;city.root.add(tim);
  const bc=document.createElement('canvas');bc.width=512;bc.height=384;const bt=new THREE.CanvasTexture(bc);bt.colorSpace=THREE.SRGBColorSpace;const board=new THREE.Group();board.position.set(PAD.x+4.6,0,-101);board.rotation.y=-.35;const bm=new THREE.Mesh(new THREE.PlaneGeometry(4.4,3.3),new THREE.MeshBasicMaterial({map:bt}));bm.position.set(0,2.6,.08);board.add(wrap(q=>{box(q,4.7,3.6,.12,C.ink,0,2.6,0,.03);for(const s of[-1,1])cyl(q,.1,.12,2,C.steel,s*1.8,.5,0,.02,8)}),bm);city.root.add(board);let bk='';
  const n=()=>{let c=0;for(let i=0;i<8;i++)c+=st.m>>i&1;return c},odds=()=>Math.min(.8,.12+.08*st.b);
  function drawBoard(){const k=st.m+'|'+st.b+'|'+(st.t?1:0);if(k===bk)return;bk=k;const c=bc.getContext('2d');c.fillStyle='#1c1433';c.fillRect(0,0,512,384);c.textAlign='left';c.font='34px "Lilita One"';RP.forEach((p,i)=>{const on=st.m>>i&1;c.fillStyle=on?'#7be05a':'#6f6690';c.fillText((on?'✓ ':'– ')+p[0].toUpperCase()+p.slice(1),22,44+i*32)});c.fillStyle='#ffc22e';c.font='30px Chango';c.fillText(st.t?'IT LEFT':`CHANCE IT GOES WRONG: ${Math.round(odds()*100)}%`.slice(0,40),22,326,470);c.fillStyle='#ff8a7a';c.font='26px "Lilita One"';c.fillText(st.b?`${st.b} crooked weld${st.b>1?'s':''}. It’s fine. Probably.`:'No crooked welds yet.',22,362,470);bt.needsUpdate=true}
  // ---- the parts lying around
  const loose=RP.map((_,i)=>{const g=new THREE.Group();g.add(partModel(i));g.scale.setScalar(1.35);g.position.set(HOME[i][0],.1,HOME[i][1]);city.root.add(g);return g});
  // ---- the rocket itself, origin on the ground, cabin floor at CABIN
  const Rk=new THREE.Group();scene.add(Rk);Rk.position.set(PAD.x,0,PAD.z);const fit=[...Array(8)].map(()=>{const g=new THREE.Group();Rk.add(g);return g}),add=(i,f)=>fit[i].add(wrap(f));const F=CABIN,N=14,seg=2*PI/N;
  Rk.add(wrap(q=>{cyl(q,1.78,1.78,.16,'#5d5778',0,F-.08,0,.03,28);cyl(q,1.45,1.45,.02,'#8fd3ee',0,F+.012,0,0,28);for(let k=0;k<6;k++){const a=k*PI/3+.5;limb(q,[Math.cos(a)*1.5,1.4,Math.sin(a)*1.5],[Math.cos(a)*1.5,F,Math.sin(a)*1.5],.07,C.steel,.02)}for(const y of[1.5,3.2])mesh(new THREE.TorusGeometry(1.52,.07,8,28),C.steel,q,0,y,0,.02).rotation.x=PI/2;
    for(let k=0;k<N;k++){const a=k*seg,s=Math.sin(a),c=Math.cos(a);if(k===0)continue;const p=box(q,.86,.92,.12,k%2?'#fff4e4':'#ffffff',s*1.8,F+.46,c*1.8,.025);p.rotation.y=a}mesh(new THREE.TorusGeometry(1.8,.08,8,28),C.coral,q,0,F+2.5,0,.02).rotation.x=PI/2}));
  add(0,q=>{cyl(q,.7,1.35,1.4,C.steel,0,.85,0,.04,22);cyl(q,.8,.8,.25,C.coral,0,1.6,0,.03,20);cyl(q,1.1,1.1,.05,'#ff9a3a',0,.2,0,0,20)});
  add(1,q=>{cyl(q,1.75,1.68,3.1,'#fff4e4',0,3.28,0,.05,30);cyl(q,1.78,1.78,.45,C.coral,0,2.6,0,0,30);sign(q,'S.S. PROBABLY',2.2,.5,C.ink,C.mustard,0,3.7,1.8);for(let k=0;k<10;k++)ball(q,.05,C.steel,Math.cos(k*.628)*1.76,4.6,Math.sin(k*.628)*1.76,.008,6)});
  add(2,q=>{for(let k=0;k<4;k++){const a=k*PI/2+PI/4,g=new THREE.Group();g.rotation.y=-a;q.add(g);box(g,1.5,2.2,.16,C.coral,2.2,1.5,0,.035,.35);box(g,.5,.5,.3,C.mustard,2.85,.35,0,.03)}});
  add(3,q=>{for(let k=0;k<N;k++){const a=(k+.5)*seg;box(q,.1,1.6,.1,C.cream,Math.sin(a)*1.8,F+1.7,Math.cos(a)*1.8,.02).rotation.y=a}});{const g=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,1.55,28,1,true,seg/2,2*PI-seg),glassM);g.position.y=F+1.7;fit[3].add(g)}
  add(4,q=>{mesh(new THREE.ConeGeometry(1.92,2.9,28),C.coral,q,0,F+4,0,.05);cyl(q,1.8,1.8,.08,'#fff4e4',0,F+2.56,0,.02,28);ball(q,.24,C.mustard,0,F+5.55,0,.03);cyl(q,.3,.3,.04,mat('#fff2b0',1),0,F+2.5,0,0,14)});
  add(5,q=>{const z=-1.35;box(q,1.5,.95,.45,C.teal,0,F+.48,z,.03);const t=box(q,1.5,.08,.6,'#24163a',0,F+.98,z+.02,.02);t.rotation.x=.3;for(let k=0;k<12;k++)ball(q,.045,mat([C.coral,C.lime,C.mustard,'#7fe8ff'][k%4],.7),-.6+(k%6)*.16,F+1.02+(k>5?.05:0),z+.12-(k>5?.16:0),.008,7);sign(q,'DO NOT LICK',.7,.16,C.mustard,C.ink,0,F+.72,z+.24)});
  const lever=wrap(q=>{limb(q,[0,0,0],[0,.42,0],.035,C.steel,.01);ball(q,.09,C.coral,0,.46,0,.014)});lever.position.set(.5,F+1,-1.3);fit[5].add(lever);
  const butt=wrap(q=>{box(q,.08,.5,.5,C.mustard,0,0,0,.02);cyl(q,.17,.17,.14,'#ff2f3a',.09,0,0,.02,16).rotation.z=PI/2});butt.position.set(-1.66,F+.62,0);fit[5].add(butt);
  add(6,q=>{const g=new THREE.Group();g.position.set(.85,F,.25);g.rotation.y=-2.4;q.add(g);chair(g)});
  add(7,q=>{const g=new THREE.Group();g.position.set(1.7,3.5,-.9);g.rotation.y=1.05;g.scale.setScalar(1.5);q.add(g);box(g,.6,.4,.35,C.steel,0,.25,0,.03);for(const s of[-1,1])box(g,.2,.22,.06,'#d49358',s*.13,.5,0,.012);ball(g,.05,mat('#7fe8ff',1),.31,.25,.1,.01,8);for(const y of[.1,.4])box(g,.9,.05,.4,C.mustard,0,y,-.05,.01)});
  const door=wrap(q=>{box(q,.84,2.5,.12,C.coral,0,1.25,0,.025);cyl(q,.24,.24,.16,'#9be8f2',0,1.7,0,.02,16).rotation.x=PI/2;ball(q,.07,C.mustard,.3,1.1,-.1,.01)});door.position.set(0,F,1.8);Rk.add(door);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:'#5a1420'}));lamp.position.set(0,F+2.42,-1.4);fit[5].add(lamp);
  const fire=new THREE.Group();Rk.add(fire);for(const[r,h,c]of[[1.05,5,'#ff7a2a'],[.7,3.6,'#ffd23e'],[.35,2.2,'#ffffff']]){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,16),new THREE.MeshBasicMaterial({color:c,fog:false}));m.rotation.x=PI;m.position.y=.2-h/2;fire.add(m)}
  // ---- what you carry
  const hands=new THREE.Group();G.cam.add(hands);hands.position.set(.35,-.75,-1.15);const inHand=RP.map((_,i)=>{const g=partModel(i);g.visible=false;hands.add(g);return g});me.rc=-1;
  // ---- where the rocket is at any moment. zone: city, space or null. y: ground level of the rocket.
  function plan(s){if(!st.t)return{ph:'pad',zone:'city',y:0};const t=s-st.t-CD,o=st.o;if(t<0)return{ph:'count',zone:'city',y:0,left:Math.ceil(-t)};
    if(o===1){if(t>3.4)return{ph:'gone',at:3.4,why:1};return{ph:'up',zone:'city',y:9*Math.sin(PI*t/3.4),t}}
    if(o===2&&t>7.2)return{ph:'gone',at:7.2,why:2};
    if(t<T1)return{ph:'up',zone:'city',y:.5*ACC*t*t,t};const u=t-T1;
    if(o===3&&u>5.2)return{ph:'gone',at:T1+5.2,why:3};
    if(u<T2)return{ph:'space',zone:'space',y:LOW+V1*u-.5*DEC*u*u-CABIN,t};
    if(u<T2+STAY)return{ph:'dock',zone:'space',y:-CABIN,t};if(u<T2+STAY+LEAVE){const q=u-T2-STAY;return{ph:'leave',zone:'space',y:-CABIN-6*q*q,t}}return{ph:'gone',at:T2+T1+STAY+LEAVE,why:0}}
  // seconds after it's gone before the pad resets
  const over=s=>{const p=plan(s);return p.ph==='gone'&&s-st.t-CD-p.at>2.5};
  function reset(){const seed=Math.floor(st.t*10),lose=st.o===0?3:5;let m=255,k=0,i=0;while(k<lose&&i<60){const b=Math.floor(hash(seed+i++)*8);if(m>>b&1){m&=~(1<<b);k++}}st.m=m;st.b=0;st.t=0;st.o=0;st.f=0}
  let P=plan(0),y0=0,ab=false,boomed=0,alarmed=0,lastC=0;const ax=()=>P.zone==='space'?DOCK:PAD;
  const inside=()=>{if(!P.zone||P.zone!==me.zone)return false;const a=ax();return Math.hypot(me.x-a.x,me.z-a.z)<1.62&&me.y>P.y+F-.7&&me.y<P.y+F+2.6};
  const open=()=>P.ph==='pad'||P.ph==='dock';
  const trouble=()=>{if(P.ph!=='up'||st.f)return false;const t=P.t;return t>4&&t<7.2&&(st.o>1||(st.o===0&&hash(st.t*3.3)<.3))};
  const api={RP,PAD,plan,get P(){return P},get aboard(){return ab},roll:0,n,odds,HOME,Rk,
    pack:()=>[st.m,st.b,+st.t.toFixed(2),st.o,st.f],read(a){if(!Array.isArray(a))return;[st.m,st.b,st.t,st.o,st.f]=a.map(v=>+v||0)},
    event(k,a){if(k==='rkp'){st.m|=1<<cl(+a[0]||0,0,7);if(a[1])st.b++;sfx('attach',.5)}else if(k==='rkgo'){st.t=+a[0]||0;st.o=cl(+a[1]||0,0,3)}else if(k==='rkfix'){st.f=1;if(a[0])st.o=0}},
    drop(){if(me.rc<0)return;me.rc=-1;sfx('click');toast('You put it down. It wandered back to its junk pile. Don’t ask.',2.5)},
    floor(x,z,y){if(!P.zone||P.zone!==me.zone)return null;const a=ax();return Math.hypot(x-a.x,z-a.z)<1.75&&y>P.y+F-.9?P.y+F:null},
    // keeps you inside the walls while you're in the cabin, and outside them when you're not
    wall(p,y){if(!P.zone||P.zone!==me.zone||y<P.y+F-.6||y>P.y+F+2.5)return;const a=ax(),dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz);if(d>2.25)return;const lane=open()&&dz>0&&Math.abs(dx)<.42;if(lane)return;if(ab||d<1.5){const m=1.36;if(d>m){p.x=a.x+dx/d*m;p.z=a.z+dz/d*m}}else if(d>.01){p.x=a.x+dx/d*2.25;p.z=a.z+dz/d*2.25}},
    options(a){if(me.zone==='city'&&me.x>150&&me.z<-55){if(me.rc>=0){const i=me.rc;if(Math.hypot(me.x-PAD.x,me.z-PAD.z)<5&&me.y<4)a(PAD.x,PAD.z,'Weld on the '+RP[i],()=>weld(i),5);return}
        if(!st.t&&me.carry<0)HOME.forEach(([x,z],i)=>{if(!(st.m>>i&1)&&!taken(i))a(x,z,'Pick up the '+RP[i],()=>{me.rc=i;me.hold=0;sfx('loot');if(!me.rtip){me.rtip=1;toast('Carry it to the rocket and weld it on. Q puts it down.',4)}},2.8)});
        a(tim.position.x,tim.position.z,'Ask Mission Control Tim',()=>toast(pick(['“Space is up there. You’re down here. The rocket is how we fix that.”','“Every crooked weld makes it worse. A little worse. Medium worse.”','“If the red light comes on, hit the red button. It works half the time.”','“My degree? It’s in communications.”']),5),2.4)}
      if(ab){const c=ax();if(P.ph==='pad')a(c.x+.3,c.z-1.2,n()<8?`Pull the lever (${n()} of 8 parts)`:`LAUNCH (${Math.round(odds()*100)}% chance it goes wrong)`,launch,2.6);if(trouble())a(c.x-1.5,c.z,'HIT THE BIG RED BUTTON',()=>{st.f=1;const ok=hash(st.t*7.7)<.5||st.o===0;if(ok)st.o=0;G.send('rkfix',ok?1:0);sfx('horn');toast(ok?'It stopped beeping. You fixed it by hitting it.':'That was the horn.',3)},2.8)}},
    hint(){if(P.ph==='count')return'Hold on to something.';if(ab&&P.zone&&P.ph!=='pad'&&P.ph!=='dock')return trouble()?'RED LIGHT. HIT THE RED BUTTON.':'You’re in a rocket.';if(me.zone==='city'&&me.x>150&&me.z<-55)return n()===8?'Walk up the ramp and pull the lever.':`Build the rocket: ${n()} of 8 parts on`;return''},
    // step: moves the rocket first, then whoever is standing in it
    step(dt,s,T){if(st.t&&over(s)){reset()}const was=ab,Q=P;P=plan(s);
      // the clouds: same rocket, new sky
      if(was&&Q.zone==='city'&&P.zone==='space'&&me.zone==='city'){const r=me.y-Q.y;G.toSpace('rk');me.x+=DOCK.x-PAD.x;me.z+=DOCK.z-PAD.z;me.y=P.y+r;y0=P.y}
      else if(was&&P.zone===me.zone)me.y+=P.y-y0;if(P.zone)y0=P.y;
      if(P.ph==='gone'&&boomed!==st.t){boomed=st.t;const w=P.why,a=w===3?DOCK:PAD,z=w===3?'space':'city',yy=w===1?1:w===2?.5*ACC*51.84:w===3?-52:0;if(w&&me.zone===z&&Math.abs(s-st.t-CD-P.at)<1.5){bits.boom(a.x,yy+F,a.z,w===1?6:9,w===1?.1:-999);sfx('boom');G.shake(was?1.2:.6);for(let i=0;i<30;i++)bits.puff(a.x,yy+4,a.z,pick(['#ff7a2a','#ffd23e','#5d5778','#ffffff']),{vx:rnd(-9,9),vy:rnd(-3,9),vz:rnd(-9,9),r:rnd(.3,.9),life:rnd(1,2.4),grow:2})}
        if(was){ab=false;if(w===1){me.vy=8;me.kx=rnd(-1,1)*4;me.kz=13;G.hurt(22);banner('LAUNCH FAILED','It went up. Then it thought about it.')}else if(w===2){me.chute=1;me.vy=6;me.kx=rnd(-6,6);me.kz=8;G.hurt(12);banner('IT FELL APART','Good news: Tim packed you a parachute.')}else if(w===3){G.eject(rnd(-2,2),3,7);G.hurt(10);banner('THE ENGINE QUIT','So did the door. The station is right there. Float to it.')}else{G.eject(0,0,0)}}}
      ab=P.zone===me.zone&&inside();if(ab&&P.ph==='leave'&&me.zone==='space'){G.putDock();ab=false;toast('The rocket is flying itself home. You got out just in time.',4)}
      // looks
      Rk.visible=!!P.zone&&P.zone===me.zone;body.down=P.ph!=='pad'&&P.ph!=='count';if(Rk.visible){const a=ax();Rk.position.set(a.x,P.y,a.z);const on=P.ph==='up'||P.ph==='space',cnt=P.ph==='count';fire.visible=on;if(on){fire.scale.set(1+R()*.12,.85+R()*.35,1+R()*.12);if(R()<.9)for(let i=0;i<2;i++)bits.puff(a.x+rnd(-.8,.8),Math.max(P.y-3,P.zone==='city'?.3:-999),a.z+rnd(-.8,.8),pick(['#ffffff','#e6dff2','#ffd9a0']),{vx:rnd(-3,3)*(P.y<14?3:1),vy:P.y<14&&P.zone==='city'?.6:-8,vz:rnd(-3,3)*(P.y<14?3:1),r:rnd(.6,1.3),life:rnd(1,2),grow:2.4,ink:0})}if(cnt&&R()<.5)bits.puff(a.x+rnd(-1,1),.4,a.z+rnd(-1,1),'#ffffff',{vx:rnd(-4,4),vz:rnd(-4,4),vy:.8,r:.5,life:1.3,grow:2.5});
        for(let i=0;i<8;i++)fit[i].visible=!!(st.t||st.m>>i&1);door.visible=!open();lever.rotation.x=st.t?1.1:-.5;const tr=trouble();lamp.material.color.set(tr&&Math.sin(T*16)>0?'#ff3040':'#5a1420');if(ab&&on){const k=P.ph==='up'?1:.35;G.shake((tr?.5:.16)*k);api.roll=tr?Math.sin(T*7)*.09:Math.sin(T*2.2)*.012;if(R()<dt*7)sfx('jet',.9*k)}else api.roll*=.9;
        if(tr&&ab&&(!alarmed||T-alarmed>.9)){alarmed=T;sfx('alarm')}}else api.roll*=.9;
      if(P.ph==='count'&&P.left!==lastC&&me.zone==='city'&&Math.hypot(me.x-PAD.x,me.z-PAD.z)<70){lastC=P.left;G.big(String(P.left));sfx('blink')}if(P.ph==='up'&&lastC>0){lastC=0;if(me.zone==='city'&&Math.hypot(me.x-PAD.x,me.z-PAD.z)<90){G.big('LIFTOFF');sfx('blinker');sfx('charge')}}if(!st.t)lastC=0;
      if(P.ph==='dock'&&Q.ph==='space'&&ab){G.dock();sfx('attach');banner('SAM E BOOZIE STATION','You made it. The hatch is behind you, or in front of you. Look around.')}
      const c=me.zone==='city',nr=c&&me.x>90;land.visible=c&&me.x>40;board.visible=tim.visible=land.visible;loose.forEach((g,i)=>{g.visible=nr&&!st.t&&!(st.m>>i&1)&&!taken(i)&&me.rc!==i;if(g.visible){g.rotation.y=T*.7+i;g.position.y=.25+Math.sin(T*2+i)*.1}});if(nr){drawBoard();tim.anim(T,0,Math.hypot(me.x-tim.position.x,me.z-tim.position.z)<9)}
      if(me.rc>=0&&(me.dead||me.zone!=='city'||me.seat||me.ride>=0||st.m>>me.rc&1))me.rc=-1;hands.visible=me.rc>=0&&!G.staged();inHand.forEach((g,i)=>g.visible=i===me.rc);hands.position.y=-.8+Math.sin(T*8)*.015*me.move}};
  const taken=i=>G.players().some(p=>!p.me&&p.rp===i);
  async function weld(i){const ok=await G.games.timing({kind:'dial',at:{x:PAD.x-1.98,y:2.5,z:PAD.z,ry:-PI/2},text:`Weld the ${RP[i]}. Stop in the green or it goes on crooked.`,zone:.2,speed:1.05+n()*.05,rounds:2});if(ok===null||me.rc!==i||st.t||st.m>>i&1)return;me.rc=-1;st.m|=1<<i;if(!ok)st.b++;G.send('rkp',i,ok?0:1);sfx('attach');G.shake(.2);const k=n();if(k===8)banner('IT’S A ROCKET',`${Math.round(odds()*100)}% chance it goes wrong. Walk up the ramp.`);else toast(ok?`Solid. ${k} of 8 parts on.`:`Crooked. ${k} of 8 on. ${Math.round(odds()*100)}% chance it goes wrong now.`,3.5)}
  function launch(){if(st.t)return;if(n()<8){sfx('no');toast(`Nothing happens. ${8-n()} part${n()===7?' is':'s are'} still on the ground.`,3);return}st.t=W.s;st.o=R()<odds()?1+Math.floor(R()*3):0;st.f=0;G.send('rkgo',+st.t.toFixed(2),st.o);sfx('siren');toast('The door locks. You can walk around and look out the windows.',4)}
  api.launch=launch;api.st=st;return api}
