// The Earth Voyagers game server. All the rules are in shared.js, which the game runs too. This file only carries messages:
// it opens the WebSocket, keeps the clock running 30 times a second and closes connections that are broken or misbehaving.
import http from 'node:http';
import {WebSocketServer} from 'ws';
import {performance} from 'node:perf_hooks';
import NETS from './shared.js';

const PORT=process.env.PORT||8787;
// only these websites may connect (separate them with commas). localhost is for testing
const ORIGINS=(process.env.ORIGINS||'https://mocacad.github.io').split(',').map(s=>s.trim()).filter(Boolean);
const okOrigin=o=>ORIGINS.includes('*')||ORIGINS.includes(o)||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o||'');
const MAXPLAYERS=+(process.env.MAX_PLAYERS||120),PERADDRESS=+(process.env.PER_ADDRESS||20);
const now=()=>performance.timeOrigin+performance.now();
const lobby=new NETS.Lobby({log:o=>console.log(JSON.stringify({at:new Date().toISOString(),...o}))});

const web=http.createServer((q,s)=>{s.setHeader('Access-Control-Allow-Origin','*');s.setHeader('Content-Type','application/json');s.end(JSON.stringify({ok:true,game:'Earth Voyagers',v:NETS.V,...lobby.stats()}));});
const wss=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
const perAddr=new Map();
web.on('upgrade',(q,sock,head)=>{const ip=String(q.headers['x-forwarded-for']||'').split(',')[0].trim()||q.socket.remoteAddress;
  const no=(c,t)=>{sock.write(`HTTP/1.1 ${c} ${t}\r\nConnection: close\r\n\r\n`);sock.destroy();};
  if(!okOrigin(q.headers.origin))return no(403,'Forbidden');if(wss.clients.size>=MAXPLAYERS||(perAddr.get(ip)||0)>=PERADDRESS)return no(503,'Full');
  wss.handleUpgrade(q,sock,head,ws=>{perAddr.set(ip,(perAddr.get(ip)||0)+1);ws.on('close',()=>{const n=perAddr.get(ip)-1;n>0?perAddr.set(ip,n):perAddr.delete(ip);});open(ws);});});

function open(ws){ws.alive=true;
  const c={room:null,p:null,close:why=>ws.close(1008,why),
    send:m=>{if(ws.readyState!==1)return;if(m.t==='s'&&ws.bufferedAmount>65536)return;ws.send(JSON.stringify(m));}};   // a slow phone misses a snapshot instead of falling further and further behind
  ws.on('pong',()=>{ws.alive=true;});ws.on('error',()=>{});
  ws.on('message',(d,bin)=>{if(bin)return;let m;try{m=JSON.parse(d.toString());}catch(e){return;}try{lobby.on(c,m,now());}catch(e){console.error('message',e);}});
  ws.on('close',()=>lobby.leave(c,now()));}   // the place is kept for 20 seconds, so a short loss of signal is no problem

// the clock: catches up after a hiccup, but never runs away
let next=now();const STEP=1000*NETS.DT;
setInterval(()=>{const t=now();if(t-next>500)next=t-STEP;while(next<=t){try{lobby.tick(next);}catch(e){console.error('tick',e);}next+=STEP;}},8);
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue;}ws.alive=false;ws.ping();}},15000);
web.listen(PORT,()=>console.log('Earth Voyagers server on port '+PORT));
const stop=()=>{for(const ws of wss.clients)ws.close(1012,'restart');web.close();setTimeout(()=>process.exit(0),400);};process.on('SIGTERM',stop);process.on('SIGINT',stop);
