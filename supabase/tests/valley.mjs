// Tests for playing together in the valley: several players, the real database rules (in a small Postgres inside Node) and pretend live
// channels that ask those rules who may listen and who may speak, like Supabase Realtime does when a channel is joined.
//   npm run valley
import {PGlite} from '@electric-sql/pglite';import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';import fs from 'fs';import vm from 'vm';
const src=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),game=src('../../game.js');
const cutOut=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);if(i<0||j<0)throw new Error('not found: '+a);return game.slice(i,j);};
const box={console,globalThis:{crypto},Math,JSON,Number,Object,Array,Map,Set,String,Promise,setTimeout,performance};vm.createContext(box);
const shared=src('../../server/shared.js').replace(/export default NETS;/,'');vm.runInContext(shared.replace('const NETS','var NETS')+'\n'+cutOut('const NEARC=','// ---------- in the game: the others').replace('const NEARC','var NEARC'),box);const {NEARC}=box;
const db=new PGlite({extensions:{pgcrypto}});await db.exec(`create role anon nologin;create role authenticated nologin;create schema extensions;create extension pgcrypto schema extensions;grant usage on schema extensions to authenticated;
create schema auth;create table auth.users(id uuid primary key default gen_random_uuid());create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid',true),'')::uuid $$;grant usage on schema auth to anon,authenticated;
create schema realtime;create table realtime.messages(n serial,topic text,extension text,payload jsonb,event text,private boolean);alter table realtime.messages enable row level security;grant usage on schema realtime to authenticated,anon;grant select,insert on realtime.messages to authenticated,anon;
create function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('t.topic',true),'') $$;create function realtime.send(p jsonb,e text,t text,pr boolean default true) returns void language sql security definer as $$ insert into realtime.messages(topic,extension,payload,event,private) values(t,'broadcast',p,e,pr) $$;`);
for(const f of fs.readdirSync(new URL('../migrations/',import.meta.url)).sort())await db.exec(src('../migrations/'+f));
let lock=Promise.resolve();const alone=f=>{const p=lock.then(f,f);lock=p.catch(()=>{});return p;};
const as=(u,q,a=[])=>alone(async()=>{await db.exec('begin');try{await db.exec(`set local role authenticated;set local t.uid='${u}'`);const r=await db.query(q,a);await db.exec('commit');return r.rows;}catch(e){await db.exec('rollback');throw e;}});
// the pretend clock and the pretend channels
let T=0,sent=0;const subs=new Set(),due=[];const later=(f,d=40)=>due.push([T+d,f]);
const pass=(topic,ev,pl,from)=>{for(const s of subs)if(s.topic===topic&&s!==from&&s.on[ev]&&s.hear)later(()=>subs.has(s)&&!s.off()&&s.on[ev](JSON.parse(JSON.stringify(pl))));};
const news=async()=>{const r=await alone(()=>db.query('delete from realtime.messages returning topic,event,payload'));for(const m of r.rows)pass(m.topic,m.event,m.payload);};
function device(uid){const D={uid,asleep:false,stops:[],ev:[]};const t={rpc:async(n,a)=>{const k=Object.keys(a),r=await as(uid,`select public.${n}(${k.map((q,i)=>q+' => $'+(i+1)).join(',')}) r`,Object.values(a));await news();return r[0].r;},members:async id=>(await as(uid,'select user_id from room_members where room=$1',[id])).map(r=>r.user_id),
  chan(topic,on){const s={topic,on,hear:false,speak:false,off:()=>D.asleep};const ready=(async()=>{s.hear=(await as(uid,'select private.can_hear($1) r',[topic]))[0].r;s.speak=(await as(uid,'select private.can_speak($1) r',[topic]))[0].r;subs.add(s);if(!s.hear&&!s.speak)throw new Error('refused '+topic);})();ready.catch(()=>{});return {ready,send(ev,p){if(D.asleep)return;if(!s.speak){D.refused=(D.refused||0)+1;return;}sent++;pass(topic,ev,p,s);},close(){subs.delete(s);}};}};
  D.core=new NEARC.Core(t,{now:()=>T,name:[D.ev.length+1,2],look:{hat:'beanie'},every:(f,ms)=>{const o={f:()=>!D.asleep&&f(),ms,at:T+ms};D.stops.push(o);return ()=>D.stops=D.stops.filter(q=>q!==o);},on:(...a)=>D.ev.push(a)});return D;}
const all=[];const rest=()=>new Promise(r=>setImmediate(r));
async function run(ms){const end=T+ms;while(T<end){T+=40;for(const d of all)for(const o of[...d.stops])if(T>=o.at){o.at=T+o.ms;o.f();}for(let i=0;i<due.length;)if(due[i][0]<=T){const [,f]=due.splice(i,1)[0];f();}else i++;await rest();await lock;await rest();
    await alone(()=>db.query("update rooms set seen_at=seen_at-interval '40 milliseconds',created_at=created_at-interval '40 milliseconds'"));await alone(()=>db.query("update room_members set joined_at=joined_at-interval '40 milliseconds'"));}}
let bad=0;const ok=(c,t,x='')=>{console.log((c?'  ok   ':'  FAIL ')+t,x);if(!c)bad++;};
const U=[];for(let i=0;i<9;i++)U.push((await db.query('insert into auth.users default values returning id')).rows[0].id);const dev=i=>{const d=device(U[i]);all.push(d);return d;},sees=(a,b)=>!!a.core.R.get(b.core.k),at=(a,b)=>a.core.R.get(b.core.k)?.p?.join();
const [A,B,C,D]=[0,1,2,3].map(dev);const r=await A.core.start('make');ok(r.code.length===6&&A.core.host,'the party is made, and its maker is the host',r.code);
for(const d of[B,C,D])await d.core.start('code',r.code.toLowerCase());[A,B,C,D].forEach((d,i)=>d.core.move([i*10,i*20,0,0]));await run(5000);
ok([A,B,C,D].every(a=>[A,B,C,D].every(b=>a===b||sees(a,b))),'everybody sees everybody');ok([B,C,D].every(d=>at(d,A)==='0,0,0,0')&&at(B,D)==='30,60,0,0','and where they are');
C.core.move([500,-300,100,0]);await run(1500);ok([A,B,D].every(d=>at(d,C)==='500,-300,100,0'),'a step arrives on every device');
B.core.speak({q:1});await run(1000);ok([A,C,D].every(d=>d.ev.some(e=>e[0]==='say'&&e[1]===B.core.k&&e[2].q===1)),'a phrase is heard by everybody');ok(D.core.speak({x:'hello friends'})===true,'typing is fine in a party');await run(900);ok(A.ev.some(e=>e[0]==='say'&&e[2].x==='hello friends'),'and arrives');
const quiet=sent;await run(10000);ok(sent-quiet<22,'almost nothing is sent while everybody stands still',(sent-quiet)+' in ten seconds');
// the host says goodbye
A.core.leave();await run(6000);ok(B.core.host&&!C.core.host&&!D.core.host,'the host leaves: the next player who joined takes over');ok(!sees(B,A)&&!sees(C,A)&&!sees(D,A),'the one who left is gone for everybody');ok(sees(C,D)&&sees(D,B)&&sees(B,C),'and nobody else is lost');
D.core.move([77,88,9,0]);await run(1500);ok(at(C,D)==='77,88,9,0'&&at(B,D)==='77,88,9,0','walking goes on with the new host');ok(!B.refused&&!C.refused&&!D.refused,'nobody speaks where they may not');
// the host's device goes dark without a word
B.asleep=true;await run(26000);const h=[C,D].filter(d=>d.core.host);ok(h.length===1,'the host goes dark: one of the others takes over by itself');ok(!sees(C,B)&&!sees(D,B),'the dark one disappears');C.core.move([1,2,3,0]);await run(1500);ok(at(D,C)==='1,2,3,0','and they still see each other');
// it wakes up again
B.asleep=false;await run(12000);ok([B,C,D].filter(d=>d.core.host).length===1&&!B.core.host,'the old host wakes up, and comes back as a guest');ok(sees(B,C)&&sees(B,D)&&sees(C,B)&&sees(D,B),'everybody sees everybody again');
const E=dev(4);await E.core.start('code',r.code);await run(4000);ok(sees(E,B)&&sees(B,E),'a friend can join later');
// the public server
const P=[5,6,7].map(dev);for(const p of P)await p.core.start('quick');await run(5000);ok(P[0].core.host&&P[0].core.room.id===P[2].core.room.id,'the public server: three strangers in one room');ok(P.every(a=>P.every(b=>a===b||sees(a,b))),'they see each other');ok(P[1].core.speak({x:'hello'})===false&&P[1].core.speak({q:2})===true,'there they can only use ready-made phrases');
P[0].core.leave();await run(3000);P[1].core.leave();await run(3000);ok(P[2].core.host,'one after the other, the next takes over');P[2].core.leave();await run(500);ok((await db.query('select count(*)::int n from rooms where pub')).rows[0].n===0,'the last one out closes the room');
// two leave at the same moment
const F=dev(8);await F.core.start('code',r.code);await run(3000);const H=[B,C,D,E,F].find(d=>d.core.host),next=(await db.query('select user_id from room_members m join rooms r on r.id=m.room where r.code=$1 and user_id<>r.host order by joined_at limit 1',[r.code])).rows[0].user_id,N=all.find(d=>d.uid===next);H.core.leave();N.core.leave();await run(28000);const L=[B,C,D,E,F].filter(d=>d!==H&&d!==N);ok(L.filter(d=>d.core.host).length===1&&L.every(a=>L.every(b=>a===b||sees(a,b))),'two leave at once: the rest go on',JSON.stringify(L.map(d=>[d.core.k,d.core.host,d.core.dead,[...d.core.R.keys()],d.core.room.host.slice(0,8)])));
console.log(bad?bad+' FAILED':'all fine');process.exit(bad?1:0);
