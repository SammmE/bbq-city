// Multiplayer over the page's room. Each player keeps one "presence" object current:
// their pose, their last few numbered events and, if they are the host, a snapshot of the world.
export const net={room:null,me:'me',peers:new Map(),host:true,seq:0,ev:[],lastSeq:{},ok:true,j:Date.now(),status:'solo',onEvent:()=>{},onWorld:()=>{},onLeave:()=>{},onAround:()=>{},why:''};
let lobby=null;
// who else has this page open, and which city they're in: {main:2}, '' is the start screen
export const around=()=>{const o={};try{for(const p of lobby?.peers?.()||[])if(p.kind==='viewer'&&!p.sameTab){const c=typeof p.presence?.c==='string'?p.presence.c.slice(0,24):'';o[c]=(o[c]||0)+1}}catch{}return o};
// Everyone shares the page's one room and says which city they're in. Named rooms can be refused to guests, so the game doesn't need them.
const inLobby=c=>{let off=null,mine=new Set();return{peers:()=>lobby.peers().filter(p=>p.sameTab||p.presence?.c===c),onPeers(f,end){off=lobby.onPeers(()=>f(),end)},presence(o){for(const k in o)mine.add(k);return lobby.presence({...o,c})},async leave(){off?.();const o={c:null};for(const k of mine)o[k]=null;await lobby.presence(o)}}};
export async function initRoom(){try{const c=window.claude;if(!c||!c.use){net.why='none';return false}lobby=await Promise.race([c.use('room'),new Promise(r=>setTimeout(()=>r(null),90000))]);if(lobby?.onPeers){net.lob=1;lobby.onPeers(()=>net.onAround(),e=>{net.why=e?.code||'gone';lobby=null;net.onAround()});await new Promise(r=>setTimeout(r,0))}if(!lobby)net.why=net.why||'none';return !!lobby}catch(e){net.why=e?.code||'none';return false}}
export async function join(code){
  if(!lobby)return false;const c=code.toLowerCase().replace(/[^a-z0-9]/g,'')||'main';net.code=c;
  try{net.room=lobby.peers?inLobby(c):await lobby.join('city-'+c)}catch(e){console.warn('join',e);net.why=e?.code||'gone';return false}
  net.ok=false;net.host=false;net.status='joining';const t0=Date.now();
  const read=()=>{if(!net.room)return;const seen=new Set();for(const p of net.room.peers()){if(p.kind!=='viewer')continue;if(p.sameTab){net.me=p.peer;continue}seen.add(p.peer);const d=p.presence;if(!d||!d.p)continue;
      const old=net.peers.get(p.peer);if(old&&old.d===d)continue;net.peers.set(p.peer,{d,at:Date.now()});
      if(Array.isArray(d.ev)){const first=net.lastSeq[p.peer]===undefined;let last=net.lastSeq[p.peer]||0;for(const e of d.ev){if(!Array.isArray(e))continue;const s=+e[0];if(s>last){last=s;if(!first)try{net.onEvent(p.peer,e[1],e.slice(2))}catch(x){console.warn(x)}}}net.lastSeq[p.peer]=last}
      if(d.w&&d.ok)net.worldFrom=p.peer}
    for(const k of net.peers.keys())if(!seen.has(k)){net.peers.delete(k);net.onLeave(k)}
    elect();const h=net.hostPeer&&net.peers.get(net.hostPeer);if(!net.host&&h&&h.d.w&&h.d!==net.lastW){net.lastW=h.d;const ack=(h.d.ack||{})[net.me]||0;if(!net.ok||ack>=net.seq){net.onWorld(h.d.w,!net.ok);if(!net.ok){net.ok=true;net.j=Math.max(+h.d.mj||0,...[...net.peers.values()].map(q=>+q.d.j||0))+1}}}};
  const elect=()=>{let best=null,bj=Infinity;const me=net.me;if(net.ok&&!document.hidden){best=me;bj=net.j}for(const[k,q]of net.peers)if(q.d.ok&&!q.d.hid){const j=+q.d.j||0;if(j<bj||(j===bj&&k<best)){best=k;bj=j}}
    if(!best&&!net.ok&&Date.now()-t0>3500){net.ok=true;net.j=Date.now();best=me}net.hostPeer=best;net.host=best===me||(!best&&net.ok);net.status=net.host?'host':'guest'};
  net.room.onPeers(read,e=>{net.why=e?.code||'gone';net.room=null;net.peers.clear();net.host=net.ok=true;net.status='solo'});net.tick=()=>{elect()};return true}
export const MAXP=10;
// true when ten people got here before you
export const full=()=>{if(!net.room||!net.ok)return false;let b=0;for(const[k,q]of net.peers){const j=+q.d.j||0;if(q.d.ok&&(j<net.j||(j===net.j&&k<net.me)))b++}return b>=MAXP};
export async function quit(){const r=net.room;net.room=null;net.peers.clear();net.host=net.ok=true;net.status='solo';try{await r?.leave()}catch{}}
export const HZ=12;let acc=0;
export function send(kind,...a){net.seq++;if(net.room){net.ev.push([net.seq,kind,...a]);if(net.ev.length>14)net.ev.shift();acc=1}}
export function pump(dt,pose,world){if(!net.room)return;acc+=dt*HZ;if(acc<1)return;acc=0;net.tick();
  const o={p:pose,ev:net.ev,j:net.j,ok:net.ok?1:0,hid:document.hidden?1:0,w:null,ack:null};o.mj=null;if(net.host&&net.ok){o.mj=Math.max(net.j,...[...net.peers.values()].map(q=>+q.d.j||0));o.w=world();o.ack={};for(const k of net.peers.keys())o.ack[k]=net.lastSeq[k]||0}
  // never let a busy night outgrow what the room will carry (4 KiB)
  for(let k=0;k<6&&JSON.stringify(o).length>3900;k++){if(o.w&&o.w.z.length>6)o.w.z=o.w.z.slice(0,o.w.z.length-5);else o.ev=o.ev.slice(-5)}
  net.room.presence(o).catch(e=>{if(e&&e.code==='invalid_argument'){net.ev=net.ev.slice(-4)}})}
document.addEventListener('visibilitychange',()=>{if(net.room)net.room.presence({hid:document.hidden?1:0}).catch(()=>{})});
