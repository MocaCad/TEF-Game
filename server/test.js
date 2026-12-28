// Tests for the multiplayer rules and the real server. Run with: npm test
import {spawn} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import WebSocket from 'ws';
import N from './shared.js';
let bad=0;const ok=(c,t,x='')=>{console.log((c?'  ok   ':'  FAIL ')+t+(x!==''?'  ('+x+')':''));if(!c)bad++;},wait=ms=>new Promise(r=>setTimeout(r,ms));

console.log('Chat');
const no=(t,why)=>{const r=N.cleanChat(t);ok(!r.ok&&r.why===why,'blocked: '+why,t.slice(0,46));},yes=t=>{const r=N.cleanChat(t);ok(r.ok,'allowed',t.slice(0,60));};
yes('Hello everyone!');yes('The pen is mine, ok. me too');yes('one two three go');yes('آؤ پینگوئن کی مدد کریں');yes('Meet me at the big ice block in 5 minutes');yes('We need 4 fish and 2 squid');
no('one two three four five six seven eight nine ten eleven twelve thirteen','long');no('a'.repeat(81),'long');no('call 0300 1234567','private');no('go to example.com now','private');no('add me on insta','private');no('mail me at a@b','private');no('zero three zero zero one two','private');no('what is your address','private');no('  \u200b ','empty');
{const r=N.cleanChat('f u c k');ok(!r.ok&&r.why==='words','blocked: words (spelled out)');const q=N.cleanChat('sh1t');ok(!q.ok&&q.why==='words','blocked: words (with numbers)');}

console.log('Rules');
{const m=N.MAPS.test,s=N.newState(0,14,0);for(let i=0;i<90;i++)N.step(s,{mx:0,mz:-100},m);ok(Math.abs(14-s.z-3*5.2)<1,'three seconds of walking',(14-s.z).toFixed(1)+' m');
 const w=N.newState(-10,3,0);for(let i=0;i<90;i++)N.step(w,{mx:0,mz:-100},m);ok(w.z>.9,'a wall stops you',w.z.toFixed(2));
 const st=N.newState(-3,0,0);let top=0;for(let i=0;i<40;i++){N.step(st,{mx:0,mz:-100},m);top=Math.max(top,st.y);}ok(top>=1.4,'steps can be climbed',top);
 const a=N.newState(9,-8,0),b=N.newState(0,14,0);a.vx=b.vx=5;for(let i=0;i<20;i++){N.step(a,{mx:0,mz:0},m);N.step(b,{mx:0,mz:0},m);}ok(a.x-9>5*(b.x),'ice is slippery',(a.x-9).toFixed(2)+' m against '+b.x.toFixed(2)+' m');}

// a player with a bad connection: every message is late, and by a different amount each time
const PORT=8799,now=()=>performance.now();
async function player(name,delay,jit,o={}){const ws=new WebSocket('ws://localhost:'+PORT,{headers:{origin:'http://localhost'}});await new Promise((r,j)=>{ws.on('open',r);ws.on('error',j);});
  let tu=0,td=0;const late=(f,k)=>{const t=Math.max(now()+delay+Math.random()*jit,k?tu:td);if(k)tu=t;else td=t;setTimeout(f,t-now());};
  const log=[],ev=[],c=new N.Client({now,send:m=>late(()=>ws.readyState===1&&ws.send(JSON.stringify(m)),1),on:(t,m)=>{log.push([t,m]);if(t==='ev')ev.push([...m,now()]);}});
  ws.on('message',d=>{const m=JSON.parse(d);late(()=>c.msg(m));});
  const P={ws,c,log,ev,i:{mx:0,mz:0,yaw:0,b:0,up:0},frame:null,go(m){c.send({v:N.V,name,look:{body:'girl',hat:'<img src=x>'},map:'test',...m});},got:t=>log.filter(l=>l[0]===t).map(l=>l[1]),stop(){clearInterval(P.h);ws.close();}};
  let acc=0,last=now();P.h=setInterval(()=>{const t=now(),dt=Math.min(.1,(t-last)/1000);last=t;c.frame(dt);acc+=dt;while(acc>=N.DT){acc-=N.DT;c.step({...P.i});if(P.i.b)P.i.b=0;}P.frame&&P.frame();},8);
  if(o.quiet!==true)P.go({t:o.t||'quick',c:o.c});for(let k=0;k<150&&!c.id;k++)await wait(20);return P;}

const srv=spawn(process.execPath,['server.js'],{env:{...process.env,PORT},stdio:['ignore','pipe','inherit']});await new Promise(r=>srv.stdout.once('data',r));
try{
  console.log('Joining');
  const a=await player([0,0],10,4),b=await player([1,1],100,30);ok(a.c.id&&b.c.id&&a.c.room===b.c.room,'quick match puts both in one room',a.c.room);await wait(2500);
  ok(a.c.O.size===1&&b.c.O.size===1,'they see each other');ok(a.c.O.get(b.c.id).look.hat===undefined,'odd values in a look are thrown away');
  const far=new WebSocket('ws://localhost:'+PORT,{headers:{origin:'https://evil.example'}});ok(await new Promise(r=>{far.on('error',()=>r(true));far.on('open',()=>r(false));}),'another website cannot connect');

  console.log('Clock');
  const srvNow=()=>performance.timeOrigin+performance.now();ok(Math.abs(a.c.server-srvNow())<12,'good connection',(a.c.server-srvNow()).toFixed(1)+' ms off');ok(Math.abs(b.c.server-srvNow())<30,'200 ms connection',(b.c.server-srvNow()).toFixed(1)+' ms off');

  console.log('Prediction');
  b.c.stat.big=0;b.c.stat.fix=0;const z0=b.c.st.z;b.i.mz=-100;await wait(40);ok(z0-b.c.st.z>0||b.c.seq>0,'you move at once, before the server has answered');b.i.mx=60;await wait(900);b.i.mx=-80;await wait(900);b.i.mz=60;await wait(700);b.i.mx=b.i.mz=0;await wait(900);
  ok(b.c.stat.big<.05,'the server agrees with every step',b.c.stat.fix+' corrections, biggest '+(b.c.stat.big*100).toFixed(1)+' cm');
  const seen=a.c.see(a.c.O.get(b.c.id));ok(Math.hypot(seen.x-b.c.st.x,seen.z-b.c.st.z)<.05,'the other player sees the same place');

  console.log('Smooth movement of others');
  {b.i.mx=100;let l=null,j=0,n=0,mv=0;await wait(500);a.frame=()=>{const s=a.c.see(a.c.O.get(b.c.id));if(l){const d=Math.hypot(s.x-l.x,s.z-l.z),t=(now()-l.at)/1000;j=Math.max(j,d);mv+=d;n+=t;}l={...s,at:now()};};await wait(1500);a.frame=null;b.i.mx=0;ok(j<.16&&mv/n>4,'no jumps','biggest step '+(j*100).toFixed(1)+' cm at '+(mv/n).toFixed(1)+' m/s');await wait(700);}

  console.log('No cheating');
  {const x0=a.c.st.x,t0=now(),raw=[];for(let k=0;k<900;k++)raw.push([a.c.seq+k+1,100,0,0,0,0,0]);const s0=a.c.st.x;for(let k=0;k<900;k+=10){a.ws.send(JSON.stringify({t:'i',l:raw.slice(k,k+10)}));if(k%100===0)await wait(110);}await wait(500);const t=(now()-t0)/1000,p=b.c.see(b.c.O.get(a.c.id));const v=(p.x-s0)/t;ok(v<7,'sending 10 times too many steps does not make you faster',v.toFixed(1)+' m/s');
   a.stop();await wait(300);}

  console.log('Lag compensation');
  // the target runs across. The thrower has a 200 ms connection and aims at what is on the screen
  {const t=await player([2,2],8,3);for(let k=0;k<200&&t.c.st.z<13;k++)await wait(20);await wait(1500);let hits=0,shots=0;
   const goTo=async(P,x,z)=>{for(let k=0;k<400;k++){const dx=x-P.c.st.x,dz=z-P.c.st.z,d=Math.hypot(dx,dz);if(d<.25)break;P.i.mx=Math.round(dx/d*100);P.i.mz=Math.round(dz/d*100);await wait(15);}P.i.mx=P.i.mz=0;await wait(500);};
   await goTo(b,14,21);await goTo(b,-1,21);await goTo(t,-9,17);await goTo(t,-9,13.2);
   for(let r=0;r<6;r++){const d=r%2?-1:1;await goTo(t,-9*d,13.2);t.i.mx=100*d;await wait(1450);const o=b.c.O.get(t.c.id),s2={...b.c.see(o)},w0=b.c.view;await wait(160);const q=b.c.see(o),vx=(q.x-s2.x)/(b.c.view-w0)*1000;const me=b.c.st,ds=Math.hypot(q.x-me.x,q.z-me.z),fl=ds/N.BALLV,tx=q.x+vx*fl;b.i.yaw=Math.atan2(tx-me.x,q.z-me.z);b.i.up=.5*(N.BALLG*fl-3.2)/N.BALLV-(.6)/ds;b.i.b=1;shots++;await wait(900);t.i.mx=0;await wait(300);}
   await wait(700);hits=b.ev.filter(e=>e[0]==='h'&&e[2]===b.c.id).length;ok(hits>=5,'aiming at a runner you see 200 ms late',hits+' of '+shots+' hit');t.stop();}

  console.log('Chat and safety');
  b.c.send({t:'say',x:'Hello there!'});await wait(500);ok(b.got('say').some(m=>m.x==='Hello there!'),'a message arrives');for(let k=0;k<5;k++)b.c.send({t:'say',q:0});await wait(500);ok(b.got('no').some(m=>m.why==='fast'),'too many messages are stopped');
  await wait(4500);b.c.send({t:'say',x:'my number is 03001234567'});await wait(500);ok(b.got('no').some(m=>m.why==='private')&&!b.got('say').some(m=>/0300/.test(m.x||'')),'private details are stopped by the server');

  console.log('Rooms');
  const p=await player([3,3],5,2,{t:'make'});ok(/^[A-Z2-9]{6}$/.test(p.c.code||''),'a private room has a code',p.c.code);const f=await player([3,3],5,2,{t:'code',c:p.c.code.toLowerCase()});ok(f.c.room===p.c.room&&f.c.id!==p.c.id,'a friend gets in with the code');await wait(200);ok(p.c.O.get(f.c.id).name.endsWith('2'),'two players never share a name',p.c.O.get(f.c.id).name);
  const w=await player([4,4],5,2,{t:'code',c:'ZZZZZZ'});ok(!w.c.id&&w.got('no').some(m=>m.why==='room'),'a wrong code is refused');w.stop();const old=await player([4,4],5,2,{quiet:true});old.c.send({t:'quick',v:0,map:'test'});await wait(200);ok(old.got('no').some(m=>m.why==='old'),'an old version is told to reload');old.stop();
  const tok=f.c.tok,x=f.c.st.x;f.ws.terminate();clearInterval(f.h);await wait(400);ok(!p.c.O.has(f.c.id),'a lost player disappears');const g=await player([0,0],5,2,{quiet:true});g.c.send({t:'back',tok});await wait(300);ok(g.c.id===f.c.id&&Math.abs(g.c.st.x-x)<.05,'and comes back to the same place');
  const many=[];for(let k=0;k<12;k++)many.push(await player([k,k],2,1));await wait(300);ok(new Set(many.map(q=>q.c.room)).size===2,'a full room opens a second one',[...new Set(many.map(q=>q.c.room))].length+' rooms for 13');
  const st=await (await fetch('http://localhost:'+PORT)).json();ok(st.ok&&st.players>=14,'status page',JSON.stringify(st));
  many.forEach(q=>q.stop());p.stop();g.stop();b.stop();
}finally{srv.kill();}
console.log(bad?`\n${bad} FAILED`:'\nAll good');process.exit(bad?1:0);
