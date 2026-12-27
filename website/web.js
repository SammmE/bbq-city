// Stand-in for the room the game normally gets: players talk to each other straight from browser to browser.
// Whoever arrives first also holds "the door" for a city code, which only tells people who else is inside.
import {Peer} from 'peerjs';
const PFX='bbqcity-1-',now=()=>Date.now(),wait=ms=>new Promise(r=>setTimeout(r,ms));
let optionsPromise=null;
function peerOptions(){return optionsPromise??=loadPeerOptions()}
async function loadPeerOptions(){
  const response=await fetch('/api/ice',{cache:'no-store'});
  if(!response.ok)throw new Error('Multiplayer connection settings are unavailable');
  const {iceServers}=await response.json();
  if(!Array.isArray(iceServers)||!iceServers.length)throw new Error('No multiplayer connection servers are configured');
  const relayOnly=new URLSearchParams(location.search).has('relayOnly');
  return {host:location.hostname,port:Number(location.port)||(location.protocol==='https:'?443:80),path:'/peerjs',secure:location.protocol==='https:',...window.__peerOpt,config:{...window.__peerOpt?.config,iceServers,...(relayOnly?{iceTransportPolicy:'relay'}:{})}};
}
async function room(name){return connectRoom(name,await peerOptions())}
function connectRoom(name,OPT){return new Promise((yes,no)=>{
  const code=PFX+name.replace(/[^a-z0-9-]/gi,''),links=new Map(),seen=new Map(),L=[],shut=[];let me=null,door=null,knock=null,mine={},roster=[],want=[],over=false,ready=false,rosterAt=0,flag=0;
  const isOpen=id=>links.get(id)?.open,mk=o=>o?new Peer(o,{debug:0,...OPT}):new Peer({debug:0,...OPT});const fail=e=>{if(ready||over)return;over=true;clearInterval(beat);clearTimeout(dead);try{door?.d.destroy();me.destroy()}catch{}no(e)};
  const list=()=>[{peer:me.id,sameTab:true,kind:'viewer',presence:mine},...[...seen].filter(([,s])=>s.p).map(([id,s])=>({peer:id,kind:'viewer',presence:s.p}))];
  const fire=()=>{if(flag||!ready)return;flag=1;setTimeout(()=>{flag=0;if(!over)for(const f of L)f({peers:list()})},0)};
  const got=(id,p)=>{if(id===me.id||!p||typeof p!=='object')return;const s=seen.get(id)||{};s.p=p;s.at=now();seen.set(id,s);fire()},gone=id=>{links.delete(id);if(seen.delete(id))fire()};
  const give=(c,m)=>{try{if(c?.open&&(c.dataChannel?.bufferedAmount||0)<120000)c.send(m)}catch{}};
  // one straight line to every other player
  function link(c){const id=c.peer;const up=()=>{links.set(id,c);give(c,{p:mine})};if(c.open)up();else c.on('open',up);c.on('data',m=>{if(!m)return;if(m.bye)gone(id);else if(m.p)got(id,m.p)});const dn=()=>{if(links.get(id)===c)links.delete(id)};c.on('close',dn);c.on('error',dn)}
  const tried=new Map();let rung=0,tick=0;
  function meet(){if(!me||me.disconnected||me.destroyed)return;for(const id of roster){if(id===me.id||isOpen(id))continue;if(me.id<id&&!window.__noLink&&now()-(tried.get(id)||0)>9000){tried.set(id,now());const c=me.connect(id,{serialization:'json',reliable:true});if(c)link(c)}}}
  function heard(m){rung=now();if(m.r){roster=m.r;want=m.w||[];rosterAt=now();meet()}if(m.f)got(m.f,m.p)}
  // ---- the door
  function open(){return new Promise(res=>{const d=mk(code),mem=new Map(),need=new Map();let done=false;
      const tell=()=>{const r=[me.id,...mem.keys()],w=[...new Set([...need.values()].flat())];heard({r,w});for(const c of mem.values())give(c,{r,w})};
      const pass=(from,p)=>{for(const[id,l]of need)if(l.includes(from)){if(id===me.id)got(from,p);else give(mem.get(id),{f:from,p})}};
      d.on('open',()=>{done=true;door={d,mem,tell,pass,need:(id,l)=>{if(l.length)need.set(id,l);else need.delete(id)}};tell();res(true)});
      d.on('connection',c=>{const id=c.peer;c.on('open',()=>{mem.set(id,c);tell()});c.on('data',m=>{if(!m)return;if(Array.isArray(m.n)){door?.need(id,m.n);tell()}if(m.p)pass(id,m.p);if(m.bye){mem.delete(id);need.delete(id);gone(id);tell()}});const x=()=>{if(mem.get(id)===c){mem.delete(id);need.delete(id);tell()}};c.on('close',x);c.on('error',x)});
      d.on('disconnected',()=>{if(!over&&!d.destroyed&&done)setTimeout(()=>{try{if(!over&&d.disconnected&&!d.destroyed)d.reconnect()}catch{}},1500)});
      d.on('error',()=>{if(!done){d.destroy();res(false)}})})}
  let miss=null;
  const ring=()=>new Promise(res=>{const c=me.disconnected||me.destroyed?null:me.connect(code,{serialization:'json',reliable:true});if(!c){res('off');return}let done=false;const end=v=>{if(!done){done=true;miss=null;res(v)}};miss=()=>end('empty');setTimeout(()=>end(c.open?'in':'slow'),7000);
      c.on('open',()=>{knock=c;rung=now();end('in')});c.on('data',heard);const x=()=>{if(knock===c)knock=null;end('slow')};c.on('close',x);c.on('error',x)});
  let busy=false;async function enter(){if(busy||over||door||knock?.open)return;busy=true;try{for(let i=0;i<4&&!over;i++){if(await open())break;const r=await ring();if(r==='in'||r==='off')break;await wait(300+Math.random()*900)}}finally{busy=false}}
  // ---- upkeep
  let lackT=new Map(),lastN='';
  const beat=setInterval(()=>{if(over)return;for(const[id,s]of seen)if(now()-s.at>10000){links.get(id)?.close();gone(id)}
    if(door&&++tick%3===0)door.tell();if(knock&&now()-rung>10000){const k=knock;knock=null;k.close()}if(!door&&!knock?.open)enter();meet();const lack=[];for(const id of roster){if(id===me.id||isOpen(id)){lackT.delete(id);continue}if(!lackT.has(id))lackT.set(id,now());if(now()-lackT.get(id)>6000)lack.push(id)}
    const k=lack.join();if(k!==lastN){lastN=k;if(door){door.need(me.id,lack);door.tell()}else give(knock,{n:lack})}post()},1000);
  const post=()=>{for(const c of links.values())give(c,{p:mine});if(want.includes(me.id)){if(door)door.pass(me.id,mine);else give(knock,{p:mine})}};
  const bye=()=>{for(const c of links.values())give(c,{bye:1});give(knock,{bye:1})};addEventListener('pagehide',bye);
  const api={name,peers:list,onPeers(f,end){L.push(f);if(end)shut.push(end);setTimeout(()=>f({peers:list()}),0);return()=>{}},
    async presence(p){for(const k in p)if(p[k]===null)delete mine[k];else mine[k]=p[k];mine={...mine};post()},
    async leave(){over=true;clearInterval(beat);bye();await wait(150);door?.d.destroy();me.destroy()},
    get debug(){return{id:me.id,door:!!door,links:[...links.keys()].filter(isOpen),roster,want}}};
  me=mk();const dead=setTimeout(()=>fail(new Error('no signal')),12000);
  me.on('connection',c=>{if(c.serialization!=='json'||window.__noLink){c.close();return}link(c)});
  me.on('error',e=>{if(e.type==='peer-unavailable'){if(String(e.message).includes(code))miss?.()}else if(!me.open&&!ready)fail(e)});
  me.on('disconnected',()=>{if(!over&&!me.destroyed)setTimeout(()=>{try{if(!over&&me.disconnected)me.reconnect()}catch{}},1500)});
  me.on('open',async()=>{if(ready)return;clearTimeout(dead);window.__room=api;await enter();const t=now();while(now()-t<6000&&!(door&&!door.mem.size)&&!(rosterAt&&roster.every(id=>id===me.id||isOpen(id)&&seen.has(id))))await wait(80);ready=true;yes(api);fire()})})}
window.claude={use:async n=>n==='room'&&window.RTCPeerConnection?(await peerOptions(),{join:room}):null};
