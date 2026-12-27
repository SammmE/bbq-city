// Surface detail for the baked world: brick, siding, plaster, wood, asphalt, pavement, grass, wallpaper, tile. All computed, no image files.
import {THREE,C,WINLIT,WINDARK} from './kit.js';
// colors that always mean one material
const by={};const tag=(t,...l)=>l.forEach(c=>by[new THREE.Color(c).getHexString()]=t);
tag(3,C.road,'#8a86a0');tag(4,C.walk,'#c79a78','#b98f6f','#c7a27e','#8d7f9c','#e8dcc0');tag(2,C.wood,'#96663f','#d49358','#5b2f1e','#7a4a2a','#b98457','#7a5a3a','#6b3f2a');tag(5,'#7cc257','#8fc75a','#9bbf62','#6f8f58','#7a9a58');
export const texOf=c=>by[c.getHexString()]||0;
export const U={wet:{value:0},time:{value:0}};
const NOISE=`
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.3+7.)*.3+vn(p*5.1+3.)*.15;}`;
export function detail(m){m.onBeforeCompile=s=>{s.uniforms.uT=U.time;
  s.vertexShader='attribute float tx;varying float vTx;varying vec3 vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTx=tx;vP=position;vNo=normal;');
  s.fragmentShader='varying float vTx;varying vec3 vP,vNo;uniform float uT;'+NOISE+'\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 an=abs(vNo);vec2 q=an.y>max(an.x,an.z)?vP.xz:an.x>an.z?vP.zy:vP.xy;bool up=an.y>max(an.x,an.z);float fw=max(fwidth(q.x),fwidth(q.y));vec3 c=diffuseColor.rgb;int t=int(vTx+.5);
  float near=1.-smoothstep(.015,.09,fw),mid=1.-smoothstep(.06,.4,fw);
  if(t==1&&!up){float r=floor(q.y/.27);vec2 b=vec2(q.x/.62+mod(r,2.)*.5,q.y/.27),f=fract(b),i=floor(b);vec2 e=vec2(.035,.075)+fw*vec2(1.,2.);float mo=1.-smoothstep(0.,e.x,min(f.x,1.-f.x))*smoothstep(0.,e.y,min(f.y,1.-f.y));float v=h1(i+3.);c*=mix(1.,.86+.24*v,mid);c*=1.+.05*(vn(q*22.)-.5)*near;c=mix(c,c*.62+vec3(.05,.035,.05),mo*.8*mid);c*=1.+.1*smoothstep(.55,.95,f.y)*mid*(1.-mo);}
  else if(t==6&&!up){float f=fract(q.y/.34),r=floor(q.y/.34);c*=mix(1.,(.93+.1*h1(vec2(r,2.)))*(1.-.34*smoothstep(.84,1.,f))*(1.+.07*(1.-f)),mid);c*=1.+.06*(vn(vec2(q.x*1.2,q.y*26.))-.5)*near;}
  else if((t==7)&&!up){c*=.93+.14*fb(q*.8);c*=1.-.16*smoothstep(.55,.9,vn(vec2(q.x*2.4,q.y*.22)))*mid;c*=1.+.05*(vn(q*30.)-.5)*near;}
  else if(t==2){float l=an.y>.5||an.z>.5?1.:0.;vec2 g=l>.5?q.yx:q;float w=fb(vec2(g.x*13.,g.y*1.1));c*=.84+.32*w;c*=1.-.18*smoothstep(.62,.7,vn(vec2(g.x*30.,g.y*1.6)))*near;}
  else if(t==3){float p=fb(q*.23);c*=.86+.26*p;c*=1.+.34*(h1(floor(q*26.))-.5)*near;c*=1.+.12*(vn(q*7.)-.5)*mid;float k=abs(fb(q*.55+9.)-.5);c*=1.-.32*(1.-smoothstep(.0,.012+fw*.2,k))*mid*smoothstep(.45,.62,vn(q*.11));}
  else if(t==4){c*=.92+.16*fb(q*.5);c*=1.+.14*(h1(floor(q*34.))-.5)*near;c*=1.-.1*smoothstep(.6,.75,vn(q*1.3+4.))*mid;}
  else if(t==5&&up){float g=fb(q*.42);c=mix(c*vec3(.74,.86,.66),c*vec3(1.12,1.1,.86),g);c*=1.+.32*(vn(q*vec2(15.,15.))-.5)*mid;c*=1.+.3*(vn(q*vec2(44.,40.))-.5)*near;}
  else if(t==8&&!up){float s1=step(.5,fract(q.x/.5));c*=mix(1.,.955+.075*s1,mid);vec2 g=fract(vec2(q.x/.5+.25,q.y/.5+floor(q.x/.5+.25)*.5))-.5;float d=abs(g.x)+abs(g.y);c*=1.-.13*(1.-smoothstep(.1,.13+fw,d))*mid;c*=1.-.25*(1.-smoothstep(.0,.9,q.y))*.6;}
  else if(t==9){c*=.95+.09*h1(floor(q));c*=1.+.05*fb(q*3.);}
  else c*=.965+.07*fb(q*2.1);
  if((t==1||t==6||t==7)&&!up)c*=mix(.72,1.,smoothstep(0.,2.6,vP.y));
  diffuseColor.rgb=c;}`)
  .replace('#include <opaque_fragment>',`{float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.2);outgoingLight+=diffuseColor.rgb*fr*.42*(hemisphereLights[0].skyColor)*saturate(normal.y*.5+.62);}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'detail2';return m}
// window glass: a diagonal glare that slides as you move
for(const m of[WINLIT,WINDARK]){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vW;\n'+s.fragmentShader.replace('#include <opaque_fragment>','{vec3 e=normalize(vW-cameraPosition);float a=(vW.x+vW.z)*.55+vW.y*.8+(e.x+e.z)*2.2;float b=smoothstep(.42,.46,fract(a*.5))*(1.-smoothstep(.62,.66,fract(a*.5)))+.6*smoothstep(.72,.74,fract(a*.5))*(1.-smoothstep(.79,.81,fract(a*.5)));outgoingLight=mix(outgoingLight*mix(.8,1.12,saturate(e.y*2.+.7)),vec3(1.),b*.3);}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'glass1'}
// grass clumps that sway
export function grass(scene,areas){const pos=[],col=[],a=new THREE.Color('#67b34a'),b=new THREE.Color('#b8e06a');for(let i=0;i<5;i++){const r=i*1.257,x=Math.cos(r)*.09,z=Math.sin(r)*.09,h=.26+.12*(i%3),w=.035,dx=Math.sin(r)*w,dz=-Math.cos(r)*w,l=.09;pos.push(x-dx,0,z-dz,x+dx,0,z+dz,x+Math.cos(r)*l,h,z+Math.sin(r)*l);for(const c of[a,a,b])col.push(c.r,c.g,c.b)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));
  const M=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});M.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 w=instanceMatrix[3].xyz;float k=position.y*position.y*3.2;transformed.x+=sin(uT*1.7+w.x*.35+w.z*.2)*k*.22;transformed.z+=cos(uT*1.3+w.z*.4)*k*.16;}')};
  const D=new THREE.Object3D();let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;return areas.map(({n,x0,x1,z0,z1,skip,y=.16})=>{const m=new THREE.InstancedMesh(G,M,n);let i=0,t=0;while(i<n&&t++<n*6){const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0);if(skip?.(x,z))continue;D.position.set(x,y,z);D.rotation.y=r()*6.28;D.scale.setScalar(.7+r()*.9);D.updateMatrix();m.setMatrixAt(i++,D.matrix)}m.count=i;m.receiveShadow=true;m.computeBoundingSphere();m.rect=[x0,x1,z0,z1,skip];m.area=[(x0+x1)/2,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)/2];scene.add(m);return m})}
export function water(scene,x,y,z,r){const m=new THREE.Mesh(new THREE.CircleGeometry(r,48),new THREE.ShaderMaterial({uniforms:{t:U.time,sky:{value:new THREE.Color('#58c8e8')},deep:{value:new THREE.Color('#1f8fb8')}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 w;uniform float t;uniform vec3 sky,deep;'+NOISE+`
void main(){vec2 p=w.xz;float a=vn(p*1.1+vec2(t*.35,t*.2)),b=vn(p*1.7-vec2(t*.28,-t*.33));vec3 n=normalize(vec3((a-b)*.7,1.,(b-.5)*.6)),e=normalize(w-cameraPosition);float f=pow(1.-max(dot(-e,n),0.),2.6);vec3 c=mix(deep,sky*1.15,.25+.75*f);float k=abs(a+b-1.);c+=vec3(1.)*(1.-smoothstep(.0,.035,k))*.5;vec3 q=reflect(e,n);c+=vec3(1.,.93,.75)*pow(max(dot(q,normalize(vec3(.38,.8,.45))),0.),90.)*1.6;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m}
