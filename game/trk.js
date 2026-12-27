// The raceway's centre line. Everything about the track is worked out from this one curve.
const P=[[170,34],[208,34],[248,35],[286,45],[304,72],[296,98],[304,124],[298,148],[272,163],[235,165],[190,165],[155,161],[135,143],[131,118],[131,88],[133,66],[146,42.5]],PI=Math.PI;
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),raw=[],N=P.length;
for(let i=0;i<N;i++)for(let k=0;k<40;k++){const q=j=>P[(i+j+N-1)%N],t=k/40;raw.push([cr(q(0)[0],q(1)[0],q(2)[0],q(3)[0],t),cr(q(0)[1],q(1)[1],q(2)[1],q(3)[1],t)])}
const D=[0];for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];D.push(D[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
export const TL=D[D.length-1],HW=7;
const M=480,S=[];{let j=0;for(let i=0;i<M;i++){const s=i/M*TL;while(D[j+1]<s)j++;const k=(s-D[j])/(D[j+1]-D[j]),a=raw[j],b=raw[(j+1)%raw.length];S.push({x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k})}}
S.forEach((p,i)=>{const a=S[(i+M-1)%M],b=S[(i+1)%M];p.a=Math.atan2(b.x-a.x,b.z-a.z)});
S.forEach((p,i)=>{const a=S[(i+M-3)%M].a,b=S[(i+3)%M].a;p.k=Math.atan2(Math.sin(b-a),Math.cos(b-a))/(6*TL/M)}); // how bendy it is here
export function tr(s){const u=((s%TL)+TL)%TL/TL*M,i=Math.floor(u)%M,k=u-Math.floor(u),a=S[i],b=S[(i+1)%M];return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,a:a.a+Math.atan2(Math.sin(b.a-a.a),Math.cos(b.a-a.a))*k,k:a.k}}
// a spot o metres to the left of the centre line
export const at=(s,o)=>{const p=tr(s);return{x:p.x+Math.cos(p.a)*o,z:p.z-Math.sin(p.a)*o,a:p.a}};
export function near(x,z){let b=1e9,j=0;for(let i=0;i<M;i+=4){const d=(S[i].x-x)**2+(S[i].z-z)**2;if(d<b){b=d;j=i}}for(let i=j-4;i<=j+4;i++){const p=S[(i+M)%M],d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;j=i}}j=(j+M)%M;const p=S[j],f=(x-p.x)*Math.sin(p.a)+(z-p.z)*Math.cos(p.a),o=(x-p.x)*Math.cos(p.a)-(z-p.z)*Math.sin(p.a);return{s:((j/M*TL+f)%TL+TL)%TL,o,d:Math.sqrt(b),a:p.a}}
const sAt=(x,z)=>near(x,z).s;
export const START=sAt(166,34);
// everything bolted to the track, by distance
export const LOOP={x:131,z:98,R:7,s:sAt(131,98)};
export const PADS=[[sAt(212,34),0],[sAt(212,34),4],[sAt(212,34),-4],[sAt(258,164),0],[sAt(258,164),4],[sAt(131,122),0],[sAt(302,132),-3],[sAt(134,150),3]];
export const BOXES=[sAt(236,34),sAt(296,86),sAt(284,158),sAt(140,150)].flatMap((s,i)=>[-4.4,0,4.4].map((o,j)=>({i:i*3+j,...at(s,o)})));
export const HAMMERS=[[sAt(299,78),0],[sAt(300,108),2.1],[sAt(305,124),4.2]];
export const GEESE=sAt(131,72);
export const ON=(x,z)=>x>121&&z>-61&&x<339&&z<187;
export const SAMP=S;
