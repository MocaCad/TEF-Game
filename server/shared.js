// Made from the same file as the game. Do not change it here: the game and the server must always have the same rules.
// ====================================================================
// PLAYING TOGETHER, part 1: the rules. The server and the game both run THIS file, so they always agree on what a move does.
//   step()   one 1/30 s step of one player. Only + - * / and square roots, so every device gets the same answer.
//   Room     the truth. It lives on the server: players send what they PRESS, never where they are.
//   Lobby    matchmaking: finds a room with a free place, makes private rooms with a code, brings back players who lost their connection.
//   Client   the game's side: clock sync, moving at once (prediction), checking against the server, and smooth movement of everybody else.
// No screen, no network and no timers in here. That is why it can be tested, and why the practice room can run without a server.
// ====================================================================
const NETS=(()=>{
const V=2,TICK=30,DT=1/TICK,SNAP=2,REWIND=300,STEPUP=0.56,RAD=0.42,HIGH=2.1,SPD=5.2,BALLV=17,BALLG=9,KEEP=20000;
const {floor,abs,min,max,sqrt,hypot,round}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,int=(v,a,b)=>Number.isFinite(v)?clamp(round(v),a,b):0;
const wrap=a=>a-2*Math.PI*round(a/(2*Math.PI)),lerpAng=(a,b,k)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*k;};

// ---------- maps: a map is only numbers, so the server knows every wall and step. The new valley will be added here ----------
// box = [x, z, width, depth, bottom, top] · cyl = [x, z, radius, bottom, top] · ice = [x, z, radius] · spawn = [x, z, yaw]
const MAPS={};
function addMap(id,m){m={half:30,floor:0,box:[],cyl:[],ice:[],spawn:[[0,0,0]],max:12,need:1,...m,id};m.B=m.box.map(b=>({x0:b[0]-b[2]/2,x1:b[0]+b[2]/2,z0:b[1]-b[3]/2,z1:b[1]+b[3]/2,y0:b[4],y1:b[5]}));m.C=m.cyl.map(c=>({x:c[0],z:c[1],r:c[2],y0:c[3],y1:c[4]}));MAPS[id]=m;return m;}
// a map with a job changes while you play (a gate opens, a bridge gets built), so every room and every player's game gets its own copy of it
function inst(id){const m=MAPS[id];if(!m||!m.job)return m;const q={...m,B:m.B.map(b=>({...b}))};m.job.make(q);return q;}
// is there something in the way here, at this height? (things you can step on do not count)
function blocked(m,x,z,y,r){if(abs(x)>m.half-r||abs(z)>m.half-r)return true;for(const b of m.B)if(b.y1>y+STEPUP&&b.y0<y+HIGH&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)return true;for(const c of m.C)if(c.y1>y+STEPUP&&c.y0<y+HIGH){const dx=x-c.x,dz=z-c.z,R=c.r+r;if(dx*dx+dz*dz<R*R)return true;}return false;}
function ground(m,x,z,y){let g=typeof m.ground==='function'?m.ground(x,z):m.floor;for(const b of m.B)if(b.y1>g&&b.y1<=y+STEPUP&&x>b.x0-.2&&x<b.x1+.2&&z>b.z0-.2&&z<b.z1+.2)g=b.y1;for(const c of m.C)if(c.y1>g&&c.y1<=y+STEPUP){const dx=x-c.x,dz=z-c.z,R=c.r+.15;if(dx*dx+dz*dz<R*R)g=c.y1;}return g;}
const icy=(m,x,z)=>{for(const i of m.ice){const dx=x-i[0],dz=z-i[1];if(dx*dx+dz*dz<i[2]*i[2])return true;}return false;};
const newState=(x=0,z=0,y=0)=>({x,y,z,vx:0,vy:0,vz:0,fz:0,cd:0});
// one step. i.mx and i.mz are the stick, -100 to 100
function step(s,i,m){let mx=i.mx/100,mz=i.mz/100;const l=mx*mx+mz*mz;if(l>1){const q=sqrt(l);mx/=q;mz/=q;}const f=s.fz>0?.35:1,ice=s.y<m.floor+.1&&icy(m,s.x,s.z),k=ice?.055:.42;if(s.fz>0)s.fz--;if(s.cd>0)s.cd--;
  s.vx+=(mx*SPD*f*(ice?1.35:1)-s.vx)*k;s.vz+=(mz*SPD*f*(ice?1.35:1)-s.vz)*k;if(abs(s.vx)<.004)s.vx=0;if(abs(s.vz)<.004)s.vz=0;
  const nx=s.x+s.vx*DT,nz=s.z+s.vz*DT,pit=m.job&&s.y<m.floor-STEPUP,edge=(x,z)=>pit&&m.ground(x,z)>s.y+STEPUP;   // down in the crack, its sides are walls
  if(!blocked(m,nx,s.z,s.y,RAD)&&!edge(nx,s.z))s.x=nx;else s.vx=0;if(!blocked(m,s.x,nz,s.y,RAD)&&!edge(s.x,nz))s.z=nz;else s.vz=0;
  const g=ground(m,s.x,s.z,s.y);if(s.y<=g){s.y=g;s.vy=0;}else{s.vy-=22*DT;s.y+=s.vy*DT;if(s.y<g){s.y=g;s.vy=0;}}return s;}

// ---------- names: picked from two lists, so nobody types their real name ----------
const NAMEA=['Brave','Clever','Swift','Gentle','Sunny','Frosty','Lucky','Quiet','Bold','Curious','Happy','Mighty','Snowy','Starry','Kind','Calm'],NAMEB=['Penguin','Skua','Whale','Orca','Seal','Albatross','Petrel','Krill','Walrus','Narwhal','Puffin','Squid','Tern','Voyager','Explorer','Comet'];
// ---------- chat ----------
const WORDS=12,CHARS=80;
const PHRASES=['Hello!','Follow me!','Wait for me!','I need help here','I am coming','Over here!','Look at this!','Good idea','Yes','No','Thank you!','Well done!','Sorry!','Let\'s work together','I found something','Be careful','Nice throw!','One moment','Let\'s go back','Goodbye!'];
const BAD=new Set('10223fx 102zrly 10748qe 107arti 10aipym 10jldem 10re39o 10s314d 10vvp7m 10w411u 10wlfni 10xihbf 10yzs8e 1103m8q 11a37hg 11chyib 11cybm6 11glqxd 11lqrap 11nob8l 11qjcp8 11qjpp1 11sx6ip 1205v17 120hcjv 121kr3k 122p1jn 122v6pi 124vpgt 125c1p0 12gd0o3 12puiis 12rsac5 12u3rrp 131pqu2 132vazu 135k5d 135zrbz 139yxdt 13guo95 13ig1zx 13kvcww 13nnga5 13plhte 13ukwqt 13yl14k 13zy844 1457wh4 1468dz5 14bu105 14fkbtf 14h9oi0 14mhk0f 14nh16o 14oleed 14oshhs 150zfe1 1517sau 1523hgc 155h3b9 15fvo3p 15ih813 15mz6y3 15txfiu 15v3vic 15vubwk 15wv286 166srnm 16agqma 16dnyit 16hao27 16ics0w 16jf6u5 16op402 16tu8qi 16ynmf9 1719ay 17rns84 17vzceh 181v0sq 185bclu 185li1t 1867rv3 18i0pb9 18mdytq 18n9w2s 18opgu 18vjhgk 18xz4u6 18yxyyv 18z3p8a 192aknu 192lo5n 197wbzz 19e8iu8 19mj789 19o6l49 19o7sz0 19rhyo 19v7bqx 19x3vw8 1a3qshh 1a6eaj9 1aa0xqj 1acumks 1apfjp2 1aphvlf 1atws4c 1avfmok 1avte2w 1b2r4u1 1b9ei9x 1bcoi54 1binbgb 1boeomu 1bq7o9k 1bqhgx6 1bra9bu 1c9fh6a 1c9sn4u 1cc0qk0 1ci7nxo 1cien0s 1cnrk16 1d1vnt 1dc6958 1ddoja5 1deb7ey 1dgkyk4 1dldqgc 1doppeb 1dqmqaf 1drscr6 1dxxba1 1e1sqz5 1e4grq 1e4i9oj 1e97kxe 1eo29j1 1epznmu 1esczzy 1ewyjyb 1eyhs1o 1fbvyfj 1fe2xht 1fhzz46 1fk6ame 1fo8x9s 1fqixbx 1fqs3ji 1frlnyi 1frp2cz 1fz0xqe 1g2neu9 1g4wmwe 1g5he2f 1g854dz 1g9fyk3 1g9hlte 1gh5t8v 1gj41u1 1gmfyi2 1gqyp30 1gzs6b1 1h486qh 1hnamxl 1htcpx1 1im1d8p 1iuunlx 1j0h86o 1j1d1vs 1j72qgf 1j8db50 1jaw622 1jflffs 1jrirfg 1jtls70 1jub4zb 1jv0kp9 1keefks 1kg5fnu 1kkua5p 1kp1lsp 1ks3thr 1kt0lh5 1kxmpk6 1l6rj62 1ld3dlm 1lddeyu 1liyc50 1lob09l 1lovs0w 1lrfgq2 1lzueg3 1m0vbbd 1m11e8z 1m24kth 1mazmcr 1mb5nmv 1mdnpt0 1mh66ym 1mm4jvw 1mnte35 1mogno8 1mov0o5 1mtzxqz 1muzaxv 1n0vedo 1n7908r 1na67z4 1nbixfu 1ndaxy0 1ne5s7q 1nkn9yp 1nmn41y 1npkzk5 1nqu4as 1o1ps64 1o2jgop 1o3bvk9 1o3wg8m 1o8313f 1ob5fz3 1ofe2ey 1ogqgnx 1on0gnc 1otp9i 1owt4rq 1p068l9 1p1uv49 1paro4u 1pcg33z 1piqjjo 1pji20e 1pjn6lg 1pq0rei 1ps55si 1pz8t6d 1q5twaw 1q9th6o 1qe90v8 1qfb5sn 1qp669o 1qp8t09 1r0q734 1r3y0zf 1r8k3b 1rd07dn 1revru5 1rr9e1a 1ry26ve 1rym2do 1rzpjqy 1s6uih8 1s9j1h7 1saxuls 1sekopn 1slmsio 1sm6vk3 1smf5ui 1snrtdf 1stsk6j 1t1hj11 1t2mg9e 1t7cbmx 1teclc8 1thlu7v 1tlfz4v 1toyv72 1tr6e4b 1tu6jz6 1tuoqs8 1u18zvi 1u7cukm 1ubmu64 1uboiha 1ujn2g7 1ull9h3 1uqi3be 1uyoy81 1v26hcm 1v55oze 1v74upu 1v7p2w2 1vb8jlq 1vc55pm 1vgj9iw 1vhn6s4 1vl6drl 1vm1412 1vsrmyf 1vtioe1 1vucnvd 1w4w5zf 1wduqff 1wdvbgb 1wf51x4 1wktobu 1wqvgzk 1wrqjmi 1wuhlyc 1x0ftvd 1xfgh2i 1xivx62 1xs7xmr 1xvlao3 1xvmuu4 1xx12bu 1xx1f7s 1y1pk5v 1y77wpj 1y8fxld 1yavd94 1yblhqh 1ycbij3 1yhaaef 1yi35v5 1yjgybl 1yjofe2 1yt8jpa 1ywp2k 2004fv 24pvx1 29c4dz 2f6qh2 2ifzen 2jx9my 2r1dho 2tpa4e 2tyrqa 3gf84e 3ow9ln 3rnj6w 3tio9u 3wnujx 40fdvk 4cloyi 4iaw 4vw3ei 4ylhdv 5ebnt0 5kl94a 5p7iim 5q8l6p 5vjl74 5zn972 63iiu2 6e8dxu 6gd9dr 6i2x4p 6ihw0r 6ilkeh 6iu630 6kw50h 6s4ak9 7387iu 7sm2f6 8137mh 8cpmm0 8l14l6 8n9820 8sdngi 8sgytj 94e4qo 97e9sd 9ca0rf 9chorx 9cniv8 9juywa 9rvjw7 9vttir a1c0q6 a1rugb a65p21 a70oqz a9yzq9 aff9i0 as9771 axkljm axuga3 b85hk5 b9dbic baz3iv bfys50 bnvb0f brfqc8 brtuq5 bvmtzc c03x17 ce81m3 cf314i cuaaz1 cvreka cy3lwm dfzkl0 dikqxq djhata dpl7lf dzx596 e4l6sg e8zyog e91xab eb3vxx egxquc ejr097 eqorws eqyc6t evzz1x eze0q0 f4lhit f79hgw f85ir2 fh8483 fi25hm fj557c fua18s fvuv5v gc2aul gngj42 gsuveo gvl58f gwaley h4g14m h65tao hit4v2 hl3vp6 htcmv1 huimf6 hwkbox i091c0 i2g42f iaifv6 imsl7d io2faw iq6mrg ivwrkk j0eou3 j7em7u j86vlw jvfkxr k37i1h ka4cb4 khi14r kly2vv kqad62 kumiss l2fc0t l4cch1 lbse55 lc3lx lqohx5 lyntj1 m2iur4 ma7p1v mbg6m9 mfjkdy mhxtt3 mqhidl mrmald mt40h7 mtr0dc mvjwaz mw5ahn myzw88 n057al n38myo nfcaoi ngd4e0 nu0eox nzn55j o0rf o4mwsq o4olgr o5pdfr od6618 of67m2 ohafrs ointr2 oiynjz oq1ll p006ic p0p8hf pbhlmq pdfa6d pehdlk phi02v pj2lqz pj7qbf pliozj pypbac q7celv qb5o80 qmad7q qn902o qusyl6 qy5s3y r0bb7x r8qce ra21ld rd5t67 rne5am rod1py ryqn9k rzbhca s31e38 s73fy2 shyq6y sj5aik susqjs sy22o1 t1kpl7 t5kgvc t9kdqr tbl9et tbqjll tp9kdf trxzv8 u1tkdh u74m7v u793ec ugnp5f ugx6jf uinu1r ujprr ulamse uqygrm v1tdw2 v5w3dm v7s6it vdrwjj vg1su4 vi8muy vq1vrf vri8fk vsnz0w vy81mf vyltbs w1l9s4 w7j6vf w7o2my wjhhi6 wmjpjg wpm3td x05zqa x1xmz0 x68qpc xdgz3 xdk16v xi6lwo xo9u9y y47asw y7lplp yblboo ykn8e7 yvi33c yx7hki yzgqu6 z1c1es z4446r z6loae z75u5u z8svzj zf706j zk9ty6 zoniap zpr3cz zwanhs'.split(' '));   // words that are not allowed, kept as numbers so nobody has to read them here
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
const plain=w=>w.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[@4]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/[$5]/g,'s').replace(/7/g,'t').replace(/[^\p{L}]/gu,'');
const NUMW='zero|one|two|three|four|five|six|seven|eight|nine|ten|ek|do|teen|char|panch';
// gives {ok:true,text} or {ok:false,why}: long, private (numbers, links, other apps) or words
function cleanChat(raw){let t=String(raw==null?'':raw).normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim();if(!t)return {ok:false,why:'empty'};
  const w=t.split(' ');if(w.length>WORDS||[...t].length>CHARS)return {ok:false,why:'long'};
  const low=t.toLowerCase(),dig=(t.match(/\p{Nd}/gu)||[]).length;
  if(dig>=5||new RegExp('(?:\\b(?:'+NUMW+')\\b[\\s,.-]*){5,}','i').test(low))return {ok:false,why:'private'};
  if(/https?:|www\.|:\/\/|@|\b[a-z0-9-]{2,}(?:\.|\s*\(dot\)\s*|\s+dot\s+)(?:com|net|org|io|gg|pk|me|tv|co|app|xyz|uk|us|link|ly|be)\b/i.test(low))return {ok:false,why:'private'};
  if(/\b(?:whats\s*app|insta(?:gram)?|snap\s*chat|discord|telegram|tik\s*tok|facebook|messenger|signal app|roblox name)\b/i.test(low)||/\bmy (?:phone|number|address|school|real name|email|password|house)\b/i.test(low)||/\b(?:where do you live|what school|how old are you|send (?:me )?(?:a )?(?:pic|photo|selfie)|your (?:phone|number|address|password|real name))\b/i.test(low))return {ok:false,why:'private'};
  const p=w.map(plain).filter(Boolean),un=p.map(x=>x.replace(/(.)\1+/g,'$1')),hit=x=>x.length>2&&BAD.has(hash(x));
  for(let i=0;i<p.length;i++){if(hit(p[i])||hit(un[i])||(p[i].length>4&&p[i].endsWith('s')&&hit(p[i].slice(0,-1))))return {ok:false,why:'words'};const j=i?p[i-1]+p[i]:'',k=i>1?p[i-2]+j:'';if(j.length>6&&hit(j)||k.length>6&&hit(k))return {ok:false,why:'words'};}
  let run='';for(const x of [...p,'  ']){if(x.length===1)run+=x;else{if(hit(run))return {ok:false,why:'words'};run='';}}
  return {ok:true,text:t};}
// how a player looks: only short plain words and small numbers get through
function cleanLook(l){const o={};if(l&&typeof l==='object')for(const k of['body','skin','hair','hairC','hat','hatC','jacket','jacketC','boots','bootsC','badge','cape','walk']){const v=l[k];if(typeof v==='string'&&/^[a-z0-9_]{1,12}$/i.test(v))o[k]=v;else if(Number.isInteger(v)&&v>=0&&v<40)o[k]=v;}
  if(l&&Array.isArray(l.acc))o.acc=l.acc.filter(v=>typeof v==='string'&&/^[a-z0-9_]{1,12}$/i.test(v)).slice(0,8);return o;}

// ====================================================================
// THE ROOM (on the server): it owns every position, every snowball and every message
// ====================================================================
const rid=n=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';const r=globalThis.crypto.getRandomValues(new Uint8Array(n));for(const b of r)s+=A[b%A.length];return s;};
class Room{
  constructor(map,o={}){this.map=inst(map);this.job=this.map.job||null;this.W=this.job?this.job.fresh():null;this.wk='';this.sn=o.sn||0;this.look=o.look||(()=>({}));this.hist=[];this.id=o.id||rid(6);this.priv=!!o.priv;this.code=o.priv?this.id:null;this.P=new Map();this.balls=[];this.ev=[];this.tk=0;this.nid=1;this.bid=1;this.empty=0;this.log=o.log||(()=>{});this.goAt=0;this.said=[];}
  get count(){let n=0;for(const p of this.P.values())if(p.on)n++;return n;}
  get size(){return this.P.size;}
  get real(){let n=0;for(const p of this.P.values())if(!p.bot)n++;return n;}   // players who are people
  roster(p){return [p.id,p.name,p.look,p.tags,p.bot?1:0];}
  all(m,but){for(const p of this.P.values())if(p.on&&p!==but)p.send(m);}
  join(send,hello,now){const sp=this.map.spawn[(this.nid-1)%this.map.spawn.length],id=this.nid++;let base=NAMEA[int(hello.name?.[0],0,NAMEA.length-1)]+' '+NAMEB[int(hello.name?.[1],0,NAMEB.length-1)],name=base,q=2;const used=new Set([...this.P.values()].map(p=>p.name));while(used.has(name))name=base+' '+q++;
    const p={id,name,look:cleanLook(hello.look),send,on:true,tok:rid(16),st:newState(sp[0],sp[1],ground(this.map,sp[0],sp[1],9)),yaw:sp[2]||0,q:[],ack:0,bud:4,hist:[],gone:0,tags:0,mv:0,said:{n:3,t:now},rep:new Set(),shut:0,bot:!!hello.bot,auto:!!hello.auto,im:0,iz:0};this.P.set(id,p);
    this.hello(p,now);this.all({t:'in',p:this.roster(p)},p);if(!this.goAt&&this.count>=this.map.need){this.goAt=now+(this.map.need>1?4000:0);this.all({t:'go',at:this.goAt});}return p;}
  hello(p,now){p.send({t:'hi',v:V,id:p.id,tok:p.tok,room:this.id,code:this.code,map:this.map.id,n:now,go:this.goAt,need:this.map.need,...(this.sn?{sn:this.sn}:{}),...(this.W?{w:this.job.wire(this.W)}:{}),m:this.me(p),y:round(p.yaw*1000),ps:[...this.P.values()].filter(o=>o!==p&&o.on).map(o=>this.roster(o))});}
  drop(p,now){if(!p.on)return;p.on=false;p.gone=now;p.q=[];this.all({t:'out',id:p.id});}
  back(p,send,now){p.on=true;p.send=send;p.q=[];p.ack=0;p.bud=4;p.tok=rid(16);this.hello(p,now);this.all({t:'in',p:this.roster(p)},p);}
  // what a player pressed: [number, stick x, stick z, facing, buttons, the time they were looking at, aim up or down]
  input(p,list){if(!Array.isArray(list)||list.length>12)return;for(const a of list){if(!Array.isArray(a))continue;const n=int(a[0],0,2**31);if(n<=(p.q.length?p.q[p.q.length-1].n:p.ack))continue;p.q.push({n,mx:int(a[1],-100,100),mz:int(a[2],-100,100),yaw:int(a[3],-7000,7000)/1000,b:int(a[4],0,255),rt:Number(a[5])||0,up:int(a[6],-1200,1200)/1000});}if(p.q.length>20)p.q.splice(0,p.q.length-20);}
  // where a player was at a moment in the past (the last second is kept)
  at(p,t){const h=p.hist;if(!h.length)return p.st;if(t>=h[h.length-1].t)return h[h.length-1];for(let i=h.length-1;i>0;i--){const a=h[i-1],b=h[i];if(t>=a.t){const k=(t-a.t)/(b.t-a.t||1);return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k};}}return h[0];}
  throwBall(p,i,now){p.st.cd=14;const c=Math.cos(i.up),dx=Math.sin(i.yaw)*c,dz=Math.cos(i.yaw)*c,rt=clamp(i.rt||now,now-REWIND,now);   // never look further back than REWIND, or a bad connection would be an advantage
    const b={id:this.bid++,o:p.id,x:p.st.x+dx*.6,y:p.st.y+1.5,z:p.st.z+dz*.6,vx:dx*BALLV,vy:Math.sin(i.up)*BALLV+1.6,vz:dz*BALLV,t:rt,end:rt+3000};this.ev.push(['b',b.id,b.o,round(b.x*100),round(b.y*100),round(b.z*100),round(b.vx*100),round(b.vy*100),round(b.vz*100),round(rt)]);
    // LAG COMPENSATION: fly the ball from the moment the thrower saw, against where everybody WAS then, until it has caught up with now
    while(b.t<now&&!b.dead)this.moveBall(b,min(1000*DT/2,now-b.t));if(!b.dead)this.balls.push(b);}
  moveBall(b,ms){const d=ms/1000,n=max(1,Math.ceil(BALLV*d/.3)),q=d/n;for(let k=0;k<n&&!b.dead;k++){b.vy-=BALLG*q;b.x+=b.vx*q;b.y+=b.vy*q;b.z+=b.vz*q;b.t+=q*1000;
      for(const p of this.P.values()){if(!p.on||p.id===b.o)continue;const s=this.at(p,b.t),dx=b.x-s.x,dz=b.z-s.z;if(dx*dx+dz*dz<.42&&b.y>s.y&&b.y<s.y+HIGH){b.dead=1;p.st.fz=14;const o=this.P.get(b.o);if(o)o.tags++;this.ev.push(['h',b.id,b.o,p.id,round(b.x*100),round(b.y*100),round(b.z*100)]);return;}}
      if(b.y<ground(this.map,b.x,b.z,b.y+.2)||blocked(this.map,b.x,b.z,b.y-STEPUP,.1)||b.t>b.end){b.dead=1;this.ev.push(['p',b.id,round(b.x*100),round(b.y*100),round(b.z*100)]);}}}
  tick(now){this.tk++;if(this.job)this.job.tick(this,now);
    for(const p of this.P.values()){if(!p.on){if(now-p.gone>KEEP)this.P.delete(p.id);continue;}
      p.bud=min(p.bud+1.02,8);let n=p.q.length>5?3:p.q.length>2?2:1;   // one step for each tick. The small extra lets a player catch up after a hiccup, but nobody can run faster by sending more
      while(n-->0&&p.q.length&&p.bud>=1){const i=p.q.shift();p.bud--;p.ack=i.n;p.yaw=i.yaw;if(this.goAt&&now<this.goAt){i.mx=i.mz=0;i.b=0;}step(p.st,i,this.map);p.mv=i.mx||i.mz?1:0;p.im=i.mx;p.iz=i.mz;if(i.b&1&&p.st.cd<=0&&p.st.fz<=0)this.throwBall(p,i,now);}
      p.hist.push({t:now,x:p.st.x,y:p.st.y,z:p.st.z});while(p.hist.length>TICK+4)p.hist.shift();}
    for(const b of this.balls)this.moveBall(b,now-b.t);this.balls=this.balls.filter(b=>!b.dead);
    if(this.tk%(this.sn?max(1,round(this.sn/1000*TICK)):SNAP)===0)this.snap(now);this.empty=this.real?this.count?0:this.empty||now:this.empty||now;}
  me(p){const s=p.st;return [s.x,s.y,s.z,s.vx,s.vy,s.vz].map(v=>round(v*1e5)/1e5).concat(s.fz,s.cd);}
  snap(now){const L=[];for(const p of this.P.values())if(p.on)L.push([p.id,round(p.st.x*100),round(p.st.y*100),round(p.st.z*100),round(p.yaw*100),p.mv|(p.st.fz>0?2:0)]);const e=this.ev;this.ev=[];let w=null;if(this.W){w=this.job.wire(this.W);const k=w.join();if(k===this.wk&&now-(this.wt||0)<900)w=null;else{this.wk=k;this.wt=now;}}
    if(this.sn){const k=JSON.stringify(L);if(!e.length&&!w&&k===this.lk&&now-(this.lt||0)<1000)return;this.lk=k;this.lt=now;}   // nobody moves: once a second is enough
    for(const p of this.P.values())if(p.on)p.send({t:'s',n:now,a:p.ack,m:this.me(p),p:L.filter(a=>a[0]!==p.id),...(e.length?{e}:{}),...(w?{w}:{})});}
  // chat: at most 3 messages at once and then one every two seconds. The server checks every word itself
  say(p,m,now){const c=p.said;c.n=min(3,c.n+(now-c.t)/2000);c.t=now;if(now<p.shut){p.send({t:'no',why:'shut'});return;}if(c.n<1){p.send({t:'no',why:'fast'});return;}
    let out;if(m.q!=null){const q=int(m.q,0,PHRASES.length-1);out={t:'say',id:p.id,q};}else{const r=cleanChat(m.x);if(!r.ok){c.n-=.5;p.send({t:'no',why:r.why});return;}out={t:'say',id:p.id,x:r.text};}
    c.n--;this.said.push([now,p.name,out.x||PHRASES[out.q]]);if(this.said.length>30)this.said.shift();this.all(out);}
  // three different players have to report somebody before the server takes their typed chat away for ten minutes
  report(p,id,now){const o=this.P.get(int(id,0,1e9));if(!o||o===p||o.rep.has(p.id))return;o.rep.add(p.id);this.log({report:o.name,by:p.name,room:this.id,last:this.said.filter(s=>s[1]===o.name).slice(-5)});if(o.rep.size>=3){o.shut=now+600000;o.rep.clear();}}
}

// ====================================================================
// THE LOBBY (on the server): who goes where
// ====================================================================
class Lobby{
  constructor(o={}){this.R=new Map();this.log=o.log||(()=>{});this.maxRooms=o.maxRooms||60;this.look=o.look;this.sn=o.sn||0;}
  open(map,priv){if(!MAPS[map]||this.R.size>=this.maxRooms)return null;const r=new Room(map,{priv,log:this.log,look:this.look,sn:this.sn});this.R.set(r.id,r);return r;}
  // quick match: the fullest open room that still has a place. If there is none, a new one opens
  find(map){let b=null;for(const r of this.R.values())if(!r.priv&&r.map.id===map&&r.real<r.map.max&&(!b||r.count>b.count))b=r;return b||this.open(map,false);}
  enter(c,r,m,now){if(!r){c.send({t:'no',why:'room'});return;}if(r.real>=r.map.max){c.send({t:'no',why:'full'});return;}this.leave(c,now);if(r.size>=r.map.max)for(const b of r.P.values())if(b.bot){r.drop(b,now);r.P.delete(b.id);break;}   // a helper makes room for a person
    c.room=r;c.p=r.join(c.send,{name:m.name,look:m.look,auto:m.auto},now);}
  leave(c,now,gone){if(!c.room)return;c.room.drop(c.p,now);if(gone)c.room.P.delete(c.p.id);c.room=c.p=null;}
  on(c,m,now){if(!m||typeof m!=='object')return;
    // a player who sends far too much is shown the door
    c.rate=(c.rate||0)*Math.exp(-(now-(c.rt||now))/1000)+1;c.rt=now;if(c.rate>90){c.close('too many messages');return;}
    switch(m.t){
      case 'ping':c.send({t:'pong',c:Number(m.c)||0,n:now});break;
      case 'i':if(c.p)c.room.input(c.p,m.l);break;
      case 'auto':if(c.p&&c.room.job){c.p.auto=!!m.on;c.p.q=[];}break;
      case 'again':if(c.p&&c.room.job)c.room.job.again(c.room,now);break;
      case 'say':if(c.p)c.room.say(c.p,m,now);break;
      case 'rep':if(c.p)c.room.report(c.p,m.id,now);break;
      case 'quick':case 'make':case 'code':if(m.v!==V){c.send({t:'no',why:'old'});return;}
        if(m.t==='code'){const r=this.R.get(String(m.c||'').toUpperCase().slice(0,8));this.enter(c,r&&r.priv?r:null,m,now);}else this.enter(c,m.t==='make'?this.open(String(m.map),true):MAPS[m.map]?this.find(String(m.map)):null,m,now);break;
      case 'back':{const k=String(m.tok||'');for(const r of this.R.values())for(const p of r.P.values())if(k.length===16&&p.tok===k){if(p.on)p.send({t:'moved'});c.room=r;c.p=p;r.back(p,c.send,now);return;}c.send({t:'no',why:'gone'});break;}
      case 'bye':this.leave(c,now,true);break;}}
  tick(now){for(const r of this.R.values()){r.tick(now);if(!r.count&&now-r.empty>30000)this.R.delete(r.id);}}
  stats(){let n=0;for(const r of this.R.values())n+=r.count;return {players:n,rooms:this.R.size};}
}

// ====================================================================
// THE CLIENT (in the game)
// ====================================================================
class Client{
  constructor(o){this.send=o.send;this.now=o.now||(()=>performance.now());this.on=o.on||(()=>{});this.id=0;this.map=null;this.st=newState();this.pr=newState();this.seq=0;this.pend=[];this.out=[];this.O=new Map();this.err={x:0,y:0,z:0};this.off=null;this.rtt=0;this.jit=0;this.S=[];this.lastPing=-1e9;this.pings=0;this.lag=130;this.lastSnap=0;this.go=0;this.stat={fix:0,big:0,snaps:0};this.sn=SNAP*1000*DT;this.W=null;}
  // CLOCK SYNC: ask the server for its time. Half the trip there and back is the delay. The quickest answers are the most exact, so only those count
  get server(){return this.now()+(this.off||0);}
  ping(){const n=this.now();if(n-this.lastPing<(this.pings<6?160:2000))return;this.lastPing=n;this.pings++;this.send({t:'ping',c:n});}
  pong(m){const n=this.now(),rtt=n-m.c;if(rtt<0||rtt>10000)return;this.S.push({rtt,off:m.n+rtt/2-n});if(this.S.length>12)this.S.shift();const b=[...this.S].sort((a,b)=>a.rtt-b.rtt).slice(0,Math.ceil(this.S.length/3)),o=b.reduce((s,q)=>s+q.off,0)/b.length;this.rtt+=(rtt-this.rtt)*(this.S.length<3?1:.2);if(this.off==null||this.pings<=6||abs(o-this.off)>250)this.off=o;else this.off+=(o-this.off)*.25;}   // small corrections are spread out, so time never jumps
  msg(m){switch(m.t){
    case 'pong':this.pong(m);break;
    case 'hi':{this.id=m.id;this.tok=m.tok;this.code=m.code;this.room=m.room;this.map=inst(m.map);this.sn=m.sn||SNAP*1000*DT;this.W=m.w||null;if(m.w)this.map.job.apply(this.map,m.w);this.go=m.go;this.need=m.need;this.O.clear();for(const p of m.ps)this.add(p);this.seq=0;this.pend=[];this.out=[];this.set(m.m);this.pr={...this.st};this.err={x:0,y:0,z:0};if(this.off==null)this.off=m.n-this.now();this.on('hi',m);break;}
    case 'in':this.add(m.p);this.on('in',m.p);break;
    case 'out':this.on('out',this.O.get(m.id));this.O.delete(m.id);break;
    case 's':this.snap(m);break;
    case 'go':this.go=m.at;this.on('go',m);break;
    default:this.on(m.t,m);}}
  add(p){this.O.set(p[0],{id:p[0],name:String(p[1]),look:cleanLook(p[2]),tags:p[3]|0,bot:!!p[4],b:[]});}
  set(a){const s=this.st;[s.x,s.y,s.z,s.vx,s.vy,s.vz,s.fz,s.cd]=a;}
  // PREDICTION: your own steps happen at once, with the same rules as the server, and are remembered until the server has answered
  step(i){if(!this.map||!this.id)return;{const s=this.st,q=!i.mx&&!i.mz&&!i.b&&!s.vx&&!s.vz&&!s.vy&&!s.fz&&!s.cd&&i.yaw===this.ly;this.rest=q?(this.rest||0)+1:0;this.ly=i.yaw;if(this.rest>14){if(this.out.length){this.send({t:'i',l:this.out});this.out=[];}this.pr={...this.st};return false;}}if(this.go&&this.server<this.go)i={...i,mx:0,mz:0,b:0};this.pr={...this.st};i.n=++this.seq;this.pend.push(i);if(this.pend.length>90)this.pend.shift();step(this.st,i,this.map);const shot=i.b&1&&this.st.cd<=0&&this.st.fz<=0;if(shot)this.st.cd=14;
    this.out.push([i.n,i.mx,i.mz,round(wrap(i.yaw)*1000),i.b,round(this.view),round((i.up||0)*1000)]);if(this.out.length>=(this.sn>100?6:2)||shot){this.send({t:'i',l:this.out});this.out=[];}return shot;}
  // RECONCILIATION: start from what the server says, repeat the steps it has not seen yet, and hide what is left of the difference
  snap(m){this.stat.snaps++;this.acked=m.a;const n=this.now();if(this.lastSnap){const g=abs(n-this.lastSnap-this.sn);this.jit+=(g-this.jit)*.08;}this.lastSnap=n;
    const x=this.st.x,y=this.st.y,z=this.st.z;if(m.w&&this.map.job){this.W=m.w;this.map.job.apply(this.map,m.w);this.on('w',m.w);}while(this.pend.length&&this.pend[0].n<=m.a)this.pend.shift();this.set(m.m);for(const i of this.pend){step(this.st,i,this.map);if(i.b&1&&this.st.cd<=0&&this.st.fz<=0)this.st.cd=14;}
    const dx=x-this.st.x,dy=y-this.st.y,dz=z-this.st.z,d=hypot(dx,dy,dz);if(d>.002){this.stat.fix++;this.stat.big=max(this.stat.big,d);this.pr.x-=dx;this.pr.y-=dy;this.pr.z-=dz;if(d<3){this.err.x+=dx;this.err.y+=dy;this.err.z+=dz;}else this.err={x:0,y:0,z:0};}
    for(const a of m.p){const o=this.O.get(a[0]);if(!o)continue;o.b.push({t:m.n,x:a[1]/100,y:a[2]/100,z:a[3]/100,yaw:a[4]/100,f:a[5]});while(o.b.length>40)o.b.shift();}if(m.e)for(const e of m.e)this.on('ev',e);}
  // INTERPOLATION: everybody else is shown a moment in the past, between two places the server really told us about
  get view(){return this.server-this.lag;}
  frame(dt){this.ping();const want=clamp(2.2*this.sn+2.5*this.jit,120,max(280,2.7*this.sn));this.lag+=(want-this.lag)*min(1,dt*.8);const k=Math.exp(-dt*11);this.err.x*=k;this.err.y*=k;this.err.z*=k;}
  see(o){const b=o.b,t=this.view;if(!b.length)return null;if(t<=b[0].t)return {...b[0],v:0};for(let i=b.length-1;i>=0;i--)if(b[i].t<=t){const a=b[i],c=b[i+1];if(!c){const p=b[i-1],e=min(120,t-a.t);if(!p||e<=0)return {...a,v:0};const q=(a.t-p.t)||1;return {x:a.x+(a.x-p.x)/q*e,y:a.y,z:a.z+(a.z-p.z)/q*e,yaw:a.yaw,f:a.f,v:hypot(a.x-p.x,a.z-p.z)/q*1000};}const k=(t-a.t)/((c.t-a.t)||1);return {x:a.x+(c.x-a.x)*k,y:a.y+(c.y-a.y)*k,z:a.z+(c.z-a.z)*k,yaw:lerpAng(a.yaw,c.yaw,k),f:c.f,v:hypot(c.x-a.x,c.z-a.z)/((c.t-a.t)||1)*1000};}return {...b[0],v:0};}
  // where to draw yourself: between your last two steps, plus the difference that is still fading away
  self(k){const a=this.pr,b=this.st,e=this.err;return {x:a.x+(b.x-a.x)*k+e.x,y:a.y+(b.y-a.y)*k+e.y,z:a.z+(b.z-a.z)*k+e.z,v:hypot(b.vx,b.vz)};}
}

// ====================================================================
// TEAMWORK: a job that nobody can do alone. Four friends bring a heavy sledge with a warm-air generator over the ice to the TEF flag.
//   1  THE GATE     two ice plates hold it open, but only while somebody stands on both. A third one runs through and pulls the lever
//   2  THE BRIDGE   four planks lie around. Everybody carries one, together they make a bridge over the crack
//   3  THE SLEDGE   one alone cannot move it. The more friends push, the faster it goes
// The room owns all of this. Empty places are filled with helpers, who leave the most important part to you, tell you what they do,
// and step in if you need a hand. So it works alone, with friends, and as something to watch.
// ====================================================================
const TEAMSAY=['I will stand on the left plate!','I will take the right plate!','The gate is open! Pull the lever!','I will get the lever!','It stays open now. Good work!','Four planks, one for each of us!','I have a plank!','This one fits here!','One more plank and we can cross!','The bridge is ready!','Everybody behind the sledge!','Push! All together!','It is too heavy for me alone!','It is moving! Keep going!','We did it together!','Watch the edge!','Wait, somebody is in front of the sledge!','I will help you with that one.'];
const TEAM={PL:[[-6,16.5],[6,16.5]],LV:[-5.2,8.2],GZ:12,PK:[[-7.6,9.4],[7.8,8.4],[-8.2,2.2],[8.3,2.6]],ORD:[1,2,0,3],Z0:-4.2,Z1:-1,SX:1.75,SL0:5.4,SL1:-16.6,FLAG:[0,-19.6],SP:[0,0,.75,1.35,2.1],
  // stage, gate open, lever 0-100, plates, 4 planks (0 lies there, -1 is in the bridge, a number: who carries it), sledge, how many push, start, end, someone in the way
  fresh(){return {s:0,g:0,lv:0,pl:0,pk:[0,0,0,0],n:0,sz:this.SL0,pu:0,bl:0,t0:0,t1:0,st:0,gt:0,said:{},moved:0};},
  wire(W){return [W.s,W.g,round(W.lv),W.pl,...W.pk,round(W.sz*100),W.pu,round(W.t0),round(W.t1),W.bl];},
  make(m){const T=this;m.gate={x0:-2.05,x1:2.05,z0:T.GZ-.4,z1:T.GZ+.4,y0:0,y1:2.7};m.sled={x0:-T.SX,x1:T.SX,z0:T.SL0-1.2,z1:T.SL0+1.2,y0:0,y1:1.05};m.B.push(m.gate,m.sled);m.br=[0,0,0,0];
    m.ground=(x,z)=>{if(z<=T.Z0||z>=T.Z1)return m.floor;for(let i=0;i<4;i++)if(m.br[i]&&abs(x-(i-1.5))<.62)return m.floor;return m.floor-9;};},
  apply(m,w){this.set(m,w[1],[w[4],w[5],w[6],w[7]],w[8]/100);},
  set(m,g,pk,sz){m.gate.y1=g?-1:2.7;m.gate.y0=g?-2:0;let n=0;for(const p of pk)if(p<0)n++;for(let i=0;i<4;i++)m.br[this.ORD[i]]=i<n?1:0;m.sled.z0=sz-1.2;m.sled.z1=sz+1.2;},
  again(R,now){if(R.W.s<3)return;R.W=this.fresh();R.wk='';let k=0;for(const p of R.P.values()){const s=R.map.spawn[k++%R.map.spawn.length];p.st=newState(s[0],s[1],0);p.yaw=s[2];p.ai=null;p.did=null;p.q=[];p.hist=[];}R.ev.push(['new']);},
  tick(R,now){const W=R.W,T=this,L=[...R.P.values()].filter(p=>p.on);
    // helpers fill the empty places while there is at least one person
    if(R.real&&R.tk%15===1){const f=R.map.max-L.length;if(f>0&&R.P.size<R.map.max)R.join(()=>{},{name:[(R.nid*5+3)%16,(R.nid*7+1)%16],look:R.look(R.nid),bot:1},now);}
    if(!W.t0)W.t0=now;if(!W.st)W.st=now;const near=(p,x,z,r)=>{const a=p.st.x-x,b=p.st.z-z;return a*a+b*b<r*r;},go=s=>{W.s=s;W.st=now;R.ev.push(['st',s]);};
    // 1: the plates, the gate and the lever
    let pl=0;T.PL.forEach((q,i)=>{if(L.some(p=>near(p,q[0],q[1],1.25)))pl|=1<<i;});if(pl!==W.pl){W.pl=pl;R.ev.push(['pl',pl]);}
    for(const p of L){const d=p.did||(p.did=[0,0,0,0]);if(W.s===0)for(const q of T.PL)if(near(p,q[0],q[1],1.25))d[0]++;}
    const g=W.lv>=100||pl===3||W.g&&L.some(p=>abs(p.st.x)<2.6&&abs(p.st.z-T.GZ)<1.1)?1:0;if(g!==W.g){W.g=g;W.gt=now;R.ev.push(['g',g]);}
    if(W.lv<100){const lv=L.find(p=>near(p,T.LV[0],T.LV[1],1.45)),on=!!lv;if(lv)lv.did[3]++;W.lv=clamp(W.lv+(on?100/(1.3*TICK):-3),0,100);if(W.lv>=100&&W.s===0)go(1);}
    // 2: the planks
    T.PK.forEach((q,i)=>{const w=W.pk[i];if(w===0){const p=L.find(p=>near(p,q[0],q[1],1.15)&&!W.pk.includes(p.id));if(p){W.pk[i]=p.id;R.ev.push(['pk',p.id]);}}
      else if(w>0){const p=R.P.get(w);if(!p||!p.on){W.pk[i]=0;return;}if(W.s>=1&&p.st.z<T.Z1+1.5&&p.st.z>T.Z1-.2&&abs(p.st.x)<2.7&&p.st.y>-.2){W.pk[i]=-1;p.did[1]++;W.n=W.pk.filter(v=>v<0).length;R.ev.push(['br',p.id,W.n]);}}});
    if(W.s===1&&W.pk.every(v=>v<0))go(2);
    for(const p of L)if(p.st.y<-3.4){const z=p.lz!=null&&p.lz<T.Z0?T.Z0-1.2:T.Z1+1.4;p.st=newState(clamp(p.st.x,-9,9),z,0);p.st.fz=12;R.ev.push(['fall',p.id]);}else if(p.st.y>-.3)p.lz=p.st.z;
    // 3: the sledge
    let n=0,bl=0;if(W.s===2){for(const p of L){if(p.mv&&p.iz<-35&&abs(p.st.x)<T.SX+.35&&p.st.z>W.sz+1.2&&p.st.z<W.sz+2.35){n++;p.did[2]++;}if(abs(p.st.x)<T.SX+.5&&p.st.z<W.sz-1.1&&p.st.z>W.sz-2.0){bl=1;p.inway=(p.inway||0)+1;if(p.inway>150){p.inway=0;p.st.x=p.st.x<0?-T.SX-1:T.SX+1;}}else p.inway=0;}   // somebody who stands there for five seconds is moved aside, so nobody can block the team
      const sp=bl?0:T.SP[min(4,n)];W.sp=(W.sp||0)+(sp-(W.sp||0))*.12;if(W.sp>.02){W.sz=max(T.SL1,W.sz-W.sp*DT);W.moved=1;}if(W.sz<=T.SL1+.001){W.t1=now;go(3);R.ev.push(['res',round(W.t1-W.t0),R.real,...L.map(p=>[p.id,...p.did])]);}}
    if(n!==W.pu){W.pu=n;}W.bl=bl;T.set(R.map,W.g,W.pk,W.sz);
    for(const p of L)if(p.bot||p.auto)this.think(R,W,p,L,now);},
  // ---------- how a helper thinks: which part is still open, how do I get there, and what do I tell the others? ----------
  say(R,W,p,k,now,once=1){if(once&&W.said[k]||now-(W.last||0)<1100&&!once)return;W.said[k]=1;W.last=now;R.all({t:'say',id:p.id,h:k});},
  think(R,W,p,L,now){const T=this,s=p.st,A=p.ai||(p.ai={n:0,y:p.yaw,r:null,w:0}),near=(q,x,z,r)=>{const a=q.st.x-x,b=q.st.z-z;return a*a+b*b<r*r;};
    const H=L.filter(q=>!q.bot&&!q.auto),B=L.filter(q=>q.bot||q.auto),me=B.indexOf(p),age=now-W.st;let tx=s.x,tz=s.z,face=null,stop=.28,hop=0;
    if(W.s===0){   // everybody picks the nearest part nobody else has. The lever is left to a person, unless nobody goes
      const free=T.PL.map(q=>!H.some(h=>near(h,q[0],q[1],1.7))),want=[];if(free[0])want.push(0);if(free[1])want.push(1);
      const R0=B.map(()=>-1);want.forEach(w=>{let b=-1,bd=1e9;B.forEach((q,i)=>{if(R0[i]>=0)return;const d=hypot(q.st.x-T.PL[w][0],q.st.z-T.PL[w][1])+(q.ai&&q.ai.r===w?-3:0);if(d<bd){bd=d;b=i;}});if(b>=0)R0[b]=w;});
      const r=A.r=R0[me];if(r>=0){[tx,tz]=T.PL[r];face=[0,T.GZ];if(age>600+r*1500)T.say(R,W,p,r,now);if(W.g&&r===0&&now-W.gt>500)T.say(R,W,p,2,now);}
      else{const first=B.findIndex((q,i)=>R0[i]<0)===me,go=first&&(!H.length||W.g&&now-W.gt>9000||W.lv>0&&H.length===0);tx=1.3+me*.9;tz=T.GZ+2.3;face=[0,T.GZ];if(go&&W.g||s.z<T.GZ&&first){[tx,tz]=T.LV;tx+=.4;face=T.LV;if(H.length)T.say(R,W,p,17,now);else T.say(R,W,p,3,now);}}}
    else if(W.s===1){if(me===0&&age>500)T.say(R,W,p,4,now);if(me===B.length-1&&age>2300)T.say(R,W,p,5,now);
      const mine=W.pk.indexOf(p.id);if(mine>=0){tx=clamp(s.x,-1.2,1.2);tz=T.Z1+.75;if(s.z<T.Z1+3)T.say(R,W,p,W.n===2?8:7,now,W.n===2?1:0);else if(A.pk!==mine){A.pk=mine;T.say(R,W,p,6,now);}}
      else{const open=[0,1,2,3].filter(i=>W.pk[i]===0),carry=B.filter(q=>W.pk.includes(q.id)).length,keep=age>13000?0:Math.min(H.length,open.length),idle=B.filter(q=>!W.pk.includes(q.id)&&!(q.ai&&q.ai.put)),k=idle.indexOf(p);
        const L2=open.slice().sort((a,b)=>min(...H.map(h=>hypot(h.st.x-T.PK[b][0],h.st.z-T.PK[b][1])),99)-min(...H.map(h=>hypot(h.st.x-T.PK[a][0],h.st.z-T.PK[a][1])),99)),pick=L2.slice(0,Math.max(0,open.length-keep));   // the plank nearest to a person stays for them
        let tgt=null;if(pick.length){const o=pick.map(i=>[hypot(s.x-T.PK[i][0],s.z-T.PK[i][1])+((i+me)%4)*1.7,i]).sort((a,b)=>a[0]-b[0]);tgt=o[0][1];if(k>=0&&k>=pick.length)tgt=null;}
        if(tgt!=null&&age>300+me*350){[tx,tz]=T.PK[tgt];if(age>13000)T.say(R,W,p,17,now);}else{tx=(me-1)*1.5-3.4;tz=T.Z1+2.6;face=[0,T.Z1];}}}
    else if(W.s===2){const slot=[-1.2,-.4,.4,1.2],i=[1,2,0,3][me&3];tx=slot[i];tz=W.sz+1.72;stop=.2;face=[tx,W.sz];if(me===0&&age>400)T.say(R,W,p,10,now);
      const lined=L.filter(q=>q.st.z>W.sz+1.2&&q.st.z<W.sz+2.5&&abs(q.st.x)<T.SX+.35).length,ready=lined>=L.length||age>9000;if(ready&&abs(s.x-tx)<.4&&s.z<W.sz+2.4&&s.z>W.sz+1.2){A.push=1;if(me===1%B.length&&W.pu>=2)T.say(R,W,p,11,now);if(me===B.length-1&&W.moved&&age>4000)T.say(R,W,p,13,now);if(W.bl&&me===0)T.say(R,W,p,16,now);}else A.push=0;}
    else{const a=me*1.25-1.6;tx=T.FLAG[0]+Math.sin(a)*3.1;tz=T.FLAG[1]+2.2+Math.cos(a)*1.5;if(tz>W.sz-1.7&&abs(tx)<2.4)tx=tx<0?-2.9:2.9;face=T.FLAG;hop=1;if(me===0&&age>900)T.say(R,W,p,14,now);}
    // the way there: through the gate, round the sledge, over the bridge
    let gx=tx,gz=tz;const S=W.sz,inS=(x,z,o)=>abs(x)<T.SX+o&&abs(z-S)<1.2+o;if((s.z>T.GZ+.6)!==(tz>T.GZ)){if(abs(s.x)>1.2){gx=0;gz=T.GZ+(s.z>T.GZ?1.6:-1.6);}else{gx=0;gz=T.GZ+(s.z>T.GZ?-1.6:1.6);}if(!W.g){gz=T.GZ+(s.z>T.GZ?1.8:-1.8);}}
    else if((s.z>T.Z1-.2)!==(tz>T.Z1-.2)||s.z<T.Z1&&s.z>T.Z0){const N=tz<T.Z1-.2;if(abs(s.x)>1.1&&(s.z>=T.Z1||s.z<=T.Z0)){gx=0;gz=s.z>=T.Z1?T.Z1+.9:T.Z0-.9;}else{gx=clamp(s.x,-1,1);gz=N?T.Z0-1:T.Z1+1;}}
    if(!A.push&&!(W.s===2&&s.z>S+1.45)){const dx=gx-s.x,dz=gz-s.z,l=hypot(dx,dz)||1;for(let q=.4;q<l&&q<6;q+=.4)if(inS(s.x+dx/l*q,s.z+dz/l*q,.55)){const side=s.x>=0?1:-1;if(abs(s.x)<T.SX+.7){gx=side*(T.SX+1.1);gz=s.z;}else{gx=side*(T.SX+1.1);gz=S+(gz>S?1:-1)*2.3;if(abs(s.z-gz)<.3)gx=tx;}break;}}
    let mx=gx-s.x,mz=gz-s.z;const l=hypot(mx,mz),v=l<stop?0:l<1.1&&gx===tx&&gz===tz?max(.35,l/1.1)*85:88;if(A.push){mx=clamp((tx-s.x)*60,-25,25);mz=-92;}else if(v){mx=mx/l*v;mz=mz/l*v;}else mx=mz=0;
    if(s.z<T.Z1+1.3&&s.z>T.Z1&&mz<0&&abs(s.x)>1.6&&!W.pk.includes(p.id))mz=0;   // nobody walks into the crack
    const yw=mx||mz?Math.atan2(mx,mz):face?Math.atan2(face[0]-s.x,face[1]-s.z):A.y;A.y=wrap(lerpAng(A.y,yw,.22));A.k=(A.k||0)+1;R.input(p,[[max(p.ack,p.q.length?p.q[p.q.length-1].n:0)+1,mx,mz,round(A.y*1000),0,now,0]]);}};
addMap('team',{name:'The heavy sledge',half:22,max:4,spawn:[[0,20.2,Math.PI],[-2.6,19.6,Math.PI],[2.6,19.6,Math.PI],[0,18,Math.PI]],job:TEAM,
  box:[[-6.6,12,9.1,.9,0,2.7],[6.6,12,9.1,.9,0,2.7],[-2.4,12,.7,1.5,0,3.4],[2.4,12,.7,1.5,0,3.4],
    ...[...Array(11)].flatMap((_,i)=>{const z=-20+i*4,a=1.5+((i*7)%5)*.32,b=1.5+((i*5+2)%5)*.32;return [[-11.6-(i%2)*.3,z,2.2,4.1,0,a+.9],[11.6+((i+1)%2)*.3,z,2.2,4.1,0,b+.9]];}),
    [-6.4,-10.5,2.2,1.6,0,.9],[7,-13.5,1.8,1.8,0,1.3],[6.3,-7.2,1.3,1.3,0,.7]],
  cyl:[[-8.2,-16,.8,0,2.2],[8.6,-18.4,.6,0,1.5],[-9,19.2,.7,0,1.1],[9,19.6,.8,0,1.6]]});

// ---------- the test ground: a small snowfield to try everything out. It is a stand-in until the new valley's own map arrives ----------
addMap('test',{name:'Test ground',half:26,max:12,ice:[[9,-8,6.5]],spawn:[[0,14,Math.PI],[-4,15,Math.PI],[4,15,Math.PI],[-8,13,Math.PI],[8,13,Math.PI],[0,18,Math.PI]],
  box:[[-10,0,4,1,0,1.4],[-12,-4,1,7,0,1.4],[4,3,3,1,0,1.2],[-3,-6,6,6,0,.5],[-3,-6,4,4,.5,1],[-3,-6,2,2,1,1.5],[16,8,2,2,0,2.6],[16,4,2,2,0,2.6],[16,6,2,2,2,2.6],[-18,12,3,3,0,1.8]],
  cyl:[[-16,-14,2.4,0,2.4],[2,-18,.6,0,3],[-7,8,.6,0,3],[12,16,1.2,0,1]]});
return {TEAMSAY,TEAM,inst,V,TICK,DT,SNAP,REWIND,KEEP,WORDS,CHARS,PHRASES,NAMEA,NAMEB,MAPS,addMap,step,ground,blocked,icy,newState,cleanChat,cleanLook,Room,Lobby,Client,lerpAng,BALLV,BALLG,RAD};
})();
export default NETS;
