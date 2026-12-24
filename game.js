// Earth Voyagers: Antarctic chapter. World blocks and props: KayKit (Kay Lousberg) and Quaternius, CC0.
(async function(){
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!window.THREE)throw new Error('The 3D engine did not load. Check your internet connection and reload.');
// graphics level: ?gfx=low|high in the address, a saved choice, or automatic (tablets and phones get "low")
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const GFXQ=(new URLSearchParams(location.search).get('gfx')||'').toLowerCase(),GFXS=store.get('ev_gfx');
const AUTOLOW=matchMedia('(pointer:coarse)').matches||/Android|Mobi|iPad|HarmonyOS|HUAWEI/i.test(navigator.userAgent)||(navigator.deviceMemory||8)<=4;
const LITE=GFXQ?GFXQ==='low':GFXS?GFXS==='low':AUTOLOW;
window.__gfx={lite:LITE,mode:GFXQ||GFXS||'auto',set(m){store.set('ev_gfx',m);}};
// player settings from the Options menu (sound, music, voices, film look), kept on this device
const SET=Object.assign({sfx:1,music:1,voice:1,film:true},(()=>{try{return JSON.parse(store.get('ev_set')||'{}');}catch(e){return {};}})());
const saveSet=()=>store.set('ev_set',JSON.stringify(SET));
let renderer=null,lastErr=null;
for(const opt of(LITE?[{antialias:false,powerPreference:'low-power'},{antialias:false,powerPreference:'low-power',precision:'mediump'}]:[{antialias:devicePixelRatio<2},{antialias:false},{antialias:false,powerPreference:'low-power',precision:'mediump'}])){
  try{renderer=new THREE.WebGLRenderer(Object.assign({canvas:$('c')},opt));break;}catch(e){lastErr=e;await new Promise(r=>setTimeout(r,300));}}
if(!renderer){store.set('ev_gfx','low');throw new Error('WEBGL|'+(lastErr&&lastErr.message||'no WebGL'));}
addEventListener('pagehide',()=>{try{renderer.forceContextLoss();renderer.dispose();}catch(e){}});
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();store.set('ev_gfx','low');showErr('LOST|The graphics chip ran out of memory and reset.');});
renderer.setPixelRatio(LITE?1:Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=LITE?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
// comic cel shading: every Lambert material in the game becomes a three-tone toon material
const GRAD=(()=>{const d=new Uint8Array([66,70,84, 152,155,162, 246,244,240]);   // deeper shadows, brighter highlights (more contrast)
const t=new THREE.DataTexture(d,3,1,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;})();
THREE.MeshLambertMaterial=class extends THREE.MeshToonMaterial{constructor(p){super(p);this.gradientMap=GRAD;}};
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xc6d8e8);scene.fog=new THREE.Fog(0xc6d8e8,70,520);
const camera=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,0.1,1600);
const OFF=new THREE.Vector3(0,17,9.8); // about 60 degrees down
// cinematic light: a warm sun against cool blue shadows
scene.add(new THREE.HemisphereLight(0xd2e2f7,0x4a5a86,0.47));
const sun=new THREE.DirectionalLight(0xffe4c4,0.92);
sun.castShadow=true;sun.shadow.mapSize.set(LITE?512:1024,LITE?512:1024);
Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:60});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.03;
scene.add(sun,sun.target);
const rimLight=new THREE.DirectionalLight(0x8fc0ff,0.46);rimLight.position.set(-10,6,-12);scene.add(rimLight);
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(0x3f74b8)},bot:{value:new THREE.Color(0xdde9f4)}},
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(0.,.55,h)),1.);}'}));sky.renderOrder=-1;scene.add(sky);
const povFill=new THREE.PointLight(0xffffff,0,8);scene.add(povFill);

const C=hex=>new THREE.Color(hex);
// the official logos (img folder), drawn into canvases so they can go on flags, boards and clothes
const LOGO={};function logoImg(src){if(!LOGO[src]){const i=new Image();i.src=src;LOGO[src]=i;}return LOGO[src];}
function logoTex(src,W,H,bg,pad=0.08){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),t=new THREE.CanvasTexture(cv);t.anisotropy=4;
  const draw=()=>{x.clearRect(0,0,W,H);if(bg){x.fillStyle=bg;x.fillRect(0,0,W,H);}const im=logoImg(src);if(!im.naturalWidth)return;
    const s=Math.min(W*(1-2*pad)/im.naturalWidth,H*(1-2*pad)/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);t.needsUpdate=true;};
  const im=logoImg(src);if(im.complete&&im.naturalWidth)draw();else{draw();im.addEventListener('load',draw);}return t;}
const logoMat=(src,W,H,bg,pad)=>new THREE.MeshLambertMaterial({map:logoTex(src,W,H,bg,pad),transparent:!bg,depthWrite:!!bg});
if(!THREE.GLTFLoader)throw new Error('The 3D engine did not load. Check your internet connection and reload.');
const manager=new THREE.LoadingManager();manager.onProgress=(u,l,t)=>{$('loadBar').style.width=Math.round(l/t*100)+'%';};
const loader=new THREE.GLTFLoader(manager),A={};
await Promise.all(Object.entries({snowB:'b_snow',gravB:'b_gravel',boat:'lifeboat',barrels:'r_barrels',pallet:'r_pallet',textiles:'r_textiles',ship:'sailship'}).map(([k,f])=>new Promise((res,rej)=>loader.load('models/'+f+'.json',g=>{A[k]=g;res();},undefined,()=>rej(new Error('Could not load model '+f))))));
// ---------- helpers ----------
const mats={},BOX=new THREE.BoxGeometry(1,1,1);
const mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
function box(p,w,h,d,c,x,y,z,cast=true){const m=new THREE.Mesh(BOX,c.isMaterial?c:mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m;}
function grp(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const lerpA=(a,b,t)=>{const d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t;};
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const GLYPHS={};function glyph(ch,col,bubble){const gk=ch+col+(bubble?1:0);if(GLYPHS[gk])return GLYPHS[gk];const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');
  if(bubble){x.fillStyle='#fff';x.strokeStyle='#26324d';x.lineWidth=9;x.beginPath();x.arc(64,64,52,0,7);x.fill();x.stroke();}
  else{x.strokeStyle='#fff';x.lineWidth=10;x.font='900 96px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.strokeText(ch,64,70);}
  x.fillStyle=col;x.font=(bubble?'900 72px':'900 96px')+' system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,64,bubble?68:70);
  return GLYPHS[gk]=new THREE.CanvasTexture(cv);}
const EMATS={};function emote(ch,col,through){const k=ch+col+(through?'T':'');const s=new THREE.Sprite(EMATS[k]||(EMATS[k]=new THREE.SpriteMaterial({map:glyph(ch,col,true),depthTest:!through,depthWrite:false,transparent:true})));s.scale.set(0.95,0.95,1);s.renderOrder=9;return s;}

function shadowAll(o){o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;const om=m.material;if(om.map)om.map.encoding=THREE.LinearEncoding;m.material=new THREE.MeshLambertMaterial({color:om.color.clone().convertLinearToSRGB(),map:om.map||null});}});return o;}
function fit(g,size,axis='y'){const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3());g.scale.multiplyScalar(size/s[axis]);return g;}
function prop(key,x,z,size,rot=0,axis='y'){const g=shadowAll(A[key].scene.clone(true));fit(g,size,axis);g.rotation.y=rot;g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g);g.position.set(x,-b.min.y,z);scene.add(g);return g;}

// ---------- block textures: soft snow and packed ice ----------
function blockTex(kind){const S=128,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),r=Math.random;
  if(kind==='snow'){x.fillStyle='#eef4fa';x.fillRect(0,0,S,S);
    for(let i=0;i<14;i++){const gx=r()*S,gy=r()*S,rr=14+r()*34,c=r()<.5?'rgba(178,203,228,.55)':'rgba(255,255,255,.8)';const g=x.createRadialGradient(gx,gy,0,gx,gy,rr);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(gx-rr,gy-rr,rr*2,rr*2);}
    for(let i=0;i<900;i++){x.fillStyle=r()<.5?'rgba(170,198,224,.5)':'rgba(255,255,255,.95)';x.fillRect(r()*S,r()*S,1+r()*1.5,1+r()*1.5);}
    for(let i=0;i<22;i++){const sx=r()*S,sy=r()*S;x.fillStyle='#fff';x.fillRect(sx-1,sy,3,1);x.fillRect(sx,sy-1,1,3);}
    x.strokeStyle='rgba(120,150,182,.55)';x.lineWidth=5;x.strokeRect(2.5,2.5,S-5,S-5);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.beginPath();x.moveTo(6,S-6);x.lineTo(6,6);x.lineTo(S-6,6);x.stroke();}
  else{// packed ice: Minecraft-like pixel block, cool blue with white fracture streaks
    const P=16,q=S/P;const pal=['#7fb6e6','#8cc2ee','#9acbf2','#a9d4f5','#b9ddf7'];
    for(let i=0;i<P;i++)for(let j=0;j<P;j++){x.fillStyle=pal[(r()*pal.length)|0];x.fillRect(i*q,j*q,q,q);}
    x.fillStyle='rgba(235,247,255,.95)';
    for(let k=0;k<3;k++){let a=(r()*P)|0,b=(r()*P)|0;const dx=r()<.5?1:-1;for(let n=0;n<6+r()*6;n++){x.fillRect(a*q,b*q,q,q);a+=dx;b+=r()<.6?1:0;if(a<0||a>=P||b>=P)break;}}
    x.fillStyle='rgba(255,255,255,.9)';for(let k=0;k<5;k++)x.fillRect(((r()*P)|0)*q,((r()*P)|0)*q,q,q);
    x.fillStyle='rgba(60,110,168,.75)';x.fillRect(0,0,S,q*0.75);x.fillRect(0,S-q*0.75,S,q*0.75);x.fillRect(0,0,q*0.75,S);x.fillRect(S-q*0.75,0,q*0.75,S);}
  const t=new THREE.CanvasTexture(cv);if(kind==='ice'){t.magFilter=THREE.NearestFilter;}t.anisotropy=4;return t;}
// ---------- KayKit blocks, instanced ----------
function blockKit(key){let geo,map;A[key].scene.traverse(o=>{if(o.isMesh&&!geo){geo=o.geometry.clone();map=o.material.map;}});
  geo.computeBoundingBox();const bb=geo.boundingBox,c=bb.getCenter(new THREE.Vector3()),s=bb.getSize(new THREE.Vector3());
  geo.translate(-c.x,-c.y,-c.z);geo.scale(1/s.x,1/s.y,1/s.z);if(map)map.encoding=THREE.LinearEncoding;return {geo,mat:new THREE.MeshLambertMaterial({map}),list:[]};}
const UBOX=new THREE.BoxGeometry(1,1,1);
const BK={snow:{geo:UBOX,mat:new THREE.MeshLambertMaterial({map:blockTex('snow')}),list:[],tint:0.05},grav:blockKit('gravB'),
  ice:{geo:UBOX,mat:new THREE.MeshPhongMaterial({map:blockTex('ice'),shininess:110,specular:0xcfe8ff,emissive:0x163a5c,emissiveIntensity:0.55}),list:[],tint:0.12}};
// the inside of the ice tunnel: same ice, barely glowing, so the cave reads dark
BK.iceD={geo:UBOX,mat:new THREE.MeshPhongMaterial({map:BK.ice.mat.map,shininess:60,specular:0x4a6a8c,emissive:0x07121f,emissiveIntensity:0.4}),list:[],tint:0.1};
const blk=(k,x,y,z,s,ry=0,shade=null)=>BK[k].list.push([x,y,z,s,ry,shade]);
function bakeBlocks(){const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  for(const k in BK){const K=BK[k];const im=new THREE.InstancedMesh(K.geo,K.mat,K.list.length);
    K.list.forEach(([x,y,z,s,ry,sh],i)=>{q.setFromEuler(e.set(0,ry,0));m4.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(s,s,s));im.setMatrixAt(i,m4);if(K.tint||sh!=null){const v=(sh!=null?sh:1)*(1-(K.tint||0)+Math.random()*(K.tint||0)*1.4);im.setColorAt(i,new THREE.Color(v,v,v*1.04));}});
    im.castShadow=!LITE;im.receiveShadow=true;scene.add(im);
    const ol=new THREE.InstancedMesh(K.geo,new THREE.MeshBasicMaterial({color:k==='ice'?0x1c3f66:k==='iceD'?0x0a1526:0x2a3650,side:THREE.BackSide}),K.list.length);
    K.list.forEach(([x,y,z,sz,ry],i)=>{q.setFromEuler(e.set(0,ry,0));const o=sz+0.07;m4.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(o,o,o));ol.setMatrixAt(i,m4);});scene.add(ol);}}

// ---------- many coloured boxes merged into one mesh (for moving things like the ship) ----------
function mergeBoxes(list){const base=new THREE.BoxGeometry(1,1,1).toNonIndexed(),bp=base.attributes.position.array,bn=base.attributes.normal.array,n=bp.length/3;
  const pos=new Float32Array(list.length*bp.length),nor=new Float32Array(pos.length),col=new Float32Array(pos.length);
  const m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),t=new THREE.Vector3(),q=new THREE.Quaternion(),eu=new THREE.Euler(),sc=new THREE.Vector3();
  list.forEach(([w,h,d,c,x,y,z,ry=0,rz=0],i)=>{q.setFromEuler(eu.set(0,ry,rz));m.compose(t.set(x,y,z),q,sc.set(w,h,d));nm.getNormalMatrix(m);const cc=new THREE.Color(c);
    for(let j=0;j<n;j++){const o=(i*n+j)*3;v.fromArray(bp,j*3).applyMatrix4(m);pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;v.fromArray(bn,j*3).applyMatrix3(nm).normalize();nor[o]=v.x;nor[o+1]=v.y;nor[o+2]=v.z;col[o]=cc.r;col[o+1]=cc.g;col[o+2]=cc.b;}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));mesh.castShadow=true;mesh.receiveShadow=true;return mesh;}
// ---------- static scenery merged ----------
const STATIC=[];
function sb(w,h,d,c,x,y,z,cast=true){const e={w,h,d,c,x,y,z,cast,rotation:{x:0,y:0,z:0}};STATIC.push(e);return e;}
function bake(){
  for(const cast of[true,false]){const list=STATIC.filter(e=>e.cast===cast);if(!list.length)continue;
    const base=new THREE.BoxGeometry(1,1,1).toNonIndexed(),bp=base.attributes.position.array,bn=base.attributes.normal.array,n=bp.length/3;
    const pos=new Float32Array(list.length*bp.length),nor=new Float32Array(pos.length),col=new Float32Array(pos.length);
    const m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),t=new THREE.Vector3(),q=new THREE.Quaternion(),eu=new THREE.Euler(),sc=new THREE.Vector3();
    list.forEach((e,i)=>{eu.set(e.rotation.x,e.rotation.y,e.rotation.z);q.setFromEuler(eu);m.compose(t.set(e.x,e.y,e.z),q,sc.set(e.w,e.h,e.d));nm.getNormalMatrix(m);const cc=C(e.c);
      for(let j=0;j<n;j++){const o=(i*n+j)*3;v.fromArray(bp,j*3).applyMatrix4(m);pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;v.fromArray(bn,j*3).applyMatrix3(nm).normalize();nor[o]=v.x;nor[o+1]=v.y;nor[o+2]=v.z;col[o]=cc.r;col[o+1]=cc.g;col[o+2]=cc.b;}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);}
}

function snowTex(){const S=512,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');
  x.fillStyle='#e9f1f8';x.fillRect(0,0,S,S);
  for(let i=0;i<70;i++){const gx=rnd()*S,gy=rnd()*S,r=24+rnd()*80,c=rnd()<.5?'rgba(184,207,230,.7)':'rgba(255,255,255,.75)';
    for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const g=x.createRadialGradient(gx+ox,gy+oy,0,gx+ox,gy+oy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(gx+ox-r,gy+oy-r,r*2,r*2);}}
  for(let i=0;i<6000;i++){x.fillStyle=rnd()<.55?'rgba(176,202,226,.5)':'rgba(255,255,255,.95)';x.fillRect(rnd()*S,rnd()*S,1+rnd()*1.6,1+rnd()*1.6);}
  for(let i=0;i<160;i++){const sx=rnd()*S,sy=rnd()*S;x.fillStyle='#fff';x.fillRect(sx-1,sy,3,1);x.fillRect(sx,sy-1,1,3);}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,9);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;}

// ======================================================================
// THE WORLD: one big voxel heightfield (plateau, ice arch, cliff trail, valley, bay)
// ======================================================================
const GX0=-300,GZ0=-150,NX=440,NZ=300,H2=new Int16Array(NX*NZ),MAT=new Uint8Array(NX*NZ),MTN=new Uint8Array(NX*NZ);
const hsh=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967295;};
function vnoise(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const fbm=(x,z)=>vnoise(x,z)*0.55+vnoise(x*2.07,z*2.07)*0.28+vnoise(x*4.3,z*4.3)*0.17;
const zc=x=>4+Math.sin(x*0.045)*5;               // centre line of the plateau corridor
const cliffY=x=>(x+18)*30/22;                     // the cliff drops 30 blocks into the valley
// the hill down from the ice arch is not a flat ramp: big swells, gullies running downhill and small lumps, fading out at the
// top and the bottom so it still meets the plateau and the valley floor (the slide's ice path keeps its own heights)
const cliffNat=(x,z)=>{const u=Math.max(0,Math.min(1,(x+40)/22)),tp=Math.sin(Math.PI*u),tb=Math.sin(Math.PI*Math.min(1,u*1.25));
  return cliffY(x)+tp*((fbm(x*0.05+3,z*0.05+9)-0.5)*8+(fbm(x*0.03+11,z*0.13+2)-0.5)*9)+tb*(fbm(x*0.17+5,z*0.17+1)-0.5)*1.6;};
const GY=-30;                                      // valley floor
const IG={x:-92,z:-26},IGR=7.0;                    // the Great Emperor's igloo
const POND={x:-70,z:36,r:12.5,hole:9},HUD={x:-150,z:-18},CRE={x:-125,z:45},HILL={x:-106,z:62},BAYX=-178,BAYZ=22;
const DOCK={x0:94.5,x1:108.6,z:0},WAKE={x:60,z:6},AZ=4;   // AZ: centre of the ice arch tunnel
// the switchback trail down the cliff: [x, height, z]
const TRAIL=[[-12,0,2],[-18.4,-0.5,4],[-23.5,-7.5,50],[-24.6,-9,54],[-29.7,-16,-12],[-30.8,-17.5,-16],[-36,-24.6,44],[-37.2,-26.2,48],[-40.8,-30,20],[-50,-30,13]];
const TSEG=[];let TLEN=0;
for(let i=0;i<TRAIL.length-1;i++){const [ax,ah,az]=TRAIL[i],[bx,bh,bz]=TRAIL[i+1],L=Math.hypot(bx-ax,bz-az);TSEG.push({ax,az,ah,bx,bz,bh,L,s0:TLEN});TLEN+=L;}
function trailNear(x,z){let best=1e9,h=0,s=0;for(const g of TSEG){const dx=g.bx-g.ax,dz=g.bz-g.az;let t=((x-g.ax)*dx+(z-g.az)*dz)/(g.L*g.L);t=t<0?0:t>1?1:t;
  const d=Math.hypot(x-g.ax-dx*t,z-g.az-dz*t);if(d<best){best=d;h=g.ah+(g.bh-g.ah)*t;s=g.s0+g.L*t;}}return {d:best,h,s};}
function trailPt(s){s=Math.max(0,s);for(const g of TSEG){if(s<=g.s0+g.L){const t=(s-g.s0)/g.L;return {x:g.ax+(g.bx-g.ax)*t,z:g.az+(g.bz-g.az)*t,a:Math.atan2(g.bx-g.ax,g.bz-g.az)};}}
  const g=TSEG[TSEG.length-1];return {x:g.bx,z:g.bz,a:Math.atan2(g.bx-g.ax,g.bz-g.az)};}

// ---- the valley: a bowl ringed by rounded hills, with ice caps behind them ----
const VC={x:-140,z:0,rx:105,rz:95};
function ringAt(x,z){const dx=(x-VC.x)/VC.rx,dz=(z-VC.z)/VC.rz,e=Math.hypot(dx,dz);if(e<0.78)return null;const th=Math.atan2(dz,dx),c=Math.cos(th);
  const w=Math.min(1,Math.max(0,(0.85-c)/0.3));if(w<=0)return null;
  const crest=15+7*Math.sin(3*th+1)+4*Math.sin(7*th+2)+(fbm(x*0.03,z*0.03)-0.5)*6;let h,ice=false;
  if(e<1.03){const t=Math.max(0,(e-0.8)/0.23);h=crest*(1-Math.cos(Math.PI*Math.min(1,t)))/2;}
  else if(e<1.1)h=crest*(1-0.2*Math.sin(Math.PI*(e-1.03)/0.07));
  else{h=crest+16+Math.min(18,(e-1.1)*80)+(fbm(x*0.02+7,z*0.02)-0.5)*6;ice=true;}
  return {h:-30+h*w,ice:ice&&w>0.35,e};}
// ---- the penguin town ----
const PLAZA={x:-92,z:8};
const HOUSES=[[-74,-40,'igloo',2.2],[-86,-54,'igloo',0.4],[-101,-50,'igloo',1.4],[-60,-28,'cabin',0.3],[-110,-34,'block',0],[-168,-44,'cabin',1.2],[-182,-56,'igloo',0.9],
  [-190,-22,'cabin',1.6],[-172,-5,'block',0],[-158,44,'igloo',3.6],[-146,62,'cabin',2.6],[-128,72,'igloo',3.0],[-86,52,'cabin',2.2],[-100,30,'igloo',2.9]];
const STALLS=[['FRESH FISH',0xe4572e,0xfff3e0,'fish'],['KRILL SOUP',0x3a86ff,0xffffff,'soup'],['PEBBLES',0x5a8f3a,0xf3f0e0,'pebble'],['WRECK FINDS',0x8a5a36,0xf2b134,'crate'],['ICE ART',0x2f8f83,0xe0f7ff,'ice'],['SHELLS',0xf28cb1,0xffffff,'shell']]
  .map((d,k)=>{const a=k/6*Math.PI*2+0.5,x=PLAZA.x+Math.cos(a)*10.5,z=PLAZA.z+Math.sin(a)*10.5;return {name:d[0],c1:d[1],c2:d[2],goods:d[3],x,z,rot:Math.atan2(PLAZA.x-x,PLAZA.z-z)};});
const CHOIR={x:-112,z:-8},BALL={x:-138,z:24},BUILD={x:-120,z:-48},ICEPILE={x:-128,z:-55};
const NODES={T:[-50,13],P:[-92,8],R:[-79,-15],G:[IG.x+IGR+3.2,IG.z],Pd:[-82,30],C:[-116,38],Hd:[-130,-12],F:[-160,22],B:[-172,52],W:[-114,-64],I1:[-88,-44],L:[-194,-34],
  Wk:[-150,64],Cs:[-118,-42],H8:[-186,-16],H9:[-168,-3],H10:[-158,38],H12:[-128,66],H13:[-86,46],H14:[-100,24],H4:[-64,-26],H6:[-166,-38],H7:[-178,-50],S:[-136,20],Ch:[-110,-4]};
const EDGES=[['T','P'],['T','R'],['R','G'],['P','R'],['P','Pd'],['Pd','H13'],['P','H14'],['P','C'],['C','H12'],['C','S'],['S','F'],['F','H10'],['F','B'],['P','Ch'],['Ch','Hd'],['Hd','F'],
  ['Hd','H6'],['H6','H7'],['H6','L'],['L','H8'],['H8','H9'],['H9','F'],['Hd','Cs'],['Cs','W'],['Cs','I1'],['I1','G'],['R','H4'],['Wk','H12'],['C','Wk']];
// every road bends a little, like a path that was walked into being
const ROADS=EDGES.map(([a,b],i)=>{const A=NODES[a],B=NODES[b],mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2,L=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,o=(hsh(i,7)-0.5)*Math.min(8,L*0.18);
  return {a,b,pts:[A,[mx+nx*o,mz+nz*o],B],L};});
// Fin's fishing grounds: a flat shelf cut into the hills on the far (west) shore of the bay's long arm, well away from the glacier
// and the fallen icicle. The hills slope down to it gently and its east edge runs along the water.
// OLDFLAT: the lump of hill that used to stick out into the bay's west side stays a wide, flat shore.
const FISHG={x0:-262,x1:-236.2,z0:52,z1:76,M:13,
  fin:[-241.2,64.2,Math.PI/2],net:[-236.4,64.2],fishers:[[-241.6,56.4,Math.PI/2-0.15],[-241.2,59.0,Math.PI/2+0.1]],   // set back from the edge so they don't block the fishing spots
  
  spots:[[-237,55.2],[-237,58.8],[-237,62.4],[-237,66.0],[-237,69.6],[-237,73.2]]},OLDFLAT={x0:-246,x1:-215,z0:14,z1:40,M:20};   // spots: points on the shelf's edge, each moved out into the water a little
FISHG.wet=(x,z,into)=>{let n=0;while(gH(x,z)>-30.7&&n++<120)x+=0.25;return x+(into||2.4);};   // from a point on the east edge, out into the water
// the road out of the valley: from the road's end by the little igloo, up through a pass in the hills to a closed gate
// (the way to new lands, coming soon). It climbs gently, cut into the hillside.
const ROADOUT=[[-194,-34,-30],[-207,-30.5,-30],[-224,-33,-29],[-240,-40,-25],[-255,-47,-20.5],[-269,-52,-16.5]];
function roadOutAt(x,z){let best={d:1e9,h:-30,s:0},acc=0;for(let i=0;i<ROADOUT.length-1;i++){const [ax,az,ah]=ROADOUT[i],[bx,bz,bh]=ROADOUT[i+1],dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),
    u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(L*L))),d=Math.hypot(x-(ax+dx*u),z-(az+dz*u));if(d<best.d)best={d,h:ah+(bh-ah)*u,s:acc+L*u};acc+=L;}return best;}
ROADOUT.gate=(()=>{const [ax,az]=ROADOUT[ROADOUT.length-2],[bx,bz,bh]=ROADOUT[ROADOUT.length-1],u=0.72;return {x:ax+(bx-ax)*u,z:az+(bz-az)*u,ry:Math.atan2(bx-ax,bz-az)};})();
// the bigger bay: the old fishing shore west of the bay and the land north of it are open water now. On the west the water
// stops short of the hills, leaving a strip of shore for the path to Fin's fishing grounds; on the east it stops at the colony.
// the long arm of the bay south of the fishing grounds: a straight channel past the glacier that widens into a mouth on the sea
const sst01=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
const armW=z=>-235-Math.max(0,z-95)*0.45-(z>95?(fbm(z*0.08,21)-0.5)*3:0),armE=z=>-197+Math.max(0,z-100)*0.45+(z>100?(fbm(z*0.08,23)-0.5)*3:0);
function armIn(x,z){return z>40&&x>armW(z)&&x<armE(z);}
function bayMore(x,z){const nW=-243.6+(fbm(z*0.13,11)-0.5)*1.6,nN=5+(fbm(x*0.12,7)-0.5)*3,nT=-10+(fbm(x*0.14,13)-0.5)*2.4,nE=-182+(fbm(z*0.12,9)-0.5)*2.2;
  if(x>nW&&x<-204&&z>nN&&z<50.5)return true;            // the old fishing shore and the ridge south of it
  if(x>=-206&&x<nE&&z>nT&&z<24)return true;               // the land north of the bay, up to the shore in front of the cabin
  return false;}
// the path to Fin's fishing grounds: it leaves the road out of the valley and runs along the foot of the west hills to the shelf
const FPATH=[[-205,-31],[-221,-20],[-236,-8],[-246.6,4],[-248,20],[-247.6,36],[-246.6,47],[-244,55.5]];
function fpathAt(x,z){let best={d:1e9,s:0},acc=0;for(let i=0;i<FPATH.length-1;i++){const [ax,az]=FPATH[i],[bx,bz]=FPATH[i+1],dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),
    u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(L*L))),d=Math.hypot(x-(ax+dx*u),z-(az+dz*u));if(d<best.d)best={d,s:acc+L*u};acc+=L;}return best;}
function flatK(F,x,z){const dx=Math.max(F.x0-x,0,x-F.x1),dz=Math.max(F.z0-z,0,z-F.z1),w=Math.max(0,1-Math.hypot(dx,dz)/F.M);return w*w*(3-2*w);}
function fishFlat(x,z){return Math.max(flatK(FISHG,x,z),flatK(OLDFLAT,x,z));}
const FLAT=[[PLAZA.x,PLAZA.z,15],[CHOIR.x,CHOIR.z,6],[BALL.x,BALL.z,10],[BUILD.x,BUILD.z,7],...HOUSES.map(([x,z])=>[x,z,5.5]),...Object.values(NODES).map(([x,z])=>[x,z,3])];
let mtn=0;
function terrainAt(x,z){
  let h,m=0;mtn=0;
  if(x>-18){h=0;
    const hw=x>70?30:13+9*sst01((x+6)/8),d=Math.abs(z-zc(x))-hw;   // the corridor widens smoothly past the arch (no step in the hills)
    if(x>97)h=-4;
    // near the arch the hills come down to the top of the slide instead of ending in a sheer wall over it
    else if(d>0){h=(Math.min(42,d*1.6)+fbm(x*0.05,z*0.05)*18*Math.min(1,d/8))*(x<4?sst01((x+18)/22):1);if(d>2.5&&x>4)mtn=1;}
    else if(!(x>85||(x>-14&&x<10)||Math.hypot(x-WAKE.x,z-WAKE.z)<8))h=(fbm(x*0.11+3,z*0.11)-0.5)*1.1*Math.min(1,Math.max(0,(-d-3)/6));
  }else if(x>-40){h=cliffNat(x,z);}
  else{h=-30+(fbm(x*0.035,z*0.035)-0.5)*1.4;
    if(Math.hypot(x-IG.x,z-IG.z)<18||Math.hypot(x-HUD.x,z-HUD.z)<20||Math.hypot(x-CRE.x,z-CRE.z)<14||x>-60)h=-30;
    for(const [fx,fz,fr] of FLAT)if(Math.abs(x-fx)<fr&&Math.abs(z-fz)<fr&&Math.hypot(x-fx,z-fz)<fr){h=-30;break;}
    const dh=Math.hypot(x-HILL.x,z-HILL.z);if(dh<13)h=Math.max(h,-30+5.5*(1-dh/13));
    const dp=Math.hypot(x-POND.x,z-POND.z);if(dp<POND.r){h=dp<POND.hole?-32:-30.5;m=1;}
    const ee=Math.hypot((x-VC.x)/VC.rx,(z-VC.z)/VC.rz);
    if((x<BAYX+(fbm(z*0.1,1)-0.5)*4&&z>BAYZ+(fbm(x*0.1,2)-0.5)*4&&ee<0.97)||armIn(x,z))h=-34;
    for(const [rx,rz,rh] of [[-200,-40,3],[-196,-44,2],[-204,-36,1.5],[-150,24,1]]){if(Math.hypot(x-rx,z-rz)<2.4)h=Math.max(h,-30+rh);}
  }
  if(x<-18&&!armIn(x,z)){const r=ringAt(x,z);if(r&&r.h>h){h=r.h;m=r.ice?3:0;if(r.ice)mtn=1;}}
  // past the glacier the long arm of the bay runs out to the open sea: its sides are slopes now, not sheer walls,
  // and the hills slope down to the sea at the south edge of the world
  if(x<-118&&z>74&&!armIn(x,z)){const n=(fbm(x*0.09,z*0.09)-0.5)*3,dW=armW(z)-x,dE=x-armE(z),h0=h;
    if(dW>0)h=h-(h-Math.min(h,-33.4+dW*0.85+n))*sst01((z-78)/12);
    if(dE>0)h=h-(h-Math.min(h,-33.4+dE*0.85+n))*sst01((z-94)/10);
    if(z>104)h=h-(h-Math.min(h,-33.4+(149-z)*0.9+n))*sst01((-118-x)/22);
    if(h<h0-2){if(m===3)m=0;}}
  if(x<-186&&x>-290&&z>-75&&z<-15){const t=roadOutAt(x,z);if(t.d<14){const hh=t.h+Math.max(0,t.d-3.4)*1.5;if(h>hh)h=hh;if(t.d<3.4){mtn=0;if(m===3)m=0;}if(t.d<2.1&&Math.abs(h-t.h)<0.6)m=4;}}   // the road out of the valley
  if(x<-190&&x>-280&&z>-10&&z<92&&h>-30){const k=fishFlat(x,z);if(k>0){h=-30+(h+30)*(1-k);if(k>0.55){m=0;mtn=0;}}}   // Fin's fishing grounds
  if(x<-196&&x>-262&&z>-40&&z<60){const t=fpathAt(x,z);if(t.d<12){const hh=-30+Math.max(0,t.d-3.2)*1.4;if(h>hh)h=hh;if(t.d<3.2){mtn=0;if(m===3)m=0;}if(t.d<2.1&&Math.abs(h+30)<0.6)m=4;}}   // the path to the fishing grounds
  if(x<-178&&x>-252&&z>-16&&z<52&&bayMore(x,z)){h=-34;m=0;mtn=0;}   // the bigger bay
  return [h,m];
}
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=GX0+i+0.5,z=GZ0+j+0.5;let [h,m]=terrainAt(x,z),onT=false;
  // the path down the cliff is polished ice now: the chicks (and you) slide down it
  if(x>-42&&x<-10){const t=trailNear(x,z);if(t.d<1.9){h=t.h;m=1;onT=true;}else if(t.d<6&&x>-40)h=t.h+(h-t.h)*sst01((t.d-1.9)/4.1);}   // soft banks beside the path
  H2[j*NX+i]=Math.round(h*2);MAT[j*NX+i]=m;MTN[j*NX+i]=mtn&&!onT?1:0;}
// paint the penguins' roads onto the valley floor
for(const rd of ROADS)for(let s=0;s<2;s++){const [ax,az]=rd.pts[s],[bx,bz]=rd.pts[s+1],L=Math.hypot(bx-ax,bz-az);
  for(let x=Math.floor(Math.min(ax,bx)-2);x<=Math.max(ax,bx)+2;x++)for(let z=Math.floor(Math.min(az,bz)-2);z<=Math.max(az,bz)+2;z++){
    let t=((x+0.5-ax)*(bx-ax)+(z+0.5-az)*(bz-az))/(L*L);t=t<0?0:t>1?1:t;if(Math.hypot(x+0.5-ax-(bx-ax)*t,z+0.5-az-(bz-az)*t)>1.6)continue;
    const i=x-GX0,j=z-GZ0;if(i<0||j<0||i>=NX||j>=NZ)continue;const k=j*NX+i;if(MAT[k]===0&&H2[k]>=-61&&H2[k]<=-59)MAT[k]=4;}}
// boulders poking out of the snow on the hill below the ice arch, kept clear of the slide's path
for(let k=0;k<70;k++){const x=-38.5+hsh(k,31)*19,z=-62+hsh(k,37)*130;if(trailNear(x,z).d<4.5)continue;const g=gH(x,z);if(Math.abs(g-cliffNat(x,z))>1.2)continue;
  const n=1+((hsh(k,41)*3)|0);for(let q=0;q<n;q++){const sz=0.8+hsh(k*5+q,43)*0.8,ox=(hsh(k*7+q,47)-0.5)*1.6,oz=(hsh(k*11+q,53)-0.5)*1.6;
    blk('grav',x+ox,gH(x+ox,z+oz)+sz*0.3,z+oz,sz,hsh(k+q,59)*3);if(q===0&&hsh(k,61)>0.5)blk('snow',x+ox,gH(x+ox,z+oz)+sz*0.8+0.12,z+oz,sz*0.7);}}
// far-off mountain slopes are built from 2x2 blocks: same look from the trail, far less geometry
for(let j=0;j+1<NZ;j+=2)for(let i=0;i+1<NX;i+=2){const k=j*NX+i,ks=[k,k+1,k+NX,k+NX+1];if(!ks.every(q=>MTN[q]))continue;
  let h=-1e9;for(const q of ks)h=Math.max(h,H2[q]);h=Math.round(h/2)*2;for(const q of ks)H2[q]=h;}
function gH(x,z){const i=Math.floor(x-GX0),j=Math.floor(z-GZ0);if(i<0||j<0||i>=NX||j>=NZ)return -40;return H2[j*NX+i]*0.5;}
function groundY(x,z){if(x>DOCK.x0&&x<DOCK.x1&&Math.abs(z-DOCK.z)<1.35)return 0.2;return gH(x,z);}

// ---------- terrain textures: soft snow on top, blocky packed snow and stone on the sides ----------
function pixTex(draw,size=16){const cv=document.createElement('canvas');cv.width=cv.height=size*4;const x=cv.getContext('2d');
  const px=(c,a,b,w=1,hh=1)=>{x.fillStyle=c;x.fillRect(a*4,b*4,w*4,hh*4);};draw(px,Math.random,size);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.anisotropy=4;return t;}
const pick=(a,r)=>a[(r()*a.length)|0];
const TEXR={
  rock:pixTex((px,r,S)=>{for(let i=0;i<S;i++)for(let j=0;j<S;j++)px(pick(['#7f8ca2','#76839a','#8a97ab','#6e7b91','#8592a6'],r),i,j);
    for(let k=0;k<5;k++){let a=(r()*S)|0,b=(r()*S)|0;for(let n=0;n<4;n++){px('#5f6b80',a,b);a+=r()<.5?1:-1;b+=1;}}
    for(let k=0;k<7;k++)px(pick(['#dfe9f4','#f3f8fc'],r),(r()*S)|0,(r()*S)|0);}),
  cap:pixTex((px,r,S)=>{for(let i=0;i<S;i++)for(let j=0;j<S;j++)px(pick(['#c3d2e3','#bccbdd','#cbd8e7','#b4c4d8'],r),i,j);
    for(let i=0;i<S;i++){const dd=3+((r()*3)|0);for(let j=0;j<dd;j++)px(j<2?'#ffffff':pick(['#f4f8fc','#e8f0f8'],r),i,j);}}),
  path:pixTex((px,r,S)=>{for(let i=0;i<S;i++)for(let j=0;j<S;j++)px(pick(['#c9d6e4','#c2d0df','#d0dce8','#bccbdb'],r),i,j);
    for(let k=0;k<6;k++)px('#a9bacd',(r()*S)|0,(r()*S)|0);}),
  ice:pixTex((px,r,S)=>{for(let i=0;i<S;i++)for(let j=0;j<S;j++)px(pick(['#9ccdf0','#a9d6f3','#b6ddf6','#92c5ea'],r),i,j);
    for(let k=0;k<3;k++){let a=(r()*S)|0,b=(r()*S)|0;for(let n=0;n<7;n++){px('#e6f5ff',a,b);a+=1;b+=r()<.5?1:0;if(a>=S||b>=S)break;}}})
};
TEXR.road=pixTex((px,r,S)=>{for(let i=0;i<S;i++)for(let j=0;j<S;j++)px(pick(['#8f9aa8','#97a2af','#8a95a3'],r),i,j);
  for(let bx=0;bx<S;bx+=4)for(let by=0;by<S;by+=4){const o=(by/4)%2?2:0,c=pick(['#a7b1bd','#b3bcc7','#9ca7b4','#aab4c0'],r);px(c,(bx+o)%S,by,3,3);px('#6f7a88',(bx+o)%S,by+2,3,1);px('#c4ccd6',(bx+o)%S,by,3,1);}});
TEXR.iceside=pixTex((px,r,S)=>{for(let i=0;i<S;i++){const base=pick(['#8fc3ea','#9ccdf0','#86bbe4'],r);for(let j=0;j<S;j++)px(r()<.82?base:pick(['#b9def7','#7aaedb'],r),i,j);}
  for(let k=0;k<4;k++){const a=(r()*S)|0;for(let j=0;j<S;j++)if(r()<.7)px('#d8efff',a,j);}});
const glacierTex=(()=>{const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');x.fillStyle='#eef7fd';x.fillRect(0,0,S,S);
  for(let i=0;i<40;i++){const gx=Math.random()*S,gy=Math.random()*S,rr=20+Math.random()*60,g=x.createRadialGradient(gx,gy,0,gx,gy,rr);g.addColorStop(0,Math.random()<.5?'rgba(190,225,245,.6)':'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(gx-rr,gy-rr,rr*2,rr*2);}
  x.strokeStyle='rgba(110,170,215,.55)';x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();let px=Math.random()*S,py=Math.random()*S;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(Math.random()-.5)*60;py+=Math.random()*30;x.lineTo(px,py);}x.stroke();}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
const topTex=snowTex();topTex.repeat.set(1,1);
const TMAT={top:new THREE.MeshLambertMaterial({map:topTex,vertexColors:true}),ice:new THREE.MeshPhongMaterial({map:TEXR.ice,shininess:90,specular:0xcfe8ff,vertexColors:true}),
  path:new THREE.MeshLambertMaterial({map:TEXR.path,vertexColors:true}),road:new THREE.MeshLambertMaterial({map:TEXR.road,vertexColors:true}),glacier:new THREE.MeshLambertMaterial({map:glacierTex,vertexColors:true,emissive:0x34506a}),iceside:new THREE.MeshPhongMaterial({map:TEXR.iceside,vertexColors:true,shininess:70,specular:0xbfe3ff,emissive:0x2a4d72}),cap:new THREE.MeshLambertMaterial({map:TEXR.cap,vertexColors:true,emissive:0x5f6f8c}),rock:new THREE.MeshLambertMaterial({map:TEXR.rock,vertexColors:true,emissive:0x586884})};
(function buildTerrain(){
  const G={},CH=110;
  const grow=(a,n)=>{if(n<=a.length)return a;const b=new a.constructor(Math.max(n,a.length*2));b.set(a);return b;};
  const quad=(k,v,nr,uv,cl)=>{const key=k+'|'+Math.floor((v[0][0]-GX0)/CH)+'|'+Math.floor((v[0][2]-GZ0)/CH);
    const g=G[key]||(G[key]={k,vc:0,ic:0,p:new Float32Array(3072),n:new Float32Array(3072),u:new Float32Array(2048),c:new Float32Array(3072),ix:new Uint32Array(1536)});
    const o=g.vc;g.p=grow(g.p,(o+4)*3);g.n=grow(g.n,(o+4)*3);g.c=grow(g.c,(o+4)*3);g.u=grow(g.u,(o+4)*2);g.ix=grow(g.ix,g.ic+6);
    for(let q=0;q<4;q++){const a=(o+q)*3;g.p[a]=v[q][0];g.p[a+1]=v[q][1];g.p[a+2]=v[q][2];g.n[a]=nr[0];g.n[a+1]=nr[1];g.n[a+2]=nr[2];const c=cl[q];g.c[a]=c*0.97;g.c[a+1]=c*0.99;g.c[a+2]=c;g.u[(o+q)*2]=uv[q][0];g.u[(o+q)*2+1]=uv[q][1];}
    g.ix.set([o,o+1,o+2,o,o+2,o+3],g.ic);g.ic+=6;g.vc+=4;};
  const TK=['top','ice','path','glacier','road'],SC=1/7;
  const done=new Uint8Array(NX*NZ);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(done[k])continue;const h=H2[k],m=MAT[k];
    let w=1;while(i+w<NX&&w<40&&!done[k+w]&&H2[k+w]===h&&MAT[k+w]===m)w++;
    let d=1;outer:while(j+d<NZ&&d<40){for(let q=0;q<w;q++){const kk=(j+d)*NX+i+q;if(done[kk]||H2[kk]!==h||MAT[kk]!==m)break outer;}d++;}
    for(let a=0;a<d;a++)for(let q=0;q<w;q++)done[(j+a)*NX+i+q]=1;
    const x0=GX0+i,z0=GZ0+j,x1=x0+w,z1=z0+d,y=h/2,s=m===0?SC:m===3?1/12:1;
    quad(TK[m],[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],[0,1,0],[[x0*s,-z0*s],[x0*s,-z1*s],[x1*s,-z1*s],[x1*s,-z0*s]],[1,1,1,1]);}
  const shade=(yt,y)=>1-0.22*Math.min(1,(yt-y)/18);
  // a vertical face from yb to yt; the top block of every drop gets the snowy cap texture
  function wall(dir,F,a0,a1,yb,yt,m){const cb=m===3?yb:Math.max(yb,yt-1);
    const seg=(k,lo,hi,vOff)=>{let v,nr;const uvs=[];
      if(dir===0){v=[[F,lo,a0],[F,hi,a0],[F,hi,a1],[F,lo,a1]];nr=[1,0,0];}
      else if(dir===1){v=[[F,lo,a1],[F,hi,a1],[F,hi,a0],[F,lo,a0]];nr=[-1,0,0];}
      else if(dir===2){v=[[a1,lo,F],[a1,hi,F],[a0,hi,F],[a0,lo,F]];nr=[0,0,1];}
      else{v=[[a0,lo,F],[a0,hi,F],[a1,hi,F],[a1,lo,F]];nr=[0,0,-1];}
      for(const p of v)uvs.push([dir<2?p[2]:p[0],p[1]-vOff]);
      quad(k,v,nr,uvs,v.map(p=>k==='cap'?1:shade(yt,p[1])));};
    if(m===3){seg('iceside',yb,yt,0);return;}
    seg('cap',cb,yt,yt-1);if(cb>yb)seg('rock',yb,cb,0);}
  const LOW=-120;
  for(let i=0;i<NX;i++)for(const [dir,di] of [[0,1],[1,-1]]){let j=0;while(j<NZ){const k=j*NX+i,h=H2[k],ni=i+di,hn=ni>=0&&ni<NX?H2[k+di]:LOW;
      if(hn>=h){j++;continue;}const mm=MAT[k]===3?3:0;let r=1;while(j+r<NZ&&H2[(j+r)*NX+i]===h&&(MAT[(j+r)*NX+i]===3?3:0)===mm&&(ni>=0&&ni<NX?H2[(j+r)*NX+ni]:LOW)===hn&&r<40)r++;
      wall(dir,GX0+i+(di>0?1:0),GZ0+j,GZ0+j+r,hn/2,h/2,mm);j+=r;}}
  for(let j=0;j<NZ;j++)for(const [dir,dj] of [[2,1],[3,-1]]){let i=0;while(i<NX){const k=j*NX+i,h=H2[k],nj=j+dj,hn=nj>=0&&nj<NZ?H2[nj*NX+i]:LOW;
      if(hn>=h){i++;continue;}const mm=MAT[k]===3?3:0;let r=1;while(i+r<NX&&H2[j*NX+i+r]===h&&(MAT[j*NX+i+r]===3?3:0)===mm&&(nj>=0&&nj<NZ?H2[nj*NX+i+r]:LOW)===hn&&r<40)r++;
      wall(dir,GZ0+j+(dj>0?1:0),GX0+i,GX0+i+r,hn/2,h/2,mm);i+=r;}}
  for(const k in G){const g=G[k];if(!g.vc)continue;const geo=new THREE.BufferGeometry(),n=g.vc;
    geo.setAttribute('position',new THREE.BufferAttribute(g.p.slice(0,n*3),3));geo.setAttribute('normal',new THREE.BufferAttribute(g.n.slice(0,n*3),3));
    geo.setAttribute('uv',new THREE.BufferAttribute(g.u.slice(0,n*2),2));geo.setAttribute('color',new THREE.BufferAttribute(g.c.slice(0,n*3),3));geo.setIndex(new THREE.BufferAttribute(g.ix.slice(0,g.ic),1));
    geo.computeBoundingSphere();const m=new THREE.Mesh(geo,TMAT[g.k]);m.receiveShadow=true;m.castShadow=false;scene.add(m);}
})();
// seas: the open ocean east of the dock and the bay down in the valley
const waterMat=new THREE.MeshPhongMaterial({color:0x2c618f,shininess:70,specular:0x9cc6e8,emissive:0x0b1f35});
{const a=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),waterMat);a.rotation.x=-Math.PI/2;a.position.set(97+2000,-0.6,0);scene.add(a);
 const b=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000),waterMat);b.rotation.x=-Math.PI/2;b.position.set(-40-2500,-30.6,0);scene.add(b);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.MeshLambertMaterial({color:0xdfe9f3}));f.rotation.x=-Math.PI/2;f.position.set(0,-42,0);scene.add(f);}
const floes=[];
[[112,-14,3],[125,9,2.2],[140,-3,3.4],[118,22,2],[150,15,2.6],[-200,60,3.4],[-215,85,2.6],[-190,110,4],[-225,48,2],[-208,128,3]].forEach(([x,z,s])=>{const y=x>0?-0.6:-30.6;const f=box(scene,s,0.35,s*0.7,0xf6fcff,x,y+0.05,z);f.rotation.y=rnd()*3;f.userData.y0=y+0.05;floes.push(f);});

// ---------- the ice ridge and its cave-mouth arch (Minecraft-style) ----------
const ICI=[];
{const RX0=-10;
  const topH=z=>9+Math.floor(fbm(z*0.27,4.2)*6)+(Math.abs(z-AZ)<9?2:0);
  const RL=16;const solid=(i,y,z)=>{if(i<0||i>RL||y<0||z<-22||z>30)return false;if(y>=topH(z))return false;
    const jag=(i===0||i===RL)?(hsh(z*7+i,y)-.5)*1.3:(hsh(z,y)-.5)*0.7;
    const hw=y<7?4.3-Math.pow(y/7,2)*3.7+jag:-1;if(Math.abs(z+0.5-AZ)<hw)return false;return true;};
  for(let i=0;i<=RL;i++)for(let z=-22;z<=30;z++)for(let y=0;y<17;y++){if(!solid(i,y,z))continue;
    if(solid(i-1,y,z)&&solid(i+1,y,z)&&solid(i,y+1,z)&&solid(i,y,z-1)&&solid(i,y,z+1)&&(y===0||solid(i,y-1,z)))continue;
    const inT=Math.abs(z+0.5-AZ)<6&&y<9,top=!solid(i,y+1,z);
    const deep=Math.min(i,RL-i)/(RL/2);
    blk(top?'snow':inT&&i>0&&i<RL?'iceD':'ice',RX0+i+0.5,y+0.5,z+0.5,1.0,0,inT&&!top?(i>0&&i<RL?0.26-0.18*deep:0.42):null);
    if(y>0&&!solid(i,y-1,z)&&rnd()<(inT?0.75:0.4))ICI.push([RX0+i+0.5+(rnd()-.5)*0.4,y,z+0.5+(rnd()-.5)*0.4,0.4+rnd()*(inT?1.4:0.9)]);}
  // big icicles hanging over both mouths of the arch
  for(const xm of[RX0+RL+1.4,-10.4])for(let z=AZ-5;z<=AZ+5;z+=0.7)if(rnd()<.8){const y=topH(Math.round(z))-0.2;ICI.push([xm,Math.min(y,8.2),z,0.6+rnd()*1.8]);}
  // a dark packed floor running the length of the tunnel
  sb(RL-0.4,0.04,7.2,0x2f3a4e,RX0+(RL+1)/2,0.02,AZ,false);}

// ---------- dock, ship, hut, luggage ----------
for(let i=0;i<20;i++)sb(0.68,0.16,2.6,i%2?0x8a5a36:0x7b4e2e,DOCK.x0+0.4+i*0.7,0.12,DOCK.z,true);
for(let i=0;i<8;i++)for(const sd of[-1.15,1.15])sb(0.22,4.6,0.22,0x5d3b22,96+i*1.7,-2.1,DOCK.z+sd,true);
sb(0.3,0.9,0.3,0x5d3b22,107.9,0.6,DOCK.z-1.1);sb(0.3,0.9,0.3,0x5d3b22,107.9,0.6,DOCK.z+1.1);
// research hut where the voyagers try to shelter
// far away inland, so the others have a long way to run and the player gets left behind
const HUT={x:36,z:-11};
{const hx=HUT.x,hz=HUT.z,y=groundY(hx,hz);sb(5.4,3.6,4.8,0xb5523b,hx,y+1.8,hz);sb(5.9,0.6,5.3,0xf2f6fb,hx,y+3.9,hz);sb(1.2,2.1,0.1,0x5a3222,hx+0.8,y+1.05,hz+2.42);sb(1.0,0.8,0.1,0xffd36b,hx-1.4,y+2.2,hz+2.42);
  sb(0.16,9,0.16,0x8a8f99,hx-2.2,y+4.5,hz-1.6);sb(1.6,1.0,0.06,0xe4572e,hx-1.4,y+8.4,hz-1.6);sb(0.5,0.5,0.5,0xff3b30,hx-2.2,y+9.2,hz-1.6,false);
  sb(0.14,3,0.14,0x8a8f99,hx+3.2,y+1.5,hz+2.0);sb(1.0,0.6,0.06,0xffd23a,hx+3.2,y+2.8,hz+2.0);}

// ---------- shipwreck debris scattered along the way to the arch ----------
const DEBRIS=[];
const zcA=x=>zc(x);
[[50,4],[41,-6],[22,-7],[13,6],[12,-9]].forEach(([x,o],i)=>DEBRIS.push(['barrels',x,zcA(x)+o,1.1,rnd()*3]));
[[45,-3],[19,3],[31,8]].forEach(([x,o])=>DEBRIS.push(['pallet',x,zcA(x)+o,1.6,rnd()*3,'x']));
[[27,1.5],[10,-6],[36,-9]].forEach(([x,o])=>DEBRIS.push(['textiles',x,zcA(x)+o,1.0,rnd()*3]));
for(let i=0;i<26;i++){const x=9+rnd()*45,z=zc(x)+(rnd()-.5)*24;if(Math.abs(z-zc(x))<2.2)continue;const m=sb(0.25+rnd()*0.2,0.12,1.4+rnd()*1.6,i%2?0x8a5a36:0x6d4429,x,0.08,z);m.rotation.y=rnd()*3;}
// broken masts
[[30,-4,0.3],[16,-10,1.4],[47,9,2.1]].forEach(([x,o,r])=>{const m=sb(0.36,0.36,7.5,0x6d4429,x,0.3,zc(x)+o);m.rotation.y=r;m.rotation.x=0.05;});
// torn sails
[[33,-6,0.4],[11,8,1.9]].forEach(([x,o,r])=>{const m=sb(3.2,0.08,2.4,0xe9e2cf,x,0.12,zc(x)+o);m.rotation.y=r;m.rotation.z=0.12;});

// ---------- valley: props the penguins have repurposed from the wreck ----------
const VALLEY_PROPS=[
  ['barrels',-78.56,-7.11,1.4,0.3,'g'],   // an old barrel beside the road from the market to the igloo ('g': sits on the ground there)
  ['barrels',-165,24,1.3,1.1],['textiles',-163,22,1.0,0.2],['pallet',-166.5,21.5,1.6,0.5,'x'],   // the mothers' fish store
  ['pallet',-118,-70,1.8,0.2,'x'],['textiles',-116,-73,1.1,0.9],['pallet',-121,-73,1.8,1.4,'x'] // Bram's windbreak
];
// ---------- the chicks' slide: an old lifeboat, a ring buoy and planks turned into a chute down the snow hill ----------
const CSL={top:{x:-106,z:62},bot:{x:-114,z:53}};CSL.trackY=(x,z)=>{const dh=Math.hypot(x-HILL.x,z-HILL.z);return (dh<13?-30+5.5*(1-dh/13):-30)+0.4;};   // the top of the slide's chute
{const A=CSL.top,Bp=CSL.bot,dx=Bp.x-A.x,dz=Bp.z-A.z,L=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx),hy=(x,z)=>{const dh=Math.hypot(x-HILL.x,z-HILL.z);return dh<13?-30+5.5*(1-dh/13):-30;};
  const B=[],OR=0xf28c28,WH=0xf6f7fb,RD=0xc8342b,n=Math.ceil(L);
  for(let k=0;k<n;k++){const u=(k+0.5)/n,x=A.x+dx*u,z=A.z+dz*u,y=hy(x,z)+0.32,rz=Math.atan2(hy(A.x+dx*(u+0.02),A.z+dz*(u+0.02))-hy(A.x+dx*(u-0.02),A.z+dz*(u-0.02)),L*0.04);
    const px=-Math.sin(ry)*0,ox=Math.sin(ry),oz=Math.cos(ry);   // sideways, across the chute
    B.push([L/n+0.06,0.16,1.6,OR,x,y,z,ry,rz]);
    for(const s of[-1,1])B.push([L/n+0.06,0.42,0.16,k%2?WH:RD,x+ox*s*0.86,y+0.2,z+oz*s*0.86,ry,rz]);}
  // the start: an upturned lifeboat hull as a hut, a platform of planks, a ring buoy on a post, a sign
  const ty=hy(A.x,A.z);B.push([2.6,0.3,2.6,0x8a5a36,A.x+1.0,ty+0.15,A.z+1.2,ry,0],[3.4,1.1,1.8,OR,A.x+2.0,ty+0.85,A.z+2.4,ry+0.3,0],[3.0,0.12,1.5,WH,A.x+2.0,ty+1.45,A.z+2.4,ry+0.3,0],
    [0.16,2.6,0.16,0x6d4429,A.x-0.4,ty+1.3,A.z+2.0]);
  // a soft snow pile to land in at the bottom
  const by=hy(Bp.x,Bp.z);for(const [ox,oz,s] of [[0,0,1.6],[-0.9,0.6,1.1],[0.8,-0.7,1.0],[-0.4,-0.9,0.9]])B.push([s,s*0.6,s,0xffffff,Bp.x-1.2+ox,by+s*0.25,Bp.z-1.3+oz]);
  const m=mergeBoxes(B);scene.add(m);
  // the ring buoy: red and white, hanging on its post
  const bt=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=8;const x=cv.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#d7322b';x.fillRect(i*8,0,8,8);}const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;})();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.2,8,24),new THREE.MeshLambertMaterial({map:bt}));ring.position.set(A.x-0.4,ty+2.0,A.z+2.0);ring.rotation.y=ry;ring.castShadow=true;scene.add(ring);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,0.7),nameMat('CHICK SLIDE','#2f8f83','#ffffff'));sg.position.set(A.x-0.4,ty+2.85,A.z+2.0);sg.rotation.y=ry+Math.PI/2;scene.add(sg);
  const sg2=sg.clone();sg2.rotation.set(0,ry-Math.PI/2,0);scene.add(sg2);}   // set all three: a clone of a sign turned past 90 degrees comes back flipped on x and z
// lookout mast from the wreck
sb(0.4,10,0.4,0x6d4429,-198,GY+6,-41);sb(1.6,0.9,1.6,0x7b4e2e,-198,GY+10.6,-41);sb(2.2,0.1,1.6,0xe9e2cf,-197.4,GY+8.6,-41);
// windbreak sail cloth and plank pile
{const m=sb(6.5,2.4,0.12,0xe9e2cf,-118,GY+1.2,-75.6);m.rotation.y=0.15;}
// the builders' pile of planks salvaged from the wreck: they fetch planks from here for the windbreak
const PLANKPILE={x:-127.6,z:-77.2};
{const g=grp(scene,PLANKPILE.x,GY,PLANKPILE.z),W1=0x8a5a36,W2=0x6d4429,W3=0x9c6b40;g.rotation.y=0.35;
  for(let l=0;l<4;l++)for(let i=0;i<5;i++){const b=box(g,l%2?2.6:0.34,0.16,l%2?0.34:2.6,[W1,W2,W3][(i+l)%3],l%2?0:-0.84+i*0.42,0.08+l*0.17,l%2?-0.84+i*0.42:0,true);b.rotation.y=(hsh(i,l)-0.5)*0.12;}
  for(const [x,z,r] of[[1.9,0.6,0.5],[1.7,-0.9,-0.4]]){const b=box(g,0.34,0.14,2.6,W2,x,0.75,z,true);b.rotation.set(0.9,r,0);}   // a few leaning against the pile
  const br=grp(g,-1.9,0,0.9);box(br,0.8,1.0,0.8,W1,0,0.5,0);box(br,0.84,0.08,0.84,0x3d3d44,0,0.25,0);box(br,0.84,0.08,0.84,0x3d3d44,0,0.75,0);   // a barrel
  const rp=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.12,6,14),new THREE.MeshLambertMaterial({color:0xd9a86a}));rp.rotation.x=Math.PI/2;rp.position.set(-1.6,0.14,-1.1);g.add(rp);
}
// recycling sign
const recycleSign={x:-79,z:-15};
// fish piles on the store
for(let i=0;i<6;i++){const f=sb(0.5,0.12,0.16,0x9fb7c9,-164.6+(rnd()-.5)*1.2,GY+1.45+i*0.06,24+(rnd()-.5)*0.9);f.rotation.y=rnd()*3;}

// ---------- the giant's igloo, built from real ice blocks ----------
const IGL=Math.ceil(IGR-0.5);
for(let l=0;l<IGL;l++){const h=l*1.0+0.5,r=Math.sqrt(IGR*IGR-h*h),n=Math.max(6,Math.floor(Math.PI*2*r/0.98));
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(l%2)*0.5/n*Math.PI*2;if(l<3&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<1.7/r)continue;blk('ice',IG.x+Math.cos(a)*r,GY+h,IG.z+Math.sin(a)*r,1.02,-a);}}
{const rt=Math.sqrt(IGR*IGR-(IGL-0.5)*(IGL-0.5))+0.6,R=Math.ceil(rt);for(let i=-R;i<=R;i++)for(let k=-R;k<=R;k++)if(i*i+k*k<=rt*rt)blk('ice',IG.x+i,GY+IGL,IG.z+k,1.0);}
// the tunnel into the igloo: wide and tall enough for a voyager to walk through
for(let t=0;t<2;t++)for(const sd of[-1.6,1.6]){for(let y=0;y<3;y++)blk('ice',IG.x+IGR+0.2+t*0.95,GY+0.5+y,IG.z+sd,0.98);}
for(let t=0;t<2;t++)for(const sd of[-1.5,-0.5,0.5,1.5])blk('ice',IG.x+IGR+0.2+t*0.95,GY+3.4,IG.z+sd,0.98);
for(let z=-4;z<=4;z+=0.8)if(rnd()<.8)ICI.push([IG.x+IGR+1.65,GY+3.9,IG.z+z*0.4,0.3+rnd()*0.6]);
sb(IGR*1.6,0.04,IGR*1.6,0x5b6578,IG.x,GY+0.02,IG.z,false);
// the smooth inside of the dome, with a gap where the doorway is (so you can see in and out)
{const im=new THREE.MeshLambertMaterial({color:0x9cc0dc,emissive:0x2a4a6a,side:THREE.BackSide}),dA=0.29,eA=0.5;
  for(const g of[new THREE.SphereGeometry(IGR-0.75,28,10,0,Math.PI*2,0,Math.PI/2-eA),new THREE.SphereGeometry(IGR-0.75,26,4,Math.PI+dA,Math.PI*2-2*dA,Math.PI/2-eA,eA)]){const inner=new THREE.Mesh(g,im);inner.position.set(IG.x,GY,IG.z);inner.receiveShadow=true;scene.add(inner);}}
const lantern=new THREE.PointLight(0xffa04a,0.35,12,1);lantern.position.set(IG.x-1.2,GY+2.6,IG.z-3.3);scene.add(lantern);
{const lm=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xffc27a}));lm.scale.set(0.26,0.34,0.26);lm.position.copy(lantern.position);scene.add(lm);}

// ======================================================================
// THE PENGUIN TOWN: homes, a market, roads, lanterns
// ======================================================================
const SMOKERS=[],TOWNCOL=[];
const rot2=(x,z,rot)=>(lx,lz)=>[x+lx*Math.cos(rot)+lz*Math.sin(rot),z-lx*Math.sin(rot)+lz*Math.cos(rot)];
function sbr(w,h,d,c,P,lx,y,lz,rot,cast=true){const [px,pz]=P(lx,lz);const e=sb(w,h,d,c,px,GY+y,pz,cast);e.rotation.y=rot;return e;}
// ---------- houses you can walk into: real walls, a doorway, and furniture inside ----------
// each house is a "room": walls are kept in the house's own frame (door on local +z), so rotated houses collide properly
const ROOMS=[],GLOWB=[],FLAMES=[],LOOKF=[]   /* LOOKF: furniture the voyager can tap to say something about */;
const toLocal=(R,x,z)=>{const dx=x-R.x,dz=z-R.z,c=Math.cos(R.rot),s=Math.sin(R.rot);return [dx*c-dz*s,dx*s+dz*c];};
const toWorld=(R,lx,lz)=>[R.x+lx*Math.cos(R.rot)+lz*Math.sin(R.rot),R.z-lx*Math.sin(R.rot)+lz*Math.cos(R.rot)];
const FLAMEM=[new THREE.MeshBasicMaterial({color:0xff7a1a}),new THREE.MeshBasicMaterial({color:0xffd34a})];FLAMEM.forEach(m=>m.toneMapped=false);
// place one piece of furniture: parts are [w,h,d,colour,x,y,z,kind] in the piece's own frame; kind 'glow' lights up, 'flame' flickers, 'flat' casts no shadow
function furn(R,lx,lz,ry,parts,fp){const c=Math.cos(ry),s=Math.sin(ry);
  for(const [w,h,d,col,ox,y,oz,k] of parts){const ax=lx+ox*c+oz*s,az=lz-ox*s+oz*c,[px,pz]=toWorld(R,ax,az);
    if(k==='glow')GLOWB.push([w,h,d,col,px,R.y+y,pz,R.rot+ry]);
    else if(k==='flame'){for(let i=0;i<2;i++){const m=new THREE.Mesh(BOX,FLAMEM[i]);m.scale.set(w*(i?0.55:1),h*(i?0.7:1),d*(i?0.55:1));m.position.set(px,R.y+y-(i?h*0.12:0),pz);m.rotation.y=R.rot+ry;scene.add(m);FLAMES.push({m,h:m.scale.y,y:m.position.y,ph:rnd()*6,R});}}
    else{const e=sb(w,h,d,col,px,R.y+y,pz,k!=='flat');e.rotation.y=R.rot+ry;}}
  if(parts.look){let lo=9,hi=-9,ex=0.3;for(const [w,h,d,,ox,y,oz] of parts){lo=Math.min(lo,y-h/2);hi=Math.max(hi,y+h/2);ex=Math.max(ex,Math.abs(ox)+w/2,Math.abs(oz)+d/2);}
    const [wx,wz]=toWorld(R,lx,lz);LOOKF.push({k:parts.look,x:wx,y:R.y+(lo+hi)/2,z:wz,R,s:Math.max(0.55,ex,(hi-lo)/2),ry:R.rot+ry});}
  if(fp){const sw=Math.abs(s)>0.7,hw=(sw?fp[1]:fp[0])/2,hd=(sw?fp[0]:fp[1])/2;R.walls.push({x0:lx-hw,x1:lx+hw,z0:lz-hd,z1:lz+hd});}}
const W_=0x6d4429,W2=0x8a5a36,W3=0x5a3a22,IRON=0x2f3138;
function LK(k,a){a.look=k;return a;}   // tags a piece of furniture so tapping it gives a voyager line
const BED=c=>LK('bed',[[1.4,0.3,2.4,W_,0,0.15,0],[1.3,0.22,2.25,0xeef2f6,0,0.41,0.02],[1.34,0.1,1.45,c,0,0.56,0.42],[1.36,0.05,0.2,0xffffff,0,0.6,-0.24],[0.9,0.18,0.45,0xffffff,0,0.6,-0.8],[1.4,1.0,0.14,W3,0,0.5,-1.16],[1.4,0.6,0.14,W3,0,0.3,1.16]]);
const BUNK=c=>LK('bunk',[...BED(c),[0.12,2.4,0.12,W3,-0.64,1.2,-1.12],[0.12,2.4,0.12,W3,0.64,1.2,-1.12],[0.12,2.4,0.12,W3,-0.64,1.2,1.12],[0.12,2.4,0.12,W3,0.64,1.2,1.12],
  [1.4,0.16,2.4,W_,0,1.55,0],[1.3,0.2,2.25,0xeef2f6,0,1.73,0.02],[1.34,0.1,1.45,0x3a86ff,0,1.87,0.42],[0.9,0.16,0.42,0xffffff,0,1.9,-0.8],[0.08,1.3,0.08,W3,0.62,1.0,1.3],[0.4,0.06,0.08,W3,0.62,0.6,1.3],[0.4,0.06,0.08,W3,0.62,1.1,1.3]]);
const FURBED=c=>LK('furbed',[[2.0,0.42,2.7,0xcfe6f2,0,0.21,0],[1.7,0.16,2.3,0xd8c3a0,0,0.5,0],[1.5,0.12,2.0,0xf0e4cc,0,0.62,0.05],[1.56,0.1,1.2,c,0,0.72,0.45],[0.8,0.16,0.42,0xffffff,0,0.74,-0.75]]);
const STOVE=()=>LK('stove',[[1.1,1.0,0.9,IRON,0,0.55,0],[1.22,0.1,1.02,0x1c1d22,0,1.1,0],[0.08,0.1,0.08,0x1c1d22,-0.45,0.05,-0.35],[0.08,0.1,0.08,0x1c1d22,0.45,0.05,-0.35],[0.08,0.1,0.08,0x1c1d22,-0.45,0.05,0.35],[0.08,0.1,0.08,0x1c1d22,0.45,0.05,0.35],
  [0.62,0.44,0.04,0x15161a,0,0.5,0.46],[0.5,0.3,0.06,0,0,0.44,0.44,'flame'],[0.3,2.6,0.3,IRON,0.25,2.4,-0.2],[0.36,0.3,0.36,0xc9542f,-0.22,1.3,0.12],[0.08,0.1,0.2,0xc9542f,-0.22,1.42,0.34]]);
const FURNACE=()=>LK('furnace',[[1.0,1.0,1.0,0x7d838e,0,0.5,0],[1.04,0.1,1.04,0x5d636e,0,1.04,0],[0.3,0.3,0.06,0x6a707b,-0.3,0.82,0.5],[0.3,0.3,0.06,0x8b919c,0.25,0.2,0.5],[0.56,0.42,0.04,0x24262c,0,0.4,0.5],[0.44,0.26,0.06,0,0,0.36,0.49,'flame']]);
const FIREPIT=()=>LK('firepit',[[0.34,0.26,0.34,0x6b6f7d,-0.5,0.13,0],[0.34,0.26,0.34,0x7d838e,0.5,0.13,0],[0.34,0.26,0.34,0x5d636e,0,0.13,-0.5],[0.34,0.26,0.34,0x7d838e,0,0.13,0.5],[0.3,0.24,0.3,0x6b6f7d,0.36,0.12,0.36],[0.3,0.24,0.3,0x6b6f7d,-0.36,0.12,-0.36],
  [0.7,0.12,0.14,W3,0,0.08,0],[0.14,0.12,0.7,W3,0,0.12,0],[0.44,0.5,0.44,0,0,0.38,0,'flame'],[0.1,1.7,0.1,W_,-0.62,0.85,0],[0.1,1.7,0.1,W_,0.62,0.85,0],[1.34,0.08,0.08,W_,0,1.68,0],[0.04,0.5,0.04,0x2b2b33,0,1.4,0],[0.46,0.36,0.46,0x3b3f58,0,1.05,0],[0.5,0.06,0.5,0x2b2b33,0,1.25,0]]);
const TABLE=()=>LK('table',[[1.3,0.1,0.85,W2,0,0.8,0],[0.1,0.78,0.1,W_,-0.55,0.39,-0.33],[0.1,0.78,0.1,W_,0.55,0.39,-0.33],[0.1,0.78,0.1,W_,-0.55,0.39,0.33],[0.1,0.78,0.1,W_,0.55,0.39,0.33],
  [0.36,0.04,0.36,0xffffff,0.25,0.87,0],[0.32,0.08,0.11,0x9fb7c9,0.25,0.92,0],[0.12,0.16,0.12,0x3a86ff,-0.32,0.93,0.15],[0.14,0.22,0.14,0xffe7a0,-0.35,0.96,-0.2,'glow'],[0.2,0.05,0.2,W3,-0.35,0.86,-0.2]]);
const STOOL=()=>[[0.46,0.08,0.46,W2,0,0.5,0],[0.08,0.48,0.08,W_,-0.15,0.24,-0.15],[0.08,0.48,0.08,W_,0.15,0.24,-0.15],[0.08,0.48,0.08,W_,-0.15,0.24,0.15],[0.08,0.48,0.08,W_,0.15,0.24,0.15]];
const BOOKC=[0xe4572e,0x3a86ff,0x2f8f53,0xf2b134,0x8a4fd1,0xf28cb1];
const SHELF=()=>{const p=[[0.08,1.8,0.4,W_,-0.7,0.9,0],[0.08,1.8,0.4,W_,0.7,0.9,0],[1.48,0.06,0.42,W2,0,0.06,0],[1.48,0.06,0.42,W2,0,0.62,0],[1.48,0.06,0.42,W2,0,1.18,0],[1.48,0.06,0.42,W2,0,1.78,0],[1.4,1.8,0.04,W3,0,0.9,-0.19]];
  for(let r=0;r<3;r++)for(let i=0;i<5;i++){const h=0.3+((i*7+r*3)%4)*0.04;p.push([0.18,h,0.3,BOOKC[(i+r*2)%6],-0.48+i*0.24,0.09+r*0.56+h/2,0.02]);}return LK('shelf',p);};
const CHEST=()=>LK('chest',[[0.9,0.55,0.6,W2,0,0.28,0],[0.94,0.1,0.64,W3,0,0.58,0],[0.94,0.06,0.64,0xb07a3a,0,0.36,0],[0.14,0.16,0.04,0xf2c037,0,0.45,0.32]]);
const RUG=(a,b)=>[[2.4,0.03,1.7,a,0,0.016,0,'flat'],[1.7,0.032,2.4,a,0,0.016,0,'flat'],[1.4,0.036,1.0,b,0,0.018,0,'flat'],[1.0,0.037,1.4,b,0,0.018,0,'flat']];
const PICTURE=(c)=>[[1.0,0.78,0.06,W3,0,0,0,'flat'],[0.86,0.64,0.07,0x7fc8f8,0,0,0.005,'flat'],[0.5,0.3,0.075,0xffffff,-0.1,-0.12,0.008,'flat'],[0.3,0.16,0.076,0xffffff,0.2,-0.2,0.008,'flat'],[0.16,0.16,0.077,c,0.24,0.16,0.009,'flat']];
const BARREL=()=>LK('barrel',[[0.62,0.8,0.62,0x7b4e2e,0,0.4,0],[0.66,0.07,0.66,0x3b3f58,0,0.18,0],[0.66,0.07,0.66,0x3b3f58,0,0.64,0],[0.56,0.04,0.56,0x9fb7c9,0,0.82,0]]);
const RACK=()=>{const p=[[0.1,1.7,0.1,W_,-0.8,0.85,0],[0.1,1.7,0.1,W_,0.8,0.85,0],[1.7,0.08,0.08,W_,0,1.62,0]];for(let i=0;i<5;i++)p.push([0.1,0.42,0.16,i%2?0x9fb7c9:0x8ea7bb,-0.6+i*0.3,1.3,0]);return LK('rack',p);};
const WORKB=()=>LK('workbench',[[1.2,0.9,0.8,0xa0703f,0,0.45,0],[1.26,0.1,0.86,0xb98b52,0,0.95,0],[0.5,0.06,0.12,0x9aa3ad,-0.2,1.03,0.1],[0.08,0.08,0.4,W3,0.3,1.04,-0.1],[0.2,0.12,0.12,0x5d636e,0.3,1.06,0.1]]);
const TORCH=()=>[[0.1,0.5,0.1,W3,0,0,0],[0.18,0.2,0.18,0xffd36b,0,0.32,0,'glow']];
const DESK=()=>LK('desk',[[1.6,0.1,0.8,W2,0,0.8,0],[0.1,0.78,0.7,W_,-0.72,0.39,0],[0.1,0.78,0.7,W_,0.72,0.39,0],[0.7,0.45,0.05,0x2b2f3a,0.25,1.1,-0.2],[0.62,0.36,0.04,0x7fe3ff,0.25,1.1,-0.17,'glow'],[0.55,0.04,0.3,0x2b2f3a,0.25,0.87,0.12],
  [0.4,0.3,0.3,0x5d636e,-0.45,1.0,-0.1],[0.08,0.08,0.02,0xff5a4a,-0.55,1.05,0.06,'glow'],[0.06,0.5,0.06,0x9aa3ad,-0.3,1.4,-0.15],[0.36,0.04,0.26,0x2f8f53,-0.2,0.87,0.2]]);
// the walls of a round igloo, with a tunnel that is tall enough to walk through
function iglooShell(R,Ro,tun){const P=(lx,lz)=>toWorld(R,lx,lz);
  for(let l=0;l<9;l++){const h=l*0.9+0.45,q=Ro*Ro-h*h*0.75;if(q<1.4)break;const r=Math.sqrt(q),n=Math.max(6,Math.floor(Math.PI*2*r/0.9));
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(l%2)*Math.PI/n,lx=Math.sin(a)*r,lz=Math.cos(a)*r;if(l<3&&lz>0&&Math.abs(lx)<1.05)continue;const [px,pz]=P(lx,lz);blk('ice',px,R.y+h,pz,0.92,-a+R.rot);}
    R.top=h;R.lastR=r;}
  {const rt=R.lastR-0.3,K=Math.ceil(rt/0.9);for(let i=-K;i<=K;i++)for(let k=-K;k<=K;k++){const d=Math.hypot(i*0.9,k*0.9);if(d<=rt&&d>0.1){const [px,pz]=P(i*0.9,k*0.9);blk('snow',px,R.y+R.top+0.9,pz,0.9,R.rot);}}}
  // the tunnel: two side walls three blocks high and a roof
  for(let t=0;t<tun;t++)for(const sd of[-1.5,1.5])for(let y=0;y<3;y++){const [px,pz]=P(sd,Ro-0.25+t*0.9);blk('ice',px,R.y+0.45+y*0.9,pz,0.92,R.rot);}
  for(let t=0;t<tun;t++)for(const x of[-1.35,-0.45,0.45,1.35]){const [px,pz]=P(x,Ro-0.25+t*0.9);blk('ice',px,R.y+3.15,pz,0.92,R.rot);}
  for(let x=-1.4;x<=1.41;x+=0.35)if(rnd()<0.8){const [px,pz]=P(x,Ro+tun*0.9-0.7);ICI.push([px,R.y+3.6,pz,0.3+rnd()*0.5]);}
  R.walls.push({x0:-2.0,x1:-1.02,z0:Ro-1.3,z1:Ro-0.25+tun*0.9},{x0:1.02,x1:2.0,z0:Ro-1.3,z1:Ro-0.25+tun*0.9});
  const [dx,dz]=P(0,Ro+tun*0.9+1.4);R.door=[dx,dz];}
function addRoom(o){const R=Object.assign({walls:[],y:GY,flames:[]},o);ROOMS.push(R);return R;}
// small igloo home: a fur bed on an ice ledge, a fire pit with a cooking pot, a fish rack
function iglooHome(x,z,rot,k){const Ro=4.6,R=addRoom({x,z,rot,kind:'igloo',shape:'circle',ri:4.1,ring:5.06,dw:1.02,tun:2,bound:7.5,camR:2.9,camY:2.85,ceil:3.5,light:[0,2.6,-0.6]});
  iglooShell(R,Ro,2);
  for(const [a,b] of[[7.6,5.2],[5.2,7.6]]){const e=sb(a,0.04,b,0xb9c9d8,x,GY+0.02,z,false);e.rotation.y=rot;}
  furn(R,-1.5,-1.2,0.5,FURBED([0xe4572e,0x3a86ff,0x2f8f53,0xf2b134][k%4]),[2.4,2.9]);
  furn(R,1.15,-1.35,0,FIREPIT(),[1.4,1.4]);
  furn(R,2.45,0.55,-1.2,RACK(),[1.8,0.4]);
  furn(R,-2.35,1.3,1.9,CHEST(),[0.9,0.6]);
  furn(R,0,0.9,0,RUG(0xc25a85,0xf2b134));
  furn(R,-0.2,-2.9,0,BARREL(),[0.7,0.7]);
  const [sx,sz]=toWorld(R,1.15,-1.35);SMOKERS.push([sx,R.y+R.top+1.2,sz]);}
// wreck-wood cabin with a sail-cloth roof and a stove pipe
function cabin(x,z,rot,k){const R=addRoom({x,z,rot,kind:'cabin',shape:'rect',hw:3.62,hd:3.02,bound:7,camY:2.75,ceil:3.1,light:[0,2.7,-0.4]});
  const B=(w,h,d,c,lx,y,lz,cast=true,ry=0)=>{const [px,pz]=toWorld(R,lx,lz);const e=sb(w,h,d,c,px,R.y+y,pz,cast);e.rotation.y=rot+ry;return e;};
  B(8.2,0.06,6.8,0x5a3a22,0,0.03,0);B(7.4,0.03,6.1,0x8a6440,0,0.065,0,false);
  for(let i=0;i<6;i++)B(7.36,0.02,0.04,0x5a3a22,0,0.085,-2.6+i*1.04,false);
  const logs=(w,d,lx,lz,from=0,to=5)=>{for(let k2=from;k2<to;k2++)B(w,0.62,d,k2%2?0x8a5a36:0x7b4e2e,lx,0.53+k2*0.62,lz);};
  logs(8.0,0.3,0,-3.2);logs(0.3,6.7,-3.85,0);logs(0.3,6.7,3.85,0);
  logs(3.15,0.3,-2.43,3.2);logs(3.15,0.3,2.43,3.2);logs(1.7,0.3,0,3.2,4,5);
  // door frame and the door, swung open against the wall
  B(0.16,2.62,0.36,0x3e2715,-0.88,1.41,3.2);B(0.16,2.62,0.36,0x3e2715,0.88,1.41,3.2);B(1.9,0.16,0.36,0x3e2715,0,2.72,3.2);
  B(1.5,2.5,0.08,0x4a2e1c,-1.75,1.33,3.42);B(0.12,0.12,0.1,0xf2c037,-2.3,1.35,3.48,false);
  // windows that glow at night
  for(const sd of[-1,1]){const [wx,wz]=toWorld(R,sd*3.85,-0.6);GLOWB.push([0.36,0.8,1.1,0xffe7a0,wx,R.y+1.9,wz,rot]);B(0.36,0.1,1.3,0x3e2715,sd*3.85,1.45,-0.6);B(0.36,0.1,1.3,0x3e2715,sd*3.85,2.35,-0.6);B(0.36,0.1,0.08,0x3e2715,sd*3.85,1.9,-0.6);}
  // gable ends and the sail-cloth roof
  for(const zz of[-3.2,3.2])for(let i=0;i<3;i++)B(7.0-i*2.4,0.5,0.3,i%2?0x8a5a36:0x7b4e2e,0,3.35+i*0.5,zz);
  for(const sd of[-1,1]){const e=B(4.65,0.2,7.4,0xe9e2cf,sd*2.08,4.02,0);e.rotation.z=-sd*0.4;const s2=B(4.66,0.06,0.6,0xc9542f,sd*2.08,4.02,3.5);s2.rotation.z=-sd*0.4;}
  B(0.3,0.3,7.5,0x5a3a22,0,4.84,0);
  // inside: bed, stove, table and stools, a shelf, a chest, a rug, a painting
  furn(R,-2.55,-1.65,0,BED([0xe4572e,0x3a86ff,0x2f8f53,0xf2b134][k%4]),[1.5,2.5]);
  furn(R,2.75,-2.3,0,STOVE(),[1.3,1.1]);
  furn(R,1.35,0.55,0,TABLE(),[1.4,0.95]);furn(R,0.4,0.55,1.57,STOOL());furn(R,2.3,0.55,-1.57,STOOL());
  furn(R,0.15,-2.83,0,SHELF(),[1.6,0.5]);furn(R,-2.55,0.05,0,CHEST(),[1.0,0.7]);
  furn(R,-0.2,0.2,0,RUG(0x3a86ff,0xf3f0e0));furn(R,-3.66,1.0,1.57,LK('picture',PICTURE(0xf2b134).map(p=>(p[5]+=1.9,p))));
  const [cx,cz]=toWorld(R,3.0,-2.5);B(0.32,2.1,0.32,0x2b2b33,3.0,4.55,-2.5);SMOKERS.push([cx,R.y+5.7,cz]);}
// a house built from cut ice blocks: a furnace, a workbench and a bunk bed inside
function blockHouse(x,z,k){const R=addRoom({x,z,rot:0,kind:'block',shape:'rect',hw:3.02,hd:3.02,bound:7,camY:3.5,ceil:4.0,light:[0,3.2,-0.5]});
  for(let i=-3.5;i<=3.5;i++)for(let k2=-3.5;k2<=3.5;k2++){if(Math.abs(i)<3&&Math.abs(k2)<3)continue;
    for(let y=0;y<4;y++){if(k2===3.5&&Math.abs(i)<1&&y<3)continue;if(Math.abs(i)===3.5&&k2===-0.5&&(y===1||y===2))continue;blk('ice',x+i,GY+0.5+y,z+k2,1.0);}}
  for(let i=-3.5;i<=3.5;i++)for(let k2=-3.5;k2<=3.5;k2++)blk('snow',x+i,GY+4.5,z+k2,1.0);
  for(let i=-2.5;i<=2.5;i++)for(let k2=-2.5;k2<=2.5;k2++)blk('snow',x+i,GY+5.5,z+k2,1.0);
  for(let y=0;y<2;y++)blk('ice',x+2.5,GY+6.5+y,z-2.5,1.0);SMOKERS.push([x+2.5,GY+8.2,z-2.5]);
  sb(6.0,0.06,6.0,0x9aa7b8,x,GY+0.03,z,false);
  for(const sd of[-1,1])GLOWB.push([0.1,1.96,0.96,0xbfe8ff,x+sd*3.5,GY+2.0,z-0.5,0]);
  sb(2.2,0.14,0.4,0x5a3a22,x,GY+3.08,z+3.5);sb(0.14,3.0,0.4,0x5a3a22,x-1.06,GY+1.5,z+3.5);sb(0.14,3.0,0.4,0x5a3a22,x+1.06,GY+1.5,z+3.5);
  furn(R,2.3,-2.35,0,FURNACE(),[1.1,1.1]);furn(R,0.6,-2.45,0,WORKB(),[1.3,0.9]);
  furn(R,-2.25,-1.6,0,BUNK([0xe4572e,0x2f8f53][k%2]),[1.5,2.5]);
  furn(R,2.72,0.9,-1.57,SHELF(),[0.5,1.6]);furn(R,-2.3,1.65,0,CHEST(),[1.0,0.7]);
  furn(R,0,0.5,0,RUG(0x8a4fd1,0xffd36b));
  for(const [lx,lz,ry] of[[-2.9,0.6,1.57],[2.9,-2.0,-1.57]])furn(R,lx,lz,ry,LK('torch',TORCH().map(p=>(p[5]+=2.5,p))));
  R.walls.push({x0:-4,x1:4,z0:-4,z1:-3.0},{x0:-4,x1:-3.0,z0:-4,z1:4},{x0:3.0,x1:4,z0:-4,z1:4},{x0:-4,x1:-1.0,z0:3.0,z1:4},{x0:1.0,x1:4,z0:3.0,z1:4});
  R.door=[x,z+4.4];}
HOUSES.forEach(([x,z,t,r],i)=>{if(t==='cabin')cabin(x,z,r,i);else if(t==='igloo')iglooHome(x,z,r,i);else blockHouse(x,z,i);});
// the cabin walls, as boxes in the cabin's own frame (the doorway on +z stays open)
ROOMS.filter(R=>R.kind==='cabin').forEach(R=>R.walls.push({x0:-4.1,x1:4.1,z0:-3.6,z1:-3.05},{x0:-4.1,x1:-3.68,z0:-3.6,z1:3.6},{x0:3.68,x1:4.1,z0:-3.6,z1:3.6},{x0:-4.1,x1:-0.96,z0:3.05,z1:3.6},{x0:0.96,x1:4.1,z0:3.05,z1:3.6}));
ROOMS.forEach(R=>{if(!R.door)R.door=toWorld(R,0,R.shape==='rect'?R.hd+1.2:R.ring+1.8);R.roofY=R.y+({igloo:6.4,cabin:5.0,block:6.2,big:7.8}[R.kind]||4);});
// the Great Emperor's igloo: now you can walk in through the tunnel (door faces +x, so its local +z is world +x)
{const R=addRoom({x:IG.x,z:IG.z,rot:Math.PI/2,kind:'big',shape:'circle',ri:6.15,ring:7.6,dw:1.12,tun:2,bound:12,camR:4.7,camY:4.15,ceil:6,light:[0,4.2,1.0],
   circles:[[0,-0.9,2.05]]});
  R.walls.push({x0:-2.15,x1:-1.12,z0:5.9,z1:8.7},{x0:1.12,x1:2.15,z0:5.9,z1:8.7});R.door=[IG.x+IGR+2.4,IG.z];R.roofY=GY+7.8;
  furn(R,0,-4.4,0,LK('giantbed',[[4.2,0.5,2.6,0x9a8c7a,0,0.25,0],[3.8,0.3,2.3,0xd8c3a0,0,0.62,0],[3.2,0.2,1.8,0xf0e4cc,0,0.82,0],[1.2,0.3,0.6,0xffffff,-0.9,0.98,-0.5],[1.2,0.3,0.6,0xffffff,0.9,0.98,-0.5]]),[4.3,2.7]);
  furn(R,-3.7,-1.2,0,FIREPIT(),[1.4,1.4]);
  furn(R,3.4,-3.4,0,BARREL(),[0.7,0.7]);furn(R,4.15,-2.55,0,BARREL(),[0.7,0.7]);furn(R,-3.4,-3.7,0.7,CHEST(),[1.0,1.0]);
  furn(R,-4.5,1.6,1.57,RACK(),[1.8,0.4]);furn(R,0,2.5,0,RUG(0x2f8f83,0xf2b134));}
// a half-built igloo and the pile of ice blocks for it
for(let l=0;l<2;l++){const r=2.6,n=16;for(let i=0;i<n;i++){if(l===1&&i>9)continue;const a=i/n*Math.PI*2;blk('ice',BUILD.x+Math.cos(a)*r,GY+0.45+l*0.9,BUILD.z+Math.sin(a)*r,0.92,-a);}}
for(let i=0;i<7;i++)blk('ice',ICEPILE.x+(i%3)*0.95,GY+0.45+(i>5?0.9:0),ICEPILE.z+Math.floor(i/3)*0.95,0.9);
// the market square: an ice statue of a penguin in the middle, stalls all around
{const X=PLAZA.x,Z=PLAZA.z;for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++)blk('snow',X+i,GY+0.5,Z+k,1.0);
  for(let y=0;y<3;y++)for(const [i,k] of[[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]])blk('ice',X+i,GY+1.5+y,Z+k,1.0);
  for(const [i,k] of[[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]])blk('ice',X+i*0.9,GY+4.4,Z+k*0.9,0.9);blk('snow',X,GY+4.4,Z+1.3,0.5);
  TOWNCOL.push({x0:X-1.6,x1:X+1.6,z0:Z-1.6,z1:Z+1.6});}
const STRIPE={};function stripeMat(c1,c2){const k=c1+'_'+c2;if(STRIPE[k])return STRIPE[k];const cv=document.createElement('canvas');cv.width=64;cv.height=32;const x=cv.getContext('2d');
  for(let i=0;i<8;i++){x.fillStyle='#'+(i%2?c2:c1).toString(16).padStart(6,'0');x.fillRect(i*8,0,8,32);}x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,26,64,6);
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return STRIPE[k]=new THREE.MeshLambertMaterial({map:t});}
function signMat(text,bg){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');x.fillStyle=bg||'#7b4e2e';x.fillRect(0,0,256,64);x.strokeStyle='#3e2715';x.lineWidth=6;x.strokeRect(3,3,250,58);
  x.fillStyle='#3e2715';x.font='700 34px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(text,130,35,232);x.fillStyle='#fff6e0';x.fillText(text,128,33,232);
  const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return new THREE.MeshLambertMaterial({map:t});}
const GOODS={fish:[[0.5,0.14,0.16,0x9fb7c9],[0.5,0.14,0.16,0xb7cad8],[0.5,0.14,0.16,0x8ea7bb]],soup:[[0.7,0.5,0.7,0x3b3f58],[0.6,0.06,0.6,0xe4572e]],pebble:[[0.22,0.16,0.22,0x8d97a5],[0.2,0.14,0.2,0x6d7783],[0.18,0.14,0.18,0xa5afbb]],
  crate:[[0.5,0.5,0.5,0x8a5a36],[0.4,0.4,0.4,0xb98b52]],ice:[[0.3,0.7,0.3,0xbfe6fb],[0.4,0.4,0.4,0xcfeefc]],shell:[[0.22,0.1,0.18,0xf28cb1],[0.2,0.1,0.16,0xffc4d8],[0.2,0.1,0.16,0xf3ead6]]};
const STEAM=[];
STALLS.forEach(st=>{const P=rot2(st.x,st.z,st.rot),r=st.rot;
  sbr(3.0,1.0,1.0,0x8a5a36,P,0,0.5,0.45,r);sbr(3.1,0.12,1.15,0x6d4429,P,0,1.02,0.45,r);
  for(const [lx,lz] of[[-1.45,1.0],[1.45,1.0],[-1.45,-0.9],[1.45,-0.9]])sbr(0.16,2.6,0.16,0x5d3b22,P,lx,1.3,lz,r);
  const aw=new THREE.Mesh(BOX,stripeMat(st.c1,st.c2));aw.scale.set(3.4,0.12,2.4);const [ax,az]=P(0,0.15);aw.position.set(ax,GY+2.62,az);aw.rotation.set(0.16,r,0,'YXZ');aw.castShadow=true;aw.receiveShadow=true;scene.add(aw);
  const sg=new THREE.Mesh(BOX,signMat(st.name));sg.scale.set(2.4,0.6,0.08);const [sx,sz]=P(0,-0.55);sg.position.set(sx,GY+3.05,sz);sg.rotation.y=r;scene.add(sg);   // the name board stands at the back of the stall, over the keeper
  GOODS[st.goods].forEach(([w,h,d,c],i)=>{for(let k=0;k<3;k++)sbr(w,h,d,c,P,-0.9+k*0.9+(i-1)*0.2,1.08+h/2+(st.goods==='fish'?i*0.12:0),0.35+(i-1)*0.15,r+i*0.4);});
  if(st.goods==='soup'){const [px,pz]=P(-0.9,0.35);STEAM.push([px,GY+1.7,pz]);}
  TOWNCOL.push({x0:Math.min(...[[-1.6,-1],[1.6,-1],[-1.6,1.1],[1.6,1.1]].map(([a,b])=>P(a,b)[0])),x1:Math.max(...[[-1.6,-1],[1.6,-1],[-1.6,1.1],[1.6,1.1]].map(([a,b])=>P(a,b)[0])),
    z0:Math.min(...[[-1.6,-1],[1.6,-1],[-1.6,1.1],[1.6,1.1]].map(([a,b])=>P(a,b)[1])),z1:Math.max(...[[-1.6,-1],[1.6,-1],[-1.6,1.1],[1.6,1.1]].map(([a,b])=>P(a,b)[1]))});});
// lantern posts along the roads, and wooden signposts at the crossings (LAMPS: their lamp heads, which glow at night)
const LAMPS=[];
{let k=0;for(const rd of ROADS)for(let s=0;s<2;s++){const [ax,az]=rd.pts[s],[bx,bz]=rd.pts[s+1],L=Math.hypot(bx-ax,bz-az);for(let d=6;d<L-3;d+=13){const t=d/L,nx=-(bz-az)/L,nz=(bx-ax)/L,sd=(k++%2)?1:-1,x=ax+(bx-ax)*t+nx*2.0*sd,z=az+(bz-az)*t+nz*2.0*sd;
    if(groundY(x,z)>GY+0.6||groundY(x,z)<GY-0.6)continue;sb(0.14,2.3,0.14,0x3e2715,x,GY+1.15,z);sb(0.42,0.46,0.42,0xffd36b,x,GY+2.45,z,false);LAMPS.push([x,GY+2.45,z]);sb(0.52,0.1,0.52,0x3e2715,x,GY+2.73,z);}}}
// SIGNAT: boards placed by hand (x, height above the floor, z, turn); the post always stands under its board
const SIGNAT={T:[-47.86,2.5,10.77,-1.178],P:[-90.5,2.0,-6.38,1.485],Hd:[-127.95,2.25,-13.97,2.8]};
[['T','To the Valley ↑'],['P','Market'],['C','Crèche'],['F','Fish Store'],['Hd','The Huddle']].forEach(([n,t],i)=>{const [x,z]=NODES[n],[px,hy,pz,ry]=SIGNAT[n]||[x+2.2,2.0,z-2.2,i*0.7],ph=Math.max(2.2,hy);
  sb(0.18,ph,0.18,0x5d3b22,px,GY+ph/2,pz);
  const m=new THREE.Mesh(BOX,signMat(t,'#8a5a36'));m.scale.set(2.2,0.5,0.08);m.position.set(px,GY+hy,pz);m.rotation.y=ry;scene.add(m);});
buildWorldExtras();   // the icicle canyon and the ice cave (p71_world)
// icicles (instanced cones)
{const g=new THREE.ConeGeometry(0.17,1,5);g.rotateX(Math.PI);g.translate(0,-0.5,0);
  const im=new THREE.InstancedMesh(g,new THREE.MeshPhongMaterial({color:0xcfeaff,shininess:120,specular:0xffffff,emissive:0x29507a,emissiveIntensity:0.45}),ICI.length);
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion();ICI.forEach(([x,y,z,l],i)=>{m4.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(0.8+l*0.3,l,0.8+l*0.3));im.setMatrixAt(i,m4);});im.castShadow=!LITE;scene.add(im);}
// ---------- life on the hills: rock outcrops, ice spires, cairns, penguin flags ----------
const hillAt=(th,e)=>{const x=VC.x+Math.cos(th)*VC.rx*e,z=VC.z+Math.sin(th)*VC.rz*e;return [x,z];};
const hillOK=(th)=>Math.cos(th)<0.5&&!(Math.cos(th)<-0.7&&Math.sin(th)>0.35);   // not the open east side, not the sea channel
const ST_TH=-1.1,ST_E=0.8;   // where the TEF Station stands: at the foot of the hill on the north side of the colony, where the ground is nearly flat (a short stair, like before)
const STX=hillAt(ST_TH,ST_E);   // keep the field station's spot clear
{let placed=0;for(let k=0;k<160&&placed<46;k++){const th=rnd()*Math.PI*2-Math.PI;if(!hillOK(th))continue;const e=0.9+rnd()*0.17,[x,z]=hillAt(th,e),gy=gH(x,z);if(gy<-28||gy>-4||Math.hypot(x-STX[0],z-STX[1])<13)continue;placed++;
  // a dark rock poking through the snow, with snow on top
  const n=2+Math.floor(rnd()*3),w=1.6+rnd()*2.2;for(let i=0;i<n;i++){const a=rnd()*6.28,r=rnd()*1.4,bx=x+Math.cos(a)*r,bz=z+Math.sin(a)*r,h=1+rnd()*2.4,ww=w*(0.6+rnd()*0.6);
    const m=sb(ww,h,ww*(0.7+rnd()*0.5),rnd()<0.5?0x4a4f5a:0x5d6470,bx,gy+h/2-0.3,bz,placed%4===0);m.rotation.y=rnd()*3;const c=sb(ww*0.92,0.28,ww*0.6,0xf4f8fc,bx,gy+h-0.15,bz,false);c.rotation.y=m.rotation.y;}}}
{let placed=0;for(let k=0;k<200&&placed<34;k++){const th=rnd()*Math.PI*2-Math.PI;if(!hillOK(th))continue;const e=1.13+rnd()*0.2,[x,z]=hillAt(th,e),gy=gH(x,z);if(gy<-10)continue;placed++;
  // ice spires on the glacier tops, stacked from real ice blocks
  const h=2+Math.floor(rnd()*4);for(let i=0;i<h;i++)blk('ice',x+(rnd()-0.5)*0.2,gy+0.5+i,z+(rnd()-0.5)*0.2,1.0-i*0.12);if(rnd()<0.5)blk('ice',x+1,gy+0.5,z,0.9);}}
{let placed=0;for(let k=0;k<120&&placed<14;k++){const th=rnd()*Math.PI*2-Math.PI;if(!hillOK(th))continue;const e=0.86+rnd()*0.12,[x,z]=hillAt(th,e),gy=gH(x,z);if(gy<-29||gy>-14||Math.hypot(x-STX[0],z-STX[1])<12)continue;placed++;
  if(placed%2){// a pebble cairn: the penguins' trail markers
    for(let i=0;i<4;i++)sb(0.9-i*0.18,0.32,0.9-i*0.18,i%2?0x6b6f7d:0x8a8f99,x,gy+0.16+i*0.3,z,false);}
  else{// a penguin flag made from a plank and a scrap of sail
    sb(0.14,3.2,0.14,0x6d4429,x,gy+1.6,z,true);const f=sb(1.2,0.7,0.05,[0xe4572e,0x3a86ff,0xf2b134,0x2f8f83][placed%4],x+0.62,gy+2.85,z,false);f.rotation.y=rnd()*3;}}}
// the TEF Field Station: a research hut on stilts at the foot of the north hill, with stairs down from the door, facing the colony
const TEFST=(()=>{const [x,z]=hillAt(ST_TH,ST_E);return {x,z,y:gH(x,z)};})();
const TEFBOARD={x:TEFST.x-3.6,z:TEFST.z+5.4};   // moved below, once the stairs are built: beside the quest terminal at the foot of the stairs
{const {x,z}=TEFST,y=Math.max(...[[-3.6,-3],[3.6,-3],[-3.6,3],[3.6,3],[0,0]].map(([a,b])=>gH(x+a,z+b)))+1.5;
  const R=addRoom({x,z,rot:0,kind:'station',shape:'rect',hw:2.92,hd:2.22,bound:9,camY:2.95,ceil:3.4,y,light:[0,2.8,0]});
  const B=(w,h,d,c,lx,yy,lz,cast=true)=>{const [px,pz]=toWorld(R,lx,lz);const e=sb(w,h,d,c,px,yy,pz,cast);e.rotation.y=R.rot;return e;};
  for(const [a,b] of[[-3.4,-2.8],[3.4,-2.8],[-3.4,2.8],[3.4,2.8],[0,-2.8],[0,2.8]]){const [px,pz]=toWorld(R,a,b),g=gH(px,pz);sb(0.3,y-g+0.4,0.3,0x8a8f99,px,(y+g)/2-0.2,pz,true);}
  B(7.2,0.3,6.0,0x5d6470,0,y-0.15,0);B(2.0,0.3,1.0,0x5d6470,1.4,y-0.15,3.4);
  B(6.4,0.04,4.9,0x7a8696,0,y+0.02,0,false);
  // walls (the door is on the front, a little to the right)
  const WC=0xe4572e;B(6.4,3.4,0.25,WC,0,y+1.7,-2.38);B(0.25,3.4,5.0,WC,-3.08,y+1.7,0);B(0.25,3.4,5.0,WC,3.08,y+1.7,0);
  B(3.75,3.4,0.25,WC,-1.33,y+1.7,2.38);B(1.0,3.4,0.25,WC,2.7,y+1.7,2.38);B(1.6,0.7,0.25,WC,1.4,y+3.05,2.38);
  B(0.14,2.72,0.34,0x3e2715,0.62,y+1.36,2.38);B(0.14,2.72,0.34,0x3e2715,2.18,y+1.36,2.38);B(1.7,0.14,0.34,0x3e2715,1.4,y+2.7,2.38);
  B(6.8,0.3,5.4,0xf4f8fc,0,y+3.55,0);B(6.1,3.3,0.04,0xf1ead8,0,y+1.68,-2.24,false);B(0.04,3.3,4.45,0xf1ead8,-2.94,y+1.68,0,false);B(0.04,3.3,4.45,0xf1ead8,2.94,y+1.68,0,false);B(6.1,0.04,4.5,0xf1ead8,0,y+3.36,0,false);
  for(const [lx,lz,w,d] of[[-1.4,2.38,1.6,0.32],[-3.08,0.3,0.32,1.4],[3.08,-0.8,0.32,1.4]]){const [px,pz]=toWorld(R,lx,lz);GLOWB.push([w,0.9,d,0xcfeeff,px,y+1.9,pz,R.rot]);}
  // stairs down from the door to the snow, with a rail on each side
  const n=Math.max(2,Math.ceil((y-Math.min(gH(...toWorld(R,1.4,6)),gH(...toWorld(R,1.4,4))))/0.38));R.stairs={x0:0.62,x1:2.18,z0:3.9,len:n*0.5};
  for(let i=0;i<n;i++){const top=y-(i+1)*0.38;B(1.56,0.14,0.52,0x6d4429,1.4,top-0.07,4.15+i*0.5);const [px,pz]=toWorld(R,1.4,4.15+i*0.5),g=gH(px,pz);if(top-g>0.3)B(1.56,top-g,0.1,0x5a3a22,1.4,(top+g)/2,3.95+i*0.5);}
  for(const sx of[0.6,2.2]){for(let i=0;i<=n;i+=2){const [px,pz]=toWorld(R,sx,3.9+i*0.5);const top=y-i*0.38;B(0.1,1.0,0.1,0x5a3a22,sx,top+0.5,3.9+i*0.5);}
    const e=B(0.08,0.08,n*0.5+0.1,0x5a3a22,sx,y+1.0-n*0.19,3.9+n*0.25);e.rotation.x=Math.atan2(0.38,0.5);}
  // solar panel, radio mast and the green TEF flag, and the sign over the door
  const sp=B(2.4,0.08,1.4,0x1f3b6f,-1.2,y+3.95,-0.6,false);sp.rotation.x=0.5;
  {const [mx,mz]=toWorld(R,-2.6,-1.8);sb(0.12,4.5,0.12,0x8a8f99,mx,y+5.9,mz,true);sb(1.4,0.8,0.05,0xffffff,mx-0.75,y+7.7,mz,false);
   const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.8),logoMat('img/globe-turquoise.png',256,146,'#ffffff',0.07));fl.position.set(mx-0.75,y+7.7,mz+0.03);scene.add(fl);const fl2=fl.clone();fl2.rotation.y=Math.PI;fl2.position.z=mz-0.03;scene.add(fl2);}
  {const [px,pz]=toWorld(R,-1.0,2.53);const sg=new THREE.Mesh(new THREE.PlaneGeometry(3.6,0.75),nameMat('TEF STATION','#ffffff','#1f2d4f'));sg.position.set(px,y+2.95,pz);sg.rotation.y=R.rot;scene.add(sg);}
  // the noticeboard by the stairs (its logbook can be read): beside the quest terminal at the foot of the stairs, facing the colony
  {const [bx,bz]=toWorld(R,-3.6,3.9+R.stairs.len+0.7);TEFBOARD.x=bx;TEFBOARD.z=bz;}
  {const Bd=TEFBOARD,by=gH(Bd.x,Bd.z);sb(0.14,1.6,0.14,0x6d4429,Bd.x-0.9,by+0.8,Bd.z,true);sb(0.14,1.6,0.14,0x6d4429,Bd.x+0.9,by+0.8,Bd.z,true);sb(2.2,1.3,0.12,0x8a5a36,Bd.x,by+1.7,Bd.z,true);
   const bd=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.1),logoMat('img/globe-turquoise.png',512,282,'#ffffff',0.07));bd.position.set(Bd.x,by+1.7,Bd.z-0.1);bd.rotation.y=Math.PI;scene.add(bd);
   const bd2=new THREE.Mesh(bd.geometry,bd.material);bd2.position.set(Bd.x,by+1.7,Bd.z+0.1);scene.add(bd2);bd2.updateMatrix();bd2.updateMatrixWorld(true);}   // its own mesh (a clone kept the back one's turn, so this side looked blank)
  // inside: a bunk bed, a desk with a laptop and the radio, a heater, a shelf of sample jars, a map on the wall
  furn(R,-1.45,-1.5,1.57,BUNK(0x2f8f53),[1.5,2.5]);furn(R,1.6,-1.75,0,DESK(),[1.7,0.9]);furn(R,1.6,-0.75,0,STOOL());
  furn(R,2.45,0.95,-1.57,STOVE(),[1.3,1.1]);furn(R,-2.7,1.2,1.57,SHELF(),[0.5,1.6]);furn(R,0,0.6,0,RUG(0x1f3b6f,0x7fc8f8));
  // posters: the TEF globe inside on the back wall, The Earth Foundation on the outside of the right wall
  {B(0.92,1.7,0.06,0x2b2f3a,0.2,y+1.9,-2.2,false);const [px,pz]=toWorld(R,0.2,-2.16);const pm=new THREE.Mesh(new THREE.PlaneGeometry(0.82,1.6),logoMat('img/globe-turquoise.png',200,390,'#ffffff',0.1));pm.position.set(px,y+1.9,pz);pm.rotation.y=R.rot;scene.add(pm);LOOKF.push({k:'poster',x:px,y:y+1.9,z:pz,R,s:0.85});}
  {B(0.06,1.34,1.74,0x2b2f3a,3.23,y+1.9,1.2,false);const [px,pz]=toWorld(R,3.27,1.2);const pm=new THREE.Mesh(new THREE.PlaneGeometry(1.64,1.24),logoMat('img/earth-foundation-teal.png',400,302,'#ffffff',0.07));pm.position.set(px,y+1.9,pz);pm.rotation.y=R.rot+Math.PI/2;scene.add(pm);LOOKF.push({k:'poster',x:px,y:y+1.9,z:pz,R,s:0.85});}
  R.walls.push({x0:-3.4,x1:3.4,z0:-2.9,z1:-2.25},{x0:-3.4,x1:-2.95,z0:-2.9,z1:2.9},{x0:2.95,x1:3.4,z0:-2.9,z1:2.9},{x0:-3.4,x1:0.68,z0:2.25,z1:2.6},{x0:2.12,x1:3.4,z0:2.25,z1:2.6});
  R.floorAt=(lx,lz)=>{if(Math.abs(lx)<3.55&&Math.abs(lz)<2.95)return y;if(lx>0.45&&lx<2.35&&lz>=2.9&&lz<3.95)return y;const S=R.stairs;if(lx>S.x0&&lx<S.x1&&lz>=3.9&&lz<3.9+S.len)return y-(lz-3.9)*0.76;return -1e9;};
  R.door=toWorld(R,1.4,3.9+R.stairs.len+0.8);R.roofY=y+3.9;}
// glowing windows, screens and lamps: one mesh that is never shaded
if(GLOWB.length){const g=mergeBoxes(GLOWB);g.material=new THREE.MeshBasicMaterial({vertexColors:true});g.material.toneMapped=false;g.castShadow=false;g.receiveShadow=false;scene.add(g);}
bake();bakeBlocks();

// models placed after the scene is baked
// ---------- the Earth Voyager: a blocky cruise ship (bow toward +x) ----------
function nameMat(text,bg,fg){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const x=cv.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,96);
  x.font='700 58px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle=fg;x.fillText(text,256,50);const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t,transparent:bg==='rgba(0,0,0,0)'});}
function buildCruise(){const g=new THREE.Group(),B=[],W=0xf7f9fc,NV=0x1f2d4f,RD=0xc8342b,GL=0x2f5f8c,RL=0xe8edf2;
  // hull: navy below the waterline, a red boot-top, white sides, a tapered bow
  for(let x=-17;x<17;x+=1){const t=x>10?Math.pow((x-10)/7,1.5):x<-15?(-15-x)/4:0,w=7.4*(1-t*0.82);
    B.push([1.02,1.9,w*0.9,NV,x+0.5,-1.25,0],[1.02,0.6,w,RD,x+0.5,-0.05,0],[1.02,3.35,w,W,x+0.5,1.92,0],[1.02,0.2,w+0.04,NV,x+0.5,3.3,0],[1.02,0.12,w-0.2,0xc9b48f,x+0.5,3.56,0]);
    if(x>-16&&x<14)for(const s of[-1,1])for(const y of[1.5,2.5])B.push([0.34,0.34,0.05,GL,x+0.5,y,s*(w/2+0.01)]);
    for(const s of[-1,1])B.push([0.08,0.8,0.08,RL,x+0.5,4.0,s*(w/2-0.1)],[1.02,0.08,0.08,RL,x+0.5,4.4,s*(w/2-0.1)]);}
  // decks with window bands
  const deck=(x0,x1,hw,y0,y1)=>{B.push([x1-x0,y1-y0,hw*2,W,(x0+x1)/2,(y0+y1)/2,0],[x1-x0+0.1,0.14,hw*2+0.1,0xdfe6ee,(x0+x1)/2,y1-0.02,0]);
    for(let x=x0+0.7;x<x1-0.5;x+=1.2)for(const s of[-1,1])B.push([0.85,(y1-y0)*0.42,0.05,GL,x,(y0+y1)/2+0.15,s*(hw+0.01)]);
    for(let x=x0;x<=x1;x+=1)for(const s of[-1,1])B.push([0.07,0.7,0.07,RL,x,y1+0.35,s*(hw-0.08)]);B.push([x1-x0,0.07,0.07,RL,(x0+x1)/2,y1+0.7,hw-0.08],[x1-x0,0.07,0.07,RL,(x0+x1)/2,y1+0.7,-hw+0.08]);};
  deck(-10,12,3.2,3.6,5.8);deck(-7,9,2.8,5.8,7.8);
  // the bridge, with wings that stick out over the sides
  B.push([5.5,1.8,7.8,W,6.8,8.7,0],[0.06,0.9,6.6,GL,9.56,8.9,0],[5.6,0.18,8.0,0xdfe6ee,6.8,9.62,0],[0.2,2.6,0.2,0xdfe6ee,7.5,11,0],[1.4,0.12,0.12,0xdfe6ee,7.5,11.9,0],[0.4,0.4,0.4,RD,7.5,12.3,0]);
  // two funnels: red with a white band and a navy top
  for(const fx of[-1.5,-4.8])B.push([1.9,3.6,2.4,RD,fx,9.6,0],[1.94,0.5,2.44,W,fx,10.2,0],[1.96,0.45,2.46,NV,fx,11.3,0]);
  // lifeboats along deck one
  for(let x=-8;x<=10;x+=3.6)for(const s of[-1,1])B.push([2.6,0.9,1.0,0xf28c28,x,4.9,s*3.75],[2.4,0.2,0.9,0xffffff,x,5.42,s*3.75],[0.1,1.3,0.1,0xdfe6ee,x-1.1,5.4,s*3.45],[0.1,1.3,0.1,0xdfe6ee,x+1.1,5.4,s*3.45]);
  // a little pool and deck chairs on the aft deck
  B.push([2.4,0.3,3.6,0x3fb4e8,-8.6,5.95,0],[2.7,0.2,3.9,0xdfe6ee,-8.6,5.85,0]);for(let k=0;k<3;k++)B.push([0.6,0.25,1.4,0x2f8f83,-15+k*1.6,3.85,-2.0],[0.6,0.5,0.2,0x2f8f83,-15+k*1.6,4.1,-2.6]);
  const m=mergeBoxes(B);g.add(m);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),nameMat('EARTH VOYAGER','rgba(0,0,0,0)','#1f2d4f'));p.position.set(6,2.05,s*3.73);if(s<0)p.rotation.y=Math.PI;g.add(p);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.8),nameMat('TEF','#ffffff','#1f7a2e'));f.position.set(-1.5,9.9,s*1.23);if(s<0)f.rotation.y=Math.PI;g.add(f);
    const f2=f.clone();f2.position.x=-4.8;g.add(f2);}
  return g;}
const ship=buildCruise();scene.add(ship);ship.position.set(114,-0.6,DOCK.z-6.6);const SHIPY=-0.6,SHIP0=ship.position.clone();
// icebergs out at sea, seen from the cruise ship on the way in
[[230,40,9,6],[268,-30,13,9],[312,60,7,5],[340,-12,15,10],[390,30,10,7],[300,-70,8,6]].forEach(([x,z,w,h])=>{const g=mergeBoxes([[w,h,w*0.8,0xeef6fc,0,h/2-1,0],[w*0.7,h*0.5,w*0.6,0xdcecf8,w*0.1,h+h*0.25-1,0.2],[w*1.05,1.2,w*0.85,0x9ccdf0,0,-0.4,0]]);g.position.set(x,-0.6,z);g.rotation.y=x*0.3;scene.add(g);});
const shipWrecks=[],WRECKCOL=[];
// old sailing ships at full size (L = length in blocks): run aground long ago, listing over and half sunk in the snow,
// lying lengthways at the edges of the open ground so the paths stay clear. Each hull gets a bump box.
{const wreck=(x,y0,z,L,ry,heel,sink)=>{const w=prop('ship',x,z,L,ry,'z');w.position.y+=y0-L*sink;w.rotation.z=heel;w.userData.L=L;shipWrecks.push(w);
    const c=Math.abs(Math.cos(ry)),sn=Math.abs(Math.sin(ry)),hl=L*0.42,hb=L*0.1;WRECKCOL.push({x0:x-hl*sn-hb*c,x1:x+hl*sn+hb*c,z0:z-hl*c-hb*sn,z1:z+hl*c+hb*sn});return w;};
  wreck(72,0,-12,28,Math.PI/2+0.12,0.36,0.1);                // on the open ice east of the icicle canyon, well off the path from the dock
  wreck(19,0,15.6,22,Math.PI/2+0.04,0.2,0.1);              // jammed against the icicle canyon's south wall by the arch: the bear's junk came from her
  wreck(-151,GY,76,26,Math.PI/2-0.27,0.32,0.12);}            // run aground at the foot of the hills by the crèche
{const lb=prop('boat',48,zc(48)+7,7,2.2,'z');lb.rotation.z=Math.PI*0.92;lb.position.y+=1.6;}   // a full-size lifeboat, upside down
DEBRIS.forEach(([k,x,z,s,r,ax])=>prop(k,x,z,s,r,ax));
// the closed gate at the top of the road out of the valley, with a sign
{const G=ROADOUT.gate,y=gH(G.x,G.z),g=grp(scene,G.x,y,G.z);g.rotation.y=G.ry+Math.PI;const W=0x7b4e2e,D=0x5e3b22;
  for(const s of[-1,1]){box(g,0.3,2.6,0.3,D,s*2.5,1.3,0);box(g,0.42,0.2,0.42,0xf6f7fb,s*2.5,2.66,0);}
  for(const [y2,rz] of[[0.7,0.05],[1.35,-0.04],[2.0,0.03]]){const b=box(g,5.2,0.22,0.14,W,0,y2,0);b.rotation.z=rz;}
  {const b=box(g,5.4,0.2,0.14,W,0,1.35,0.02);b.rotation.z=0.42;}
  const sp=box(g,0.18,1.9,0.18,D,-3.6,0.95,0.6);const sg=new THREE.Mesh(new THREE.BoxGeometry(2.3,0.62,0.1),[0,0,0,0,signMat('COMING SOON','#8a5a36'),0].map(m=>m||new THREE.MeshLambertMaterial({color:W})));
  sg.position.set(-3.6,1.95,0.7);g.add(sg);const s2=new THREE.Mesh(new THREE.BoxGeometry(2.3,0.5,0.1),[0,0,0,0,signMat('TO NEW LANDS','#6d4429'),0].map(m=>m||new THREE.MeshLambertMaterial({color:W})));s2.position.set(-3.6,1.35,0.7);g.add(s2);
  // snow drifts against the gate
  for(const [x2,s2v] of[[-1.4,1.2],[0.9,0.9],[2.1,1.1]])box(g,s2v*1.4,s2v*0.5,s2v,0xffffff,x2,s2v*0.22,-0.8);
  ROADOUT.gateY=y;}
// a signpost where the path to Fin's fishing grounds leaves the road out of the valley (the sign faces people coming up the road)
{const [ax,az]=FPATH[0],[bx,bz]=FPATH[1],x=ax-1.6,z=az+2.4,y=gH(x,z),g=grp(scene,x,y,z);g.rotation.y=Math.atan2(bx-ax,bz-az)+Math.PI/2;const W=0x7b4e2e,D=0x5e3b22;
  box(g,0.2,2.2,0.2,D,0,1.1,0);const sg=new THREE.Mesh(new THREE.BoxGeometry(2.7,0.6,0.1),[0,0,0,0,signMat('FISHING GROUNDS','#2f6ea8'),signMat('FISHING GROUNDS','#2f6ea8')].map(m=>m||new THREE.MeshLambertMaterial({color:W})));
  sg.position.set(1.5,1.85,0);g.add(sg);box(g,0.3,0.3,0.12,W,2.9,1.85,0).rotation.z=Math.PI/4;}
VALLEY_PROPS.forEach(([k,x,z,s,r,ax])=>{const g=prop(k,x,z,s,r,ax==='g'?'y':ax);g.position.y+=ax==='g'?groundY(x,z):GY;});
prop('textiles',99.5,DOCK.z+0.6,0.8,0.3);prop('barrels',101.6,DOCK.z-0.7,0.8,1.2);

const colliders=[
  {x0:-10.2,x1:7.2,z0:-40,z1:AZ-3.3},{x0:-10.2,x1:7.2,z0:AZ+3.3,z1:40},         // the ice ridge around the arch
  {x0:HUT.x-2.4,x1:HUT.x+2.4,z0:HUT.z-2.2,z1:HUT.z+2.2},                                               // hut
  {x0:-79.6,x1:-77.5,z0:-8.2,z1:-6.0},{x0:-167.5,x1:-162,z0:20.6,z1:25.4},{x0:-122.6,x1:-114.6,z0:-76.2,z1:-69.6},
  {x0:-113.5,x1:-108.5,z0:54.6,z1:58.4},{x0:-199,x1:-197,z0:-42,z1:-40},
  {x0:ROADOUT.gate.x-3,x1:ROADOUT.gate.x+3,z0:ROADOUT.gate.z-3,z1:ROADOUT.gate.z+3,gate:true},   // the closed gate (it spans the road; a box is enough)
  {x0:PLANKPILE.x-1.6,x1:PLANKPILE.x+1.6,z0:PLANKPILE.z-1.6,z1:PLANKPILE.z+1.6},   // the builders' plank pile
  ...DEBRIS.map(([k,x,z,s])=>({x0:x-s*0.55,x1:x+s*0.55,z0:z-s*0.55,z1:z+s*0.55})),...TOWNCOL,...WRECKCOL   // the debris, the town, the wrecks' hulls
];
// ---------- footprints ----------
const FP=[];let fpi=0;
for(let i=0;i<180;i++){const m=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:0x9db8d2,transparent:true,opacity:0,depthWrite:false}));m.position.y=0.006;m.renderOrder=1;m.visible=false;scene.add(m);FP.push({m,life:0});}
function stamp(x,z,rot,w,l){const f=FP[fpi++%FP.length];f.m.position.x=x;f.m.position.z=z;f.m.position.y=groundY(x,z)+0.012;f.m.rotation.y=rot;f.m.scale.set(w,0.01,l);f.life=1;f.m.visible=true;}

// ---------- falling snow ----------
const sp=new Float32Array(520*3),sv=new Float32Array(520);
const SN=reduce||LITE?260:520;
for(let i=0;i<SN;i++){sp[i*3]=(rnd()-.5)*60;sp[i*3+1]=rnd()*22;sp[i*3+2]=(rnd()-.5)*60;sv[i]=0.7+rnd()*1.2;}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
const fcv=document.createElement('canvas');fcv.width=fcv.height=32;{const x=fcv.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,15);g.addColorStop(0,'#fff');g.addColorStop(.55,'rgba(255,255,255,.95)');g.addColorStop(.75,'rgba(150,180,210,.55)');g.addColorStop(1,'rgba(150,180,210,0)');x.fillStyle=g;x.fillRect(0,0,32,32);}
const snow=new THREE.Points(sg,new THREE.PointsMaterial({size:0.26,map:new THREE.CanvasTexture(fcv),transparent:true,depthWrite:false}));scene.add(snow);

// ---------- hearts ----------
const heartTex=glyph('\u2665','#ff4f87',false),HP=[];let hpi=0;
for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:heartTex,depthTest:true,depthWrite:false,transparent:true}));s.visible=false;s.renderOrder=10;scene.add(s);HP.push({s,life:0,vy:0,size:0.5,vx:0});}
function heart(pos,n){const h=HP[hpi++%HP.length];h.s.visible=true;h.s.position.set(pos.x+(rnd()-.5)*0.6,pos.y+1.3,pos.z+(rnd()-.5)*0.4);h.life=1;h.vy=1.6+rnd()*1.2;h.vx=(rnd()-.5)*1.4;h.size=0.45+Math.min(n,25)*0.025;}

// ---------- player ----------
const SKINS=[0xffe0c4,0xf1c7a1,0xd9a273,0xb07a4f,0x8d5a3b,0x5a3622];
const HAIRC=[0x2a1d17,0x6b4226,0xd9a441,0xeadbb8,0xc0462e,0x3b5bdb];
const CLOTH=[0xe4572e,0x2f8f83,0xf2b134,0x6a5acd,0x3a86ff,0xf28cb1,0x2b2f3d,0xf7f7f2];
const BOOTC=[0x3b3f58,0x8b4a2b,0xe4572e,0xf2b134,0x2f8f83];
const SIL=0x23262f;
const CFG={body:'boy',skin:2,hair:'short',hairC:0,hat:'chullo',hatC:4,jacket:'parka',jacketC:0,boots:'snow',bootsC:0,walk:'playful',badge:'tree',cape:'tef',acc:[]};
// chest prints and cape lettering drawn on canvas
const decalCache={};
function decal(kind){if(decalCache[kind])return decalCache[kind];const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');let T=null;
  // the TEF globe, drawn as soon as its picture has loaded
  const globe=(cx,cy,sz)=>{const im=logoImg('img/globe-turquoise.png');const dr=()=>{x.drawImage(im,cx-sz/2,cy-sz/2,sz,sz);if(T)T.needsUpdate=true;};if(im.complete&&im.naturalWidth)dr();else im.addEventListener('load',dr);};
  const txt=(t,c,px,py,sz)=>{x.font=`900 ${sz}px system-ui,sans-serif`;x.textBaseline='middle';x.lineWidth=sz*0.16;x.strokeStyle='rgba(0,0,0,.25)';x.strokeText(t,px,py);x.fillStyle=c;x.fillText(t,px,py);};
  if(kind==='heart'){globe(64,64,112);x.fillStyle='#7a0f18';x.beginPath();x.moveTo(196,100);x.bezierCurveTo(150,70,160,28,196,46);x.bezierCurveTo(232,28,242,70,196,100);x.fill();}
  if(kind==='tree'){globe(54,64,100);x.fillStyle='#1e7a2a';[[128,22,22],[128,40,30],[128,60,38]].forEach(([cx,y,w])=>{x.beginPath();x.moveTo(cx,y-14);x.lineTo(cx-w/2,y+12);x.lineTo(cx+w/2,y+12);x.fill();});x.fillStyle='#6b3d1e';x.fillRect(122,72,12,16);
    x.fillStyle='#ffd21f';for(let i=0;i<8;i++){const a=i/8*Math.PI*2;x.beginPath();x.arc(206+Math.cos(a)*15,62+Math.sin(a)*15,9,0,7);x.fill();}x.fillStyle='#7a4a16';x.beginPath();x.arc(206,62,10,0,7);x.fill();}
  // the cape and the logo chest print show the TEF globe from the img folder (cream on dark cloth, dark on light cloth)
  if(kind==='cape')return decalCache[kind]=new THREE.MeshLambertMaterial({map:logoTex('img/globe-cream.png',256,256,null,0.04),transparent:true,depthWrite:false});
  if(kind==='logo_d'||kind==='logo_l')return decalCache[kind]=new THREE.MeshLambertMaterial({map:logoTex(kind==='logo_l'?'img/globe-black.png':'img/globe-cream.png',256,128,null,0.05),transparent:true,depthWrite:false});
  const t=new THREE.CanvasTexture(cv);T=t;return decalCache[kind]=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false});}
const PLANE=new THREE.PlaneGeometry(1,1);
function plane(p,mt,w,h,x,y,z,ry=0){const m=new THREE.Mesh(PLANE,mt);m.scale.set(w,h,1);m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=2;p.add(m);return m;}
const WALK={playful:{f:15,leg:0.85,arm:1.05,out:0.25,bob:0.22,tilt:0.1,sway:0,head:0.1},graceful:{f:10,leg:0.45,arm:0.35,out:0.05,bob:0.07,tilt:0.02,sway:0.16,head:0.07},steady:{f:12,leg:0.6,arm:0.6,out:0,bob:0.1,tilt:0.03,sway:0,head:0.02}};
const player=grp(scene,70,0,6),pb=grp(player,0,0,0);const P={};
const dark=c=>c===SIL?SIL:new THREE.Color(c).multiplyScalar(0.74).getHex();
const OL=new THREE.MeshBasicMaterial({color:0x10131c,side:THREE.BackSide});const OLB=new THREE.MeshBasicMaterial({color:0x1a2232,side:THREE.BackSide});
function outline(root,th=0.05){const list=[];root.traverse(m=>{if(m.isMesh&&m.geometry===BOX&&!m.userData.ol&&m.material!==OL){const s=m.scale;if(Math.min(s.x,s.y,s.z)>=0.09)list.push(m);}});
  list.forEach(m=>{const o=new THREE.Mesh(BOX,OL);o.userData.ol=1;o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.set(m.scale.x+th,m.scale.y+th,m.scale.z+th);o.visible=m.visible;m.parent.add(o);});}
function buildPlayer(){
  while(pb.children.length)pb.remove(pb.children[0]);
  const sil=CFG.body==='hidden',C=c=>sil?SIL:c;
  const skin=C(SKINS[CFG.skin]),hc=C(HAIRC[CFG.hairC]),jc=C(CLOTH[CFG.jacketC]),hat=C(CLOTH[CFG.hatC]),bc=C(BOOTC[CFG.bootsC]),pants=C(0x3b3f58),mit=C(0x2f3350),fur=C(0xf6ecda),eye=sil?0xffffff:0x1d1410;
  const bd=P.bd=grp(pb,0,0,0);
  P.legL=grp(bd,-0.21,0.62,0);P.legR=grp(bd,0.21,0.62,0);
  for(const leg of[P.legL,P.legR]){box(leg,0.3,0.45,0.32,pants,0,-0.22,0);
    if(CFG.boots==='snow'){box(leg,0.36,0.26,0.46,bc,0,-0.48,0.05);box(leg,0.38,0.07,0.48,C(0x2a2d40),0,-0.6,0.05);box(leg,0.37,0.05,0.47,C(0xeef2f6),0,-0.36,0.05);}
    else if(CFG.boots==='wellies'){box(leg,0.35,0.46,0.42,bc,0,-0.4,0.04);box(leg,0.05,0.3,0.02,C(0xffffff),0.1,-0.36,0.255,false);}
    else{box(leg,0.38,0.3,0.46,bc,0,-0.47,0.05);box(leg,0.44,0.13,0.5,fur,0,-0.29,0.04);}}
  if(CFG.jacket==='parka'){box(bd,0.92,0.8,0.62,jc,0,1.0,0);box(bd,0.06,0.66,0.02,dark(jc),0,1.0,0.315,false);box(bd,0.97,0.11,0.66,fur,0,0.62,0);box(bd,0.22,0.14,0.02,dark(jc),-0.24,0.82,0.315,false);box(bd,0.22,0.14,0.02,dark(jc),0.24,0.82,0.315,false);}
  else if(CFG.jacket==='puffer'){box(bd,1.0,0.28,0.7,jc,0,0.74,0);box(bd,0.93,0.27,0.64,dark(jc),0,1.0,0);box(bd,1.0,0.28,0.7,jc,0,1.26,0);box(bd,0.72,0.14,0.52,dark(jc),0,1.43,0);}
  else if(CFG.jacket==='sweater'){box(bd,0.94,0.86,0.64,jc,0,0.98,0);box(bd,0.97,0.12,0.67,dark(jc),0,0.6,0);box(bd,0.6,0.1,0.52,dark(jc),0,1.43,0);}
  else{box(bd,0.94,1.02,0.62,jc,0,0.92,0);[1.2,1.0,0.8].forEach(y=>box(bd,0.2,0.05,0.04,C(0xf1e3c2),0,y,0.33,false));box(bd,0.72,0.32,0.16,jc,0,1.28,-0.37);}
  const aw=CFG.jacket==='puffer'?0.32:0.26;
  P.armL=grp(bd,-0.6,1.32,0);P.armR=grp(bd,0.6,1.32,0);
  for(const a of[P.armL,P.armR]){box(a,aw,0.58,0.3,jc,0,-0.27,0);box(a,0.28,0.2,0.32,mit,0,-0.64,0);}
  const front={parka:0.312,puffer:0.352,duffle:0.312,sweater:0.322}[CFG.jacket];
  const lum=c=>{const k=new THREE.Color(c);return 0.3*k.r+0.59*k.g+0.11*k.b;};
  if(!sil&&CFG.badge!=='none')plane(bd,decal(CFG.badge==='logo'?(lum(CLOTH[CFG.jacketC])>0.55?'logo_l':'logo_d'):CFG.badge),0.78,0.39,0,1.12,front+0.004);
  const hasA=k=>Array.isArray(CFG.acc)&&CFG.acc.includes(k);
  if(CFG.cape==='tef'){P.cape=grp(bd,0,1.42,hasA('bag')?-0.66:-0.33);box(P.cape,0.98,1.36,0.05,C(0x1f7a2e),0,-0.68,0);box(P.cape,1.02,0.1,0.1,C(0x17611f),0,0,0.02);if(!sil)plane(P.cape,decal('cape'),0.7,0.7,0,-0.62,-0.03,Math.PI);}else P.cape=null;
  const SNO=C(0xf3f7fb);[[-0.44,1.43,0.04,0.24,0.07,0.2],[0.47,1.42,-0.02,0.2,0.06,0.18],[0.12,1.2,0.33,0.08,0.09,0.02],[-0.3,0.95,0.33,0.07,0.1,0.02]].forEach(([x,y,z,w,hh,d])=>box(bd,w,hh,d,SNO,x,y,z,false));
  [P.legL,P.legR].forEach((l,i)=>box(l,0.26,0.06,0.2,SNO,i?0.03:-0.03,-0.3,0.12,false));
  // chibi proportions: a small body and a big head that floats just above it
  bd.scale.setScalar(0.82);P.headY=1.84;
  const h=P.head=grp(pb,0,P.headY,0);h.scale.setScalar(1.38);
  box(h,0.8,0.76,0.74,skin,0,0,0);
  box(h,0.08,0.18,0.14,skin,-0.42,-0.02,0);box(h,0.08,0.18,0.14,skin,0.42,-0.02,0);
  P.eyes=[-0.17,0.17].map(x=>{const e=grp(h,x,0.0,0.375);box(e,0.15,0.21,0.03,eye,0,0,0,false);if(!sil){box(e,0.06,0.06,0.01,0xffffff,0.028,0.05,0.02,false);box(e,0.03,0.03,0.01,0xffffff,-0.035,-0.055,0.02,false);}
    if(CFG.body==='girl'){const l=box(e,0.06,0.03,0.02,eye,x<0?-0.07:0.07,0.08,0,false);l.rotation.z=x<0?0.5:-0.5;}return e;});
  P.brows=[-0.15,0.15].map(x=>box(h,0.15,0.04,0.03,sil?0xffffff:new THREE.Color(HAIRC[CFG.hairC]).multiplyScalar(0.6).getHex(),x,0.17,0.379,false));
  P.sweat=[[0.47,0.25],[-0.45,0.1]].map(([x,y])=>{const d=box(h,0.08,0.13,0.08,0x8fd0ff,x,y,0.2,false);d.visible=false;d.userData.y0=y;return d;});
  P.mouthO=box(h,0.13,0.15,0.03,sil?0xffffff:0x5a1f1f,0,-0.24,0.379,false);P.mouthO.visible=false;
  P.mouth=grp(h,0,-0.23,0.375);const mc=sil?0xffffff:0x1d1410;box(P.mouth,0.2,0.045,0.03,mc,0,0,0,false);box(P.mouth,0.045,0.045,0.03,mc,-0.12,0.035,0,false);box(P.mouth,0.045,0.045,0.03,mc,0.12,0.035,0,false);
  P.blush=sil?[]:[-0.25,0.25].map(x=>box(h,0.13,0.06,0.02,0xff9aa2,x,-0.1,0.375,false));
  const hood=CFG.hat==='hood';
  if(!hood){
    if(CFG.hat==='none'||CFG.hat==='muffs')box(h,0.86,0.2,0.8,hc,0,0.43,0);
    box(h,0.84,0.16,0.1,hc,0,0.32,0.35);box(h,0.84,0.52,0.14,hc,0,0.14,-0.4);
    if(CFG.hair==='short'){box(h,0.1,0.32,0.6,hc,-0.43,0.2,-0.05);box(h,0.1,0.32,0.6,hc,0.43,0.2,-0.05);}
    if(CFG.hair==='long'){box(h,0.86,1.6,0.16,hc,0,-0.52,-0.42);box(h,0.3,0.14,0.16,hc,-0.22,-1.38,-0.42);box(h,0.3,0.14,0.16,hc,0.2,-1.36,-0.44);box(h,0.12,0.78,0.26,hc,-0.45,-0.06,0.16);box(h,0.12,0.78,0.26,hc,0.45,-0.06,0.16);}
    if(CFG.hair==='pony'){box(h,0.1,0.32,0.6,hc,-0.43,0.2,-0.05);box(h,0.1,0.32,0.6,hc,0.43,0.2,-0.05);box(h,0.22,0.14,0.12,C(0xff6b9a),0,0.2,-0.5);P.tail=grp(h,0,0.16,-0.54);box(P.tail,0.24,0.6,0.22,hc,0,-0.3,-0.04);}else P.tail=null;
  }else P.tail=null;
  if(CFG.hat==='beanie'){box(h,0.9,0.34,0.84,hat,0,0.52,0);box(h,0.94,0.15,0.88,dark(hat),0,0.36,0);box(h,0.28,0.28,0.28,C(0xffffff),0,0.82,0);}
  if(CFG.hat==='flap'){box(h,0.9,0.3,0.84,hat,0,0.5,0);box(h,0.98,0.16,0.92,fur,0,0.33,0);box(h,0.12,0.44,0.38,fur,-0.5,0.04,0);box(h,0.12,0.44,0.38,fur,0.5,0.04,0);}
  if(CFG.hat==='chullo'){const G=C(0x6f727a);box(h,0.9,0.34,0.84,hat,0,0.52,0);box(h,0.94,0.15,0.88,dark(hat),0,0.36,0);box(h,0.26,0.26,0.26,G,0,0.82,0);
    for(const q of[-1,1]){box(h,0.1,0.44,0.36,G,q*0.47,0.1,0);box(h,0.04,0.34,0.04,G,q*0.47,-0.28,0);box(h,0.16,0.16,0.16,G,q*0.47,-0.48,0);}
    box(h,0.14,0.06,0.1,C(0xf3f7fb),-0.25,0.71,0.2,false);box(h,0.1,0.06,0.1,C(0xf3f7fb),0.28,0.7,0.12,false);}
  if(CFG.hat==='muffs'){const MB=C(0xa8dcff);box(h,0.9,0.07,0.12,MB,0,0.58,0);box(h,0.07,0.36,0.12,MB,-0.45,0.4,0);box(h,0.07,0.36,0.12,MB,0.45,0.4,0);box(h,0.14,0.3,0.3,MB,-0.49,0.0,0);box(h,0.14,0.3,0.3,MB,0.49,0.0,0);}
  if(hood){box(h,0.66,0.13,0.06,hc,0,0.31,0.39,false);box(h,0.14,0.22,0.06,hc,-0.26,0.22,0.39,false);box(h,0.12,0.16,0.06,hc,0.27,0.25,0.39,false);box(h,0.98,0.98,0.84,jc,0,0.05,-0.1);box(h,0.92,0.12,0.1,fur,0,0.44,0.34);box(h,0.12,0.9,0.1,fur,-0.46,0.04,0.34);box(h,0.12,0.9,0.1,fur,0.46,0.04,0.34);}
  // ----- accessories (any mix of them) -----
  const GOLD=C(0xf2c037),SILV=C(0xc9d1dc),DK2=C(0x14161d);
  const chainU=(par,x0,y0,yb,z,col,sz)=>{const N=12;for(let i=0;i<=N;i++){const t=-1+2*i/N,x=x0*t,y=yb+(y0-yb)*t*t,sl=2*(y0-yb)*t/x0,l=box(par,sz*1.4,sz,0.03,col,x,y,z,false);l.rotation.z=Math.atan(sl);}};
  if(hasA('bag')){const BG=C(0xe4572e),BD=C(0xb43c1f);box(bd,0.74,0.84,0.32,BG,0,1.0,-0.5);box(bd,0.76,0.3,0.34,BD,0,1.3,-0.51);box(bd,0.46,0.3,0.06,BD,0,0.82,-0.68);
    box(bd,0.86,0.22,0.22,C(0x3a86ff),0,1.52,-0.5);for(const q of[-1,1])box(bd,0.1,0.62,0.04,C(0x3b3f58),q*0.26,1.13,front+0.02,false);}
  if(hasA('scarf')){const SC=hat,SD=dark(hat);box(bd,1.02,0.2,0.74,SC,0,1.47,0);box(bd,1.04,0.05,0.76,SD,0,1.47,0,false);
    box(bd,0.22,0.56,0.08,SC,-0.24,1.2,front+0.05);box(bd,0.23,0.06,0.09,SD,-0.24,1.1,front+0.05,false);box(bd,0.23,0.06,0.09,SD,-0.24,1.28,front+0.05,false);box(bd,0.24,0.08,0.1,C(0xffffff),-0.24,0.9,front+0.05,false);}
  if(hasA('chain')){chainU(bd,0.3,1.44,1.16,front+0.03,GOLD,0.06);box(bd,0.16,0.16,0.04,GOLD,0,1.06,front+0.04,false);box(bd,0.07,0.07,0.02,C(0x2f8f53),0,1.06,front+0.065,false);}
  if(hasA('tag')){const lo=hasA('chain')?0.9:0.98;chainU(bd,0.24,1.44,lo+0.12,front+0.025,SILV,0.045);box(bd,0.15,0.22,0.03,SILV,0,lo,front+0.04,false);
    box(bd,0.09,0.02,0.01,C(0x7d8794),0,lo+0.04,front+0.06,false);box(bd,0.07,0.02,0.01,C(0x7d8794),0,lo-0.01,front+0.06,false);box(bd,0.09,0.02,0.01,C(0x7d8794),0,lo-0.06,front+0.06,false);}
  if(hasA('watch')){box(P.armL,aw+0.04,0.09,0.34,C(0x2b2f3a),0,-0.5,0,false);box(P.armL,0.03,0.13,0.15,C(0x9fe3ff),-(aw/2+0.035),-0.5,0,false);box(P.armL,0.035,0.15,0.17,C(0x2b2f3a),-(aw/2+0.02),-0.5,0,false);}
  if(hasA('shades')){for(const x of[-0.18,0.18]){box(h,0.27,0.2,0.03,DK2,x,0.0,0.397,false);if(!sil)box(h,0.07,0.035,0.01,C(0xffffff),x-0.06,0.05,0.414,false);}
    box(h,0.12,0.045,0.03,DK2,0,0.06,0.397,false);box(h,0.62,0.045,0.035,DK2,0,0.095,0.398,false);for(const x of[-0.42,0.42])box(h,0.035,0.045,0.42,DK2,x,0.07,0.2,false);}
  else if(hasA('specs')){const F=C(0x7a4a22);for(const x of[-0.18,0.18]){box(h,0.26,0.035,0.03,F,x,0.11,0.397,false);box(h,0.26,0.035,0.03,F,x,-0.11,0.397,false);box(h,0.035,0.22,0.03,F,x-0.115,0,0.397,false);box(h,0.035,0.22,0.03,F,x+0.115,0,0.397,false);
      if(!sil){const ln=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xcfefff,transparent:true,opacity:0.28,depthWrite:false}));ln.scale.set(0.2,0.18,0.01);ln.position.set(x,0,0.4);h.add(ln);}}
    box(h,0.1,0.035,0.03,F,0,0.05,0.397,false);for(const x of[-0.42,0.42])box(h,0.03,0.035,0.42,F,x,0.06,0.2,false);}
  outline(pb);
}
buildPlayer();

// ---------- elder emperor penguin ----------
const NAVY=0x26324d,GOLD=0xffb627;
const elder=grp(scene,IG.x+9,GY,IG.z-6),eb=grp(elder,0,0,0),E={};elder.visible=false;
box(eb,0.5,0.16,0.62,0xf08a3c,-0.38,0.08,0.3);box(eb,0.5,0.16,0.62,0xf08a3c,0.38,0.08,0.3);
box(eb,1.7,2.0,1.3,NAVY,0,1.16,0);
box(eb,1.2,1.55,0.06,0xffffff,0,1.02,0.66);box(eb,1.04,0.32,0.07,0xffe08a,0,1.72,0.665);
box(eb,1.8,0.3,1.42,0xe4572e,0,2.22,0);box(eb,0.32,0.7,0.1,0xe4572e,0.5,1.92,0.73);
box(eb,1.3,1.1,1.16,NAVY,0,2.92,0);
for(const s of[-1,1]){box(eb,0.1,0.62,0.66,GOLD,s*0.67,2.7,0.1);box(eb,0.2,0.36,0.05,0xffc94a,s*0.54,2.55,0.59,false);box(eb,0.12,0.2,0.4,GOLD,s*0.62,3.1,-0.1);}
E.eyes=[-0.28,0.28].map(x=>{const e=grp(eb,x,3.0,0.6);box(e,0.3,0.32,0.04,0xffffff,0,0,0,false);box(e,0.22,0.27,0.04,0x1d1410,0,-0.01,0.025,false);box(e,0.07,0.07,0.02,0xffffff,0.04,0.06,0.05,false);box(e,0.035,0.035,0.02,0xffffff,-0.05,-0.07,0.05,false);return e;});
E.browL=box(eb,0.42,0.12,0.06,0xffffff,-0.3,3.27,0.6,false);E.browR=box(eb,0.42,0.12,0.06,0xffffff,0.3,3.27,0.6,false);
for(const q of[-1,1])for(let i=0;i<3;i++){const f=box(eb,0.07,0.42,0.07,0xffc22e,q*(0.66+i*0.04),3.32+i*0.04,0.42-i*0.08,false);f.rotation.z=-q*(0.75+i*0.32);}
box(eb,1.32,0.2,0.06,0xffc22e,0,2.5,0.6,false);
E.tear=box(eb,0.07,0.14,0.04,0x9fd6ff,-0.36,2.78,0.64,false);E.sweat=box(eb,0.1,0.16,0.06,0x9fd6ff,0.72,3.3,0.3,false);E.tear.visible=E.sweat.visible=false;
{const KN=0x2b3a5e,GR=0x8a8f99;box(eb,1.4,0.13,1.26,GR,0,3.52,0);box(eb,1.3,0.3,1.16,KN,0,3.72,0);box(eb,1.0,0.3,0.9,KN,0,4.02,0);box(eb,0.66,0.28,0.6,KN,0,4.31,0);box(eb,0.34,0.26,0.32,KN,0,4.58,0);
  [[-0.4,3.72,0.59],[0,3.78,0.59],[0.4,3.7,0.59],[-0.25,4.02,0.46],[0.22,4.06,0.46],[0,4.32,0.31]].forEach(([x,y,z])=>box(eb,0.08,0.1,0.02,0x8fa3c7,x,y,z,false));}
box(eb,1.82,0.07,1.44,0x8a8f99,0,2.25,0);box(eb,0.34,0.08,0.12,0x8a8f99,0.5,1.78,0.74);box(eb,0.34,0.08,0.12,0x8a8f99,0.5,2.0,0.74);
box(eb,0.92,0.7,0.07,0x7b818c,0,0.6,0.67,false);
box(eb,0.24,0.13,0.5,0x2b2b33,0,2.85,0.8);
E.jaw=grp(eb,0,2.79,0.56);box(E.jaw,0.22,0.08,0.46,0x2b2b33,0,-0.04,0.23);box(E.jaw,0.23,0.035,0.3,0xf08a3c,0,0.0,0.26,false);
E.flL=grp(eb,-0.9,2.05,0);E.flR=grp(eb,0.9,2.05,0);
box(E.flL,0.18,1.3,0.7,NAVY,0,-0.6,0);box(E.flR,0.18,1.3,0.7,NAVY,0,-0.6,0);
const eMark=emote('?','#3a86ff');eMark.position.set(0,5.25,0);elder.add(eMark);eMark.visible=false;
outline(eb);
let elderHop=0,elderSad=false,elderTalk=false,elderHappy=0,eBlink=2;

// ---------- emperor chicks ----------
function makeCub(x,z){
  const g=grp(scene,x,groundY(x,z),z),b=grp(g,0,0,0),c={g,b};
  box(b,0.18,0.07,0.26,0x6b6f7d,-0.15,0.035,0.12);box(b,0.18,0.07,0.26,0x6b6f7d,0.15,0.035,0.12);
  box(b,0.8,0.62,0.68,0xaab5c5,0,0.38,0);box(b,0.52,0.42,0.04,0xc9d2de,0,0.34,0.345);
  box(b,0.1,0.22,0.24,0xb9c3d1,-0.44,0.5,0);box(b,0.1,0.22,0.24,0xb9c3d1,0.44,0.5,0);box(b,0.3,0.16,0.1,0xb9c3d1,0,0.32,-0.38);
  const h=c.h=grp(b,0,0.98,0.02);
  box(h,0.86,0.68,0.72,0x2a2d36,0,0,0);
  box(h,0.72,0.46,0.04,0xffffff,0,-0.07,0.365);
  box(h,0.14,0.14,0.14,0x2a2d36,0.06,0.4,0);box(h,0.09,0.1,0.09,0x2a2d36,-0.08,0.42,0.04);
  c.eyes=[-0.17,0.17].map(x=>{const e=grp(h,x,-0.03,0.39);box(e,0.14,0.18,0.03,0x15161c,0,0,0,false);box(e,0.05,0.05,0.01,0xffffff,0.025,0.045,0.02,false);box(e,0.025,0.025,0.01,0xffffff,-0.03,-0.04,0.02,false);return e;});
  c.cheeks=[-0.27,0.27].map(x=>{const k=grp(h,x,-0.15,0.39);box(k,0.13,0.08,0.02,0xff6fa5,0,0,0,false);[-0.04,0,0.04].forEach(d=>box(k,0.022,0.022,0.01,0xc2185b,d,0.005,0.012,false));return k;});
  {const hat=grp(h,0,0.36,0);hat.rotation.z=-0.16;const RD=0xe0262b,FU=0x9a9da5;box(hat,0.94,0.13,0.8,FU,0,0.02,0);box(hat,0.8,0.2,0.68,RD,0,0.18,0);box(hat,0.58,0.2,0.5,RD,0.05,0.36,0);box(hat,0.38,0.18,0.32,RD,0.12,0.52,0);box(hat,0.22,0.16,0.18,RD,0.2,0.66,0);box(hat,0.17,0.17,0.17,FU,0.27,0.8,0);}
  box(h,0.1,0.08,0.14,0x3b3d46,0,-0.17,0.44);
  c.l=grp(b,-0.42,0.62,0);c.r=grp(b,0.42,0.62,0);box(c.l,0.1,0.38,0.28,0x9aa5b6,0,-0.18,0);box(c.r,0.1,0.38,0.28,0x9aa5b6,0,-0.18,0);
  outline(b);g.scale.setScalar(1.3);
  Object.assign(c,{t:rnd()*9,wt:0,wd:0,walk:false,settled:false,spot:null,sq:0,sqv:0,happy:0,spin:0,blink:1+rnd()*3,stare:0,mark:null,prev:0});
  return c;
}
const cubs=[makeCub(WAKE.x-1,WAKE.z-4),makeCub(WAKE.x+1,WAKE.z-4)];cubs.forEach(c=>c.g.visible=false);
// ---------- sound ----------
let ac=null;
function audioOn(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){ac=null;}}
// every sound effect goes through one volume knob (Options > Sound effects)
let acMaster=null;function acOut(){if(!acMaster||acMaster.context!==ac){acMaster=ac.createGain();acMaster.gain.value=SET.sfx;acMaster.connect(ac.destination);}return acMaster;}
function chirp(n){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=620+Math.min(n,30)*22;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+0.07);o.frequency.exponentialRampToValueAtTime(f*1.1,t+0.14);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.12,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+0.18);o.connect(g).connect(acOut());o.start(t);o.stop(t+0.2);}catch(e){}}

// ---------- creator ----------
const OPTS=[
  {k:'body',l:'Character',v:[['girl','Girl'],['boy','Boy'],['hidden','Silhouette']]},
  {k:'skin',l:'Skin tone',sw:SKINS},
  {k:'hair',l:'Hair',v:[['short','Short'],['long','Long'],['pony','Ponytail']]},
  {k:'hairC',l:'Hair colour',sw:HAIRC},
  {k:'hat',l:'Hat',v:[['chullo','Tassel hat'],['beanie','Bobble hat'],['flap','Ear-flap hat'],['muffs','Earmuffs'],['hood','Hood'],['none','No hat']]},
  {k:'hatC',l:'Hat colour',sw:CLOTH},
  {k:'jacket',l:'Jacket',v:[['parka','Parka'],['sweater','Sweater'],['puffer','Puffer'],['duffle','Duffle coat']]},
  {k:'badge',l:'Chest print',v:[['logo','TEF globe'],['tree','Globe + tree'],['heart','Globe + heart'],['none','Plain']]},
  {k:'cape',l:'Cape',v:[['tef','Globe cape'],['none','No cape']]},
  {k:'jacketC',l:'Jacket colour',sw:CLOTH},
  {k:'boots',l:'Boots',v:[['snow','Snow boots'],['wellies','Wellies'],['fur','Fur boots']]},
  {k:'bootsC',l:'Boot colour',sw:BOOTC},
  {k:'walk',l:'Walking style',v:[['playful','Playful'],['graceful','Graceful'],['steady','Steady']]},
  {k:'acc',l:'Accessories (pick any)',multi:[['shades','Sunglasses'],['specs','Round glasses'],['chain','Gold chain'],['tag','Dog tag'],['scarf','Scarf'],['bag','Backpack'],['watch','Watch']]}
];
const hex=c=>'#'+c.toString(16).padStart(6,'0');
function drawOpts(){
  const sil=CFG.body==='hidden';
  $('opts').innerHTML=OPTS.map(o=>`<h2>${o.l}</h2><div class="row">`+(o.multi?o.multi.map(([v,t])=>`<button type="button" class="chip" data-k="${o.k}" data-v="${v}" aria-pressed="${(CFG.acc||[]).includes(v)}">${t}</button>`).join(''):o.sw?o.sw.map((c,i)=>`<button type="button" class="sw" data-k="${o.k}" data-v="${i}" aria-label="${o.l} ${i+1}" aria-pressed="${CFG[o.k]===i}" style="background:${hex(c)}" ${sil?'disabled':''}></button>`).join(''):o.v.map(([v,t])=>`<button type="button" class="chip" data-k="${o.k}" data-v="${v}" aria-pressed="${CFG[o.k]===v}">${t}</button>`).join(''))+'</div>').join('')+(sil?'<p class="sub" style="padding:10px 0 0">Silhouette keeps your look private: shapes and walk stay, colours are hidden.</p>':'');
}
$('opts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const k=b.dataset.k,v=b.dataset.v;
  if(k==='acc'){const a=new Set(CFG.acc||[]);if(a.has(v))a.delete(v);else{a.add(v);if(v==='shades')a.delete('specs');if(v==='specs')a.delete('shades');}CFG.acc=[...a];buildPlayer();drawOpts();return;}
  CFG[k]=isNaN(+v)?v:+v;
  if(k==='body'){if(v==='girl')Object.assign(CFG,{hair:'long',walk:'graceful',hat:'muffs',jacket:'sweater',jacketC:5,badge:'heart',cape:'none',boots:'fur'});if(v==='boy')Object.assign(CFG,{hair:'short',walk:'playful',hat:'chullo',jacket:'parka',jacketC:0,badge:'tree',cape:'tef',boots:'snow'});if(v==='hidden')CFG.walk='steady';}
  buildPlayer();drawOpts();});
drawOpts();
// the wardrobe changes clothes on the spot: the player stays where they are and the story carries on afterwards
let returnToPlay=false,wardYaw=0;
$('sail').addEventListener('click',()=>{audioOn();saveCfg();if(returnToPlay){returnToPlay=false;player.rotation.y=wardYaw;setStage('play');}else if(creatorMode==='menu'){if(MENU.paused)player.rotation.y=wardYaw;openMenu();}else startGame();});

// ---------- captain intro: uniform, floating head with cap, pixel glove hands (stepped "on twos" like a comic) ----------
const CAP=[
  ['tip','wave','thumb',"Ahoy, voyagers! Welcome aboard the Earth Voyager. I'm your captain: best sailor on the seven seas, and the only one who remembered snacks."],
  ['happy','come','come',"This voyage is backed by The Earth Foundation: people who help young voyagers like you bring good change to the world. And Antarctica is only our first stop. We're sailing all around the globe, helping wherever we're needed!"],
  ['talk','open','point',"First stop: Antarctica, the coldest place on Earth. A research station there once measured -89.2 °C. Bring a jacket. Actually, bring three."],
  ['wink','thumb','peace',"And yet it's packed with life! Emperor penguins raise their chicks right through the dark winter, out on the sea ice. Tough little birds."],
  ['happy','come','come',"Aaand here's the dock! Everybody off. I'll swing back to pick you up later... probably."],
  ['tip','wave','wave',"Off you hop! I'll toot the horn when I'm back. Probably. Don't pet anything with teeth!"]
];
// pixel gloves on a 24x24 grid: [x,y,w,h] rects
const HANDS={
  open:[[7,11,10,9],[7,4,2,8],[10,3,2,9],[13,4,2,8],[16,6,2,6],[3,12,5,3]],
  point:[[7,11,10,9],[10,2,2,10],[12,9,5,3],[7,9,3,3],[4,13,4,3]],
  thumb:[[6,10,11,9],[7,3,3,8]],
  peace:[[7,11,10,9],[8,3,2,9],[11,2,2,10],[13,9,4,3],[4,13,4,3]],
  fist:[[6,8,11,11]]
};
function drawHand(cv,kind){const x=cv.getContext('2d'),R=HANDS[kind];x.clearRect(0,0,24,24);
  x.fillStyle='#22293d';R.forEach(([a,b,w,h])=>x.fillRect(a-1,b-1,w+2,h+2));
  x.fillStyle='#f6f7fb';R.forEach(([a,b,w,h])=>x.fillRect(a,b,w,h));
  x.fillStyle='#c9d1e0';R.forEach(([a,b,w,h])=>x.fillRect(a,b+h-1,w,1));
  x.fillStyle='#ffffff';R.forEach(([a,b,w])=>x.fillRect(a,b,Math.max(1,w-1),1));
  if(kind==='thumb'||kind==='fist'){x.fillStyle='#c9d1e0';const y0=kind==='thumb'?13:11;for(let i=0;i<3;i++)x.fillRect(kind==='thumb'?10:7,y0+i*2,kind==='thumb'?7:10,1);}
  x.fillStyle='#2b3e69';x.fillRect(R[0][0],R[0][1]+R[0][3]-3,R[0][2],2);}
// default face: an original pixel-art captain (used when captain_face.png is not present)
function drawFace(kind,mo,bl){const cv=$('face'),x=cv.getContext('2d');x.clearRect(0,0,32,32);const r=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  r('#3a2418',6,6,20,22);r('#f1c7a1',7,9,18,18);r('#3a2418',7,6,18,5);r('#3a2418',6,8,3,8);r('#3a2418',23,8,3,8);
  r('#5a3a22',9,6,4,4);r('#5a3a22',15,5,4,4);r('#5a3a22',20,6,3,3);
  r('#e39a86',8,19,3,2);r('#e39a86',21,19,3,2);
  const eye=(cx,k)=>{if(k==='closed'){r('#22293d',cx-2,15,1,1);r('#22293d',cx-1,14,3,1);r('#22293d',cx+2,15,1,1);}
    else if(k==='shut'){r('#22293d',cx-2,15,5,1);}
    else if(k==='big'){r('#fff',cx-2,13,5,5);r('#22293d',cx-1,14,3,3);}
    else{r('#22293d',cx-1,13,3,4);r('#fff',cx,13,1,1);}};
  const E=k=>bl&&k==='open'?'shut':k;
  if(kind==='happy'){eye(12,'closed');eye(20,'closed');if(mo){r('#22293d',11,21,10,1);r('#7a2e2e',12,22,8,4);r('#e8737a',14,25,4,1);r('#22293d',11,22,1,3);r('#22293d',20,22,1,3);}
    else{r('#22293d',11,21,10,1);r('#7a2e2e',12,22,8,2);r('#22293d',11,22,1,1);r('#22293d',20,22,1,1);}}
  else if(kind==='wink'){eye(12,E('open'));eye(20,'closed');if(mo){r('#22293d',13,22,6,1);r('#7a2e2e',14,23,4,2);}else{r('#22293d',12,22,1,1);r('#22293d',13,23,6,1);r('#22293d',19,22,1,1);}}
  else if(kind==='shock'){eye(12,'big');eye(20,'big');r('#22293d',8,10,5,1);r('#22293d',19,10,5,1);r('#22293d',14,21,4,1);r('#7a2e2e',14,22,4,mo?5:4);r('#22293d',13,22,1,4);r('#22293d',18,22,1,4);}
  else{eye(12,E('open'));eye(20,E('open'));if(mo){r('#22293d',13,21,6,1);r('#7a2e2e',13,22,6,3);r('#e8737a',15,24,2,1);}else{r('#22293d',13,22,6,1);r('#7a2e2e',14,23,4,1);}}}
let customFace=false;
// your own captain art: put captain.png (or captain_face.png) next to index.html and it shows in the pop-ups and on the 3D captain's face
{const im=$('faceImg');im.onload=()=>{customFace=true;im.hidden=false;$('face').hidden=true;};im.onerror=()=>{if(!im.dataset.tried){im.dataset.tried=1;im.src='captain_face.png';}};im.src='captain.png';
  const art=new Image();art.onload=()=>{document.querySelectorAll('.capArt').forEach(e=>{e.src=art.src;e.hidden=false;});document.querySelectorAll('.capPx').forEach(c=>c.hidden=true);};
  art.onerror=()=>{if(!art.dataset.tried){art.dataset.tried=1;art.src='captain_face.png';}};art.src='captain.png';}
// otherwise: a pixel-art captain portrait, talking and blinking along with the 3D one
let capPortKey='';
function drawCapPortrait(kind,mo,bl){const key=kind+!!mo+!!bl;if(key===capPortKey)return;capPortKey=key;drawFace(kind,mo,bl);
  document.querySelectorAll('.capPx').forEach(cv=>{const x=cv.getContext('2d');x.imageSmoothingEnabled=false;const r=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
    r('#5d3b22',0,0,64,64);r('#6d4429',0,0,64,8);r('#7b4e2e',0,24,64,3);r('#7b4e2e',0,44,64,3);                 // cabin wall
    r('#141c33',4,50,56,14);r('#1f2d4f',6,51,52,13);r('#ffffff',26,50,12,14);r('#c8342b',30,52,4,10);r('#f2c14e',8,51,12,3);r('#f2c14e',44,51,12,3); // uniform
    x.drawImage($('face'),8,6,48,48);
    r('#141821',9,6,46,5);r('#ffffff',10,2,44,6);r('#e6ebf2',10,6,44,1);r('#1f2d4f',8,9,48,5);r('#141821',12,14,40,2);r('#f2c14e',28,3,8,6);r('#a37a17',30,5,4,2);}); // cap
}
let capSayT=null,capSayTimer=null;
function capSay(text,ms=3200,who='Captain',vid=null){if(vid)voice(vid);const el=$('capSay'),pt=$('capPortS');$('capSayTag').textContent=who;el.classList.add('on');el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
  clearInterval(capSayT);clearTimeout(capSayTimer);const p=$('capSayTxt');let i=0;p.textContent='';pt.classList.add('talk');capTalk=true;
  capSayT=setInterval(()=>{i+=2;p.textContent=text.slice(0,i);if(i>=text.length){clearInterval(capSayT);pt.classList.remove('talk');capTalk=false;}},24);
  capSayTimer=setTimeout(()=>el.classList.remove('on'),ms+text.length*24);}
let capTalk=false;
let capI=0,typing=null,capPose=['wave','thumb'],capMood='happy';
function typeText(el,text,done){clearInterval(typing);let i=0;el.textContent='';
  const fin=()=>{clearInterval(typing);typing=null;el.textContent=text;done&&done();};
  if(reduce){fin();return fin;}
  typing=setInterval(()=>{i+=2;el.textContent=text.slice(0,i);if(i>=text.length)fin();},22);return fin;}
let capFin=null;
$('capDlg').addEventListener('click',()=>{if(typing)capFin();});
// ---------- pixel portraits for dialogue (64x64, drawn per expression) ----------
function pctx(id){const cv=$(id),x=cv.getContext('2d');x.clearRect(0,0,64,64);return (c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};}
function drawElderPortrait(ex){const r=pctx('portE'),N='#26324d',O='#141a2c',K='#2b3a5e',G='#ffb627',Y='#ffc22e',W='#ffffff',D='#1d1410';
  // body, scarf
  r(O,6,47,52,17);r(N,7,48,50,16);r('#f4f6fa',20,52,24,12);r('#ffe08a',20,52,24,3);r('#e4572e',4,44,56,6);r('#8a8f99',4,46,56,1);r('#e4572e',40,48,7,12);r('#8a8f99',40,53,7,1);
  // head
  r(O,11,17,42,32);r(N,12,18,40,30);r(G,12,28,4,15);r(G,48,28,4,15);r(Y,16,41,32,3);
  // knit hat
  r('#8a8f99',9,15,46,4);r(O,13,9,38,6);r(K,14,9,36,6);r(K,20,4,24,5);r(K,27,0,10,4);
  [[17,11],[25,12],[33,10],[41,12],[23,6],[35,6],[31,1]].forEach(([a,b])=>r('#8fa3c7',a,b,2,2));
  // golden plumes
  for(let i=0;i<3;i++){for(let k=0;k<6;k++){r(Y,12-k-i,25-k+i*2,2,2);r(Y,50+k+i,25-k+i*2,2,2);}}
  // brows by mood
  const brow=(lx,inner)=>{if(inner==='up'){r(W,lx,20,3,2);r(W,lx+3,19,3,2);r(W,lx+6,18,3,2);}else if(inner==='down'){r(W,lx,18,3,2);r(W,lx+3,19,3,2);r(W,lx+6,20,3,2);}else if(inner==='high'){r(W,lx,16,9,2);}else r(W,lx,19,9,2);};
  const mood={neutral:'flat',happy:'flat',laugh:'flat',sad:'up',worried:'up',surprised:'high',proud:'down',question:'q'}[ex]||'flat';
  if(mood==='q'){brow(18,'flat');brow(37,'high');}else{brow(18,mood==='up'?'up':mood==='down'?'down':mood);brow(37,mood==='up'?'down':mood==='down'?'up':mood);}
  if(ex==='question'){r('#3a86ff',55,2,6,2);r('#3a86ff',59,4,2,3);r('#3a86ff',57,7,2,2);r('#3a86ff',57,11,2,2);}
  // eyes
  const eye=(ex0,k)=>{if(k==='closed'){r(D,ex0,27,2,2);r(D,ex0+2,25,4,2);r(D,ex0+6,27,2,2);}else if(k==='flat'){r(D,ex0,27,8,2);}
    else if(k==='big'){r(W,ex0-1,22,10,11);r(D,ex0+3,26,3,3);}
    else{r(W,ex0,23,8,9);r(D,ex0+1,24+(k==='low'?2:0),6,7);r(W,ex0+4,25+(k==='low'?2:0),2,2);r(W,ex0+2,29+(k==='low'?1:0),1,1);}};
  const ek={happy:'closed',laugh:'closed',proud:'flat',surprised:'big',sad:'low'}[ex]||'open';eye(20,ek);eye(36,ek);
  // beak
  const open=ex==='laugh'||ex==='surprised';r('#2b2b33',28,33,8,4);r('#f08a3c',29,36,6,1);
  if(open){r('#b8323a',29,37,6,3);r('#2b2b33',28,40,8,2);}else r('#2b2b33',29,37,6,2);
  if(ex==='happy'||ex==='laugh'||ex==='proud'){r('#ff8fb0',15,36,5,2);r('#ff8fb0',44,36,5,2);}
  if(ex==='sad'){r('#9fd6ff',22,33,2,3);r('#9fd6ff',21,36,3,2);}
  if(ex==='worried'){r('#9fd6ff',53,17,3,4);r('#9fd6ff',54,21,2,1);}
  if(ex==='laugh'){r(Y,56,8,2,6);r(Y,54,10,6,2);}}
function drawPlayerPortrait(ex){const r=pctx('portP'),sil=CFG.body==='hidden',K=c=>'#'+(sil?SIL:c).toString(16).padStart(6,'0');
  const skin=K(SKINS[CFG.skin]),hair=K(HAIRC[CFG.hairC]),jc=K(CLOTH[CFG.jacketC]),hat=K(CLOTH[CFG.hatC]),O='#1a1d2a',D=sil?'#ffffff':'#1d1410',BR=sil?'#ffffff':'#2a1d17';
  r(O,7,49,50,15);r(jc,8,50,48,14);if(CFG.cape==='tef')r(K(0x1f7a2e),6,50,3,14),r(K(0x1f7a2e),55,50,3,14);
  if(CFG.badge==='heart'&&!sil){r('#1e7a2a',16,56,9,4);r('#7a0f18',40,55,5,5);}if(CFG.badge==='tree'&&!sil){r('#1e7a2a',16,56,9,4);r('#1e7a2a',38,54,4,6);r('#ffd21f',46,55,4,4);}
  if(CFG.hat==='hood'){r(O,9,13,46,38);r(jc,10,14,44,36);r(K(0xf6ecda),13,16,38,32);}
  if(CFG.hair==='long'&&CFG.hat!=='hood'){r(hair,12,20,6,30);r(hair,46,20,6,30);}
  r(O,15,17,34,32);r(skin,16,18,32,30);
  if(CFG.hat!=='hood'){r(hair,15,15,34,8);r(hair,15,22,3,10);r(hair,46,22,3,10);}else{r(hair,19,18,26,5);}
  if(CFG.hat==='beanie'||CFG.hat==='chullo'||CFG.hat==='flap'){r(O,13,5,38,13);r(CFG.hat==='flap'?K(0xf6ecda):hat,14,6,36,11);r(hat,16,6,32,7);r(CFG.hat==='chullo'?K(0x6f727a):K(0xffffff),28,0,8,6);
    if(CFG.hat==='chullo'){r(K(0x6f727a),10,16,5,14);r(K(0x6f727a),49,16,5,14);r(K(0x6f727a),10,32,5,5);r(K(0x6f727a),49,32,5,5);}
    if(CFG.hat==='flap'){r(K(0xf6ecda),10,16,5,14);r(K(0xf6ecda),49,16,5,14);}}
  if(CFG.hat==='muffs'){r(K(0xa8dcff),14,12,36,3);r(K(0xa8dcff),11,24,6,10);r(K(0xa8dcff),47,24,6,10);}
  const brow=(lx,t)=>{if(t==='up'){r(BR,lx,25,3,2);r(BR,lx+3,24,3,2);}else if(t==='down'){r(BR,lx,23,3,2);r(BR,lx+3,24,3,2);}else if(t==='high'){r(BR,lx,21,6,2);}else r(BR,lx,23,6,2);};
  const bm={sad:['up','down'],frightened:['up','down'],annoyed:['down','up'],determined:['down','up'],surprised:['high','high']}[ex]||['flat','flat'];brow(21,bm[0]);brow(37,bm[1]);
  const eye=(x0)=>{if(ex==='annoyed'){r(D,x0+1,30,4,3);}else if(ex==='frightened'){r('#fff',x0-1,26,7,8);r(D,x0+1,28,3,4);}else if(ex==='happy'){r(D,x0,30,1,1);r(D,x0+1,29,3,1);r(D,x0+4,30,1,1);}else if(ex==='surprised'){r(D,x0,27,5,6);r('#fff',x0+3,28,1,1);}else{r(D,x0+1,27,4,6);if(!sil)r('#fff',x0+3,28,1,1);}};
  eye(21);eye(37);if(CFG.body==='girl'&&!sil){r(D,19,26,2,1);r(D,43,26,2,1);}
  if(ex==='happy'){r(D,26,38,12,1);r('#7a2e2e',27,39,10,3);r(D,26,39,1,2);r(D,37,39,1,2);}else if(ex==='surprised'){r(D,29,38,6,6);r('#7a2e2e',30,39,4,4);}
  else if(ex==='frightened'){[0,1,2,3,4].forEach(i=>r(D,27+i*2,40+(i%2),2,1));r('#8fd0ff',50,20,3,5);r('#8fd0ff',51,25,2,1);r('#8fd0ff',12,26,2,4);}else if(ex==='annoyed'){r(D,28,40,8,1);}else if(ex==='sad'){r(D,28,41,8,1);r(D,27,42,1,1);r(D,36,42,1,1);}else{r(D,27,40,10,1);r(D,26,39,1,1);r(D,37,39,1,1);}
  if(!sil&&ex!=='sad'){r('#ff9aa2',18,36,4,2);r('#ff9aa2',42,36,4,2);}}
function drawGiantPortrait(){const r=pctx('portE');r('#06080d',2,6,60,58);r('#0d111b',6,2,52,40);r('#141a2a',10,8,44,34);
  r('#f2f5ff',17,22,10,5);r('#f2f5ff',37,22,10,5);r('#06080d',21,23,3,3);r('#06080d',40,23,3,3);r('#3a4150',15,18,12,2);r('#3a4150',37,18,12,2);r('#3a4150',25,20,3,2);r('#3a4150',36,20,3,2);
  r('#0a0b10',28,28,8,8);r('#2a2414',6,26,4,10);r('#2a2414',54,26,4,10);r('#0d111b',4,44,56,20);r('#3b414d',20,48,24,16);}
function portPop(id){const e=$(id);e.classList.remove('pp');void e.offsetWidth;e.classList.add('pp');}

// ---------- giant penguin who sits in the igloo's shadow ----------
const GI={};const giant=grp(scene,IG.x-0.9,GY,IG.z),gb=grp(giant,0,0,0);giant.rotation.y=Math.PI/2;
{const DK=0x161c2c;box(gb,3.2,2.9,2.7,DK,0,1.45,0);box(gb,2.2,2.1,0.08,0x8d939e,0,1.3,1.36,false);
  for(const q of[-1,1]){const f=box(gb,0.3,2.0,1.0,DK,q*1.75,1.6,0);f.rotation.z=q*0.15;box(gb,0.8,0.2,1.0,0x2a2a30,q*0.7,0.1,1.1);}
  GI.head=grp(gb,0,3.2,0.1);box(GI.head,2.1,1.6,1.9,DK,0,0.4,0);
  for(const q of[-1,1]){box(GI.head,0.12,0.8,0.9,0x6b5420,q*1.06,0.2,0.1);const b=box(GI.head,0.62,0.14,0.06,0x3a4150,q*0.45,0.8,0.97,false);b.rotation.z=q*0.25;}
  GI.eyes=[-0.45,0.45].map(x=>{const e=grp(GI.head,x,0.55,0.96);const w=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xf2f5ff}));w.scale.set(0.36,0.22,0.04);e.add(w);box(e,0.12,0.14,0.04,0x05060a,0,0,0.02,false);return e;});
  box(GI.head,0.38,0.26,0.8,0x0e0f14,0,0.18,1.22);outline(gb,0.07);}
let giantTalk=false,giantLook=0.6,giantLean=0;

// ======================================================================
// THE COLONY: hundreds of instanced penguins, each with a job
// ======================================================================
const PARTS=[['body',[0.9,1.2,0.78],[0,0.78,0]],['belly',[0.62,0.9,0.06],[0,0.68,0.4]],['head',[0.72,0.6,0.64],[0,1.62,0.02]],['face',[0.52,0.18,0.05],[0,1.46,0.34]],
  ['patchL',[0.06,0.3,0.34],[-0.37,1.56,0.05]],['patchR',[0.06,0.3,0.34],[0.37,1.56,0.05]],['beak',[0.12,0.1,0.3],[0,1.6,0.42]],['footL',[0.24,0.08,0.32],[-0.2,0.04,0.12]],['footR',[0.24,0.08,0.32],[0.2,0.04,0.12]],
  ['flipL',[0.08,0.75,0.4],[-0.49,1.2,0]],['flipR',[0.08,0.75,0.4],[0.49,1.2,0]],['olBody',[0.96,1.26,0.84],[0,0.78,0]],['olHead',[0.78,0.66,0.7],[0,1.62,0.02]],
  ['egg',[0.36,0.44,0.36],[0,0.24,0.52]],['fish',[0.62,0.16,0.12],[0,1.52,0.56]],['plank',[0.26,0.12,1.5],[0,1.0,0.55]]];
const PCOL={adult:{body:0x26324d,belly:0xffffff,head:0x26324d,face:0xffc22e,patchL:0xffb627,patchR:0xffb627,beak:0x2b2b33,footL:0x3b3d46,footR:0x3b3d46,flipL:0x26324d,flipR:0x26324d,egg:0xf3ead6,fish:0x9fb7c9,plank:0x8a5a36},
  chick:{body:0xaab5c5,belly:0xc9d2de,head:0x2a2d36,face:0xffffff,patchL:0x2a2d36,patchR:0x2a2d36,beak:0x3b3d46,footL:0x6b6f7d,footR:0x6b6f7d,flipL:0x9aa5b6,flipR:0x9aa5b6,egg:0xf3ead6,fish:0x9fb7c9,plank:0x8a5a36}};
const HEADP={head:1,face:1,patchL:1,patchR:1,beak:1,olHead:1,fish:1};
const edgeX=z=>BAYX+(fbm(z*0.1,1)-0.5)*4;
const PG=[];
function addP(role,x,z,o){const a=Object.assign({role,x,z,y:groundY(x,z),yaw:rnd()*6.28,s:0.95+rnd()*0.2,chick:false,t:rnd()*9,hy:0,fz:0.15,pitch:0,roll:0,bob:0,
  egg:false,fish:false,plank:false,hide:false,st:'idle',stT:rnd()*6,temper:rnd()<0.5?'curious':rnd()<0.6?'cautious':'grumpy',cd:2+rnd()*8,tx:x,tz:z,gl:0},o||{});PG.push(a);return a;}
// fathers: one big huddle, eggs balanced on their feet
const NS=LITE?0.55:1;
for(let k=0;k<Math.round(120*NS);k++){const r=0.8*Math.sqrt(k+0.6),an=k*2.39996;addP('huddle',HUD.x+Math.cos(an)*r,HUD.z+Math.sin(an)*r,{hr:r,ha:an,egg:rnd()<0.8,yaw:2.3+(rnd()-.5)*0.4,temper:'cautious'});}
// mothers: fishing at the ice edge of the bay
{const NF=Math.round(38*NS);for(let k=0;k<NF;k++){const z=28+k*(56/NF)+(rnd()-.5)*0.6,ex=edgeX(z);addP('fisher',ex+1.7+rnd()*0.8,z,{hx:ex+1.7+rnd()*0.8,hz:z,wx:ex-2.2,yaw:-Math.PI/2+(rnd()-.5)*0.3,st:'stand',stT:2+rnd()*14});}}
// mothers carrying fish back to the crèche
for(let k=0;k<Math.round(16*NS);k++){const z=32+rnd()*46;addP('commute',edgeX(z)+3,z,{ax:edgeX(z)+3,az:z,bx:CRE.x-8-rnd()*5,bz:CRE.z+(rnd()-.5)*14,leg:rnd()<.5?0:1,fish:true});}
// the crèche: chicks huddle and play while a few adults keep watch
for(let k=0;k<Math.round(46*NS);k++){const an=rnd()*6.28,r=rnd()*9;addP(k<6?'slider':'chick',CRE.x+Math.cos(an)*r,CRE.z+Math.sin(an)*r,{chick:true,s:0.62+rnd()*0.08,temper:'curious',st:k<9?'climb':'idle'});}
for(let k=0;k<7;k++){const an=k/7*6.28;addP('nanny',CRE.x+Math.cos(an)*11.5,CRE.z+Math.sin(an)*11.5,{yaw:an+Math.PI,temper:'cautious'});}
// penguins walking down the cliff trail (the player follows them)
for(let k=0;k<12;k++){const s=10+k*3.4,q=trailPt(s);addP('trail',q.x,q.z,{ts:s,yaw:q.a,temper:k%3===0?'grumpy':k%3===1?'curious':'cautious'});}
// penguins resting at the side of the trail, who stare as the player passes
[18,44,62,97,112,150,168,196].forEach((s,k)=>{const q=trailPt(s),g=TSEG.find(g=>s<=g.s0+g.L)||TSEG[TSEG.length-1];let nx=g.bz-g.az,nz=-(g.bx-g.ax);const L=Math.hypot(nx,nz);nx/=L;nz/=L;if(nx>0){nx=-nx;nz=-nz;}
  addP('watch',q.x+nx*1.0,q.z+nz*1.0,{yaw:Math.atan2(-nx,-nz),temper:['curious','grumpy','cautious','curious','cautious','grumpy','curious','cautious'][k]});});
// builders hauling planks from the wreck to the windbreak
for(let k=0;k<6;k++)addP('builder',PLANKPILE.x+1+rnd()*3,PLANKPILE.z+2+rnd()*2,{leg:k%2,stT:k*2});
// a family on a trip to the sea
const FAM=[[-140,-4],[-150,18],[-160,38],[-171,58]];
['adult','chick','adult'].forEach((t,k)=>addP('family',FAM[0][0],FAM[0][1],{chick:t==='chick',s:t==='chick'?0.66:1.0,fs:-k*1.7,temper:'curious'}));
// lookouts on the rocks
[[-200,-40],[-196,-44],[-204,-36],[-150,24]].forEach(([x,z])=>addP('lookout',x,z,{yaw:2.4,temper:'cautious'}));
// everyone else going about their day
const ZONES=[[-66,-8,10],[PLAZA.x,PLAZA.z,13],[-104,-44,10],[-120,8,12],[-62,22,6],[-140,-55,10],[-178,-30,12]];
for(let k=0;k<Math.round(34*NS);k++){const [zx,zz,zr]=ZONES[k%ZONES.length],an=rnd()*6.28,r=rnd()*zr;addP('wander',zx+Math.cos(an)*r,zz+Math.sin(an)*r,{zx,zz,zr});}

// ---- the town ----
// shopkeepers behind every stall, and shoppers going from stall to stall
STALLS.forEach((st,k)=>{const b=rot2(st.x,st.z,st.rot)(0,-0.45);addP('vendor',b[0],b[1],{yaw:st.rot,stall:k,temper:'curious'});});
for(let k=0;k<Math.round(16*NS);k++){const a=rnd()*6.28;addP('shopper',PLAZA.x+Math.cos(a)*6,PLAZA.z+Math.sin(a)*6,{st:'go',stall:(rnd()*6)|0,fish:rnd()<0.3});}
// penguins walking the roads between homes, some carrying fish home
const ADJ={};ROADS.forEach((r,i)=>{(ADJ[r.a]=ADJ[r.a]||[]).push(i);(ADJ[r.b]=ADJ[r.b]||[]).push(i);});
for(let k=0;k<Math.round(26*NS);k++){const ri=(rnd()*ROADS.length)|0,rd=ROADS[ri],from=rnd()<.5?rd.a:rd.b,P0=NODES[from];
  addP('road',P0[0]+(rnd()-.5)*2,P0[1]+(rnd()-.5)*2,{node:from,ri,u:rnd(),fish:rnd()<0.4,chick:k%6===5,s:k%6===5?0.64:0.95+rnd()*0.2,spd:1.1+rnd()*0.5});}
// a choir singing in a circle
for(let k=0;k<10;k++){const a=k/10*Math.PI*2;addP('choir',CHOIR.x+Math.cos(a)*3.3,CHOIR.z+Math.sin(a)*3.3,{yaw:Math.atan2(-Math.cos(a),-Math.sin(a)),ph:k*0.6,temper:'curious'});}
// chicks chasing a snowball
for(let k=0;k<Math.round(7*NS+1);k++){const a=rnd()*6.28;addP('ball',BALL.x+Math.cos(a)*4,BALL.z+Math.sin(a)*4,{chick:true,s:0.6+rnd()*0.08,temper:'curious'});}
// ice fishing through the hole in the frozen pond
for(let k=0;k<4;k++){const a=k/4*Math.PI*2+0.4;addP('icefish',POND.x+Math.cos(a)*(POND.hole+0.9),POND.z+Math.sin(a)*(POND.hole+0.9),{yaw:Math.atan2(-Math.cos(a),-Math.sin(a)),stT:3+rnd()*8,temper:'cautious'});}
// builders cutting ice blocks for a new igloo
for(let k=0;k<4;k++)addP('icebuild',ICEPILE.x+rnd()*2,ICEPILE.z+rnd()*2,{leg:k%2,stT:k*1.5,iceB:true});
// chicks waiting to hatch from the fathers' eggs: hidden until their egg cracks (p74_life)
for(let k=0;k<Math.round(24*NS);k++)addP('hatch',HUD.x,HUD.z,{chick:true,s:0.42,gone:true,fa:-1,temper:'curious'});
const SNOWBALL={x:BALL.x,z:BALL.z,vx:0,vz:0,m:null};
const NP=PG.length,IM={};
PARTS.forEach(([k])=>{const ol=k.startsWith('ol');const m=new THREE.InstancedMesh(BOX,ol?OL:new THREE.MeshLambertMaterial({color:0xffffff}),NP);m.castShadow=!LITE&&(k==='body'||k==='head');m.receiveShadow=!ol;m.frustumCulled=false;scene.add(m);IM[k]=m;});
PG.forEach((a,i)=>{const cs=PCOL[a.chick?'chick':'adult'];PARTS.forEach(([k])=>{if(!k.startsWith('ol'))IM[k].setColorAt(i,new THREE.Color(k==='plank'&&a.iceB?0xbfe6fb:cs[k]));});});
PARTS.forEach(([k])=>{if(IM[k].instanceColor)IM[k].instanceColor.needsUpdate=true;});
const PL={};PARTS.forEach(([k,d,c])=>{PL[k]=new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion(),new THREE.Vector3(...d));});
const _M=new THREE.Matrix4(),_H=new THREE.Matrix4(),_FL=new THREE.Matrix4(),_FR=new THREE.Matrix4(),_P=new THREE.Matrix4(),_T=new THREE.Matrix4(),_R=new THREE.Matrix4(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
// little emote bubbles over penguins that notice the player
const EMO={note:glyph('\u266a','#f2b134',true),curious:glyph('?','#3a86ff',true),cautious:glyph('\u2026','#6b7280',true),grumpy:glyph('!','#e4572e',true),love:glyph('\u2665','#ff4f87',true)};
const EP=[];for(let i=0;i<10;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:EMO.curious,depthTest:true,depthWrite:false,transparent:true}));s.visible=false;s.renderOrder=9;s.scale.set(0.8,0.8,1);scene.add(s);EP.push({s,a:null,life:0});}
let epi=0;function pEmote(a,kind){const e=EP[epi++%EP.length];e.s.material.map=EMO[kind];e.s.material.needsUpdate=true;e.a=a;e.life=2.4;e.s.visible=true;}
let trailGo=false,playerS=0,glanceOn=false,colonyFrame=0,smokeT=0,smi=0;
const SMK=[];for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex0(),transparent:true,depthWrite:false,opacity:0,color:0xdfe4ea}));s.visible=false;scene.add(s);SMK.push({s,life:0});}
function cloudTex0(){if(cloudTex0.t)return cloudTex0.t;const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,30);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return cloudTex0.t=new THREE.CanvasTexture(cv);}
// walkTo: a penguin that stops getting closer (stuck against something) for 1.8 s counts as there
function walkTo(a,tx,tz,spd,dt){const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);if(d<0.25){a.stk=0;a.lastD=null;return true;}
  if(a.lastD!=null&&d>a.lastD-spd*dt*0.3){a.stk=(a.stk||0)+dt;if(a.stk>1.8){a.stk=0;a.lastD=null;return true;}}else a.stk=0;a.lastD=d;const st=Math.min(d,spd*dt);a.x+=dx/d*st;a.z+=dz/d*st;a.yaw=lerpA(a.yaw,Math.atan2(dx,dz),Math.min(1,dt*7));a.mv=spd;return false;}
// penguins step round each other instead of walking through: walking ones are pushed off any penguin they overlap
const SEPH=new Map();
function sepPenguins(){SEPH.clear();for(const a of PG){if(a.hide||a.role==='huddle'||a.role==='slider')continue;const k=Math.floor(a.x)*10007+Math.floor(a.z);let l=SEPH.get(k);if(!l)SEPH.set(k,l=[]);l.push(a);}
  for(const a of PG){if(!(a.mv>0)||a.hide||a.role==='huddle'||a.role==='slider'||a.role==='fisher')continue;const cx=Math.floor(a.x),cz=Math.floor(a.z);let moved=false;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=SEPH.get((cx+i)*10007+cz+j);if(!l)continue;for(const o of l){if(o===a)continue;const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz);if(d>=0.8)continue;
      const ux=d>1e-3?dx/d:Math.cos(a.t),uz=d>1e-3?dz/d:Math.sin(a.t),k=o.mv>0?0.5:1;a.x+=ux*(0.8-d)*k;a.z+=uz*(0.8-d)*k;moved=true;}}
    if(moved)bumpP(a,0.42);}}
function updateColony(dt){
  const pp=player.position;colonyFrame++;
  sleepFrame();sepPenguins();
  for(let i=0;i<NP;i++){const a=PG[i];a.t+=dt;a.mv=0;a.pitch=0;a.hide=!!a.gone;let fzT=0.15;
    if(nightP(a,dt,i))fzT=0.05;else if(a.fol>0&&followP(a,dt))fzT=0.5;else switch(a.role){
      case 'hatch':hatchP(a,dt);break;   // a chick that hatched on its father's feet (p74_life)
      case 'huddle':{a.ha+=dt*0.014;const r=a.hr+Math.sin(a.t*0.35+i)*0.07;a.x=HUD.x+Math.cos(a.ha)*r;a.z=HUD.z+Math.sin(a.ha)*r;a.yaw=2.3+Math.sin(a.t*0.2+i)*0.12;
        if(Math.sin(a.t*0.5+i*1.7)>0.97)fzT=0.9;break;}
      case 'fisher':{a.stT-=dt;
        if(a.st==='stand'){a.yaw=lerpA(a.yaw,-Math.PI/2,dt*2);if(a.stT<0){a.st='dive';a.stT=0.75;a.fish=false;}}
        else if(a.st==='dive'){const k=1-a.stT/0.75;a.x=a.hx+(a.wx-a.hx)*k;a.z=a.hz;a.y=GY+Math.sin(k*Math.PI)*1.2+(GY-0.9-GY)*k;a.pitch=-1.2*k;fzT=1.6;if(a.stT<0){a.st='swim';a.stT=3+rnd()*5;}}
        else if(a.st==='swim'){a.hide=true;if(a.stT<0){a.st='leap';a.stT=0.7;a.fish=rnd()<0.75;}}
        else if(a.st==='leap'){const k=1-a.stT/0.7;a.x=a.wx+(a.hx-a.wx)*k;a.y=GY-0.9+Math.sin(k*Math.PI)*1.6+0.9*k;a.pitch=-0.8*(1-k);fzT=2.2;if(a.stT<0){a.st='stand';a.stT=8+rnd()*14;a.x=a.hx;}}
        break;}
      case 'commute':{const tx=a.leg?a.ax:a.bx,tz=a.leg?a.az:a.bz;a.fish=!a.leg;if(walkTo(a,tx,tz,1.35,dt)){a.leg=1-a.leg;}break;}
      case 'chick':{a.stT-=dt;if(a.stT<0){if(a.st==='idle'){a.st='go';const an=rnd()*6.28,r=rnd()*9;a.tx=CRE.x+Math.cos(an)*r;a.tz=CRE.z+Math.sin(an)*r;}else{a.st='idle';a.stT=1+rnd()*4;}}
        if(a.st==='go'&&walkTo(a,a.tx,a.tz,1.7,dt)){a.st='idle';a.stT=1+rnd()*4;}break;}
      // the chick slide: walk back up beside the chute (never through it), then toboggan down on your belly, head first, on top of the track
      case 'slider':{const B=CSL.bot,T=CSL.top,dx=B.x-T.x,dz=B.z-T.z,L=Math.hypot(dx,dz),px=-dz/L*2.8,pz=dx/L*2.8;
        if(a.st==='climb'){a.pitch=0;if(walkTo(a,B.x+px,B.z+pz,1.5,dt))a.st='climb2';}
        else if(a.st==='climb2'){if(walkTo(a,T.x+px,T.z+pz,1.3,dt))a.st='climb3';}
        else if(a.st==='climb3'){if(walkTo(a,T.x,T.z,1.2,dt)){a.st='slide';a.stT=0;}}
        else if(a.st==='slide'){a.stT+=dt;const k=Math.min(1,a.stT/2.4);a.x=T.x+dx*k;a.z=T.z+dz*k;a.yaw=Math.atan2(dx,dz);a.pitch=1.3;fzT=1.3;if(k>=1){a.st='rest';a.stT=1.5+rnd()*2;a.pitch=0;}}
        else{a.stT-=dt;if(a.stT<0)a.st='climb';}break;}
      case 'nanny':{a.yaw=lerpA(a.yaw,Math.atan2(CRE.x-a.x,CRE.z-a.z)+Math.sin(a.t*0.3)*0.6,dt);break;}
      case 'trail':{if(trailGo){const ahead=a.ts-playerS;let spd=ahead>17?0:2.55;if(sightOn)spd=0.6;
          if(spd>0){a.ts+=spd*dt;a.mv=spd;}const q=trailPt(a.ts);a.x=q.x;a.z=q.z;a.yaw=lerpA(a.yaw,spd>0?q.a:Math.atan2(pp.x-a.x,pp.z-a.z),dt*5);
          if(a.ts>TLEN+2){a.role='wander';Object.assign(a,{zx:-62,zz:8,zr:8});}}break;}
      case 'watch':break;
      case 'builder':{a.stT-=dt;if(a.stT>0)break;const tx=a.leg?-118.5:PLANKPILE.x+1.4+(i%3)*0.5,tz=a.leg?-71.5:PLANKPILE.z+1.9;a.plank=!!a.leg;if(walkTo(a,tx,tz,1.2,dt)){a.leg=1-a.leg;a.stT=1.2;}break;}
      case 'family':{a.fs+=dt*1.0;const L=60,u=((a.fs%(2*L))+2*L)%(2*L),d=u<L?u:2*L-u;let k=d/L*(FAM.length-1);const n=Math.min(FAM.length-2,Math.floor(k)),f=k-n;
        const tx=FAM[n][0]+(FAM[n+1][0]-FAM[n][0])*f,tz=FAM[n][1]+(FAM[n+1][1]-FAM[n][1])*f;a.yaw=lerpA(a.yaw,Math.atan2(tx-a.x,tz-a.z),dt*6);a.x=tx;a.z=tz;a.mv=1;break;}
      case 'lookout':{a.yaw=2.4+Math.sin(a.t*0.25+i)*0.9;break;}
      case 'vendor':{const st=STALLS[a.stall];let busy=false;for(let q=0;q<4;q++){const o=PG[(i*7+q*13)%NP];if(o.role==='shopper'&&o.st==='wait'&&o.stall===a.stall){busy=true;break;}}
        a.yaw=lerpA(a.yaw,st.rot,dt*3);if(busy)fzT=0.5+Math.abs(Math.sin(a.t*6))*0.7;break;}
      case 'shopper':{const st=STALLS[a.stall],f=rot2(st.x,st.z,st.rot)(Math.sin(i)*0.6,1.9);
        if(a.st==='go'){if(walkTo(a,f[0],f[1],1.25,dt)){a.st='wait';a.stT=3+rnd()*4;}}
        else{a.yaw=lerpA(a.yaw,st.rot+Math.PI,dt*4);a.stT-=dt;if(a.stT<0){a.st='go';a.stall=(a.stall+1+((rnd()*4)|0))%6;if(rnd()<0.3)a.fish=!a.fish;}}break;}
      case 'road':{const rd=ROADS[a.ri],fwd=rd.a===a.node,pts=fwd?rd.pts:[rd.pts[2],rd.pts[1],rd.pts[0]];a.u+=a.spd*dt/rd.L;
        if(a.u>=1){const nn=fwd?rd.b:rd.a,opts=ADJ[nn];a.node=nn;a.ri=opts[(rnd()*opts.length)|0];a.u=0;if(rnd()<0.25)a.fish=!a.fish;break;}
        const t=a.u*2,sg=Math.min(1,Math.floor(t)),f=t-sg,A=pts[sg],B=pts[sg+1],side=0.55;const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz)||1;
        const tx=A[0]+dx*f-dz/L*side,tz=A[1]+dz*f+dx/L*side;a.yaw=lerpA(a.yaw,Math.atan2(tx-a.x,tz-a.z),Math.min(1,dt*8));a.x=tx;a.z=tz;a.mv=a.spd;break;}
      case 'choir':{const b=Math.sin(a.t*3+a.ph);a.bob=Math.abs(b)*0.06;fzT=0.4+Math.abs(Math.sin(a.t*3))*0.9;a.yaw=lerpA(a.yaw,Math.atan2(CHOIR.x-a.x,CHOIR.z-a.z),dt*2);
        if(rnd()<dt*0.12)pEmote(a,'note');break;}
      case 'ball':{const dx=SNOWBALL.x-a.x,dz=SNOWBALL.z-a.z,d=Math.hypot(dx,dz);if(d>0.9){walkTo(a,SNOWBALL.x-dx/d*0.6,SNOWBALL.z-dz/d*0.6,2.1+0.3*Math.sin(i),dt);fzT=1.4;}
        else{SNOWBALL.vx+=dx/d*2.6;SNOWBALL.vz+=dz/d*2.6;a.x-=dx/d*0.3;a.z-=dz/d*0.3;fzT=2.2;}break;}
      case 'icefish':{a.stT-=dt;a.bob=Math.sin(a.t*1.5)*0.03;a.pitch=0.12;if(a.stT<0){a.fish=!a.fish;a.stT=a.fish?2.5:5+rnd()*9;if(a.fish)fzT=2;}break;}
      case 'icebuild':{a.stT-=dt;if(a.stT>0)break;const tx=a.leg?BUILD.x+2.2:ICEPILE.x+1,tz=a.leg?BUILD.z+(i%2?1:-1):ICEPILE.z+1;a.plank=!!a.leg;if(walkTo(a,tx,tz,1.1,dt)){a.leg=1-a.leg;a.stT=1.5;}break;}
      case 'wander':{a.stT-=dt;if(a.stT<0){if(a.st==='idle'){a.st='go';const an=rnd()*6.28,r=rnd()*a.zr;a.tx=a.zx+Math.cos(an)*r;a.tz=a.zz+Math.sin(an)*r;}else{a.st='idle';a.stT=2+rnd()*6;}}
        if(a.st==='go'&&walkTo(a,a.tx,a.tz,1.1,dt)){a.st='idle';a.stT=2+rnd()*6;}break;}
    }
    // keep out of the player's way, and out of the igloo
    if(a.mv>0&&!a.hide&&a.role!=='huddle'&&a.role!=='fisher'&&a.role!=='slider')bumpP(a,0.42);
    {const dx=a.x-pp.x,dz=a.z-pp.z,d=Math.hypot(dx,dz);if(d<0.95&&d>1e-3&&a.role!=='huddle'&&stage==='play'){a.x=pp.x+dx/d*0.95;a.z=pp.z+dz/d*0.95;}
     const ix=a.x-IG.x,iz=a.z-IG.z,id=Math.hypot(ix,iz);if(id<IGR+0.8&&a.role!=='fisher'){a.x=IG.x+ix/id*(IGR+0.8);a.z=IG.z+iz/id*(IGR+0.8);}}
    if(a.role==='slider'&&a.st==='slide')a.y=CSL.trackY(a.x,a.z);   // riding on the chute, not the ground under it
    else if(a.role!=='fisher'||a.st==='stand')a.y+=(groundY(a.x,a.z)-a.y)*Math.min(1,dt*10);
    // noticing the visitor
    let hyT=Math.sin(a.t*0.4+i)*0.35;a.gl=Math.max(0,a.gl-dt);
    const pdx=pp.x-a.x,pdz=pp.z-a.z,pd=Math.hypot(pdx,pdz);
    if(glanceOn&&pd<8.5&&a.role!=='huddle'&&!a.hide&&a.role!=='fisher'&&!a.slp){let rel=Math.atan2(pdx,pdz)-a.yaw;rel=Math.atan2(Math.sin(rel),Math.cos(rel));hyT=Math.max(-1.3,Math.min(1.3,rel));
      if(a.mv===0&&Math.abs(rel)>1.2)a.yaw=lerpA(a.yaw,Math.atan2(pdx,pdz),dt*(a.temper==='grumpy'?3:1.2));
      a.cd-=dt;if(a.cd<0){a.cd=14+rnd()*12;pEmote(a,a.temper);a.gl=1.4;}
      if(a.temper==='grumpy'&&a.gl>0)fzT=0.9+Math.abs(Math.sin(a.t*14))*0.5;}
    const inParty=DISCO.k>0.4&&a.role!=='fisher'&&(a.x-DISCO.x)*(a.x-DISCO.x)+(a.z-DISCO.z)*(a.z-DISCO.z)<1600;if(inParty)fzT=1.1+Math.sin(time*7.7+i)*0.7;
    a.hy+=(hyT-a.hy)*Math.min(1,dt*5);a.fz+=(fzT-a.fz)*Math.min(1,dt*8);
    const mvng=a.mv>0;a.roll=mvng?Math.sin(a.t*(a.chick?13:9))*0.1:0;a.bob=mvng?Math.abs(Math.sin(a.t*(a.chick?13:9)))*0.06:0;
    if(a.role==='slider'&&a.st==='slide'){a.roll=0;a.bob=0.3;}   // lying on its belly
    if(inParty){a.bob+=Math.abs(Math.sin(time*Math.PI*2+i*0.7))*0.3*DISCO.k;a.roll=Math.sin(time*Math.PI+i)*0.18*DISCO.k;}
    // write the instance matrices (skip far penguins on alternate frames)
    if(!a.hide&&(colonyFrame&1)&&camera.position.distanceToSquared(_v.set(a.x,a.y,a.z))>180*180)continue;
    const sc=a.s;_e.set(a.pitch,a.yaw,a.roll,'YXZ');_q.setFromEuler(_e);_M.compose(_v.set(a.x,a.y+a.bob,a.z),_q,_s.set(sc,sc,sc));
    a.hpv=(a.hpv||0)+((a.hpT||0)-(a.hpv||0))*Math.min(1,dt*3);a.hpT=0;   // the head bows when asleep
    _H.copy(_M).multiply(_T.makeTranslation(0,1.32,0)).multiply(_R.makeRotationY(a.hy)).multiply(_R.makeRotationX(a.hpv)).multiply(_T.makeTranslation(0,-1.32,0));
    _FL.copy(_M).multiply(_T.makeTranslation(-0.49,1.55,0)).multiply(_R.makeRotationZ(-a.fz)).multiply(_T.makeTranslation(0.49,-1.55,0));
    _FR.copy(_M).multiply(_T.makeTranslation(0.49,1.55,0)).multiply(_R.makeRotationZ(a.fz)).multiply(_T.makeTranslation(-0.49,-1.55,0));
    for(const [k] of PARTS){let m;
      if(a.hide||(k==='egg'&&!a.egg)||(k==='fish'&&!a.fish)||(k==='plank'&&!a.plank))m=ZERO;
      else{const base=HEADP[k]?_H:k==='flipL'?_FL:k==='flipR'?_FR:_M;m=_P.multiplyMatrices(base,PL[k]);}
      IM[k].setMatrixAt(i,m);}
  }
  for(const [k] of PARTS)IM[k].instanceMatrix.needsUpdate=true;
  // the snowball rolls, slows down and stays in its field
  {const b=SNOWBALL;if(!b.m){b.m=new THREE.Mesh(new THREE.SphereGeometry(0.75,14,10),new THREE.MeshLambertMaterial({map:topTex}));b.m.castShadow=true;scene.add(b.m);}
    const dx=b.x-pp.x,dz=b.z-pp.z,d=Math.hypot(dx,dz);if(d<1.3&&d>1e-3&&stage==='play'){b.vx+=dx/d*6*dt*10;b.vz+=dz/d*6*dt*10;}
    const sp=Math.hypot(b.vx,b.vz);if(sp>5){b.vx*=5/sp;b.vz*=5/sp;}b.x+=b.vx*dt;b.z+=b.vz*dt;const f=Math.exp(-1.4*dt);b.vx*=f;b.vz*=f;
    const ox=b.x-BALL.x,oz=b.z-BALL.z,od=Math.hypot(ox,oz);if(od>8.5){b.x=BALL.x+ox/od*8.5;b.z=BALL.z+oz/od*8.5;const vn=(b.vx*ox+b.vz*oz)/od;b.vx-=1.8*vn*ox/od;b.vz-=1.8*vn*oz/od;}
    b.m.position.set(b.x,groundY(b.x,b.z)+0.75,b.z);b.m.rotation.x+=b.vz*dt/0.75;b.m.rotation.z-=b.vx*dt/0.75;}
  // chimney smoke and soup steam
  smokeT-=dt;if(smokeT<0){smokeT=0.35;for(const [x,y,z] of SMOKERS.concat(STEAM)){if(camera.position.distanceToSquared(_v.set(x,y,z))>140*140||rnd()<0.4)continue;const f=SMK[smi++%SMK.length];f.s.position.set(x,y,z);f.life=1;f.s.visible=true;}}
  for(const f of SMK)if(f.life>0){f.life-=dt*0.45;f.s.position.y+=dt*0.9;f.s.position.x+=dt*0.35;const z=0.5+(1-f.life)*1.6;f.s.scale.set(z,z,1);f.s.material.opacity=Math.max(0,f.life)*0.55;if(f.life<=0)f.s.visible=false;}
  for(const e of EP)if(e.life>0){e.life-=dt;const a=e.a;e.s.position.set(a.x,a.y+(a.chick?1.6:2.6)+Math.sin(e.life*6)*0.06,a.z);const k=Math.min(1,e.life*3,(2.4-e.life)*6);e.s.scale.set(0.8*k,0.8*k,1);if(e.life<=0)e.s.visible=false;}
}

// ---------- named penguins: guards, and the three who need help ----------
function blockPenguin(x,z,yaw,sc,extra){const g=grp(scene,x,groundY(x,z),z),b=grp(g,0,0,0);g.rotation.y=yaw;g.scale.setScalar(sc);const o={g,b};
  PARTS.forEach(([k,d,c])=>{if(k.startsWith('ol')||k==='egg'||k==='fish'||k==='plank')return;
    const host=k.startsWith('flip')?(o[k]=grp(b,c[0],1.55,c[2])):b;const m=box(host,d[0],d[1],d[2],PCOL.adult[k],k.startsWith('flip')?0:c[0],k.startsWith('flip')?c[1]-1.55:c[1],c[2]);});
  if(extra)extra(b,o);outline(b,0.05);o.mark=null;return o;}
const GUARDS=[-1,1].map(q=>blockPenguin(IG.x+IGR+2.2,IG.z+q*2.9,Math.PI/2,1.2));
GUARDS.forEach((o,i)=>colliders.push({x0:o.g.position.x-0.5,x1:o.g.position.x+0.5,z0:o.g.position.z-0.5,z1:o.g.position.z+0.5}));
const NPC={
  fin:blockPenguin(FISHG.fin[0],FISHG.fin[1],FISHG.fin[2],1.05,(b)=>{box(b,0.76,0.1,0.68,0x3a86ff,0,1.86,0.02);box(b,0.1,0.3,0.1,0x3a86ff,-0.3,1.78,-0.38);}),
  bram:blockPenguin(-121.5,-67.5,2.6,1.12,(b)=>{box(b,0.8,0.22,0.72,0xf2b134,0,1.98,0.02);box(b,0.86,0.06,0.78,0xd99a22,0,1.88,0.04);box(b,0.94,0.1,0.86,0x8a5a36,0,0.98,0);}),
  nora:blockPenguin(-116.5,39.5,-2.2,1.0,(b)=>{box(b,0.8,0.16,0.74,0xf28cb1,0,1.33,0.02);box(b,0.18,0.45,0.08,0xf28cb1,0.2,1.12,0.4);})
};
for(const k in NPC){const o=NPC[k];colliders.push({x0:o.g.position.x-0.6,x1:o.g.position.x+0.6,z0:o.g.position.z-0.6,z1:o.g.position.z+0.6});}
const pip=makeCub(-118.6,41.2);pip.g.scale.setScalar(1.05);pip.g.rotation.y=-2;pip.isPip=true;

// ======================================================================
// THE CAPTAIN, in 3D, on the deck of the departing ship
// ======================================================================
const capFaceCv=document.createElement('canvas');capFaceCv.width=capFaceCv.height=32;
const capFaceTex=new THREE.CanvasTexture(capFaceCv);capFaceTex.magFilter=THREE.NearestFilter;
let capFaceKey='';function paintCapFace(kind,mo,bl){const key=kind+!!mo+!!bl;if(key===capFaceKey)return;capFaceKey=key;const x=capFaceCv.getContext('2d');x.clearRect(0,0,32,32);
  if(customFace)x.drawImage($('faceImg'),0,0,32,32);else{drawFace(kind,mo,bl);x.drawImage($('face'),0,0);}capFaceTex.needsUpdate=true;}
const cap3=grp(scene,0,0,0),cb3=grp(cap3,0,0,0),C3={};
{const NV=0x1f2d4f,GD=0xf2c14e;
  C3.legL=grp(cb3,-0.2,0.9,0);C3.legR=grp(cb3,0.2,0.9,0);for(const l of[C3.legL,C3.legR]){box(l,0.34,0.9,0.36,NV,0,-0.45,0);box(l,0.38,0.16,0.48,0x141821,0,-0.86,0.05);}
  box(cb3,1.0,1.1,0.6,NV,0,1.45,0);box(cb3,0.34,0.6,0.04,0xffffff,0,1.72,0.31);box(cb3,0.1,0.34,0.05,0xc8342b,0,1.7,0.33);
  [[1.5,-0.22],[1.5,0.22],[1.2,-0.22],[1.2,0.22]].forEach(([y,x])=>box(cb3,0.09,0.09,0.04,GD,x,y,0.31));box(cb3,1.02,0.1,0.62,0x141821,0,0.98,0);
  for(const s of[-1,1])box(cb3,0.34,0.08,0.62,GD,s*0.42,2.02,0);
  C3.armL=grp(cb3,-0.62,1.92,0);C3.armR=grp(cb3,0.62,1.92,0);
  for(const a of[C3.armL,C3.armR]){box(a,0.28,0.9,0.32,NV,0,-0.42,0);box(a,0.3,0.08,0.34,GD,0,-0.78,0);box(a,0.3,0.28,0.32,0xf6f7fb,0,-0.98,0);}
  C3.head=grp(cb3,0,2.42,0);box(C3.head,0.86,0.82,0.78,0xf1c7a1,0,0.2,0);
  const fp=new THREE.Mesh(new THREE.PlaneGeometry(0.84,0.8),new THREE.MeshBasicMaterial({map:capFaceTex,transparent:true}));fp.position.set(0,0.2,0.395);C3.head.add(fp);
  C3.cap=grp(C3.head,0,0.62,0);box(C3.cap,0.98,0.22,0.9,NV,0,0,0);box(C3.cap,1.1,0.26,1.02,0xffffff,0,0.22,-0.04);box(C3.cap,0.72,0.06,0.34,0x141821,0,-0.08,0.56);box(C3.cap,0.2,0.18,0.04,GD,0,0.02,0.46);
  outline(cb3,0.04);cap3.scale.setScalar(1.1);}
let capAnim='idle',capAnimT=0,capNextAnim=null,capFace='happy',capLaugh=0,capBlink=2,deckLocal=new THREE.Vector3(-14.2,3.62,2.3);
const bubbleCv=document.createElement('canvas');bubbleCv.width=320;bubbleCv.height=120;
const bubble=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(bubbleCv),depthTest:false,transparent:true}));bubble.scale.set(4.2,1.6,1);bubble.renderOrder=12;bubble.visible=false;scene.add(bubble);
function sayBubble(text){const x=bubbleCv.getContext('2d');x.clearRect(0,0,320,120);x.fillStyle='rgba(16,16,16,.82)';x.fillRect(8,8,304,80);x.strokeStyle='#ffffff';x.lineWidth=4;x.strokeRect(8,8,304,80);
  x.fillStyle='rgba(16,16,16,.82)';x.beginPath();x.moveTo(140,88);x.lineTo(160,114);x.lineTo(180,88);x.fill();
  x.fillStyle='#3f3f3f';x.font='700 40px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(text,162,52);x.fillStyle='#ffffff';x.fillText(text,160,50);
  bubble.material.map.needsUpdate=true;bubble.visible=true;}
function findDeck(){ship.updateMatrixWorld(true);const rc=new THREE.Raycaster(),hits=[];
  for(let k=-5;k<=5;k+=0.5){rc.set(new THREE.Vector3(ship.position.x+k,30,ship.position.z),new THREE.Vector3(0,-1,0));const h=rc.intersectObject(ship,true);if(h.length)hits.push([k,h[h.length-1].point.y,h[0].point.y,h]);}
  // the deck: the lowest "first hit" (masts and sails are higher)
  let best=null;for(const [k,lo,hi,h] of hits){const top=h.find(o=>o.point.y<hi-0.01)||h[0];const y=h.map(o=>o.point.y).filter(y=>y>0.2&&y<3.6).sort((a,b)=>b-a)[0];if(y!=null&&(!best||Math.abs(k+3)<Math.abs(best.k+3)))best={k,y};}
  const w=best?new THREE.Vector3(ship.position.x+best.k,best.y,ship.position.z):new THREE.Vector3(ship.position.x-3,2,ship.position.z);
  deckLocal=ship.worldToLocal(w.clone());}

// ======================================================================
// THE OTHER VOYAGERS, and the blizzard that swallows them
// ======================================================================
function makeVoyager(x,z,coat,hat,skin){const g=grp(scene,x,groundY(x,z),z),b=grp(g,0,0,0),o={g,b};
  o.legL=grp(b,-0.17,0.7,0);o.legR=grp(b,0.17,0.7,0);for(const l of[o.legL,o.legR]){box(l,0.28,0.7,0.3,0x33384a,0,-0.35,0);box(l,0.32,0.18,0.4,0x2a2d36,0,-0.66,0.04);}
  box(b,0.84,0.86,0.52,coat,0,1.13,0);box(b,0.5,0.6,0.3,0x6b4a2b,0,1.18,-0.4);
  o.armL=grp(b,-0.54,1.5,0);o.armR=grp(b,0.54,1.5,0);for(const a of[o.armL,o.armR]){box(a,0.24,0.74,0.28,coat,0,-0.34,0);box(a,0.24,0.18,0.28,0x2a2d36,0,-0.76,0);}
  o.head=grp(b,0,1.88,0);box(o.head,0.7,0.66,0.62,skin,0,0.12,0);box(o.head,0.8,0.18,0.7,hat,0,0.5,0);box(o.head,0.62,0.24,0.56,hat,0,0.68,0);
  o.eyes=[-0.15,0.15].map(ex=>box(o.head,0.1,0.13,0.03,0x15161c,ex,0.14,0.32,false));o.mouth=box(o.head,0.2,0.05,0.03,0x15161c,0,-0.05,0.32,false);
  box(o.head,0.9,0.2,0.74,0xeee6d6,0,-0.2,0);outline(b,0.04);o.st='idle';o.t=rnd()*6;o.gone=false;return o;}
const VOY=[makeVoyager(97.2,DOCK.z-0.75,0x2f8f83,0xf2b134,0xd9a273),makeVoyager(98.3,DOCK.z+0.8,0x6a5acd,0xe4572e,0xffe0c4),
  makeVoyager(101.0,DOCK.z-0.8,0xf2b134,0x3a86ff,0x8d5a3b),makeVoyager(102.0,DOCK.z+0.75,0xe4572e,0x2b2f3d,0xf1c7a1)];
VOY.forEach(v=>{v.g.visible=false;v.g.rotation.y=Math.PI/2;});
function animVoyager(o,dt){o.t+=dt;const s=Math.sin(o.t*(o.st==='run'?16:6));
  if(o.st==='run'){o.legL.rotation.x=s*0.9;o.legR.rotation.x=-s*0.9;o.armL.rotation.set(-s*1.0,0,-0.2);o.armR.rotation.set(s*1.0,0,0.2);o.b.position.y=Math.abs(s)*0.12;o.b.rotation.x=0.18;}
  else if(o.st==='panic'){o.legL.rotation.x=o.legR.rotation.x=0;o.armL.rotation.set(-0.3,0,-2.6+Math.sin(o.t*26)*0.25);o.armR.rotation.set(-0.3,0,2.6+Math.sin(o.t*27)*0.25);o.b.position.y=0;o.b.rotation.x=0;o.eyes.forEach(e=>e.scale.y=1.6);}
  else if(o.st==='point'){o.armR.rotation.set(-2.2,0,0.15);o.armL.rotation.set(0,0,-0.1);o.b.rotation.x=0;}
  else if(o.st==='cheer'){o.armL.rotation.set(0,0,-2.7+Math.sin(o.t*9)*0.2);o.armR.rotation.set(0,0,2.7-Math.sin(o.t*9)*0.2);o.b.position.y=Math.abs(Math.sin(o.t*9))*0.12;o.eyes.forEach(e=>e.scale.y=0.4);}
  else{o.legL.rotation.x=o.legR.rotation.x=0;o.armL.rotation.set(0,0,-0.08+Math.sin(o.t)*0.03);o.armR.rotation.set(0,0,0.08);o.b.position.y=0;o.b.rotation.x=0;o.eyes.forEach(e=>e.scale.y=1);}}
// the blizzard: a wall of cloud rolling in from the north
const cloudTex=(()=>{const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');
  for(let i=0;i<46;i++){const gx=S*0.18+rnd()*S*0.64,gy=S*0.2+rnd()*S*0.6,r=30+rnd()*70,v=210+((rnd()*45)|0),g=x.createRadialGradient(gx,gy,0,gx,gy,r);
    g.addColorStop(0,`rgba(${v},${v+4},${v+10},.55)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(0,0,S,S);}return new THREE.CanvasTexture(cv);})();
const BLZ=new THREE.Group();BLZ.visible=false;scene.add(BLZ);
for(let i=0,NB=LITE?66:96;i<NB;i++){const front=i<NB*0.45,m=new THREE.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:front?0.95:0.85,color:new THREE.Color().setHSL(0.58,0.12,front?0.93:0.78+rnd()*0.08)});
  const s=new THREE.Sprite(m);s.position.set(-150+rnd()*300,front?4+rnd()*44:20+rnd()*80,front?-rnd()*8:-8-rnd()*50);const w=front?36+rnd()*34:60+rnd()*50;s.scale.set(w,w*0.72,1);BLZ.add(s);}
// it rolls in from the west, over the ice ridge: the hut is in its path, so the others are racing it
let blzS=-150,blzOn=false,storm=0;BLZ.rotation.y=Math.PI/2;
const BLZD=new THREE.Vector3(1,0,0),BLZ0=new THREE.Vector3(100.5,0,0.3);
const blzFront=()=>BLZ0.clone().addScaledVector(BLZD,blzS);
const swallowed=g=>g.clone().sub(blzFront()).dot(BLZD)<0.5;   // storm 0..1 drives wind, snow and darkness

// ======================================================================
// THE CAPTAIN'S CABIN aboard the Earth Voyager (the 3D intro)
// ======================================================================
const CABIN=new THREE.Group();CABIN.position.set(600,1.4,200);CABIN.visible=false;scene.add(CABIN);
const CABL={};
{const B=[],WD=[0x8a5a36,0x7b4e2e,0x93613b,0x6d4429],BR=0xc9a24a,DK=0x4a2e18,X0=-6,X1=6,Z0=-4.5,Z1=4.5,HT=4.4;
  const boards=(x0,x1,y0,y1,z,thick,axis)=>{let k=0;for(let y=y0;y<y1-0.01;y+=0.34,k++){const hh=Math.min(0.34,y1-y);if(axis==='x')B.push([x1-x0,hh-0.02,thick,WD[k%4],(x0+x1)/2,y+hh/2,z]);else B.push([thick,hh-0.02,x1-x0,WD[k%4],z,y+hh/2,(x0+x1)/2]);}};
  for(let z=Z0,k=0;z<Z1;z+=0.6,k++)B.push([X1-X0,0.12,0.58,k%2?0x7b4e2e:0x8a5a36,0,-0.06,z+0.3]);
  B.push([4.6,0.04,3.4,0x9b2d30,0,0.02,0.6],[4.2,0.05,3.0,0xc9a24a,0,0.03,0.6],[3.9,0.06,2.7,0x9b2d30,0,0.04,0.6]);
  // back wall with three big windows looking out to sea
  boards(X0,X1,0,1.1,Z0,0.2,'x');boards(X0,X1,2.7,HT,Z0,0.2,'x');
  for(const [a,b] of[[X0,-4.8],[-2.4,-1.2],[1.2,2.4],[4.8,X1]])boards(a,b,1.1,2.7,Z0,0.2,'x');
  for(const wx of[-3.6,0,3.6]){B.push([2.6,0.16,0.3,BR,wx,1.08,Z0+0.05],[2.6,0.16,0.3,BR,wx,2.72,Z0+0.05],[0.16,1.8,0.3,BR,wx-1.25,1.9,Z0+0.05],[0.16,1.8,0.3,BR,wx+1.25,1.9,Z0+0.05],[0.07,1.6,0.08,DK,wx,1.9,Z0+0.02],[2.4,0.07,0.08,DK,wx,1.9,Z0+0.02]);}
  boards(Z0,Z1,0,HT,X0,0.2,'z');boards(Z0,Z1,0,HT,X1,0.2,'z');boards(X0,X1,0,HT,Z1,0.2,'x');
  B.push([X1-X0,0.2,Z1-Z0,0x5d3b22,0,HT+0.1,0]);for(let x=X0+1;x<X1;x+=1.8)B.push([0.28,0.3,Z1-Z0,DK,x,HT-0.1,0]);
  // captain's desk with a chart, a globe and a brass compass
  B.push([2.6,0.12,1.3,0x6d4429,2.2,0.9,-2.9],[0.12,0.85,1.1,DK,1.0,0.43,-2.9],[0.12,0.85,1.1,DK,3.4,0.43,-2.9],[2.5,0.6,0.08,DK,2.2,0.55,-3.5],[0.36,0.08,0.36,BR,3.1,0.99,-2.7]);
  // ship's wheel stand, bookshelf, coat rack
  B.push([0.3,1.3,0.3,DK,-3.4,0.65,-3.4],[1.4,2.8,0.5,DK,5.6,1.4,-1.0],[1.3,0.06,0.46,0x5d3b22,5.6,0.9,-1.0],[1.3,0.06,0.46,0x5d3b22,5.6,1.7,-1.0],[1.3,0.06,0.46,0x5d3b22,5.6,2.5,-1.0]);
  for(let r=0;r<3;r++)for(let k=0;k<6;k++){const c=[0xc8342b,0x3a86ff,0x2f8f83,0xf2b134,0x6a5acd,0x1f2d4f][(r*2+k)%6];B.push([0.32,0.6,0.16,c,5.55,1.2+r*0.8,-1.5+k*0.2]);}
  B.push([0.12,2.1,0.12,DK,-5.3,1.05,-3.6],[0.6,0.1,0.6,DK,-5.3,0.05,-3.6],[0.7,0.18,0.62,0xffffff,-5.3,2.2,-3.6],[0.6,0.12,0.55,0x1f2d4f,-5.3,2.05,-3.6]);
  const m=mergeBoxes(B);m.castShadow=false;CABIN.add(m);
  const wheel=grp(CABIN,-3.4,1.6,-3.2);const tor=new THREE.Mesh(new THREE.TorusGeometry(0.6,0.07,6,20),mat(0x7b4e2e));wheel.add(tor);for(let k=0;k<8;k++){const sp=box(wheel,0.07,1.5,0.07,0x7b4e2e,0,0,0);sp.rotation.z=k*Math.PI/4;}box(wheel,0.2,0.2,0.2,BR,0,0,0.05);CABL.wheel=wheel;
  const globe=new THREE.Mesh(new THREE.SphereGeometry(0.3,16,12),new THREE.MeshLambertMaterial({map:(()=>{const cv=document.createElement('canvas');cv.width=128;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#3a86ff';x.fillRect(0,0,128,64);x.fillStyle='#5a8f3a';[[20,14,22,16],[56,10,18,22],[84,18,26,14],[30,40,14,10]].forEach(r=>x.fillRect(...r));x.fillStyle='#ffffff';x.fillRect(0,56,128,8);return new THREE.CanvasTexture(cv);})()}));
  globe.position.set(1.4,1.32,-2.9);CABIN.add(globe);CABL.globe=globe;box(CABIN,0.08,0.3,0.08,BR,1.4,1.05,-2.9);
  const chart=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.8),new THREE.MeshLambertMaterial({map:(()=>{const cv=document.createElement('canvas');cv.width=128;cv.height=88;const x=cv.getContext('2d');x.fillStyle='#e9dcb5';x.fillRect(0,0,128,88);
    x.fillStyle='#dfe9f3';x.beginPath();x.ellipse(64,48,40,26,0,0,7);x.fill();x.strokeStyle='#7b4e2e';x.lineWidth=2;x.stroke();x.setLineDash([4,3]);x.beginPath();x.moveTo(120,10);x.quadraticCurveTo(110,40,96,44);x.stroke();
    x.fillStyle='#c8342b';x.fillRect(94,42,5,5);x.fillStyle='#3e2715';x.font='700 11px monospace';x.fillText('ANTARCTICA',30,52);return new THREE.CanvasTexture(cv);})()}));
  chart.rotation.x=-Math.PI/2;chart.position.set(2.4,0.97,-2.85);CABIN.add(chart);
  const pen=new THREE.Mesh(new THREE.PlaneGeometry(2.2,0.7),(()=>{const cv=document.createElement('canvas');cv.width=440;cv.height=140;const x=cv.getContext('2d'),t=new THREE.CanvasTexture(cv);   // the TEF globe and name on a green banner
    const draw=()=>{x.fillStyle='#1f7a2e';x.fillRect(0,0,440,140);const im=logoImg('img/globe-white.png');if(im.naturalWidth)x.drawImage(im,16,14,112,112);x.fillStyle='#fff';x.font='900 34px system-ui,sans-serif';x.textBaseline='middle';x.fillText('THE EARTH',146,48);x.fillText('FOUNDATION',146,94);t.needsUpdate=true;};
    draw();logoImg('img/globe-white.png').addEventListener('load',draw);return new THREE.MeshLambertMaterial({map:t});})());pen.position.set(-5.88,3.2,-0.5);pen.rotation.y=Math.PI/2;CABIN.add(pen);
  // a lantern swinging from the ceiling
  CABL.lamp=grp(CABIN,-1.8,HT-0.05,0.9);box(CABL.lamp,0.05,0.8,0.05,0x3e2715,0,-0.4,0);const lb=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xffd36b}));lb.scale.set(0.36,0.46,0.36);lb.position.y=-1.0;CABL.lamp.add(lb);
  box(CABL.lamp,0.44,0.08,0.44,0x3e2715,0,-0.74,0);box(CABL.lamp,0.44,0.08,0.44,0x3e2715,0,-1.26,0);
  CABL.light=new THREE.PointLight(0xffc27a,0.9,12,1.4);CABL.light.position.y=-1.0;CABL.lamp.add(CABL.light);}
// camera spots in the cabin (local coordinates), one per line of dialogue
const CABSHOT=[[[0.2,3.85,4.1],[-0.2,1.5,-2.4]],[[-0.9,2.9,3.2],[0.0,1.7,-2.4]],[[0.9,2.35,-0.1],[-0.1,1.85,-2.4]],[[-2.0,3.25,-3.7],[1.0,1.55,1.3]],[[4.6,3.3,0.3],[-1.6,1.5,-3.3]],[[-0.9,2.9,3.2],[0.0,1.7,-2.4]]];
const cabCam={p:new THREE.Vector3(),l:new THREE.Vector3(),tp:new THREE.Vector3(),tl:new THREE.Vector3()};
function introShot(i){const [p,l]=CABSHOT[Math.min(i,CABSHOT.length-1)];cabCam.tp.set(...p);cabCam.tl.set(...l);}
function enterCabin(){CABIN.visible=true;
  CABIN.add(cap3);cap3.position.set(0,0,-2.4);cap3.rotation.set(0,0,0);cap3.scale.setScalar(0.86);cap3.visible=true;
  CABIN.add(player);player.position.set(1.1,0,1.2);player.rotation.set(0,Math.atan2(-1.1,-3.6),0);pb.rotation.set(0,0,0);face=null;
  [[-3.0,0.6],[-1.9,1.9],[2.6,1.9],[3.6,0.6]].forEach(([x,z],i)=>{const v=VOY[i];CABIN.add(v.g);v.g.position.set(x,0,z);v.g.rotation.set(0,Math.atan2(-x,-2.4-z),0);v.g.visible=true;v.st='idle';swapMark(v,null);});
  cabCam.p.set(...CABSHOT[0][0]);cabCam.l.set(...CABSHOT[0][1]);PASS.visible=COAST.visible=true;}
function leaveCabin(){scene.add(cap3);scene.add(player);VOY.forEach(v=>scene.add(v.g));CABIN.visible=false;cap3.scale.setScalar(1.1);ship.rotation.y=0;PASS.visible=COAST.visible=false;}

// icebergs drifting past the cabin windows, and the coast of Antarctica coming closer
const PASS=new THREE.Group(),COAST=new THREE.Group();PASS.visible=COAST.visible=false;scene.add(PASS);scene.add(COAST);
[[560,120,7,5],[610,95,12,8],[655,135,6,4],[700,105,9,6],[520,80,14,10],[585,150,5,3]].forEach(([x,z,w,h],i)=>{const g=mergeBoxes([[w,h,w*0.8,0xeef6fc,0,h/2-1,0],[w*0.6,h*0.5,w*0.5,0xdcecf8,-w*0.15,h+h*0.25-1,0.1],[w*1.05,1.2,w*0.85,0x9ccdf0,0,-0.4,0]]);g.position.set(x,-0.6,z);g.rotation.y=i*1.3;PASS.add(g);});
{const B=[];for(let k=0;k<26;k++){const x=-170+k*14,h=8+((k*7)%5)*4+(k%3)*3;B.push([15,h,22,k%2?0xf4f8fc:0xe6eef6,x,h/2-1,0],[15.2,2,22.2,0x9fb4c8,x,0,0]);if(k%4===1)B.push([10,h*0.6,14,0xdfe9f3,x+2,h+h*0.25-1,-2]);}
  const m=mergeBoxes(B);m.castShadow=false;COAST.add(m);COAST.position.set(600,-0.6,-90);}

// ---------- skuas and snow petrels circling over the hills ----------
const BIRDS=[];
for(let i=0;i<9;i++){const g=grp(scene,0,0,0),dark=i%3!==0,c=dark?0x5a4a3c:0xf4f8fc;box(g,0.32,0.22,0.8,c,0,0,0);box(g,0.2,0.16,0.26,dark?0x3e3228:0xe0e6ee,0,0.05,0.48);
  const wl=grp(g,-0.15,0.05,0),wr=grp(g,0.15,0.05,0);box(wl,1.1,0.06,0.42,c,-0.55,0,0);box(wr,1.1,0.06,0.42,c,0.55,0,0);
  const th=rnd()*6.28;BIRDS.push({g,wl,wr,cx:VC.x+Math.cos(th)*VC.rx*(0.55+rnd()*0.4),cz:VC.z+Math.sin(th)*VC.rz*(0.55+rnd()*0.4),r:8+rnd()*16,h:-14+rnd()*14,sp:(0.25+rnd()*0.25)*(rnd()<0.5?1:-1),a:rnd()*6.28});}
function updateBirds(dt){for(const b of BIRDS){b.a+=b.sp*dt;const x=b.cx+Math.cos(b.a)*b.r,z=b.cz+Math.sin(b.a)*b.r;b.g.position.set(x,b.h+Math.sin(b.a*3)*0.8,z);
  b.g.rotation.y=Math.atan2(-Math.sin(b.a)*Math.sign(b.sp),Math.cos(b.a)*Math.sign(b.sp))+0;b.g.rotation.z=-0.25*Math.sign(b.sp);const f=Math.sin(time*7+b.a*5)*0.6;b.wl.rotation.z=f;b.wr.rotation.z=-f;}}
// ---------- Weddell seals dozing on the frozen end of the bay ----------
const SEALS=[];
{let n=0;for(let k=0;k<60&&n<4;k++){const z=66+rnd()*20,x=edgeX(z)+1.5+rnd()*5,gy=gH(x,z);if(gy<-30.3||gy>-29.6)continue;if(SEALS.some(s=>Math.hypot(s.x-x,s.z-z)<4))continue;
  const g=grp(scene,x,gy,z),b=grp(g,0,0,0),c=0x5d6470;box(b,1.0,0.7,2.4,c,0,0.35,0);box(b,0.8,0.55,0.8,c,0,0.45,1.45);box(b,0.6,0.3,0.6,0x9aa6b4,0,0.25,1.95);
  box(b,0.12,0.12,0.04,0x05060a,-0.2,0.6,1.86,false);box(b,0.12,0.12,0.04,0x05060a,0.2,0.6,1.86,false);for(const q of[-1,1])box(b,0.5,0.12,0.4,c,q*0.55,0.1,-1.2);
  for(let i=0;i<6;i++)box(b,0.18,0.04,0.18,0x8a95a6,(rnd()-.5)*0.8,0.71,(rnd()-.5)*2,false);outline(b,0.04);g.rotation.y=rnd()*6.28;SEALS.push({x,z,b,t:rnd()*6});n++;}}
function updateSeals(dt){for(const s of SEALS){s.t+=dt;const k=1+Math.sin(s.t*0.9)*0.03;s.b.scale.set(k,1+Math.sin(s.t*0.9)*0.05,1);}}

// ======================================================================
// SECRET: pet a penguin chick 20 times in a row and it spins into a disco party
// ======================================================================
const DISCO={on:false,k:0,t:0,x:0,z:0,y:0,cool:0,beat:-1};
const DGRP=new THREE.Group();DGRP.visible=false;scene.add(DGRP);
const dball=new THREE.Mesh(new THREE.SphereGeometry(1.15,20,14),new THREE.MeshBasicMaterial({map:(()=>{const cv=document.createElement('canvas');cv.width=128;cv.height=64;const x=cv.getContext('2d');
  for(let i=0;i<32;i++)for(let j=0;j<16;j++){const v=140+((i*7+j*13)%5)*25;x.fillStyle=`rgb(${v},${v},${v+12})`;x.fillRect(i*4,j*4,4,4);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i*4,j*4,4,1);x.fillRect(i*4,j*4,1,4);}
  for(let k=0;k<26;k++){x.fillStyle=['#ff4fd8','#4fd1ff','#ffffff','#ffe14d'][k%4];x.fillRect((k*37)%128,(k*23)%64,4,4);}const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;})()}));
DGRP.add(dball);const dstring=box(DGRP,0.06,30,0.06,0x8a8f99,0,15,0,false);
const DBEAMS=[0xff2fd0,0x2fd8ff,0xffe14d,0x6bff6b,0xff7a2f,0xa46bff].map((c,i)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(2.4,16,18,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  m.geometry.translate(0,-8,0);const p=new THREE.Group();p.add(m);DGRP.add(p);p.userData={a:i/6*Math.PI*2,tilt:0.55+(i%2)*0.25};return p;});
const NT=8,TILE=1.7,dfloor=new THREE.InstancedMesh(new THREE.BoxGeometry(TILE-0.12,0.08,TILE-0.12),new THREE.MeshBasicMaterial({color:0xffffff}),NT*NT);dfloor.frustumCulled=false;scene.add(dfloor);dfloor.visible=false;
const DCOLS=[0xff2fd0,0x2fd8ff,0xffe14d,0x6bff6b,0xff7a2f,0xa46bff,0xffffff].map(c=>new THREE.Color(c));
const NCF=LITE?220:420,cfg=new THREE.BufferGeometry(),cfp=new Float32Array(NCF*3),cfc=new Float32Array(NCF*3);
for(let i=0;i<NCF;i++){const c=DCOLS[i%DCOLS.length];cfc[i*3]=c.r;cfc[i*3+1]=c.g;cfc[i*3+2]=c.b;}
cfg.setAttribute('position',new THREE.BufferAttribute(cfp,3));cfg.setAttribute('color',new THREE.BufferAttribute(cfc,3));
const confetti=new THREE.Points(cfg,new THREE.PointsMaterial({size:0.32,vertexColors:true,transparent:true,depthWrite:false}));confetti.visible=false;confetti.frustumCulled=false;scene.add(confetti);
const HEMI=scene.children.find(o=>o.isHemisphereLight),SKYTOP=sky.material.uniforms.top.value.clone(),DARKC=new THREE.Color(0x1b1030),DARKTOP=new THREE.Color(0x0d0620);
// music: your own track from audio/disco.mp3 if you upload one, otherwise a built-in disco beat
const DSONG=new Audio();let dsongOK=false;DSONG.preload='auto';DSONG.addEventListener('canplaythrough',()=>dsongOK=true);DSONG.addEventListener('error',()=>dsongOK=false);DSONG.src='audio/disco.mp3';
let dsynth=null;
function discoBeat(dur){if(!ac)return;const bpm=120,b=60/bpm,t0=ac.currentTime+0.08,mg=ac.createGain();mg.gain.value=0.17*SET.music;mg.connect(acOut());
  const nb=ac.createBuffer(1,ac.sampleRate*0.3,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const ROOT=[45,45,48,50,45,45,52,50],CH=[[57,60,64],[57,60,64],[60,64,67],[62,65,69]],f=n=>440*Math.pow(2,(n-69)/12);let next=0,stop=false;
  const tone=(type,fr,t,len,vol,fe)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(fr,t);if(fe)o.frequency.exponentialRampToValueAtTime(fe,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+len);o.connect(g).connect(mg);o.start(t);o.stop(t+len+0.02);};
  const noise=(t,len,vol,hp)=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;fl.type=hp?'highpass':'bandpass';fl.frequency.value=hp?7000:1800;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+len);s.connect(fl).connect(g).connect(mg);s.start(t);s.stop(t+len);};
  const steps=Math.floor(dur/(b/2));
  const sched=()=>{if(stop)return;while(next<steps&&t0+next*b/2<ac.currentTime+0.3){const t=t0+next*b/2,beat=next>>1,bar=beat>>2;
      if(next%2===0){tone('sine',150,t,0.28,0.9,40);if(beat%2===1)noise(t,0.14,0.5,false);}else noise(t,0.05,0.25,true);
      tone('square',f(ROOT[(next>>1)%8]-12+(next%2?12:0)),t,0.2,0.22);
      if(next%4===2)for(const n of CH[bar%4])tone('sawtooth',f(n),t,0.16,0.06);next++;}};
  sched();const iv=setInterval(sched,90);dsynth={stop(){stop=true;clearInterval(iv);try{mg.gain.setTargetAtTime(0,ac.currentTime,0.3);setTimeout(()=>mg.disconnect(),1200);}catch(e){}}};}
function startDisco(c){if(DISCO.on||DISCO.cool>0)return;const g=c.g.position;Object.assign(DISCO,{on:true,t:0,x:g.x,z:g.z,y:groundY(g.x,g.z),beat:-1});
  flash(1);setTimeout(()=>flash(0),160);shake=Math.max(shake,0.25);DGRP.visible=dfloor.visible=confetti.visible=true;
  // the dance floor lights up around the chick
  const m4=new THREE.Matrix4();let k=0;for(let i=0;i<NT;i++)for(let j=0;j<NT;j++){const x=DISCO.x+(i-NT/2+0.5)*TILE,z=DISCO.z+(j-NT/2+0.5)*TILE;m4.makeTranslation(x,groundY(x,z)+0.05,z);dfloor.setMatrixAt(k,m4);dfloor.setColorAt(k,DCOLS[(i+j)%DCOLS.length]);k++;}
  dfloor.instanceMatrix.needsUpdate=true;dfloor.instanceColor.needsUpdate=true;
  for(let i=0;i<NCF;i++){cfp[i*3]=DISCO.x+(rnd()-.5)*22;cfp[i*3+1]=DISCO.y+rnd()*14;cfp[i*3+2]=DISCO.z+(rnd()-.5)*22;}cfg.attributes.position.needsUpdate=true;
  if(dsongOK&&SET.music>0){try{DSONG.currentTime=0;DSONG.volume=0.85*SET.music;DSONG.play().catch(()=>discoBeat(24));}catch(e){discoBeat(24);}}else discoBeat(24);
  $('discoBanner').classList.add('on');setTimeout(()=>$('discoBanner').classList.remove('on'),3600);toast('Secret found!','Penguin disco party! Keep petting the chicks to find more surprises.','feather');}
function endDisco(){DISCO.on=false;DISCO.cool=6;if(dsynth){dsynth.stop();dsynth=null;}if(!DSONG.paused){const v0=DSONG.volume;let k=0;const iv=setInterval(()=>{k+=0.1;DSONG.volume=Math.max(0,v0*(1-k));if(k>=1){clearInterval(iv);DSONG.pause();}},80);}}
function updateDisco(dt){DISCO.cool=Math.max(0,DISCO.cool-dt);DISCO.k+=((DISCO.on?1:0)-DISCO.k)*Math.min(1,dt*(DISCO.on?2.5:1.5));
  if(DISCO.on){DISCO.t+=dt;if(DISCO.t>24||stage!=='play'||chapter!=='free')endDisco();}
  const k=DISCO.k;if(k<0.01){if(DGRP.visible){DGRP.visible=dfloor.visible=confetti.visible=false;sky.material.uniforms.top.value.copy(SKYTOP);HEMI.intensity=0.55;}return;}
  // the lights go down, the ball comes down, the beams sweep and the floor flashes on the beat
  scene.fog.color.lerp(DARKC,k*0.92);scene.background.copy(scene.fog.color);sky.material.uniforms.bot.value.lerp(DARKC,k*0.92);sky.material.uniforms.top.value.copy(SKYTOP).lerp(DARKTOP,k*0.9);
  sun.intensity*=1-0.72*k;HEMI.intensity=0.55*(1-0.55*k);
  const by=DISCO.y+5.5+(1-k)*9;DGRP.position.set(DISCO.x,by,DISCO.z);dball.rotation.y+=dt*1.6;
  DBEAMS.forEach((p,i)=>{p.userData.a+=dt*(i%2?0.9:-0.7);p.rotation.set(Math.cos(p.userData.a)*p.userData.tilt,0,Math.sin(p.userData.a)*p.userData.tilt);p.children[0].material.opacity=0.24*k;});
  const beat=Math.floor(DISCO.t*2);if(beat!==DISCO.beat&&DISCO.on){DISCO.beat=beat;for(let i=0;i<NT*NT;i++)dfloor.setColorAt(i,DCOLS[(i*7+beat*3+(i>>3))%DCOLS.length]);dfloor.instanceColor.needsUpdate=true;}
  dfloor.material.opacity=k;dfloor.material.transparent=k<1;
  for(let i=0;i<NCF;i++){const j=i*3;cfp[j+1]-=dt*(1.4+(i%5)*0.3);cfp[j]+=Math.sin(time*2+i)*dt*0.6;if(cfp[j+1]<DISCO.y){cfp[j+1]=DISCO.y+12+rnd()*3;}}cfg.attributes.position.needsUpdate=true;confetti.material.opacity=k;}

// ---------- collisions: boxes, the igloo, characters, the huddle ----------
function resolve(p,r){
  for(const c of colliders){const nx=Math.max(c.x0,Math.min(p.x,c.x1)),nz=Math.max(c.z0,Math.min(p.z,c.z1)),dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);
    if(d<r){if(d>1e-4){p.x=nx+dx/d*r;p.z=nz+dz/d*r;}else{const o=[p.x-c.x0,c.x1-p.x,p.z-c.z0,c.z1-p.z],m=Math.min(...o);if(m===o[0])p.x=c.x0-r;else if(m===o[1])p.x=c.x1+r;else if(m===o[2])p.z=c.z0-r;else p.z=c.z1+r;}}}
  const circ=(cx,cz,R)=>{const ix=p.x-cx,iz=p.z-cz,id=Math.hypot(ix,iz);if(id<R&&id>1e-4){p.x=cx+ix/id*R;p.z=cz+iz/id*R;}};
  circ(HUD.x,HUD.z,10.2+r);
  // houses: walls, doorways and furniture, worked out in each house's own frame
  for(const R of ROOMS){if(Math.abs(p.x-R.x)>R.bound+r||Math.abs(p.z-R.z)>R.bound+r)continue;let [lx,lz]=toLocal(R,p.x,p.z);
    for(const c of R.walls){const nx=Math.max(c.x0,Math.min(lx,c.x1)),nz=Math.max(c.z0,Math.min(lz,c.z1)),dx=lx-nx,dz=lz-nz,d=Math.hypot(dx,dz);
      if(d<r){if(d>1e-4){lx=nx+dx/d*r;lz=nz+dz/d*r;}else{const o=[lx-c.x0,c.x1-lx,lz-c.z0,c.z1-lz],m=Math.min(...o);if(m===o[0])lx=c.x0-r;else if(m===o[1])lx=c.x1+r;else if(m===o[2])lz=c.z0-r;else lz=c.z1+r;}}}
    if(R.circles)for(const [cx,cz,cr] of R.circles){const ix=lx-cx,iz=lz-cz,id=Math.hypot(ix,iz);if(id<cr+r&&id>1e-4){lx=cx+ix/id*(cr+r);lz=cz+iz/id*(cr+r);}}
    if(R.shape==='circle'){const d=Math.hypot(lx,lz);if(d>R.ri-r&&d<R.ring+r&&d>1e-4&&!(Math.abs(lx)<R.dw&&lz>0)){const t=d<(R.ri+R.ring)/2?R.ri-r:R.ring+r;lx*=t/d;lz*=t/d;}}
    [p.x,p.z]=toWorld(R,lx,lz);}
  if(elder.visible)circ(elder.position.x,elder.position.z,r+1.05);
  p.x=Math.max(GX0+2,Math.min(GX0+NX-2,p.x));p.z=Math.max(GZ0+2,Math.min(GZ0+NZ-2,p.z));
}

// ---------- the colony penguins bump into things too: boxes (looked up in a grid, there are lots of them) and houses ----------
let COLG=null,COLGN=-1;const COLC=6;
function colGrid(){if(COLG&&COLGN===colliders.length)return COLG;COLG=new Map();COLGN=colliders.length;
  for(const c of colliders){if(c.gate)continue;for(let gx=Math.floor((c.x0-1)/COLC);gx<=Math.floor((c.x1+1)/COLC);gx++)for(let gz=Math.floor((c.z0-1)/COLC);gz<=Math.floor((c.z1+1)/COLC);gz++){const k=gx*10007+gz;let l=COLG.get(k);if(!l)COLG.set(k,l=[]);l.push(c);}}return COLG;}
function bumpP(p,r){const l=colGrid().get(Math.floor(p.x/COLC)*10007+Math.floor(p.z/COLC));
  if(l)for(const c of l){const nx=Math.max(c.x0,Math.min(p.x,c.x1)),nz=Math.max(c.z0,Math.min(p.z,c.z1)),dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);
    if(d<r){if(d>1e-4){p.x=nx+dx/d*r;p.z=nz+dz/d*r;}else{const o=[p.x-c.x0,c.x1-p.x,p.z-c.z0,c.z1-p.z],m=Math.min(...o);if(m===o[0])p.x=c.x0-r;else if(m===o[1])p.x=c.x1+r;else if(m===o[2])p.z=c.z0-r;else p.z=c.z1+r;}}}
  for(const R of ROOMS){if(R.kind==='station'||Math.abs(p.x-R.x)>R.bound+r||Math.abs(p.z-R.z)>R.bound+r)continue;let [lx,lz]=toLocal(R,p.x,p.z);
    if(R.shape==='circle'){const d=Math.hypot(lx,lz);if(d<R.ring+r&&d>1e-4){lx*=(R.ring+r)/d;lz*=(R.ring+r)/d;}}   // round igloos: keep outside
    else for(const c of R.walls){const nx=Math.max(c.x0,Math.min(lx,c.x1)),nz=Math.max(c.z0,Math.min(lz,c.z1)),dx=lx-nx,dz=lz-nz,d=Math.hypot(dx,dz);
      if(d<r){if(d>1e-4){lx=nx+dx/d*r;lz=nz+dz/d*r;}else{const o=[lx-c.x0,c.x1-lx,lz-c.z0,c.z1-lz],m=Math.min(...o);if(m===o[0])lx=c.x0-r;else if(m===o[1])lx=c.x1+r;else if(m===o[2])lz=c.z0-r;else lz=c.z1+r;}}}
    [p.x,p.z]=toWorld(R,lx,lz);}}
// and you bump into them: you can't walk straight through a penguin
function bumpPenguins(p,r){for(const a of PG){if(a.hide||a.role==='huddle')continue;const dx=p.x-a.x,dz=p.z-a.z;if(Math.abs(dx)>1.2||Math.abs(dz)>1.2)continue;const d=Math.hypot(dx,dz),R2=r+0.45;
  if(d<R2&&d>1e-4){p.x=a.x+dx/d*R2;p.z=a.z+dz/d*R2;}}}

// ---------- physics: ice chunks you can kick, and snow puffs ----------
const CHUNKS=[];
[[56,3],[53,-4],[47,1],[42,5],[35,-2],[29,3],[24,-3],[17,2],[12,-1],[4,2],[-60,4],[-68,-6],[-75,8],[-84,14],[-100,-10]].forEach(([x,o],i)=>{const z=x>0?zc(x)+o:o;const s=0.4+(i%3)*0.12;
  const m=box(scene,s,s,s,i%2?0xcfe9f7:0xe6f3fb,x,groundY(x,z)+s/2,z);CHUNKS.push({m,s,vx:0,vz:0});});
const PUFF=[];let pfi=0;
const puffMat=()=>new THREE.SpriteMaterial({map:snow.material.map,transparent:true,depthWrite:false,opacity:0});
for(let i=0;i<64;i++){const sp=new THREE.Sprite(puffMat());sp.visible=false;scene.add(sp);PUFF.push({sp,life:0,vx:0,vy:0,vz:0,sz:0.4});}
function puff(x,y,z,n=4,spread=1){for(let k=0;k<n;k++){const f=PUFF[pfi++%PUFF.length];f.sp.visible=true;f.sp.position.set(x+(rnd()-.5)*0.3,y,z+(rnd()-.5)*0.3);f.life=1;f.vx=(rnd()-.5)*spread*1.6;f.vz=(rnd()-.5)*spread*1.6;f.vy=0.4+rnd()*spread;f.sz=0.35+rnd()*0.35*spread;}}
function updatePhysics(dt,p,pvx,pvz){
  const ps=Math.hypot(pvx,pvz);
  for(const c of CHUNKS){const m=c.m.position;if(Math.abs(m.x-p.x)>30||Math.abs(m.z-p.z)>30)continue;
    const dx=m.x-p.x,dz=m.z-p.z,d=Math.hypot(dx,dz),R=0.45+c.s*0.6;
    if(d<R&&d>1e-4){const push=Math.max(ps*1.25,1.5);c.vx=dx/d*push+pvx*0.3;c.vz=dz/d*push+pvz*0.3;m.x=p.x+dx/d*R;m.z=p.z+dz/d*R;if(ps>2)puff(m.x,m.y,m.z,2,0.6);}
    for(const o of CHUNKS){if(o===c)continue;const ox=m.x-o.m.position.x,oz=m.z-o.m.position.z,od=Math.hypot(ox,oz),OR=(c.s+o.s)*0.55;if(od<OR&&od>1e-4){const k=(OR-od)/2;m.x+=ox/od*k;m.z+=oz/od*k;const rv=(c.vx-o.vx)*ox/od+(c.vz-o.vz)*oz/od;if(rv<0){c.vx-=rv*ox/od*0.9;c.vz-=rv*oz/od*0.9;o.vx+=rv*ox/od*0.9;o.vz+=rv*oz/od*0.9;}}}
    const bx=m.x,bz=m.z,by=groundY(bx,bz);m.x+=c.vx*dt;m.z+=c.vz*dt;
    if(Math.abs(groundY(m.x,m.z)-by)>0.6){m.x=bx;m.z=bz;c.vx*=-0.5;c.vz*=-0.5;}
    const px=m.x,pz=m.z;resolve(m,c.s*0.55);
    if(Math.abs(m.x-px)>1e-4)c.vx*=-0.55;if(Math.abs(m.z-pz)>1e-4)c.vz*=-0.55;
    m.y+=(groundY(m.x,m.z)+c.s/2-m.y)*Math.min(1,dt*12);
    const f=Math.exp(-2.2*dt);c.vx*=f;c.vz*=f;const sp=Math.hypot(c.vx,c.vz);
    c.m.rotation.y+=sp*dt*1.4;c.m.rotation.x+=c.vz*dt*1.8;c.m.rotation.z-=c.vx*dt*1.8;
    if(sp<0.05){c.m.rotation.x*=0.9;c.m.rotation.z*=0.9;}
    if(sp>2.5&&rnd()<0.2)puff(m.x,m.y-c.s/2+0.1,m.z,1,0.4);}
  for(const f of PUFF)if(f.life>0){f.life-=dt*1.3;f.sp.position.x+=f.vx*dt;f.sp.position.y+=f.vy*dt;f.sp.position.z+=f.vz*dt;f.vy-=dt*0.6;const z=f.sz*(1.6-f.life*0.6);f.sp.scale.set(z,z,1);f.sp.material.opacity=Math.max(0,f.life)*0.85;if(f.life<=0)f.sp.visible=false;}
}

// ======================================================================
// ITEMS, INVENTORY AND TASKS
// ======================================================================
// pixel icons, 16x16, drawn once
const ICONS={},ITEMS={
  bottle:{name:'Plastic bottle',kind:'Trash',tip:'Plastic never really goes away. It breaks into microplastics.'},
  can:{name:'Tin can',kind:'Trash',tip:'Metal cans can be recycled again and again.'},
  bag:{name:'Plastic bag',kind:'Trash',tip:'Animals can mistake bags for food.'},
  rope:{name:'Old rope',kind:'Trash',tip:'Loose rope tangles flippers and wings.'},
  net:{name:'Ghost net',kind:'Trash',tip:'Lost fishing nets keep catching animals for years.'},
  plank:{name:'Ship plank',kind:'Material',tip:'Wood from the wreck. Bram can build with this.'},
  fish:{name:'Fish',kind:'Food',tip:'A fresh catch from the mothers at the ice edge.'},
  medal:{name:"Builder's badge",kind:'Reward',tip:"Bram's thanks for fixing the windbreak."},
  feather:{name:"Pip's fluff",kind:'Reward',tip:'A soft tuft of chick down. Pip wanted you to have it.'},
  shell:{name:'Glacier shell',kind:'Reward',tip:"Fin's lucky shell, polished by the sea."},
  rod:{name:'Fishing rod',kind:'Tool',tip:"The Elder's old rod. Walk up to trash in the water and reel it out."}};
function drawIcon(id){const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');const r=(c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  if(id==='bottle'){r('#1f3b57',6,1,4,2);r('#2d79c7',6,1,4,1);r('#b9e3ff',5,3,6,11);r('#e8f7ff',6,4,1,8);r('#7cc1ef',9,5,1,8);r('#3a86ff',5,7,6,3);r('#ffffff',6,8,2,1);r('#28506f',5,14,6,1);}
  else if(id==='can'){r('#8d97a5',4,2,8,12);r('#d8dee6',5,2,6,1);r('#c8342b',4,5,8,6);r('#ffffff',5,7,4,1);r('#5d6673',4,13,8,1);r('#eef2f6',5,3,1,10);}
  else if(id==='bag'){r('#e9eef4',3,4,10,10);r('#ffffff',4,5,3,7);r('#c4ccd6',10,5,2,8);r('#e9eef4',4,1,2,4);r('#e9eef4',10,1,2,4);r('#9aa6b4',3,13,10,1);}
  else if(id==='rope'){for(let i=0;i<4;i++){r('#b98b52',3+i,4+i*2,10-i*2,1);r('#8a6534',3+i,5+i*2,10-i*2,1);}r('#d9a86a',3,4,2,1);}
  else if(id==='net'){for(let i=2;i<15;i+=3){r('#2f8f53',i,2,1,12);r('#2f8f53',2,i,12,1);}r('#5fc27f',5,5,1,1);r('#5fc27f',11,8,1,1);r('#e4572e',2,2,2,2);}
  else if(id==='plank'){r('#6d4429',2,6,12,5);r('#8a5a36',2,6,12,1);r('#a8744a',3,7,10,1);r('#5a3222',2,10,12,1);r('#3e2715',5,8,1,1);r('#3e2715',11,8,1,1);}
  else if(id==='fish'){r('#9fb7c9',3,6,8,4);r('#c9dceb',4,6,6,1);r('#6f8ba3',3,9,8,1);r('#9fb7c9',11,5,1,6);r('#9fb7c9',12,4,2,8);r('#15161c',4,7,1,1);r('#e4572e',2,8,1,1);}
  else if(id==='medal'){r('#3a86ff',6,1,2,5);r('#e4572e',8,1,2,5);r('#a37a17',4,5,8,8);r('#f2c14e',5,6,6,6);r('#ffe08a',6,7,2,2);r('#a37a17',7,9,2,2);}
  else if(id==='feather'){r('#c9d2de',6,3,4,9);r('#e9eef4',7,4,2,6);r('#aab5c5',5,6,1,4);r('#aab5c5',10,6,1,4);r('#8a8f99',8,12,1,3);}
  else if(id==='rod'){for(let i=0;i<11;i++)r(i<4?'#3e2715':'#8a5a36',3+i,13-i,1,1);r('#c9d2de',5,10,3,3);r('#5d6673',6,11,1,1);r('#ffffff',14,2,1,11);r('#d7322b',13,12,3,2);}
  else if(id==='shell'){r('#f28cb1',4,5,8,7);r('#ffc4d8',5,6,6,1);r('#c25a85',5,8,6,1);r('#c25a85',5,10,6,1);r('#f28cb1',6,12,4,2);r('#ffe0ea',7,4,2,1);}
  return cv.toDataURL();}
for(const k in ITEMS)ICONS[k]=drawIcon(k);
const INV=new Array(45).fill(null);let selSlot=0,BAGCAP=36;   // 45 slots with the Big pockets perk
function invCount(id){return INV.reduce((n,s)=>n+(s&&s.id===id?s.n:0),0);}
function invAdd(id,n=1){for(let i=0;i<BAGCAP&&n>0;i++){const s=INV[i];if(s&&s.id===id&&s.n<64){const a=Math.min(n,64-s.n);s.n+=a;n-=a;}}
  while(n>0){let i=-1;for(let j=0;j<BAGCAP;j++)if(!INV[j]){i=j;break;}if(i<0){actionbar('Your bag is full!');break;}const a=Math.min(n,64);INV[i]={id,n:a};n-=a;}drawHotbar();}
function invTake(id,n=1){for(let i=INV.length-1;i>=0&&n>0;i--){const s=INV[i];if(s&&s.id===id){const a=Math.min(n,s.n);s.n-=a;n-=a;if(!s.n)INV[i]=null;}}drawHotbar();}
const slotHTML=(s,num)=>(num?`<i class="num">${num}</i>`:'')+(s?`<img src="${ICONS[s.id]}" alt=""><b>${s.n>1?s.n:''}</b>`:'');
function drawHotbar(){const hb=$('hotbar');hb.innerHTML='';for(let i=0;i<9;i++){const d=document.createElement('button');d.type='button';d.className='slot'+(i===selSlot?' sel':'');d.innerHTML=slotHTML(INV[i],i+1);
    const s=INV[i];d.setAttribute('aria-label',s?`${ITEMS[s.id].name}, ${s.n}`:'Empty slot');d.onclick=e=>{e.stopPropagation();selSlot=i;drawHotbar();if(s)actionbar(ITEMS[s.id].name);};hb.appendChild(d);}
  if($('inv').classList.contains('open'))drawInv();}
// The bag: drag an item onto another slot, or tap it to pick it up and tap where it should go.
// Dropping onto the same kind of item stacks them; onto a different item swaps the two.
const BAGUI={held:-1,drag:null};
function drawInv(){const g=$('invGrid'),h=$('invHot');g.innerHTML='';h.innerHTML='';
  for(let i=0;i<BAGCAP;i++){const s=INV[i],d=document.createElement('button');d.type='button';d.dataset.i=i;d.className='slot'+(i===selSlot?' sel':'')+(i===BAGUI.held?' held':'');d.innerHTML=slotHTML(s,i<9?i+1:0);
    d.setAttribute('aria-label',(s?`${ITEMS[s.id].name}, ${s.n}`:'Empty slot')+(i===BAGUI.held?', picked up':''));d.addEventListener('pointerdown',bagDown);
    d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();bagTap(i);}};d.onpointerenter=e=>{if(BAGUI.held<0&&!BAGUI.drag&&e.pointerType==='mouse')showItem(s,i);};(i<9?h:g).appendChild(d);}
  if(typeof drawPeb==='function')drawPeb();}
function bagDown(e){if(e.button>0)return;e.preventDefault();const i=+e.currentTarget.dataset.i;BAGUI.drag={i,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false,ghost:null};
  addEventListener('pointermove',bagMove);addEventListener('pointerup',bagUp);addEventListener('pointercancel',bagUp);}
function bagMove(e){const d=BAGUI.drag;if(!d||e.pointerId!==d.id)return;
  if(!d.moved&&INV[d.i]&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){d.moved=true;const gh=document.createElement('img');gh.src=ICONS[INV[d.i].id];gh.className='dragGhost';gh.alt='';document.body.appendChild(gh);d.ghost=gh;
    const src=document.querySelector(`#inv .slot[data-i="${d.i}"]`);if(src)src.classList.add('dragging');}
  if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('#inv .slot[data-i]');
    document.querySelectorAll('#inv .slot.over').forEach(x=>x!==t&&x.classList.remove('over'));if(t)t.classList.add('over');}}
function bagUp(e){const d=BAGUI.drag;if(!d||e.pointerId!==d.id)return;removeEventListener('pointermove',bagMove);removeEventListener('pointerup',bagUp);removeEventListener('pointercancel',bagUp);BAGUI.drag=null;
  if(d.ghost)d.ghost.remove();if(!d.moved){if(e.type!=='pointercancel')bagTap(d.i);return;}
  const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('#inv .slot[data-i]'),j=t?+t.dataset.i:-1;
  if(j>=0&&j!==d.i)moveSlot(d.i,j);BAGUI.held=-1;drawInv();const k=j>=0?j:d.i;showItem(INV[k],k);}
function bagTap(i){if(BAGUI.held>=0&&BAGUI.held!==i){const a=BAGUI.held;BAGUI.held=-1;moveSlot(a,i);drawInv();showItem(INV[i],i);return;}
  BAGUI.held=BAGUI.held===i||!INV[i]?-1:i;if(i<9)selSlot=i;drawInv();drawHotbar();showItem(INV[i],i);}
function moveSlot(a,b){if(a===b||a>=BAGCAP||b>=BAGCAP)return;const A=INV[a],B=INV[b];if(!A)return;
  if(B&&B.id===A.id&&B.n<64){const m=Math.min(A.n,64-B.n);B.n+=m;A.n-=m;if(!A.n)INV[a]=null;}else{INV[a]=B;INV[b]=A;}
  if(selSlot===a&&b<9)selSlot=b;popSnd();drawHotbar();}
function showItem(s,i){if(typeof bagInfo==='function')bagInfo(s,i);}
function toggleInv(on){const el=$('inv');on=on==null?!el.classList.contains('open'):on;el.classList.toggle('open',on);BAGUI.held=-1;if(on){$('tasks').classList.remove('open');if($('market'))$('market').classList.remove('open');drawInv();showItem(null);}}
let abT=null;function actionbar(t){const a=$('actionbar');a.textContent=t;a.style.opacity=1;clearTimeout(abT);abT=setTimeout(()=>a.style.opacity=0,1800);}
let QUIET=false;   // no pop-ups while a saved game is being put back
function toast(title,body,icon){if(QUIET)return;const t=document.createElement('div');t.className='toast';t.innerHTML=`<img src="${ICONS[icon]||ICONS.medal}" alt=""><div><b>${title}</b><span>${body}</span></div>`;
  $('toasts').appendChild(t);setTimeout(()=>t.classList.add('out'),5200);setTimeout(()=>t.remove(),5800);}

const TASKS=[
  {id:'pond',title:'Clean the frozen pond',icon:'bottle',need:6,got:0,state:'locked',where:'The frozen pond, past the market (check the map)',
    desc:'Trash is stuck in the hole in the pond ice. Walk up to it and reel each piece out with your fishing rod, then drop it all in the recycling bins by the east road into town.',
    fact:'Scientists have found microplastics even in fresh Antarctic snow.'},
  {id:'shore',title:'Clear the shore',icon:'net',need:8,got:0,state:'locked',where:'The ice edge of the bay, far west',
    desc:'Trash is bobbing in the bay where the mothers fish. Stand at the ice edge and reel each piece out with your fishing rod, then bring it to the recycling bin.',
    fact:'Plastic drifts on ocean currents for thousands of kilometres, even to Antarctica.'},
  {id:'fin',title:"Fin's fishing spot",icon:'net',need:1,got:0,state:'locked',where:'Fin, at the ice edge',
    desc:'A ghost net is floating at the ice edge right next to Fin. It is heavy: reel hard! Then bring it to her.',
    fact:'Lost "ghost" nets keep trapping fish, seals and birds for years after they are abandoned.'},
  {id:'bram',title:"Bram's windbreak",icon:'plank',need:3,got:0,state:'locked',where:'Bram, by the windbreak (south)',
    desc:'Bram is building a windbreak for the huddle out of wreck wood. Bring him 3 planks from the old wreck near the bay.',
    fact:"Shackleton's ship Endurance, found in 2022 deep under the Weddell Sea, was still well preserved: the cold water has no wood-eating shipworms."},
  {id:'nora',title:'A fish for Pip',icon:'fish',need:1,got:0,state:'locked',where:'Nora, at the crèche',
    desc:'Pip, the smallest chick in the crèche, is hungry. Get a fish (Fin, or the fish store at the ice edge) and give it to Nora.',
    fact:'Emperor penguin fathers keep the egg warm on their feet for about two months, without eating, while the mothers feed at sea.'}];
const T=id=>TASKS.find(t=>t.id===id);
function taskStart(id){const t=T(id);if(t.state!=='locked')return;t.state='active';toast('New task',t.title,t.icon);drawTasks();refreshObj();}
function taskDone(id){const t=T(id);if(t.state==='done')return;t.state='done';t.got=t.need;toast('Task complete!',t.title,t.icon);setTimeout(()=>toast('Did you know?',t.fact,'feather'),900);chirp(6);drawTasks();refreshObj();
  if(TASKS.every(x=>x.state==='done'))setTimeout(()=>{eMark.material=emote('!','#ffcf3a',true).material;eMark.visible=true;setObj('Go back and talk to the Elder');},2500);}
function drawTasks(){const L=$('taskList');L.innerHTML='';questCards(L);
  const vis=TASKS.filter(t=>t.state!=='locked');if(!vis.length){if(!L.children.length)L.innerHTML='<p class="none">No tasks yet. Someone in the colony might need your help.</p>';return;}
  vis.sort((a,b)=>(a.state==='done')-(b.state==='done')).forEach(t=>{const d=document.createElement('div');d.className='task'+(t.state==='done'?' done':'');
    const prog=t.state==='done'?t.need:t.got;d.innerHTML=`<img src="${ICONS[t.icon]}" alt=""><div><b>${t.title}${t.state==='done'?' ✔':''}</b><span>${t.desc}</span><span class="w">${t.where}</span>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t.need}" aria-valuenow="${prog}"><i style="width:${prog/t.need*100}%"></i></div><span class="n">${prog} / ${t.need}${t.stage?` · ${t.stage}`:''}</span></div>`;L.appendChild(d);});}
function toggleTasks(on){const el=$('tasks');on=on==null?!el.classList.contains('open'):on;el.classList.toggle('open',on);if(on){$('inv').classList.remove('open');drawTasks();}}
function refreshObj(){if(chapter!=='free')return;const qo=questObj();if(qo){setObj(qo);return;}const a=TASKS.filter(t=>t.state==='active');setObj(a.length?`${a[0].title} (${a[0].state==='active'?a[0].got:''}/${a[0].need})${a.length>1?` +${a.length-1} more`:''}`:'Explore the valley. Look for penguins with a yellow !');}

// trash and materials lying around the valley
const PICK=[];
const PSHAPE={bottle:[[0.22,0.5,0.22,0xb9e3ff],[0.12,0.1,0.12,0x2d79c7,0,0.3]],can:[[0.24,0.36,0.24,0xc8342b]],bag:[[0.5,0.14,0.42,0xe9eef4]],rope:[[0.55,0.12,0.55,0xb98b52]],
  net:[[1.1,0.1,0.9,0x2f8f53],[0.2,0.2,0.2,0xe4572e,0.3,0.1]],plank:[[0.28,0.14,1.6,0x8a5a36]],fish:[[0.6,0.16,0.14,0x9fb7c9]]};
function addPick(id,x,z,task,float){const y=float?-30.75:groundY(x,z);const g=grp(scene,x,y+0.18,z);
  for(const [w,h,d,c,ox=0,oy=0] of PSHAPE[id])box(g,w,h,d,c,ox,oy,0,true);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glyph('\u2726','#fff3a0',false),depthTest:true,transparent:true,opacity:0.9}));glow.scale.set(0.5,0.5,1);glow.position.y=0.75;g.add(glow);
  const o={id,g,task,float,y0:y+0.18,glow,t:rnd()*6,taken:false,home:new THREE.Vector3(x,y+0.18,z)};PICK.push(o);return o;}
// a spot in open water just off the ice edge, so floating trash is never buried in the shelf
function waterX(z,off=1.4){const ex=edgeX(z);for(let x=ex+1;x>ex-12;x-=0.25)if(gH(x,z)<-30.7&&gH(x-0.6,z)<-30.7&&gH(x-off,z)<-30.7)return x-off;return null;}
// the pond: the middle has melted. Five pieces bob near the ice; the last one drifts far out in the middle (you have to swim)
['bottle','can','bag','bottle','can'].forEach((id,k)=>{const a=k/5*Math.PI*2+0.3,r=POND.hole-1.5;addPick(id,POND.x+Math.cos(a)*r,POND.z+Math.sin(a)*r,'pond',true);});
const farPiece=addPick('bag',POND.x+0.6,POND.z-0.4,'pond',true);farPiece.far=true;farPiece.g.visible=false;
// the shore: junk bobbing in the bay just off the ice edge
// only where there really is open water next to the ice (further north the bay is frozen solid)
{const ids=['bottle','rope','bag','bottle','can','rope','bag','bottle'];let k=0;for(let z=26;z<=64&&k<ids.length;z+=2.5){if(Math.abs(z-54)<3)continue;const x=waterX(z);if(x==null)continue;addPick(ids[k++],x,z,'shore',true);z+=2.5;}}
const ghostNet=addPick('net',FISHG.wet(FISHG.net[0],FISHG.net[1],1.2),FISHG.net[1],'fin',true);   // in the water right next to Fin
[[-144,66],[-155,66.5],[-149,78.5]].forEach(([x,z])=>addPick('plank',x,z,'bram'));
const FISHSTORE={x:-164.5,z:26.4};
const RECYCLE={x:-58.22,z:-3.48,ry:5.146};   // a proper recycling station: three sorting bins under a sign, beside the east road into town
{const cvT=(bg)=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,128,128);
    // the recycling symbol: three arrows chasing each other round a triangle
    x.translate(64,70);x.strokeStyle=x.fillStyle='#ffffff';x.lineWidth=12;x.lineCap='round';const V=k=>[Math.sin(k*2.0944)*44,-Math.cos(k*2.0944)*44];
    for(let k=0;k<3;k++){const [ax,ay]=V(k),[bx,by]=V(k+1),L=(u)=>[ax+(bx-ax)*u,ay+(by-ay)*u],[sx,sy]=L(0.2),[ex,ey]=L(0.66),[hx,hy]=L(0.9),nx=-(by-ay)/88*15,ny=(bx-ax)/88*15;
      x.beginPath();x.moveTo(sx,sy);x.lineTo(ex,ey);x.stroke();x.beginPath();x.moveTo(hx,hy);x.lineTo(ex+nx,ey+ny);x.lineTo(ex-nx,ey-ny);x.closePath();x.fill();}
    const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;};
  const g=grp(scene,RECYCLE.x,groundY(RECYCLE.x,RECYCLE.z),RECYCLE.z);g.rotation.y=RECYCLE.ry;
  [[0x2e8b57,'#2e8b57',-1.45],[0x2f6fd6,'#2f6fd6',0],[0xe0a81c,'#e0a81c',1.45]].forEach(([c,cs,ox])=>{box(g,1.25,1.2,0.95,c,ox,0.62,0);const lid=box(g,1.36,0.14,1.06,0x24303f,ox,1.3,-0.06);lid.rotation.x=-0.12;
    box(g,0.5,0.06,0.08,0x1b222c,ox,1.22,0.5);for(const s of[-1,1])box(g,0.16,0.22,0.22,0x1b222c,ox+s*0.45,0.1,-0.3);
    const sym=new THREE.Mesh(new THREE.PlaneGeometry(0.74,0.74),new THREE.MeshLambertMaterial({map:cvT(cs)}));sym.position.set(ox,0.68,0.48);g.add(sym);});
  for(const s of[-1,1])box(g,0.14,2.5,0.14,0x6d4429,s*2.3,1.25,-0.35);
  const sg=new THREE.Mesh(new THREE.BoxGeometry(4.8,0.6,0.1),[0,0,0,0,signMat('RECYCLING','#2e8b57'),0].map(m=>m||new THREE.MeshLambertMaterial({color:0x6d4429})));sg.position.set(0,2.35,-0.35);g.add(sg);
  {const c=Math.abs(Math.cos(RECYCLE.ry)),s=Math.abs(Math.sin(RECYCLE.ry)),hx=2.4*c+0.6*s,hz=2.4*s+0.6*c;colliders.push({x0:RECYCLE.x-hx,x1:RECYCLE.x+hx,z0:RECYCLE.z-hz,z1:RECYCLE.z+hz});}}   // the box round the turned station
function updatePicks(dt){const p=player.position;const was=nearFish;nearFish=null;let fishBest=1e9;
  for(const o of PICK){if(o.taken)continue;o.t+=dt;if(o===FISH.o)continue;
    if(o.far){const ready=T('pond').got>=5;if(ready&&!o.g.visible){o.g.visible=true;toast('One last piece!','It drifted far out into the melted middle of the pond. Swim out to it, but get out fast: the water is freezing!','bag');}if(!ready)continue;}o.g.rotation.y+=dt*(o.float?0.4:1.2);o.g.position.y=o.y0+Math.sin(o.t*2)*0.06+(o.float?Math.sin(o.t*1.3)*0.05:0);
    const t=T(o.task),live=chapter==='free'&&t.state==='active';o.glow.visible=live&&Math.sin(o.t*5)>-0.4;
    if(live&&o.float){const d=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(d<FISHR&&d<fishBest&&!FISH.o){fishBest=d;nearFish=o;}continue;}
    if(live&&Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<1.7){o.taken=true;o.g.visible=false;invAdd(o.id);puff(o.g.position.x,o.g.position.y,o.g.position.z,3,0.5);popSnd();
      actionbar('+1 '+ITEMS[o.id].name);if(o.task==='pond'||o.task==='shore'){t.got=Math.min(t.need,t.got+1);t.stage=t.got>=t.need?'take it to the recycling bin':'collect';}
      if(o.task==='bram'){t.got=invCount('plank');t.stage=t.got>=3?'bring them to Bram':'collect';youSay(t.got===1?'act_plank1':t.got===3?'act_plank3':null);}if(o.task==='fin'){t.stage='bring it to Fin';}
      drawTasks();refreshObj();}}
  if(nearFish&&nearFish!==was&&!FISH.o&&!cut)actionbar(`${ITEMS[nearFish.id].name} in the water! Press E or tap Fish to reel it in`);
  // the recycling bin takes all your trash
  if(chapter==='free'&&Math.hypot(p.x-RECYCLE.x,p.z-RECYCLE.z)<3.2){let n=0;const kinds=['bottle','can','bag','net'].concat(T('pond').state==='active'||T('shore').state==='active'?['rope']:[]);   // rope only counts as trash during the clean-up tasks
    for(const k of kinds)n+=invCount(k),invTake(k,invCount(k));
    if(n){addPeb(n*RECYCLE_PAY,`recycled ${n} piece${n>1?'s':''} of trash`);chirp(4);youSay('act_recycle');for(const id of['pond','shore']){const t=T(id);if(t.state==='active'&&t.got>=t.need)taskDone(id);}}}}
let lastPop=0;function popSnd(){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(980,t+0.06);g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);o.connect(g).connect(acOut());o.start(t);o.stop(t+0.13);}catch(e){}}

// ======================================================================
// FISHING ROD: walk up to trash in the water, then mash to reel it out
// ======================================================================
const FISHR=4.6;let nearFish=null;
const FISH={o:null,p:0,t:0,tug:0,tugT:2,won:0,from:new THREE.Vector3(),lastTap:0};
const ROD=new THREE.Group();ROD.visible=false;scene.add(ROD);
{const pole=box(ROD,0.11,0.11,2.4,0x6d4429,0,0,1.2);const tip=box(ROD,0.08,0.08,0.9,0x3e2715,0,0,2.8);box(ROD,0.22,0.22,0.22,0xc9d2de,0.12,-0.08,0.35);box(ROD,0.1,0.1,0.5,0x15161c,0,0,0.1);}
// the fishing line: a thin white beam, thick enough to see on a tablet
const LINE=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xffffff}));LINE.visible=false;scene.add(LINE);
const BOB=new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),new THREE.MeshLambertMaterial({color:0xd7322b}));BOB.visible=false;scene.add(BOB);
function reelSnd(k){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(260+k*500,t);g.gain.setValueAtTime(0.035,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.05);o.connect(g).connect(acOut());o.start(t);o.stop(t+0.06);}catch(e){}}
function startFish(o){if(!o||FISH.o||!invCount('rod'))return;Object.assign(FISH,{o,p:0.04,t:0,tug:0,tugT:1.4+rnd(),won:0});FISH.from.copy(o.g.position);
  inputLock=true;toggleInv(false);toggleTasks(false);const P0=player.position;player.rotation.y=Math.atan2(o.g.position.x-P0.x,o.g.position.z-P0.z);
  $('reelName').textContent=ITEMS[o.id].name;$('reelIcon').src=ICONS[o.id];$('reelMsg').textContent='Tap REEL as fast as you can!';$('reel').classList.add('open');$('reelTap').focus();splash(o.g.position,4);}
function endFish(won){const o=FISH.o;if(!o)return;$('reel').classList.remove('open');ROD.visible=LINE.visible=BOB.visible=false;inputLock=false;FISH.o=null;$('c').focus();
  if(!won){o.g.position.copy(o.home);actionbar('It slipped back into the water');youSay('act_slipped');return;}
  o.taken=true;o.g.visible=false;invAdd(o.id);popSnd();chirp(3);puff(player.position.x,player.position.y+1.2,player.position.z,6,0.8);actionbar('+1 '+ITEMS[o.id].name);
  const t=T(o.task);if(o.task==='pond'||o.task==='shore'){t.got=Math.min(t.need,t.got+1);t.stage=t.got>=t.need?'take it to the recycling bin':'fish it out';}
  if(o.task==='fin')t.stage='bring it to Fin';drawTasks();refreshObj();
  youSay(o.task==='fin'?'act_net':T('pond').got+T('shore').got===1?'act_first_trash':null);}
function tapReel(){if(!FISH.o||FISH.won)return;const heavy=FISH.o.id==='net';FISH.p=Math.min(1,FISH.p+(heavy?0.05:0.085)*(FISH.tug>0?0.55:1)*ecoReel());FISH.lastTap=0;reelSnd(FISH.p);
  if(FISH.p>=1)winFish();
  const b=$('reelTap');b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');}
function winFish(){const o=FISH.o;if(!o||FISH.won)return;FISH.won=0.0001;FISH.p=1;FISH.tug=0;FISH.from.copy(o.g.position);$('reelMsg').textContent='Got it!';splash(o.g.position,8);reelSnd(1.4);}
function splash(pos,n){puff(pos.x,-30.5,pos.z,n,0.7);}
function tickFish(dt){const o=FISH.o;if(!o)return;FISH.t+=dt;FISH.lastTap+=dt;
  if(FISH.won){FISH.won+=dt;const k=Math.min(1,FISH.won/0.55),P0=player.position;
    o.g.position.set(FISH.from.x+(P0.x-FISH.from.x)*k,FISH.from.y+(P0.y+1.4-FISH.from.y)*k+Math.sin(k*Math.PI)*2.2,FISH.from.z+(P0.z-FISH.from.z)*k);o.g.rotation.y+=dt*14;
    if(k>=1)endFish(true);}
  else{
    // the junk fights back now and then: a tug pulls it away unless you keep tapping
    FISH.tugT-=dt;if(FISH.tugT<0&&FISH.tug<=0){FISH.tug=0.7;FISH.tugT=1.6+rnd()*1.8;$('reelMsg').textContent="It's stuck! Keep tapping!";shake=Math.max(shake,0.06);splash(o.g.position,3);}
    if(FISH.tug>0){FISH.tug-=dt;FISH.p=Math.max(0,FISH.p-dt*0.32);if(FISH.tug<=0)$('reelMsg').textContent='Tap REEL as fast as you can!';}
    FISH.p=Math.max(0,FISH.p-dt*(FISH.lastTap>0.5?0.22:0.1));
    const P0=player.position,k=FISH.p;o.g.position.set(FISH.from.x+(P0.x-FISH.from.x)*k*0.85,-30.65+Math.sin(FISH.t*(FISH.tug>0?30:6))*0.06+k*0.3,FISH.from.z+(P0.z-FISH.from.z)*k*0.85);
    o.g.rotation.y+=dt*(FISH.tug>0?9:1.5);if(rnd()<dt*4)splash(o.g.position,1);
  }
  $('reelBar').style.width=(FISH.p*100).toFixed(1)+'%';$('reelBar').classList.toggle('tug',FISH.tug>0);
  // the rod in the player's hands, bending toward the catch, with the line running down to it
  const P0=player.position,f=fwdOf(player.rotation.y),hand=new THREE.Vector3(P0.x+f.x*0.55,P0.y+1.05,P0.z+f.z*0.55);ROD.visible=LINE.visible=true;BOB.visible=!FISH.won;
  ROD.position.copy(hand);ROD.rotation.set(-0.75-(FISH.tug>0?Math.sin(FISH.t*40)*0.12:0)+Math.sin(FISH.t*20)*0.03*(FISH.lastTap<0.15?1:0),player.rotation.y,0,'YXZ');
  ROD.updateMatrixWorld(true);const tipW=new THREE.Vector3(0,0,3.2).applyMatrix4(ROD.matrixWorld);
  const end=o.g.position.clone();end.y+=0.15;BOB.position.copy(end).add(new THREE.Vector3(0,0.12,0));
  LINE.position.copy(tipW).lerp(end,0.5);LINE.scale.set(0.035,0.035,tipW.distanceTo(end));LINE.lookAt(end);}
$('reelTap').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tapReel();});
$('reelQuit').addEventListener('click',e=>{e.stopPropagation();endFish(false);});
$('fish').addEventListener('click',e=>{e.stopPropagation();startFish(nearFish);});

// ======================================================================
// MAP: the whole valley, with markers for everything worth finding
// ======================================================================
const MAPB={x0:-252,x1:-14,z0:-116,z1:102,s:2};let mapUnlocked=false,mapBase=null,mapT=null;
function drawMapBase(){const S=MAPB.s,W=(MAPB.x1-MAPB.x0)*S,H=(MAPB.z1-MAPB.z0)*S,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),img=x.createImageData(W,H),d=img.data;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const wx=MAPB.x0+(i+0.5)/S,wz=MAPB.z0+(j+0.5)/S,h=gH(wx,wz),gi=Math.floor(wx-GX0),gj=Math.floor(wz-GZ0),m=gi>=0&&gj>=0&&gi<NX&&gj<NZ?MAT[gj*NX+gi]:0;
    let c;if(h<-30.65)c=[52,112,170];else if(m===1)c=[150,206,238];else if(m===4)c=[206,170,120];else if(m===3)c=[214,234,248];else{const e=Math.max(0,Math.min(1,(h+30)/40));c=[246-e*92,249-e*80,252-e*62];}
    const k=Math.max(0.78,Math.min(1.12,1+(gH(wx-1,wz-1)-h)*0.05)),o=(j*W+i)*4;d[o]=c[0]*k;d[o+1]=c[1]*k;d[o+2]=c[2]*k;d[o+3]=255;}
  x.putImageData(img,0,0);
  // houses, stalls and the igloo as little blocks
  x.fillStyle='#e4572e';for(const st of STALLS){const [u,v]=mapXY(st.x,st.z);x.fillRect(u-3,v-3,6,6);}
  {const [u,v]=mapXY(IG.x,IG.z);x.fillStyle='#bfe3f7';x.beginPath();x.arc(u,v,IGR*S,0,7);x.fill();x.strokeStyle='#1c3f66';x.lineWidth=2;x.stroke();}
  return cv;}
const mapXY=(wx,wz)=>[(wx-MAPB.x0)*MAPB.s,(wz-MAPB.z0)*MAPB.s];
// house markers: every home you can walk into gets a little igloo or house icon on the map and the minimap
const HOMES=ROOMS.filter(R=>R.kind==='igloo'||R.kind==='cabin'||R.kind==='block');
function drawHouseIcon(x,u,v,kind,sc=1){x.save();x.translate(u,v);x.scale(sc,sc);x.lineJoin='round';
  if(kind==='igloo'){x.fillStyle='#000';x.beginPath();x.arc(0,3,9.5,Math.PI,0);x.lineTo(9.5,5);x.lineTo(-9.5,5);x.closePath();x.fill();
    x.fillStyle='#e9f6ff';x.beginPath();x.arc(0,3,7.5,Math.PI,0);x.lineTo(7.5,3.5);x.lineTo(-7.5,3.5);x.closePath();x.fill();
    x.strokeStyle='#8fc3e6';x.lineWidth=1;x.beginPath();x.moveTo(-6.5,0);x.lineTo(6.5,0);x.moveTo(-4.5,-3);x.lineTo(4.5,-3);x.stroke();
    x.fillStyle='#1c3f66';x.beginPath();x.arc(0,3,2.6,Math.PI,0);x.lineTo(2.6,3.5);x.lineTo(-2.6,3.5);x.fill();}
  else{const wall=kind==='cabin'?'#a0703f':'#9fd3f0',roof=kind==='cabin'?'#e9e2cf':'#ffffff';
    x.fillStyle='#000';x.beginPath();x.moveTo(-10,-1);x.lineTo(0,-10);x.lineTo(10,-1);x.lineTo(8,-1);x.lineTo(8,7);x.lineTo(-8,7);x.lineTo(-8,-1);x.closePath();x.fill();
    x.fillStyle=wall;x.fillRect(-6,-1,12,6);x.fillStyle=roof;x.beginPath();x.moveTo(-7.5,-1.5);x.lineTo(0,-8);x.lineTo(7.5,-1.5);x.closePath();x.fill();
    x.fillStyle='#3e2715';x.fillRect(-1.5,1,3,4);}
  x.restore();}
function mapMarks(){const t=id=>T(id),A=id=>t(id).state==='active',L=id=>t(id).state==='locked',N=k=>NPC[k].g.position;
  const recycle=['pond','shore'].some(id=>A(id)&&t(id).got>=t(id).need);
  return [
    {n:"Great Emperor's igloo",p:[IG.x,IG.z],c:'#f2c14e',g:'\u2605'},
    {n:'Elder',p:[elder.position.x,elder.position.z],c:'#9aa6b4',g:'E',hi:TASKS.every(x=>x.state==='done')&&!storyDone},
    {n:'Market',p:[PLAZA.x,PLAZA.z],c:'#e4572e',g:'$'},
    {n:'Penguin choir',p:[CHOIR.x,CHOIR.z],c:'#6a5acd',g:'\u266a'},
    {n:'Frozen pond',p:[POND.x,POND.z],c:'#3a86ff',g:'~',hi:A('pond')&&t('pond').got<t('pond').need},
    {n:'Ice edge (bay)',p:[edgeX(58)+2,58],c:'#2f6ea8',g:'~',hi:(A('shore')&&t('shore').got<t('shore').need)||(A('fin')&&!invCount('net'))},
    {n:'Recycling bins',p:[RECYCLE.x,RECYCLE.z],c:'#5a8f3a',g:'\u267b',hi:recycle},
    {n:'Fish store',p:[FISHSTORE.x,FISHSTORE.z],c:'#9fb7c9',g:'F',hi:A('nora')&&!invCount('fish')},
    {n:"Fathers' huddle",p:[HUD.x,HUD.z],c:'#26324d',g:'\u25cf'},
    {n:'Crèche',p:[CRE.x,CRE.z],c:'#c9d2de',g:'\u25cf'},
    {n:'Chick slide',p:[CSL.top.x,CSL.top.z],c:'#f28c28',g:'\u2198'},
    {n:'Snowball game',p:[BALL.x,BALL.z],c:'#ffffff',g:'o'},
    {n:'TEF Station',p:[QK.x,QK.z],c:'#15b3b5',g:'T',hi:questReady()},...questMarks(),...(WX&&WX.cave?[{n:'Ice cave',p:[WX.cave.x,WX.cave.z],c:'#8ff3ff',g:'\u25B2'}]:[]),...(EPI.k>=5?FSPOTS.map(f=>({n:'Fishing spot',p:[f.x,f.z],c:'#3a86ff',g:'~'})):[]),
    {n:'Ice slide from the cliff',p:[-40,20],c:'#96cdee',g:'\u2198'},
    {n:'Fin',p:[N('fin').x,N('fin').z],c:'#3a86ff',g:'!',hi:L('fin')||(A('fin')&&invCount('net'))},
    {n:'Bram',p:[N('bram').x,N('bram').z],c:'#f2b134',g:'!',hi:L('bram')||(A('bram')&&invCount('plank')>=3)},
    {n:'Wreck planks',p:[-149,70],c:'#8a5a36',g:'#',hi:A('bram')&&invCount('plank')<3,show:A('bram')},
    {n:'Nora & Pip',p:[N('nora').x,N('nora').z],c:'#f28cb1',g:'!',hi:L('nora')||(A('nora')&&invCount('fish'))}
  ].filter(m=>m.show!==false);}
function drawMap(){const cv=$('mapCv');if(!mapBase)mapBase=drawMapBase();if(cv.width!==mapBase.width){cv.width=mapBase.width;cv.height=mapBase.height;}
  const x=cv.getContext('2d'),now=performance.now()/1000;x.imageSmoothingEnabled=false;x.drawImage(mapBase,0,0);
  x.font='700 12px "Pixelify Sans",monospace';x.textBaseline='middle';
  const marks=mapMarks();mapHits.length=0;
  for(const R of HOMES){const [u,v]=mapXY(R.x,R.z);drawHouseIcon(x,u,v,R.kind);}
  // trash still waiting to be fished out
  for(const o of liveTrash()){const [u,v]=mapXY(o.g.position.x,o.g.position.z);x.fillStyle='#000';x.fillRect(u-4,v-4,8,8);x.fillStyle=TRASHC[o.id]||'#fff';x.fillRect(u-2.5,v-2.5,5,5);}
  for(const m of marks){const [u,v]=mapXY(m.p[0],m.p[1]);
    if(m.hi){const r=12+Math.sin(now*5)*3;x.strokeStyle='#ffe14d';x.lineWidth=3;x.beginPath();x.arc(u,v,r,0,7);x.stroke();}
    x.fillStyle='#000';x.fillRect(u-8,v-8,16,16);x.fillStyle=m.c;x.fillRect(u-6,v-6,12,12);
    x.fillStyle=m.c==='#ffffff'||m.c==='#c9d2de'||m.c==='#f2c14e'||m.c==='#96cdee'||m.c==='#9fb7c9'?'#1d1d1d':'#ffffff';x.textAlign='center';x.fillText(m.g,u,v+1);
    x.textAlign='left';const tw=x.measureText(m.n).width,lx=u+tw+24>cv.width?u-tw-18:u+10;x.fillStyle='rgba(16,16,16,.72)';x.fillRect(lx,v-8,tw+8,16);x.fillStyle=m.hi?'#ffe14d':'#ffffff';x.fillText(m.n,lx+4,v+1);
    mapHits.push({m,x0:Math.min(u-9,lx),x1:Math.max(u+9,lx+tw+8),y0:v-10,y1:v+10});
    if(isPinned(m.n))drawPinIcon(x,u,v-10);}
  for(const pn of PINS)if(pn.key==='custom'){const [u,v]=mapXY(pn.p[0],pn.p[1]);drawPinIcon(x,u,v);}
  // you are here
  const P0=player.position,[pu,pv]=mapXY(P0.x,P0.z),a=player.rotation.y;
  x.save();x.translate(pu,pv);x.rotate(-a);x.fillStyle='#000';x.beginPath();x.moveTo(0,12);x.lineTo(-9,-8);x.lineTo(0,-3);x.lineTo(9,-8);x.closePath();x.fill();
  x.fillStyle='#4fd1ff';x.beginPath();x.moveTo(0,9);x.lineTo(-6,-5);x.lineTo(0,-1);x.lineTo(6,-5);x.closePath();x.fill();x.restore();
  x.textAlign='left';x.fillStyle='rgba(16,16,16,.72)';x.fillRect(pu+12,pv+8,34,16);x.fillStyle='#4fd1ff';x.fillText('You',pu+16,pv+17);}
function toggleMap(on){const el=$('map');on=on==null?!el.classList.contains('open'):on;if(on&&!mapUnlocked)return;el.classList.toggle('open',on);clearInterval(mapT);
  if(on){toggleInv(false);toggleTasks(false);drawMap();drawPinList();mapT=setInterval(drawMap,250);}}

// ======================================================================
// PINS AND THE MINIMAP (GTA style: follows you, turns with the camera)
// ======================================================================
const PINS=[],mapHits=[],MAXPINS=5;
const TRASHC={bottle:'#8fd3ff',can:'#ff5a4a',bag:'#ffffff',rope:'#d9a86a',net:'#4fd17f',plank:'#a8744a'};
function liveTrash(){return PICK.filter(o=>!o.taken&&o!==FISH.o&&o.g.visible&&T(o.task).state==='active'&&!(o.task==='bram'&&invCount('plank')>=3));}
const isPinned=n=>PINS.some(p=>p.key==='mark'&&p.n===n);
function pinPos(pn){if(pn.key==='custom')return pn.p;const m=mapMarks().find(m=>m.n===pn.n);return m?m.p:pn.p;}
function drawPinIcon(x,u,v,sc=1){x.save();x.translate(u,v);x.scale(sc,sc);x.fillStyle='#000';x.beginPath();x.arc(0,-13,8,0,7);x.fill();x.beginPath();x.moveTo(-6,-9);x.lineTo(0,1);x.lineTo(6,-9);x.fill();
  x.fillStyle='#ff3b5c';x.beginPath();x.arc(0,-13,6,0,7);x.fill();x.beginPath();x.moveTo(-4.5,-10);x.lineTo(0,-2);x.lineTo(4.5,-10);x.fill();x.fillStyle='#fff';x.fillRect(-2,-15,4,4);x.restore();}
function setPin(pn){const i=PINS.findIndex(p=>p.key===pn.key&&(pn.key==='custom'||p.n===pn.n));
  if(i>=0){PINS.splice(i,1);actionbar('Pin removed');}else{if(PINS.length>=MAXPINS)PINS.shift();PINS.push(pn);actionbar('Pinned: '+pn.n);popSnd();}drawMap();drawPinList();}
function drawPinList(){const L=$('pinList');L.innerHTML='';if(!PINS.length){L.innerHTML='<span class="none">Tap a place or a marker to pin it. Pins show on your minimap.</span>';return;}
  PINS.forEach((pn,i)=>{const b=document.createElement('button');b.type='button';b.className='mcb pinb';const P0=player.position,q=pinPos(pn);
    b.textContent=`\u{1F4CD} ${pn.n} \u00b7 ${Math.round(Math.hypot(q[0]-P0.x,q[1]-P0.z))} m  \u2715`;b.setAttribute('aria-label','Remove pin '+pn.n);
    b.addEventListener('click',e=>{e.stopPropagation();PINS.splice(i,1);drawMap();drawPinList();});L.appendChild(b);});}
$('mapCv').addEventListener('click',e=>{const cv=$('mapCv'),r=cv.getBoundingClientRect(),u=(e.clientX-r.left)*cv.width/r.width,v=(e.clientY-r.top)*cv.height/r.height;
  const h=mapHits.find(h=>u>=h.x0&&u<=h.x1&&v>=h.y0&&v<=h.y1);
  if(h){setPin({key:'mark',n:h.m.n,p:h.m.p});return;}
  const c=PINS.find(p=>p.key==='custom');if(c){const [cu,cv2]=mapXY(c.p[0],c.p[1]);if(Math.hypot(u-cu,v-cv2+8)<14){setPin(c);return;}PINS.splice(PINS.indexOf(c),1);}
  setPin({key:'custom',n:'Your pin',p:[MAPB.x0+u/MAPB.s,MAPB.z0+v/MAPB.s]});});
// tall light beams over pinned places, so you can find them in the world too
const BEAMS=[...Array(MAXPINS)].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,70,10,1,true),new THREE.MeshBasicMaterial({color:0xff2d55,transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;m.renderOrder=5;scene.add(m);return m;});
function updatePins(){const P0=player.position;BEAMS.forEach((b,i)=>{const pn=PINS[i];b.visible=!!pn&&chapter==='free';if(!pn)return;const q=pinPos(pn);b.position.set(q[0],groundY(q[0],q[1])+35,q[1]);});
  // walking up to your own pin clears it, like a waypoint
  for(let i=PINS.length-1;i>=0;i--){const pn=PINS[i];if(pn.key!=='custom')continue;if(Math.hypot(pn.p[0]-P0.x,pn.p[1]-P0.z)<5){PINS.splice(i,1);actionbar('You reached your pin');chirp(3);}}}
let miniT=0;
function drawMini(){const cv=$('miniCv');if(!mapBase)mapBase=drawMapBase();const x=cv.getContext('2d'),S=cv.width,R=S/2,R0=R,P0=player.position,VIEW=44,z=(R-6)/(VIEW*MAPB.s);
  // the minimap turns with the camera, so "up" is always the way you are looking
  const a=camMode==='chase'?camYaw:player.rotation.y,th=-Math.PI/2-Math.atan2(Math.cos(a),Math.sin(a)),c=Math.cos(th),sn=Math.sin(th);
  const to=(wx,wz)=>{const dx=(wx-P0.x)*MAPB.s*z,dy=(wz-P0.z)*MAPB.s*z;return [dx*c-dy*sn,dx*sn+dy*c];};
  const [pu,pv]=mapXY(P0.x,P0.z);
  x.clearRect(0,0,S,S);x.save();x.beginPath();x.arc(R,R,R-5,0,7);x.clip();x.fillStyle='#d8e4ef';x.fillRect(0,0,S,S);
  x.save();x.translate(R,R);x.rotate(th);x.scale(z,z);x.imageSmoothingEnabled=false;x.drawImage(mapBase,-pu,-pv);x.restore();
  // houses you can walk into
  for(const R of HOMES){const [u,v]=to(R.x,R.z);if(u*u+v*v>(R0-14)*(R0-14))continue;drawHouseIcon(x,R0+u,R0+v,R.kind,1.25);}
  // trash nearby
  for(const o of liveTrash()){const [u,v]=to(o.g.position.x,o.g.position.z);if(u*u+v*v>(R-12)*(R-12))continue;x.fillStyle='#000';x.fillRect(R+u-6,R+v-6,12,12);x.fillStyle=TRASHC[o.id]||'#fff';x.fillRect(R+u-4,R+v-4,8,8);}
  // places with something to do: shown at the edge when they are far away
  const marks=mapMarks(),edge=R-16;
  for(const m of marks){const [u0,v0]=to(m.p[0],m.p[1]),d=Math.hypot(u0,v0),far=d>edge;if(far&&!m.hi)continue;const k=far?edge/d:1,u=R+u0*k,v=R+v0*k;
    x.fillStyle='#000';x.fillRect(u-9,v-9,18,18);x.fillStyle=m.hi?'#ffe14d':m.c;x.fillRect(u-7,v-7,14,14);x.fillStyle=m.hi?'#1d1d1d':(['#ffffff','#c9d2de','#f2c14e','#96cdee','#9fb7c9'].includes(m.c)?'#1d1d1d':'#fff');
    x.font='700 13px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(m.g,u,v+1);}
  // pins: always shown, stuck to the edge when far
  let near=null,nd=1e9;for(const pn of PINS){const q=pinPos(pn),[u0,v0]=to(q[0],q[1]),d=Math.hypot(u0,v0),k=d>edge?edge/d:1;drawPinIcon(x,R+u0*k,R+v0*k+9,1.3);
    const wd=Math.hypot(q[0]-P0.x,q[1]-P0.z);if(wd<nd){nd=wd;near=pn;}}
  x.restore();
  // rim, north marker and the player arrow
  x.lineWidth=10;x.strokeStyle='#141a40';x.beginPath();x.arc(R,R,R-5,0,7);x.stroke();x.lineWidth=5;x.strokeStyle='#8d9be8';x.beginPath();x.arc(R,R,R-6,0,7);x.stroke();x.lineWidth=2;x.strokeStyle='#f7d34a';x.beginPath();x.arc(R,R,R-10,0,7);x.stroke();
  const nx=-sn*(-1),ny=c*(-1),[nu,nv]=[(0*c-(-1)*sn)*(R-12),(0*sn+(-1)*c)*(R-12)];x.fillStyle='#000';x.fillRect(R+nu-12,R+nv-12,24,24);x.fillStyle='#ffe14d';x.font='700 17px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText('N',R+nu,R+nv+1);
  const fy=player.rotation.y,fu=Math.sin(fy),fv=Math.cos(fy),au=fu*c-fv*sn,av=fu*sn+fv*c,ang=Math.atan2(av,au)-Math.PI/2;
  x.save();x.translate(R,R);x.rotate(ang);x.scale(1.4,1.4);x.fillStyle='#000';x.beginPath();x.moveTo(0,12);x.lineTo(-9,-8);x.lineTo(0,-3);x.lineTo(9,-8);x.closePath();x.fill();
  x.fillStyle='#4fd1ff';x.beginPath();x.moveTo(0,9);x.lineTo(-6,-5);x.lineTo(0,-1);x.lineTo(6,-5);x.closePath();x.fill();x.restore();
  $('miniPin').textContent=near?`\u{1F4CD} ${near.n} \u00b7 ${Math.round(nd)} m`:'';$('miniPin').style.display=near?'block':'none';}
function tickMini(dt){const on=mapUnlocked&&stage==='play'&&chapter==='free';$('mini').classList.toggle('on',on);if(!on)return;updatePins();miniT-=dt;if(miniT<=0){miniT=0.07;drawMini();}}
$('mini').addEventListener('click',e=>{e.stopPropagation();toggleMap(true);});

// ======================================================================
// SWIMMING: you can go in the water, but it is freezing, so get out fast
// ======================================================================
const WATERY=-30.6,SWIMY=WATERY-0.95;
const isWater=(x,z)=>x<-40.5&&gH(x,z)<WATERY-0.05&&!onBayIce(x,z);
// raised floors (the field station on stilts and its stairs)
const LIFTED=ROOMS.filter(R=>R.floorAt);
function roomFloor(x,z){let f=-1e9;for(const R of LIFTED){if(Math.abs(x-R.x)>R.bound||Math.abs(z-R.z)>R.bound)continue;const [lx,lz]=toLocal(R,x,z);f=Math.max(f,R.floorAt(lx,lz));}return f;}
const standY=(x,z)=>isWater(x,z)?SWIMY:Math.max(groundY(x,z),roomFloor(x,z));
// which house (if any) the player is standing in; the tunnel of an igloo counts as inside
function roomAt(x,z){for(const R of ROOMS){if(Math.abs(x-R.x)>R.bound||Math.abs(z-R.z)>R.bound)continue;const [lx,lz]=toLocal(R,x,z);
  if(R.shape==='circle'){if(Math.hypot(lx,lz)<R.ri-0.2||(Math.abs(lx)<R.dw&&lz>0&&lz<R.ring+R.tun*0.9-0.2))return R;}
  else if(Math.abs(lx)<R.hw-0.05&&lz>-R.hd+0.05&&lz<R.hd+0.15)return R;}return null;}
let swimming=false,coldness=0,lastLand=new THREE.Vector3(),freezing=false,splT=0,warnedCold=false;
function canStep(p,x,z){if(x<GX0+3||x>GX0+NX-3||z<GZ0+3||z>GZ0+NZ-3)return false;const wa=isWater(p.x,p.z),wb=isWater(x,z);
  if(wa!==wb){const land=wa?groundY(x,z):groundY(p.x,p.z);return land<=WATERY+1.3;}   // in and out over a low edge
  return Math.abs(standY(x,z)-standY(p.x,p.z))<=0.6;}
function tickCold(dt,p,moving){const inW=stage==='play'&&!cut&&!ownP&&isWater(p.x,p.z);   // never during a cutscene or the climb
  if(inW&&!swimming){swimming=true;puff(p.x,WATERY+0.1,p.z,8,1.2);popSnd();if(!warnedCold){warnedCold=true;toast('Brrr!','Antarctic water is about -1.8 °C. Get out before you freeze!','fish');}}
  if(!inW&&swimming){swimming=false;puff(p.x,WATERY+0.2,p.z,5,0.8);}
  if(!inW&&!freezing&&stage==='play'&&!cut)lastLand.copy(p);
  if(inW&&!freezing&&!dOpen){coldness=Math.min(1,coldness+dt/12*ecoCold());splT-=dt;if(moving&&splT<0){splT=0.25;puff(p.x,WATERY+0.05,p.z,2,0.5);}}
  else coldness=Math.max(0,coldness-dt/5);
  const el=$('cold');el.classList.toggle('on',coldness>0.01);if(swimming!==el._sw){el._sw=swimming;$('coldMsg').textContent=swimming?'Get out of the water!':'Warming up...';}$('coldBar').style.width=(100-coldness*100).toFixed(1)+'%';$('coldBar').classList.toggle('low',coldness>0.65);
  $('frost').style.opacity=Math.max(0,(coldness-0.35)/0.65).toFixed(3);
  if(coldness>=1&&!freezing)freezeOut();}
function freezeOut(){freezing=true;if(dOpen)closeTalk();inputLock=true;if(FISH.o)endFish(false);$('white').classList.add('on');shake=0.2;
  setTimeout(()=>{player.position.copy(lastLand);swimming=false;coldness=0.55;$('white').classList.remove('on');inputLock=false;freezing=false;face='frightened';setTimeout(()=>{if(face==='frightened')face=null;},2200);
    toast('Too cold!','You crawled back onto the ice just in time. Icy water steals body heat about 25 times faster than cold air.','feather');},1200);}

// ======================================================================
// STORY
// ======================================================================
let stage='creator',dOpen=false,nearTalk=null,nearCub=null,pHappy=0,pBlink=3,combo=0,lastPet=-9,comboT=0;
let wakeT=1,wakePhase='up',povT=0,dizzyT=0,face=null,tumble=-1,chapter='none',camMode='creator',camYaw=-Math.PI/2,shake=0,inputLock=false,elderWalk=false,elderMood='neutral';
let hideSelf=false,shipV=0,coverEyes=0,autoWalk=null,sightOn=false,sightNext=0,elderHome=null;
const camCut={pos:new THREE.Vector3(),look:new THREE.Vector3(),fov:34};
function setStage(s){stage=s;document.body.dataset.stage=s;if(s==='play')$('c').focus();}
function setObj(t){$('obj').textContent=t;}
function swapMark(c,ch,col){if(c.mark)c.g.remove(c.mark);c.mark=ch?emote(ch,col):null;if(c.mark){c.mark.position.y=c.markY||1.9;c.mark.scale.set(0.7,0.7,1);c.g.add(c.mark);}}
const STARS=[];for(let i=0;i<3;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glyph('\u2605','#ffd21f',false),depthTest:false,transparent:true}));sp.scale.set(0.45,0.45,1);sp.visible=false;sp.renderOrder=10;scene.add(sp);STARS.push(sp);}
const BASEF='contrast(1.24) saturate(1.2) brightness(1.02)';let flashB=0;
function setEyes(l,r){const L=Math.max(0,Math.min(1,l)),Rr=Math.max(0,Math.min(1,r));
  $('eL').setAttribute('ry',(L*78).toFixed(1));$('eL').setAttribute('rx',(26+L*44).toFixed(1));$('eR').setAttribute('ry',(Rr*78).toFixed(1));$('eR').setAttribute('rx',(26+Rr*44).toFixed(1));
  $('eyes').style.display=L>=1&&Rr>=1?'none':'block';const b=(1-(L+Rr)/2)*6;$('c').style.filter=BASEF+(b>0.05?` blur(${b.toFixed(1)}px)`:'');}
function bars(on){document.body.classList.toggle('cine',on);}
function fade(to,ms=400){const f=$('fade');f.style.transition=`opacity ${ms}ms`;f.style.opacity=to;}
function flash(on){const f=$('flash');f.style.transition=on?'opacity .18s':'opacity 1.6s';f.style.opacity=on?1:0;}
function areaTitle(t,sub){const a=$('area');a.querySelector('b').textContent=t;a.querySelector('span').textContent=sub;a.classList.remove('show');void a.offsetWidth;a.classList.add('show');}
let capT2=null;function caption(t,ms=3600){const c=$('caption');c.textContent=t||'';c.style.opacity=t?1:0;clearTimeout(capT2);if(t)capT2=setTimeout(()=>c.style.opacity=0,ms);}
function rumbleSnd(len=1.8,vol=0.18){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(38,t);o.frequency.linearRampToValueAtTime(24,t+len);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.2);g.gain.exponentialRampToValueAtTime(0.0001,t+len);o.connect(g).connect(acOut());o.start(t);o.stop(t+len+0.1);}catch(e){}}
function windSnd(len=8){if(!ac)return;try{const t=ac.currentTime,n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;
  const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(400,t);f.frequency.linearRampToValueAtTime(900,t+len);f.Q.value=0.8;const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.14,t+len*0.7);g.gain.exponentialRampToValueAtTime(0.0001,t+len);
  n.connect(f).connect(g).connect(acOut());n.start(t);n.stop(t+len);}catch(e){}}
let tipT=null;function tip(t){const e=$('tip');e.textContent=t;e.style.opacity=1;clearTimeout(tipT);tipT=setTimeout(()=>e.style.opacity=0,2600);}
let cut=null;
function runCut(steps,done){cut={steps,i:0,t:0,done};steps[0].start&&steps[0].start.call(steps[0]);}
function skipCut(){if(!cut||dOpen)return;const a=ac;ac=null;const c0=cut;try{let n=0;while(cut&&cut===c0&&n++<200){const st=cut.steps[cut.i];if(st.until){if(st.skip)st.skip();else break;}tickCut(Math.max(1e-4,(st.dur||0)-cut.t+1e-4));}}finally{ac=a;}}
$('skip').addEventListener('click',e=>{e.stopPropagation();skipCut();$('c').focus();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cut&&!dOpen)skipCut();});
function tickCut(dt){$('skip').classList.toggle('on',!!cut&&!dOpen);if(!cut)return;const st=cut.steps[cut.i];cut.t+=dt;st.update&&st.update.call(st,cut.t,dt);
  if((st.dur!=null&&cut.t>=st.dur)||(st.until&&st.until())){cut.i++;cut.t=0;if(cut.i>=cut.steps.length){const d=cut.done;cut=null;d&&d();}else{const n=cut.steps[cut.i];n.start&&n.start.call(n);}}}
const fwdOf=a=>new THREE.Vector3(Math.sin(a),0,Math.cos(a)),rightOf=a=>new THREE.Vector3(-Math.cos(a),0,Math.sin(a));
function headPos(){return P.head.getWorldPosition(new THREE.Vector3());}
function camFront(back,side=0,up=0){const hp=headPos(),f=fwdOf(player.rotation.y),r=rightOf(player.rotation.y);camCut.pos.copy(hp).addScaledVector(f,back).addScaledVector(r,side);camCut.pos.y+=up;camCut.look.copy(hp);}
// a "drone" shot: look at L from yaw a, distance D, height H, sliding sideways by S while k goes 0..1
function slide(L,a,D,H,S,k){const f=fwdOf(a),r=rightOf(a),o=S*(k-0.5);camCut.pos.set(L[0]-f.x*D+r.x*o,L[1]+H,L[2]-f.z*D+r.z*o);camCut.look.set(L[0]+r.x*o,L[1],L[2]+r.z*o);}

// ---------- the prologue: aboard the Earth Voyager, in the captain's cabin (all 3D) ----------
const INT={ph:'',t:0,exit:-1,lineT:0};
const GEST=[['tip','happy'],['come','happy'],['point','talk'],['thumb','wink'],['come','happy'],['tip','happy']];
function startIntro(){MENU.started=true;capI=0;setStage('intro');Object.assign(INT,{ph:'ext',t:0,exit:-1,lineT:0});
  enterCabin();CABIN.visible=false;ship.visible=true;ship.rotation.set(0,0,0);ship.position.set(520,-0.6,150);shipV=4.2;cap3.visible=true;bubble.visible=false;
  document.body.classList.add('introExt');bars(true);fade(0,900);camCut.fov=44;caption('The Earth Voyager, somewhere in the Southern Ocean...',3600);audioOn();windSnd(4);}
function introInside(){INT.ph='in';INT.t=0;ship.visible=false;CABIN.visible=true;shipV=0;document.body.classList.remove('introExt');bars(false);caption('');fade(0,500);capLine();$('capNext').focus();}
function capLine(){const[mood,,,text]=CAP[capI];voice('captain_intro_'+(capI+1));const[g,f]=GEST[capI];capMood=mood;capFace=f;capAnim=g;capNextAnim=g==='tip'?['wave',1.5]:null;introShot(capI);INT.lineT=0;
  VOY.forEach(v=>v.st=capI===1?'cheer':capI===4?'point':capI===5?'cheer':'idle');face=capI===2?'shocked':capI===3?'awe':null;
  $('capNext').textContent=capI===CAP.length-1?'Hold on!':'Next';capFin=typeText($('capTxt'),text);const d=$('capDlg');d.classList.remove('pop');void d.offsetWidth;d.classList.add('pop');}
function tickIntro(dt){INT.t+=dt;INT.lineT+=dt;
  if(INT.ph==='ext'){const t=INT.t,k=ease(Math.min(1,t/4.4)),sp=ship.position;
    camCut.pos.set(sp.x+40-26*k,2.2+9*k,sp.z+34-14*k);camCut.look.set(sp.x+2-6*k,4+3*k,sp.z);
    if(t>3.9&&!INT.f){INT.f=1;fade(1,450);}if(t>4.45){INT.f=0;introInside();}return;}
  // the ship rolls and pitches; the lamp keeps hanging straight down
  const bump=INT.exit>=0?Math.sin(INT.exit*14)*0.05*Math.max(0,1-INT.exit):0;
  CABIN.rotation.set(Math.sin(time*0.47)*0.014,0,Math.sin(time*0.71)*0.032+bump);
  CABL.lamp.rotation.set(-CABIN.rotation.x*1.6,0,-CABIN.rotation.z*1.7+Math.sin(time*1.4)*0.05);CABL.light.intensity=0.85+Math.sin(time*9)*0.04;
  CABL.globe.rotation.y+=dt*0.4;CABL.wheel.rotation.z=Math.sin(time*0.6)*0.5;
  PASS.children.forEach(b=>{b.position.x-=dt*2.6;if(b.position.x<470)b.position.x+=260;b.position.y=-0.6+Math.sin(time*0.9+b.position.z)*0.15;});
  COAST.position.z+=(-90+capI*28-COAST.position.z)*Math.min(1,dt*0.6);
  if((capI===2||capI===3)&&INT.lineT>1.8)face=null;
  if(capI===1&&INT.lineT>2.2)VOY.forEach(v=>v.st='idle');
  if(INT.exit>=0){INT.exit+=dt;shake=Math.max(shake,0.12*(1-Math.min(1,INT.exit)));}}
$('capSkip').addEventListener('click',e=>{e.stopPropagation();if(INT.ph!=='in'||INT.exit>=0)return;clearInterval(typing);typing=null;INT.exit=0;fade(1,400);setTimeout(()=>{INT.exit=-1;INT.ph='';leaveCabin();dockScene();},450);});
$('capNext').addEventListener('click',e=>{e.stopPropagation();if(INT.ph!=='in'||INT.exit>=0)return;if(typing){capFin();return;}capI++;if(capI<CAP.length){capLine();return;}
  INT.exit=0;capAnim='wave';capFace='happy';rumbleSnd(0.7,0.1);VOY.forEach(v=>v.st='cheer');fade(1,650);
  setTimeout(()=>{INT.exit=-1;INT.ph='';leaveCabin();dockScene();},reduce?50:1000);});
$('intro').addEventListener('pointerdown',e=>{if(INT.ph!=='in'||INT.exit>=0||e.target.closest('#capDlg'))return;if(capLaugh<=0){capLaugh=1.1;if(rnd()<0.5&&capAnim!=='tip'){capAnim='tip';capNextAnim=[GEST[capI][0]==='tip'?'wave':GEST[capI][0],1.4];}}});

// ---------- chapter 0: the dock, the captain sails off, the blizzard ----------
function runVoy(dt){VOY.forEach((v,i)=>{if(v.gone)return;const g=v.g.position;if(v.sw!=null){v.sw-=dt;if(v.sw<=0){v.gone=true;v.g.visible=false;}}
  // off the pier first, then a long run inland toward the hut
  const onPier=g.x>94.8&&Math.abs(g.z-DOCK.z)<1.4,tx=onPier?93.5:HUT.x+3-i*1.6,tz=onPier?DOCK.z+(i-1.5)*0.5:HUT.z+3.5+i*0.8,dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz),sp=5.0+i*0.3;
  if(d>0.3){g.x+=dx/d*sp*dt;g.z+=dz/d*sp*dt;v.g.rotation.y=lerpA(v.g.rotation.y,Math.atan2(dx,dz),dt*10);}g.y=groundY(g.x,g.z);
  if(v.sw==null&&swallowed(g)){v.sw=0.7;puff(g.x,g.y+1,g.z,8,2.2);}});}
let reachOut=0;
function dockScene(){
  setStage('play');chapter='dock';inputLock=true;bars(true);camMode='cut';audioOn();
  player.position.set(96.6,0.2,DOCK.z+0.25);player.rotation.set(0,2.7,0);pb.rotation.set(0,0,0);face=null;reachOut=0;
  ship.visible=cap3.visible=true;ship.rotation.set(0,0,0);ship.position.copy(SHIP0);shipV=0;capFace='happy';capAnim='idle';capNextAnim=null;
  const VP=[[99.6,-0.75],[100.6,0.8],[102.4,-0.8],[103.4,0.75]];
  VOY.forEach((v,i)=>{v.g.visible=true;v.gone=false;v.sw=null;v.st='idle';v.g.position.set(VP[i][0],0.2,DOCK.z+VP[i][1]);v.g.rotation.y=Math.PI*0.85;swapMark(v,null);});
  blzS=-150;blzOn=false;BLZ.visible=true;storm=0;BLZ.position.copy(blzFront());
  const toHut=Math.atan2(HUT.x-96.6,HUT.z-DOCK.z);
  runCut([
    // 1. through the player's eyes: the captain tips his hat at the stern rail, waves "Have fun!", and the cruise ship pulls away
    {dur:5.6,start(){fade(0,700);camCut.fov=42;capAnim='tip';capNextAnim=['wave',1.6];hideSelf=true;},
      update(t){const hp=headPos();camCut.pos.set(hp.x,hp.y+0.1,hp.z);const cp=cap3.position;camCut.look.set(cp.x+0.4*Math.min(1,t/3),cp.y+2.7,cp.z);
        if(t>1.6&&!this.b){this.b=1;capSay("Have fun out there! I'll toot the horn when I'm back. Probably!",2600,'Captain','captain_goodbye');capFace='wink';}if(t>2.0)shipV=Math.min(3.6,shipV+1.4/60);}},
    // 2. the annoyed face, right in front of the camera
    {dur:2.8,start(){face='annoyed';hideSelf=false;$('capSay').classList.remove('on');},update(t){camFront(3.3-t*0.25,0.5,0);if(t>1.6)bubble.visible=false;}},
    // 3. a massive blizzard rolls in from the west, over the ice ridge
    {dur:4.6,start(){face=null;blzOn=true;camCut.fov=52;windSnd(13);VOY.forEach(v=>{v.st='point';v.markY=2.6;swapMark(v,'!','#e4572e');});},
      update(t){player.rotation.y=lerpA(player.rotation.y,toHut,0.05);camCut.pos.set(99.5,3.0,DOCK.z+8.5);camCut.look.set(40,14,-4);
        blzS=-150+55*(t/4.6);storm=0.15+0.45*(t/4.6);if(t>2.4)VOY.forEach(v=>{v.st='panic';v.g.rotation.y=lerpA(v.g.rotation.y,toHut,0.1);});
        if(t>1.2&&!this.r){this.r=1;rumbleSnd(2.6,0.1);shake=0.05;}}},
    // 4a. the others spot the hut, far off, and run for it, right past him
    {dur:3.6,start(){camCut.fov=46;VOY.forEach(v=>{v.st='run';swapMark(v,null);});caption('"The hut! Run for the hut!"',2600);face='shocked';player.rotation.y=toHut;},
      update(t,dt){const k=ease(t/3.6);camCut.pos.set(100.6-1.2*k,2.5,DOCK.z+2.4-0.6*k);camCut.look.set(HUT.x,4,HUT.z);blzS=-95+20*(t/3.6);storm=0.6+0.1*(t/3.6);runVoy(dt);}},
    // 4b. he reaches out after them, but they don't stop
    {dur:2.0,start(){face='frightened';reachOut=1;caption('"W-wait for me...!"',2000);pVoice('dock_wait');},
      update(t,dt){player.rotation.y=toHut;camFront(3.1,0.55,0.2);blzS=-75+13*(t/2);runVoy(dt);}},
    // 4c. far away, the white wall swallows them, one by one, and then the hut
    {dur:2.8,start(){camCut.fov=46;},
      update(t,dt){camCut.pos.set(100.4-t*0.3,1.5,DOCK.z+2.6);camCut.look.set(55,6,-3);blzS=-62+29*(t/2.8);storm=0.75+0.15*(t/2.8);runVoy(dt);}},
    // 5. alone on the dock, the ground rumbles under him
    {dur:1.5,start(){reachOut=0;VOY.forEach(v=>{v.gone=true;v.g.visible=false;});face='shocked';player.rotation.y=Math.PI;shake=0.34;rumbleSnd();puff(player.position.x,0.4,player.position.z,6,1.4);},update(t){camFront(3.5,0.5,0.1);blzS=-33+t*12.6;}},
    // 6. he trips and falls
    {dur:1.6,start(){tumble=0;player.rotation.y=-Math.PI/2;player.position.x=99.2;player.position.z=DOCK.z;},update(t){tumble=t;blzS=-14+t*6.2;const p=player.position;camCut.pos.set(p.x-1.0,p.y+1.25+t*0.25,p.z+3.9);camCut.look.set(p.x-1.0,p.y+0.5,p.z);if(t>0.6&&!this.pf){this.pf=1;puff(p.x-1.4,0.45,p.z,8,1.6);rumbleSnd(0.6,0.12);}}},
    // 7. the white cloud swallows him
    {dur:1.8,start(){$('white').classList.add('on');shake=0.4;storm=1;blzS=8;}},
    {dur:0.8,start(){fade(1,500);}}
  ],()=>{$('white').classList.remove('on');reachOut=0;startWake();});
}

// ---------- chapter 1: waking up; the chicks are scared of him ----------
const FLEE=[[54,1],[47,-3],[40,3],[33,-2],[26,2],[19,-2],[12,2],[5,0.5],[0,0],[-4,0],[-8,0],[-12.5,-1.5],[-15,-1.5]].map(([x,o])=>[x,x>-1?zc(x)+o:AZ+o]);
function startWake(){
  setStage('play');chapter='wake';camMode='pov';tumble=-1;face=null;bars(false);inputLock=false;hideSelf=false;shipV=0;
  BLZ.visible=false;blzOn=false;storm=0.22;VOY.forEach(v=>v.g.visible=false);ship.visible=false;cap3.visible=false;bubble.visible=false;
  player.position.set(WAKE.x,groundY(WAKE.x,WAKE.z),WAKE.z);player.rotation.y=0;camYaw=-Math.PI/2;
  cubs.forEach((c,i)=>{c.g.visible=true;c.settled=false;c.flee=false;c.trail=false;c.lead=false;c.wp=0;c.idx=i;if(c.heartS){c.g.remove(c.heartS);c.heartS=null;}
    c.g.position.set(WAKE.x+(i?0.9:-0.9),groundY(WAKE.x,WAKE.z),WAKE.z-3.95);c.seq='curious';c.seqT=0;c.panic=0;c.tiltDir=i?-1:1;c.h.rotation.z=0;swapMark(c,'?','#3a86ff');});
  wakeT=-1;wakePhase='pov';povT=0;dizzyT=0;setEyes(0,0);fade(0,900);setObj('...');
}
// ---------- the end of this chapter: the ship comes back, and the voyage goes on ----------
function hornSnd(){if(!ac)return;try{const t=ac.currentTime;for(const [f,d] of [[110,0],[138,0]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.05,t+0.3);g.gain.setValueAtTime(0.05,t+1.6);g.gain.linearRampToValueAtTime(0,t+2.4);o.connect(g).connect(acOut());o.start(t);o.stop(t+2.5);}}catch(e){}}
function shipCalls(){setTimeout(()=>{hornSnd();caption('Far away, a ship\u2019s horn sounds across the ice...',3800);},900);
  setTimeout(()=>capSay("Captain here, on the radio! Word travels fast: the whole ship heard what you did for the penguins. Rest up, voyager. When I'm back, we sail on. The world is big, and plenty of places need a hand!",5200,'Captain (radio)','captain_radio'),4300);
  setTimeout(()=>{const qo=questObj();setObj(qo||'To be continued: the Earth Voyager is coming back for you');if(qo)toast('The TEF Station','has a quest for you. Look for the ! by its stairs');},9000);}
// ---------- start at a later part (for testing, and for replaying a favourite bit) ----------
function jumpTo(k){const ch2=CH2[k];if(ch2){k='free';QUIET=true;setTimeout(()=>{QUIET=false;document.querySelectorAll('.toast').forEach(t=>t.remove());},2600);}MENU.started=true;   // chapter 2 parts start from free play, then set their scene
  setStage('play');bars(false);fade(1,0);setTimeout(()=>fade(0,600),60);$('white').classList.remove('on');tumble=-1;face=null;inputLock=false;hideSelf=false;shipV=0;camMode='chase';
  BLZ.visible=false;blzOn=false;storm=0;VOY.forEach(v=>v.g.visible=false);ship.visible=false;cap3.visible=false;bubble.visible=false;
  wakeT=1;wakePhase='up';povT=0;dizzyT=0;setEyes(1,1);
  cubs.forEach((c,i)=>{c.g.visible=true;c.idx=i;c.seq=null;c.settled=false;c.flee=false;c.trail=false;c.lead=false;c.slide=false;c.runIn=null;c.wp=0;if(c.heartS){c.g.remove(c.heartS);c.heartS=null;}swapMark(c,null);});
  const p=player.position;clearTrail();
  if(k==='slide'){startSlide();return;}
  if(k==='igloo'){chapter='valley';p.set(IG.x+IGR+9,GY,IG.z+1);player.rotation.y=-Math.PI/2;camYaw=-Math.PI/2;camPos.set(p.x+5,p.y+4,p.z);
    cubs.forEach((c,i)=>{c.lead=true;c.wp=LEADP.length-1;c.g.position.set(IG.x+IGR+3.4,GY,IG.z+(i?1.6:-1.6));});return;}
  if(k==='free'){p.set(IG.x+IGR+5,GY,IG.z+1.5);player.rotation.y=-Math.PI/2;camYaw=-Math.PI/2;camPos.set(p.x+5,p.y+4,p.z);
    elder.visible=true;elder.position.set(IG.x+8.6,GY,IG.z-5.9);elderHome=elder.position.clone();startFree();if(!invCount('rod'))invAdd('rod');if(ch2)ch2();}}
// ---------- chapter 2: through the ice arch, into the light ----------
function archCine(){
  chapter='arch';inputLock=true;bars(true);camMode='cut';const W=-Math.PI/2;
  runCut([
    // inside the dark ice tunnel, the player walking in against the bright snow (the Minecraft shot)
    {dur:6.2,start(){camCut.fov=50;autoWalk={a:player.position.clone(),b:new THREE.Vector3(-8.2,0,AZ+0.2),t:0,dur:6.2};},
      update(t){camCut.pos.set(-9.6,1.45,AZ+0.9);camCut.look.set(6,2.6,AZ-0.4);}},
    // the light hits him and he shields his eyes
    {dur:1.7,start(){autoWalk=null;flash(1);flashB=1;face='squint';coverEyes=1;player.position.set(-11.6,0,AZ-0.6);player.rotation.y=W;windSnd(3);
        cubs.forEach((c,i)=>{c.flee=false;c.trail=true;c.ts=24+i*2.2;const q=trailPt(c.ts);c.g.position.set(q.x,groundY(q.x,q.z),q.z);swapMark(c,null);});},
      update(t){camFront(2.4,0.25,0.02);}},
    {dur:2.0,start(){flash(0);},update(t){flashB=Math.max(0,1-t/1.6);coverEyes=Math.max(0,1-t/1.1);if(t>0.9)face='awe';camFront(2.4-t*0.15,0.25,0.02);}},
    // the reveal over his shoulder: a whole valley below
    {dur:4.6,start(){camCut.fov=58;glanceOn=true;player.position.set(-16.4,0,2.0);player.rotation.y=W;
        areaTitle('The Valley of Emperors','Antarctica · winter breeding grounds');},
      update(t){const k=ease(t/4.6),p=player.position;camCut.pos.set(p.x+2.4+2.6*k,p.y+2.3+3.6*k,p.z+1.1+1.2*k);camCut.look.set(-82-30*k,-31,4+6*k);camCut.fov=60-8*k;}},
    {dur:0.35,start(){fade(1,300);face=null;}},
    // drone shots, gliding slowly to the right
    {dur:5.2,start(){fade(0,450);camCut.fov=42;caption('The fathers huddle together. Each one balances an egg on his feet.',4800);},update(t){slide([HUD.x,GY+1,HUD.z],-Math.PI/2,24,9,14,t/5.2);}},
    {dur:0.35,start(){fade(1,300);}},
    {dur:5.0,start(){fade(0,450);camCut.fov=42;caption('The mothers dive at the ice edge to catch fish.',4600);},update(t){slide([edgeX(60)+1,GY+0.6,60],-Math.PI/2-0.35,17,6,12,t/5);}},
    {dur:0.35,start(){fade(1,300);}},
    {dur:5.0,start(){fade(0,450);camCut.fov=42;caption('The chicks wait together in a crèche while a few adults keep watch.',4600);},update(t){slide([CRE.x+3,GY+0.6,CRE.z+5],-2.4,20,8,12,t/5);}},
    {dur:0.35,start(){fade(1,300);}},
    {dur:5.4,start(){fade(0,450);camCut.fov=44;caption('And look: they have built a whole town. Homes, a market, and roads between them.',5000);},update(t){slide([PLAZA.x,GY+1.5,PLAZA.z],-2.3,30,13,22,t/5.4);}},
    {dur:0.35,start(){fade(1,300);}},
    {dur:5.4,start(){fade(0,450);camCut.fov=50;caption('');},update(t){slide([-125,GY,8],-Math.PI/2+0.12,105,46,44,t/5.4);}},
    {dur:0.35,start(){fade(1,300);}},
  ],()=>{startSlide();});
}
// ---------- chapter 3: the chicks belly-slide down the icy path into the valley, and so do you ----------
const SL={s:4.6,v:0,cam:new THREE.Vector3(),look:new THREE.Vector3(),pf:0};let slideP=false;
function clearTrail(){PG.forEach(a=>{if(a.role==='trail'){a.role='wander';a.x=-76+rnd()*8;a.z=-8+rnd()*8;Object.assign(a,{zx:-72,zz:-4,zr:6});}});}
function startSlide(){
  chapter='slide';inputLock=true;bars(true);camMode='cut';glanceOn=true;face=null;
  // the penguins who were walking the path wait at the bottom instead, so the ice is clear
  clearTrail();
  const q0=trailPt(4.6);player.position.set(q0.x,groundY(q0.x,q0.z),q0.z);player.rotation.y=q0.a;SL.s=4.6;SL.v=0;SL.pf=0;
  cubs.forEach((c,i)=>{c.flee=false;c.trail=false;c.lead=false;c.slide=true;c.ss=9+i*2.4;c.flop=0;const q=trailPt(c.ss);c.g.position.set(q.x,groundY(q.x,q.z),q.z);c.g.rotation.y=q.a;swapMark(c,null);});
  const ride=(dt)=>{const g=Math.max(0,(groundY(trailPt(SL.s).x,trailPt(SL.s).z)-groundY(trailPt(SL.s+2).x,trailPt(SL.s+2).z))/2);
    pHappy=Math.max(pHappy,0.6);SL.v=Math.min(15.5,SL.v+(3.2+g*16)*dt);SL.s+=SL.v*dt;const q=trailPt(SL.s),p=player.position;p.x=q.x;p.z=q.z;player.rotation.y=lerpA(player.rotation.y,q.a,Math.min(1,dt*9));
    cubs.forEach((c,i)=>{c.ss=Math.max(c.ss,SL.s+7+i*2.4);});SL.pf+=dt;if(SL.pf>0.09){SL.pf=0;const f=fwdOf(player.rotation.y);puff(p.x-f.x*0.8,p.y+0.15,p.z-f.z*0.8,2,0.45);}};
  const chase=(dt,back,up,k)=>{const p=player.position,f=fwdOf(player.rotation.y);SL.cam.lerp(new THREE.Vector3(p.x-f.x*back,p.y+up,p.z-f.z*back),Math.min(1,dt*k));SL.look.lerp(new THREE.Vector3(p.x+f.x*4,p.y+0.6,p.z+f.z*4),Math.min(1,dt*k*1.4));camCut.pos.copy(SL.cam);camCut.look.copy(SL.look);};
  runCut([
    // the chicks flop onto their bellies and whoosh off down the ice
    {dur:3.2,start(){fade(0,450);camCut.fov=48;caption('The chicks flop onto their bellies...',3000);},
      update(t,dt){const c0=cubs[0].g.position,c1=cubs[1].g.position,p=player.position,f=fwdOf(player.rotation.y),r=rightOf(player.rotation.y);camCut.pos.set(p.x-f.x*3.4+r.x*1.2,p.y+2.6,p.z-f.z*3.4+r.z*1.2);camCut.look.set((c0.x+c1.x)/2,c0.y+0.2,(c0.z+c1.z)/2);
        cubs.forEach((c,i)=>{c.flop=Math.min(1.3,c.flop+dt*3);if(t>1.3+i*0.25){c.ss+=dt*(4+t*2);}});}},
    // his turn
    {dur:2.0,start(){face='awe';caption('"Okay... here goes!"',1900);pVoice('slide_here_goes');},update(t){camFront(3.0,0.4,0.15);if(t>1.2&&!slideP){slideP=true;face=null;pHappy=2;const p=player.position;puff(p.x,p.y+0.2,p.z,8,1.2);popSnd();}}},
    // the ride: chase camera, a look back at his face, the valley opening up, then the run-out
    {until:()=>SL.s>=TLEN-0.5,start(){camCut.fov=62;SL.cam.copy(camCut.pos);SL.look.copy(camCut.look);windSnd(6);caption('Wheeeee!',1600);pVoice('slide_wheee');},
      update(t,dt){ride(dt);const p=player.position;
        if(SL.s>58&&SL.s<88){const f=fwdOf(player.rotation.y);camCut.pos.lerp(new THREE.Vector3(p.x-4.6+f.x*1.5,p.y+1.3,p.z+f.z*1.5),Math.min(1,dt*6));camCut.look.set(p.x,p.y+0.6,p.z);SL.cam.copy(camCut.pos);SL.look.set(p.x,p.y,p.z);}
        else if(SL.s>140&&SL.s<176){camCut.pos.lerp(new THREE.Vector3(p.x+10,p.y+7,p.z+6),Math.min(1,dt*2.5));camCut.look.lerp(new THREE.Vector3(p.x-12,p.y-3,p.z),Math.min(1,dt*3));SL.cam.copy(camCut.pos);SL.look.copy(camCut.look);}
        else chase(dt,5.2,2.6,4.5);
        if(SL.s>60&&!this.c1){this.c1=1;caption('Penguins really do this! It is called tobogganing: belly down, pushing with their feet.',4200);}
        if(SL.s>142&&!this.c2){this.c2=1;caption('Down below: the whole colony, and a town...',3200);}}},
    // shooting out onto the valley floor and into a snow drift
    {dur:2.2,start(){camCut.fov=50;},
      update(t,dt){const k=Math.max(0,1-t/1.1),p=player.position,f=fwdOf(player.rotation.y);p.x+=f.x*SL.v*k*dt*0.7;p.z+=f.z*SL.v*k*dt*0.7;camCut.pos.set(p.x+3.2,p.y+2.2,p.z+4.2);camCut.look.set(p.x-1,p.y+0.6,p.z);
        if(t>1.15&&slideP){slideP=false;pHappy=2;puff(p.x,p.y+0.4,p.z,10,1.6);popSnd();
          cubs.forEach((c,i)=>{c.slide=false;c.lead=true;c.wp=0;c.flop=0;const q=trailPt(TLEN);c.g.position.set(q.x-2-i*1.2,GY,q.z+(i?1:-1));heart(c.g.position,8+i);});}}}
  ],()=>{bars(false);camMode='chase';camYaw=player.rotation.y;camPos.copy(player.position);inputLock=false;chapter='valley';face=null;slideP=false;
    setObj('Follow the chicks to the big igloo');tip('Follow the chicks');});
}
// ---------- chapter 4: the Great Emperor's igloo ----------
const LEADP=[[-56,10],[-66,0],[-76,-12],[-84,-21],[IG.x+IGR+3.4,IG.z]];
function iglooCine(){
  chapter='iglooCine';inputLock=true;bars(true);camMode='cut';glanceOn=false;hideSelf=false;
  const ENT=new THREE.Vector3(IG.x+IGR+1.5,GY,IG.z),GH=()=>GI.head.getWorldPosition(new THREE.Vector3()),W=-Math.PI/2;
  runCut([
    {dur:0.3,start(){fade(1,250);}},
    // the chicks are always right beside you here (even if you ran ahead of them), then they hop in through the tunnel
    {dur:3.6,start(){fade(0,450);player.position.set(ENT.x+3.4,GY,IG.z);player.rotation.y=W;camCut.fov=54;
        cubs.forEach((c,i)=>{const s=i?1:-1;c.lead=c.trail=c.flee=c.slide=false;c.seq=null;c.arrived=false;c.runOut=false;swapMark(c,null);c.g.visible=true;c.g.position.set(ENT.x+2.0,GY,IG.z+s*1.1);c.g.rotation.y=W;
          c.runIn=new THREE.Vector3(IG.x+IGR+0.9,GY,IG.z+s*0.45);c.runPath=[new THREE.Vector3(IG.x+IGR-1.6,GY,IG.z+s*0.5),new THREE.Vector3(IG.x+(i?0.5:1.3),GY,IG.z-(i?2.6:1.7))];});},
      update(t){const k=ease(t/3.6),p=player.position;camCut.pos.set(p.x+5.6-1.4*k,p.y+3.4,p.z+0.9);camCut.look.set(IG.x+0.6,GY+3.4-0.3*k,IG.z);camCut.fov=56-8*k;}},
    {start(){giantLook=0.6;lantern.intensity=1.7;camCut.fov=74;this.tt=0;this.done=false;},until(){return this.done||(this.tt>2.6&&cubs.every(c=>c.arrived))||this.tt>6;},
      skip(){this.done=true;cubs.forEach((c,i)=>{c.g.position.set(IG.x+(i?0.5:1.3),GY,IG.z-(i?2.6:1.7));c.runIn=c.g.position.clone();c.runPath=[];c.arrived=true;});},
      update(t){this.tt=t;camCut.pos.set(IG.x+3.0,GY+1.0,IG.z+2.2);camCut.look.set(IG.x-0.9,GY+3.0,IG.z-0.6);if(t>1.7)giantLook=0;}},
    {dur:2.6,start(){face='frightened';camCut.fov=30;},update(t){camFront(2.3-t*0.25,0,0.1);}},
    {dur:0.3,start(){fade(1,250);}},
    // comic two-shot: the giant leans in from the left, the player in profile on the right
    {until:()=>!dOpen,start(){fade(0,350);player.position.set(IG.x+2.7,GY,IG.z);player.rotation.y=W;giantLean=0.32;giantLook=0;talk('giant1');},
      update(){const g=GH(),h=headPos(),m=g.clone().lerp(h,0.5);camCut.pos.set(m.x+0.25,m.y-0.3,IG.z+4.3);camCut.look.set(m.x+0.25,m.y-0.2,IG.z);camCut.fov=50;}},
    {dur:0.3,start(){fade(1,250);}},
    {dur:0.1,start(){fade(0,400);giantLean=0;player.position.set(ENT.x+1.4,GY,IG.z+0.6);elder.visible=true;elder.position.set(IG.x+6,GY,IG.z-9.5);}},
    {dur:3.0,start(){elderWalk=true;eMark.material=emote('?','#3a86ff').material;eMark.visible=true;elderMood='question';},
      update(t){const k=ease(Math.min(1,t/2.4));elder.position.set(IG.x+6+2.6*k,GY,IG.z-9.5+3.6*k);player.rotation.y=lerpA(player.rotation.y,Math.atan2(elder.position.x-player.position.x,elder.position.z-player.position.z),0.08);if(t>2.4)elderWalk=false;
        camCut.pos.set(player.position.x+4.2,GY+3.2,player.position.z+3.6);camCut.look.set(elder.position.x,GY+1.6,elder.position.z);camCut.fov=46;}},
    {until:()=>!dOpen,start(){elderWalk=false;talk('elder1');},update(){const p=player.position,e=elder.position;camCut.pos.set(p.x+4.0,GY+3.0,p.z+3.6);camCut.look.set((e.x+p.x)/2,GY+1.8,(e.z+p.z)/2);camCut.fov=48;}}
  ],()=>{bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;face=null;eMark.visible=false;elderMood='neutral';elderHome=elder.position.clone();startFree();});
}
function startFree(){chapter='free';glanceOn=true;
  cubs.forEach((c,i)=>{const s=i?1:-1,g=c.g.position;c.seq=null;c.settled=true;c.spot=new THREE.Vector3(IG.x+IGR+3.4,GY,IG.z+s*1.8);c.runIn=null;
    // chicks inside the igloo walk out through the tunnel instead of sliding through the wall
    if(Math.hypot(g.x-IG.x,g.z-IG.z)<IGR+1.8){c.runIn=new THREE.Vector3(IG.x+IGR-1.6,GY,IG.z+s*0.5);c.runPath=[new THREE.Vector3(IG.x+IGR+1.9,GY,IG.z+s*0.5),c.spot.clone()];c.runOut=true;}c.heartS=emote('\u2665','#ff4f87');c.heartS.scale.set(0.6,0.6,1);c.g.add(c.heartS);});
  taskStart('pond');setTimeout(()=>taskStart('shore'),600);
  for(const k in NPC){NPC[k].markY=2.7;swapMark(NPC[k],'!','#ffcf3a');}
  $('hud2').classList.add('on');$('hint').style.display='none';tip('I: bag · J: tasks · M: map · E: talk');refreshObj();drawHotbar();
  setTimeout(()=>{if(chapter==='free'&&!store.get('ev_looktip')){store.set('ev_looktip','1');tip('Tap things around you to hear what you think of them');}},9000);
  mapUnlocked=true;setTimeout(()=>toast('Map unlocked','Tap the minimap (or press M) to open the big map','rod'),1500);}

// ======================================================================
// DIALOGUE
// ======================================================================
const D={
  giant1:{who:'giant',t:"Who are you? And why are you here?",c:[["I... I just...",null,'frightened']]},
  elder1:{who:'elder',e:'question',t:"Easy, Your Majesty, easy! Hm? A two-legged visitor on our ice... and the little ones brought you straight to us. Curious. Very curious.",c:[["A ship dropped me off... then a snow cloud hit me.",'elder_who','frightened'],["I followed them. They found me in the snow.",'elder_who','determined']]},
  elder_who:{who:'elder',e:'proud',t:"Forgive the welcome. That is the Great Emperor, head of every penguin in this valley. And I am the Elder, his adviser.",c:[["Nice to meet you both!",'giant2','happy'],["He's... very big.",'giant2','surprised']]},
  giant2:{who:'giant',name:'Great Emperor',t:"Hmph. The storm threw your ship's junk all over my valley. If you want to stay, you will help clean it.",c:[["I'll help!",'elder2','determined']]},
  elder2:{who:'elder',e:'happy',t:"Good. Take my old fishing rod: most of the junk is floating in the pond and the bay, so reel it out. Then see if Fin, Bram or Nora need a hand. Press M for the map.",c:[["Thanks, Elder!",null,'happy',()=>{invAdd('rod');toast('New item','Fishing rod','rod');}]]},
  after:{who:'elder',e:'happy',t:"Keep at it, young voyager. The Great Emperor is watching. Bag: I. Tasks: J. Map: M.",hop:1,c:[["Okay, Elder.",null,'happy']]},
  final:{who:'elder',e:'laugh',t:"The whole colony is talking about you. The pond is clean, the shore is clear, Pip is fed, and Bram is actually smiling. Even the Great Emperor smiled. You have earned your place among the emperors.",hop:1,
    c:[["Thank you, Elder!",'end','happy']]},
  end:{who:'elder',e:'proud',t:"Rest now, young voyager. You can stay with us as long as you like. Hm? Listen... is that a ship?",c:[["The captain!",null,'surprised',()=>{storyDone=true;eMark.visible=false;shipCalls();}]]},
  rest:{who:'elder',e:'happy',t:"The Earth Voyager will come for you soon. Until then, the valley is yours: swim, slide, fish... and mind the little ones.",hop:1,c:[["Thanks, Elder!",null,'happy']]},
  tef1:{who:'board',t:"A logbook hangs on the board. 'Earth Voyager crew, Antarctic stop. The Earth Foundation backs young people who want to fix things, so here we are: counting penguins and cleaning the shore.'",c:[["Read the next page",'tef2','surprised'],["Close the logbook",null,'happy']]},
  tef2:{who:'board',t:"'Next stops: the Arctic, coral reefs, rainforests, rivers, big cities... anywhere people and animals need a hand. Whoever reads this: welcome to the crew!'",c:[["Read the last page",'tef_who','determined'],["Close the logbook",null,'happy']]},
  tef_who:{who:'board',t:"A scribbled note: 'Did you know? Scientists find emperor colonies from space, by spotting the brown penguin droppings on the white snow in satellite photos!'",c:[["Seriously?!",null,'surprised'],["Back to the first page",'tef1','neutral']]},
  fin_intro:{who:'fin',e:'worried',t:"Oh! A two-legs. You're not here to scare my fish, are you? A ghost net is caught at the edge right next to me. If I dive in, I'll get tangled.",
    c:[["Leave it to me",null,'determined',()=>taskStart('fin')],["A ghost net?",'fin_what','surprised']]},
  fin_what:{who:'fin',e:'neutral',t:"Fishing nets that got lost at sea. They drift for years and keep catching things. Fish. Seals. Penguins.",c:[["I'll pull it out",null,'determined',()=>taskStart('fin')]]},
  fin_wait:{who:'fin',e:'worried',t:"It's still floating right at the edge, just next to me. Hook it with your rod and reel it in from the ice!",c:[["On it",null,'determined']]},
  fin_give:{who:'fin',e:'happy',t:"You got it out! Now I can fish again. Here, take some of my catch... and my lucky shell.",c:[["Thanks, Fin!",null,'happy',()=>{invTake('net');invAdd('fish',3);invAdd('shell');taskDone('fin');}]]},
  fin_done:{who:'fin',e:'happy',t:"The fish are biting again! Come back anytime, two-legs.",c:[["See you, Fin",null,'happy']]},
  bram_intro:{who:'bram',e:'neutral',t:"Hmph. The wind howls through here and the fathers take the worst of it. I'm building them a windbreak, but I'm short on wood. That old wreck by the bay has planks. Bring me three.",
    c:[["I'll find them",null,'determined',()=>taskStart('bram')],["Why the fathers?",'bram_why','surprised']]},
  bram_why:{who:'bram',e:'proud',t:"They stand out here for about two months keeping the eggs warm, and they don't eat a thing the whole time. Least I can do.",c:[["Three planks, coming up",null,'determined',()=>taskStart('bram')]]},
  bram_wait:{who:'bram',e:'neutral',t:"Three planks. The wreck is south-west, near the water. Don't dawdle.",c:[["Got it",null,'determined']]},
  bram_give:{who:'bram',e:'happy',t:"Now that's good wood. Hmph. Thank you. Here, you've earned this badge.",c:[["Thanks, Bram!",null,'happy',()=>{invTake('plank',3);invAdd('medal');taskDone('bram');fixWindbreak();}]]},
  bram_done:{who:'bram',e:'proud',t:"The windbreak's holding. The fathers say thanks... in their own quiet way.",c:[["Glad I could help",null,'happy']]},
  nora_intro:{who:'nora',e:'worried',t:"Shh, the little ones are napping. Well, most of them. Pip here is too hungry to sleep, and the mothers are still out fishing. Could you find a fish for Pip?",
    c:[["Leave it to me",null,'determined',()=>taskStart('nora')]]},
  nora_wait:{who:'nora',e:'neutral',t:"Fin at the ice edge might share one. Or try the fish store by the water.",c:[["I'll be right back",null,'determined']]},
  nora_give:{who:'nora',e:'happy',t:"A fish! Pip, look! ... Oh, Pip wants you to have this. That's chick for thank you.",c:[["Aww, thanks Pip",null,'happy',()=>{invTake('fish');pip.happy=3;pip.spin=1;heart(pip.g.position,8);heart(pip.g.position,9);invAdd('feather');taskDone('nora');}]]},
  nora_done:{who:'nora',e:'happy',t:"Pip has been following your footprints around all day.",c:[["Hi, Pip!",null,'happy']]}
};
function npcNode(k){
  if(k==='elder')return storyDone?(EPI.k<2?'rest':EPI.k<5?'elder_morning':'elder_day'):TASKS.every(t=>t.state==='done')?'final':'after';
  const t=T(k);if(t.state==='locked')return k+'_intro';if(t.state==='done')return k+'_done';
  if(k==='fin')return invCount('net')?'fin_give':'fin_wait';
  if(k==='bram')return invCount('plank')>=3?'bram_give':'bram_wait';
  if(k==='nora')return invCount('fish')?'nora_give':'nora_wait';}
function fixWindbreak(){for(let i=0;i<5;i++){const m=box(scene,0.3,2.6,0.16,0x8a5a36,-121+i*1.1,GY+1.3,-76.2);m.rotation.z=(rnd()-.5)*0.1;}}
const WHO={giant:'???',elder:'The Elder',fin:'Fin',bram:'Bram',nora:'Nora',board:'TEF Station logbook'};
let dFin=null,pMood=null,pMoodT=0,talkWith=null;
function setPMood(m){pMood=m;pMoodT=1.8;if(m==='happy')pHappy=1.8;}
function drawBoardPortrait(){const r=pctx('portE');r('#14301f',4,4,56,56);r('#2f8f53',6,6,52,52);r('#3a86ff',14,14,36,36);r('#5a8f3a',18,20,12,10);r('#5a8f3a',32,30,14,12);r('#5a8f3a',22,36,8,6);r('#ffffff',14,14,36,3);r('#ffffff',30,8,4,8);r('#8ce08c',34,6,10,6);r('#ffffff',10,50,44,6);r('#1f2d4f',12,51,6,4);r('#1f2d4f',20,51,6,4);r('#1f2d4f',28,51,6,4);}
function drawPortrait(who,mood){if(who==='board'){drawBoardPortrait();return;}if(who==='station'){drawStationPortrait();return;}if(who==='hq'){drawHQPortrait();return;}if(who==='bear'){drawBearPortrait();return;}if(who==='bird'){drawBirdPortrait();return;}if(who==='giant')drawGiantPortrait();else if(who==='elder')drawElderPortrait(mood||'neutral');else drawPenguinPortrait(who,mood||'neutral');}
function show(id){const n=D[id];$('ch').innerHTML='';if(n.hop)elderHop=1.2;talkWith=n.who;
  $('dlgTag').textContent=n.name||WHO[n.who];voice(id);
  if(n.who==='giant'){giantTalk=true;}else if(n.who==='elder'){elderMood=n.e||'neutral';elderSad=elderMood==='sad'||elderMood==='worried';elderTalk=true;}else if(NPC[n.who]){NPC[n.who].talk=true;}
  drawPortrait(n.who,n.e);portPop('portE');$('portE').classList.remove('dim');$('portP').classList.add('hide');
  dFin=typeText($('txt'),n.t,()=>{elderTalk=false;giantTalk=false;for(const k in NPC)NPC[k].talk=false;if(!n.noYou){drawPlayerPortrait(face||'neutral');$('portP').classList.remove('hide');$('portE').classList.add('dim');portPop('portP');}   // noYou: you aren't in this scene
    n.c.forEach(([label,next,pe,act],ci)=>{const b=document.createElement('button');b.type='button';b.textContent=label;
      b.onpointerenter=b.onfocus=()=>{if(!n.noYou)drawPlayerPortrait(pe||'neutral');};
      b.onclick=e=>{e.stopPropagation();setPMood(pe||'neutral');drawPlayerPortrait(pe||'neutral');portPop('portP');$('ch').innerHTML='';if(act)act();
        const go=()=>{next?show(next):closeTalk();};
        // the voyager says their line out loud (if a recording is in the voice folder), then the conversation carries on
        if(/^(Read |Close |Back to |Next$|Go on\.\.\.$)/.test(label))setTimeout(go,reduce?0:600);
        else pVoice(id+'_'+(ci+1),go,reduce?0:600,()=>{$('dlgTag').textContent='You';$('txt').textContent=label;});};
      $('ch').appendChild(b);});
    $('ch').firstChild.focus();});}
$('dlg').addEventListener('click',e=>{if(typing&&e.target.tagName!=='BUTTON')dFin();else if(VOICE.skip&&e.target.tagName!=='BUTTON'){stopVoice();VOICE.skip();}});
function talk(id){hideYou();dOpen=true;$('dlg').style.display='flex';document.body.classList.add('talking');toggleInv(false);toggleTasks(false);show(id);}
function openTalk(){if(dOpen||stage!=='play'||inputLock||!nearTalk)return;const k=nearTalk;
  if(k==='store'){if(invCount('fish')){actionbar('You already have a fish');return;}invAdd('fish');actionbar('The mothers let you take a fish');popSnd();youSay('act_takefish');return;}
  if(k==='board'){talk('tef1');return;}
  if(k==='quest'){openQuests();return;}
  if(k==='sleep'){nightScene();return;}
  if(k==='bedsleep'){bedSleep();return;}
  if(k==='qfix'){doQuestFix();return;}
  if(k==='fishspot'){const f=fishSpotNear(player.position);if(f)castAt(f);return;}
  if(k==='market'){openMarket();return;}
  if(k==='chest'){openChest();return;}
  if(k!=='elder'){swapMark(NPC[k],null);NPC[k].g.rotation.y=Math.atan2(player.position.x-NPC[k].g.position.x,player.position.z-NPC[k].g.position.z);}else eMark.visible=false;
  talk(questTalk(k)||npcNode(k));}
function closeTalk(){stopVoice();dOpen=false;elderTalk=false;giantTalk=false;$('dlg').style.display='none';document.body.classList.remove('talking');elderSad=false;if(chapter==='free')elderMood='neutral';$('c').focus();}

// ---------- petting ----------
let petHand=null,patDip=0,handCub=null;
function makePetHand(){const cv=document.createElement('canvas');cv.width=cv.height=24;drawHand(cv,'open');const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.scale.set(0.95,0.95,1);sp.renderOrder=11;sp.visible=false;scene.add(sp);return sp;}
function pet(c){
  audioOn();handCub=c;patDip=1;c.sqv=-8.5;c.happy=1.3;combo=time-lastPet<0.9?combo+1:1;lastPet=time;comboT=1.4;pHappy=1.2;
  heart(c.g.position,combo);if(combo>8&&combo%2===0)heart(c.g.position,combo);chirp(combo);if(combo===1)youSay('act_pet',{once:true});
  if(combo%10===0&&combo<50)c.spin=1;
  if(combo>=35&&combo<50&&!DISCO.on)actionbar(combo>=43?'Something is happening...!':'The chick is getting excited...');
  if(combo===50&&!DISCO.on&&DISCO.cool<=0&&chapter==='free'){c.dspin=0;c.dang=0;combo=0;}
  const e=$('combo');e.textContent=combo>1?`x${combo} pets!`:'';e.style.opacity=combo>1?1:0;}
const v3=new THREE.Vector3(),ALLCUBS=[...cubs,pip];
$('c').addEventListener('pointerdown',e=>{audioOn();if(stage!=='play'||dOpen||inputLock)return;const [ex,ey]=ptrXY(e);
  for(const c of ALLCUBS){if(!c.g.visible)continue;v3.copy(c.g.position);v3.y+=0.9;v3.project(camera);const sx=(v3.x+1)/2*innerWidth,sy=(1-v3.y)/2*innerHeight;
    if(Math.hypot(sx-ex,sy-ey)<80){
      if(!c.settled&&!c.isPip){tip(chapter==='flee'?'They are scared of you!':'They are busy leading the way!');return;}
      if(player.position.distanceTo(c.g.position)>5){tip('Walk a little closer to pet');return;}
      pet(c);return;}}});
$('pet').addEventListener('click',()=>{if(nearCub)pet(nearCub);});
$('talk').addEventListener('click',()=>openTalk());
$('invBtn').addEventListener('click',e=>{e.stopPropagation();toggleInv();});
{const g=$('gfx');const lab=()=>g.textContent='Graphics: '+(LITE?'Low':'High');lab();
  g.addEventListener('click',()=>{if(returnToPlay&&!confirm('Changing the graphics reloads the game and starts it from the beginning. Change it anyway?'))return;window.__gfx.set(LITE?'high':'low');const u=new URL(location.href);u.searchParams.set('gfx',LITE?'high':'low');location.href=u.toString();});}
$('taskBtn').addEventListener('click',e=>{e.stopPropagation();toggleTasks();});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();toggleInv(false);toggleTasks(false);toggleMap(false);}));
// the ≡ button holds the bag and the task list
function morePop(on){const p=$('morePop');on=on==null?p.hidden:on;p.hidden=!on;$('moreBtn').setAttribute('aria-expanded',on);}
$('moreBtn').addEventListener('click',e=>{e.stopPropagation();audioOn();morePop();});
for(const id of['invBtn','taskBtn'])$(id).addEventListener('click',()=>morePop(false));
addEventListener('pointerdown',e=>{if(!$('morePop').hidden&&!e.target.closest('#moreWrap'))morePop(false);});

// ---------- input ----------
const keys={};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(stage!=='play')return;
  // reeling in: every separate key press is one tug on the line (holding the key does nothing)
  if(FISH.o){if(k===' '||k==='e'||k==='f'||k==='enter'){e.preventDefault();if(!e.repeat)tapReel();}if(k==='escape')endFish(false);return;}
  keys[k]=true;
  if(k==='e'||k==='enter'){if(!dOpen&&nearTalk){e.preventDefault();openTalk();}else if(!dOpen&&nearFish&&!inputLock){e.preventDefault();startFish(nearFish);}}
  if(k==='f'&&!dOpen&&nearFish&&!inputLock)startFish(nearFish);
  if(k==='m'&&mapUnlocked&&!dOpen)toggleMap();
  if(k===' '){e.preventDefault();if(DEV.fly||VIEW.mode==='free')return;if(!dOpen&&nearCub)pet(nearCub);else if(!dOpen&&nearTalk)openTalk();else if(!dOpen&&nearFish&&!inputLock)startFish(nearFish);}
  if((k==='i'||k==='tab')&&chapter==='free'){e.preventDefault();toggleInv();}
  if(k==='j'&&chapter==='free')toggleTasks();
  if(k==='q'&&chapter==='free'&&!dOpen&&!inputLock&&!e.repeat)useSelected();
  if(k==='escape'){toggleInv(false);toggleTasks(false);toggleMap(false);}
  if(/^[1-9]$/.test(k)&&chapter==='free'){selSlot=+k-1;drawHotbar();const s=INV[selSlot];if(s)actionbar(ITEMS[s.id].name);}
  if(k.startsWith('arrow'))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
// touch screens get the joystick; a laptop or PC (mouse and keyboard) does not, until the screen is touched
{const touch=('ontouchstart' in window)||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('desk',!touch);
  addEventListener('touchstart',()=>document.body.classList.remove('desk'),{once:true,passive:true});}
const joy=$('joy'),knob=$('knob');let jv={x:0,y:0},jid=null;
function moveJ(e){const r=joy.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const R=r.width/2-22,l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l;}jv={x:dx/R,y:dy/R};knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;}
joy.addEventListener('pointerdown',e=>{audioOn();jid=e.pointerId;joy.setPointerCapture(jid);moveJ(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)moveJ(e);});
const endJ=e=>{if(e.pointerId===jid){jid=null;jv={x:0,y:0};knob.style.transform='translate(-50%,-50%)';}};
joy.addEventListener('pointerup',endJ);joy.addEventListener('pointercancel',endJ);
// ======================================================================
// MAIN MENU: a little blocky Earth turning in space, a cruise ship sailing round it, a satellite, stars
// ======================================================================
const MENU=(()=>{const sc=new THREE.Scene();sc.background=new THREE.Color(0x050916);
  const cam=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,0.1,1400);
  sc.add(new THREE.HemisphereLight(0xb9ccff,0x1b2440,0.55));
  const key=new THREE.DirectionalLight(0xfff1de,1.15);key.position.set(20,12,16);sc.add(key);
  const rim=new THREE.DirectionalLight(0x6fb6ff,0.6);rim.position.set(-16,6,-12);sc.add(rim);
  const R=11,tilt=new THREE.Group(),earth=new THREE.Group();tilt.rotation.z=0.3;tilt.rotation.x=-0.42;tilt.add(earth);sc.add(tilt);tilt.position.set(0,-1.6,0);   // tipped so Antarctica peeks out at the bottom
  // continents: soft blobs on the sphere, a clear ocean lane for the ship, ice at both poles
  const BL=[[0.55,0.45,0.70,0.62],[-0.62,0.35,0.70,0.55],[0.15,0.10,-0.98,0.55],[-0.85,-0.30,-0.40,0.50],[0.90,-0.25,-0.35,0.46],[0.30,0.80,-0.52,0.42],[-0.30,-0.55,0.78,0.40],[0.70,0.10,0.10,0.32],[-0.2,0.5,0.2,0.3]]
    .map(([x,y,z,r])=>[new THREE.Vector3(x,y,z).normalize(),Math.cos(r)]);
  const LANE=new THREE.Vector3(0.22,1,0.12).normalize();
  const landAt=d=>{let v=-1;for(const [c,cr] of BL)v=Math.max(v,(d.dot(c)-cr)/(1-cr));v+=0.18*Math.sin(d.x*7.3+1.1)*Math.sin(d.y*6.1+0.4)*Math.sin(d.z*8.2+2.0);if(Math.abs(d.dot(LANE))<0.12)v=Math.min(v,-0.3);return v;};
  const cells=[],v=new THREE.Vector3();
  for(let i=-R-2;i<=R+2;i++)for(let j=-R-2;j<=R+2;j++)for(let k=-R-2;k<=R+2;k++){const d=Math.hypot(i,j,k);if(d<R-1.7||d>R+1.6)continue;v.set(i,j,k).divideScalar(d||1);
    const L=landAt(v),pole=v.y>0.9||v.y<-0.72;let col;
    if(L>0){if(d>R+0.6&&L<0.5)continue;if(d>R+0.6){col=L>0.75?0xffffff:0x8a8f99;}else if(pole)col=0xeef6ff;else if(L<0.08)col=0xe9d8a6;else col=((i+j*3+k*7)&3)?0x4caf50:0x3d9142;
      if(!pole&&L>0.25&&Math.abs(v.y)<0.3&&BL[0][0].dot(v)<0.5&&((i*3+k)&1))col=L>0.4?0xd9b36a:col;}
    else{if(d>R-0.3)continue;col=pole?0xe3f1ff:(L>-0.16?0x3a86ff:0x1f5fbf);}
    cells.push([i,j,k,col]);}
  const im=new THREE.InstancedMesh(UBOX,new THREE.MeshLambertMaterial(),cells.length),ol=new THREE.InstancedMesh(UBOX,new THREE.MeshBasicMaterial({color:0x0a1430,side:THREE.BackSide}),cells.length);
  const m4=new THREE.Matrix4(),cc=new THREE.Color();
  cells.forEach(([i,j,k,c],n)=>{m4.makeTranslation(i,j,k);im.setMatrixAt(n,m4);cc.setHex(c);const sh=0.92+((i*7+j*13+k*3)&7)*0.018;cc.multiplyScalar(sh);im.setColorAt(n,cc);m4.makeScale(1.07,1.07,1.07).setPosition(i,j,k);ol.setMatrixAt(n,m4);});
  earth.add(im,ol);
  // a soft blue glow round the planet
  const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,70,128,128,128);
    g.addColorStop(0,'rgba(120,190,255,.55)');g.addColorStop(0.55,'rgba(90,160,255,.22)');g.addColorStop(1,'rgba(60,120,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(R*3.0,R*3.0,1);s.renderOrder=-1;return s;})();
  tilt.add(halo);
  // clouds drift a little faster than the ground
  const clouds=new THREE.Group();tilt.add(clouds);const cl=[];
  for(let n=0;n<11;n++){const d=new THREE.Vector3(Math.sin(n*2.39)*Math.cos(n*1.3),Math.cos(n*1.7)*0.8,Math.cos(n*2.39)).normalize(),g=new THREE.Group();
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d);g.quaternion.copy(q);g.position.copy(d).multiplyScalar(R+1.25);
    const parts=2+(n%3);for(let p=0;p<parts;p++)cl.push([1.1+((n+p)%3)*0.45,0.3,0.8+(p%2)*0.45,0xffffff,(p-parts/2)*0.75,(p%2)*0.12,((p*5+n)%3-1)*0.4]);
    const m=mergeBoxes(cl.splice(0));m.material.transparent=true;m.material.opacity=0.92;m.castShadow=false;g.add(m);clouds.add(g);}
  // the Earth Voyager, sailing round the planet on the ocean lane
  const ship=new THREE.Group();earth.add(ship);
  {const s=mergeBoxes([[1.9,0.42,0.7,0xffffff,0,0,0],[1.92,0.12,0.72,0xe4572e,0,-0.16,0],[0.5,0.36,0.5,0xffffff,0.95,0,0,0.7],[1.1,0.32,0.56,0xf4f8fc,-0.15,0.36,0],[0.7,0.24,0.5,0xf4f8fc,-0.2,0.64,0],[0.26,0.46,0.26,0xf2b134,-0.45,0.86,0],[0.28,0.08,0.28,0x2b2b33,-0.45,1.1,0],
     [0.06,0.12,0.6,0x7fc8f8,0.4,0.38,0],[1.0,0.06,0.74,0x3a86ff,-0.1,0.2,0]]);s.castShadow=false;s.scale.setScalar(1.15);ship.add(s);
   const wk=[];for(let i=0;i<5;i++)wk.push([0.5+i*0.25,0.06,0.3+i*0.22,0xffffff,-1.2-i*0.55,-0.2,0]);const w=mergeBoxes(wk);w.material.transparent=true;w.material.opacity=0.85;ship.add(w);}
  const lu=new THREE.Vector3(1,0,0).cross(LANE).normalize(),lv=LANE.clone().cross(lu).normalize();
  // a satellite on a tilted orbit
  const sat=new THREE.Group();sc.add(sat);
  {const b=mergeBoxes([[0.9,0.9,1.2,0xe8b84a,0,0,0],[0.92,0.1,1.22,0xb98b2e,0,0.3,0],[0.92,0.1,1.22,0xb98b2e,0,-0.3,0],[0.9,0.08,0.08,0x9aa3ad,0.9,0,0],[0.9,0.08,0.08,0x9aa3ad,-0.9,0,0],
     [2.2,0.06,0.95,0x1f3b6f,2.4,0,0],[2.2,0.06,0.95,0x1f3b6f,-2.4,0,0],[0.06,0.07,0.97,0x7fc8f8,1.85,0,0],[0.06,0.07,0.97,0x7fc8f8,2.4,0,0],[0.06,0.07,0.97,0x7fc8f8,2.95,0,0],[0.06,0.07,0.97,0x7fc8f8,-1.85,0,0],[0.06,0.07,0.97,0x7fc8f8,-2.4,0,0],[0.06,0.07,0.97,0x7fc8f8,-2.95,0,0],
     [0.12,0.5,0.12,0x9aa3ad,0,0.7,0],[0.7,0.1,0.7,0xf4f8fc,0,1.0,0],[0.08,0.3,0.08,0xe4572e,0,1.2,0]]);b.castShadow=false;sat.add(b);sat.scale.setScalar(0.85);}
  // stars: a field of tiny dots and some big cartoon stars like in the drawing
  const stars=(n,sz,op)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,r=380,s=Math.sqrt(1-u*u);p.set([Math.cos(a)*s*r,u*r,Math.sin(a)*s*r-120],i*3);}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:sz,sizeAttenuation:false,transparent:true,opacity:op,depthWrite:false}));sc.add(m);return m;};
  const dots=stars(900,1.6,0.85),twink=stars(160,2.8,0.9);
  const starTex=(col)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.beginPath();for(let i=0;i<10;i++){const r=i%2?12:29,a=-Math.PI/2+i*Math.PI/5;x.lineTo(32+Math.cos(a)*r,33+Math.sin(a)*r);}x.closePath();
    x.fillStyle=col;x.fill();x.lineWidth=4;x.strokeStyle='rgba(10,20,48,.85)';x.stroke();const t=new THREE.CanvasTexture(c);return t;};
  const ST=[starTex('#7f9bff'),starTex('#ffe27a'),starTex('#b8ecff')],big=[];
  [[-24,9],[-21,-4],[22,11],[25,-1],[19,-11],[-26,16],[27,15],[-15,17],[8,18],[-27,-13],[14,-17]].forEach(([x,y],i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ST[i%3],transparent:true,depthWrite:false}));s.position.set(x,y,-18-(i%3)*6);const sz=1.4+(i%4)*0.35;s.scale.set(sz,sz,1);s.userData={sz,ph:i*1.7};sc.add(s);big.push(s);});
  let t=0,shipA=0.6,satA=2.6;
  function frame(dt){t+=dt;earth.rotation.y+=dt*0.07;clouds.rotation.y+=dt*0.095;
    shipA+=dt*0.16;const up=lu.clone().multiplyScalar(Math.cos(shipA)).addScaledVector(lv,Math.sin(shipA)),fw=lv.clone().multiplyScalar(Math.cos(shipA)).addScaledVector(lu,-Math.sin(shipA)),sd=fw.clone().cross(up);
    ship.position.copy(up).multiplyScalar(R+0.45+Math.sin(t*2)*0.04);ship.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fw,up,sd));
    satA+=dt*0.11;sat.position.set(Math.cos(satA)*(R+6.5),Math.sin(satA)*(R+6.5)*0.42-1.6+Math.sin(satA)*2.2,Math.sin(satA)*(R+6.5)*0.75);sat.rotation.set(0.3,t*0.25,0.5+Math.sin(t*0.3)*0.1);
    twink.material.opacity=0.55+0.4*Math.sin(t*1.7);big.forEach(s=>{const k=1+0.12*Math.sin(t*2.2+s.userData.ph);s.scale.set(s.userData.sz*k,s.userData.sz*k,1);s.material.rotation=Math.sin(t*0.6+s.userData.ph)*0.15;});
    const asp=innerWidth/innerHeight,D=44/Math.min(1,asp*1.08);cam.aspect=asp;cam.fov=40;cam.updateProjectionMatrix();
    cam.position.set(Math.sin(t*0.13)*0.8,0.6+Math.sin(t*0.17)*0.3,D);cam.lookAt(0,asp<1?-0.6:0.2,0);}
  return {scene:sc,cam,frame,paused:false,back:'play',started:false};})();

// ---------- voice lines: drop recordings into the voice folder and they play with the matching line ----------
const VOICE={a:null,miss:new Set(),skip:null};
// voice(id): play voice/<id>.mp3 (or .m4a / .wav). With done: call it when the line has finished (or after minMs if there is no recording)
function voice(id,done,minMs=0,onStart){stopVoice();let fired=false;const fin=()=>{if(fired)return;fired=true;VOICE.skip=null;done&&done();};
  if(!id||SET.voice<=0||VOICE.miss.has(id)){if(done)setTimeout(fin,minMs);return;}
  const exts=['mp3','m4a','wav'],a=new Audio();let i=0;VOICE.a=a;a.volume=Math.min(1,SET.voice);
  const next=()=>{if(VOICE.a!==a)return;if(i>=exts.length){VOICE.miss.add(id);if(done)setTimeout(fin,minMs);return;}a.src='voice/'+id+'.'+exts[i++];a.play().catch(()=>{});};
  a.addEventListener('error',next);
  if(done){a.addEventListener('playing',()=>{VOICE.skip=fin;onStart&&onStart();},{once:true});a.addEventListener('ended',()=>setTimeout(fin,120));setTimeout(fin,15000);}
  next();}
function stopVoice(){if(VOICE.a){try{VOICE.a.pause();}catch(e){}VOICE.a=null;}}
// the player's own lines: voice/girl_<line>.mp3 for the girl voyager, voice/boy_<line>.mp3 for the boy (the silhouette stays silent)
const pvPrefix=()=>CFG.body==='girl'?'girl_':CFG.body==='boy'?'boy_':null;
function pVoice(key,done,minMs=0,onStart){const p=pvPrefix();if(!p){if(done)setTimeout(done,minMs);return;}voice(p+key,done,minMs,onStart);}

// ---------- credits (edit credits.json to add the voice cast's names) ----------
let CREDITS={title:'Earth Voyagers: Antarctica',sections:[
  {heading:'Created by',names:['MocaCad']},
  {heading:'Voice cast',names:['The voyager (girl): coming soon','The Captain: coming soon','The Elder: coming soon','The Great Emperor: coming soon','Fin: coming soon','Bram: coming soon','Nora: coming soon']},
  {heading:'Made for',names:['The Earth Foundation (TEF) community'],logos:['img/globe-turquoise.png','img/earth-foundation-teal.png']},
  {heading:'Secret party song',names:['Disco, Disco! Party, Party! (Wrecked Reality Prog Remix) by Discoparty Brothers']},
  {heading:'3D models',names:['KayKit by Kay Lousberg (CC0)','Quaternius (CC0)']},
  {heading:'Engine and font',names:['three.js (MIT licence)','Pixelify Sans (SIL Open Font Licence)']},
  {heading:'Code help',names:['Claude by Anthropic']}]};
fetch('credits.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.sections))CREDITS=j;}).catch(()=>{});

// ---------- menu screens ----------
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let creatorMode='first';
const MI=()=>[...document.querySelectorAll('#mList button:not([hidden])')];
function mSel(b){MI().forEach(x=>x.classList.toggle('on',x===b));}
function openMenu(paused){if(paused){MENU.paused=true;MENU.back=stage;saveGame();}hideYou();stopVoice();closePanel();closeRegions();fitSig='';setStage('menu');const sv=loadSave();$('mStartT').textContent=MENU.paused||sv?'CONTINUE':'START';$('mNew').hidden=!(MENU.paused||sv||MENU.started);
  $('mDev').hidden=!DEV.on;mSel(MI()[0]);setTimeout(()=>MI()[0].focus(),30);}
function closePanel(){$('mPanel').hidden=true;$('menu').classList.remove('panel');}
function panel(title,html){$('mpT').textContent=title;$('mpB').innerHTML=html;$('mPanel').hidden=false;$('menu').classList.add('panel');$('mpB').scrollTop=0;setTimeout(()=>$('mpBack').focus(),30);}
function startGame(){MENU.started=true;ss.set('ev_live','1');lastCP=null;startIntro();}
function menuChoose(k){audioOn();clickSnd();
  if(k==='start'){if(MENU.paused){MENU.paused=false;setStage(MENU.back);$('c').focus();return;}
    const sv=loadSave();if(sv){resumeSave(sv);return;}   // CONTINUE carries straight on
    openRegions();}   // a new game: pick a region first (see p65b_regions)
  else if(k==='new')openRegions();   // START AGAIN: pick a region, then PLAY asks before wiping the save
  else if(k==='ward'){creatorMode='menu';returnToPlay=false;wardYaw=player.rotation.y;wardCam=null;$('sail').textContent='Done';setStage('creator');}
  else if(k==='opts')drawOptions();
  else if(k==='credits')panel('Credits','<div class="crd">'+'<h3 class="ct">'+esc(CREDITS.title||'')+'</h3>'+CREDITS.sections.map(s=>`<h4>${esc(s.heading)}</h4>`+(s.names||[]).map(n=>`<p>${esc(n)}</p>`).join('')+(Array.isArray(s.logos)&&s.logos.length?'<div class="crl">'+s.logos.map(l=>`<img src="${esc(l)}" alt="">`).join('')+'</div>':'')).join('')+'</div>');
  else if(k==='dev')toggleDev(true);}
// Region 1 (Antarctica): carry on from the save, or make your voyager the first time, then set sail
// Region 1 (Antarctica): a brand-new voyage. If there is a saved one, ask first (returns false if you say no)
function playRegion1(){if(MENU.started||loadSave()){if(!confirm('Start a new voyage from the very beginning? Your saved progress will be lost.'))return false;
    MENU.wiping=true;clearSave();if(MENU.started){ss.set('ev_new','1');location.reload();return;}MENU.wiping=false;}
  if(!store.get('ev_cfg')){creatorMode='first';$('sail').textContent='Set sail';setStage('creator');return;}startGame();}
function clickSnd(){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(880,t+0.04);g.gain.setValueAtTime(0.05,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);o.connect(g);g.connect(acOut());o.start(t);o.stop(t+0.13);}catch(e){}}
const LEVELS=[['0','Off'],['0.5','Low'],['1','Full']];
function drawOptions(){const row=(k,l,opts)=>`<h4>${l}</h4><div class="row">`+opts.map(([v,t])=>`<button type="button" class="chip" data-set="${k}" data-v="${v}" aria-pressed="${String(SET[k])===v}">${t}</button>`).join('')+'</div>';
  panel('Options',`<h4>Graphics</h4><div class="row"><button type="button" class="chip" data-gfx="low" aria-pressed="${LITE}">Low (faster)</button><button type="button" class="chip" data-gfx="high" aria-pressed="${!LITE}">High (prettier)</button></div>`+
    row('sfx','Sound effects',LEVELS)+row('music','Music',LEVELS)+row('voice','Voices',LEVELS)+row('film','Film look (grain and vignette)',[['true','On'],['false','Off']])+
    '<p class="sub">Voices play when your friends\' recordings are in the voice folder.</p>');}
$('mpB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.gfx){const want=b.dataset.gfx;if((want==='low')===LITE)return;if(MENU.started&&!confirm('Changing the graphics reloads the game. You will carry on from your last save. Change it anyway?'))return;saveGame();window.__gfx.set(want);const u=new URL(location.href);u.searchParams.set('gfx',want);u.searchParams.delete('start');location.href=u.toString();return;}
  if(b.dataset.set){const k=b.dataset.set,v=b.dataset.v;SET[k]=k==='film'?v==='true':+v;saveSet();applySet();clickSnd();drawOptions();}});
function applySet(){if(acMaster)acMaster.gain.value=SET.sfx;if(typeof DSONG!=='undefined')DSONG.volume=Math.min(1,0.85*SET.music);if(VOICE.a)VOICE.a.volume=Math.min(1,SET.voice);document.body.classList.toggle('nofilm',!SET.film);}
applySet();
$('mpBack').addEventListener('click',()=>{closePanel();clickSnd();(MI().find(b=>b.classList.contains('on'))||MI()[0]).focus();});
$('mList').addEventListener('click',e=>{const b=e.target.closest('button');if(b){mSel(b);menuChoose(b.dataset.m);}});
$('mList').addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b)mSel(b);});
$('mList').addEventListener('focusin',e=>{const b=e.target.closest('button');if(b)mSel(b);});
addEventListener('keydown',e=>{if(stage!=='menu')return;if(RG.open){rgKey(e);return;}if(!$('mPanel').hidden){if(e.key==='Escape'){e.preventDefault();$('mpBack').click();}return;}
  const L=MI(),i=L.findIndex(b=>b.classList.contains('on'));
  if(e.key==='ArrowDown'||e.key==='s'){e.preventDefault();const b=L[(i+1)%L.length];mSel(b);b.focus();}
  else if(e.key==='ArrowUp'||e.key==='w'){e.preventDefault();const b=L[(i-1+L.length)%L.length];mSel(b);b.focus();}
  else if(e.key==='Escape'&&MENU.paused){e.preventDefault();menuChoose('start');}});
// the in-game Menu button pauses the voyage
$('menuBtn').addEventListener('click',e=>{e.stopPropagation();if(stage!=='play'||inputLock||cut||dOpen)return;openMenu(true);});
// keep your character between visits
const saveCfg=()=>store.set('ev_cfg',JSON.stringify(CFG));
{try{const c=JSON.parse(store.get('ev_cfg')||'null');if(c&&typeof c==='object'){Object.assign(CFG,c);if(!Array.isArray(CFG.acc))CFG.acc=[];buildPlayer();drawOpts();}}catch(e){}}

// ======================================================================
// SAVING: your voyage is saved on this device. The story saves at checkpoints
// (the start, waking in the snow, the ice slide, the Emperor's igloo); in the valley
// your tasks, bag, pins and where you stand are saved every few seconds.
// Reloading the page carries on straight away; a new visit shows CONTINUE on the menu.
// ======================================================================
const CP_OF={dock:'start',wake:'wake',flee:'wake',arch:'wake',slide:'slide',trail:'slide',valley:'igloo',iglooCine:'igloo',free:'free'};
const ss={get(k){try{return sessionStorage.getItem(k);}catch(e){return null;}},set(k,v){try{sessionStorage.setItem(k,v);}catch(e){}},del(k){try{sessionStorage.removeItem(k);}catch(e){}}};
function loadSave(){try{const s=JSON.parse(store.get('ev_save')||'null');return s&&s.v===1&&s.cp?s:null;}catch(e){return null;}}
function clearSave(){store.set('ev_save','');}
let saveT=3,lastCP=null;
function saveGame(){if(!MENU.started||MENU.wiping)return;const cp=stage==='intro'?'start':CP_OF[chapter];if(!cp)return;const sv={v:1,cp,t:Date.now()};
  if(cp==='free'){const q=swimming?lastLand:player.position;
    sv.free={tasks:TASKS.map(t=>({id:t.id,state:t.state,got:t.got,stage:t.stage||''})),inv:INV.map(s=>s?{id:s.id,n:s.n}:null),sel:selSlot,
      taken:PICK.map((o,i)=>o.taken?i:-1).filter(i=>i>=0),pins:PINS.map(p=>({key:p.key,n:p.n,p:p.p})),story:storyDone,pos:[+q.x.toFixed(2),+q.z.toFixed(2),+player.rotation.y.toFixed(2)],quests:questSave(),epi:EPI.k===4?3:EPI.k,eco:ecoSave()};}
  store.set('ev_save',JSON.stringify(sv));lastCP=cp;ss.set('ev_live','1');}
function tickSave(dt){if(!MENU.started||(stage!=='play'&&stage!=='intro'))return;const cp=stage==='intro'?'start':CP_OF[chapter];
  if(cp&&cp!==lastCP){saveGame();return;}if(cp==='free'){saveT-=dt;if(saveT<=0){saveT=3;saveGame();}}}
addEventListener('pagehide',saveGame);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame();});
// put a saved game back
function applyFree(f){
  for(const s of f.tasks||[]){const t=T(s.id);if(!t)continue;if(['locked','active','done'].includes(s.state))t.state=s.state;t.got=Math.max(0,Math.min(t.need,s.got|0));t.stage=s.stage||undefined;}
  INV.fill(null);(f.inv||[]).forEach((s,i)=>{if(s&&ITEMS[s.id]&&i<INV.length)INV[i]={id:s.id,n:Math.max(1,Math.min(64,s.n|0))};});selSlot=Math.max(0,Math.min(8,f.sel|0));
  for(const i of f.taken||[]){const o=PICK[i];if(o){o.taken=true;o.g.visible=false;}}
  if(T('pond').got>=5&&!farPiece.taken)farPiece.g.visible=true;
  if(T('bram').state==='done')fixWindbreak();
  for(const k in NPC)if(T(k)&&T(k).state!=='locked')swapMark(NPC[k],null);
  PINS.length=0;(f.pins||[]).slice(0,MAXPINS).forEach(p=>{if(p&&Array.isArray(p.p))PINS.push({key:p.key==='mark'?'mark':'custom',n:String(p.n||'Your pin'),p:[+p.p[0]||0,+p.p[1]||0]});});
  storyDone=!!f.story;EPI.k=storyDone?(f.epi!=null?Math.min(5,f.epi|0):1):0;ecoLoad(f.eco);epiRestore();questLoad(f.quests||{});
  if(storyDone){eMark.visible=false;setObj(questObj()||'Explore the valley');}
  else if(TASKS.every(t=>t.state==='done')){eMark.material=emote('!','#ffcf3a').material;eMark.visible=true;setObj('Go back and talk to the Elder');}
  else refreshObj();
  if(Array.isArray(f.pos)){const [x,z,ry]=f.pos;if(isFinite(x)&&isFinite(z)){player.position.set(x,standY(x,z),z);player.rotation.y=+ry||0;camYaw=player.rotation.y;lastLand.copy(player.position);camPos.set(x-Math.sin(camYaw)*5.4,player.position.y+4.3,z-Math.cos(camYaw)*5.4);}}
  drawHotbar();drawTasks();}
function resumeSave(sv){MENU.started=true;ss.set('ev_live','1');QUIET=true;lastCP=sv.cp;
  try{if(sv.cp==='wake')startWake();else if(sv.cp==='slide'||sv.cp==='igloo')jumpTo(sv.cp);else if(sv.cp==='free'){jumpTo('free');applyFree(sv.free||{});}else startIntro();}
  finally{setTimeout(()=>{QUIET=false;},2600);}}

// ======================================================================
// REGIONS: START opens a region select screen. Each region is a card; the next one peeks in from the side.
// To add a region later: add an entry to REGIONS (ready:true once it can be played) and give it a play().
// ======================================================================
const REGIONS=[
  {title:'The Snow Areas',place:'Antarctica \u00b7 Chapter 1',blurb:'Emperor penguins, sea ice, and a little town hidden in a frozen valley.',theme:'snow',ready:true,play:()=>playRegion1()},
  {title:'The Forest Areas',place:'Canada & Europe',theme:'forest'},
  {title:'The Tropical Areas',place:'Near the equator',theme:'tropical'},
  {title:'The Desert Areas',place:'Hot, dry lands',theme:'desert'}
];
// colours, the shape along the top of the card, and what floats across it
const RTHEME={
  snow:{logo:'globe-turquoise',bg:'linear-gradient(180deg,#d9f0ff 0%,#8cc0ee 48%,#3f7cc6 100%)',cap:'#fbfdff',capT:'#14305c',edge:'drips',fx:'snow',glow:'rgba(150,210,255,.35)'},
  forest:{logo:'globe-white',bg:'linear-gradient(180deg,#d4ecc0 0%,#6faa5c 48%,#2c5a33 100%)',cap:'#2f6e38',capT:'#fff2c4',edge:'leaf',fx:'autumn',glow:'rgba(170,230,120,.3)'},
  tropical:{logo:'globe-white',bg:'linear-gradient(180deg,#c4f6ff 0%,#3cc6b6 50%,#11806a 100%)',cap:'#3fbf4f',capT:'#0e3014',edge:'fronds',fx:'tropic',glow:'rgba(90,255,200,.3)'},
  desert:{logo:'globe-turquoise',bg:'linear-gradient(180deg,#ffe9b0 0%,#f2aa5c 55%,#c4673a 100%)',cap:'#f3d48e',capT:'#6b3a12',edge:'wave',fx:'sand',glow:'rgba(255,200,120,.32)'}
};
// the shape along the top of each card (an SVG path in a 600 x 100 box)
function rgEdge(kind){let r=7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;let d='M0,0 H600 ';
  if(kind==='drips'){d+='V46 ';for(let x=600;x>0;){const w=26+rnd()*40,deep=rnd()<0.42;const nx=Math.max(0,x-w);
      if(deep){const m=(x+nx)/2,h=62+rnd()*30;d+=`C${x-4},${50+rnd()*6} ${m+9},${h} ${m},${h} C${m-9},${h} ${nx+4},${50+rnd()*6} ${nx},${46+rnd()*8} `;}
      else d+=`Q${(x+nx)/2},${54+rnd()*10} ${nx},${44+rnd()*8} `;x=nx;}}
  else if(kind==='wave'){d+='V52 ';for(let x=600;x>0;x-=50)d+=`Q${x-25},${70} ${x-50},52 `;}
  else if(kind==='leaf'){d+='V48 ';for(let x=600;x>0;x-=38)d+=`A19,17 0 0 1 ${x-38},48 `;}
  else if(kind==='fronds'){d+='V44 ';for(let x=600;x>0;){const w=30+rnd()*26,nx=Math.max(0,x-w),m=(x+nx)/2;d+=`Q${x-2},${60+rnd()*8} ${m},${72+rnd()*20} Q${nx+2},${58+rnd()*8} ${nx},${44+rnd()*6} `;x=nx;}}
  else{d+='V40 ';let x=600;while(x>0){const w=34+rnd()*40,h=40+rnd()*46;d+=`V${h} H${Math.max(0,x-w)} `;x-=w;}d+='V40 ';}
  return d+'V0 Z';}
const LOCK_SVG='<svg viewBox="0 0 20 24" aria-hidden="true"><rect x="2" y="10" width="16" height="13" rx="2" fill="#ffd94a" stroke="#0b0e24" stroke-width="2"/><path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#0b0e24" stroke-width="3"/><path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#ffd94a" stroke-width="1.4"/></svg>';
const CP_NAME={start:'Aboard the ship',wake:'Lost in the snow',slide:'The slide',igloo:"The Emperor's igloo",free:'The valley town'};
const RG={open:false,i:0,raf:0,fx:[],last:0,sx:null};
function rgSaveLine(){const sv=loadSave();if(!sv)return '';let s='Saved: '+(CP_NAME[sv.cp]||'your voyage');
  if(sv.free&&sv.free.tasks){const d=sv.free.tasks.filter(t=>t.state==='done').length;s+=` \u00b7 ${d} of ${sv.free.tasks.length} tasks done`;}return s;}
function rgBuild(){const tr=$('rgTrack');
  tr.innerHTML=REGIONS.map((r,i)=>{const T=RTHEME[r.theme]||RTHEME.snow;
    return `<div class="rgCard${r.ready?'':' locked'}" data-i="${i}" style="--bg:${T.bg};--capT:${T.capT};--glow:${T.glow}" aria-label="Region ${i+1}: ${esc(r.title)}${r.ready?'':' (coming soon)'}">
      <canvas class="rgFx"></canvas>
      <svg class="rgCap" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true"><path d="${rgEdge(T.edge)}" fill="${T.cap}" stroke="#0b0e24" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
      <div class="rgIn">
        <div class="rgNum">REGION #${i+1}</div>
        <div class="rgBody"><h2 class="rgT">${esc(r.title.toUpperCase())}</h2><div class="rgP">${esc(r.place)}</div>
          <p class="rgB">${esc(r.blurb||'Under development: this region opens in a future update.')}</p></div>
        <div class="rgFoot">${r.ready?`<button type="button" class="big rgGo" data-go="${i}">PLAY &#9654;</button>`:`<div class="rgLock">${LOCK_SVG}COMING SOON</div>`}</div>
      </div>
      <img class="rgG" src="img/${T.logo||'globe-white'}.png" alt="">
    </div>`;}).join('');
  $('rgDots').innerHTML=REGIONS.map((r,i)=>`<span class="rgDot${r.ready?'':' lk'}" data-i="${i}"></span>`).join('');
  RG.fx=[...tr.querySelectorAll('.rgFx')].map((cv,i)=>({cv,kind:(RTHEME[REGIONS[i].theme]||RTHEME.snow).fx,p:null,w:0,h:0}));}
function rgShow(i){RG.i=Math.max(0,Math.min(REGIONS.length-1,i));
  document.querySelectorAll('.rgCard').forEach(c=>{const k=+c.dataset.i,d=k-RG.i;c.classList.toggle('cur',d===0);c.classList.toggle('next',d===1);c.classList.toggle('prev',d===-1);c.classList.toggle('farR',d>1);c.classList.toggle('farL',d<-1);c.setAttribute('aria-hidden',d!==0);c.inert=d!==0;c.querySelectorAll('button').forEach(x=>x.tabIndex=d===0?0:-1);});
  document.querySelectorAll('.rgDot').forEach(d=>d.classList.toggle('on',+d.dataset.i===RG.i));
  rgFit();$('rgPrev').disabled=RG.i===0;$('rgNext').disabled=RG.i===REGIONS.length-1;
  const go=document.querySelector('.rgCard.cur .rgGo');if(go)setTimeout(()=>go.focus({preventScroll:true}),40);else{const a=document.activeElement;if(a&&a.closest&&a.closest('.rgCard'))a.blur();$('regions').focus({preventScroll:true});}}
function openRegions(){rgBuild();RG.open=true;$('regions').hidden=false;$('menu').classList.add('reg');rgFur();rgShow(0);RG.last=performance.now();cancelAnimationFrame(RG.raf);RG.raf=requestAnimationFrame(rgTick);}
function closeRegions(){if(!RG.open)return;RG.open=false;cancelAnimationFrame(RG.raf);$('regions').hidden=true;$('menu').classList.remove('reg');const b=MI()[0];if(b){mSel(b);b.focus();}}
function rgPlay(i){const r=REGIONS[i];if(!r)return;if(!r.ready){const c=document.querySelector(`.rgCard[data-i="${i}"] .rgLock`);if(c){c.animate([{transform:'none'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:260});}return;}
  clickSnd();if(r.play()===false)return;RG.open=false;cancelAnimationFrame(RG.raf);$('regions').hidden=true;$('menu').classList.remove('reg');}
function rgKey(e){const k=e.key;
  if(k==='ArrowRight'||k==='d'){e.preventDefault();rgShow(RG.i+1);}
  else if(k==='ArrowLeft'||k==='a'){e.preventDefault();rgShow(RG.i-1);}
  else if(k==='Escape'||k==='Backspace'){e.preventDefault();closeRegions();}
  else if((k==='Enter'||k===' ')&&!(e.target&&e.target.closest&&e.target.closest('button'))){e.preventDefault();rgPlay(RG.i);}}
// the furry dark frame from the sketch: thousands of short dark strokes along the edges of the screen
function rgFur(){const cv=$('rgFur'),dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const T=Math.max(22,Math.min(W,H)*0.07),c=T*0.5;
  x.fillStyle='#03050c';x.fillRect(0,0,W,c);x.fillRect(0,H-c,W,c);x.fillRect(0,0,c,H);x.fillRect(W-c,0,c,H);
  const per=2*(W+H),N=Math.round(per*3.4);x.lineCap='round';
  for(let i=0;i<N;i++){const u=Math.random()*per;let px,py,nx,ny;
    if(u<W){px=u;py=0;nx=0;ny=1;}else if(u<W+H){px=W;py=u-W;nx=-1;ny=0;}else if(u<2*W+H){px=u-W-H;py=H;nx=0;ny=-1;}else{px=0;py=u-2*W-H;nx=1;ny=0;}
    const d=Math.pow(Math.random(),1.7)*T*1.55,sx=px+nx*d,sy=py+ny*d,a=Math.random()*Math.PI*2,l=4+Math.random()*13;
    x.strokeStyle=`rgba(3,5,12,${(0.22+Math.random()*0.55).toFixed(2)})`;x.lineWidth=0.6+Math.random()*0.9;
    x.beginPath();x.moveTo(sx-Math.cos(a)*l/2,sy-Math.sin(a)*l/2);x.lineTo(sx+Math.cos(a)*l/2,sy+Math.sin(a)*l/2);x.stroke();}}
// snowflakes (and bubbles, leaves, rain, city lights) drifting across the card you are looking at
function rgFxStep(f,dt,all){const cv=f.cv,r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
  const W=Math.max(1,Math.round(cv.offsetWidth*dpr)),H=Math.max(1,Math.round(cv.offsetHeight*dpr));
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;f.p=null;}
  const x=cv.getContext('2d');if(!f.p){f.p=[];const n={lights:46,rain:60,leaves:22,bubbles:30,autumn:26,tropic:24,sand:90}[f.kind]||70;
    for(let i=0;i<n;i++)f.p.push({x:Math.random()*W,y:Math.random()*H,s:(0.6+Math.random()*1.4)*dpr,v:0.5+Math.random(),ph:Math.random()*6.3});}
  x.clearRect(0,0,W,H);const k=f.kind,t=performance.now()/1000;
  for(const p of f.p){
    if(k==='snow'){p.y+=dt*(26+p.v*34)*dpr;p.x+=Math.sin(t*1.3+p.ph)*dt*14*dpr;if(p.y>H+6){p.y=-6;p.x=Math.random()*W;}
      const z=Math.round(2+p.s*1.6);x.fillStyle='rgba(255,255,255,.92)';x.fillRect(Math.round(p.x),Math.round(p.y),z,z);x.fillStyle='rgba(20,48,92,.35)';x.fillRect(Math.round(p.x)+1,Math.round(p.y)+z,z,1);}
    else if(k==='bubbles'){p.y-=dt*(20+p.v*30)*dpr;p.x+=Math.sin(t*2+p.ph)*dt*10*dpr;if(p.y<-8){p.y=H+8;p.x=Math.random()*W;}
      x.strokeStyle='rgba(235,252,255,.85)';x.lineWidth=1.4*dpr;x.beginPath();x.arc(p.x,p.y,2+p.s*3,0,7);x.stroke();}
    else if(k==='leaves'){p.y+=dt*(18+p.v*22)*dpr;p.x+=Math.sin(t*1.1+p.ph)*dt*30*dpr;if(p.y>H+8){p.y=-8;p.x=Math.random()*W;}
      x.save();x.translate(p.x,p.y);x.rotate(t*p.v+p.ph);x.fillStyle=p.v>1?'#9be05a':'#3f9e34';x.fillRect(-4*p.s,-2*p.s,8*p.s,4*p.s);x.restore();}
    else if(k==='autumn'||k==='tropic'){p.y+=dt*(16+p.v*20)*dpr;p.x+=Math.sin(t*1.1+p.ph)*dt*34*dpr;if(p.y>H+10){p.y=-10;p.x=Math.random()*W;}
      const col=k==='autumn'?['#e0782a','#c9402a','#f2b632','#a85a1e'][Math.floor(p.ph*0.63)%4]:(p.ph>4.6?'#ff7eb3':p.v>1?'#b8f25a':'#2fa84a');
      x.save();x.translate(p.x,p.y);x.rotate(t*p.v*0.9+p.ph);x.fillStyle=col;const w=(k==='tropic'&&p.ph>4.6?4:8)*p.s,h=4*p.s;x.fillRect(-w/2,-h/2,w,h);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(-w/2,h/2-1,w,1.2*p.s);x.restore();}
    else if(k==='sand'){p.x+=dt*(60+p.v*90)*dpr;p.y+=Math.sin(t*2+p.ph)*dt*8*dpr;if(p.x>W+6){p.x=-6;p.y=H*0.3+Math.random()*H*0.7;}
      const z=Math.max(1,Math.round(p.s*1.3));x.fillStyle=`rgba(255,${226+Math.round(p.ph*4)},170,${(0.45+0.4*Math.sin(p.ph)).toFixed(2)})`;x.fillRect(Math.round(p.x),Math.round(p.y),z*2,z);}
    else if(k==='rain'){p.y+=dt*(220+p.v*120)*dpr;p.x-=dt*40*dpr;if(p.y>H+10){p.y=-10;p.x=Math.random()*W*1.2;}
      x.strokeStyle='rgba(235,248,255,.6)';x.lineWidth=1.2*dpr;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x+3*dpr,p.y-12*dpr);x.stroke();}
    else{const a=0.35+0.65*Math.abs(Math.sin(t*p.v*1.6+p.ph));x.fillStyle=`rgba(255,${200+Math.round(p.ph*8)},120,${a.toFixed(2)})`;const z=Math.round(2+p.s*1.5);x.fillRect(Math.round(p.x),Math.round(p.y*0.6+H*0.38),z,z);}}}
function rgTick(now){if(!RG.open)return;const dt=Math.min(0.05,(now-RG.last)/1000);RG.last=now;
  RG.fx.forEach((f,i)=>{if(Math.abs(i-RG.i)<=1)rgFxStep(f,i===RG.i?dt:0);});RG.raf=requestAnimationFrame(rgTick);}
// clicks, taps and swipes
$('rgBack').addEventListener('click',()=>{clickSnd();closeRegions();});
$('rgPrev').addEventListener('click',()=>{clickSnd();rgShow(RG.i-1);});
$('rgNext').addEventListener('click',()=>{clickSnd();rgShow(RG.i+1);});
$('rgStage').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){rgPlay(+g.dataset.go);return;}
  const c=e.target.closest('.rgCard');if(c&&!c.classList.contains('cur')){clickSnd();rgShow(+c.dataset.i);}});
$('rgStage').addEventListener('pointerdown',e=>{RG.sx=e.clientX;});
$('rgStage').addEventListener('pointerup',e=>{if(RG.sx===null)return;const dx=e.clientX-RG.sx;RG.sx=null;if(Math.abs(dx)>55)rgShow(RG.i+(dx<0?1:-1));});
// keep the main menu tidy at any screen size: the list fits between the title and the logo at the bottom
let fitSig='';
function fitMenu(){const L=$('mList');if(!L||stage!=='menu')return;const B=[...L.querySelectorAll('button')].filter(b=>!b.hidden);
  const hb=$('mHead').getBoundingClientRect(),tf=parseFloat(getComputedStyle($('mTitle')).fontSize)||60,top=hb.bottom+tf*0.16+8;
  const bb=$('mBrand').getBoundingClientRect(),bottom=Math.min(innerHeight-12,bb.top-8),avail=Math.max(120,bottom-top);
  L.style.top=top+'px';L.style.height=avail+'px';let fs=Math.min(44,innerWidth*(innerHeight>innerWidth?0.068:0.04),avail/(B.length*1.55));fs=Math.max(15,fs);
  L.style.fontSize=fs+'px';for(let n=0;n<16&&(L.scrollHeight>avail+1||L.scrollWidth>innerWidth*0.94)&&fs>15;n++){fs-=2;L.style.fontSize=fs+'px';}
  L.style.overflowY=L.scrollHeight>avail+1?'auto':'';}
function fitTick(){if(stage!=='menu'||RG.open)return;const sig=[innerWidth,innerHeight,MI().length,$('mTitle').offsetHeight,$('mBrand').offsetHeight].join();if(sig!==fitSig){fitSig=sig;fitMenu();}}
{const mf=MENU.frame;MENU.frame=dt=>{mf(dt);fitTick();};}
addEventListener('resize',()=>{fitSig='';if(RG.open){rgFur();rgFit();}});
// shrink a card's text until it fits above the PLAY button (big system text sizes or a narrow screen)
function rgFit(){const c=document.querySelector('.rgCard.cur');if(!c)return;const b=c.querySelector('.rgBody'),bl=c.querySelector('.rgB');let k=1;bl.hidden=false;c.style.setProperty('--k',k);
  const over=()=>b.scrollHeight>b.clientHeight+1;while(over()&&k>0.6){k-=0.05;c.style.setProperty('--k',k.toFixed(2));}if(over())bl.hidden=true;}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(RG.open)rgFit();});
// ======================================================================
// DEV TOOLS (secret, only for the game's maker): fly, walk through walls, move things, teleport, jump to a chapter
// To unlock: tap the word EARTH on the main menu 7 times quickly, press Ctrl+Shift+D, or add ?dev=1 to the address.
// It stays unlocked on that device until you press "Lock dev tools".
// ======================================================================
const DEVQ=new URLSearchParams(location.search);let relayDraw=null;   // filled in by the website-only relay code
const DEV={on:store.get('ev_dev')==='1'||DEVQ.get('dev')==='1',fly:false,noclip:false,fast:false,coords:false,vy:0,pick:false,held:null,box:null,layout:{}};
if(DEV.on)store.set('ev_dev','1');
// everything that stands still in the world can be picked up; characters and animals walk by themselves, so they are left out
const DEVSKIP=new Set([player,ship,cap3,elder,giant,BLZ,DGRP,bubble,sky,snow,CABIN,...cubs.map(c=>c.g),pip.g,...Object.values(NPC).map(n=>n.g),...VOY.map(v=>v.g),
  ...PG.map(o=>o.g||o).filter(o=>o&&o.isObject3D),...BIRDS.map(o=>o.g||o.m||o).filter(o=>o&&o.isObject3D),...SEALS.map(o=>o.g||o.m||o).filter(o=>o&&o.isObject3D)]);
const DEVC=[];{const bb=new THREE.Box3(),sz=new THREE.Vector3();
  scene.children.forEach(o=>{if(DEVSKIP.has(o)||o.isLight||o.isInstancedMesh||o.isPoints||o.type==='Sprite')return;bb.setFromObject(o);if(bb.isEmpty())return;bb.getSize(sz);if(Math.max(sz.x,sz.y,sz.z)>28)return;
    o.userData.devKey=[o.position.x,o.position.y,o.position.z].map(v=>Math.round(v*10)).join(',');o.userData.dev0={x:o.position.x,y:o.position.y,z:o.position.z,ry:o.rotation.y};DEVC.push(o);});}
const DEVBYKEY=new Map(DEVC.map(o=>[o.userData.devKey,o]));
// moves saved on this device are put back every time the game loads
try{DEV.layout=JSON.parse(store.get('ev_layout')||'{}')||{};}catch(e){DEV.layout={};}
// moves the game now makes by itself leave their old entries behind: drop any that no longer point at anything
{let gone=0;for(const k in DEV.layout)if(!DEVBYKEY.has(k)){delete DEV.layout[k];gone++;}if(gone)store.set('ev_layout',JSON.stringify(DEV.layout));}
for(const k in DEV.layout){const o=DEVBYKEY.get(k),L=DEV.layout[k];if(o&&L){o.position.set(L.x,L.y,L.z);o.rotation.y=L.ry;}}
const saveLayout=()=>store.set('ev_layout',JSON.stringify(DEV.layout));

const PLACES=()=>{const st=ROOMS.find(R=>R.kind==='station'),q=trailPt(0);return [
  ['Cruise dock',102,DOCK.z],['Voyagers\' hut',HUT.x+5,HUT.z],['Ice arch',13,AZ],['Top of the ice slide',q.x,q.z],['The Great Emperor\'s igloo',IG.x+IGR+5,IG.z],
  ['Town market',PLAZA.x+4,PLAZA.z+4],['Frozen pond',POND.x+POND.r+2,POND.z],['The huddle',HUD.x+13,HUD.z],['Crèche',CRE.x+3,CRE.z],['Chick slide',CSL.top.x+2,CSL.top.z+2],
  ['TEF Field Station',st.door[0],st.door[1]],['The big blue bay',LAKE.meet.x+4,LAKE.meet.z],['Mountain cave',WX.cave.mouth[0],WX.cave.mouth[1]]];};
function devTeleport(x,z){const p=player.position;p.set(x,standY(x,z)+(DEV.fly?2:0),z);lastLand.copy(p);camPos.set(p.x-Math.sin(camYaw)*5.4,p.y+4.3,p.z-Math.cos(camYaw)*5.4);toast('Teleported','You are at '+x.toFixed(0)+', '+z.toFixed(0),'feather');}
const DEVCH1=[['start','The beginning'],['slide','The ice slide'],['igloo',"The Emperor's igloo"],['free','Free play']],
  DEVCH2=[['night','Night in the cabin'],['morning','The next morning'],['bay','The bay: the melting ice'],['quake','The icequake'],['climb','Climbing the icicle'],['top','Top of the icicle'],['bear','The shadow on the cliff'],['station','TEF Station quests']];
function devJump(k){if(!MENU.started&&stage!=='play'){MENU.started=true;toggleDev(false);if(k==='start')startIntro();else jumpTo(k);return;}
  const u=new URL(location.href);u.searchParams.set('start',k);location.href=u.toString();}
function drawDev(){const t=(k,l)=>`<button type="button" class="chip" data-dt="${k}" aria-pressed="${!!DEV[k]}">${l}</button>`;
  $('devB').innerHTML=`<h4>Moving</h4><div class="row">${t('fly','Fly')}${t('noclip','Walk through walls')}${t('fast','Speed x3')}</div>
  <p class="sub">Fly: Space or R goes up, Shift or C goes down (on a tablet use the arrow buttons).</p>
  <h4>Move things</h4><div class="row"><button type="button" class="chip" data-da="pick" aria-pressed="${DEV.pick}">Pick up a thing</button>
   <button type="button" class="chip" data-da="copy">Copy my layout</button><button type="button" class="chip" data-da="resetall">Undo all moves</button></div>
  <p class="sub" id="devPickHint">${DEV.held?'Carrying it: walk to move it, then Drop.':DEV.pick?'Now tap or click the thing you want to move.':'Tap "Pick up a thing", then tap a prop in the world.'}</p>
  <h4>Teleport</h4><div class="row">${PLACES().map(([n],i)=>`<button type="button" class="chip" data-tp="${i}">${esc(n)}</button>`).join('')}</div>
  <h4>Jump to a chapter</h4><p class="sub">Part 1: arriving</p><div class="row">${DEVCH1.map(([k,l])=>`<button type="button" class="chip" data-ch="${k}">${l}</button>`).join('')}</div>
  <p class="sub">Part 2: the melting ice</p><div class="row">${DEVCH2.map(([k,l])=>`<button type="button" class="chip" data-ch="${k}">${l}</button>`).join('')}</div>
  <div id="devLive"></div><div id="devRelay"></div>
  <h4>View</h4><div class="row">${t('coords','Show position')}<button type="button" class="chip" data-da="hud" aria-pressed="${document.body.classList.contains('nohud')}">Hide the HUD</button></div>
  <h4>Dev tools</h4><div class="row"><button type="button" class="chip" data-da="lock">Lock dev tools</button></div>
  <textarea id="devOut" hidden readonly></textarea>`;drawDevLive();if(relayDraw)relayDraw($('devRelay'));}
function toggleDev(on){const o=on==null?$('dev').hidden:on;$('dev').hidden=!o;if(o){drawDev();drawDevLive();}}
function devHold(o){DEV.pick=false;DEV.held={o,dy:o.position.y-standY(o.position.x,o.position.z),ry:o.rotation.y};if(DEV.box)scene.remove(DEV.box);DEV.box=new THREE.BoxHelper(o,0xffd34a);scene.add(DEV.box);
  $('devHeld').hidden=false;document.body.classList.remove('devpick');if(!$('dev').hidden)drawDev();}
function devDrop(save){const H=DEV.held;if(!H)return;if(save){const o=H.o;DEV.layout[o.userData.devKey]={x:+o.position.x.toFixed(2),y:+o.position.y.toFixed(2),z:+o.position.z.toFixed(2),ry:+o.rotation.y.toFixed(3)};saveLayout();toast('Moved','Saved on this device','plank');}
  DEV.held=null;if(DEV.box){scene.remove(DEV.box);DEV.box=null;}$('devHeld').hidden=true;if(!$('dev').hidden)drawDev();}
function devReset(o){const o0=o.userData.dev0;o.position.set(o0.x,o0.y,o0.z);o.rotation.y=o0.ry;delete DEV.layout[o.userData.devKey];saveLayout();}
$('dev').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();audioOn();clickSnd();
  if(b.dataset.dt){const k=b.dataset.dt;DEV[k]=!DEV[k];if(k==='fly'){if(DEV.fly){swimming=false;player.position.y+=1.5;}document.body.classList.toggle('devfly',DEV.fly);}if(k==='coords')$('devXYZ').hidden=!DEV.coords;drawDev();return;}
  if(b.dataset.tp){const [,x,z]=PLACES()[+b.dataset.tp];if(stage!=='play'){toast('Start the game first','Teleporting works while you play','feather');return;}devTeleport(x,z);return;}
  if(b.dataset.ch){devJump(b.dataset.ch);return;}
  const a=b.dataset.da;
  if(a==='pick'){if(stage!=='play'){toast('Start the game first','Then pick up a thing','plank');return;}DEV.pick=!DEV.pick;document.body.classList.toggle('devpick',DEV.pick);if(DEV.pick){toggleDev(false);toast('Pick up a thing','Tap the prop you want to move','plank');}else drawDev();}
  else if(a==='copy'){const out=$('devOut');out.hidden=false;out.value=JSON.stringify(DEV.layout,null,1);out.select();try{navigator.clipboard.writeText(out.value);toast('Copied','Paste it to Claude to make the moves permanent','plank');}catch(err){}}
  else if(a==='resetall'){if(!confirm('Put every moved thing back where it started?'))return;for(const k in DEV.layout){const o=DEVBYKEY.get(k);if(o)devReset(o);}DEV.layout={};saveLayout();drawDev();}
  else if(a==='hud'){document.body.classList.toggle('nohud');drawDev();}
  else if(a==='lock'){store.set('ev_dev','0');DEV.on=false;DEV.fly=DEV.noclip=DEV.fast=false;document.body.classList.remove('devfly','devpick');$('devBtn').hidden=true;$('mDev').hidden=true;toggleDev(false);toast('Dev tools locked','Tap EARTH 7 times on the menu to unlock again','feather');}});
$('devClose').addEventListener('click',e=>{e.stopPropagation();toggleDev(false);});
$('devBtn').addEventListener('click',e=>{e.stopPropagation();toggleDev();});
$('devHeld').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!DEV.held)return;e.stopPropagation();const H=DEV.held;
  if(b.dataset.h==='l')H.ry+=Math.PI/8;else if(b.dataset.h==='r')H.ry-=Math.PI/8;else if(b.dataset.h==='u')H.dy+=0.25;else if(b.dataset.h==='d')H.dy=Math.max(-2,H.dy-0.25);
  else if(b.dataset.h==='drop')devDrop(true);else if(b.dataset.h==='reset'){devReset(H.o);DEV.held=null;if(DEV.box){scene.remove(DEV.box);DEV.box=null;}$('devHeld').hidden=true;}});
// fly buttons for touch screens: hold to go up or down
for(const [id,v] of[['devUp',1],['devDn',-1]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();DEV.vy=v;});for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>{if(DEV.vy===v)DEV.vy=0;});}
// picking: the next tap on the game view chooses the prop under your finger
{const rc=new THREE.Raycaster(),ndc=new THREE.Vector2();
  $('c').addEventListener('pointerdown',e=>{if(!DEV.pick||stage!=='play')return;e.preventDefault();e.stopImmediatePropagation();
    ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);rc.setFromCamera(ndc,camera);const hit=rc.intersectObjects(DEVC,true)[0];
    if(!hit){toast('Nothing to pick up there','Try tapping a prop: a sign, a crate, a lamp, a boat...','plank');return;}let o=hit.object;while(o.parent&&o.parent!==scene)o=o.parent;devHold(o);},true);}
// unlocking: 7 quick taps on EARTH, or Ctrl+Shift+D
{let taps=[];$('mTitle').addEventListener('click',()=>{const n=performance.now();taps=taps.filter(t=>n-t<4000);taps.push(n);
  if(taps.length>=7&&!DEV.on){taps=[];DEV.on=true;store.set('ev_dev','1');$('mDev').hidden=false;$('devBtn').hidden=false;toast('Dev tools unlocked','Open DEV TOOLS from the menu, or the DEV button while you play','feather');}});}
addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='d'){e.preventDefault();if(!DEV.on){DEV.on=true;store.set('ev_dev','1');$('mDev').hidden=false;$('devBtn').hidden=false;}toggleDev();}});
$('devBtn').hidden=!DEV.on;
// called every frame while playing: carry the held prop in front of you, update the position readout
function devTick(dt){const p=player.position;
  if(DEV.held){const H=DEV.held,o=H.o,f=fwdOf(player.rotation.y),x=p.x+f.x*2.8,z=p.z+f.z*2.8;o.position.set(x,standY(x,z)+H.dy,z);o.rotation.y=H.ry;if(DEV.box)DEV.box.update();}
  if(DEV.coords)$('devXYZ').textContent=`x ${p.x.toFixed(1)}  y ${p.y.toFixed(1)}  z ${p.z.toFixed(1)}`;}

// ======================================================================
// LIVE (claude.ai version only): who is playing right now, and the creator's button to reload someone's game.
// Uses the artifact "room". Only the owner (and editors) can send a reload: the platform refuses it from anyone else.
// ======================================================================
const LIVE={room:null,user:null,admin:false,peers:[],names:{},me:null,tag:store.get('ev_tag')||Math.random().toString(36).slice(2,6).toUpperCase(),last:''};
store.set('ev_tag',LIVE.tag);
const PLACE={intro:'On the cruise ship',dock:'At the dock',wake:'Lost in the snow',flee:'Following the chicks',arch:'At the ice arch',slide:'On the ice slide',valley:'In the valley',iglooCine:'Meeting the Emperor',free:'In the valley'};
function livePlace(){if(stage==='menu')return 'On the main menu';if(stage==='creator')return 'In the wardrobe';if(stage==='intro')return 'On the cruise ship';return PLACE[chapter]||'Playing';}
function liveSend(){if(!LIVE.room)return;const st={tag:LIVE.tag,where:livePlace(),look:CFG.body,ver:20},k=JSON.stringify(st);if(k===LIVE.last)return;LIVE.last=k;LIVE.room.presence(st).catch(()=>{});}
function reloadSoon(){const b=$('reloadNote');b.hidden=false;let n=3;const msg=()=>b.textContent=`The game's creator is reloading your game in ${n}... You'll carry on where you were.`;msg();saveGame();
  const iv=setInterval(()=>{n--;if(n<=0){clearInterval(iv);saveGame();location.reload();}else msg();},1000);}
async function liveInit(){try{if(!window.claude||typeof window.claude.use!=='function')return;
  const room=await window.claude.use('room');if(!room)return;LIVE.room=room;
  room.on('reload',m=>{const d=m&&m.data;if(!d||typeof d!=='object')return;if((d.to==='all'&&!m.sameTab)||(LIVE.me&&d.to===LIVE.me))reloadSoon();});
  room.onPeers(ch=>{LIVE.peers=ch.peers;const mine=ch.peers.find(p=>p.sameTab);if(mine)LIVE.me=mine.peer;liveNames();drawDevLive();});
  liveSend();setInterval(liveSend,4000);
  const user=await window.claude.use('user');LIVE.user=user;LIVE.admin=!!(user&&await user.canEdit());drawDevLive();}catch(e){}}
async function liveNames(){const u=LIVE.user;if(!u||!u.profiles)return;const ids=[...new Set(LIVE.peers.map(p=>p.by).filter(Boolean))].filter(id=>!(id in LIVE.names));if(!ids.length)return;
  try{const ps=await u.profiles(ids);for(const id of ids)LIVE.names[id]=(ps&&ps[id]&&ps[id].name)||'';drawDevLive();}catch(e){}}
function drawDevLive(){const el=$('devLive');if(!el||$('dev').hidden)return;
  if(!LIVE.room){el.innerHTML=relayDraw?'':'<h4>Players right now</h4><p class="sub">Reloading other players\u2019 games works in the claude.ai version of the game, for people you shared it with.</p>';return;}
  if(!LIVE.admin){el.innerHTML='<h4>Players right now</h4><p class="sub">Only the game\u2019s creator can reload other players.</p>';return;}
  const others=LIVE.peers.filter(p=>p.kind==='viewer'&&!p.sameTab);
  el.innerHTML=`<h4>Players right now (${others.length})</h4>`+(others.length?'<div class="plist"></div><div class="row"><button type="button" class="chip" data-rl="all">Reload everyone</button></div>':'<p class="sub">Nobody else has the game open right now.</p>')+
    '<p class="sub">Each player\u2019s game reloads after a 3-second warning and carries on from their save. A new version of the game reloads everyone by itself.</p>';
  const L=el.querySelector('.plist');if(L)for(const p of others){const pr=p.presence||{},row=document.createElement('div');row.className='prow';
    const nm=document.createElement('span'),who=(p.by&&LIVE.names[p.by])||('Player '+String(pr.tag||'?').slice(0,6));
    nm.textContent=`${who}${p.isMe?' (your other tab)':''} \u00b7 ${String(pr.where||'').slice(0,40)}${pr.look==='girl'?' \u00b7 girl':pr.look==='boy'?' \u00b7 boy':''}`;
    const b=document.createElement('button');b.type='button';b.className='chip';b.textContent='Reload';b.dataset.rl=p.peer;row.append(nm,b);L.appendChild(row);}}
$('dev').addEventListener('click',e=>{const b=e.target.closest('button[data-rl]');if(!b||!LIVE.room)return;e.stopPropagation();const to=b.dataset.rl;
  if(to==='all'&&!confirm('Reload the game for everyone who has it open? They will start again from the menu.'))return;
  LIVE.room.emit('reload',{to}).then(()=>toast('Reload sent',to==='all'?'Everyone\u2019s game will reload':'Their game will reload','feather')).catch(err=>toast('Could not reload',err&&err.code==='not_permitted'?'Only the creator can do this':'Try again in a moment','feather'));},true);
liveInit();

// ======================================================================
// RELOAD EVERYONE ON THE WEBSITE (GitHub Pages version only; the Claude version uses its own live room instead).
// Every open game listens on a channel at ntfy.sh, a free message relay. The creator's button sends a reload
// signal there, signed with a secret key that only lives on the creator's device; each game checks the
// signature against reload-key.json (the matching public key, uploaded to the repo) and ignores anything else.
// ======================================================================
const RELAY={url:'https://ntfy.sh/earthvoyagers-jeqbd10lzum0v3y034dp',pub:null,pubJwk:null,live:false,sent:0};
const ECDSA={name:'ECDSA',namedCurve:'P-256'},SIGN={name:'ECDSA',hash:'SHA-256'};
const b64e=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))),b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function relayKey(){try{const r=await fetch('reload-key.json',{cache:'no-store'});if(!r.ok)return null;const j=await r.json();if(!j||j.kty!=='EC'||!j.x||!j.y)return null;
  RELAY.pubJwk={kty:'EC',crv:'P-256',x:j.x,y:j.y};return await crypto.subtle.importKey('jwk',{...RELAY.pubJwk,ext:true},ECDSA,false,['verify']);}catch(e){return null;}}
(async()=>{if(!window.crypto||!crypto.subtle||!window.EventSource)return;RELAY.pub=await relayKey();if(!RELAY.pub)return;
  const es=new EventSource(RELAY.url+'/sse');es.onopen=()=>{RELAY.live=true;};
  es.onmessage=async ev=>{try{const m=JSON.parse(ev.data);if(m.event&&m.event!=='message')return;const d=JSON.parse(m.message||'{}');if(d.k!=='reload'||typeof d.sig!=='string')return;
    // the relay's own clock must agree with the time inside the signed message, so an old signal can't be replayed later
    if(!m.time||Math.abs(m.time*1000-d.at)>120000)return;
    const seen=JSON.parse(store.get('ev_rseen')||'[]');if(seen.includes(d.id))return;
    const ok=await crypto.subtle.verify(SIGN,RELAY.pub,b64d(d.sig),new TextEncoder().encode(`reload|${d.to}|${d.at}|${d.id}`));if(!ok)return;
    seen.push(d.id);store.set('ev_rseen',JSON.stringify(seen.slice(-40)));if(d.to==='all'||d.to===LIVE.tag)reloadSoon();}catch(e){}};})();
// the creator's side, inside dev tools
async function relaySend(to){const pj=JSON.parse(store.get('ev_rpriv')||'null');if(!pj)return false;const key=await crypto.subtle.importKey('jwk',pj,ECDSA,false,['sign']);
  const at=Date.now(),id=Math.random().toString(36).slice(2,10);const seen=JSON.parse(store.get('ev_rseen')||'[]');seen.push(id);store.set('ev_rseen',JSON.stringify(seen.slice(-40)));   // so your own game doesn't reload
  const sig=b64e(await crypto.subtle.sign(SIGN,key,new TextEncoder().encode(`reload|${to}|${at}|${id}`)));
  const r=await fetch(RELAY.url,{method:'POST',body:JSON.stringify({k:'reload',to,at,id,sig})});return r.ok;}
async function relaySetup(){const kp=await crypto.subtle.generateKey(ECDSA,true,['sign','verify']);const priv=await crypto.subtle.exportKey('jwk',kp.privateKey),pub=await crypto.subtle.exportKey('jwk',kp.publicKey);
  store.set('ev_rpriv',JSON.stringify(priv));store.set('ev_rpub',JSON.stringify({kty:'EC',crv:'P-256',x:pub.x,y:pub.y}));}
function relayFile(){return JSON.stringify(JSON.parse(store.get('ev_rpub')||'{}'),null,1);}
relayDraw=async el=>{if(!el)return;const mine=JSON.parse(store.get('ev_rpub')||'null');if(!RELAY.pubJwk)await relayKey();const site=RELAY.pubJwk;
  const ready=mine&&site&&mine.x===site.x&&mine.y===site.y;
  let h='<h4>Reload everyone on the website</h4>';
  if(ready)h+='<div class="row"><button type="button" class="chip" data-relay="send">Reload everyone</button></div><p class="sub">Sends a signal to every game open on this website right now. Each player gets a 3-second warning, then carries on from their save.</p>';
  else if(!mine)h+='<p class="sub">One-time setup: press Set up, then upload the file it gives you (reload-key.json) to the main folder of your TEF-Game repo on GitHub. After that, only this device can reload players.</p><div class="row"><button type="button" class="chip" data-relay="setup">Set up</button></div>';
  else h+='<p class="sub">Almost done: upload reload-key.json to the main folder of your TEF-Game repo on GitHub (Add file, Upload files), wait a minute, then open dev tools again.</p><div class="row"><button type="button" class="chip" data-relay="download">Download reload-key.json</button><button type="button" class="chip" data-relay="copy">Copy the key</button></div>'+
    (site?'<p class="sub">The website has a different key. If you set up again on another device, upload the new file to replace the old one.</p>':'');
  el.innerHTML=h;};
$('dev').addEventListener('click',async e=>{const b=e.target.closest('button[data-relay]');if(!b)return;e.stopPropagation();const a=b.dataset.relay;
  try{if(a==='setup'){if(store.get('ev_rpriv')&&!confirm('Make a new key? The old one stops working once you upload the new file.'))return;await relaySetup();a2();}
    else if(a==='download'){a2();}
    else if(a==='copy'){try{await navigator.clipboard.writeText(relayFile());toast('Copied','Paste it into a new file called reload-key.json on GitHub, or send it to Claude','feather');}catch(err){const o=$('devOut');o.hidden=false;o.value=relayFile();o.select();}}
    else if(a==='send'){if(!confirm('Reload the game for everyone playing on the website right now?'))return;b.disabled=true;const ok=await relaySend('all');b.disabled=false;toast(ok?'Reload sent':'Could not send',ok?'Every open game on the website will reload in a few seconds':'Check the internet connection and try again','feather');}
    relayDraw($('devRelay'));}catch(err){toast('Something went wrong',String(err&&err.message||err).slice(0,80),'feather');}
  function a2(){const u=URL.createObjectURL(new Blob([relayFile()],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='reload-key.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}},true);

// ======================================================================
// THE VOYAGER'S OWN LINES: tap or click things in the world and your voyager says what they think.
// Each line plays voice/girl_<key>.mp3 (or boy_<key>.mp3) if it is in the voice folder; see voice/README.md
// ======================================================================
const SAYS={
  // on the way to the valley
  look_debris:["Barrels, sails, broken masts... the storm scattered them everywhere.",'frightened'],
  look_wreck:["A whole ship, stuck in the ice. I hope everyone got off okay.",'surprised'],
  look_hut:["That's the hut the others ran to. I hope they made it.",'frightened'],
  look_arch:["An arch made of solid ice! It's glowing blue.",'surprised'],
  // the town
  look_bigigloo:["The biggest igloo in the valley. That must be the Emperor's.",'surprised'],
  look_guard:["A guard. He looks very serious... and a little sleepy.",'happy'],
  look_house_igloo:["A penguin home, built from blocks of snow.",'happy'],
  look_house_cabin:["A little cabin made from shipwreck wood. Clever!",'happy'],
  look_house_block:["Snow-block walls and ice windows. So cosy!",'happy'],
  look_station:["A real research station! Scientists must stay here.",'surprised'],
  look_stall_fish:["Fresh fish! The penguins' favourite snack.",'happy'],
  look_stall_soup:["Krill soup? Krill are tiny shrimp... I'll pass, thanks!",'surprised'],
  look_stall_pebble:["Pebbles for sale! Some penguins give pebbles as presents.",'happy'],
  look_stall_crate:["Wreck finds... hey, some of this is from our ship!",'surprised'],
  look_stall_ice:["Ice sculptures! These penguins are real artists.",'happy'],
  look_stall_shell:["Shells! They're so shiny.",'happy'],
  look_choir:["They're singing! Every penguin's call is different, so families can find each other.",'happy'],
  look_snowball:["A snowball game! Can I play too?",'happy'],
  look_builders:["Busy builders, stacking blocks of ice.",'happy'],
  look_huddle:["The fathers huddle to stay warm. They take turns standing in the middle.",'determined'],
  look_creche:["A penguin nursery! The chicks stay together while their parents fish.",'happy'],
  look_pond:["Ugh, look at all that junk stuck in the pond.",'determined'],
  look_pond_clean:["The pond's clean now. Much better!",'happy'],
  look_bay:["The bay. The mothers dive in here to catch fish.",'happy'],
  look_bay_clean:["No more trash in the bay. The mothers can fish in peace.",'happy'],
  look_fishstore:["The mothers' fish store. It smells very... fishy.",'surprised'],
  look_recycle:["The recycling bins. Trash goes in here, not in the sea!",'determined'],
  look_windbreak:["Bram's windbreak still has gaps. It needs more wood.",'determined'],
  look_windbreak_fixed:["The windbreak's finished. No more icy wind for the fathers!",'happy'],
  look_slide:["The chicks' slide! Made from an old lifeboat and planks.",'happy'],
  look_penguin_1:["Hello there!",'happy'],
  look_penguin_2:["Emperor penguins are the biggest penguins in the world.",'happy'],
  look_penguin_3:["They waddle everywhere... so cute!",'happy'],
  // inside the houses
  look_giant:["The Great Emperor. He's even bigger up close...",'frightened'],
  look_giantbed:["The Emperor's bed. It's enormous!",'surprised'],
  look_bed:["A bed! I could sleep for a week after that blizzard.",'happy'],
  look_furbed:["A fur bed. So soft and warm.",'happy'],
  look_bunk:["Bunk beds! I call the top one.",'happy'],
  look_stove:["A little stove. Finally, warm hands!",'happy'],
  look_furnace:["A furnace. It's toasty in here.",'happy'],
  look_firepit:["A fire pit. The snow walls keep the warmth in.",'happy'],
  look_table:["A table set for dinner. Fish again, I bet.",'happy'],
  look_shelf:["Books! Even penguins like a good story.",'happy'],
  look_chest:["A treasure chest... probably full of fish.",'surprised'],
  look_picture:["A painting of the sea. Pretty!",'happy'],
  look_barrel:["A barrel from the wreck. Penguins reuse everything!",'happy'],
  look_rack:["Fish hung up to dry. Penguin snacks for later!",'happy'],
  look_workbench:["A workbench. Someone's been fixing things.",'determined'],
  look_torch:["A torch. Nice and bright in here.",'happy'],
  look_desk:["A desk covered in notes. Penguin counts, maybe?",'surprised'],
  look_poster:["The Earth Foundation. They're the ones backing our voyage!",'happy'],
  // when you do things
  act_first_trash:["Got it! One less piece of junk in the water.",'happy'],
  act_net:["The ghost net! Fin's going to be so happy.",'happy'],
  act_slipped:["Oh no, it slipped back in!",'surprised'],
  act_plank1:["One plank. Two more to go.",'determined'],
  act_plank3:["That's three! Back to Bram.",'happy'],
  act_recycle:["Into the recycling bin it goes!",'happy'],
  act_takefish:["Thank you, mothers! This one's for Pip.",'happy'],
  act_pet:["Aww, so fluffy!",'happy']
};
// what can be tapped: a point, a size (for how big it looks on screen), and the room it is in (null = outdoors)
const LOOKS=[];
{const add=(k,x,y,z,s,R=null,alt=null)=>LOOKS.push({k,x,y,z,s,R,alt});
  for(const d of DEBRIS)add('debris',d[1],groundY(d[1],d[2])+0.6,d[2],1.3);
  for(const w of shipWrecks)add('wreck',w.position.x,w.position.y+(w.userData.L||10)*0.22,w.position.z,(w.userData.L||10)*0.3);
  add('hut',HUT.x,groundY(HUT.x,HUT.z)+2,HUT.z,3.4);
  add('arch',-2,4,AZ,6.5);
  add('bigigloo',IG.x,GY+3.6,IG.z,IGR);
  for(const o of GUARDS)add('guard',o.g.position.x,o.g.position.y+1.3,o.g.position.z,1.1);
  for(const [x,z,t] of HOUSES)add('house_'+t,x,groundY(x,z)+2.1,z,3.4);
  add('station',TEFST.x,TEFST.y+2.2,TEFST.z,3.6);
  for(const s of STALLS)add('stall_'+s.goods,s.x,GY+1.4,s.z,1.9);
  add('choir',CHOIR.x,GY+1,CHOIR.z,3.6);add('snowball',BALL.x,GY+1,BALL.z,4.5);
  add('builders',BUILD.x,GY+1,BUILD.z,3.6);add('builders',ICEPILE.x,GY+1,ICEPILE.z,2.8);
  add('huddle',HUD.x,GY+1,HUD.z,5.5);add('creche',CRE.x,GY+1,CRE.z,4.5);
  add('pond',POND.x,GY+0.3,POND.z,8,null,()=>T('pond').state==='done'?'pond_clean':null);
  add('bay',edgeX(BAYZ)-4,GY,BAYZ,8,null,()=>T('shore').state==='done'?'bay_clean':null);
  add('fishstore',FISHSTORE.x,GY+1,FISHSTORE.z,2);add('recycle',RECYCLE.x,GY+0.8,RECYCLE.z,1.4);
  add('windbreak',-119,GY+1.2,-73,3,null,()=>T('bram').state==='done'?'windbreak_fixed':null);
  {const sx=(CSL.top.x+CSL.bot.x)/2,sz=(CSL.top.z+CSL.bot.z)/2;add('slide',sx,groundY(sx,sz)+1,sz,4);}
  const BIG=ROOMS.find(r=>r.kind==='big');add('giant',giant.position.x,GY+3.4,giant.position.z,2.3,BIG);
  for(const f of LOOKF)add(f.k,f.x,f.y,f.z,f.s,f.R);}
const _lv=new THREE.Vector3(),PENG={k:'penguin'};let pengN=0;
// which tappable thing is under this point on the screen (or null)
function lookAt(cx,cy){
  if(stage!=='play'||dOpen||inputLock||FISH.o||DEV.pick||ownP)return null;
  const p=player.position,R0=curRoom,f=innerHeight/2/Math.tan(camera.fov*Math.PI/360);let best=null,bs=1;
  const test=(x,y,z,s,maxD,o)=>{if(Math.hypot(x-p.x,z-p.z)>maxD)return;_lv.set(x,y,z);const cd=_lv.distanceTo(camera.position);_lv.project(camera);if(_lv.z>1||_lv.z<-1)return;
    const sx=(_lv.x+1)/2*innerWidth,sy=(1-_lv.y)/2*innerHeight,r=Math.max(40,s*f/Math.max(cd,0.5)),q=Math.hypot(sx-cx,sy-cy)/r;if(q<bs){bs=q;best=o;}};
  for(const L of LOOKS){if(L.R!==R0)continue;test(L.x,L.y,L.z,L.s,R0?9:Math.max(16,L.s*5),L);}
  if(!R0&&chapter==='free')for(const a of PG){if(a.hide)continue;test(a.x,a.y+0.8*a.s,a.z,0.55*a.s,11,PENG);}
  return best;}
// the voyager's line pops up in a box with their portrait, and plays the recording if there is one
const SAY={k:null,t:-9,n:0,typ:null,hide:null,a:null,used:{}};
function youSay(key,o){if(!key||!SAYS[key])return;o=o||{};
  if(stage!=='play'||dOpen||$('capSay').classList.contains('on'))return;
  if(o.once){if(SAY.used[key])return;SAY.used[key]=1;}
  if(SAY.k===key&&time-SAY.t<2.5)return;
  const [txt,mood]=SAYS[key],tok=++SAY.n;SAY.k=key;SAY.t=time;
  setPMood(mood);drawPlayerPortrait(mood);const pc=$('youPortC').getContext('2d');pc.imageSmoothingEnabled=false;pc.clearRect(0,0,64,64);pc.drawImage($('portP'),0,0);
  const el=$('youSay'),pe=$('youSayTxt'),port=$('youPort');el.classList.add('on');el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
  clearInterval(SAY.typ);clearTimeout(SAY.hide);const t0=performance.now();pe.textContent='';port.classList.add('talk');
  SAY.typ=setInterval(()=>{const i=Math.floor((performance.now()-t0)/12);pe.textContent=txt.slice(0,i);if(i>=txt.length)clearInterval(SAY.typ);},24);   // by the clock, so a slow tablet catches up
  pVoice(key,()=>{if(tok!==SAY.n)return;clearInterval(SAY.typ);pe.textContent=txt;port.classList.remove('talk');SAY.hide=setTimeout(()=>{if(tok===SAY.n)hideYou();},1000);},1300+txt.length*40);
  SAY.a=VOICE.a;}
function hideYou(){clearInterval(SAY.typ);clearTimeout(SAY.hide);SAY.n++;const el=$('youSay');if(el)el.classList.remove('on');$('youPort')&&$('youPort').classList.remove('talk');
  if(SAY.a&&VOICE.a===SAY.a)stopVoice();SAY.a=null;SAY.k=null;}
function sayFor(L){if(L===PENG){pengN=pengN%3+1;return 'look_penguin_'+pengN;}const a=L.alt&&L.alt();return 'look_'+(a||L.k);}
// a tap (or a click) that didn't drag: say something about what's under it. Chicks get petted instead (see petting)
{let down=null;const cv=$('c');
  cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now(),pet:lastPet===time};});   // (the petting handler runs first)
  cv.addEventListener('pointerup',e=>{const d=down;down=null;if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||performance.now()-d.t>600)return;
    if(d.pet)return;   // that tap petted a chick
    const [ex,ey]=ptrXY(e);for(const c of ALLCUBS){if(!c.g.visible)continue;_lv.copy(c.g.position);_lv.y+=0.9;_lv.project(camera);if(Math.hypot((_lv.x+1)/2*innerWidth-ex,(1-_lv.y)/2*innerHeight-ey)<80)return;}
    const L=lookAt(ex,ey);if(L)youSay(sayFor(L));});
  // with a mouse, the pointer turns into a hand over things you can click
  let hv=0;cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const n=performance.now();if(n-hv<120)return;hv=n;cv.style.cursor=lookAt(e.clientX,e.clientY)?'pointer':'';});}

// ======================================================================
// TEF STATION QUESTS: after the ice rescue, the quest terminal at the TEF Station hands out quests.
// The quests themselves are further down (search for QUESTS.push). Several can be active at once.
// Step types: visit (walk to a spot), collect (have items; take:true hands them in at the end),
// talk (a penguin says a line), deliver (bring items to a spot), fix (hold a button at one or more spots),
// herd (scattered chicks run home when you get close).
// Voice files: the station's lines are q_<id>_intro_1 ... q_<id>_outro_1, a talk step's line is q_<id>_talk_<step>.
// ======================================================================
const QUESTS=[];
const QST={act:[],done:[],flags:{}};   // act: [{id,step,fixed:[],taken:[],home:0}]; flags: things already fixed in the world
const qById=id=>QUESTS.find(q=>q.id===id);
const qAct=id=>QST.act.find(a=>a.id===id);
function questsOpen(){return storyDone&&EPI.k>=5;}
function nextQuest(){return QUESTS.find(q=>!QST.done.includes(q.id)&&!qAct(q.id)&&(!q.after||QST.done.includes(q.after)))||null;}
function aDone(a){const q=qById(a.id);return !!q&&a.step>=q.steps.length;}
function questReady(){return questsOpen()&&(QST.act.some(aDone)||!!nextQuest());}
function stepText(q,a){const s=q.steps[a.step];if(!s)return 'go back to the TEF Station';
  if(s.do==='collect')return `${s.text} (${Math.min(invCount(s.item),s.n)}/${s.n})`;
  if(s.do==='fix'&&s.spots.length>1)return `${s.text} (${(a.fixed||[]).length}/${s.spots.length})`;
  if(s.do==='herd')return `${s.text} (${a.home||0}/${s.n})`;
  return s.text;}
function questObj(){if(chapter!=='free')return null;const eo=epiObj();if(eo)return eo;if(questsOpen()&&!QST.act.length&&QUESTS.every(q=>QST.done.includes(q.id)))return 'More quests are coming soon to the TEF Station';const a=QST.act.find(x=>!aDone(x)&&qById(x.id).kind==='main')||QST.act.find(x=>!aDone(x))||QST.act[0];
  if(a){const q=qById(a.id);return `${q.title}: ${stepText(q,a)}`;}
  if(questsOpen()&&nextQuest())return 'The TEF Station has a quest for you';return null;}
// ---------- the quest terminal: a little blocky kiosk at the foot of the station's stairs ----------
const QK=(()=>{const R=ROOMS.find(r=>r.kind==='station');const [x,z]=toWorld(R,-1.05,3.9+R.stairs.len+0.55);const y=gH(x,z);
  const g=grp(scene,x,y,z);g.rotation.y=R.rot;
  box(g,1.5,0.25,1.0,0x5d6470,0,0.12,0);box(g,1.3,1.9,0.8,0xe8f1f4,0,1.15,0);box(g,1.42,0.16,0.92,0x15b3b5,0,2.15,0);box(g,1.42,0.12,0.92,0x15b3b5,0,0.32,0);
  const cv=document.createElement('canvas');cv.width=256;cv.height=192;const sx=cv.getContext('2d'),st=new THREE.CanvasTexture(cv);
  const scr=()=>{sx.fillStyle='#0b2f33';sx.fillRect(0,0,256,192);sx.fillStyle='#15b3b5';sx.fillRect(8,8,240,176);sx.fillStyle='#0d3b40';sx.fillRect(14,14,228,164);
    const im=logoImg('img/globe-white.png');if(im.naturalWidth)sx.drawImage(im,88,24,80,80);sx.fillStyle='#ffffff';sx.font='900 30px system-ui,sans-serif';sx.textAlign='center';sx.fillText('QUESTS',128,140);
    sx.fillStyle='#8ff3e6';sx.font='700 16px system-ui,sans-serif';sx.fillText('TEF STATION',128,164);st.needsUpdate=true;};
  scr();logoImg('img/globe-white.png').addEventListener('load',scr);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(1.06,0.8),new THREE.MeshBasicMaterial({map:st,toneMapped:false}));sm.position.set(0,1.42,0.405);g.add(sm);
  box(g,1.1,0.08,0.5,0x9aa3ad,0,0.72,0.55);
  box(g,0.06,1.0,0.06,0x8a8f99,0.5,2.7,-0.2);const blink=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xff5a4a}));blink.scale.set(0.14,0.14,0.14);blink.position.set(0.5,3.25,-0.2);g.add(blink);
  const mk=emote('!','#f2c14e',true);mk.position.set(0,3.55,0);mk.scale.set(1.25,1.25,1);g.add(mk);mk.visible=false;
  colliders.push({x0:x-0.8,x1:x+0.8,z0:z-0.6,z1:z+0.6});
  return {x,z,y,g,mk,blink};})();
LOOKS.push({k:'questkiosk',x:QK.x,y:QK.y+1.4,z:QK.z,s:1.1,R:null,alt:null});
SAYS.look_questkiosk=["The TEF Station's quest terminal. I wonder what they need help with.",'determined'];
// ---------- dialogue: the station's own lines, and the ones built from each quest ----------
WHO.station='TEF Station';
D.station_locked={who:'station',t:"TEF Station here! We heard there's a voyager in the valley. Help the penguins first, then come back and see us.",c:[["Will do!",null,'determined']]};
D.station_empty={who:'station',t:"Great work, voyager! New quests are on their way to the station. Check back soon.",c:[["See you soon!",null,'happy']]};
function questNodes(q){const id='q_'+q.id;
  q.intro.forEach((t,i)=>{const last=i===q.intro.length-1;D[`${id}_intro_${i+1}`]={who:q.giver||'station',t,c:last?[[q.yes||"I'll do it!",null,'determined',()=>acceptQuest(q)],["Not now",null,'neutral']]:[["Go on...",`${id}_intro_${i+2}`,'neutral']]};});
  (q.outro||["Thank you, voyager!"]).forEach((t,i,arr)=>{const last=i===arr.length-1,who=(q.outroWho&&q.outroWho[i])||q.giver||'station';
    D[`${id}_outro_${i+1}`]={who,t,c:last?[[q.thanks||"Thanks!",null,'happy',()=>finishQuest(q)]]:[[(q.outroReply&&q.outroReply[i])||"Go on...",`${id}_outro_${i+2}`,'happy']]};});
  q.steps.forEach((s,i)=>{if(s.do==='talk')D[`${id}_talk_${i+1}`]={who:s.who,e:'happy',t:s.line,c:[[s.reply||'Okay!',null,'happy',()=>advanceQuest(q)]]};});}
function openQuests(){if(!questsOpen()){talk('station_locked');return;}
  const r=QST.act.find(aDone);if(r){talk(`q_${r.id}_outro_1`);return;}
  const n=nextQuest();if(n){talk(`q_${n.id}_intro_1`);return;}
  if(QST.act.length){D.station_wait={who:'station',t:'Your quests: '+QST.act.map(a=>{const q=qById(a.id);return `${q.title} (next: ${stepText(q,a)})`;}).join('. ')+'.',c:[["On it!",null,'determined']]};talk('station_wait');return;}
  talk('station_empty');}
function refreshQ(){refreshObj();if($('tasks').classList.contains('open'))drawTasks();}
function acceptQuest(q){if(qAct(q.id))return;const a={id:q.id,step:0,fixed:[],taken:[],home:0};QST.act.push(a);stepSetup(q,a);toast(q.kind==='side'?'New side quest':'New quest',q.title);chirp(5);refreshQ();}
function advanceQuest(q){const a=qAct(q.id);if(!a)return;stepTeardown(q,a);a.step++;a.fixed=[];a.taken=[];a.home=0;chirp(4);stepSetup(q,a);
  toast(aDone(a)?'Quest step done':'Quest updated',aDone(a)?(q.autoFinish?q.title:'Go back to the TEF Station'):q.steps[a.step].text);refreshQ();
  if(aDone(a)&&q.autoFinish)setTimeout(()=>{if(!dOpen&&qAct(q.id))talk(`q_${q.id}_outro_1`);},900);}
function finishQuest(q){const a=qAct(q.id);if(!a)return;for(const s of q.steps)if(s.do==='collect'&&s.take)invTake(s.item,s.n);
  if(q.reward&&ITEMS[q.reward.item]){invAdd(q.reward.item,q.reward.n||1);drawHotbar();toast('You got',ITEMS[q.reward.item].name);}
  QST.act=QST.act.filter(x=>x!==a);if(!QST.done.includes(q.id))QST.done.push(q.id);toast('Quest complete!',q.title);chirp(8);addPeb(q.pebbles||10,'quest reward');if(q.onDone)q.onDone();refreshQ();
  if(nextQuest())setTimeout(()=>toast('The TEF Station','has another quest for you'),2600);}
function questTalk(k){for(const a of QST.act){const q=qById(a.id),s=q.steps[a.step];if(s&&s.do==='talk'&&s.who===k)return `q_${q.id}_talk_${a.step+1}`;}return null;}
// ---------- world bits a step needs: things to pick up, spots to fix, scattered chicks ----------
const QOBJ=[];   // {q,a,kind,i,g,p} or {q,a,kind:'herd',i,c}
function stepSetup(q,a){const s=q.steps[a.step];if(!s)return;
  if(s.pick)s.pick.forEach((p,i)=>{if(a.taken.includes(i))return;const y=p.y!=null?p.y:groundY(p.x,p.z);const g=grp(scene,p.x,y,p.z);partModel(g,p.id);const m=emote('!','#15b3b5',true);m.position.y=1.6;g.add(m);QOBJ.push({q,a,kind:'pick',i,g,p});});
  if(s.do==='fix')s.spots.forEach((p,i)=>{if(a.fixed.includes(i))return;const g=grp(scene,p.x,(p.y!=null?p.y:groundY(p.x,p.z)),p.z);const m=emote('\u2692','#f2c14e',true);m.position.y=p.my||2.2;g.add(m);QOBJ.push({q,a,kind:'fix',i,g,p});});
  if(s.do==='herd')for(let i=0;i<s.n;i++)QOBJ.push({q,a,kind:'herd',i,c:makeStray(s,i)});
  if(s.setup)s.setup(q,a);}
function stepTeardown(q,a){for(let i=QOBJ.length-1;i>=0;i--){const o=QOBJ[i];if(o.a!==a)continue;if(o.g)scene.remove(o.g);if(o.kind==='herd'&&o.c)o.c.gone=true;QOBJ.splice(i,1);}}
function partModel(g,id){const c={antenna:0x9aa3ad,battery:0xf2c14e,wire:0xe4572e}[id]||0xffffff;box(g,0.5,0.35,0.5,0x3e2715,0,0.18,0);box(g,0.36,0.3,0.36,c,0,0.5,0);if(id==='antenna')box(g,0.05,0.9,0.05,0x9aa3ad,0,1.1,0);if(id==='wire'){box(g,0.42,0.1,0.42,0xe4572e,0,0.7,0);}}
// scattered chicks for a herd step: fluffy chicks that run home to the crèche when you come close
const STRAYS=[];
function makeStray(s,i){const an=i/s.n*Math.PI*2+0.4,r=s.r0+(i%2)*s.r1;const x=s.x+Math.cos(an)*r,z=s.z+Math.sin(an)*r;
  const c=makeChick(x,z);c.home=new THREE.Vector3(s.homeX+(i-s.n/2)*0.9,GY,s.homeZ+(i%2)*0.8);c.going=false;c.done=false;const m=emote('!','#3a86ff',true);m.position.y=1.7;c.g.add(m);c.mk=m;STRAYS.push(c);return c;}
function makeChick(x,z){const g=grp(scene,x,groundY(x,z),z),b=grp(g,0,0,0);box(b,0.7,0.7,0.6,0xc9d2de,0,0.5,0);box(b,0.5,0.45,0.45,0x26324d,0,1.05,0);box(b,0.36,0.3,0.06,0xffffff,0,1.0,0.23);
  box(b,0.1,0.1,0.06,0x15161c,-0.1,1.05,0.27);box(b,0.1,0.1,0.06,0x15161c,0.1,1.05,0.27);box(b,0.14,0.1,0.18,0x1d1410,0,0.95,0.32);const l=grp(b,-0.38,0.7,0),r=grp(b,0.38,0.7,0);box(l,0.1,0.4,0.3,0xaab5c5,0,-0.2,0);box(r,0.1,0.4,0.3,0xaab5c5,0,-0.2,0);
  outline(b,0.04);return {g,b,l,r,t:rnd()*6};}
// ---------- every frame ----------
function tickQuests(dt){tickHold(dt);QK.mk.visible=chapter==='free'&&questReady();if(QK.mk.visible)QK.mk.position.y=3.55+Math.sin(time*3)*0.12;QK.blink.visible=Math.sin(time*4)>0;
  for(const o of QOBJ)if(o.g){const m=o.g.children[o.g.children.length-1];if(m&&m.isSprite)m.position.y=(o.p.my||(o.kind==='pick'?1.6:2.2))+Math.sin(time*3+o.i)*0.1;}
  for(let i=STRAYS.length-1;i>=0;i--){const c=STRAYS[i];if(c.gone){scene.remove(c.g);STRAYS.splice(i,1);continue;}c.t+=dt;const g=c.g.position;
    if(c.going){const dx=c.home.x-g.x,dz=c.home.z-g.z,d=Math.hypot(dx,dz);if(d>0.2){const st=Math.min(d,4.2*dt);g.x+=dx/d*st;g.z+=dz/d*st;c.g.rotation.y=Math.atan2(dx,dz);c.b.position.y=Math.abs(Math.sin(c.t*16))*0.18;}else{c.going=false;c.done=true;c.b.position.y=0;heart(g,3);}}
    else if(!c.done){c.b.position.y=Math.abs(Math.sin(c.t*5))*0.05;c.l.rotation.z=-0.3-Math.abs(Math.sin(c.t*9))*0.5;c.r.rotation.z=0.3+Math.abs(Math.sin(c.t*9))*0.5;c.g.rotation.y+=dt*0.6;}
    g.y=groundY(g.x,g.z);}
  if(stage!=='play'||chapter!=='free')return;const p=player.position;
  for(const a of [...QST.act]){const q=qById(a.id),s=q.steps[a.step];if(!s)continue;
    if(s.pick)for(const o of QOBJ)if(o.a===a&&o.kind==='pick'&&!a.taken.includes(o.i)&&Math.hypot(p.x-o.g.position.x,p.z-o.g.position.z)<1.8){a.taken.push(o.i);scene.remove(o.g);invAdd(o.p.id);drawHotbar();popSnd();actionbar('+1 '+ITEMS[o.p.id].name);refreshQ();}
    if(s.do==='visit'&&Math.hypot(p.x-s.x,p.z-s.z)<(s.r||5))advanceQuest(q);
    else if(s.do==='collect'&&invCount(s.item)>=s.n)advanceQuest(q);
    else if(s.do==='deliver'&&Math.hypot(p.x-s.x,p.z-s.z)<(s.r||4)){const ok=(s.items||[]).every(([id,n])=>invCount(id)>=n);
      if(ok){(s.items||[]).forEach(([id,n])=>invTake(id,n));if(s.fx)s.fx();advanceQuest(q);}else if(!a.warned){a.warned=1;actionbar(s.need||'You need more for this');setTimeout(()=>a.warned=0,4000);}}
    else if(s.do==='herd'){for(const o of QOBJ)if(o.a===a&&o.kind==='herd'&&!o.c.going&&!o.c.done&&Math.hypot(p.x-o.c.g.position.x,p.z-o.c.g.position.z)<3){o.c.going=true;if(o.c.mk){o.c.g.remove(o.c.mk);o.c.mk=null;}chirp(6);a.home=(a.home||0)+1;refreshQ();}
      if((a.home||0)>=s.n&&QOBJ.filter(o=>o.a===a&&o.kind==='herd').every(o=>o.c.done))advanceQuest(q);}}}
// a fix spot you are standing next to (for the action button)
function questFixNear(p){for(const o of QOBJ)if(o.kind==='fix'&&Math.hypot(p.x-o.g.position.x,p.z-o.g.position.z)<(o.p.r||2.4)&&(o.p.R==null||o.p.R===curRoom))return o;return null;}
function doQuestFix(){const o=questFixNear(player.position);if(!o)return;const s=o.q.steps[o.a.step];
  holdPrompt({label:s.verb||'Hold to fix',dur:s.hold||1.6,onDone:()=>{if(!QOBJ.includes(o))return;o.a.fixed.push(o.i);scene.remove(o.g);QOBJ.splice(QOBJ.indexOf(o),1);puff(o.g.position.x,o.g.position.y+0.8,o.g.position.z,8,1);popSnd();
    if(s.done)s.done(o.p,o.i);if(o.a.fixed.length>=s.spots.length)advanceQuest(o.q);else refreshQ();}});}
// quest places on the map
function questMarks(){const out=epiMarks();for(const a of QST.act){const q=qById(a.id),s=q.steps[a.step];if(!s)continue;
  if(s.do==='visit'||s.do==='deliver')out.push({n:q.title,p:[s.x,s.z],c:'#15b3b5',g:'!',hi:true});
  for(const o of QOBJ)if(o.a===a){if(o.kind==='herd'){if(!o.c.done&&!o.c.going)out.push({n:'Lost chick',p:[o.c.g.position.x,o.c.g.position.z],c:'#3a86ff',g:'!',hi:true});}else out.push({n:q.title,p:[o.g.position.x,o.g.position.z],c:o.kind==='fix'?'#f2c14e':'#15b3b5',g:o.kind==='fix'?'\u2692':'!',hi:true});}}
  return out;}
// quests in the Tasks list
function questCards(L){const add=(q,a)=>{const n=q.steps.length,k=a?Math.min(a.step,n):n,d=document.createElement('div');d.className='task'+(a?'':' done');
    d.innerHTML=`<img src="img/globe-turquoise.png" alt=""><div><b>${esc(q.title)}${a?'':' \u2714'}</b><span>${a?esc(k<n?stepText(q,a):'Go back to the TEF Station'):'Finished'}</span><span class="w">${q.kind==='side'?'Side quest':'Main quest'} \u00b7 TEF Station</span>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${k}"><i style="width:${n?k/n*100:100}%"></i></div><span class="n">${k} / ${n} steps</span></div>`;L.appendChild(d);};
  QST.act.forEach(a=>add(qById(a.id),a));QST.done.map(qById).filter(Boolean).forEach(q=>add(q,null));}
// saving and loading
function questSave(){return {act:QST.act.map(a=>({id:a.id,step:a.step,fixed:[...(a.fixed||[])],taken:[...(a.taken||[])]})),done:[...QST.done],flags:{...QST.flags}};}
function questLoad(o){for(const a of QST.act)stepTeardown(qById(a.id),a);QST.act=[];QST.done=Array.isArray(o.done)?o.done.filter(qById):[];QST.flags=o.flags||{};
  for(const x of(o.act||[])){const q=qById(x.id);if(!q)continue;const a={id:x.id,step:x.step|0,fixed:x.fixed||[],taken:x.taken||[],home:0};QST.act.push(a);stepSetup(q,a);}
  for(const k in QST.flags)if(QFLAG[k])QFLAG[k](QST.flags[k]);}
const QFLAG={};   // things a quest changed in the world, re-applied after loading (filled in p70)
function setFlag(k,v=true){QST.flags[k]=v;if(QFLAG[k])QFLAG[k](v);}
// ---------- a hold-to-act prompt: a round button (or a letter key) you keep pressed until the ring fills ----------
const HLD={el:null,cur:null};
function holdPrompt(o){if(HLD.cur)HLD.cur.cancel();if(!HLD.el){const e=document.createElement('div');e.id='holdP';e.innerHTML='<button type="button" class="hpB"><span class="hpK"></span><span class="hpL"></span></button><div class="hpT"><i></i></div>';document.body.appendChild(e);HLD.el=e;
    const b=e.querySelector('.hpB');b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();if(HLD.cur)HLD.cur.down=true;});for(const t of['pointerup','pointerleave','pointercancel'])b.addEventListener(t,()=>{if(HLD.cur)HLD.cur.down=false;});
    const isKey=(c,ev)=>c&&(c.key?ev.key.toLowerCase()===c.key:(ev.key===' '||ev.key.toLowerCase()==='e'||ev.key==='Enter'));
    addEventListener('keydown',ev=>{const c=HLD.cur;if(isKey(c,ev)){ev.preventDefault();ev.stopPropagation();c.kdown=true;}},true);
    addEventListener('keyup',ev=>{const c=HLD.cur;if(isKey(c,ev))c.kdown=false;},true);}
  const e=HLD.el,c={key:o.key||null,dur:o.dur||1,timer:o.timer||0,p:0,t:0,down:false,kdown:false,o,cancel(){if(HLD.cur===c){HLD.cur=null;e.classList.remove('on');}}};HLD.cur=c;
  e.querySelector('.hpK').textContent=c.key?c.key.toUpperCase():'';e.querySelector('.hpL').textContent=o.label||'HOLD';e.classList.toggle('timed',!!c.timer);e.classList.toggle('keyed',!!c.key);
  const W=innerWidth,H=innerHeight;let x=W/2,y=H*0.62;if(o.random){x=o.side==='left'?W*(0.12+Math.random()*0.26):o.side==='right'?W*(0.62+Math.random()*0.26):W*(0.18+Math.random()*0.64);y=H*(0.26+Math.random()*0.42);}e.style.left=x+'px';e.style.top=y+'px';e.classList.add('on');
  e.style.setProperty('--p',0);e.querySelector('.hpT i').style.width='100%';return c;}
function tickHold(dt){const c=HLD.cur;if(!c)return;const e=HLD.el;
  if(c.down||c.kdown)c.p=Math.min(1,c.p+dt/c.dur);else c.p=Math.max(0,c.p-dt/c.dur*0.6);e.style.setProperty('--p',c.p.toFixed(3));
  if(c.timer){c.t+=dt;e.querySelector('.hpT i').style.width=Math.max(0,100*(1-c.t/c.timer))+'%';if(c.t>=c.timer&&c.p<1){c.cancel();if(c.o.onFail)c.o.onFail();return;}}
  if(c.p>=1){c.cancel();if(c.o.onDone)c.o.onDone();}}
// the TEF Station's portrait in the dialogue box: its screen with the globe
function drawStationPortrait(){const r=pctx('portE');r('#0b2f33',4,4,56,56);r('#15b3b5',6,6,52,52);r('#0d3b40',10,10,44,36);r('#e8f1f4',10,49,44,7);r('#ffd94a',46,51,5,3);r('#8a8f99',50,0,2,8);
  const im=logoImg('img/globe-white.png'),x=$('portE').getContext('2d');if(im.naturalWidth){x.imageSmoothingEnabled=true;x.drawImage(im,19,13,26,26);x.imageSmoothingEnabled=false;}}

// ======================================================================
// MORE WORLD: an icicle canyon on the path where you chase the chicks, and an ice cave in the valley.
// buildWorldExtras() runs inside the world build (before the blocks are baked, see p2); the rest runs after.
// ======================================================================
var WX;
function buildWorldExtras(){WX={spikes:[],cols:[],crystals:[],cave:null};
  if(!BK.stone){const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');   // a dark, deepslate-like stone texture
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=hsh(i*13+5,j*7+3),c=v>0.86?'#6a7385':v>0.6?'#4d5566':v>0.3?'#424a5a':v>0.1?'#373e4c':'#2c323e';x.fillStyle=c;x.fillRect(i,j,1,1);}
    for(let j=3;j<16;j+=5){x.fillStyle='rgba(20,24,32,.6)';x.fillRect(0,j,16,1);}
    const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;
    BK.stone={geo:BK.ice.geo,mat:new THREE.MeshLambertMaterial({map:t}),list:[],tint:0.16};}const hillAt=(th,e)=>[VC.x+Math.cos(th)*VC.rx*e,VC.z+Math.sin(th)*VC.rz*e];
  // ---- the icicle canyon: walls of dark ice and stone, overhangs dripping with icicles, ice spikes along the floor ----
  const X0=35,X1=6.6,HW=10;
  for(let x=X1;x<=X0;x+=0.9){const zcen=zc(x);
    for(const sd of[-1,1]){
      if(sd>0&&x>11&&x<16.5)continue;   // a gap in the right-hand wall, so you can still see the wreck
      const zw=zcen+sd*(HW+(fbm(x*0.31,sd*1.7)-0.5)*1.6),g=groundY(x,zw),h=5+Math.floor(fbm(x*0.21+sd*3,2.1)*5)+(x<10?2:0);
      for(let y=0;y<h;y++){const top=y===h-1;blk(top?'snow':y<2&&hsh(x*3,y+sd)>0.45?'stone':'iceD',x,g+y*0.9+0.45,zw,0.92,0,top?null:0.55+hsh(x,y)*0.35);}
      // the overhang: a lip of blue ice leaning into the canyon, with icicles hanging off it
      for(let k=1;k<=2;k++){const lz=zw-sd*0.9*k;if(k===2&&hsh(x,sd*5)<0.55)break;blk('ice',x,g+(h-1)*0.9+0.45,lz,0.92,0);
        if(rnd()<0.9)ICI.push([x+(rnd()-.5)*0.5,g+(h-1)*0.9,lz-sd*0.15,0.7+rnd()*2.0]);if(rnd()<0.5)ICI.push([x+(rnd()-.5)*0.6,g+(h-1)*0.9,lz+sd*0.25,0.4+rnd()*1.1]);}
      // ice spikes rising out of the floor along the foot of the wall
      if(rnd()<0.6)WX.spikes.push([x+(rnd()-.5)*0.6,g,zw-sd*(1.1+rnd()*0.9),0.5+rnd()*1.6]);
      if(rnd()<0.25)WX.spikes.push([x+(rnd()-.5)*0.6,g,zw-sd*(2.2+rnd()*0.8),0.4+rnd()*0.8]);
      WX.cols.push({x0:x-0.46,x1:x+0.46,z0:zw-0.46,z1:zw+0.46});}}
  // ---- the glacier at the south end of the bay: a tall ice cliff leaning out over the shore, with a giant icicle under its lip ----
  {const B=WX.bay={X0:-182,ZT:68,ZB:42,CZ:76,TOPY:37};
    const X0=B.X0,XA=X0-30,XB=X0+30,Z0=58,Z1=100,NX=XB-XA+1,NZ=Z1-Z0+1,NY=40;
    const GR=new Float32Array(NX*NZ),TP=new Float32Array(NX*NZ),FR=new Float32Array(NX*NY);
    for(let x=XA;x<=XB;x++){const ax=Math.abs(x-X0);
      for(let z=Z0;z<=Z1;z++){const c=(x-XA)*NZ+(z-Z0);GR[c]=groundY(x,z)-GY;TP[c]=Math.min(B.TOPY-Math.max(0,ax-13)*2.3+Math.floor((fbm(x*0.21,z*0.19)-0.5)*3),Math.max(0,GR[c])+(100.5-z)*2.6);}   // the back of the glacier slopes down to the land behind it
      for(let y=0;y<NY;y++){const lean=ax<15?15:Math.max(0,15-(ax-15)*2.5);FR[(x-XA)*NY+y]=B.CZ-lean*Math.pow(y/B.TOPY,2)+(hsh(x,y)-0.5)*0.9;}}
    const SG=new Int8Array(NX*NZ*NY).fill(-1);
    const solid=(x,y,z)=>{if(y<0)return true;if(x<XA||x>XB||z<Z0||z>Z1||y>=NY)return false;const c=(x-XA)*NZ+(z-Z0),k=c*NY+y;let v=SG[k];if(v>=0)return v===1;
      const r=y+0.5<GR[c]-0.3||(y+0.5<TP[c]&&z>=FR[(x-XA)*NY+y]);SG[k]=r?1:0;return r;};
    for(let x=XA;x<=XB;x++)for(let z=Z0;z<=Z1;z++)for(let y=0;y<NY;y++){if(!solid(x,y,z))continue;const c=(x-XA)*NZ+(z-Z0);if(y+0.5<GR[c]-0.3)continue;
      if(solid(x+1,y,z)&&solid(x-1,y,z)&&solid(x,y+1,z)&&solid(x,y-1,z)&&solid(x,y,z+1)&&solid(x,y,z-1))continue;
      const up=!solid(x,y+1,z),nz=hsh(x*3+y,z*5);blk(up?'snow':nz>0.7?'ice':'iceD',x,GY+y+0.5,z,1.02,0,up?null:0.62+hsh(x,y*7+z)*0.3);
      if(!solid(x,y-1,z)&&y>2&&rnd()<0.3)ICI.push([x+(rnd()-.5)*0.5,GY+y,z+(rnd()-.5)*0.5,0.8+rnd()*2.6]);}
    WX.cols.push({x0:X0-24,x1:X0+22,z0:B.CZ-0.4,z1:Z1});}
  // ---- the ice cave: a mound of stone and ice at the edge of the valley, with a crystal chamber inside ----
  // dark stone for the cave and canyon (the gravel texture, darkened)
  // pick the spot at the foot of the hills that is furthest from houses, penguins and places
  const AVOID=[[-249,64],[-121,-76],[-119,-73],[-125,45],[-70,36],[-92,-26],[-92,8],[-106,62],[-114,53],[-164.5,26.4],[-128,86],[-178,22],[-60,-28]];
  let C=null,best=-1;for(const an of[3.9,4.3,4.6,4.9,5.2,5.5,5.8,6.1,0.3,0.6,0.9,1.9,2.2,2.5]){let spot=null;
    for(let f=0.6;f<1.0;f+=0.01){const [x,z]=hillAt(an,f);if(gH(x,z)>GY+1.0){const [cx,cz]=hillAt(an,f-0.1);spot={x:cx,z:cz};break;}}
    if(!spot)continue;let ok=true;for(let dx=-7;dx<=7&&ok;dx+=3.5)for(let dz=-7;dz<=7;dz+=3.5)if(Math.abs(gH(spot.x+dx,spot.z+dz)-GY)>0.6){ok=false;break;}if(!ok)continue;
    let m=1e9;for(const R of ROOMS)m=Math.min(m,Math.hypot(R.x-spot.x,R.z-spot.z)-(R.ring||R.hw||3)-2);for(const [x,z] of AVOID)m=Math.min(m,Math.hypot(x-spot.x,z-spot.z));
    if(m>best){best=m;C=spot;}}
  if(!C){const [cx,cz]=hillAt(4.3,0.78);C={x:cx,z:cz};}
  const rot=Math.atan2(-140-C.x,0-C.z);   // the mouth faces the middle of the valley
  const Ro=7.4,R=addRoom({x:C.x,z:C.z,rot,kind:'cave',shape:'circle',ri:6.4,ring:7.6,dw:1.55,tun:3,bound:11,camR:4.3,camY:4.4,ceil:6.2,light:[0,4.2,0]});
  const P=(lx,lz)=>toWorld(R,lx,lz);
  // ---- the mountain: a cliff of dark stone jutting out of the hills, with the cave carved inside it ----
  // A block grid in the cave's own frame (lz points out of the mouth). Only blocks with an open side are drawn,
  // so the same pass draws the cliff outside and the walls of the chamber and tunnel inside.
  const S=0.9,IX=27,KZ0=-62,KZ1=13,NY=40,FZ=Ro+1.6,NK=KZ1-KZ0+1;
  // a whole mountain: a wide rocky peak with a snowy top, a sheer cliff over the cave, and slopes that run down into the hills
  const others=ROOMS.filter(o=>o!==R);
  const clear=(wx,wz)=>{let k=1;for(const o of others){const d=Math.hypot(o.x-wx,o.z-wz)-(o.ring||o.hw||3);k=Math.min(k,Math.max(0,Math.min(1,(d-1.5)/6)));}return k;};   // leave room round houses and igloos
  const front=(i,y)=>FZ-Math.max(0,y-8.5)*0.85+(fbm(i*0.22,y*0.1+9)-0.5)*1.4;   // a sheer cliff, then slopes back up the mountain
  const TOP=new Float32Array((2*IX+1)*NK),GRD=new Float32Array((2*IX+1)*NK);
  for(let i=-IX;i<=IX;i++)for(let k=KZ0;k<=KZ1;k++){const lx=i*S,lz=k*S,[wx,wz]=P(lx,lz),c=(i+IX)*NK+(k-KZ0);GRD[c]=groundY(wx,wz)-R.y;
    const pk=(cx,cz,rx,rz,h)=>Math.pow(Math.max(0,1-Math.hypot((lx-cx)/rx,(lz-cz)/rz)),1.1)*h;
    const base=Math.max(pk(0,-24,23.5,31,31),pk(-11,-12,13,15,21),pk(12,-36,12,17,24),pk(-6,-42,15,14,19)),   // a main peak with shoulders round it
      hm=base>0?base+(fbm(lx*0.21+3,lz*0.21)-0.5)*7*Math.min(1,base/6):0,
      hf=lz>-8?Math.max(0,11.5-lx*lx/11)*Math.min(1,(lz+8)/5):0;   // the cliff that the cave is cut into
    TOP[c]=Math.min(NY*S-1,Math.max(hm,hf))*clear(wx,wz);}
  const hollow=(lx,y,lz)=>{const d=Math.hypot(lx,lz);if(d<Ro-0.5&&y<6.7-d*d*0.035)return true;   // the chamber
    const ax=Math.abs(lx);return lz>Ro-2.5&&ax<1.9&&y<3.4+(1.9-ax)*0.75;};                         // the tunnel, with a pointed arch
  const SOL=new Int8Array((2*IX+1)*NK*NY).fill(-1);
  const solid=(i,j,k)=>{if(j<0)return true;if(i<-IX||i>IX||k<KZ0||k>KZ1||j>=NY)return false;const c=(i+IX)*NK+(k-KZ0),key=c*NY+j;let v=SOL[key];if(v>=0)return v===1;
    const lx=i*S,y=j*S+0.45,lz=k*S;
    const r=y<GRD[c]-0.3||(y<TOP[c]&&y>GRD[c]-1.2&&lz<front(i,y)&&!hollow(lx,y,lz));SOL[key]=r?1:0;return r;};
  for(let i=-IX;i<=IX;i++)for(let k=KZ0;k<=KZ1;k++)for(let j=0;j<NY;j++){if(!solid(i,j,k))continue;
    const lx=i*S,y=j*S+0.45,lz=k*S;if(y<GRD[(i+IX)*NK+(k-KZ0)]-0.3)continue;const [wx,wz]=P(lx,lz);
    if(solid(i+1,j,k)&&solid(i-1,j,k)&&solid(i,j+1,k)&&solid(i,j-1,k)&&solid(i,j,k+1)&&solid(i,j,k-1))continue;
    const open=!solid(i,j+1,k),inside=(Math.hypot(lx,lz)<Ro+0.6&&y<7.6)||(Math.abs(lx)<2.8&&lz>Ro-3&&lz<FZ+1&&y<4.9),nz=hsh(i*7+j,k*5+j*3);
    const snowy=open&&!inside&&(y>11+nz*7||(y>6&&!solid(i+1,j,k)+!solid(i-1,j,k)+!solid(i,j,k+1)+!solid(i,j,k-1)<=1));   // snow caps the top and the gentle ledges; steep rock stays bare
    const kind=snowy?'snow':inside?(nz>0.55?'iceD':nz>0.2?'stone':'ice'):'stone';
    blk(kind,wx,R.y+y,wz,0.93,rot,kind==='stone'?0.55+nz*0.35:kind==='iceD'?0.5+nz*0.3:null);
    // icicles: along the cliff ledges, round the mouth, and from the chamber's roof
    if(!solid(i,j-1,k)&&j>0){const ch=inside?0.5:Math.abs(lx)<3&&lz>Ro-3?0.85:0.1;if(rnd()<ch)ICI.push([wx+(rnd()-.5)*0.3,R.y+y-0.45,wz+(rnd()-.5)*0.3,0.5+rnd()*(inside?1.8:1.4)]);}
    else if(open&&!inside&&rnd()<0.05)ICI.push([wx,R.y+y+0.4,wz,0.3]);
    // keep the player out of the rock (the chamber and tunnel have their own walls)
    const gj=Math.max(0,Math.round((GRD[(i+IX)*NK+(k-KZ0)]-0.45)/S));   // the block at ground level
    if(j===gj&&(i%2===0)&&(k%2===0)&&Math.hypot(lx,lz)>Ro+0.8&&!(Math.abs(lx)<2.6&&lz>Ro-3)&&!(solid(i+2,gj,k)&&solid(i-2,gj,k)&&solid(i,gj,k+2)&&solid(i,gj,k-2))){const c=S*1.25;WX.cols.push({x0:wx-c,x1:wx+c,z0:wz-c,z1:wz+c});}}
  // snowy rubble and a few boulders at the foot of the cliff, either side of a stone path into the mouth
  for(let n=0;n<26;n++){const lx=(rnd()<0.5?-1:1)*(2.8+rnd()*8),lz=FZ+0.5+rnd()*2.5,[wx,wz]=P(lx,lz);blk(rnd()<0.5?'stone':'snow',wx,groundY(wx,wz)+0.45,wz,0.6+rnd()*0.5,rnd()*3,0.7);}
  for(let t=0;t<7;t++){const [wx,wz]=P((rnd()-.5)*0.8,FZ+0.4+t*0.9);const st=sb(1.5,0.08,0.8,0x5a6270,wx,groundY(wx,wz)+0.04,wz,false);st.rotation.y=rot+(rnd()-.5)*0.4;}
  R.top=6.7;
  // a dark floor, ice spikes round the edge, and glowing crystals
  {const e=sb(13.6,0.04,13.6,0x2b2f38,C.x,R.y+0.02,C.z,false);e.rotation.y=rot;}
  for(let i=0;i<22;i++){const an=rnd()*Math.PI*2,r=4.6+rnd()*1.4;if(Math.cos(an)>0.75)continue;const [px,pz]=P(Math.sin(an)*r,Math.cos(an)*r);WX.spikes.push([px,R.y,pz,0.6+rnd()*1.8]);}
  for(let i=0;i<14;i++){const an=rnd()*Math.PI*2,r=3.8+rnd()*2.2;if(Math.cos(an)>0.7)continue;const [px,pz]=P(Math.sin(an)*r,Math.cos(an)*r);WX.crystals.push([px,R.y+0.3+rnd()*0.4,pz,0.35+rnd()*0.5,rnd()*3]);}
  WX.cave={R,x:C.x,z:C.z,rot,mouth:P(0,Ro+3.6),battery:P(-1.6,-3.6)};}
// ---- after the world is built: colliders, the floor spikes and glowing crystals ----
if(!WX)WX={spikes:[],cols:[],crystals:[],cave:null};
for(const c of WX.cols)colliders.push(c);
{const g=new THREE.ConeGeometry(0.22,1,5);g.translate(0,0.5,0);
  const im=new THREE.InstancedMesh(g,new THREE.MeshPhongMaterial({color:0xcfeaff,shininess:120,specular:0xffffff,emissive:0x2f5f8f,emissiveIntensity:0.5}),Math.max(1,WX.spikes.length));
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion();WX.spikes.forEach(([x,y,z,l],i)=>{m4.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(0.8+l*0.35,l,0.8+l*0.35));im.setMatrixAt(i,m4);});
  im.count=WX.spikes.length;im.castShadow=!LITE;scene.add(im);}
{const g=new THREE.OctahedronGeometry(1,0);const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0x8ff3ff,toneMapped:false}),Math.max(1,WX.crystals.length));
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();WX.crystals.forEach(([x,y,z,s,r],i)=>{q.setFromEuler(e.set(0.2,r,0.3));m4.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(s*0.6,s*1.4,s*0.6));im.setMatrixAt(i,m4);});
  im.count=WX.crystals.length;scene.add(im);}
// tap lines for the new places
LOOKS.push({k:'canyon',x:20,y:3,z:zc(20)+10,s:4,R:null,alt:null},{k:'canyon',x:20,y:3,z:zc(20)-10,s:4,R:null,alt:null});
if(WX.cave){LOOKS.push({k:'cave',x:WX.cave.mouth[0],y:GY+3,z:WX.cave.mouth[1],s:4,R:null,alt:null});for(const [x,y,z] of WX.crystals.slice(0,6))LOOKS.push({k:'crystal',x,y,z,s:0.7,R:WX.cave.R,alt:null});}
SAYS.look_canyon=["Look at all these icicles... I hope none of them fall on me!",'surprised'];
SAYS.look_cave=["A cave in the mountain! The icicles look like crystal teeth.",'surprised'];
SAYS.look_crystal=["These ice crystals are glowing. So pretty!",'happy'];

// ======================================================================
// CHAPTER 2, from the voice script: rest in the cabin, a visitor in the night, the morning after,
// the ice crack and the climb to save the chicks, a shadow at the valley entrance,
// and the TEF Station's first quests.
// ======================================================================
const EPI={k:0};   // 0 story not done · 1 go and rest in the cabin · 2 morning, still inside · 3 outside: go to the lake · 4 rescue under way · 5 done (quests open)
let ownP=false,ownPose=null,elderPointT=0,cutRoom=null;   // cutRoom: keeps a room's lamp on during a cutscene inside it
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---------- new things you can carry ----------
Object.assign(ITEMS,{
  silverfish:{name:'Antarctic silverfish',kind:'Food',tip:'A small silvery fish. Emperor penguins eat lots of them.'},
  squid:{name:'Squid',kind:'Food',tip:'Penguins dive deep to catch squid.'},
  krill:{name:'Krill',kind:'Food',tip:'Tiny shrimp-like animals. Whales, seals and penguins all depend on them.'},
  antenna:{name:'Radio antenna',kind:'Part',tip:'From the old wreck. The station radio needs it.'},
  battery:{name:'Radio battery',kind:'Part',tip:'It still has some charge left.'},
  wire:{name:'Coil of wire',kind:'Part',tip:'Copper wire for fixing the radio.'},
  axes:{name:'Ice axes',kind:'Tool',tip:'Two ice axes for climbing slippery ice.'},
  tefpin:{name:'TEF pin',kind:'Reward',tip:'A little globe pin from The Earth Foundation, for helping out.'}});
function drawIcon2(id){const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');const r=(c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  if(id==='silverfish'){r('#c9d6e3',2,7,10,3);r('#eef4fa',3,7,8,1);r('#8a9bb0',2,9,10,1);r('#c9d6e3',12,6,1,5);r('#c9d6e3',13,5,2,7);r('#15161c',3,8,1,1);}
  else if(id==='squid'){r('#e98aa0',5,2,6,7);r('#ffc4d0',6,3,2,4);r('#c25a75',5,9,6,1);for(let i=0;i<4;i++)r('#e98aa0',5+i*2,10,1,4+(i%2));r('#15161c',6,6,1,1);r('#15161c',9,6,1,1);}
  else if(id==='krill'){for(const [a,b] of[[3,4],[8,6],[5,10],[10,10]]){r('#f28c6a',a,b,4,2);r('#ffc09a',a,b,2,1);r('#15161c',a,b+1,1,1);}}
  else if(id==='antenna'){r('#5d6673',7,1,2,13);r('#9aa3ad',4,3,8,1);r('#9aa3ad',5,6,6,1);r('#e4572e',7,0,2,2);r('#3e2715',5,13,6,2);}
  else if(id==='battery'){r('#2f3138',4,3,8,11);r('#f2c14e',5,4,6,9);r('#2f3138',6,1,4,2);r('#ffffff',7,6,2,1);r('#ffffff',7,9,2,1);r('#8a5a10',5,12,6,1);}
  else if(id==='wire'){for(let i=0;i<4;i++){r('#c8742b',3+i,4+i*2,10-i*2,1);r('#e4572e',3+i,5+i*2,10-i*2,1);}}
  else if(id==='axes'){for(let i=0;i<10;i++)r('#6d4429',3+i,13-i,1,1);r('#9aa3ad',10,2,5,2);r('#5d6673',13,4,1,2);}
  else if(id==='tefpin'){r('#15b3b5',4,4,8,8);r('#0d7f80',4,11,8,1);r('#ffffff',6,6,1,1);r('#ffffff',9,6,1,1);r('#ffffff',6,9,1,1);r('#ffffff',9,9,1,1);r('#ffffff',7,7,2,2);r('#f2c14e',7,1,2,3);}
  return cv.toDataURL();}
for(const k of['silverfish','squid','krill','antenna','battery','wire','axes','tefpin'])ICONS[k]=drawIcon2(k);
// ---------- night: dark sky, stars and a cool moon ----------
const NIGHT={k:0,force:null},NIGHTC=new THREE.Color(0x0b1430),NSKYT=new THREE.Color(0x050a1c),NSKYB=new THREE.Color(0x16245a),DAYTOP=sky.material.uniforms.top.value.clone();
const HEMI0=HEMI?HEMI.intensity:0.55;   // HEMI is the sky light from p4
const RIM0=rimLight.intensity,MOON=new THREE.DirectionalLight(0x9db8ff,0);MOON.position.set(-30,40,10);scene.add(MOON);
const Q2STARS=(()=>{const n=600,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*Math.PI*2,v=Math.random()*0.5+0.06,R=800;pos[i*3]=Math.cos(u)*Math.cos(v)*R;pos[i*3+1]=Math.sin(v)*R;pos[i*3+2]=Math.sin(u)*Math.cos(v)*R;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
// ---------- the day and night cycle: 10 real minutes of day, then 10 of night ----------
// DAY.t runs from 0 to 1200 seconds: sunrise around 0, day until 540, sunset 540-600, night 600-1140, dawn 1140-1200.
// The daytime look is the soft, bluish snow (k about 0.33); night goes dark blue with stars, glowing lanterns and the moon.
const DAY={t:60,len:1200},DAYK=0.36,NIGHTK=0.93,SUNSETC=new THREE.Color(0xff9e72);
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function cycleOn(){return stage==='play'&&chapter!=='dock'&&chapter!=='none';}
function cycleK(){const t=((DAY.t%DAY.len)+DAY.len)%DAY.len;
  if(t<540)return DAYK;if(t<600)return DAYK+(NIGHTK-DAYK)*sstep(540,600,t);if(t<1140)return NIGHTK;return NIGHTK+(DAYK-NIGHTK)*sstep(1140,1200,t);}
function sunsetGlow(){const t=((DAY.t%DAY.len)+DAY.len)%DAY.len,b=(c,w)=>Math.max(0,1-Math.abs(t-c)/w);return Math.max(b(570,55),b(1170,55),b(-30,55));}
function isNight(){return NIGHT.k>0.6;}
function nightTick(dt){if(cycleOn()&&!cut&&NIGHT.force==null)DAY.t=(DAY.t+dt)%DAY.len;
  const tgt=NIGHT.force!=null?NIGHT.force:cycleOn()?cycleK():0;NIGHT.k+=(tgt-NIGHT.k)*Math.min(1,dt*(NIGHT.force!=null?3:1.2));const k=NIGHT.k;
  if(k<0.003){if(Q2STARS.visible){Q2STARS.visible=false;MOON.intensity=0;rimLight.intensity=RIM0;sky.material.uniforms.top.value.copy(DAYTOP);if(HEMI)HEMI.intensity=HEMI0;}return;}
  const nk=sstep(0.4,1,k),glow=NIGHT.force==null&&cycleOn()?sunsetGlow():0;
  scene.fog.color.lerp(NIGHTC,k);if(glow)scene.fog.color.lerp(SUNSETC,0.32*glow);scene.background.copy(scene.fog.color);
  sky.material.uniforms.top.value.copy(DAYTOP).lerp(NSKYT,k);sky.material.uniforms.bot.value.lerp(NSKYB,k);if(glow)sky.material.uniforms.bot.value.lerp(SUNSETC,0.5*glow);
  sun.intensity*=(1-0.85*k)*(1-0.6*nk);if(HEMI)HEMI.intensity=HEMI0*(1-0.55*k)*(1-0.55*nk);rimLight.intensity=RIM0*(1-0.8*nk);MOON.intensity=0.24*sstep(0.4,0.9,k);
  const so=sstep(0.45,0.9,k);Q2STARS.visible=so>0.01;Q2STARS.material.opacity=so;Q2STARS.position.copy(camera.position);
  nightLamps(k);}
// ---------- the cabin the Elder points to ----------
const REST=(()=>{let best=null,bd=1e9;for(const R of ROOMS)if(R.kind==='cabin'){const d=Math.hypot(R.x-IG.x,R.z-IG.z);if(d<bd){bd=d;best=R;}}
  const bed=LOOKF.find(f=>f.k==='bed'&&f.R===best);const mk=emote('Z','#9db8ff');mk.scale.set(1.3,1.3,1);mk.position.set(best.x,GY+5.6,best.z);mk.visible=false;scene.add(mk);
  return {R:best,bed,mk,out:toWorld(best,0,best.hd+3.2)};})();
// (the lake rescue lives in p73_rescue.js)
// ---------- the night visitor and the shadow at the valley entrance ----------
function makeBird(){const g=grp(scene,0,-200,0),b=grp(g,0,0,0);box(b,0.5,0.5,0.8,0x3a2f2a,0,0.55,0);box(b,0.38,0.28,0.42,0x5a4a3e,0,0.45,0.2);
  const h=grp(b,0,0.98,0.28);box(h,0.4,0.36,0.42,0x2a221e,0,0,0);box(h,0.12,0.1,0.26,0x1b1b1f,0,-0.03,0.32);box(h,0.1,0.12,0.08,0x1b1b1f,0,-0.1,0.44);box(h,0.08,0.16,0.22,0x2a221e,0,0.24,-0.1);const eyeM=new THREE.MeshBasicMaterial({color:0xffd23a,toneMapped:false});
  for(const s of[-1,1]){const e=new THREE.Mesh(BOX,eyeM);e.scale.set(0.1,0.1,0.06);e.position.set(s*0.12,0.07,0.21);h.add(e);}
  const wl=grp(b,-0.26,0.7,0),wr=grp(b,0.26,0.7,0);box(wl,0.85,0.07,0.46,0x241c18,-0.42,0,-0.05);box(wr,0.85,0.07,0.46,0x241c18,0.42,0,-0.05);box(wl,0.2,0.07,0.3,0xd9d2c4,-0.75,0.01,-0.05);box(wr,0.2,0.07,0.3,0xd9d2c4,0.75,0.01,-0.05);
  box(b,0.26,0.08,0.3,0x241c18,0,0.48,-0.5);box(b,0.06,0.3,0.06,0x1b1b1f,-0.12,0.15,0);box(b,0.06,0.3,0.06,0x1b1b1f,0.12,0.15,0);
  outline(b,0.035);return {g,b,h,wl,wr};}
const BIRD=makeBird();BIRD.g.visible=false;
function foldWings(on){BIRD.wl.rotation.set(0,0,on?1.45:0);BIRD.wr.rotation.set(0,0,on?-1.45:0);BIRD.wl.scale.x=BIRD.wr.scale.x=on?0.55:1;}   // folded: hanging flat against its sides
// one wing beat: a quick, strong downstroke and a slower upstroke; the body lifts a little on each downstroke
function birdFlap(ph,amp){const S=Math.sin(ph+0.45*Math.sin(ph)),a=0.1-(amp||0.85)*S;BIRD.wl.rotation.set(0,0,a);BIRD.wr.rotation.set(0,0,-a);BIRD.wl.scale.x=BIRD.wr.scale.x=1;BIRD.b.position.y=-0.07*S;}
const PERCH=(()=>{const x=-45.5,z=15.5,y=groundY(x,z),g=grp(scene,x,y,z);   // by the foot of the ice slide from the cliff: the way into the village
  box(g,0.24,4.2,0.24,0x4a3020,0,2.1,0);box(g,0.42,0.14,0.42,0x3a2618,0,4.24,0);box(g,0.3,0.5,0.3,0x3a2618,0,0.25,0);
  colliders.push({x0:x-0.3,x1:x+0.3,z0:z-0.3,z1:z+0.3});return {x,y:y+4.3,z,cabin:new THREE.Vector3(REST.R.x,REST.R.y+1,REST.R.z)};})();
function makeBear(){const g=grp(scene,0,-200,0),b=grp(g,0,0,0),C=0x2a2f3c,C2=0x1d212b;
  box(b,1.6,1.3,2.6,C,0,1.45,0);const legs=[[-0.55,0.85],[0.55,0.85],[-0.55,-0.85],[0.55,-0.85]].map(([x,z])=>{const L=grp(b,x,1.0,z);box(L,0.5,1.0,0.55,C2,0,-0.5,0);box(L,0.54,0.14,0.66,0x141720,0,-0.94,0.05);return L;});
  const h=grp(b,0,1.95,1.5);box(h,1.0,0.9,0.95,C,0,0,0);box(h,0.55,0.45,0.5,C2,0,-0.15,0.6);box(h,0.25,0.2,0.1,0x07080b,0,-0.03,0.86);
  box(h,0.26,0.26,0.16,C2,-0.38,0.52,-0.1);box(h,0.26,0.26,0.16,C2,0.38,0.52,-0.1);
  const eyeM=new THREE.MeshBasicMaterial({color:0xff5a3c,toneMapped:false});for(const s of[-1,1]){const e=new THREE.Mesh(BOX,eyeM);e.scale.set(0.16,0.07,0.05);e.position.set(s*0.24,0.16,0.49);e.rotation.z=s*0.3;h.add(e);}
  const teeth=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xeeeeee,toneMapped:false}));teeth.scale.set(0.42,0.08,0.05);teeth.position.set(0,-0.3,0.86);h.add(teeth);
  outline(b,0.05);return {g,b,h,teeth,legs,shoulder:new THREE.Vector3(0.62,2.12,0.4)};}
// a bear's walk: diagonal legs move together, the body rolls a little and the head nods with each step
function bearWalk(ph,amp,B){B=B||BEAR;const a=amp==null?1:amp,s=Math.sin(ph);B.legs.forEach((L,i)=>{L.rotation.x=(i===0||i===3?s:-s)*0.5*a;});B.b.position.y=Math.abs(Math.cos(ph))*0.07*a;B.b.rotation.z=s*0.035*a;B.h.rotation.x=Math.cos(ph*2)*0.06*a;}
function bearStill(B){B=B||BEAR;B.legs.forEach(L=>L.rotation.x=0);B.b.position.y=0;B.b.rotation.z=0;B.h.rotation.x=0;}
const BEAR=makeBear();BEAR.g.visible=false;
// ---------- dialogue for this chapter ----------
WHO.mother='Penguin mother';WHO.father='Penguin father';WHO.bear='???';WHO.bird='Strange bird';WHO.hq='TEF Headquarters';
D.end={who:'elder',e:'proud',t:"Rest now, young voyager. You can stay with us as long as you like.",c:[["Next",'rest','happy',()=>{storyDone=true;eMark.visible=false;elderPointT=9;}]]};
D.rest={who:'elder',e:'happy',t:"Go rest in that cabin.",c:[["Great! I will rest in the cabin. Thanks, Elder!",null,'happy',()=>{elderPointT=3;if(EPI.k<1)startRest();}]]};
D.elder_morning={who:'elder',e:'happy',t:"Good morning, young voyager! Did you sleep well? The little ones are playing on the ice at the end of the bay.",c:[["Morning, Elder!",null,'happy']]};
D.elder_day={who:'elder',e:'proud',t:"You saved the little ones! The whole colony saw it. The TEF Station up the hill may need your help next.",c:[["I'll go and see!",null,'determined']]};
// at the bay, before the icequake: the chicks' parents talk about the melting ice
D.melt1={who:'mother',e:'happy',t:"Oh, hello! You're the voyager everyone is talking about. Our little ones love playing out on the ice.",c:[["They look so happy out there!",null,'happy']]};
D.melt2={who:'father',e:'worried',t:"Enjoy it while it lasts. This ice isn't what it used to be.",c:[["What do you mean?",null,'neutral']]};
D.melt3={who:'father',e:'worried',t:"Look at the glacier. It never used to drip like that. Now the meltwater pours off it all day long.",c:[["The glacier is melting...",null,'frightened']]};
D.melt4={who:'mother',e:'worried',t:"And the sea ice gets thinner every year. Big sheets crack off and drift away, and when they break, the whole shore shakes.",c:[["Because the planet keeps getting warmer...",null,'determined']]};
D.melt5={who:'father',e:'worried',t:"Did you feel that? It's happening again! Hold on, everyone!",c:[["Whoa! The ice is moving!",null,'frightened']]};
D.mother_plea={who:'mother',e:'sad',t:"Please save our chicks! My children!",c:[["Leave it to me!",null,'determined']]};
D.parents_thanks={who:'mother',e:'happy',t:"Thank you so much!",c:[["No worries! I did what I could to help you.",null,'happy']]};
D.bear1={who:'bear',e:'angry',noYou:true,t:"These filthy humans are here.",c:[["Next",null,'frightened']]};
D.bird1={who:'bird',e:'neutral',noYou:true,t:"Master, wait. He will come to us soon.",c:[["Next",null,'frightened']]};
// the voyager's own story lines (in the "You" box, like the tap lines)
Object.assign(SAYS,{st_morning_1:["Ahh... what a great night's sleep.",'happy'],st_morning_2:["After all that tiring adventure, I've finally rested.",'happy'],
  st_trust:["Great, I have their trust now. Now I need to do more good deeds for the greater good of the planet.",'determined'],
  st_dodge:["I need to dodge them quickly!",'frightened'],st_quake:["An icequake! The melting ice broke away and shook the whole shore!",'frightened'],st_top:["Oh... Finally...",'frightened'],st_kiddos:["Don't worry, kiddos. I will save you.",'determined']});
// portraits for the new speakers
function drawBearPortrait(){const r=pctx('portE');r('#0b0d14',4,4,56,56);r('#2a2f3c',12,16,40,36);r('#1d212b',10,10,10,10);r('#1d212b',44,10,10,10);r('#1d212b',22,34,20,14);r('#07080b',28,36,8,5);
  r('#ff5a3c',20,26,8,3);r('#ff5a3c',36,26,8,3);r('#eeeeee',24,45,16,3);}
function drawBirdPortrait(){const r=pctx('portE');r('#0e1220',4,4,56,56);r('#2a221e',16,12,32,32);r('#2a221e',26,6,10,8);r('#3a2f2a',10,42,44,18);r('#5a4a3e',22,46,20,14);r('#ffd23a',21,23,7,5);r('#ffd23a',36,23,7,5);r('#1b1b1f',27,31,10,7);r('#1b1b1f',33,37,4,4);}
function drawHQPortrait(){drawStationPortrait();const r=pctx2('portE');r('#ffd94a',48,6,8,8);r('#0b2f33',50,8,4,4);}
function pctx2(id){const x=$(id).getContext('2d');return (c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};}
// ---------- step 1: rest in the cabin ----------
function startRest(){EPI.k=1;REST.mk.visible=true;toast('The Elder','points you to a cabin for the night');refreshObj();}
function epiObj(){if(chapter!=='free')return null;return {1:'Rest in the cabin the Elder pointed to',2:'Go outside',3:'Visit the chicks playing on the ice at the end of the bay',4:'Climb the ice and save the chicks'}[EPI.k]||null;}
function epiMarks(){if(EPI.k===1)return [{n:'Your cabin for the night',p:[REST.R.x,REST.R.z],c:'#9db8ff',g:'Z',hi:true}];if(EPI.k===3||EPI.k===4)return [{n:'The chicks on the bay ice',p:[LAKE.meet.x,LAKE.meet.z],c:'#3a86ff',g:'!',hi:true}];return [];}
// lying down: feet at pos, head pointing along yaw's -z (the pillow end of a bed); sc shrinks the big chibi head to fit the bed
function lieOn(pos,yaw,sc){ownP=true;player.rotation.order='YXZ';player.rotation.set(-Math.PI/2,yaw,0);player.position.copy(pos);player.scale.setScalar(sc||1);}
function standUp(){player.rotation.order='XYZ';player.rotation.set(0,player.rotation.y,0);player.scale.setScalar(1);ownP=false;ownPose=null;}
// the quilt pulled over you in the cabin bed (only shown while you sleep)
const QUILT=(()=>{const g=new THREE.Group();box(g,1.36,0.5,0.8,0x4a7fc0,0,0,0);box(g,1.38,0.52,0.16,0xf4f6fa,0,0.01,-0.33);box(g,1.37,0.05,0.12,0x6d9ad6,0,0.25,0.1);g.visible=false;scene.add(g);return g;})();
function nightScene(){if(cut||dOpen)return;const B=REST.bed,R=REST.R;inputLock=true;bars(true);camMode='cut';
  // the bed's pillow end is its local -z; the head rests on the pillow and the quilt covers the rest
  const ry=B.ry!=null?B.ry:R.rot,hdir=new THREE.Vector3(-Math.sin(ry),0,-Math.cos(ry)),bedC=new THREE.Vector3(B.x,R.y,B.z),SL=0.74;
  const feet=bedC.clone().addScaledVector(hdir,-1.28);feet.y=R.y+0.98;const bedPos=bedC.clone().addScaledVector(hdir,0.3);bedPos.y=R.y+1.0;
  const toMid=new THREE.Vector3(R.x-bedC.x,0,R.z-bedC.z).normalize(),getUp=bedC.clone().addScaledVector(toMid,1.5);
  const door=toWorld(R,0,R.hd+0.4),doorV=new THREE.Vector3(door[0],R.y,door[1]);
  // looking at the bed from the room's middle, a little above head height
  const camIn=bedC.clone().addScaledVector(toMid,2.1).addScaledVector(hdir,-1.0);camIn.y=R.y+3.1;
  const sleepPose=()=>{P.armL.rotation.set(0,0,-0.12);P.armR.rotation.set(0,0,0.12);P.legL.rotation.set(0,0,0);P.legR.rotation.set(0,0,0);pb.rotation.set(0,0,0);P.head.rotation.set(0,0,0);pBlink=-1;return 0;};
  runCut([
    {dur:0.7,start(){fade(1,600);}},
    {dur:0.2,start(){lieOn(feet,ry,SL);ownPose=sleepPose;QUILT.visible=true;QUILT.position.copy(bedC).addScaledVector(hdir,-0.86);QUILT.position.y=R.y+0.86;QUILT.rotation.set(0,ry,0);
      NIGHT.force=1;NIGHT.k=1;REST.mk.visible=false;caption('That night...',2600);camCut.pos.copy(camIn);camCut.look.copy(bedPos);camCut.fov=52;fade(0,900);}},
    {dur:3.2,update(t){camCut.pos.copy(camIn);camCut.look.copy(bedPos);camCut.fov=52-t*2;if(t%0.8<0.03){const z=emote('z','#9db8ff');z.scale.set(0.4,0.4,1);z.position.copy(bedPos).add(new THREE.Vector3(0,0.9,0));scene.add(z);setTimeout(()=>scene.remove(z),900);}}},
    // far away, on a pole by the ice slide into the village, something is watching the cabin... it tilts its head like a bird, then flies off
    {dur:2.8,start(){fade(1,300);setTimeout(()=>fade(0,500),320);BIRD.g.visible=true;BIRD.b.scale.setScalar(1.05);foldWings(true);BIRD.h.rotation.set(0,0,0);
        const d=new THREE.Vector3(PERCH.cabin.x-PERCH.x,0,PERCH.cabin.z-PERCH.z).normalize();this.d=d;this.sd=new THREE.Vector3(d.z,0,-d.x);
        BIRD.g.position.set(PERCH.x,PERCH.y,PERCH.z);BIRD.g.rotation.y=Math.atan2(d.x,d.z);},
      update(t){const P0=BIRD.g.position,c=P0.clone().addScaledVector(this.d,-3.4).addScaledVector(this.sd,1.7);camCut.pos.set(c.x,P0.y+1.0,c.z);
        camCut.look.copy(P0).addScaledVector(this.d,4).add(new THREE.Vector3(0,-0.6,0));camCut.fov=50;}},
    {dur:3.4,update(t){const tilt=t<0.6?0:t<1.2?0.6:t<1.7?-0.55:t<2.3?0.75:t<2.8?0.1:-0.4;BIRD.h.rotation.z+=(tilt-BIRD.h.rotation.z)*0.5;
        const P0=BIRD.g.position,c=P0.clone().addScaledVector(this.d||new THREE.Vector3(0,0,1),2.3);const sd=new THREE.Vector3(BIRD.g.rotation.y,0,0);
        const d=new THREE.Vector3(Math.sin(BIRD.g.rotation.y),0,Math.cos(BIRD.g.rotation.y)),side=new THREE.Vector3(d.z,0,-d.x);
        const cc=P0.clone().addScaledVector(d,2.4).addScaledVector(side,0.9);camCut.pos.set(cc.x,P0.y+1.15,cc.z);camCut.look.set(P0.x,P0.y+0.95,P0.z);camCut.fov=42;}},
    // it turns round on the pole with two little hops, to face the cliff where its master waits
    {dur:0.9,start(){BIRD.h.rotation.z=0;this.y0=BIRD.g.rotation.y;this.y1=Math.atan2(BEARAT.p.x-PERCH.x,BEARAT.p.z-PERCH.z);this.c0=BIRD.g.position.clone();},
      update(t){const k=Math.min(1,t/0.8);BIRD.g.rotation.y=lerpA(this.y0,this.y1,ease(k));BIRD.g.position.y=PERCH.y+Math.abs(Math.sin(k*Math.PI*2))*0.16;
        const d=fwdOf(this.y1),side=new THREE.Vector3(d.z,0,-d.x),c=this.c0.clone().addScaledVector(side,3.8).addScaledVector(d,-1.4);camCut.pos.set(c.x,PERCH.y+1.6,c.z);camCut.look.set(this.c0.x,PERCH.y+0.8,this.c0.z);camCut.fov=46;}},
    // it crouches with its wings raised, then takes off head first and climbs away into the night
    {dur:2.6,start(){foldWings(false);chirp(1);this.p0=BIRD.g.position.clone();this.p0.y=PERCH.y;this.d=fwdOf(BIRD.g.rotation.y);this.ph=-Math.PI/2;},
      update(t,dt){const g=BIRD.g.position,side=new THREE.Vector3(this.d.z,0,-this.d.x);
        if(t<0.3){const k=t/0.3;BIRD.b.position.y=-0.12*Math.sin(k*Math.PI/2);BIRD.wl.rotation.set(0,0,-0.95*k);BIRD.wr.rotation.set(0,0,0.95*k);BIRD.b.rotation.x=-0.15*k;}
        else{const u=t-0.3,s=1.4*u+2.6*u*u,h=0.5*u+1.1*u*u;this.ph+=dt*19;g.copy(this.p0).addScaledVector(this.d,s);g.y+=h;birdFlap(this.ph,0.95);BIRD.b.rotation.x=-0.3+0.12*Math.min(1,u/1.5);}
        const c=this.p0.clone().addScaledVector(side,3.8).addScaledVector(this.d,-1.4);camCut.pos.set(c.x,this.p0.y+1.6,c.z);camCut.look.lerp(g.clone().addScaledVector(this.d,1.2),Math.min(1,dt*6));camCut.fov=50;}},
    {dur:1.4,start(){BIRD.g.visible=false;foldWings(true);BIRD.b.position.y=0;BIRD.b.rotation.x=0;fade(1,200);setTimeout(()=>fade(0,400),220);},update(){camCut.pos.copy(camIn);camCut.look.copy(bedPos);camCut.fov=46;}},
    {dur:0.9,start(){fade(1,800);}},
    {dur:0.3,start(){BIRD.g.visible=false;NIGHT.force=null;DAY.t=40;NIGHT.k=cycleK();EPI.k=2;cutRoom=R;caption('Next morning...',2600);fade(0,1000);pBlink=1;pHappy=1.5;}},
    {start(){youSay('st_morning_1');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camCut.pos.copy(camIn);camCut.look.copy(bedPos);camCut.fov=48;}},
    {start(){standUp();QUILT.visible=false;player.position.copy(getUp);player.rotation.y=Math.atan2(toMid.x,toMid.z);youSay('st_morning_2');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camFront(3.2,0.4,0.2);camCut.fov=46;}}
  ],()=>{cutRoom=null;QUILT.visible=false;bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;REST.inside=true;refreshObj();toast('Good morning!','Head outside');});}
// ---------- step 2: outside, the Elder waves ----------
function elderWave(){inputLock=true;bars(true);camMode='cut';const R=REST.R,o=REST.out,P0=new THREE.Vector3(o[0],GY,o[1]);
  const dir=new THREE.Vector3(Math.sin(R.rot),0,Math.cos(R.rot)),side=new THREE.Vector3(dir.z,0,-dir.x),EP=P0.clone().addScaledVector(dir,6).addScaledVector(side,2.6);
  runCut([
    {dur:0.4,start(){elder.visible=true;elder.position.set(EP.x,GY,EP.z);elder.rotation.y=Math.atan2(side.x,side.z);player.position.copy(P0);player.rotation.y=Math.atan2(EP.x-P0.x,EP.z-P0.z);}},
    {dur:2.4,start(){ownPose=wavePose;},update(t){const m=P0.clone().lerp(EP,0.5),c=m.clone().addScaledVector(side,-7.5).addScaledVector(dir,-1.2);camCut.pos.set(c.x,GY+3.0,c.z);camCut.look.set(m.x,GY+1.3,m.z);camCut.fov=46;
      if(t>1.1)elder.rotation.y=lerpA(elder.rotation.y,Math.atan2(P0.x-EP.x,P0.z-EP.z),0.08);}},
    {dur:2.6,start(){ownPose=null;ELW.t=2.6;elderMood='happy';elderHop=0.6;const f=new THREE.Vector3(EP.x-P0.x,0,EP.z-P0.z).normalize();this.c=P0.clone().addScaledVector(f,-1.6).add(new THREE.Vector3(f.z,0,-f.x).multiplyScalar(2.4));},update(t){camCut.pos.set(this.c.x,GY+3.1,this.c.z);camCut.look.set(EP.x,GY+3.3,EP.z);camCut.fov=52;}},
    {start(){youSay('st_trust');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camFront(3.0,0.6,0.1);camCut.fov=46;}}
  ],()=>{bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;elderMood='neutral';elderHome=elder.position.clone();EPI.k=3;setupLake();refreshObj();toast('Next','Visit the chicks on the ice at the end of the bay');});}
const ELW={t:0};
function wavePose(){P.armR.rotation.set(0,0,2.5+Math.sin(time*12)*0.35);P.armL.rotation.set(0,0,-0.15);return null;}
// after loading a save: put the world back the way the story left it
function epiRestore(){if(EPI.k===2)EPI.k=3;REST.mk.visible=EPI.k===1;REST.inside=false;if(EPI.k>=3){if(EPI.k===4)EPI.k=3;setupLake(EPI.k>=5);if(EPI.k>=5){elderHome=elder.position.clone();}}}
// ---------- every frame ----------
function rescueTick(dt){
  if(elderPointT>0&&elder.visible){elderPointT-=dt;elder.rotation.y=lerpA(elder.rotation.y,Math.atan2(REST.R.x-elder.position.x,REST.R.z-elder.position.z),Math.min(1,dt*4));E.flR.rotation.set(-1.4,0,0.3);}
  if(ELW.t>0){ELW.t-=dt;E.flR.rotation.set(0,0,2.4+Math.sin(time*12)*0.4);}
  if(REST.mk.visible)REST.mk.position.y=GY+5.6+Math.sin(time*2.5)*0.2;
  // walking out of the cabin in the morning
  if(EPI.k===2&&!cut&&!dOpen&&stage==='play'){if(curRoom===REST.R)REST.inside=true;else if(REST.inside&&Math.hypot(player.position.x-REST.R.x,player.position.z-REST.R.z)>REST.R.hd+1.4){REST.inside=false;elderWave();}}
  rescueChicks(dt);
  tickFishSpots(dt);}
// ---------- fishing spots along the ice edge (for the feast and the hungry fishers) ----------
const FSPOTS=FISHG.spots.map(([x,z])=>{if(gH(x,z)>-30.7)x=FISHG.wet(x,z,2.6);const g=grp(scene,x,GY-0.45,z);const ring=new THREE.Mesh(new THREE.TorusGeometry(0.9,0.06,6,24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.7}));ring.rotation.x=Math.PI/2;g.add(ring);
  const bub=[];for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,5),new THREE.MeshBasicMaterial({color:0xffffff}));g.add(b);bub.push(b);}g.visible=false;return {x,z,g,ring,bub};});
function tickFishSpots(dt){const on=EPI.k>=5;for(const f of FSPOTS){f.g.visible=on;if(!on)continue;f.ring.scale.setScalar(1+Math.sin(time*2+f.z)*0.15);f.bub.forEach((b,i)=>{const t=(time*0.8+i*0.2)%1;b.position.set(Math.sin(i*2.4)*0.5,t*0.6,Math.cos(i*2.4)*0.5);b.scale.setScalar(1-t);});}
  for(let i=CATCHES.length-1;i>=0;i--){const o=CATCHES[i];if(FISH.o!==o&&(o.taken||!FISH.o)){scene.remove(o.g);CATCHES.splice(i,1);}}}
function fishSpotNear(p){for(const h of HOLES)if(Math.hypot(p.x-h.x,p.z-h.z)<2.4)return h;if(EPI.k<5)return null;for(const f of FSPOTS)if(Math.hypot(p.x-f.x,p.z-f.z)<FISHR+0.4)return f;return null;}
const CATCHES=[];
function castAt(f){const need=[];for(const a of QST.act){const q=qById(a.id),s=q.steps[a.step];if(s&&s.do==='collect'&&['silverfish','squid','krill'].includes(s.item)&&invCount(s.item)<s.n)need.push(s.item);}
  const id=need.length?need[0]:['silverfish','squid','krill'][Math.floor(rnd()*3)];const g=grp(scene,f.x+(rnd()-.5)*0.6,GY-0.35,f.z+(rnd()-.5)*0.6);
  const c={silverfish:0xc9d6e3,squid:0xe98aa0,krill:0xf28c6a}[id];box(g,id==='krill'?0.25:0.55,0.22,id==='krill'?0.25:0.22,c,0,0,0);if(id==='krill'){box(g,0.22,0.2,0.22,c,0.3,0,0.2);box(g,0.22,0.2,0.22,c,-0.2,0,0.3);}if(id==='squid')box(g,0.4,0.12,0.5,c,-0.35,0,0);
  const o={g,home:g.position.clone(),id,task:undefined};CATCHES.push(o);startFish(o);}
// ---------- the TEF Station's quests (from the script) ----------
const FEAST={x:PLAZA.x+9,z:PLAZA.z+11};
const FISHERS=(()=>{const F=FISHG.fishers,ps=F.map(([x,z,ry],i)=>blockPenguin(x,z,ry,i?1.0:1.05));return {x:(F[0][0]+F[1][0])/2,z:(F[0][1]+F[1][1])/2,ps};})();
// the fishing grounds' gear: a rack of drying fish, barrels, a crate and a stand of rods
{const fish=0xb8c4cf,wood=0x8a5a36,dark=0x5e3b22;
  const rack=grp(scene,-246.5,GY,61.5);rack.rotation.y=1.45;for(const s of[-1.5,1.5])box(rack,0.18,2.3,0.18,dark,s,1.15,0);box(rack,3.4,0.14,0.14,wood,0,2.2,0);
  for(let i=0;i<5;i++){const f=box(rack,0.14,0.55,0.3,fish,-1.15+i*0.58,1.75,0);f.rotation.z=(hsh(i,4)-0.5)*0.3;box(rack,0.04,0.2,0.04,0xd9a86a,-1.15+i*0.58,2.05,0);}
  for(const [x,z] of[[-250.5,56.4],[-249.4,57.8],[-251.2,58.4]]){const b=grp(scene,x,GY,z);box(b,0.9,1.1,0.9,wood,0,0.55,0);box(b,0.94,0.1,0.94,0x3d3d44,0,0.28,0);box(b,0.94,0.1,0.94,0x3d3d44,0,0.86,0);}
  {const c=grp(scene,-243.6,GY,70.2);c.rotation.y=0.4;box(c,1.1,0.8,1.0,wood,0,0.4,0);box(c,1.0,0.12,0.9,fish,0,0.85,0);}
  {const r=grp(scene,-239.4,GY,68.4);r.rotation.y=Math.PI/2;box(r,1.4,0.2,0.4,dark,0,0.1,0);for(let i=0;i<3;i++){const p=box(r,0.06,2.4,0.06,0x6d4429,-0.45+i*0.45,1.1,0.05);p.rotation.x=-0.25;}}
  colliders.push({x0:-247.6,x1:-245.4,z0:59.5,z1:63.5},{x0:-252,x1:-248.6,z0:55.6,z1:59.2},{x0:-244.3,x1:-242.9,z0:69.5,z1:70.9});}
const STATION_R=ROOMS.find(r=>r.kind==='station'),RDESK=LOOKF.find(f=>f.k==='desk'&&f.R===STATION_R);
const IGLOO_HOLES=ROOMS.filter(R=>R.kind==='igloo').sort((a,b)=>Math.hypot(a.x-PLAZA.x,a.z-PLAZA.z)-Math.hypot(b.x-PLAZA.x,b.z-PLAZA.z)).slice(0,3).map((R,i)=>{
  const [hx,hz]=toWorld(R,-3.9,-2.2),[sx,sz]=toWorld(R,-5.6,-3.2);const m=box(scene,0.95,0.95,0.4,0x0c1424,hx,R.y+1.3,hz,false);m.rotation.y=R.rot-0.95;m.visible=false;return {x:sx,z:sz,R:null,hole:m,my:2.6};});
const BUOY=(()=>{const x=CSL.bot.x+2.2,z=CSL.bot.z+1.6,g=grp(scene,x,GY+0.15,z);const t=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.24,8,16),new THREE.MeshLambertMaterial({color:0x9aa3ad}));t.rotation.x=Math.PI/2;t.scale.set(1,1,0.35);g.add(t);return {x,z,g,t};})();
QFLAG.buoy=v=>{if(v){BUOY.t.material.color.setHex(0xe4572e);BUOY.t.scale.set(1,1,1);BUOY.g.position.y=GY+0.3;}};
QFLAG.igloos=v=>{if(Array.isArray(v))v.forEach(i=>{if(IGLOO_HOLES[i])IGLOO_HOLES[i].hole.visible=false;});};
QFLAG.fed=v=>{if(v)FISHERS.ps.forEach(o=>{if(o.mk){o.g.remove(o.mk);o.mk=null;}});};
QFLAG.feast=v=>{if(v)feastTable(true);};
QFLAG.radio=v=>{};
let FEASTG=null;
function feastTable(withFood){if(!FEASTG){FEASTG=grp(scene,FEAST.x,GY,FEAST.z);box(FEASTG,4.2,0.16,1.6,0x8a5a36,0,0.9,0);for(const [x,z] of[[-1.9,-0.6],[1.9,-0.6],[-1.9,0.6],[1.9,0.6]])box(FEASTG,0.14,0.9,0.14,0x6d4429,x,0.45,z);}
  if(withFood&&!FEASTG.userData.food){FEASTG.userData.food=1;for(let i=0;i<8;i++){const c=[0xc9d6e3,0xe98aa0,0xf28c6a][i%3];box(FEASTG,0.45,0.18,0.22,c,-1.6+i*0.45,1.07,(i%2?0.3:-0.3));}}}
function feastFx(){feastTable(true);setFlag('feast');const ring=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2,x=FEAST.x+Math.sin(a)*3.4,z=FEAST.z+Math.cos(a)*2.6;ring.push(blockPenguin(x,z,Math.atan2(FEAST.x-x,FEAST.z-z),1));}
  let t=0;const iv=setInterval(()=>{t+=0.1;ring.forEach((o,i)=>{o.b.position.y=Math.abs(Math.sin(t*8+i))*0.18;if(i%2===0&&t%0.6<0.11)heart(o.g.position,4);});if(t>8){clearInterval(iv);}},100);
  caption('The colony gathers round for a feast!',3200);chirp(12);}
function fishersFx(){setFlag('fed');FISHERS.ps.forEach(o=>heart(o.g.position,6));chirp(9);}
FISHERS.ps.forEach(o=>{const m=emote('?','#3a86ff');m.position.y=2.4;o.g.add(m);o.mk=m;});
QUESTS.push(
  {id:'feast',kind:'main',title:'A feast for the colony',
   intro:["TEF Station here! The whole valley is talking about how you saved those chicks.","Tonight the colony wants a feast. Emperor penguins eat Antarctic silverfish, squid and krill. Can you catch some for them?","Look for the bubbling fishing spots along the ice edge, and cast your rod there."],
   steps:[{do:'collect',item:'silverfish',n:3,text:'Catch Antarctic silverfish at the fishing spots'},{do:'collect',item:'squid',n:2,text:'Catch squid at the fishing spots'},{do:'collect',item:'krill',n:3,text:'Scoop up krill at the fishing spots'},
     {do:'deliver',x:FEAST.x,z:FEAST.z,r:3.6,items:[['silverfish',3],['squid',2],['krill',3]],text:'Lay the feast out on the table by the market',need:'Bring 3 silverfish, 2 squid and 3 krill',fx:feastFx,setup:()=>feastTable(false)}],
   outro:["That's a feast fit for an Emperor! Thank you, voyager.","Did you know? Silverfish and krill are at the heart of the Southern Ocean food web. Without them, there would be no penguins at all."],
   reward:{item:'tefpin',n:1}},
  {id:'fixes',kind:'side',title:"The penguins' problems",
   intro:["TEF Station again. Some penguins have sent us requests! The chicks' slide has a flat buoy, a few igloos have holes, two fishers are hungry, and some chicks have wandered off.","Could you help them out?"],
   steps:[{do:'fix',text:"Pump up the buoy at the chicks' slide",verb:'HOLD TO PUMP',hold:1.8,spots:[{x:BUOY.x,z:BUOY.z,my:1.8}],done:()=>setFlag('buoy')},
     {do:'fix',text:'Patch the holes in the igloos',verb:'HOLD TO PATCH',hold:1.5,spots:IGLOO_HOLES.map(h=>({x:h.x,z:h.z,my:2.6})),
      setup:()=>IGLOO_HOLES.forEach((h,i)=>{if(!(QST.flags.igloos||[]).includes(i))h.hole.visible=true;}),done:(p,i)=>{IGLOO_HOLES[i].hole.visible=false;setFlag('igloos',[...(QST.flags.igloos||[]),i]);}},
     {do:'collect',item:'silverfish',n:2,text:'Catch 2 silverfish for the hungry fishers'},
     {do:'deliver',x:FISHERS.x,z:FISHERS.z,r:3.4,items:[['silverfish',2]],text:'Give the fish to the hungry fishers at the ice edge',need:'They need 2 silverfish',fx:fishersFx},
     {do:'herd',n:5,x:CRE.x+10,z:CRE.z-12,r0:9,r1:5,homeX:CRE.x,homeZ:CRE.z,text:'Find the lost chicks and send them back to the crèche'}],
   outro:["Every penguin on our list is smiling. You're a natural, voyager!"],
   reward:{item:'tefpin',n:1}},
  {id:'radio',kind:'main',title:'Fix the station radio',autoFinish:true,
   intro:["Bad news, voyager: the station's radio broke in the storm, so we can't reach TEF Headquarters.","We need three parts: an antenna from the old wreck by the bay, a battery that rolled into the ice cave, and a coil of wire from the builders' ice pile."],
   steps:[{do:'collect',item:'antenna',n:1,take:true,text:'Find the antenna at the old wreck by the bay',pick:[{id:'antenna',x:-146.5,z:67.5}]},
     {do:'collect',item:'battery',n:1,take:true,text:'Find the battery in the ice cave',pick:WX&&WX.cave?[{id:'battery',x:WX.cave.battery[0],z:WX.cave.battery[1],y:GY}]:[{id:'battery',x:-150,z:-60}]},
     {do:'collect',item:'wire',n:1,take:true,text:"Find the coil of wire by the builders' ice pile",pick:[{id:'wire',x:ICEPILE.x+2.4,z:ICEPILE.z+1.6}]},
     {do:'fix',text:'Fix the radio on the desk inside the TEF Station',verb:'HOLD TO FIX THE RADIO',hold:2.2,spots:[{x:RDESK?RDESK.x:STATION_R.x,z:RDESK?RDESK.z:STATION_R.z,y:STATION_R.y,R:STATION_R,r:2.4,my:2.1}],done:()=>setFlag('radio')}],
   outroWho:['hq','hq','hq'],
   outro:["...crackle... This is TEF Headquarters. We hear you! Voyager, is that you?","We've found you on the map: you're in the Valley of Emperors, on the coast of Antarctica. The Earth Voyager rode out the storm and is safe at sea.","The captain will come back for you as soon as the sea ice opens. Until then, keep helping the penguins. We'll radio you with more quests soon!"],
   outroReply:["Yes! It's me!","Phew, that's great news!"],thanks:'Thank you, Headquarters!',
   reward:{item:'tefpin',n:1}});
QUESTS.forEach(questNodes);

// ======================================================================
// THE MARKET, ITEM USES, BUFFS AND PERKS, AND NIGHT LIGHTS
// Every item in the bag has a use (eat, feed, recycle, craft, ride, tickle, gift...) and most have a market
// value in pebbles. Trade at any market stall: sell what you carry, buy buffs (for a few minutes) and perks (for good).
// ======================================================================
// ---------- pebbles: the penguins' money ----------
const ECO={peb:0,perks:{},buffs:{},earned:0,chests:[]};
ICONS.pebble=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');const r=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  r('#5d6673',3,6,10,7);r('#8a95a3',4,5,8,7);r('#b5bfcb',5,6,4,2);r('#3e4550',3,12,10,1);r('#d6dde6',6,6,1,1);return cv.toDataURL();})();
function addPeb(n,why){if(!n)return;ECO.peb=Math.max(0,ECO.peb+n);if(n>0)ECO.earned+=n;actionbar((n>0?'+':'')+n+' pebble'+(Math.abs(n)===1?'':'s')+(why?' · '+why:''));drawPeb();}
function drawPeb(){for(const id of['invPeb','mkPeb'])if($(id))$(id).textContent=ECO.peb;}
// ---------- the sled (crafted from rope and planks) ----------
ITEMS.sled={name:'Wooden sled',kind:'Ride',tip:'Made from rope and planks. Ride it to zoom across the snow.'};
ICONS.sled=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');const r=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  r('#8a5a36',2,6,12,3);r('#a8744a',3,6,10,1);r('#5d6673',1,11,14,1);r('#5d6673',1,9,1,2);r('#5d6673',14,9,1,2);r('#6d4429',4,9,1,2);r('#6d4429',11,9,1,2);r('#d9a86a',2,5,1,2);return cv.toDataURL();})();
// ---------- what things are worth at the market (0 = the market won't buy it) ----------
const VALUE={rope:3,plank:3,fish:3,silverfish:2,squid:4,krill:1,feather:4,shell:5,antenna:5,battery:6,wire:4,axes:10,tefpin:10,sled:8,
  bottle:0,can:0,bag:0,net:0,medal:0,rod:0};
const TRASH=['bottle','can','bag','net'],FOOD=['fish','silverfish','squid','krill'],RECYCLE_PAY=2;
// ---------- buffs (last a few minutes) and perks (keep for good) ----------
const BUFFS={
  soup:{name:'Hot krill soup',short:'Warm',col:'#e4572e',mins:3,price:5,tip:'Icy water chills you 60% slower.'},
  grip:{name:'Snow grippers',short:'Fast',col:'#3a86ff',mins:3,price:6,tip:'Walk 30% faster.'},
  lure:{name:'Lucky lure',short:'Lucky',col:'#2f8f53',mins:4,price:6,tip:'Reeling in is 70% easier.'},
  perfume:{name:'Fishy perfume',short:'Friendly',col:'#f28cb1',mins:3,price:4,tip:'Penguins love you: feeding or tickling one always earns a pebble.'},
  belly:{name:'Full belly',short:'Full',col:'#f2c14e',mins:1,tip:'You ate something warm: icy water chills you 40% slower.'},
  line:{name:'Strong line',short:'Strong line',col:'#c8742b',mins:4,tip:'Your fishing line is reinforced with wire: reeling is 50% easier.'}};
const PERKS={
  jacket:{name:'Thermal jacket',price:25,pins:1,tip:'Icy water chills you 40% slower, for good.'},
  lamp:{name:'Headlamp',price:18,tip:'Lights your way at night.'},
  reel:{name:'Pro reel',price:20,tip:'Reeling in is 30% easier, for good.'},
  pockets:{name:'Big pockets',price:30,tip:'9 more slots in your bag.'}};
const SHOP=[['fish',4],['rope',5],['plank',5],['battery',8]];
function hasBuff(id){return (ECO.buffs[id]||0)>0;}
function addBuff(id,mins){ECO.buffs[id]=Math.max(ECO.buffs[id]||0,0)+(mins||BUFFS[id].mins)*60;drawBuffs(true);}
function ecoCold(){return (ECO.perks.jacket?0.6:1)*(hasBuff('soup')?0.4:1)*(hasBuff('belly')?0.6:1);}
function ecoSpeed(){return (hasBuff('grip')?1.3:1)*(SLED.on?1.6:1)*skateSpeed();}
function ecoReel(){return (ECO.perks.reel?1.3:1)*(hasBuff('lure')?1.7:1)*(hasBuff('line')?1.5:1);}
function applyPerks(){BAGCAP=ECO.perks.pockets?45:36;}
// ---------- the buff chips on screen ----------
function drawBuffs(force){const el=$('buffs');if(!el)return;const ids=Object.keys(ECO.buffs).filter(id=>ECO.buffs[id]>0&&BUFFS[id]);
  const key=ids.map(id=>id+':'+Math.ceil(ECO.buffs[id])).join(',');if(!force&&key===el._k)return;el._k=key;
  el.innerHTML=ids.map(id=>{const b=BUFFS[id],t=Math.ceil(ECO.buffs[id]);return `<span class="buff" style="--bc:${b.col}" title="${b.name}: ${b.tip}">${b.short} <b>${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}</b></span>`;}).join('');}
// ---------- penguins near you (for feeding, tickling and gifts) ----------
function nearPenguin(r){const p=player.position;let best=null,bd=r||4.5;for(const a of PG){if(a.hide||a.gone)continue;const d=Math.hypot(a.x-p.x,a.z-p.z);if(d<bd){bd=d;best=a;}}return best;}
const pPos=a=>new THREE.Vector3(a.x,(a.y!=null?a.y:GY),a.z);
function happyPenguin(a,n){for(let i=0;i<(n||3);i++)heart(pPos(a),6);chirp(6);a.yaw=Math.atan2(player.position.x-a.x,player.position.z-a.z);}
// ---------- what each item does ----------
// Each use: [label, run, ready() -> true or a reason it can't be done now]
function itemUses(id){const U=[];const pen=()=>nearPenguin()?true:'Walk up to a penguin first';
  if(FOOD.includes(id)){
    U.push(['Eat',()=>{invTake(id,1);coldness=Math.max(0,coldness-(id==='krill'?0.15:0.35));addBuff('belly');pHappy=1;actionbar('Yum! You feel warmer.');}]);
    U.push(['Feed a penguin',()=>{const a=nearPenguin();if(!a)return;invTake(id,1);happyPenguin(a,4);if(hasBuff('perfume')||rnd()<0.35)addPeb(1,'a thank-you pebble');else actionbar('The penguin gobbles it up!');},pen]);}
  if(TRASH.includes(id))U.push(['Recycle',()=>{let n=0;for(const t of TRASH){const c=invCount(t);if(c){invTake(t,c);n+=c;}}addPeb(n*RECYCLE_PAY,'recycled '+n+' piece'+(n===1?'':'s')+' of trash');puff(RECYCLE.x,GY+1.2,RECYCLE.z,6,0.6);popSnd();},
    ()=>Math.hypot(player.position.x-RECYCLE.x,player.position.z-RECYCLE.z)<4.5?true:'Take it to the recycling bins by the east road into town']);
  if(id==='rope'||id==='plank')U.push(['Craft a sled',()=>{invTake('rope',2);invTake('plank',4);invAdd('sled',1);toast('You made a sled!','Pick it in your hotbar and press Use to ride.','sled');},
    ()=>invCount('rope')>=2&&invCount('plank')>=4?true:'Needs 2 rope and 4 planks (you have '+invCount('rope')+' and '+invCount('plank')+')']);
  if(id==='sled')U.push([SLED.on?'Get off the sled':'Ride the sled',()=>sledToggle(),()=>SLED.on||(!curRoom&&!swimming)?true:'Go outside onto the snow first']);
  if(id==='feather')U.push(['Tickle a penguin',()=>{const a=nearPenguin();if(!a)return;happyPenguin(a,5);if(hasBuff('perfume')||rnd()<0.2)addPeb(1,'the penguin giggles and gives you a pebble');else actionbar('Hee hee! The penguin wriggles.');},pen]);
  if(id==='shell')U.push(['Give it to a penguin',()=>{const a=nearPenguin();if(!a)return;invTake('shell',1);happyPenguin(a,8);addPeb(2+(rnd()<0.5?1:0),'the penguin loves the shiny shell');},pen]);
  if(id==='medal')U.push(['Show it off',()=>{let n=0;for(const a of PG){if(a.hide||a.gone)continue;if(Math.hypot(a.x-player.position.x,a.z-player.position.z)<9&&n<10){heart(pPos(a),5);n++;}}chirp(10);actionbar(n?'The penguins clap for your medal!':'No one is around to see it');}]);
  if(id==='antenna')U.push(['Listen to TEF radio',()=>{const f=RADIOFACTS[(ECO.rf=(ECO.rf||0)+1)%RADIOFACTS.length];toast('TEF radio',f,'antenna');}]);
  if(id==='battery')U.push(['Light a lantern',()=>{invTake('battery',1);placeLantern();actionbar('A little lantern glows on the snow.');},()=>!curRoom&&!swimming?true:'Go outside first']);
  if(id==='wire')U.push(['Strengthen your line',()=>{invTake('wire',1);addBuff('line');actionbar('Your fishing line is extra strong now.');},()=>invCount('rod')?true:'You need a fishing rod']);
  if(id==='axes')U.push(['Cut a fishing hole',()=>cutHole(),()=>holeSpotOk()]);
  if(id==='rod')U.push(['How to fish',()=>actionbar('Walk up to trash in the water, a bubbling fishing spot or a hole you cut, then press Fish.')]);
  if(id==='tefpin')U.push(['Spend it at the market',()=>actionbar('TEF pins are worth 10 pebbles, and the Thermal jacket needs one.')]);
  toolUses(id,U);   // binoculars, shovel, skates, whistle, ice sculpture (p74_life)
  return U;}
const RADIOFACTS=["Emperor penguins can dive deeper than 500 metres and hold their breath for over 20 minutes.",
  "In winter, emperor penguin dads balance the egg on their feet for about two months, without eating.",
  "Antarctica holds about 70% of the world's fresh water, frozen in its ice sheet.",
  "Krill are tiny, but there are so many that they may outweigh all the people on Earth.",
  "Sea ice is where emperor penguins raise their chicks. As the planet warms, that ice is melting earlier.",
  "Recycling one plastic bottle saves enough energy to power a light bulb for hours.",
  "The Earth Foundation backs young people with ideas to protect the planet. Maybe you're next!",
  "Penguins huddle together and take turns on the cold outside edge, so everyone stays warm."];
// ---------- the bag's info panel: what it is, what it's worth, and buttons to use it ----------
function bagInfo(s,i){const t=$('invInfo');if(!s){t.innerHTML='<i>Tap an item to pick it up, then tap another slot to move it. You can also drag it.</i>';return;}
  const it=ITEMS[s.id],v=VALUE[s.id],val=TRASH.includes(s.id)?`Recycle it at the recycling bins for ${RECYCLE_PAY} pebbles`:v?`Market value: ${v} pebble${v===1?'':'s'} each`:s.id==='medal'?'A keepsake (not for sale)':'';
  t.innerHTML=`<b>${it.name}</b><span class="k">${it.kind}</span><span>${it.tip}</span>${val?`<span class="val"><img src="${ICONS.pebble}" alt="">${val}</span>`:''}<div class="uses"></div>`;
  const ub=t.querySelector('.uses');for(const [label,run,ready] of itemUses(s.id)){const ok=ready?ready():true,b=document.createElement('button');b.type='button';b.className='mcb';b.textContent=label;
    if(ok!==true){b.classList.add('off');b.title=ok;}b.onclick=e=>{e.stopPropagation();const r=ready?ready():true;if(r!==true){actionbar(r);return;}run();drawInv();bagInfo(INV[i],i);};ub.appendChild(b);}}
// ---------- using the selected hotbar item (Q, or the Use button) ----------
function selUse(){const s=INV[selSlot];if(!s||chapter!=='free'||cut||CL.on)return null;const u=itemUses(s.id).filter(x=>!['How to fish','Spend it at the market'].includes(x[0]));if(!u.length)return null;
  for(const x of u){const r=x[2]?x[2]():true;if(r===true)return x;}return u[0];}
function useSelected(){const u=selUse();if(!u)return;const r=u[2]?u[2]():true;if(r!==true){actionbar(r);return;}u[1]();drawHotbar();}
// ---------- the market: any stall in the town ----------
function marketNear(p){for(const st of STALLS){if(st.x==null)continue;const f=rot2(st.x,st.z,st.rot)(0,1.9);if(Math.hypot(p.x-f[0],p.z-f[1])<2.6)return st;}return null;}
let MK={tab:'sell',stall:null};
function openMarket(){MK.stall=marketNear(player.position);toggleInv(false);toggleTasks(false);$('market').classList.add('open');drawMarket();}
function closeMarket(){$('market').classList.remove('open');}
function drawMarket(){const L=$('mkList');$('mkName').textContent=MK.stall?MK.stall.name.replace(/\b\w/g,c=>c.toUpperCase()).replace(/\B\w+/g,w=>w.toLowerCase())+' · Market':'Market';drawPeb();
  document.querySelectorAll('#market .mkTab').forEach(b=>b.classList.toggle('on',b.dataset.t===MK.tab));L.innerHTML='';
  const row=(icon,title,sub,btns)=>{const d=document.createElement('div');d.className='mkRow';d.innerHTML=`<img src="${icon}" alt=""><div><b>${title}</b><span>${sub}</span></div><div class="mkB"></div>`;
    const bb=d.querySelector('.mkB');for(const [lab,fn,ok] of btns){const b=document.createElement('button');b.type='button';b.className='mcb';b.textContent=lab;if(ok===false)b.classList.add('off');b.onclick=e=>{e.stopPropagation();if(ok===false)return;fn();drawMarket();drawHotbar();};bb.appendChild(b);}L.appendChild(d);};
  if(MK.tab==='sell'){const seen={};let any=false;
    for(let i=0;i<BAGCAP;i++){const s=INV[i];if(!s||seen[s.id])continue;seen[s.id]=1;const v=VALUE[s.id],n=invCount(s.id);
      if(v>0){any=true;row(ICONS[s.id],`${ITEMS[s.id].name} ×${n}`,`${v} pebble${v===1?'':'s'} each`,[['Sell 1',()=>{invTake(s.id,1);addPeb(v,'sold '+ITEMS[s.id].name.toLowerCase());}],['Sell all',()=>{invTake(s.id,n);addPeb(v*n,'sold '+n+' × '+ITEMS[s.id].name.toLowerCase());}]]);}
      else if(TRASH.includes(s.id)){any=true;row(ICONS[s.id],`${ITEMS[s.id].name} ×${n}`,`The market doesn't buy trash. Recycle it at the recycling bins for ${RECYCLE_PAY} pebbles each.`,[]);}}
    if(!any)L.innerHTML='<p class="mkEmpty">Nothing to sell yet. Catch fish, find shells and feathers, or fish things out of the water.</p>';}
  else{const h=t=>{const e=document.createElement('h4');e.textContent=t;L.appendChild(e);};drawStock(h,row);}}   // each stall's own goods (p74_life)
// ---------- the sled ----------
const SLED={on:false,g:null};
function sledToggle(){SLED.on=!SLED.on;if(SLED.on){if(!SLED.g){const g=new THREE.Group();box(g,1.1,0.12,2.0,0x8a5a36,0,0.32,0);box(g,1.0,0.04,1.8,0xa8744a,0,0.39,0);
      for(const sx of[-0.48,0.48]){box(g,0.08,0.08,2.3,0x5d6673,sx,0.05,0.05);box(g,0.08,0.3,0.08,0x6d4429,sx,0.2,0.6);box(g,0.08,0.3,0.08,0x6d4429,sx,0.2,-0.6);box(g,0.08,0.3,0.08,0x5d6673,sx,0.2,1.2);}SLED.g=g;}
    player.add(SLED.g);ownPose=sledPose;actionbar('Wheee! Press Use again to get off.');}
  else{if(SLED.g&&SLED.g.parent)SLED.g.parent.remove(SLED.g);if(ownPose===sledPose)ownPose=null;}drawHotbar();}
function sledPose(){P.legL.rotation.set(-1.45,0,-0.08);P.legR.rotation.set(-1.45,0,0.08);P.armL.rotation.set(-0.5,0,-0.3);P.armR.rotation.set(-0.5,0,0.3);return -0.25;}
// ---------- fishing holes cut with the ice axes ----------
const HOLES=[];
function holeSpotOk(){const p=player.position;if(chapter!=='free')return 'Not here';if(curRoom||swimming)return 'Go out onto the ice first';
  const onPond=Math.hypot(p.x-POND.x,p.z-POND.z)<POND.r+1.5,onSea=p.x<-160&&p.z>18&&p.z<80&&p.x-edgeX(p.z)<10;
  return onPond||onSea||holeEdge()?true:'Stand at the edge of any water to cut a hole: the frozen pond, the sea ice, or any shore';}
// anywhere at the water's edge: if there is open water just ahead, the hole is cut in the ice at the very edge of the shore
function holeEdge(){const p=player.position,d=fwdOf(player.rotation.y);if(gH(p.x,p.z)<-30.7)return null;
  for(let k=0.6;k<=3.4;k+=0.4){const x=p.x+d.x*k,z=p.z+d.z*k;if(gH(x,z)<-30.7){const kk=Math.max(0.9,k-0.7);return {x:p.x+d.x*kk,z:p.z+d.z*kk};}}return null;}
function cutHole(){const p=player.position,d=fwdOf(player.rotation.y),e=holeEdge(),x=e?e.x:p.x+d.x*1.8,z=e?e.z:p.z+d.z*1.8;if(HOLES.length>=2){const o=HOLES.shift();scene.remove(o.g);}
  const g=grp(scene,x,GY+0.03,z),disk=new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.85,0.06,16),new THREE.MeshLambertMaterial({color:0x0c2a48,emissive:0x061626}));g.add(disk);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;box(g,0.36,0.18,0.36,0xe8f6ff,Math.cos(a)*1.05,0.06,Math.sin(a)*1.05);}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.05,6,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.6}));ring.rotation.x=Math.PI/2;ring.position.y=0.05;g.add(ring);
  HOLES.push({x,z,g,ring,t:150});puff(x,GY+0.4,z,10,0.9);popSnd();shake=Math.max(shake,0.08);
  P.armR.rotation.set(-2.6,0,0);actionbar('Chip, chip... a fishing hole! Stand next to it and press Fish.');}
// ---------- little lanterns you can light with a battery ----------
const LANTS=[];
function placeLantern(){const p=player.position,d=fwdOf(player.rotation.y),x=p.x+d.x*1.4,z=p.z+d.z*1.4,y=standY(x,z);if(LANTS.length>=3){const o=LANTS.shift();scene.remove(o.g);}
  const g=grp(scene,x,y,z);box(g,0.42,0.08,0.42,0x3e2715,0,0.04,0);box(g,0.32,0.4,0.32,0xffd36b,0,0.28,0,false).material=new THREE.MeshBasicMaterial({color:0xffd36b});box(g,0.46,0.08,0.46,0x3e2715,0,0.52,0);
  const h=new THREE.Sprite(HALOMAT.clone());h.scale.set(3.2,3.2,1);h.position.y=0.3;g.add(h);LANTS.push({g,h,t:240});}
// ---------- night lights: lantern posts glow, and the headlamp ----------
const HALOMAT=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,32);
  gr.addColorStop(0,'rgba(255,220,140,0.95)');gr.addColorStop(0.35,'rgba(255,190,90,0.45)');gr.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
  return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});})();
const LAMPGLOW=(()=>{if(!LAMPS.length)return null;const g=new THREE.Group();
  const im=new THREE.InstancedMesh(BOX,new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0}),LAMPS.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(0.47,0.5,0.47);
  LAMPS.forEach(([x,y,z],i)=>{m4.compose(new THREE.Vector3(x,y,z),q,sc);im.setMatrixAt(i,m4);});g.add(im);
  const pos=new Float32Array(LAMPS.length*3);LAMPS.forEach(([x,y,z],i)=>pos.set([x,y,z],i*3));const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pm=new THREE.PointsMaterial({size:3.4,map:HALOMAT.map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:false});const pts=new THREE.Points(geo,pm);pts.frustumCulled=false;g.add(pts);
  g.visible=false;scene.add(g);return {g,im,pm};})();
const HEADLAMP=new THREE.PointLight(0xffe9c0,0,12,2);scene.add(HEADLAMP);
function nightLamps(k){const glow=sstep(0.42,0.8,k);if(LAMPGLOW){LAMPGLOW.g.visible=glow>0.02;LAMPGLOW.im.material.opacity=glow;LAMPGLOW.pm.opacity=0.85*glow;}
  for(const l of LANTS)l.h.material.opacity=0.35+0.65*glow;
  const lamp=ECO.perks.lamp&&glow>0.02&&stage==='play'&&!curRoom;HEADLAMP.intensity=lamp?0.9*glow:0;if(lamp){const d=fwdOf(player.rotation.y);HEADLAMP.position.set(player.position.x+d.x*2.2,player.position.y+2.6,player.position.z+d.z*2.2);}}
// ---------- every frame ----------
function ecoTick(dt){let ch=false;
  {const G=ROADOUT.gate,d=Math.hypot(player.position.x-G.x,player.position.z-G.z);if(stage==='play'&&!cut&&d<6.5&&!ROADOUT.told){ROADOUT.told=true;actionbar('The road out of the valley is closed for now. New lands are coming soon!');}else if(d>11)ROADOUT.told=false;}   // the closed gate at the top of the roadfor(const id in ECO.buffs)if(ECO.buffs[id]>0){ECO.buffs[id]-=dt;if(ECO.buffs[id]<=0){delete ECO.buffs[id];ch=true;if(BUFFS[id])actionbar(BUFFS[id].name+' wore off');}}drawBuffs(ch);
  for(let i=HOLES.length-1;i>=0;i--){const h=HOLES[i];h.t-=dt;h.ring.scale.setScalar(1+Math.sin(time*2.4+i)*0.12);if(h.t<=0){scene.remove(h.g);HOLES.splice(i,1);}}
  for(let i=LANTS.length-1;i>=0;i--){const l=LANTS[i];l.t-=dt;if(l.t<=0){scene.remove(l.g);LANTS.splice(i,1);}}
  if(SLED.on&&(cut||dOpen||curRoom||swimming||chapter!=='free'))sledToggle();
  // the Use button, next to Talk and Pet
  const u=$('use');if(u){const x=stage==='play'&&!dOpen&&!inputLock&&!cut&&!ownP&&!CL.on&&!FISH.o&&chapter==='free'?selUse():null;const show=!!x&&!(nearTalk&&x[0].indexOf('penguin')<0);
    u.style.display=show?'block':'none';if(show&&u.textContent!==x[0])u.textContent=x[0];}}
// ---------- saving ----------
function ecoSave(){return {peb:ECO.peb,perks:{...ECO.perks},buffs:{...ECO.buffs},earned:ECO.earned,day:Math.round(DAY.t),chests:[...ECO.chests],hatch:HATCH.n};}
function ecoLoad(o){o=o||{};ECO.peb=Math.max(0,o.peb|0);ECO.perks=Object.assign({},o.perks||{});ECO.buffs={};for(const k in(o.buffs||{}))if(BUFFS[k]&&o.buffs[k]>0)ECO.buffs[k]=+o.buffs[k];ECO.earned=o.earned|0;
  if(o.day!=null)DAY.t=+o.day||0;hatchLoad(o.hatch|0);ECO.chests=Array.isArray(o.chests)?o.chests.slice():[];CHESTS.forEach(c=>chestLid(c,ECO.chests.includes(c.id)?1:0));applyPerks();drawBuffs(true);drawPeb();}
// ---------- treasure chests in the ice cave's crystal chamber: each opens once and gives you its loot ----------
const CHESTS=(()=>{const R=WX.cave.R,W=0x8a5a36,D=0x5e3b22,GOLD=0xf2c94c;
  const spots=[{id:'cave1',l:[-4.4,-1.4],loot:{peb:12,squid:2}},{id:'cave2',l:[4.4,-2.0],loot:{peb:8,rope:2,plank:2}},{id:'cave3',l:[1.6,-5.3],loot:{peb:20,tefpin:1}}];
  return spots.map(s=>{const [x,z]=toWorld(R,s.l[0],s.l[1]),g=grp(scene,x,R.y,z);g.rotation.y=Math.atan2(R.x-x,R.z-z);
    box(g,1.1,0.6,0.72,W,0,0.3,0);for(const y of[0.08,0.54])box(g,1.14,0.08,0.76,D,0,y,0);for(const sx of[-0.45,0.45])box(g,0.08,0.62,0.76,D,sx,0.31,0);
    const lid=grp(g,0,0.6,-0.36);box(lid,1.1,0.24,0.72,W,0,0.12,0.36);box(lid,1.14,0.07,0.76,D,0,0.22,0.36);for(const sx of[-0.45,0.45])box(lid,0.08,0.26,0.76,D,sx,0.12,0.36);
    box(g,0.18,0.22,0.06,GOLD,0,0.52,0.39);const glow=box(g,0.9,0.05,0.5,0xfff1a8,0,0.58,0);glow.visible=false;outline(g,0.04);
    colliders.push({x0:x-0.6,x1:x+0.6,z0:z-0.6,z1:z+0.6});return {...s,x,z,g,lid,glow,k:0};});})();
function chestLid(c,k){c.k=k;c.lid.rotation.x=-1.75*k;c.glow.visible=k>0.05;}
function chestNear(p){if(curRoom!==WX.cave.R)return null;for(const c of CHESTS)if(!ECO.chests.includes(c.id)&&Math.hypot(p.x-c.x,p.z-c.z)<2.1)return c;return null;}
function openChest(){const c=chestNear(player.position);if(!c)return;ECO.chests.push(c.id);popSnd();chirp(3);const parts=[];
  for(const [id,n] of Object.entries(c.loot)){if(id==='peb'){addPeb(n,'from a treasure chest');parts.push(n+' pebbles');}else{invAdd(id,n);parts.push((n>1?n+' ':'')+ITEMS[id].name);}}
  drawHotbar();toast('Treasure chest!',parts.join(', '),'shell');let t=0;const iv=setInterval(()=>{t+=0.05;chestLid(c,Math.min(1,t/0.6));if(t%0.2<0.05)puff(c.x,R0y(c)+0.9,c.z,3,0.5);if(t>=0.6)clearInterval(iv);},50);
  if(typeof saveGame==='function')saveGame();}
function R0y(c){return c.g.position.y;}
// ---------- buttons and keys ----------
$('use').addEventListener('click',e=>{e.stopPropagation();useSelected();});
$('mkClose').addEventListener('click',e=>{e.stopPropagation();closeMarket();});
document.querySelectorAll('#market .mkTab').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();MK.tab=b.dataset.t;drawMarket();}));
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('market').classList.contains('open'))closeMarket();});
document.querySelectorAll('.pebIcon').forEach(i=>i.src=ICONS.pebble);

// ======================================================================
// THE ICE RESCUE (from the voice script), at the south end of the big bay.
// The glacier is melting: meltwater pours off it, and a sheet of sea ice has already cracked off. While the
// chick's parents tell you about it, the sheet breaks away and drifts off, and the icequake shakes a giant
// icicle off the glacier. It lies across the ice like a huge wall, with the chicks stuck on the far side.
// You climb it dodging ice that breaks off the top, rest, climb down, rope the chicks, climb back up and
// loosen the rope: they dive into the water in front of the wall and swim to their parents.
// Then, on the cliff top by the ice arch, a shadow is watching...
// ======================================================================
const BAY=WX.bay;
// ---------- the giant icicle: hanging under the glacier's lip, then lying across the ice ----------
// local frame: origin at the tip, axis +Y to the thick broken base. It stays thick for most of its length and tapers fast to the tip.
const ICL={L:30,RB:13.5,RT:2.4,th:-1.478,hang:new THREE.Vector3(BAY.X0,GY+2.4,BAY.ZT),rest:new THREE.Vector3(BAY.X0-4,GY+1.0,BAY.ZT),hanging:true};
const WXC=ICL.rest.x;   // the lying wall's axis
const icR=y=>ICL.RT+(ICL.RB-ICL.RT)*Math.sqrt(clamp(y/ICL.L,0,1));
ICL.g=(()=>{const g=new THREE.Group(),cells=[];
  for(let j=-1;j<=ICL.L;j++){const y=j+0.5,r=j<0?0.7:icR(y),R=Math.ceil(r);
    for(let i=-R;i<=R;i++)for(let k=-R;k<=R;k++){const d=Math.hypot(i,k);if(d>r)continue;
      if(j>=0&&j<ICL.L-1&&d<r-1.25)continue;                       // hollow inside: only the skin is drawn
      if(j===ICL.L&&(d>r*0.8||hsh(i+40,k+40)<0.45))continue;         // the broken, jagged base
      cells.push([i,y,k,Math.atan2(k,i)]);}}
  const im=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x1a3654}),cells.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),one=new THREE.Vector3(1.02,1.02,1.02),col=new THREE.Color();
  cells.forEach(([i,y,k,an],n)=>{m4.compose(new THREE.Vector3(i,y,k),q,one);im.setMatrixAt(n,m4);const streak=Math.sin(an*7+y*0.15)>0.75,v=0.86+hsh(i*7+n%5,k*3)*0.12;
    col.setRGB(streak?v*0.86:v*0.93,streak?v*0.95:v*0.99,1);im.setColorAt(n,col);});
  im.castShadow=!LITE;im.receiveShadow=true;g.add(im);scene.add(g);return g;})();
function icicleHang(){ICL.g.position.copy(ICL.hang);ICL.g.rotation.set(0,0,0);ICL.hanging=true;}
function icicleRest(){ICL.g.position.copy(ICL.rest);ICL.g.rotation.set(ICL.th,0,0);ICL.hanging=false;}
icicleHang();
// the lying icicle as a wall: at a given z, its axis height and radius
const WALL={ca:Math.cos(ICL.th),sa:-Math.sin(ICL.th)};
function wallAt(z){const a=clamp((ICL.rest.z-z)/WALL.sa,0,ICL.L);return {a,r:icR(a),cy:ICL.rest.y+WALL.ca*a};}
// a point on the wall's surface: phi 0 = east (your side), PI/2 = the top, PI = west (the chicks' side)
function facePt(z,phi,off){const w=wallAt(z),rr=w.r+(off||0);return new THREE.Vector3(WXC+rr*Math.cos(phi),w.cy+rr*Math.sin(phi),z);}
function phiFoot(z,east){const w=wallAt(z),s=Math.asin(clamp((GY+0.05-w.cy)/w.r,-1,1));return east?s:Math.PI-s;}
const footX=(z,east)=>{const w=wallAt(z),h=w.cy-GY,dx=Math.sqrt(Math.max(0,w.r*w.r-h*h));return WXC+(east?dx:-dx);};
const CLOFF=1.25;   // how far the climber stays off the ice (the blocks stick out, and so does your big head)
// ---------- the sea ice at the bay's south end, the crack of open water, and the crate with the ice axes ----------
const BAYICE=box(scene,28.5,0.6,37,0xe6f1fb,-191.75,GY-0.26,54.5,false);BAYICE.visible=false;
function onBayIce(x,z){return BAYICE.visible&&x>-206&&x<-177.5&&z>36&&z<73;}
// the strip of open water along the foot of the fallen icicle, on your side
const CRACKW=(()=>{const za=34,zb=71,W=3.6,m=new THREE.Group(),segs=[],mat=new THREE.MeshPhongMaterial({color:0x163f66,emissive:0x081a2c,shininess:80,specular:0x88bbe0});
  for(let z=za;z<zb;z+=1.5){const s=new THREE.Mesh(BOX,mat);s.scale.set(W,0.08,1.62);s.position.set(footX(z+0.75,true)+0.15+W/2,GY+0.06,z+0.75);m.add(s);segs.push(s);}
  m.visible=false;scene.add(m);
  const ed=new THREE.Group();for(let z=za;z<zb;z+=0.9){const x=footX(z,true)+0.15;for(const o of[0,W])if(hsh(z*3|0,o|0)>0.3){const b=box(ed,0.6+hsh(z|0,7)*0.5,0.35,0.7,0xf4faff,x+o+(o?0.25:-0.25),GY+0.12,z,false);b.rotation.y=hsh(z|0,o|0)*2;}}
  ed.visible=false;scene.add(ed);
  const C={m,ed,W,za,zb,east:z=>footX(clamp(z,za,zb),true)+0.15+W};
  C.setOpen=k=>{segs.forEach(s=>{s.scale.x=Math.max(0.05,W*k);s.position.x=footX(s.position.z,true)+0.15+W*k/2;});};return C;})();
const ZC=47.2;   // where you climb
const LAKE={meet:new THREE.Vector3(CRACKW.east(ZC)+6.2,GY,ZC+2.5),axes:new THREE.Vector3(CRACKW.east(ZC-3.8)+3.6,GY,ZC-3.8),bank:()=>CRACKW.east(ZC)+0.6};
const PARENTS=[blockPenguin(-168.8,ZC-0.8,-Math.PI/2,1.12),blockPenguin(-169.0,ZC+1.6,-Math.PI/2,1.2)];PARENTS.forEach(o=>o.g.visible=false);   // the mother, the father
const AXSPOT=grp(scene,LAKE.axes.x,GY,LAKE.axes.z);AXSPOT.visible=false;box(AXSPOT,1.1,0.6,0.7,0x8a5a36,0,0.3,0);
function axeMesh(){const g=new THREE.Group();box(g,0.07,0.75,0.07,0x6d4429,0,0,0);box(g,0.08,0.1,0.48,0x9aa3ad,0,0.36,0.12);box(g,0.06,0.06,0.16,0x5d6673,0,0.36,-0.14);return g;}
{const a=axeMesh(),b=axeMesh();a.rotation.z=1.4;a.position.set(-0.2,0.66,0);b.rotation.z=1.6;b.position.set(0.25,0.66,0.12);AXSPOT.add(a,b);AXSPOT.userData.ax=[a,b];}
let HANDAX=null;
function holdAxes(on){if(HANDAX){HANDAX.forEach(m=>m.parent&&m.parent.remove(m));HANDAX=null;}if(!on)return;HANDAX=[axeMesh(),axeMesh()];
  HANDAX[0].position.set(0,-0.7,0.18);HANDAX[0].rotation.x=1.2;P.armL.add(HANDAX[0]);HANDAX[1].position.set(0,-0.7,0.18);HANDAX[1].rotation.x=1.2;P.armR.add(HANDAX[1]);}
const ROPE=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3)),new THREE.LineBasicMaterial({color:0xd9a86a}));ROPE.visible=false;ROPE.frustumCulled=false;scene.add(ROPE);
// the penguins who used to stand along this shore have moved up the coast (they would be in the glacier, the crack and the wall)
for(const a of PG)if(a.x<-160&&a.z>36)a.gone=true;
// the shore stays clear: keep out of the glacier, and (after the crash) out of the crack and the chicks' side
let BAYCOLS=0;
function bayColliders(stage){if(stage<=BAYCOLS)return;if(stage>=1&&BAYCOLS<1)colliders.push({x0:-210,x1:-178.2,z0:36,z1:74});
  if(stage>=2&&BAYCOLS<2)for(let z=34;z<74;z+=2)colliders.push({x0:-210,x1:Math.min(CRACKW.east(z),CRACKW.east(z+2))-0.3,z0:z,z1:z+2});BAYCOLS=stage;}
// ---------- the melting: meltwater pouring off the glacier, pools on the sea ice, drips, and a sheet of ice that has cracked off ----------
const MELT=(()=>{const M={on:false,t:0,falls:[],drips:[],ponds:new THREE.Group()};scene.add(M.ponds);M.ponds.visible=false;
  const wmat=new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:0.72,depthWrite:false}),gmat=new THREE.MeshBasicMaterial({color:0xdff6ff,transparent:true,opacity:0.22,depthWrite:false}),smat=new THREE.MeshBasicMaterial({color:0xf4fdff,transparent:true,opacity:0.92,depthWrite:false}),
    pmat=new THREE.MeshPhongMaterial({color:0x58aee2,emissive:0x0c2a44,shininess:100,specular:0xcfeeff});
  const pond=(par,x,y,z,r)=>{for(const [w,d,a] of [[2,1.4,0],[1.4,2,0.4],[1.6,1.6,0.8]]){const m=new THREE.Mesh(BOX,pmat);m.scale.set(w*r,0.03,d*r);m.position.set(x,y,z);m.rotation.y=a+hsh(x|0,z|0);par.add(m);}};
  // each fall pours from the glacier's top edge and runs down its face, hugging it all the way to the ground (the face leans out, so it bends)
  // (this follows the same shape the glacier is built with: its height, how far it leans out, and the jitter of its front blocks)
  for(const dx of [-17,-23,16,22]){const x=BAY.X0+dx,ax=Math.abs(dx),lean=ax<15?15:Math.max(0,15-(ax-15)*2.5),
      faceZ=y=>Math.ceil(BAY.CZ-lean*Math.pow(y/BAY.TOPY,2)+(hsh(x,y)-0.5)*0.9),topAt=z=>BAY.TOPY-Math.max(0,ax-13)*2.3+Math.floor((fbm(x*0.21,z*0.19)-0.5)*3);
    let yt=-1;for(let y=0;y<40;y++){if(y+0.5<topAt(faceZ(y)))yt=y;}if(yt<4)continue;
    let y0=0;while(y0<yt&&y0+0.5<groundY(x,faceZ(y0))-GY-0.3)y0++;   // the layers buried in the ground don't count
    const g=new THREE.Group(),wd=ax>20?1.2:1.6,zAt=y=>{const l=clamp(Math.floor(y-GY),y0,yt);return faceZ(l)-0.51-0.24;};
    for(let y=y0;y<=yt;y++){const z=faceZ(y)-0.51,c=new THREE.Mesh(BOX,wmat);c.scale.set(wd,1.04,0.36);c.position.set(x,GY+y+0.5,z-0.2);g.add(c);
      const gl=new THREE.Mesh(BOX,gmat);gl.scale.set(wd*2.2,1.04,0.28);gl.position.set(x,GY+y+0.5,z-0.12);g.add(gl);}
    const top=GY+yt+0.9,yb=Math.max(GY+0.05,groundY(x,faceZ(y0))+0.05),z=zAt(GY+y0),h=top-yb;
    const st=[];for(let j=0;j<5;j++){const s=new THREE.Mesh(BOX,smat);s.scale.set(wd*0.7,2.2,0.46);s.position.set(x,top-j*h/5,zAt(top-j*h/5));g.add(s);st.push(s);}
    const onIce=x>-206&&x<-177.5&&z<73;g.visible=false;scene.add(g);pond(onIce?M.ponds:g,x,yb+0.02,z-0.9,1.3);M.falls.push({g,st,x,z,top,yb,zAt});}
  [[-201,52,1.3],[-190,40,1.5],[-196,44,1.0],[-185,63,1.2],[-203,63,1.1]].forEach(([x,z,r])=>pond(M.ponds,x,GY+0.07,z,r));
  // the outer sheet of sea ice: already cut off by a dark crack. The quake breaks it away and it drifts off into the bay
  // it floats in the open water off the bay ice, with a strip of water between them; in the icequake it drifts off across the water
  const F=new THREE.Group();box(F,11,0.6,7,0xe6f1fb,0,GY-0.26,0,false);pond(F,-2,GY+0.07,-0.6,1.2);pond(F,2.6,GY+0.07,1.4,0.9);
  for(let x=-5;x<=5;x+=1.1)if(hsh(x*5|0,2)>0.35)box(F,0.6,0.3,0.6,0xf4faff,x,GY+0.12,3.3,false);   // the broken edge it cracked off along
  F.position.set(-193,0,29.4);F.visible=false;scene.add(F);M.floe=F;M.home=F.position.clone();M.away=new THREE.Vector3(-186.4,0,27.6);M.awayRot=-0.24;
  M.crack=box(scene,11.4,0.05,0.42,0x123553,-193,GY+0.07,33.2,false);M.crack.visible=false;
  for(let i=0;i<14;i++){const d=new THREE.Mesh(BOX,smat);d.scale.set(0.12,0.32,0.12);d.visible=false;scene.add(d);M.drips.push(d);}
  return M;})();
function meltShow(on,drifted){MELT.on=on;MELT.ponds.visible=on;MELT.falls.forEach(f=>f.g.visible=on);MELT.floe.visible=on;
  if(drifted){MELT.floe.position.copy(MELT.away);MELT.floe.rotation.y=MELT.awayRot;MELT.crack.visible=false;}else{MELT.floe.position.copy(MELT.home);MELT.floe.rotation.y=0;MELT.crack.visible=false;MELT.crack.scale.z=1;}}
function drip(x,y,z,yb){const d=MELT.drips.find(d=>!d.visible);if(!d)return;d.position.set(x,y,z);d.userData.v=0;d.userData.yb=yb;d.visible=true;}
function meltTick(dt){if(!MELT.on)return;const t=(MELT.t+=dt);
  MELT.falls.forEach((f,i)=>{const h=f.top-f.yb;f.st.forEach(s=>{let y=s.position.y-dt*9;if(y<f.yb+0.9)y+=h-1.8;s.position.y=y;s.position.z=f.zAt(y);});if((t+i*0.13)%0.4<dt)puff(f.x,f.yb+0.3,f.z-0.9,2,0.6);});
  if(ICL.hanging&&t%0.5<dt)drip(ICL.hang.x+(rnd()-.5)*0.8,ICL.hang.y-0.3,ICL.hang.z+(rnd()-.5)*0.8,GY+0.05);   // even the giant icicle is dripping
  if(t%0.3<dt){const x=BAY.X0+(rnd()-.5)*24;drip(x,GY+BAY.TOPY-1,BAY.CZ-15.3,GY+0.05);}                       // and the lip of the glacier
  MELT.drips.forEach(d=>{if(!d.visible)return;d.userData.v+=24*dt;d.position.y-=d.userData.v*dt;if(d.position.y<d.userData.yb){d.visible=false;puff(d.position.x,d.userData.yb+0.2,d.position.z,1,0.3);}});
  MELT.floe.position.y=Math.sin(t*0.9)*0.035;}
// ---------- broken lumps of ice along the top of the fallen icicle: each falling block breaks off one of these ----------
const CHUNKMAT=new THREE.MeshLambertMaterial({color:0xeaf6ff,emissive:0x23507a}),CRACKMAT=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x5a9ee0});   // a lump that is cracking loose glows
function makeChunk(){const m=new THREE.Group(),c=new THREE.Mesh(BOX,CHUNKMAT);c.scale.set(1.5,1.2,1.4);m.add(c);const c2=new THREE.Mesh(BOX,CHUNKMAT);c2.scale.set(0.8,0.7,0.8);c2.position.set(0.55,0.5,-0.35);m.add(c2);outline(m,0.06);return m;}
const CROWN=[];for(let z=41.2;z<=55.4;z+=0.75){   // more lumps than falling blocks, so every block has one to break off from
  const g=makeChunk();g.visible=false;scene.add(g);CROWN.push({g,z,used:false});}
function lumpMat(g,m){g.traverse(o=>{if(o.isMesh&&(o.material===CHUNKMAT||o.material===CRACKMAT))o.material=m;});}
function placeCrown(on){CROWN.forEach(c=>{c.used=false;c.g.visible=on;lumpMat(c.g,CHUNKMAT);if(on){c.g.position.copy(facePt(c.z,Math.PI/2-0.02,0.55));c.g.rotation.set(hsh(c.z*7|0,3)*0.5,hsh(c.z*5|0,9)*3,0);}});}
// ---------- where things are, before and after the crash ----------
const CHICKSPOT=[new THREE.Vector3(-201.4,GY+0.05,ZC-0.9),new THREE.Vector3(-201.8,GY+0.05,ZC+1.1)];
function setupLake(after){BAYICE.visible=true;meltShow(true,after);PARENTS.forEach((o,i)=>{o.g.visible=true;o.g.rotation.set(0,-Math.PI/2,0);o.g.position.set(after?-166.8:-168.8-(i?0.2:0),GY,ZC+(i?1.6:-0.8));});
  AXSPOT.visible=!after;AXSPOT.userData.ax.forEach(m=>m.visible=true);
  if(after){icicleRest();placeCrown(true);CRACKW.m.visible=CRACKW.ed.visible=true;CRACKW.setOpen(1);bayColliders(2);
    cubs.forEach((c,i)=>{c.lookP=false;c.ownY=false;c.settled=true;c.seq=null;c.runIn=null;c.spot=new THREE.Vector3(-165.2,GY,ZC+(i?2.6:-1.8));c.g.position.copy(c.spot);});return;}
  icicleHang();placeCrown(false);CRACKW.m.visible=CRACKW.ed.visible=false;bayColliders(1);
  cubs.forEach(c=>{c.lookP=false;c.settled=false;c.lead=c.trail=c.flee=c.slide=false;c.seq=null;c.runIn=null;c.ownY=true;c.mode='play';c.g.visible=true;c.b.rotation.x=0;});}
// ---------- step 3: at the bay. The parents talk about the melting ice, the sea ice breaks away (an icequake), the icicle falls, the plea ----------
function parentWave(o,on,t){if(!o.flipR)return;o.flipR.rotation.z=on?1.9+Math.sin(t*11)*0.4:0;}
// the parents flinch: a hop, flippers thrown up, leaning back (k 0..1 how scared), with a red ! over their heads
function parentsAlarm(on){PARENTS.forEach(o=>{if(on&&!o.alarm){const m=emote('!','#e4572e');m.position.y=2.75;m.scale.set(0.8,0.8,1);o.g.add(m);o.alarm=m;}if(!on&&o.alarm){o.g.remove(o.alarm);o.alarm=null;}});}
function parentsFlinch(t,k){PARENTS.forEach((o,i)=>{const hop=Math.max(0,Math.sin(Math.min(t*6+i*0.6,Math.PI)))*0.35;o.b.position.y=hop+Math.abs(Math.sin(time*16+i))*0.05*k;o.b.rotation.x=-0.28*k;
  if(o.flipL){o.flipL.rotation.z=-(0.4+2.0*k)-Math.sin(time*18+i)*0.15*k;o.flipR.rotation.z=(0.4+2.0*k)+Math.sin(time*18+i)*0.15*k;}});}
function parentsCalm(){PARENTS.forEach(o=>{o.b.position.y=0;o.b.rotation.x=0;if(o.flipL){o.flipL.rotation.z=0;o.flipR.rotation.z=0;}});}
function parentsFace(x,z,k){PARENTS.forEach(o=>{o.g.rotation.y=lerpA(o.g.rotation.y,Math.atan2(x-o.g.position.x,z-o.g.position.z),k||0.08);});}
function crackScene(){if(cut||dOpen)return;EPI.k=4;inputLock=true;bars(true);camMode='cut';const M=LAKE.meet,MO=PARENTS[0].g.position,FA=PARENTS[1].g.position;
  const lookAtP=()=>parentsFace(player.position.x,player.position.z);
  // side-on two-shot of you and the parents, with the bay behind; and a shot of one parent's face, from your side
  const two=()=>{const p=player.position,m=MO.clone().lerp(p,0.5),d=new THREE.Vector3(p.x-MO.x,0,p.z-MO.z).normalize();camCut.pos.set(m.x+d.z*5.8,GY+2.5,m.z-d.x*5.8);camCut.look.set(m.x,GY+1.3,m.z);camCut.fov=46;};
  const faceShot=o=>{const p=player.position,d=new THREE.Vector3(p.x-o.x,0,p.z-o.z).normalize();camCut.pos.set(o.x+d.x*4.4-d.z*1.2,GY+2.2,o.z+d.z*4.4+d.x*1.2);camCut.look.set(o.x,GY+1.3,o.z);camCut.fov=42;};
  const glacierShot=t=>{camCut.pos.set(BAY.X0+8,GY+12+Math.min(t,3)*0.6,18);camCut.look.set(BAY.X0,GY+15,70);camCut.fov=62;};
  const floeShot=()=>{camCut.pos.set(-176,GY+8.5,43);camCut.look.set(-192,GY+0.2,31);camCut.fov=50;};
  const turnAll=(x,z)=>{parentsFace(x,z,0.06);player.rotation.y=lerpA(player.rotation.y,Math.atan2(x-player.position.x,z-player.position.z),0.08);};
  runCut([
    {dur:0.5,start(){player.position.set(M.x,GY,M.z);player.rotation.y=Math.atan2(MO.x-M.x,MO.z-M.z);}},
    // you wave to the parents, they turn and wave back
    {dur:2.6,start(){ownPose=wavePose;},update(t){lookAtP();PARENTS.forEach((o,i)=>parentWave(o,t>0.9,time+i));
      camCut.pos.set(M.x+3.2,GY+3.0,M.z+4.6);camCut.look.set(MO.x-6,GY+1.8,MO.z-1);camCut.fov=50;}},
    // a chat about the ice
    {until:()=>!dOpen,start(){ownPose=null;PARENTS.forEach(o=>parentWave(o,false));talk('melt1');},update(){lookAtP();two();}},
    {until:()=>!dOpen,start(){talk('melt2');},update(){lookAtP();faceShot(FA);}},
    // everyone looks over at the glacier: meltwater pours off it
    {dur:2.6,update(t){turnAll(BAY.X0,ICL.hang.z);glacierShot(t);}},
    {until:()=>!dOpen,start(){talk('melt3');},update(t){turnAll(BAY.X0,ICL.hang.z);glacierShot(2.6+t);}},
    // and at the sheet of sea ice that has already cracked
    {dur:1.8,update(){turnAll(-192,33);floeShot();}},
    {until:()=>!dOpen,start(){talk('melt4');},update(){turnAll(-192,33);floeShot();}},
    // a first tremor
    {dur:1.6,start(){rumbleSnd(1.6,0.08);shake=Math.max(shake,0.12);face='surprised';},update(t){lookAtP();two();PARENTS.forEach((o,i)=>{o.b.position.y=Math.abs(Math.sin(time*9+i))*0.06;});}},
    {until:()=>!dOpen,start(){talk('melt5');},update(){lookAtP();two();shake=Math.max(shake,0.05);}},
    // the icequake: the cracked sheet breaks away and drifts off, and the whole shore shakes
    {dur:5.4,start(){face='frightened';rumbleSnd(5.2,0.34);shake=Math.max(shake,0.55);popSnd();MELT.crack.visible=true;PARENTS.forEach(o=>o.b.position.y=0);},
      update(t){const F=MELT.floe,h=MELT.home,k1=ease(Math.min(1,t/1.3)),k2=ease(clamp((t-1.1)/4.3,0,1));shake=Math.max(shake,0.12+0.3*(1-t/5.4));
        F.position.set(h.x+0.6*k1+(MELT.away.x-h.x-0.6)*k2,0,h.z-1.0*k1+(MELT.away.z-h.z+1.0)*k2);F.rotation.y=MELT.awayRot*k2;F.rotation.z=Math.sin(t*3)*0.012*(1-k2);MELT.crack.visible=false;
        if(t%0.25<0.02)puff(-198+rnd()*11,GY+0.3,35.4,3,1.0);if(t>1.2&&t%0.4<0.02)puff(F.position.x+(rnd()-.5)*10,GY+0.2,F.position.z+3.7,2,0.8);
        PARENTS.forEach((o,i)=>{o.b.position.y=Math.abs(Math.sin(time*10+i))*0.12;});
        camCut.pos.set(-171,GY+15,47);camCut.look.set(-195,GY+0.5,31);camCut.fov=54;}},
    {start(){PARENTS.forEach(o=>o.b.position.y=0);youSay('st_quake');},until(){return this.tt>1.6&&!SAY.k;},
      update(t){this.tt=t;shake=Math.max(shake,0.08);const p=player.position;player.rotation.y=lerpA(player.rotation.y,Math.atan2(-192-p.x,33-p.z),0.1);const d=fwdOf(player.rotation.y);
        camCut.pos.set(p.x+d.x*3.6+d.z*1.3,p.y+2.5,p.z+d.z*3.6-d.x*1.3);camCut.look.set(p.x,p.y+2.0,p.z);camCut.fov=46;}},
    // a loud crack from the glacier: everyone looks up at the giant icicle and jumps back in fright
    {dur:1.6,start(){PARENTS.forEach(o=>{o.g.rotation.y=Math.atan2(BAY.X0-o.g.position.x,ICL.hang.z-o.g.position.z);});player.rotation.y=Math.atan2(BAY.X0-M.x,ICL.hang.z-M.z);
        face='surprised';rumbleSnd(1.6,0.22);popSnd();chirp(10);shake=Math.max(shake,0.2);parentsAlarm(true);ownPose=()=>{P.armL.rotation.set(-2.6,0,-0.5);P.armR.rotation.set(-2.6,0,0.5);P.head.rotation.set(0.35,0,0);return 0;};},
      update(t){parentsFlinch(t,Math.min(1,t*2.5));const m=MO.clone().lerp(FA,0.5).lerp(player.position,0.3),d=new THREE.Vector3(ICL.hang.x-m.x,0,ICL.hang.z-m.z).normalize();   // their faces, looking up past us
        camCut.pos.set(m.x+d.x*5.8-d.z*1.4,GY+1.0,m.z+d.z*5.8+d.x*1.4);camCut.look.set(m.x,GY+2.1,m.z);camCut.fov=54;}},
    // the shaking cracks it loose from the glacier: chips and snow rain down from where it hangs
    {dur:2.6,start(){face='frightened';rumbleSnd(2.6,0.2);popSnd();shake=Math.max(shake,0.18);},
      update(t,dt){parentsFlinch(1,1);if(t%0.3<(dt||0.03)){const b=ICL.hang.clone().add(new THREE.Vector3((rnd()-.5)*16,ICL.L-0.5,(rnd()-.5)*10));puff(b.x,b.y,b.z,4,1.2);}
        ICL.g.rotation.z=Math.sin(t*9)*0.006*Math.min(1,t);ICL.g.position.y=ICL.hang.y-(t>1.9?0.35:0);   // a slow sway, then a jolt as it gives way
        const k=ease(Math.min(1,t/2.6));camCut.pos.set(BAY.X0+44-4*k,GY+30-3*k,16+4*k);camCut.look.set(BAY.X0,GY+15+t*1.5,ICL.hang.z);camCut.fov=56;}},
    // it falls, tips over and lands across the ice like a wall, splitting the ice in two
    {dur:3.0,start(){ICL.g.rotation.z=0;ICL.hanging=false;this.hit=false;this.tip=false;this.k=0;this.y0=ICL.hang.y-0.35;},update(t,dt){const g=ICL.g,T1=0.5,T2=1.55;
        parentsFlinch(1,1);PARENTS.forEach((o,i)=>{const z=ZC+(i?1.4:-0.6),tx=CRACKW.east(z)+5.5;o.g.position.x+=(tx-o.g.position.x)*Math.min(1,(dt||0.016)*0.9);});   // they back away from the shore
        const xs=ICL.hang.x+(ICL.rest.x-ICL.hang.x)*ease(Math.min(1,t/(T1+T2)));
        if(t<T1){const k=t/T1;g.position.set(xs,this.y0+(ICL.rest.y-this.y0)*k*k,ICL.rest.z);g.rotation.x=ICL.th*0.025*k*k;}                   // free fall: slow at first, faster
        else if(t<T1+T2){if(!this.tip){this.tip=true;popSnd();puff(ICL.rest.x,GY+0.6,ICL.rest.z,8,1.4);shake=Math.max(shake,0.35);}       // the tip strikes the ice
          const k=(t-T1)/T2,a=0.025+0.975*k*k;g.position.set(xs,ICL.rest.y,ICL.rest.z);g.rotation.x=ICL.th*a;}                                // and it tips over, faster and faster
        else{const k=Math.min(1,(t-T1-T2)/0.55);g.position.copy(ICL.rest);g.rotation.x=ICL.th*(1-Math.sin(k*Math.PI)*0.035*(1-k));        // it lands and rocks once
          if(!this.hit){this.hit=true;shake=Math.max(shake,0.9);rumbleSnd(2.2,0.32);popSnd();chirp(14);for(let z=36;z<70;z+=1.6){puff(footX(z,true)+0.5,GY+0.6,z,4,1.6);puff(footX(z,false)-0.5,GY+0.6,z,3,1.4);}
            CRACKW.m.visible=CRACKW.ed.visible=true;CRACKW.setOpen(0.05);}}
        if(this.hit){this.k=Math.min(1,this.k+dt*1.6);CRACKW.setOpen(Math.max(0.05,this.k));}
        camCut.pos.set(BAY.X0+40,GY+28,20);camCut.look.set(BAY.X0-3,GY+9+Math.max(0,1.2-t)*5,58);camCut.fov=56;}},
    // the dust settles: the chicks are stuck on the far side, and their parents can't get across
    {dur:2.2,start(){icicleRest();placeCrown(true);CRACKW.setOpen(1);bayColliders(2);face='frightened';cubs.forEach(c=>{c.mode='huddle';const m=emote('!','#e4572e');m.position.y=1.9;m.scale.set(0.7,0.7,1);c.g.add(m);c.alarm=m;});chirp(12);
        PARENTS.forEach((o,i)=>{const z=ZC+(i?1.4:-0.6);o.g.position.set(CRACKW.east(z)+1.3,GY,z);o.g.rotation.y=-Math.PI/2;});},
      update(t){if(t<1.2&&t%0.3<0.02)puff(footX(ZC+(rnd()-.5)*10,true)+0.5,GY+0.5,ZC+(rnd()-.5)*10,2,1.0);
        PARENTS.forEach((o,i)=>{if(o.flipL){const f=Math.abs(Math.sin(time*15+i));o.flipL.rotation.z=-0.6-f*1.1;o.flipR.rotation.z=0.6+f*1.1;}o.b.position.y=Math.abs(Math.sin(time*8+i))*0.2;o.b.rotation.x=0;});
        const k=ease(Math.min(1,t/2.2));camCut.pos.set(WXC-16,GY+27-2*k,31+2*k);camCut.look.set(WXC+2,GY+1,50);camCut.fov=56;}},
    // the parents rush to the edge of the water, flapping and crying out at the wall between them and their chicks
    {dur:2.0,start(){chirp(16);face='frightened';},update(t){PARENTS.forEach((o,i)=>{if(o.flipL){const f=Math.abs(Math.sin(time*17+i*1.3));o.flipL.rotation.z=-0.5-f*1.4;o.flipR.rotation.z=0.5+f*1.4;}
          o.b.position.y=Math.abs(Math.sin(time*9+i))*0.25;o.g.rotation.y=-Math.PI/2+Math.sin(time*5+i)*0.25;});if(t%0.5<0.02)chirp(4);
        const z=ZC+0.4,e=CRACKW.east(z);camCut.pos.set(e-2.4,GY+1.5,z+2.6);camCut.look.set(e+1.3,GY+1.4,z);camCut.fov=50;}},
    // then they turn to you
    {dur:1.1,start(){parentsCalm();parentsAlarm(false);ownPose=null;face=null;if(ICL.hanging||ICL.g.rotation.x!==ICL.th)icicleRest();},
      update(){lookAtP();const p=player.position,d=new THREE.Vector3(MO.x-p.x,0,MO.z-p.z).normalize();camCut.pos.set(p.x-d.x*3.8+d.z*1.8,GY+3.1,p.z-d.z*3.8-d.x*1.8);camCut.look.set(MO.x,GY+1.3,MO.z);camCut.fov=42;}},
    {until:()=>!dOpen,start(){talk('mother_plea');},
      update(){parentsFace(player.position.x,player.position.z,0.2);const m=MO.clone().lerp(FA,0.5),p=player.position,d=new THREE.Vector3(p.x-m.x,0,p.z-m.z).normalize();camCut.pos.set(m.x+d.x*4.6+d.z*0.8,GY+2.1,m.z+d.z*4.6-d.x*0.8);camCut.look.set(m.x,GY+1.3,m.z);camCut.fov=44;}},   // both parents, looking at you
    // a pair of ice axes on a crate nearby
    {dur:1.9,start(){this.a=player.position.clone();this.b=LAKE.axes.clone().add(new THREE.Vector3(0.9,0,0.9));},update(t){const k=ease(Math.min(1,t/1.6));player.position.lerpVectors(this.a,this.b,k);
        player.rotation.y=Math.atan2(LAKE.axes.x-player.position.x,LAKE.axes.z-player.position.z);camCut.pos.set(LAKE.axes.x+3.4,GY+2.4,LAKE.axes.z-2.4);camCut.look.set(LAKE.axes.x,GY+0.8,LAKE.axes.z);camCut.fov=42;}},
    {dur:0.9,start(){AXSPOT.userData.ax.forEach(m=>m.visible=false);holdAxes(true);invAdd('axes');drawHotbar();actionbar('+1 Ice axes');popSnd();puff(LAKE.axes.x,GY+0.8,LAKE.axes.z,6,0.6);}},
    // a running jump across the crack, and the axes bite into the ice
    {dur:2.4,start(){this.a=player.position.clone();this.b=new THREE.Vector3(LAKE.bank(),GY,ZC);this.c=facePt(ZC,phiFoot(ZC,true)+0.2,CLOFF);player.rotation.y=-Math.PI/2;
        ownPose=()=>{const r=this.raise||0;P.armL.rotation.set(-2.7*r,0,-0.1);P.armR.rotation.set(-2.7*r,0,0.1);return null;};},
      update(t){if(t<1.0){const k=ease(t/1.0);player.position.lerpVectors(this.a,this.b,k);player.rotation.y=Math.atan2(this.b.x-this.a.x,this.b.z-this.a.z);}
        else if(t<1.7){const k=(t-1.0)/0.7;player.position.lerpVectors(this.b,this.c,k);player.position.y+=Math.sin(k*Math.PI)*2.2;player.rotation.y=-Math.PI/2;this.raise=k;}
        else{player.position.copy(this.c);this.raise=1;if(!this.hit){this.hit=1;popSnd();shake=Math.max(shake,0.2);puff(this.c.x-1.2,this.c.y+2.6,this.c.z,8,0.6);}}
        camCut.pos.set(LAKE.bank()+10,GY+4.6,ZC+8);camCut.look.set(LAKE.bank()-3,GY+3,ZC);camCut.fov=52;}},
    {dur:1.5,start(){face='squint';},update(){const p=player.position;camCut.pos.set(p.x+2.4,p.y+2.9,p.z+2.2);camCut.look.set(p.x-0.3,p.y+2.5,p.z);camCut.fov=36;}},
    {dur:1.3,start(){face=null;setPMood('determined');},update(){const p=player.position;camCut.pos.set(p.x+2.1,p.y+2.8,p.z+1.9);camCut.look.set(p.x-0.3,p.y+2.5,p.z);camCut.fov=34;}}
  ],()=>{bars(false);ownPose=null;cubs.forEach(c=>{if(c.alarm){c.g.remove(c.alarm);c.alarm=null;}});startClimb();});}
// ---------- step 4: the climb, dodging ice that breaks off the top ----------
// screen sides: the camera looks west at the wall, so screen-left is south (+z) and screen-right is north (-z). Q dodges left, E dodges right.
const CL={on:false,top:false,phi:0,z:ZC,evs:[],i:0,ev:null,ts:1,dz:0,dashT:0,slipT:0,first:true,climbT:0,ok:0,hits:0,Z0:ZC-2.2,Z1:ZC+3.8,ZMIN:42.9,ZMAX:ZC+6.4};
function startClimb(){const sides=['L','L','L','L','L','R','R','R','R','R','R','R','R','R','R'];for(let i=sides.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sides[i],sides[j]]=[sides[j],sides[i]];}
  const p0=phiFoot(ZC,true),w0=wallAt(ZC),a=p0+0.22,b=Math.asin(clamp(1-5.5/w0.r,-1,1)),n=sides.length;   // the last lump falls while you are still 5.5 blocks below the top
  CL.evs=sides.map((sd,i)=>({side:sd,phi:a+(b-a)*i/(n-1)}));
  Object.assign(CL,{on:true,top:false,phi:p0+0.2,z:ZC,i:0,ev:null,ts:1,dashT:0,slipT:0,first:true,ok:0,hits:0});
  PARENTS.forEach((o,i)=>{const z=ZC+(i?5.2:-4.6);o.g.position.set(CRACKW.east(z)+1.6,GY,z);o.g.rotation.y=-Math.PI/2+(i?0.5:-0.5);});
  inputLock=false;ownP=true;ownPose=climbPose;camMode='cut';player.rotation.order='YXZ';
  tip(matchMedia('(pointer:coarse)').matches?'Push the joystick up to climb. When ice breaks off the top, hold the round button to dodge':'W and S to climb, A and D to move along the wall. When ice breaks off the top, hold Q to dodge left or E to dodge right');refreshObj();}
function climbPose(){const s=Math.sin(CL.climbT);P.armL.rotation.set(-2.75+s*0.35,0,-0.12);P.armR.rotation.set(-2.75-s*0.35,0,0.12);P.legL.rotation.set(0.3+s*0.4,0,0);P.legR.rotation.set(0.3-s*0.4,0,0);pb.rotation.set(0,0,0);P.head.rotation.set(-0.35,0,0);return 0;}
function startDebris(ev){const toS=ev.side==='L'?1:-1;   // L: falls on your left (south side); you dodge right (north)
  const zf=CL.z+toS*0.55;let src=null,bd=1e9;for(const o of CROWN)if(!o.used&&Math.abs(o.z-zf)<bd){bd=Math.abs(o.z-zf);src=o;}
  const m=makeChunk();m.visible=false;scene.add(m);if(src){src.used=true;lumpMat(src.g,CRACKMAT);}
  const zt=clamp(CL.z-toS*2.8,CL.ZMIN,CL.ZMAX);   // where the dodge takes you: always away from the ice
  CL.ev={side:ev.side,z0:src?src.z:zf,z:zf,phi:Math.PI/2-0.02,m,src,state:'crack',t:0,zt};rumbleSnd(0.8,0.14);popSnd();}
function debrisPrompt(e){e.state='fall';CL.ts=0.12;if(CL.first){CL.first=false;youSay('st_dodge');}
  const side=e.side==='L'?'right':'left';holdPrompt({key:side==='left'?'q':'e',label:'HOLD TO DODGE',dur:0.45,timer:9.7,random:true,side,onDone:dodge,onFail:hitByDebris});}
function dodge(){const e=CL.ev;if(!e||e.state!=='fall')return;e.state='pass';CL.ts=1;CL.dz=e.zt-CL.z;CL.dashT=0.32;CL.ok++;chirp(3+CL.ok);}
function hitByDebris(){const e=CL.ev;if(!e||e.state!=='fall')return;e.state='hit';e.z=CL.z;CL.ts=1;CL.hits++;shake=Math.max(shake,0.35);CL.slipT=0.45;face='frightened';setTimeout(()=>{if(face==='frightened')face=null;},1100);}
function climbUpdate(dt){const k=keys;let iy=0,ix=0;const w=wallAt(CL.z);
  if(!CL.ev&&!dOpen&&!CL.top){iy=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0)-jv.y;ix=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0)+jv.x;}
  iy=clamp(iy,-1,1);ix=clamp(ix,-1,1);const p0=phiFoot(CL.z,true);
  CL.phi=clamp(CL.phi+iy*1.45/w.r*dt,p0+0.14,Math.PI/2-0.05);
  // A/D move along the wall: screen right is north (-z)
  if(!CL.dashT&&Math.abs(ix)>0.05)CL.z=clamp(CL.z-ix*1.5*dt,Math.min(CL.z,CL.Z0),Math.max(CL.z,CL.Z1));
  if(Math.abs(iy)>0.1||Math.abs(ix)>0.1)CL.climbT+=dt*7;
  if(CL.dashT>0){const st=Math.min(dt,CL.dashT);CL.z+=CL.dz*st/0.32;CL.dashT-=st;if(CL.dashT<=0)CL.dashT=0;}
  else if(!CL.ev&&(CL.z<CL.Z0||CL.z>CL.Z1))CL.z+=(clamp(CL.z,CL.Z0,CL.Z1)-CL.z)*Math.min(1,dt*0.6);   // after a dodge past the edge, ease back (never while ice is falling)
  if(CL.slipT>0){CL.phi=Math.max(p0+0.14,CL.phi-1.8/w.r*dt/0.45);CL.slipT-=dt;}
  const lean=CL.phi;player.position.copy(facePt(CL.z,CL.phi,CLOFF));player.rotation.set(lean,-Math.PI/2,0);
  if(!CL.ev&&CL.i<CL.evs.length&&CL.phi>=CL.evs[CL.i].phi)startDebris(CL.evs[CL.i++]);
  const e=CL.ev;if(e){e.t+=dt;let zc=e.z;
    if(e.state==='crack'){   // a lump on the top of the icicle shakes loose
      const s=e.src;if(s){s.g.position.copy(facePt(s.z,Math.PI/2-0.02,0.55));s.g.position.x+=Math.sin(e.t*70)*0.07;s.g.rotation.z=Math.sin(e.t*50)*0.1;}
      if(e.t%0.14<dt){const q=facePt(e.z0,Math.PI/2,0.5);puff(q.x,q.y,q.z,4,0.7);}
      if(e.t>0.9){if(s)s.g.visible=false;e.m.visible=true;lumpMat(e.m,CRACKMAT);e.m.scale.setScalar(1.25);e.state='drop';e.t=0;const q=facePt(e.z0,Math.PI/2,0.6);puff(q.x,q.y,q.z,6,0.8);popSnd();}
      zc=e.z0;}
    else if(e.state==='drop'){   // it breaks off and tumbles down the ice toward you, faster and faster, drifting across to your side as it comes
      const we=wallAt(e.z),stop=CL.phi+6.2/we.r;if(e.p0==null)e.p0=e.phi;e.phi=Math.max(stop,e.phi-((3+16*e.t)/we.r)*dt);
      const k=e.p0>stop?clamp((e.p0-e.phi)/(e.p0-stop),0,1):1;zc=e.z0+(e.z-e.z0)*k*k*(3-2*k);e.zc=zc;if(e.t%0.09<dt){const q=e.m.position;puff(q.x,q.y-0.4,q.z,2,0.55);}if(e.phi<=stop)debrisPrompt(e);}   // a trail of snow as it slides
    else if(e.state==='fall'){const we=wallAt(e.z);e.zc=e.z;e.phi=Math.max(CL.phi+4.6/we.r,e.phi-(5.5/we.r)*CL.ts*dt);}   // it hangs just above your head, never on it
    else{const we=wallAt(e.z);if(e.zc==null)e.zc=e.z;e.zc+=(e.z-e.zc)*Math.min(1,dt*8);zc=e.zc;e.phi-=(9/we.r)*dt;if(e.state==='hit'&&!e.boom&&e.phi<CL.phi+0.5/we.r){e.boom=1;const q=e.m.position;puff(q.x,q.y,q.z,8,0.9);}
      if(e.phi<phiFoot(e.z,true)){const q=e.m.position;puff(q.x,q.y,q.z,7,1.1);scene.remove(e.m);CL.ev=null;}}
    if(CL.ev&&e.state!=='crack'){e.m.position.copy(facePt(zc,e.phi,1.6));const sp=e.state==='fall'?CL.ts:e.state==='drop'?1.3:1.5;e.m.rotation.z+=dt*6*sp;e.m.rotation.x+=dt*3*sp;}}
  // the camera hangs back from the wall, a little below you, looking up the ice (further up while a lump is breaking off)
  // while a lump cracks loose the camera looks up at it, then follows it down toward you
  const me=facePt(CL.z,CL.phi,1.2),cp=facePt(CL.z,CL.phi-0.2,9.6),cl=e&&e.state==='crack'?facePt(e.z0,Math.PI/2-0.02,0.6).lerp(me,0.3):e&&e.state==='drop'?e.m.position.clone().lerp(me,0.4):facePt(CL.z,CL.phi+0.34,0.3);cp.y=Math.max(cp.y,GY+2.2);camCut.pos.lerp(cp,Math.min(1,dt*4));camCut.look.lerp(cl,Math.min(1,dt*3));camCut.fov=58;
  if(!CL.top&&CL.phi>=Math.PI/2-0.07&&!CL.ev&&CL.i>=CL.evs.length){CL.top=true;topScene();}}
// ---------- step 5: rest on top, climb down to the chicks, rope them, climb back up, and let them go ----------
let CROWD=[];
function onWall(z,phi,east){const p=facePt(z,phi,CLOFF);player.position.copy(p);player.rotation.order='YXZ';player.rotation.set(east?phi:Math.PI-phi,east?-Math.PI/2:Math.PI/2,0);}
function topScene(){CL.on=false;inputLock=true;bars(true);if(HLD.cur)HLD.cur.cancel();const z=CL.z,w=wallAt(z),top=facePt(z,Math.PI/2,0.6),pW=phiFoot(z,false),side=new THREE.Vector3(top.x+14,top.y+4,z+8);
  const chickAt=i=>CHICKSPOT[i].clone();
  runCut([
    {dur:1.0,start(){this.a=player.position.clone();},update(t){const k=ease(Math.min(1,t/0.9));player.position.lerpVectors(this.a,top,k);player.rotation.set(CL.phi*(1-k),-Math.PI/2,0);camCut.pos.copy(side);camCut.look.copy(top);camCut.fov=50;}},
    // "Oh... Finally." Lying flat on top of the ice, out of breath
    {start(){ownPose=()=>{const b=Math.sin(time*9)*0.04;pb.scale.set(1+b,1-b,1+b);P.armL.rotation.set(0,0,-1.2);P.armR.rotation.set(0,0,1.2);P.legL.rotation.set(0,0,-0.3);P.legR.rotation.set(0,0,0.3);return 0;};
        player.rotation.order='YXZ';player.rotation.set(-Math.PI/2,0,0);player.position.set(top.x,top.y+0.12,z+1.3);face='squint';youSay('st_top');},
      until(){return this.tt>1.6&&!SAY.k;},update(t){this.tt=t;camCut.pos.set(top.x+5.5,top.y+4.2,z+3.5);camCut.look.set(top.x,top.y+0.3,z);camCut.fov=46;}},
    {dur:0.9,start(){pb.scale.set(1,1,1);player.rotation.set(0,Math.PI/2,0);player.position.copy(top);ownPose=null;face=null;}},
    // the chicks below, huddled and squeaking
    {start(){player.rotation.set(0,-Math.PI/2,0);cubs.forEach(c=>c.lookP=true);youSay('st_kiddos');},until(){return this.tt>1.4&&!SAY.k;},
      update(t){this.tt=t;if(t%0.6<0.02)chirp(9);const H=new THREE.Vector3(-201.6,GY,ZC);camCut.pos.set(H.x+3.0,GY+1.8,ZC+0.9);camCut.look.set(H.x,GY+0.8,ZC+0.1);camCut.fov=60;}},   // the chicks huddled at the foot of the far side, looking up at you
    // climb down the far side
    {dur:2.6,start(){ownPose=climbPose;},update(t){const k=ease(Math.min(1,t/2.4));CL.climbT+=0.016*7;onWall(z,Math.PI/2+(pW-0.12-Math.PI/2)*k,false);
        camCut.pos.set(WXC-27,GY+8,z+8);camCut.look.set(WXC-9,GY+4+(1-k)*7,z);camCut.fov=52;}},
    {dur:0.8,start(){ownPose=null;this.a=player.position.clone();this.b=new THREE.Vector3(footX(z,false)-1.1,GY,z);player.rotation.order='XYZ';},update(t){const k=ease(Math.min(1,t/0.7));player.position.lerpVectors(this.a,this.b,k);player.rotation.set(0,-Math.PI/2,0);
        camCut.pos.set(WXC-25,GY+5,z+7);camCut.look.set(WXC-15,GY+1.2,z);camCut.fov=48;}},
    // tie the ropes round the chicks
    {start(){this.done=false;cubs.forEach(c=>c.mode='huddle');holdPrompt({label:'HOLD TO TIE THE ROPES',dur:1.6,onDone:()=>{this.done=true;}});},until(){return this.done;},
      update(t){const p=player.position,cx=-201.6,mx=cx+(p.x-cx)*0.4;camCut.pos.set(p.x+1.4,GY+3.4,p.z+5.6);camCut.look.set(cx+0.4,GY+0.7,p.z-0.6);camCut.fov=48;}},   // over your shoulder: the chicks look up at you
    {dur:0.6,start(){ROPE.visible=true;popSnd();chirp(6);}},
    // climb back up, hauling the chicks up behind you
    {dur:3.0,start(){ownPose=climbPose;cubs.forEach(c=>c.mode='rope');player.rotation.order='YXZ';},update(t){const k=ease(Math.min(1,t/2.8)),ph=pW-0.12+(Math.PI/2-(pW-0.12))*k;CL.climbT+=0.016*7;onWall(z,ph,false);
        cubs.forEach((c,i)=>{const cp=facePt(z+(i?0.8:-0.8),Math.min(pW,ph+0.45),0.9);if(k<0.12){c.g.position.lerp(cp,0.15);}else c.g.position.copy(cp);c.g.rotation.y=Math.PI/2;});
        camCut.pos.set(WXC-27,GY+6+k*8,z+9);camCut.look.set(WXC-7,GY+3+k*8,z);camCut.fov=52;}},
    {dur:1.2,start(){ownPose=null;player.rotation.order='XYZ';player.position.copy(top);player.rotation.set(0,-Math.PI/2,0);cubs.forEach(c=>c.mode='top');},
      update(t){cubs.forEach((c,i)=>{c.g.position.copy(facePt(z+(i?1.2:-1.2),Math.PI/2,0.6));c.g.rotation.y=Math.PI/2;});camCut.pos.set(top.x+8,top.y+3.2,z-6);camCut.look.set(top.x,top.y+0.8,z);camCut.fov=46;}},
    // loosen the rope: the chicks whoosh down the ice and dive into the water...
    {dur:2.0,start(){ROPE.visible=false;popSnd();cubs.forEach(c=>{c.mode='dive';c.flopK=1.3;});chirp(12);PARENTS.forEach((o,i)=>{const zz=z+(i?3.8:-3.4);o.g.position.set(CRACKW.east(zz)+2.2,GY,zz);o.g.rotation.y=-Math.PI/2;});},   // the parents wait on the bank, out of the way
      update(t){const k=Math.min(1,t/1.5);cubs.forEach((c,i)=>{const zz=z+(i?1.2:-1.2),ph=Math.PI/2+(phiFoot(zz,true)-Math.PI/2)*ease(k);
          if(k<1)c.g.position.copy(facePt(zz,ph,0.8));else{c.g.position.set(CRACKW.east(zz)-CRACKW.W*0.75,GY-0.25,zz);if(!c.splash){c.splash=1;puff(c.g.position.x,GY+0.3,zz,9,1.2);popSnd();}}c.g.rotation.y=Math.PI/2;c.lookP=false;});
        camCut.pos.set(CRACKW.east(z)+10,GY+9.5,z+4);camCut.look.set(footX(z,true)-2,GY+3,z);camCut.fov=54;}},
    // ...and swim across to their parents
    {dur:2.2,start(){cubs.forEach(c=>{c.flopK=0;c.splash=0;});},update(t){const k=Math.min(1,t/2.0);cubs.forEach((c,i)=>{const zz=z+(i?1.2:-1.2),x0=CRACKW.east(zz)-CRACKW.W*0.75,x1=CRACKW.east(zz)+0.9;
          if(k<0.8){c.g.position.set(x0+(x1-0.9-x0)*(k/0.8),GY-0.25+Math.sin(time*9+i)*0.06,zz);if(time%0.3<0.02)puff(c.g.position.x,GY+0.1,zz,1,0.3);}
          else{const h=(k-0.8)/0.2;c.g.position.set(x1-0.9+0.9*h,GY-0.25+Math.sin(h*Math.PI)*0.8+0.25*h,zz);}const pp=PARENTS[i].g.position;c.g.rotation.y=lerpA(c.g.rotation.y,Math.atan2(pp.x-c.g.position.x,pp.z-c.g.position.z),0.15);c.l.rotation.z=-0.6-Math.abs(Math.sin(time*12))*0.6;c.r.rotation.z=0.6+Math.abs(Math.sin(time*12))*0.6;});
        PARENTS.forEach((o,i)=>{const c=cubs[i].g.position;o.g.rotation.y=lerpA(o.g.rotation.y,Math.atan2(c.x-o.g.position.x,c.z-o.g.position.z),0.12);});   // the parents watch their chicks swim to them
        camCut.pos.set(CRACKW.east(z)+7,GY+4.2,z-6);camCut.look.set(CRACKW.east(z)-1,GY+0.4,z);camCut.fov=50;}},
    // you slide down the wall and jump the crack after them
    {dur:2.4,start(){slideP=true;pHappy=2;cubs.forEach(c=>{c.mode='safe';});},update(t){const k=Math.min(1,t/2.2);
        if(k<0.55){const ph=Math.PI/2+(phiFoot(z,true)+0.2-Math.PI/2)*ease(k/0.55);player.position.copy(facePt(z,ph,1.0));player.rotation.set(0,Math.PI/2,0);}
        else{slideP=false;const h=(k-0.55)/0.45,a=facePt(z,phiFoot(z,true)+0.2,1.0),b=new THREE.Vector3(LAKE.bank()+1.0,GY,z+4.1);player.position.lerpVectors(a,b,h);player.position.y=Math.max(GY,a.y+(b.y-a.y)*h)+Math.sin(h*Math.PI)*1.8;player.rotation.set(0,Math.PI/2,0);}
        cubs.forEach((c,i)=>{c.g.position.set(CRACKW.east(z)+1.2,GY,z+(i?1.2:-1.2));const pp=PARENTS[i].g.position;c.g.rotation.y=lerpA(c.g.rotation.y,Math.atan2(pp.x-c.g.position.x,pp.z-c.g.position.z),0.15);});PARENTS.forEach((o,i)=>{const c=cubs[i].g.position;o.g.rotation.y=lerpA(o.g.rotation.y,Math.atan2(c.x-o.g.position.x,c.z-o.g.position.z),0.15);});camCut.pos.set(CRACKW.east(z)+12,GY+6,z+10);camCut.look.set(footX(z,true)-1,GY+3,z);camCut.fov=56;}},
    // the parents hug their chicks
    {dur:2.6,start(){slideP=false;holdAxes(false);ownP=true;player.rotation.set(0,Math.atan2(CRACKW.east(z)+1.4-player.position.x,z-player.position.z),0);},update(t,dt){const k=Math.min(1,(dt||0.016)*4);cubs.forEach((c,i)=>{c.g.position.lerp(new THREE.Vector3(CRACKW.east(z)+1.4,GY,z+(i?1.0:-1.0)),k);});PARENTS.forEach((o,i)=>{const c=cubs[i].g.position,tgt=new THREE.Vector3(c.x,GY,c.z+(i?1.25:-1.25));o.g.position.lerp(tgt,k);
        o.g.rotation.y=Math.atan2(c.x-o.g.position.x,c.z-o.g.position.z);if(o.flipL){o.flipL.rotation.set(-1.2,0,-0.4);o.flipR.rotation.set(-1.2,0,0.4);}});cubs.forEach((c,i)=>{const o=PARENTS[i].g.position;c.g.rotation.y=Math.atan2(o.x-c.g.position.x,o.z-c.g.position.z);});if(t%0.5<0.02)cubs.forEach(c=>heart(c.g.position,4));
      camCut.pos.set(CRACKW.east(z)+8.4,GY+2.7,z+0.8);camCut.look.set(CRACKW.east(z)+1.4,GY+0.8,z+0.4);camCut.fov=48;}},
    {until:()=>!dOpen,start(){ownP=false;player.position.set(CRACKW.east(z)+1.6,GY,z+4.1);player.rotation.y=Math.atan2(PARENTS[0].g.position.x-player.position.x,PARENTS[0].g.position.z-player.position.z);talk('parents_thanks');},
      update(){const pp=player.position;PARENTS.concat(cubs).forEach(o=>{o.g.rotation.y=lerpA(o.g.rotation.y,Math.atan2(pp.x-o.g.position.x,pp.z-o.g.position.z),0.08);});const m=new THREE.Vector3(CRACKW.east(z)+1.5,GY,z+0.9);camCut.pos.set(m.x+8.6,GY+3.0,m.z+0.4);camCut.look.set(m.x,GY+1.1,m.z);camCut.fov=48;}},
    // the penguins nearby clap their flippers
    {dur:3.2,start(){PARENTS.forEach(o=>{if(o.flipL){o.flipL.rotation.set(0,0,0);o.flipR.rotation.set(0,0,0);}});CROWD=[];const cx=CRACKW.east(z)+7;for(let i=0;i<7;i++){const a=-1.1+i*0.37,x=cx+Math.cos(a)*5,zz=z+Math.sin(a)*6;CROWD.push(blockPenguin(x,zz,Math.atan2(cx-2-x,z-zz),1+(i%3)*0.08));}chirp(14);},
      update(t){CROWD.forEach((o,i)=>{if(o.flipL){const f=Math.abs(Math.sin(time*14+i));o.flipL.rotation.z=-0.4-f*1.2;o.flipR.rotation.z=0.4+f*1.2;}o.b.position.y=Math.abs(Math.sin(time*7+i))*0.15;});if(t%0.4<0.02)heart(player.position,6);
        camCut.pos.set(CRACKW.east(z)+15,GY+6,z+3);camCut.look.set(CRACKW.east(z)+3,GY+1,z);camCut.fov=54;}}
  ],()=>{CROWD.forEach(o=>scene.remove(o.g));CROWD=[];bearScene(finishRescue);});}
// ---------- the shadow on the plateau, by the junk the shipwreck left behind (just outside the ice arch into the valley) ----------
const BEARAT=(()=>{const x=16.5,z=zc(16.5)+1.0,tx=12.4,tz=zc(12.4)+3.2;return {p:new THREE.Vector3(x,groundY(x,z),z),yaw:Math.atan2(tx-x,tz-z),from:new THREE.Vector3(24.6,0,zc(24.6)-0.4),junk:new THREE.Vector3(tx,groundY(tx,tz),tz),meet:new THREE.Vector3(25.6,0,zc(25.6)+0.1)};})();
// his soldiers: three more bears waiting in the dark further along the plateau, where he came from and where he goes back to
const SOLDIERS=[[27.4,1.7],[28.3,-1.7],[29.9,0.2]].map(([x,dz])=>{const B=makeBear(),z=zc(x)+dz;B.g.visible=false;B.home=new THREE.Vector3(x,groundY(x,z),z);B.g.scale.setScalar(0.92);return B;});
function soldiersShow(on){SOLDIERS.forEach(B=>{B.g.visible=on;if(on){B.g.position.copy(B.home);B.g.rotation.y=-Math.PI/2+(hsh(B.home.x*3|0,5)-0.5)*0.4;bearStill(B);B.ph=0;}});}
function bearScene(done){camMode='cut';inputLock=true;bars(true);const B0=BEARAT.p,yaw=BEARAT.yaw,f=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),sd=new THREE.Vector3(f.z,0,-f.x),J=BEARAT.junk;
  const shoulder=()=>BEAR.g.position.clone().add(BEAR.shoulder.clone().applyAxisAngle(new THREE.Vector3(0,1,0),BEAR.g.rotation.y));
  const walkTo=(goal,sp,dt,st)=>{const g=BEAR.g,want=Math.atan2(goal.x-g.position.x,goal.z-g.position.z);g.rotation.y=lerpA(g.rotation.y,want,Math.min(1,dt*5));
    const d=Math.hypot(goal.x-g.position.x,goal.z-g.position.z);if(d>0.05){const k=Math.min(d,sp*dt),v=fwdOf(g.rotation.y);g.position.addScaledVector(v,k);g.position.y=groundY(g.position.x,g.position.z);st.ph=(st.ph||0)+dt*sp*3.2;bearWalk(st.ph,1);}return d;};
  runCut([
    {dur:0.7,start(){fade(1,600);}},
    // night on the plateau: the shadow lumbers up the path to the junk from the wreck
    {dur:4.2,start(){BEAR.g.visible=true;soldiersShow(true);BEAR.g.position.copy(BEARAT.from);BEAR.g.position.y=groundY(BEARAT.from.x,BEARAT.from.z);BEAR.g.rotation.y=Math.atan2(B0.x-BEARAT.from.x,B0.z-BEARAT.from.z);bearStill();
        NIGHT.force=Math.max(cycleK(),0.6);fade(0,800);rumbleSnd(1.8,0.1);},
      update(t,dt){if(walkTo(B0,2.4,dt,this)<0.06){BEAR.g.rotation.y=lerpA(BEAR.g.rotation.y,yaw,Math.min(1,dt*4));bearStill();}
        const c=J.clone().addScaledVector(sd,-6.5).addScaledVector(f,-2.5);camCut.pos.set(c.x,J.y+2.6,c.z);camCut.look.copy(BEAR.g.position).add(new THREE.Vector3(0,1.3,0));camCut.fov=50;BEAR.teeth.visible=(t*3|0)%2===0;}},
    // he stares at the barrels and planks the humans left behind
    {until:()=>!dOpen,start(){BEAR.g.position.copy(B0);BEAR.g.rotation.y=yaw;bearStill();BEAR.teeth.visible=true;talk('bear1');},
      update(){const c=B0.clone().addScaledVector(f,5.8).addScaledVector(sd,2.6);camCut.pos.set(c.x,B0.y+2.3,c.z);camCut.look.copy(B0).add(new THREE.Vector3(0,1.8,0));camCut.fov=46;}},
    // the bird from last night flies in, head first, and lands on his shoulder
    {dur:1.9,start(){BIRD.g.visible=true;BIRD.b.scale.setScalar(0.9);BIRD.h.rotation.set(0,0,0);this.a=B0.clone().addScaledVector(f,7).add(new THREE.Vector3(0,7,0)).addScaledVector(sd,-4);},
      update(t,dt){const k=ease(Math.min(1,t/1.5)),to=shoulder();BIRD.g.position.lerpVectors(this.a,to,k);this.ph=(this.ph||0)+dt*(k<0.6?17:25);
        if(k<0.85){const v=to.clone().sub(this.a);BIRD.g.rotation.y=Math.atan2(v.x,v.z);birdFlap(this.ph,0.85);BIRD.b.rotation.x=0.12;}   // head first, gliding down toward him
        else if(k<1){BIRD.g.rotation.y=lerpA(BIRD.g.rotation.y,BEAR.g.rotation.y,0.25);birdFlap(this.ph,0.7);BIRD.b.rotation.x=-0.35;}    // flares its wings to land
        else{BIRD.g.rotation.y=BEAR.g.rotation.y;foldWings(true);BIRD.b.position.y=0;BIRD.b.rotation.x=0;}
        const c=B0.clone().addScaledVector(f,6).addScaledVector(sd,1.6);camCut.pos.set(c.x,B0.y+2.8,c.z);camCut.look.copy(B0).add(new THREE.Vector3(0,2.2,0));camCut.fov=46;}},
    {until:()=>!dOpen,start(){foldWings(true);BIRD.b.position.y=0;BIRD.b.rotation.x=0;talk('bird1');},update(t){BIRD.h.rotation.z=Math.sin(time*3)>0.6?0.5:0;const c=B0.clone().addScaledVector(f,5.2).addScaledVector(sd,1.4);camCut.pos.set(c.x,B0.y+2.6,c.z);camCut.look.copy(B0).add(new THREE.Vector3(0,2.4,0));camCut.fov=42;}},
    // he turns his back on the arch and lumbers back to his soldiers, who are waiting further along the plateau
    {dur:4.6,update(t,dt){walkTo(BEARAT.meet,t<0.7?1.0:2.6,dt,this);BIRD.g.position.copy(shoulder());BIRD.g.rotation.y=BEAR.g.rotation.y;foldWings(true);
        SOLDIERS.forEach(B=>{B.g.rotation.y=lerpA(B.g.rotation.y,Math.atan2(BEAR.g.position.x-B.g.position.x,BEAR.g.position.z-B.g.position.z),Math.min(1,dt*3));});
        const p=BEAR.g.position;camCut.pos.set(B0.x-4.5,B0.y+3.4,zc(B0.x)+7.5);camCut.look.set(p.x+2.5,p.y+1.3,p.z);camCut.fov=50;}},
    // and the whole band turns and walks off along the plateau into the night
    {dur:3.6,start(){this.go=new THREE.Vector3(48,0,zc(48));},update(t,dt){const go=this.go;walkTo(new THREE.Vector3(go.x,0,go.z+0.1),2.2,dt,this);BIRD.g.position.copy(shoulder());BIRD.g.rotation.y=BEAR.g.rotation.y;foldWings(true);
        SOLDIERS.forEach((B,i)=>{if(t<0.25*i)return;const g=B.g,want=Math.atan2(go.x-g.position.x,go.z+(i-1)*1.6-g.position.z);g.rotation.y=lerpA(g.rotation.y,want,Math.min(1,dt*4));
          const v=fwdOf(g.rotation.y);g.position.addScaledVector(v,2.2*dt);g.position.y=groundY(g.position.x,g.position.z);B.ph+=dt*2.2*3.2;bearWalk(B.ph,1,B);});
        const p=BEAR.g.position;camCut.pos.set(B0.x-4.5,B0.y+3.4,zc(B0.x)+7.5);camCut.look.set(p.x+1.5,p.y+1.2,p.z);camCut.fov=46;}},
    {dur:0.7,start(){fade(1,600);}},
    {dur:0.8,start(){BEAR.g.visible=false;BIRD.g.visible=false;soldiersShow(false);bearStill();NIGHT.force=null;fade(0,800);camFront(4,0.6,0.6);},update(){camFront(4,0.6,0.6);camCut.fov=50;}}
  ],done);}
function finishRescue(){NIGHT.force=null;BEAR.g.visible=false;soldiersShow(false);bearStill();BIRD.g.visible=false;CROWD.forEach(o=>scene.remove(o.g));CROWD=[];bars(false);camMode='chase';camYaw=player.rotation.y;camPos.copy(player.position);
  inputLock=false;ownP=false;ownPose=null;slideP=false;face=null;holdAxes(false);ROPE.visible=false;player.rotation.order='XYZ';player.rotation.set(0,player.rotation.y,0);cubs.forEach(c=>{c.mode=null;c.flopK=0;});
  // if the scene was skipped part-way, put everything where it ends up
  if(CL.ev){scene.remove(CL.ev.m);CL.ev=null;}CL.on=false;if(HLD.cur)HLD.cur.cancel();
  CRACKW.m.visible=CRACKW.ed.visible=true;CRACKW.setOpen(1);icicleRest();placeCrown(true);meltShow(true,true);
  if(player.position.x<CRACKW.east(player.position.z)+0.5||player.position.y>GY+1){player.position.set(CRACKW.east(ZC)+4.6,GY,ZC+3.2);}
  EPI.k=5;setupLake(true);refreshObj();toast('The TEF Station','has quests for you. Look for the ! by its stairs');chirp(10);saveGame();}
// ---------- the chicks during this chapter (rescueTick calls this) ----------
function rescueChicks(dt){meltTick(dt);if(EPI.k<3||EPI.k>=5)return;cubs.forEach((c,i)=>{if(c.ownY!==true)return;const t=time+i*1.7,home=CHICKSPOT[i];
  if(c.mode==='play'){c.g.position.set(home.x+Math.sin(t*0.7)*1.6,GY+0.05,home.z+Math.cos(t*0.9)*1.3);c.g.rotation.y=t*0.7;c.b.position.y=Math.abs(Math.sin(t*9))*0.12;}
  else if(c.mode==='huddle'){c.g.position.lerp(new THREE.Vector3(-201.6+(i?0.1:-0.1),GY+0.05,ZC+(i?0.45:-0.45)),Math.min(1,dt*3));c.g.rotation.y=c.lookP?lerpA(c.g.rotation.y,Math.atan2(player.position.x-c.g.position.x,player.position.z-c.g.position.z),Math.min(1,dt*6)):(i?Math.PI:0);c.b.position.y=Math.abs(Math.sin(time*18+i))*0.05;c.l.rotation.z=-1.3;c.r.rotation.z=1.3;}
  if(c.flopK)c.b.rotation.x=c.flopK;else if(c.mode!=='dive')c.b.rotation.x=0;});
  if(ROPE.visible){const a=player.position.clone().add(new THREE.Vector3(0,1.6,0)),arr=ROPE.geometry.attributes.position.array;cubs.forEach((c,i)=>{const b=c.g.position;arr.set([a.x,a.y,a.z,b.x,b.y+0.6,b.z],i*6);});ROPE.geometry.attributes.position.needsUpdate=true;}
  if(EPI.k===3&&!cut&&!dOpen&&stage==='play'&&chapter==='free'&&Math.hypot(player.position.x-LAKE.meet.x,player.position.z-LAKE.meet.z)<7)crackScene();
  if(CL.on)climbUpdate(dt);}

// ---------- dev tools: start straight at a part of chapter 2 (after free play is done) ----------
function cutJump(frag){if(!cut)return;const i=cut.steps.findIndex(s=>String(s.start||'').includes(frag));if(i<0)return;cut.i=i;cut.t=0;const st=cut.steps[i];st.start&&st.start.call(st);}
function ch2Base(k){storyDone=true;eMark.visible=false;TASKS.forEach(t=>{t.state='done';t.got=t.need;});EPI.k=k;REST.mk.visible=k===1;REST.inside=false;
  elder.visible=true;NIGHT.force=null;DAY.t=150;if(k>=3)setupLake(k>=5);drawTasks();refreshObj();}
// the icicle is down, the chicks are stuck behind it and you're holding the ice axes
function ch2AfterFall(){setupLake(false);icicleRest();placeCrown(true);CRACKW.m.visible=CRACKW.ed.visible=true;CRACKW.setOpen(1);bayColliders(2);meltShow(true,true);
  cubs.forEach(c=>{c.mode='huddle';});AXSPOT.visible=false;holdAxes(true);if(!invCount('axes'))invAdd('axes');drawHotbar();EPI.k=4;}
const CH2={
  night(){ch2Base(1);const R=REST.R;player.position.set(R.x,R.y,R.z);setTimeout(()=>nightScene(),500);},
  morning(){ch2Base(2);const R=REST.R;player.position.set(R.x,R.y,R.z);REST.inside=true;toast('Good morning!','Head outside');},
  bay(){ch2Base(3);const M=LAKE.meet;player.position.set(M.x+10,GY,M.z+1);player.rotation.y=-Math.PI/2;camYaw=player.rotation.y;camPos.set(M.x+15,GY+4,M.z+1);},
  quake(){ch2Base(3);const M=LAKE.meet;player.position.set(M.x,GY,M.z);crackScene();cutJump('MELT.crack.visible=true');},
  climb(){ch2Base(3);ch2AfterFall();startClimb();player.position.copy(facePt(ZC,CL.phi,CLOFF));},
  top(){ch2Base(3);ch2AfterFall();CROWN.forEach(c=>{if(Math.abs(c.z-ZC)<4){c.used=true;c.g.visible=false;}});startClimb();CL.i=CL.evs.length;CL.phi=Math.PI/2-0.06;player.position.copy(facePt(ZC,CL.phi,CLOFF));},   // the climb hands over to the top scene by itself
  bear(){ch2Base(3);ch2AfterFall();holdAxes(false);player.position.set(CRACKW.east(ZC)+4.6,GY,ZC+3.2);bearScene(finishRescue);},
  station(){ch2Base(5);player.position.set(QK.x+2.2,standY(QK.x+2.2,QK.z+2.2),QK.z+2.2);player.rotation.y=Math.atan2(QK.x-player.position.x,QK.z-player.position.z);camYaw=player.rotation.y;}
};
// ======================================================================
// LIFE IN THE VALLEY: the colony sleeps at night (and so do you, in a bed), chicks hatch in the fathers'
// huddle, every stall sells its own goods, and four new tools: binoculars, a shovel, ice skates and a whistle.
// ======================================================================

// ---------- icons for the new things (16x16 pixel art, like the rest) ----------
function drawIcon3(id){const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');const r=(c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  if(id==='binoculars'){r('#2f3138',2,5,5,8);r('#2f3138',9,5,5,8);r('#5d6673',6,6,4,3);r('#9fd3ff',3,11,3,2);r('#9fd3ff',10,11,3,2);r('#5d6673',3,4,3,1);r('#5d6673',10,4,3,1);r('#ffffff',3,11,1,1);r('#ffffff',10,11,1,1);}
  else if(id==='shovel'){for(let i=0;i<8;i++)r('#8a5a36',4+i,3+i,2,1);r('#6d4429',3,2,3,2);r('#9aa3ad',10,10,4,4);r('#c9d2dc',11,10,2,2);r('#5d6673',13,13,1,1);}
  else if(id==='skates'){r('#e4572e',3,3,7,6);r('#ff8a65',4,4,3,2);r('#ffffff',3,9,8,1);r('#c9d2dc',2,12,11,1);r('#5d6673',3,10,1,2);r('#5d6673',9,10,1,2);r('#9aa3ad',12,11,1,1);}
  else if(id==='whistle'){r('#f2c14e',3,6,8,5);r('#ffe08a',4,7,3,1);r('#c8962b',3,10,8,1);r('#f2c14e',11,7,3,2);r('#15161c',6,8,2,2);r('#e4572e',2,4,2,2);r('#e4572e',1,2,1,2);}
  else if(id==='icesculpt'){r('#bfe6fb',5,6,6,8);r('#e6f6ff',6,7,2,4);r('#bfe6fb',6,2,4,4);r('#e6f6ff',7,3,1,1);r('#7fc4ec',10,4,2,1);r('#7fc4ec',4,13,8,1);r('#ffffff',9,8,1,1);}
  else if(id==='moon'){r('#f6e7a8',5,3,6,10);r('#f6e7a8',4,5,1,6);r('#0b1430',8,3,4,7);r('#ffffff',3,2,1,1);r('#ffffff',13,12,1,1);}
  return cv.toDataURL();}
for(const k of['binoculars','shovel','skates','whistle','icesculpt','moon'])ICONS[k]=drawIcon3(k);
Object.assign(ITEMS,{
  binoculars:{name:'Binoculars',kind:'Tool',tip:'Look far across the valley. Steer the view with the joystick.'},
  shovel:{name:'Snow shovel',kind:'Tool',tip:'Dig where the snow sparkles: something is buried there.'},
  skates:{name:'Ice skates',kind:'Tool',tip:'Glide fast on ice: the frozen pond, the sea ice and the slide path. Slow on soft snow.'},
  whistle:{name:'Whistle',kind:'Tool',tip:'Blow it and the penguins and chicks nearby follow you for a while.'},
  icesculpt:{name:'Ice sculpture',kind:'Decoration',tip:'A little ice penguin. Put it down and the penguins come to admire it.'}});
Object.assign(VALUE,{binoculars:10,shovel:8,skates:9,whistle:5,icesculpt:4});
Object.assign(SAYS,{bed_night:["The penguins are going to bed. I should find a bed too.",'neutral'],bed_morning:["Good morning! What a cosy sleep.",'happy'],
  act_hatch:["Aww, a new chick just hatched!",'happy'],act_dig:["Ooh, something was buried here!",'happy'],act_whistle:["Come on, everyone, follow me!",'happy']});

// ---------- each stall sells its own goods ----------
// things: [item, price]; buffs and perks by id (see p72_market)
const STOCK={
  fish:{things:[['fish',4],['silverfish',3],['squid',5]],buffs:['lure'],perks:['reel']},
  soup:{things:[['krill',2]],buffs:['soup']},
  pebble:{perks:['pockets','jacket']},
  crate:{things:[['rope',5],['plank',5],['battery',8],['wire',6],['axes',20],['binoculars',15],['shovel',12],['skates',14],['whistle',8]],perks:['lamp']},
  ice:{things:[['icesculpt',6]],buffs:['grip']},
  shell:{things:[['shell',6]],buffs:['perfume']}};
const STOCKHINT='Fresh Fish: fish and fishing gear · Krill Soup: krill and hot soup · Pebbles: big perks · Wreck Finds: parts and tools · Ice Art: ice sculptures and grippers · Shells: shells and perfume';
function drawStock(h,row){const S=STOCK[MK.stall&&MK.stall.goods]||{things:SHOP,buffs:Object.keys(BUFFS).filter(k=>BUFFS[k].price),perks:Object.keys(PERKS)};
  if(S.things&&S.things.length){h('For sale');for(const [id,p] of S.things)row(ICONS[id],`${ITEMS[id].name} · ${p} pebbles`,ITEMS[id].tip,[['Buy',()=>{ECO.peb-=p;invAdd(id,1);actionbar('+1 '+ITEMS[id].name);},ECO.peb>=p]]);}
  if(S.buffs&&S.buffs.length){h('Buffs (last a few minutes)');for(const id of S.buffs){const b=BUFFS[id];row(ICONS.pebble,`${b.name} · ${b.price} pebbles`,`${b.tip} (${b.mins} min)`,[['Buy',()=>{ECO.peb-=b.price;addBuff(id);toast(b.name,b.tip,'pebble');},ECO.peb>=b.price]]);}}
  if(S.perks&&S.perks.length){h('Perks (yours for good)');for(const id of S.perks){const k=PERKS[id],own=!!ECO.perks[id],can=ECO.peb>=k.price&&(!k.pins||invCount('tefpin')>=k.pins);
    row(ICONS.pebble,`${k.name} · ${k.price} pebbles${k.pins?' + '+k.pins+' TEF pin':''}`,own?'You have it!':k.tip,own?[]:[['Buy',()=>{ECO.peb-=k.price;if(k.pins)invTake('tefpin',k.pins);ECO.perks[id]=true;applyPerks();toast('New perk: '+k.name,k.tip,'pebble');chirp(10);},can]]);}}
  const p=document.createElement('p');p.className='mkEmpty';p.textContent=STOCKHINT;$('mkList').appendChild(p);}

// ---------- night: the colony goes to sleep ----------
// From dusk to dawn the townsfolk walk home and sleep in a little huddle beside their house, the crèche chicks pile up
// together with the mothers round them, and everyone else nods off where they stand, heads bowed.
EMO.zzz=glyph('z','#9db8ff',true);
const SLEEP={on:false,hk:{},ck:0,mk:0,told:false,yawn:40};
function sleepTime(){return stage==='play'&&chapter==='free'&&(NIGHT.force===1||(NIGHT.force==null&&cycleOn()&&DAY.t>=585&&DAY.t<1150));}
const HOMEROOMS=ROOMS.filter(R=>R.kind==='cabin'||R.kind==='igloo'||R.kind==='block');
const SL_HOME=new Set(['wander','shopper','builder','icebuild']),SL_CHICK=new Set(['chick','slider','ball']);
// beside the house (its local +x side, so the door stays free), packed in a sunflower spiral
function homeSpot(a){let best=null,bd=1e9;for(const R of HOMEROOMS){const d=Math.hypot(R.x-a.x,R.z-a.z);if(d<bd){bd=d;best=R;}}if(!best||bd>60)return [a.x,a.z,null,null];
  const key=best.x+','+best.z,k=SLEEP.hk[key]=(SLEEP.hk[key]||0)+1,side=best.shape==='circle'?best.ring+2.3:best.hw+2.6,[cx,cz]=toWorld(best,side,0),r=0.62*Math.sqrt(k-0.5),an=k*2.39996;
  return [cx+Math.cos(an)*r,cz+Math.sin(an)*r,cx,cz];}
function sleepFrame(){const on=sleepTime();if(on===SLEEP.on)return;SLEEP.on=on;SLEEP.hk={};SLEEP.ck=0;SLEEP.mk=0;
  for(const a of PG){a.slx=null;a.slA=false;a.slp=false;a.stk=0;a.lastD=null;if(on)a.fol=0;}}
// nightP: true while the penguin is going to bed or asleep (its daytime job waits till morning)
function nightP(a,dt,i){if(!SLEEP.on||a.hide)return false;const r=a.role;
  if(r==='hatch'||(r==='fisher'&&a.st!=='stand')||(r==='slider'&&a.st==='slide'))return false;
  if(a.slx==null){
    if(SL_HOME.has(r)){const s=homeSpot(a);a.slx=s[0];a.slz=s[1];a.slcx=s[2];a.slcz=s[3];}
    else if(SL_CHICK.has(r)){const k=SLEEP.ck++,rr=0.5*Math.sqrt(k+0.5),an=k*2.39996;a.slx=CRE.x+Math.cos(an)*rr;a.slz=CRE.z+Math.sin(an)*rr;a.slcx=CRE.x;a.slcz=CRE.z;}
    else if(r==='commute'){const k=SLEEP.mk++,an=k*0.78,rr=4.7+(k%2)*0.9;a.slx=CRE.x+Math.cos(an)*rr;a.slz=CRE.z+Math.sin(an)*rr;a.slcx=CRE.x;a.slcz=CRE.z;}
    else{a.slx=a.x;a.slz=a.z;a.slcx=null;a.slA=true;}}
  if(!a.slA){if(walkTo(a,a.slx,a.slz,a.chick?1.3:1.0,dt))a.slA=true;return true;}
  a.slp=true;if(a.slcx!=null&&Math.hypot(a.slcx-a.x,a.slcz-a.z)>0.3)a.yaw=lerpA(a.yaw,Math.atan2(a.slcx-a.x,a.slcz-a.z),Math.min(1,dt*2));
  a.pitch=0.07;a.hpT=0.55+Math.sin(a.t*1.1+i)*0.06;
  a.cd-=dt;if(a.cd<0){a.cd=5+rnd()*9;if(rnd()<0.5&&Math.hypot(player.position.x-a.x,player.position.z-a.z)<22)pEmote(a,'zzz');}
  return true;}

// ---------- you sleep too: press Sleep at any bed at night ----------
function nearBed(){if(!curRoom)return null;const p=player.position;for(const f of LOOKF)if(f.k==='bed'&&f.R===curRoom&&Math.hypot(p.x-f.x,p.z-f.z)<2.6)return f;return null;}
function bedTime(){return chapter==='free'&&EPI.k!==1&&NIGHT.force==null&&!cut&&DAY.t>=560&&DAY.t<1150;}
function bedSleep(){const B=nearBed();if(!B||cut||dOpen)return;const R=B.R;inputLock=true;bars(true);camMode='cut';cutRoom=R;
  const ry=B.ry!=null?B.ry:R.rot,hdir=new THREE.Vector3(-Math.sin(ry),0,-Math.cos(ry)),bedC=new THREE.Vector3(B.x,R.y,B.z),SL=0.74;
  const feet=bedC.clone().addScaledVector(hdir,-1.28);feet.y=R.y+0.98;const bedPos=bedC.clone().addScaledVector(hdir,0.3);bedPos.y=R.y+1.0;
  const toMid=new THREE.Vector3(R.x-bedC.x,0,R.z-bedC.z).normalize(),getUp=bedC.clone().addScaledVector(toMid,1.5);
  const camIn=bedC.clone().addScaledVector(toMid,2.1).addScaledVector(hdir,-1.0);camIn.y=R.y+3.1;
  const sleepPose=()=>{P.armL.rotation.set(0,0,-0.12);P.armR.rotation.set(0,0,0.12);P.legL.rotation.set(0,0,0);P.legR.rotation.set(0,0,0);pb.rotation.set(0,0,0);P.head.rotation.set(0,0,0);pBlink=-1;return 0;};
  const look=()=>{camCut.pos.copy(camIn);camCut.look.copy(bedPos);};
  if(BINO.on)binoToggle();if(SKATE.on)skateToggle();if(SLED.on)sledToggle();
  runCut([
    {dur:0.7,start(){fade(1,600);}},
    {dur:0.2,start(){lieOn(feet,ry,SL);ownPose=sleepPose;QUILT.visible=true;QUILT.position.copy(bedC).addScaledVector(hdir,-0.86);QUILT.position.y=R.y+0.86;QUILT.rotation.set(0,ry,0);
      caption('Good night...',2200);look();camCut.fov=52;fade(0,900);}},
    {dur:3.6,update(t){look();camCut.fov=52-t*1.6;if(t%0.8<0.03){const z=emote('z','#9db8ff');z.scale.set(0.4,0.4,1);z.position.copy(bedPos).add(new THREE.Vector3(0,0.9,0));scene.add(z);setTimeout(()=>scene.remove(z),900);}}},
    {dur:0.9,start(){fade(1,800);}},
    {dur:1.8,start(){DAY.t=1160;NIGHT.k=cycleK();SLEEP.told=false;caption('The next morning...',2400);fade(0,1000);pBlink=1;pHappy=1.5;},update(){look();camCut.fov=48;}},
    {start(){standUp();QUILT.visible=false;player.position.copy(getUp);player.rotation.y=Math.atan2(toMid.x,toMid.z);youSay('bed_morning');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camFront(3.2,0.4,0.2);camCut.fov=46;}}
  ],()=>{cutRoom=null;QUILT.visible=false;bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;refreshObj();});}
// at dusk: a reminder, and now and then a yawn while you stay up
function bedTick(dt){if(stage!=='play'||chapter!=='free'||EPI.k===1||NIGHT.force!=null)return;const t=DAY.t;
  if(t>=585&&t<1150){if(!SLEEP.told&&!cut&&!dOpen){SLEEP.told=true;SLEEP.yawn=45;youSay('bed_night');toast('Night is falling','The penguins are going to sleep. Find a bed in any cabin or igloo and press Sleep to rest till morning.','moon');}
    if(!cut&&!dOpen&&!curRoom){SLEEP.yawn-=dt;if(SLEEP.yawn<0){SLEEP.yawn=50+rnd()*30;actionbar('*Yaaawn*... time to find a bed.');}}}
  else if(t<560)SLEEP.told=false;}

// ---------- chicks hatch from the fathers' eggs ----------
// Hidden chick slots wait in the huddle (see p4_colony). Every few minutes of free play an egg on a father's feet cracks,
// a chick pops out and stays on his feet. How many have hatched is kept in your save.
const HATCH={n:0,t:0,next:150,order:null};
const SHELLS=[];for(let k=0;k<4;k++){const g=new THREE.Group();box(g,0.22,0.14,0.22,0xf6f1e4,-0.16,0.07,0);box(g,0.2,0.12,0.2,0xf6f1e4,0.15,0.06,0.04).rotation.z=0.6;g.visible=false;scene.add(g);SHELLS.push({g,t:0});}
// the fathers on the outside of the huddle, all the way round, so the chicks can be seen
function hatchOrder(){if(HATCH.order)return HATCH.order;let mx=0;for(const a of PG)if(a.role==='huddle')mx=Math.max(mx,a.hr);
  const F=[];PG.forEach((a,i)=>{if(a.role==='huddle'&&a.egg&&a.hr>=mx*0.78)F.push(i);});F.sort((i,j)=>Math.atan2(PG[i].z-HUD.z,PG[i].x-HUD.x)-Math.atan2(PG[j].z-HUD.z,PG[j].x-HUD.x));
  HATCH.order=F.filter((_,k)=>k%2===0).concat(F.filter((_,k)=>k%2!==0));return HATCH.order;}
const outOf=f=>{const dx=f.x-HUD.x,dz=f.z-HUD.z,L=Math.hypot(dx,dz)||1;return [dx/L,dz/L];};
function hatchOne(show){const slots=PG.filter(a=>a.role==='hatch'&&a.gone);const F=hatchOrder();if(!slots.length||HATCH.n>=F.length)return false;
  const fi=F[HATCH.n],f=PG[fi],a=slots[0];HATCH.n++;f.egg=false;a.gone=false;a.fa=fi;a.pop=show?0:1;a.x=f.x;a.z=f.z;
  if(show){const [ox,oz]=outOf(f),fx=f.x+ox*0.6,fz=f.z+oz*0.6,s=SHELLS[HATCH.n%SHELLS.length];s.g.position.set(fx+0.35,groundY(fx,fz),fz);s.g.rotation.y=rnd()*6;s.g.visible=true;s.t=40;
    puff(fx,GY+0.5,fz,6,0.4);const near=Math.hypot(player.position.x-fx,player.position.z-fz)<30;if(near){chirp(8);for(let k=0;k<3;k++)heart(new THREE.Vector3(fx,GY,fz),4);youSay('act_hatch');}
    toast('A chick hatched!',`An egg in the fathers' huddle just cracked open. ${HATCH.n} chick${HATCH.n===1?' has':'s have'} hatched so far.`,'feather');}
  return true;}
function hatchP(a,dt){const f=PG[a.fa];if(!f){a.gone=true;return;}a.pop=Math.min(1,(a.pop==null?1:a.pop)+dt*1.4);
  const [ox,oz]=outOf(f);a.x=f.x+ox*0.6;a.z=f.z+oz*0.6;a.yaw=Math.atan2(ox,oz)+Math.sin(a.t*0.6)*0.5;   // on the outside of its father's feet, peeking outa.s=0.42*(0.35+0.65*a.pop);a.bob=0;
  if(SLEEP.on){a.hpT=0.5;a.slp=true;}else{a.slp=false;if(a.pop<1)a.pitch=-0.2*(1-a.pop);}}
function hatchTick(dt){for(const s of SHELLS)if(s.t>0){s.t-=dt;if(s.t<=0)s.g.visible=false;}
  if(stage!=='play'||chapter!=='free'||cut||dOpen)return;HATCH.t+=dt;if(HATCH.t>=HATCH.next){HATCH.t=0;HATCH.next=120+rnd()*90;hatchOne(true);if(rnd()<0.35)setTimeout(()=>{if(!cut)hatchOne(true);},9000);}}
function hatchLoad(n){n=Math.max(0,n|0);for(const a of PG)if(a.role==='hatch'){a.gone=true;a.fa=-1;}const F=hatchOrder();for(const i of F)PG[i].egg=true;HATCH.n=0;for(let k=0;k<n;k++)if(!hatchOne(false))break;}

// ---------- the tools ----------
// binoculars: look out from your own eyes, the joystick steers, Use again to put them away
const BINO={on:false,yaw:0,pitch:0,fov:16,el:null};
function binoToggle(){BINO.on=!BINO.on;if(BINO.on){BINO.yaw=camYaw;BINO.pitch=0.05;player.visible=false;
    if(!BINO.el){const d=document.createElement('div');d.id='bino';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;display:none';
      d.innerHTML='<svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 60"><defs><mask id="bmask"><rect width="100" height="60" fill="#fff"/><circle cx="37" cy="30" r="21" fill="#000"/><circle cx="63" cy="30" r="21" fill="#000"/></mask></defs><rect width="100" height="60" fill="#05070d" mask="url(#bmask)"/></svg>';document.body.appendChild(d);BINO.el=d;}
    BINO.el.style.display='block';actionbar('Steer the view with the joystick. Press Use again to put the binoculars away.');}
  else{player.visible=true;if(BINO.el)BINO.el.style.display='none';}drawHotbar();}
function binoSteer(ix,iz,dt){BINO.yaw-=ix*dt*0.9;BINO.pitch=Math.max(-0.6,Math.min(0.5,BINO.pitch-iz*dt*0.6));}
function binoCam(){const p=player.position,e=new THREE.Vector3(p.x,p.y+1.95,p.z),cp=Math.cos(BINO.pitch);camera.position.copy(e);camera.lookAt(e.x+Math.sin(BINO.yaw)*cp*10,e.y+Math.sin(BINO.pitch)*10,e.z+Math.cos(BINO.yaw)*cp*10);}
// the shovel: sparkly spots in the snow hide things; a few are out at a time and new ones turn up after you dig
const DIGS=(()=>{const out=[];for(let k=0;k<400&&out.length<16;k++){const x=-185+hsh(k,71)*130,z=-68+hsh(k,73)*145;
    const i=Math.floor(x-GX0),j=Math.floor(z-GZ0),m=MAT[j*NX+i];if(m!==0||Math.abs(gH(x,z)-GY)>0.3||roomAt(x,z)||isWater(x,z))continue;
    if(colliders.some(c=>x>c.x0-1.5&&x<c.x1+1.5&&z>c.z0-1.5&&z<c.z1+1.5))continue;if(Math.hypot(x-HUD.x,z-HUD.z)<18||Math.hypot(x-POND.x,z-POND.z)<POND.r+2||Math.hypot(x-IG.x,z-IG.z)<IGR+4)continue;
    if(out.some(o=>Math.hypot(o.x-x,o.z-z)<14))continue;out.push({x,z,on:false,t:0,g:null});}
  const tex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(15,4,2,24);c.fillRect(4,15,24,2);c.fillRect(13,13,6,6);return new THREE.CanvasTexture(cv);})();
  for(const o of out){const g=new THREE.Group();g.position.set(o.x,GY,o.z);const mound=new THREE.Mesh(new THREE.SphereGeometry(0.55,10,6,0,Math.PI*2,0,Math.PI/2),new THREE.MeshLambertMaterial({color:0xf4f8fc}));mound.scale.y=0.45;g.add(mound);
    o.sp=[];for(let s=0;s<3;s++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,color:0xdff3ff}));sp.scale.set(0.35,0.35,1);sp.position.set((s-1)*0.32,0.35+s*0.08,(s%2)*0.2-0.1);g.add(sp);o.sp.push(sp);}
    g.visible=false;scene.add(g);o.g=g;}
  out.forEach((o,k)=>{if(k%3===0){o.on=true;o.g.visible=true;}});return out;})();
const LOOT=[['pebbles',40],['shell',18],['rope',14],['silverfish',10],['plank',9],['battery',6],['tefpin',3]];
function digNear(){const p=player.position;let best=null,bd=1.9;for(const o of DIGS){if(!o.on)continue;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<bd){bd=d;best=o;}}return best;}
function dig(){const o=digNear(),p=player.position,d=fwdOf(player.rotation.y);P.armR.rotation.set(-2.6,0,0);popSnd();
  if(!o){puff(p.x+d.x*1.1,GY+0.3,p.z+d.z*1.1,5,0.4);actionbar('Just snow here. Look for a little mound where the snow sparkles.');return;}
  puff(o.x,GY+0.5,o.z,10,0.7);o.on=false;o.g.visible=false;o.t=40+rnd()*30;let w=rnd()*100,pick='pebbles';for(const [id,c] of LOOT){if(w<c){pick=id;break;}w-=c;}
  if(pick==='pebbles'){const n=2+((rnd()*3)|0);addPeb(n,'dug up from the snow');}else{invAdd(pick,1);toast('You dug something up!','A '+ITEMS[pick].name.toLowerCase()+', buried in the snow.',pick);}youSay('act_dig');}
function digTick(dt){for(const o of DIGS){if(o.on){if(o.g.visible)o.sp.forEach((s,k)=>{s.material.opacity=0.35+0.65*Math.abs(Math.sin(time*2.2+k*1.7+o.x));});continue;}
    if(o.t>0){o.t-=dt;if(o.t<=0){const free=DIGS.filter(q=>!q.on&&q!==o&&q.t<=0);const n=free.length?free[(rnd()*free.length)|0]:o;n.on=true;n.g.visible=true;n.t=0;}}}}
// ice skates: fast on ice, slow on soft snow, and you keep gliding for a moment when you let go on the ice
const SKATE={on:false,vx:0,vz:0,bl:[]};
function onIce(p){const i=Math.floor(p.x-GX0),j=Math.floor(p.z-GZ0),m=MAT[j*NX+i];if(m===1||m===3)return true;if(Math.hypot(p.x-POND.x,p.z-POND.z)<POND.r)return true;
  return p.x<-160&&p.z>18&&p.z<80&&p.x-edgeX(p.z)<10;}
function skateBlades(){for(const [k,leg] of[[0,P.legL],[1,P.legR]]){let b=SKATE.bl[k];if(!b){b=new THREE.Group();box(b,0.08,0.1,0.56,0xc9d2dc,0,-0.04,0.04);box(b,0.05,0.12,0.05,0x5d6673,0,0.05,0.22);box(b,0.05,0.12,0.05,0x5d6673,0,0.05,-0.14);SKATE.bl[k]=b;}
  if(b.parent!==leg){if(b.parent)b.parent.remove(b);leg.add(b);b.position.set(0,-0.66,0.04);}}}
function skateToggle(){SKATE.on=!SKATE.on;SKATE.vx=SKATE.vz=0;if(SKATE.on){skateBlades();actionbar('Skates on! Glide across the ice. Press Use again to take them off.');}
  else for(const b of SKATE.bl)if(b&&b.parent)b.parent.remove(b);drawHotbar();}
function skateSpeed(){if(!SKATE.on)return 1;return onIce(player.position)?1.9:0.6;}
function skateGlide(p,moving,dt){if(!SKATE.on)return;if(SKATE.bl[0]&&SKATE.bl[0].parent!==P.legL)skateBlades();
  if(moving){SKATE.vx=(p.x-lastP.x)/Math.max(dt,1e-4);SKATE.vz=(p.z-lastP.z)/Math.max(dt,1e-4);return;}
  if(!onIce(p)){SKATE.vx=SKATE.vz=0;return;}const v=Math.hypot(SKATE.vx,SKATE.vz);if(v<0.25)return;
  const nx=p.x+SKATE.vx*dt,nz=p.z+SKATE.vz*dt;if(canStep(p,nx,nz)){p.x=nx;p.z=nz;}else{SKATE.vx=SKATE.vz=0;}const k=Math.exp(-dt*1.1);SKATE.vx*=k;SKATE.vz*=k;}
// the whistle: penguins and chicks nearby follow you for half a minute
function whistleSnd(){if(!ac)return;try{const t=ac.currentTime;for(const [f0,f1,d,o0] of[[1900,2500,0.16,0],[2500,1900,0.32,0.2]]){const o=ac.createOscillator(),g=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(f0,t+o0);o.frequency.linearRampToValueAtTime(f1,t+o0+d);v.frequency.value=28;vg.gain.value=60;v.connect(vg);vg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001,t+o0);g.gain.exponentialRampToValueAtTime(0.12,t+o0+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+o0+d);o.connect(g);g.connect(acOut());o.start(t+o0);o.stop(t+o0+d+0.05);v.start(t+o0);v.stop(t+o0+d+0.05);}}catch(e){}}
const FOLLOWERS=new Set(['wander','shopper','chick','ball','builder','icebuild','commute']);
function blowWhistle(){whistleSnd();const p=player.position;P.armR.rotation.set(-1.9,0,0.3);
  if(SLEEP.on){actionbar('Shh! The penguins are fast asleep.');return;}
  const near=PG.filter(a=>!a.hide&&FOLLOWERS.has(a.role)&&Math.hypot(a.x-p.x,a.z-p.z)<14).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).slice(0,8);
  near.forEach((a,k)=>{a.fol=30;a.fk=k;a.stk=0;a.lastD=null;if(k<4)pEmote(a,'note');});
  if(near.length){actionbar(near.length+' penguin'+(near.length===1?' is':'s are')+' following you!');youSay('act_whistle');}else actionbar('Tweeet! No penguins close enough to hear. Walk up to some first.');}
// followP: walks after you in a loose fan, a step or two behind
function followP(a,dt){a.fol-=dt;if(a.fol<=0){a.fol=0;a.stk=0;a.lastD=null;return false;}const p=player.position,back=fwdOf(player.rotation.y),k=a.fk||0,side=(k%2?1:-1)*(0.9+Math.floor(k/2)*0.7),dist=1.9+Math.floor(k/2)*0.9;
  const tx=p.x-back.x*dist+back.z*side,tz=p.z-back.z*dist-back.x*side;if(Math.hypot(tx-a.x,tz-a.z)>0.5)walkTo(a,tx,tz,a.chick?3.8:4.2,dt);else a.yaw=lerpA(a.yaw,Math.atan2(p.x-a.x,p.z-a.z),Math.min(1,dt*4));return true;}
// the ice sculpture: put it down on the snow and the penguins nearby come over all hearts
const SCULPTS=[];
function placeSculpt(){const p=player.position,d=fwdOf(player.rotation.y),x=p.x+d.x*1.6,z=p.z+d.z*1.6,y=standY(x,z);if(SCULPTS.length>=3){const o=SCULPTS.shift();scene.remove(o);}
  const g=grp(scene,x,y,z),IC=0xbfe6fb;box(g,0.7,0.12,0.7,0xe6f6ff,0,0.06,0);box(g,0.5,0.62,0.42,IC,0,0.43,0);box(g,0.36,0.08,0.06,0xe6f6ff,0,0.45,0.22);box(g,0.38,0.32,0.36,IC,0,0.9,0.02);box(g,0.1,0.07,0.18,0x7fc4ec,0,0.9,0.26);
  for(const s of[-1,1])box(g,0.06,0.4,0.24,IC,s*0.28,0.5,0);g.rotation.y=player.rotation.y+Math.PI;g.traverse(o=>{if(o.material)o.material=new THREE.MeshPhongMaterial({color:o.material.color,shininess:90,specular:0xcfe8ff,emissive:0x163a5c,emissiveIntensity:0.35,transparent:true,opacity:0.9});});SCULPTS.push(g);
  invTake('icesculpt',1);puff(x,y+0.5,z,6,0.5);let n=0;for(const a of PG){if(a.hide||a.slp||n>=8)continue;if(Math.hypot(a.x-x,a.z-z)<10){n++;a.yaw=Math.atan2(x-a.x,z-a.z);heart(pPos(a),5);if(n<4)pEmote(a,'love');}}
  actionbar(n?'The penguins love your ice sculpture!':'Your ice sculpture sparkles on the snow.');}
// what each new thing does (added to the item uses in p72_market)
function toolUses(id,U){const out=()=>!curRoom&&!swimming?true:'Go outside first';
  if(id==='binoculars')U.push([BINO.on?'Put them away':'Look through them',()=>binoToggle(),()=>BINO.on||out()]);
  if(id==='shovel')U.push(['Dig',()=>dig(),()=>!curRoom&&!swimming&&!SKATE.on?true:SKATE.on?'Take your skates off first':'Go outside onto the snow first']);
  if(id==='skates')U.push([SKATE.on?'Take off the skates':'Put on the skates',()=>skateToggle(),()=>SKATE.on||(!curRoom&&!swimming&&!SLED.on)?true:SLED.on?'Get off the sled first':'Go outside first']);
  if(id==='whistle')U.push(['Blow the whistle',()=>blowWhistle(),out]);
  if(id==='icesculpt')U.push(['Put it down',()=>placeSculpt(),out]);}

// ---------- every frame ----------
function lifeTick(dt){bedTick(dt);hatchTick(dt);digTick(dt);
  if(BINO.on&&(cut||dOpen||curRoom||swimming||chapter!=='free'||!invCount('binoculars')))binoToggle();
  if(SKATE.on&&(cut||swimming||chapter!=='free'||!invCount('skates')))skateToggle();}
// ======================================================================
// THE CAMERA: look anywhere with the mouse (click to grab it, like Minecraft; Esc lets go) or by dragging on the
// screen. Two views, changed with the View button or V: behind you and first person (plus a free camera that flies, with
// the dev tools only). Leave the view alone for a few seconds and it eases back behind you (or level, in first person).
// ======================================================================
const VIEW={mode:'back',pitch:0.493,fp:0.08,lookT:-99,vy:0,hid:false,ret:false,walk:false,fc:{pos:new THREE.Vector3(),yaw:0,pitch:0.2},told:{}};
const VIEWIDLE=5;   // seconds without looking before the camera goes back
const VIEWNAME={back:'Behind',first:'First person',free:'Free cam'};
const lookedLately=()=>time-VIEW.lookT<VIEWIDLE||VIEW.ret;
function canLook(){return stage==='play'&&!cut&&!dOpen&&camMode==='chase'&&!FISH.o&&!DEV.pick&&!anyPanel();}
function anyPanel(){return !!document.querySelector('#inv.open,#market.open,#map.open,#tasks.open,#quests.open,#dev.open');}
// turn the view: dx, dy in pixels (or mouse counts), s = radians per pixel
function lookBy(dx,dy,s){if(BINO.on){BINO.yaw-=dx*s*0.35;BINO.pitch=Math.max(-0.6,Math.min(0.5,BINO.pitch-dy*s*0.35));return;}
  if(VIEW.mode==='free'){const f=VIEW.fc;f.yaw-=dx*s;f.pitch=Math.max(-1.45,Math.min(1.45,f.pitch+dy*s));}
  else if(VIEW.mode==='first'){camYaw-=dx*s;VIEW.fp=Math.max(-1.4,Math.min(1.4,VIEW.fp+dy*s));}
  else{camYaw-=dx*s;VIEW.pitch=Math.max(-0.7,Math.min(1.25,VIEW.pitch+dy*s*0.8));}
  VIEW.lookT=time;VIEW.ret=true;}
// the screen point a tap or click acts on: the middle of the screen while the mouse is grabbed
function ptrXY(e){return document.pointerLockElement===$('c')?[innerWidth/2,innerHeight/2]:[e.clientX,e.clientY];}

// ---------- input: grab the mouse, or drag ----------
{const cv=$('c');let drag=null;
  cv.addEventListener('click',()=>{if(!document.body.classList.contains('desk')||!canLook()||inputLock||document.pointerLockElement===cv||!cv.requestPointerLock)return;
    try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(err){}});
  document.addEventListener('mousemove',e=>{if(document.pointerLockElement===cv&&canLook())lookBy(e.movementX||0,e.movementY||0,0.0028);});
  document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===cv;document.body.classList.toggle('mlock',on);
    if(on&&!VIEW.told.lock){VIEW.told.lock=true;actionbar('Mouse look on. Press Esc to get your cursor back.');}});
  cv.addEventListener('pointerdown',e=>{if(document.pointerLockElement===cv)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,on:false,m:e.pointerType==='mouse'};});
  addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.on&&Math.hypot(dx,dy)>10)drag.on=true;if(drag.on){if(canLook())lookBy(dx,dy,drag.m?0.0045:0.0068);drag.x=e.clientX;drag.y=e.clientY;}});
  const end=e=>{if(drag&&e.pointerId===drag.id)drag=null;};addEventListener('pointerup',end);addEventListener('pointercancel',end);}

// ---------- the View button, the free camera's up and down buttons, and the crosshair ----------
const VIEWBTN=(()=>{const b=document.createElement('button');b.type='button';b.className='pill';b.id='viewBtn';b.setAttribute('aria-label','Change the camera view');
  b.style.marginLeft='auto';$('menuBtn').style.marginLeft='8px';$('top').insertBefore(b,$('menuBtn'));b.addEventListener('click',e=>{e.stopPropagation();cycleView();});return b;})();
const FCFLY=(()=>{const d=document.createElement('div');d.id='fcFly';for(const [t,v,lab] of[['\u25B2',1,'Fly up'],['\u25BC',-1,'Fly down']]){const b=document.createElement('button');b.type='button';b.className='mcb';b.textContent=t;b.setAttribute('aria-label',lab);
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();VIEW.vy=v;});for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>{VIEW.vy=0;});d.appendChild(b);}
  document.body.appendChild(d);return d;})();
{const c=document.createElement('div');c.id='xhair';c.textContent='+';document.body.appendChild(c);
  const st=document.createElement('style');st.textContent=`#viewBtn{white-space:nowrap}body.cine #viewBtn,body.pov #viewBtn{display:none}
#fcFly{position:fixed;right:24px;top:40%;z-index:23;display:none;flex-direction:column;gap:12px}#fcFly button{width:64px;height:64px;font-size:26px;touch-action:none}
body.freecam[data-stage=play] #fcFly{display:flex}body.desk #fcFly{display:none!important}
#xhair{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;pointer-events:none;color:#fff;font:28px/1 monospace;text-shadow:0 0 3px #000,0 0 1px #000;display:none}
body.mlock[data-stage=play] #xhair{display:block}`;document.head.appendChild(st);}
function drawViewBtn(){VIEWBTN.textContent='View: '+VIEWNAME[VIEW.mode];document.body.classList.toggle('freecam',VIEW.mode==='free');}
drawViewBtn();
function setView(m){if(m===VIEW.mode)return;if(m==='free'){const f=VIEW.fc,d=new THREE.Vector3();f.pos.copy(camera.position);camera.getWorldDirection(d);f.yaw=Math.atan2(d.x,d.z);f.pitch=-Math.asin(Math.max(-1,Math.min(1,d.y)));}
  if(VIEW.mode==='first'&&m!=='first'){VIEW.pitch=0.493;}
  if(m==='first')VIEW.fp=0.08;VIEW.mode=m;VIEW.vy=0;drawViewBtn();roomSnap=true;
  const touch=!document.body.classList.contains('desk'),how=touch?'Drag on the screen to look around.':'Move the mouse to look around (click the game first).';
  actionbar(VIEWNAME[m]+(m==='free'?': fly with the joystick'+(touch?' and the arrow buttons. ':', Space and Shift. ')+how:'. '+how));}
function cycleView(){if(stage!=='play'||cut||dOpen)return;setView(VIEW.mode==='back'?'first':VIEW.mode==='first'&&DEV.on?'free':'back');clickSnd&&clickSnd();}   // the free cam is for the dev tools only
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='v'&&!e.repeat&&stage==='play'&&!dOpen&&!anyPanel())cycleView();});

// ---------- the free camera flies; the first-person camera sits in your head ----------
function freeMove(ix,iz,dt){const f=VIEW.fc,sp=9*dt,cp=Math.cos(f.pitch),fw=new THREE.Vector3(Math.sin(f.yaw)*cp,-Math.sin(f.pitch),Math.cos(f.yaw)*cp),rt=rightOf(f.yaw);
  f.pos.addScaledVector(fw,-iz*sp).addScaledVector(rt,ix*sp);const up=(keys[' ']?1:0)-(keys.shift?1:0)+VIEW.vy;f.pos.y+=up*sp;
  f.pos.x=Math.max(GX0+4,Math.min(GX0+NX-4,f.pos.x));f.pos.z=Math.max(GZ0+4,Math.min(GZ0+NZ-4,f.pos.z));f.pos.y=Math.max(groundY(f.pos.x,f.pos.z)+0.6,Math.min(f.pos.y,140));}
function freeCam(dt){if(VIEW.vy)freeMove(0,0,dt);const f=VIEW.fc,cp=Math.cos(f.pitch);camera.position.copy(f.pos);camera.lookAt(f.pos.x+Math.sin(f.yaw)*cp,f.pos.y-Math.sin(f.pitch),f.pos.z+Math.cos(f.yaw)*cp);}
function fpCam(){const p=player.position,e=new THREE.Vector3(p.x,p.y+1.8,p.z),cp=Math.cos(VIEW.fp);camera.position.copy(e);camera.lookAt(e.x+Math.sin(camYaw)*cp,e.y-Math.sin(VIEW.fp),e.z+Math.cos(camYaw)*cp);}
// behind you: the camera circles your head; at the starting angle it sits exactly where it always did
// (looking up: the camera stays low behind you and tilts up at the sky, instead of diving under your head)
function backCamPos(p,f,th){const D=6.13;th=Math.max(0.1,th);return new THREE.Vector3(p.x-f.x*D*Math.cos(th),p.y+1.4+D*Math.sin(th),p.z-f.z*D*Math.cos(th));}
function backLook(p,f,th){const c=backCamPos(p,f,th),ph=th-0.088-(th<0.1?(0.1-th)*0.8:0),cp=Math.cos(ph);return c.set(c.x+f.x*cp*7.6,c.y-Math.sin(ph)*7.6,c.z+f.z*cp*7.6);}
const firstOn=()=>VIEW.mode==='first'&&camMode==='chase'&&stage==='play'&&!curRoom&&!cut&&!FISH.o;

// ---------- every frame ----------
// after a few seconds without looking, ease back: behind you, or looking straight ahead in first person
function viewReturn(dt){if(!VIEW.ret||time-VIEW.lookT<VIEWIDLE||camMode!=='chase'||stage!=='play'||cut)return;const k=Math.min(1,dt*2.2);
  if(VIEW.mode==='first'){VIEW.fp+=(0.08-VIEW.fp)*k;if(Math.abs(VIEW.fp-0.08)<0.01)VIEW.ret=false;return;}
  if(VIEW.mode!=='back')return;const walking=VIEW.walk;
  VIEW.pitch+=(0.493-VIEW.pitch)*k;if(!curRoom&&!walking)camYaw=lerpA(camYaw,player.rotation.y,k);   // (while you walk, the usual follow takes over)
  let d=camYaw-player.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(VIEW.pitch-0.493)<0.01&&(curRoom||walking||Math.abs(d)<0.02))VIEW.ret=false;}
function viewTick(dt){viewReturn(dt);if(VIEW.mode==='free'&&!DEV.on)setView('back');const fp=firstOn();if(fp&&player.visible&&!BINO.on){player.visible=false;VIEW.hid=true;}else if(!fp&&VIEW.hid){VIEW.hid=false;if(!BINO.on)player.visible=true;}
  if(VIEW.mode==='free'&&(cut||stage!=='play'||FISH.o))setView('back');
  if(document.pointerLockElement===$('c')&&(stage!=='play'||dOpen||cut||anyPanel()||inputLock))document.exitPointerLock();
  if(stage==='play'&&chapter==='free'&&!cut&&!dOpen&&!VIEW.told.hint){VIEW.told.hint=true;if(!store.get('ev_viewtip')){store.set('ev_viewtip','1');
    setTimeout(()=>tip(document.body.classList.contains('desk')?'Click the game to look around with the mouse. V or the View button changes the camera.':'Drag on the screen to look around. The View button changes the camera.'),14000);}}}

// pixel portraits for the three named penguins
function drawPenguinPortrait(who,ex){const r=pctx('portE'),N='#26324d',O='#141a2c',Y='#ffc22e',G='#ffb627',W='#ffffff',D='#1d1410';
  r(O,8,46,48,18);r(N,9,47,46,17);r('#f4f6fa',21,50,22,14);r('#ffe08a',21,50,22,3);
  r(O,12,14,40,34);r(N,13,15,38,32);r(G,13,27,4,14);r(G,47,27,4,14);r(Y,17,40,30,3);
  if(who==='fin'){r('#1f5fbf',12,15,40,5);r('#3a86ff',12,16,40,3);r('#3a86ff',50,18,5,9);r('#1f5fbf',52,26,3,4);}
  if(who==='bram'){r('#a37a17',10,11,44,6);r('#f2b134',12,5,40,8);r('#ffd36b',18,6,10,2);r('#d99a22',8,15,48,3);}
  if(who==='nora'){r('#c25a85',6,42,52,6);r('#f28cb1',6,43,52,4);r('#f28cb1',40,46,7,12);r('#c25a85',40,52,7,1);}
  const browY=who==='bram'?21:20,b=(lx,k)=>{if(k==='up'){r(W,lx,browY+1,3,2);r(W,lx+3,browY,3,2);r(W,lx+6,browY-1,3,2);}else if(k==='down'){r(W,lx,browY-1,3,2);r(W,lx+3,browY,3,2);r(W,lx+6,browY+1,3,2);}else r(W,lx,browY,9,2);};
  const bm={worried:'up',proud:'down',neutral:who==='bram'?'down':'flat'}[ex]||'flat';b(18,bm==='up'?'up':bm==='down'?'down':'flat');b(37,bm==='up'?'down':bm==='down'?'up':'flat');
  const eye=(x0,k)=>{if(k==='closed'){r(D,x0,28,2,2);r(D,x0+2,26,4,2);r(D,x0+6,28,2,2);}else{r(W,x0,24,8,9);r(D,x0+1,25,6,7);r(W,x0+4,26,2,2);}};
  const ek=ex==='happy'||ex==='laugh'?'closed':'open';eye(20,ek);eye(36,ek);
  r('#2b2b33',28,34,8,4);r('#f08a3c',29,37,6,1);r('#2b2b33',29,38,6,2);
  if(ex==='happy'||ex==='proud'){r('#ff8fb0',16,37,5,2);r('#ff8fb0',43,37,5,2);}
  if(ex==='worried'){r('#9fd6ff',53,16,3,4);r('#9fd6ff',54,20,2,1);}}

// ======================================================================
// LOOP
// ======================================================================
const camPos=player.position.clone().add(new THREE.Vector3(0,6,6));const qUp=new THREE.Quaternion();let wardCam=null;let walkT=0,amp=0,last=performance.now(),time=0,prevS=0,atm=0,lastCap='',storyDone=false;
const lastP=new THREE.Vector3(),FOGC=new THREE.Color(0xc6d8e8),WHITEC=new THREE.Color(0xeef2f6),skyBot=new THREE.Color(0xdce8f2);
// ----- houses: a warm light that follows you indoors, and the room you are in -----
const roomLight=povFill;   // the wake-up fill light doubles as the warm indoor light (one light less to draw)
let curRoom=null,roomSnap=false,roomAng=0;const roomDir=new THREE.Vector2(0,-1);
const inShell=(x,z,y)=>{for(const R of ROOMS){if(Math.abs(x-R.x)>R.bound||Math.abs(z-R.z)>R.bound||y>R.roofY)continue;const [lx,lz]=toLocal(R,x,z);
  if(R.shape==='circle'?Math.hypot(lx,lz)<R.ring+0.4:(Math.abs(lx)<R.hw+0.7&&Math.abs(lz)<R.hd+0.7))return true;}return false;};
function frame(now){
  const dt=Math.min((now-last)/1000,0.05);last=now;time+=dt;
  if(stage==='menu'){MENU.frame(dt);renderer.render(MENU.scene,MENU.cam);requestAnimationFrame(frame);return;}   // the main menu (the voyage is paused underneath)
  const p=player.position,W=WALK[CFG.walk];
  tickCut(dt);
  // ----- player movement (terrain-aware: cannot climb or drop more than half a block at once) -----
  let mx=0,mz=0,fwdIn=0;
  if(stage==='play'&&!dOpen&&!inputLock&&!ownP&&wakePhase==='up'&&dizzyT<=0){
    const ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+jv.x,iz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+jv.y;
    if(BINO.on)binoSteer(ix,iz,dt);else if(VIEW.mode==='free'&&camMode==='chase')freeMove(ix,iz,dt);else if(camMode==='chase'){const f=fwdOf(camYaw),r=rightOf(camYaw);fwdIn=-iz;mx=f.x*-iz+r.x*ix;mz=f.z*-iz+r.z*ix;}else{mx=ix;mz=iz;}}
  const len=Math.hypot(mx,mz);if(len>1){mx/=len;mz/=len;}
  const moving=len>0.1;lastP.copy(p);VIEW.walk=moving;
  if(moving){let spd=(CFG.walk==='playful'?5.5:CFG.walk==='graceful'?4.8:5.1)*(DEV.fast?3:1)*(DEV.fly?1.5:1)*ecoSpeed();if(chapter==='trail'&&MAT[Math.floor(p.z-GZ0)*NX+Math.floor(p.x-GX0)]===2)spd*=0.68;
    if(swimming)spd*=0.52;
    const nx=p.x+mx*spd*dt,nz=p.z+mz*spd*dt,ok=(x,z)=>canStep(p,x,z);
    if(DEV.fly||DEV.noclip){p.x=Math.max(GX0+3,Math.min(GX0+NX-3,nx));p.z=Math.max(GZ0+3,Math.min(GZ0+NZ-3,nz));}   // dev tools: fly over everything, or walk through walls
    else if(ok(nx,nz)){p.x=nx;p.z=nz;}else if(ok(nx,p.z))p.x=nx;else if(ok(p.x,nz))p.z=nz;
    player.rotation.y=lerpA(player.rotation.y,Math.atan2(mx,mz),Math.min(1,dt*14));}
  if(stage==='play'&&!cut&&!ownP)skateGlide(p,moving,dt);
  if(VIEW.mode==='first'&&camMode==='chase'&&!ownP&&!cut&&stage==='play')player.rotation.y=camYaw;   // in first person you face where you look
  if(autoWalk){autoWalk.t+=dt;const k=Math.min(1,autoWalk.t/autoWalk.dur),a=autoWalk.a,b=autoWalk.b;p.x=a.x+(b.x-a.x)*k;p.z=a.z+(b.z-a.z)*k;player.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);}
  if(stage==='play'&&chapter!=='dock'&&!cut&&!ownP&&!DEV.noclip&&!(DEV.fly&&p.y>groundY(p.x,p.z)+3)){resolve(p,0.5);bumpPenguins(p,0.5);}
  if(stage==='play'&&DEV.fly){const up=(keys[' ']||keys.r||DEV.vy>0?1:0)-(keys.shift||keys.c||DEV.vy<0?1:0);p.y+=up*(DEV.fast?16:8)*dt;p.y=Math.max(p.y,standY(p.x,p.z));}
  else if(stage==='play'&&!ownP){if(chapter==='dock')p.y=0.2;else{const gy=standY(p.x,p.z)+(isWater(p.x,p.z)?Math.sin(time*2.4)*0.06:0);p.y+=(gy-p.y)*Math.min(1,dt*(isWater(p.x,p.z)?6:14));if(Math.abs(gy-p.y)>3)p.y=gy;}}
  if(!DEV.fly)tickCold(dt,p,moving);if(stage==='play')devTick(dt);tickSave(dt);
  const pvx=(p.x-lastP.x)/Math.max(dt,1e-4),pvz=(p.z-lastP.z)/Math.max(dt,1e-4);
  // walking into or out of a house switches to an indoor camera by the door, looking into the room
  {let r=stage==='play'&&!cut&&camMode==='chase'&&!FISH.o?roomAt(p.x,p.z):(cut&&cutRoom)||null;if(r&&p.y>r.y+2.4)r=null;if(r!==curRoom){curRoom=r;roomSnap=true;camYaw=r?r.rot+Math.PI:player.rotation.y;}}
  if(camMode==='chase'&&moving&&!curRoom&&VIEW.mode==='back'&&!lookedLately())camYaw=lerpA(camYaw,player.rotation.y,dt*(fwdIn>0.2?1.6:0.35));   // (not once you look around yourself)
  if(stage==='creator'){player.rotation.y+=dt*0.7;if(!returnToPlay&&!MENU.paused)p.set(70,groundY(70,6),6);}
  const walking=moving||!!autoWalk,want=stage==='creator'?1:walking?1:0;
  amp+=(want-amp)*Math.min(1,dt*10);walkT+=dt*W.f*amp;
  const s=Math.sin(walkT);
  P.legL.rotation.set(s*W.leg*amp,0,0);P.legR.rotation.set(-s*W.leg*amp,0,0);
  P.armL.rotation.set(-s*W.arm*amp,0,-W.out*amp);P.armR.rotation.set(s*W.arm*amp,0,W.out*amp);
  let by=Math.abs(s)*W.bob*amp;pb.rotation.set(0,Math.sin(walkT)*W.sway*amp,s*W.tilt*amp);pb.position.x=0;
  P.head.rotation.set(0,0,Math.sin(walkT*0.5)*W.head*amp);
  P.head.position.y=P.headY+Math.sin(time*2.6)*0.045+(amp>0.3?Math.abs(Math.sin(walkT))*0.05:0);
  if(P.tail){P.tail.rotation.x=-0.15-Math.abs(s)*0.5*amp;P.tail.rotation.z=s*0.35*amp;}
  if(P.cape){P.cape.rotation.x=0.08+amp*0.45+Math.sin(time*7)*0.05*amp+atm*0.5;P.cape.rotation.z=s*0.04*amp;}
  if(stage==='play'&&amp>0.5&&Math.sign(s)!==Math.sign(prevS)){const side=s>0?1:-1,a=player.rotation.y;stamp(p.x+Math.cos(a)*0.21*side,p.z-Math.sin(a)*0.21*side,a,0.26,0.38);if(CFG.walk==='playful'||rnd()<0.4)puff(p.x,p.y+0.1,p.z,1,0.35);}
  prevS=s;
  // ----- dock: annoyed, shocked, tumble -----
  if(chapter==='dock'){
    if(face==='annoyed'){P.armL.rotation.set(-0.5,0,0.7);P.armR.rotation.set(-0.5,0,-0.7);P.head.rotation.x=-0.05;}
    if(face==='shocked'&&tumble<0){P.armL.rotation.set(-0.3,0,-1.6+Math.sin(time*30)*0.2);P.armR.rotation.set(-0.3,0,1.6+Math.sin(time*31)*0.2);pb.rotation.z=Math.sin(time*24)*0.08;pb.position.x=Math.sin(time*40)*0.03;}
    if(reachOut&&tumble<0){P.armR.rotation.set(-1.45,0,0.1);P.armL.rotation.set(-0.2,0,-0.25);pb.rotation.x=0.12;P.head.rotation.x=-0.08;}
    if(tumble>=0){const run=Math.min(1,tumble/0.25),k=ease(Math.max(0,(tumble-0.2)/0.4)),sb=Math.sin(tumble*26)*(1-k);
      pb.rotation.x=1.5*k;by=0.27*k+Math.sin(Math.min(1,Math.max(0,(tumble-0.2)/0.4))*Math.PI)*0.3;P.armL.rotation.set(-0.8*sb-2.9*k,0,-0.25*k);P.armR.rotation.set(0.8*sb-2.9*k,0,0.25*k);P.legL.rotation.x=sb*0.9*(1-k)+0.7*k;P.legR.rotation.x=-sb*0.9*(1-k)+0.25*k;
      if(tumble<0.25)p.x-=dt*3.2*run;if(tumble>0.6&&tumble<0.68)shake=Math.max(shake,0.18);}}
  if(DISCO.k>0.4&&!walking&&!swimming&&!FISH.o&&stage==='play'){const b=Math.floor(time*2)%2,ph=time*Math.PI*2;by=Math.abs(Math.sin(ph))*0.18;pb.rotation.set(0,Math.sin(time*Math.PI)*0.35,Math.sin(ph)*0.08);
    P.armL.rotation.set(b?-0.2:-2.9,0,b?-0.6:0.3);P.armR.rotation.set(b?-2.9:-0.2,0,b?-0.3:0.6);P.legL.rotation.x=b?0.35:0;P.legR.rotation.x=b?0:0.35;pHappy=Math.max(pHappy,0.5);}
  if(swimming&&!FISH.o){const sw=time*(moving?6:2.5);pb.rotation.set(moving?0.85:0.25,0,0);by=moving?0.35:0;P.armL.rotation.set(-2.3+Math.sin(sw)*0.7,0,-0.5-Math.cos(sw)*0.6);P.armR.rotation.set(-2.3+Math.sin(sw)*0.7,0,0.5+Math.cos(sw)*0.6);
    P.legL.rotation.x=Math.sin(sw*1.6)*0.5;P.legR.rotation.x=-Math.sin(sw*1.6)*0.5;P.head.rotation.x=moving?-0.6:0;if(coldness>0.6)pb.position.x=Math.sin(time*50)*0.03*coldness;}
  if(DEV.fly&&stage==='play'&&p.y>standY(p.x,p.z)+0.4){const k=walking?1:0;pb.rotation.set(1.25*k+0.1,0,Math.sin(time*2)*0.05);by=Math.sin(time*2.4)*0.08;P.armL.rotation.set(k?-3.0:-0.3,0,k?-0.15:-1.2);P.armR.rotation.set(k?-3.0:-0.3,0,k?0.15:1.2);P.legL.rotation.x=0.15;P.legR.rotation.x=-0.1;P.head.rotation.x=k?-0.9:0;if(P.cape)P.cape.rotation.x=0.2+k*1.1+Math.sin(time*14)*0.12;}   // dev fly pose
  if(slideP){pb.rotation.set(1.42,0,Math.sin(time*7)*0.05);by=0.34;P.armL.rotation.set(-2.95,0,-0.2);P.armR.rotation.set(-2.95,0,0.2);P.legL.rotation.x=0.2+Math.sin(time*9)*0.1;P.legR.rotation.x=0.1-Math.sin(time*9)*0.1;P.head.rotation.x=-0.75;}
  if(FISH.o){const r=FISH.lastTap<0.12?0.25:0;P.armL.rotation.set(-1.25-r,0,0.35);P.armR.rotation.set(-1.25-r,0,-0.35);pb.rotation.x=FISH.tug>0?-0.12:0.05;}
  // ----- the ship, the 3D captain, the voyagers, the blizzard -----
  if(ship.visible){ship.position.x+=shipV*dt;ship.position.y=SHIPY+Math.sin(time*1.2)*0.12;ship.rotation.x=Math.sin(time*0.9)*0.012;ship.rotation.z=Math.sin(time*0.6)*0.006;}
  if(cap3.visible){
    if(stage==='play'&&ship.visible){ship.updateMatrixWorld(true);cap3.position.copy(ship.localToWorld(deckLocal.clone()));const pp=player.position;cap3.rotation.y=lerpA(cap3.rotation.y,Math.atan2(pp.x-cap3.position.x,pp.z-cap3.position.z),Math.min(1,dt*4));}
    if(capAnim!==lastCap){lastCap=capAnim;capAnimT=0;}capAnimT+=dt;const T=capAnimT;if(capNextAnim&&T>capNextAnim[1]){capAnim=capNextAnim[0];capNextAnim=null;}
    const br=Math.sin(time*2.2)*0.02,talk=stage==='intro'&&!!typing;cb3.scale.set(1-br,1+br,1-br);
    C3.armL.rotation.set(0,0,-0.08);C3.armR.rotation.set(0,0,0.08);C3.cap.position.set(0,0.62,0);C3.cap.rotation.set(0,0,0);C3.head.rotation.set(talk?Math.sin(time*7)*0.04:0,talk?Math.sin(time*1.3)*0.14:0,0);cb3.rotation.set(0,0,0);cb3.position.y=0;
    const k=ease(Math.min(1,T/0.35));
    if(capAnim==='tip'){C3.armL.rotation.set(-3.0*k,0,0.11*k);C3.cap.position.y=0.62+0.2*k;C3.cap.position.x=-0.12*k;C3.cap.rotation.z=0.25*k;C3.head.rotation.z=-0.1*k;cb3.rotation.x=0.08*k;}
    else if(capAnim==='wave'){C3.armR.rotation.set(0,0,2.5+Math.sin(time*11)*0.4);cb3.rotation.z=Math.sin(time*5.5)*0.05;cb3.position.y=Math.abs(Math.sin(time*5.5))*0.06;C3.head.rotation.z=Math.sin(time*5.5)*0.08;}
    else if(capAnim==='point'){C3.armR.rotation.set(2.3*k,0,0.25*k);C3.head.rotation.y=0.55*k;C3.armL.rotation.set(-0.5*k+Math.sin(time*6)*0.15,0,0);}
    else if(capAnim==='thumb'){C3.armL.rotation.set(-1.55*k-Math.abs(Math.sin(time*4))*0.15,0,0.2*k);cb3.rotation.z=-0.04*k;C3.head.rotation.z=0.12*k;}
    else if(capAnim==='come'){const w=Math.sin(time*7)*0.35;C3.armL.rotation.set(-1.25*k+w,0,0.1);C3.armR.rotation.set(-1.25*k-w,0,-0.1);cb3.rotation.x=0.06*k;}
    if(talk&&(capAnim==='point'||capAnim==='idle')&&T>2.4)C3.armL.rotation.set(-0.7+Math.sin(time*5)*0.25,0,0.15);
    if(capLaugh>0){capLaugh-=dt;const b=Math.abs(Math.sin(capLaugh*16));cb3.position.y=b*0.12;C3.head.rotation.x=-0.22;C3.armL.rotation.set(-0.5,0,0.7);C3.armR.rotation.set(-0.5,0,-0.7);}
    capBlink-=dt;if(capBlink<-0.13)capBlink=2+rnd()*2.6;
    const kind=capLaugh>0||capAnim==='tip'?'happy':capFace,mo=(talk||capLaugh>0)&&Math.sin(time*(capLaugh>0?20:13))>-0.1;
    paintCapFace(kind,mo,capBlink<0&&kind!=='happy');drawCapPortrait(kind,mo||(capTalk&&Math.sin(time*13)>-0.1),capBlink<0&&kind!=='happy');$('capPortI').classList.toggle('talk',talk);
    if(stage==='play')bubble.position.set(cap3.position.x,cap3.position.y+4.4,cap3.position.z);}
  else drawCapPortrait('happy',capTalk&&Math.sin(time*13)>-0.1,false);
  for(const v of VOY)if(v.g.visible)animVoyager(v,dt);
  if(BLZ.visible){BLZ.position.copy(blzFront());BLZ.children.forEach((c,i)=>{c.material.rotation+=dt*0.08*(i%2?1:-1);});}
  // ----- wake-up: each eye opens on its own -----
  if(wakePhase==='pov'){povT+=dt;const T=povT;
    const seg=(t,a)=>{for(let i=0;i<a.length-1;i++){const[t0,v0]=a[i],[t1,v1]=a[i+1];if(t<=t1)return v0+(v1-v0)*ease((t-t0)/(t1-t0));}return a[a.length-1][1];};
    const oL=seg(T,[[0,0],[1.0,0.3],[1.3,0],[2.6,0.6],[2.9,0.1],[4.0,1],[5.0,1],[5.12,0],[5.4,0]]),oR=seg(T,[[0,0],[0.35,0],[1.2,0.18],[1.6,0],[2.8,0.5],[3.15,0.05],[4.3,1],[5.0,1],[5.12,0],[5.4,0]]);
    setEyes(oL,oR);pb.rotation.x=-Math.PI/2;by=0.36;
    if(T>5.4){wakePhase='stand';wakeT=0;setEyes(1,1);camMode='chase';camYaw=-Math.PI/2;player.rotation.y=-Math.PI/2;camPos.set(p.x+5.4,p.y+4.3,p.z);}}
  else if(wakeT<1){wakeT+=dt*0.55;const k=ease(Math.max(0,wakeT));pb.rotation.x=-Math.PI/2*(1-k);by=0.36*(1-k);if(wakeT>=1){wakePhase='up';dizzyT=2.2;}}
  if(dizzyT>0){dizzyT-=dt;const k=Math.min(1,dizzyT/1.6),hold=Math.min(1,(2.2-dizzyT)/0.35);
    P.armL.rotation.set(-0.3*hold,0,2.8*hold);P.armR.rotation.set(-0.3*hold,0,-2.8*hold);
    P.head.rotation.y=Math.sin(time*15)*0.55*k;P.head.rotation.z=Math.sin(time*7)*0.18*k;pb.rotation.z=Math.sin(time*5)*0.09*k;
    const hp=headPos();STARS.forEach((st,i)=>{st.visible=k>0.25;const a=time*5+i*2.09;st.position.set(hp.x+Math.cos(a)*0.55,hp.y+0.7+Math.sin(time*9+i)*0.05,hp.z+Math.sin(a)*0.55);});
    if(dizzyT<=0){P.head.rotation.set(0,0,0);STARS.forEach(st=>st.visible=false);if(chapter==='wake'){chapter='flee';camYaw=-Math.PI/2;setObj('Follow the frightened chicks');tip('They are scared of you! Follow them, gently');}}}
  // ----- player face -----
  pBlink-=dt;if(pBlink<-0.12)pBlink=2+Math.random()*3;pHappy-=dt;
  pMoodT-=dt;const pm=pMoodT>0?pMood:null;
  const surprised=(wakeT<1&&wakeT>0.2)||(stage==='play'&&cubs.some(c=>c.seq&&c.seq!=='curious'))||pm==='surprised'||face==='shocked'||face==='awe';
  const sadF=pm==='sad'||(dOpen&&elderSad&&!pm)||face==='frightened',detF=pm==='determined'||face==='annoyed'||face==='squint';
  let ey=pHappy>0?0.3:pBlink<0?0.12:surprised?1.35:1;if(face==='shocked')ey=1.3;if(face==='frightened')ey=pBlink<0?0.12:1.3;if(face==='annoyed')ey=pBlink<0?0.12:0.45;if(face==='squint')ey=0.1;if(face==='awe')ey=1.45;
  P.eyes.forEach(e=>{e.scale.y=ey;e.scale.x=(surprised||face==='frightened')&&pHappy<=0?1.25:1;e.position.y=pHappy>0?0.04:face==='annoyed'?-0.01:0.02;e.rotation.z=0;});
  const openM=surprised&&pHappy<=0;P.mouth.visible=!openM;P.mouthO.visible=openM;P.mouthO.scale.y=face==='shocked'?0.2:face==='awe'?0.12:0.15;
  P.mouth.scale.set(pHappy>0?1.5:face==='annoyed'?0.8:face==='squint'?1.4:1,pHappy>0?2.2:face==='annoyed'?0.4:sadF?-1:1,1);P.mouth.rotation.z=face==='frightened'?Math.sin(time*18)*0.12:0;
  P.brows.forEach((b,i)=>{const sg=i?-1:1;b.position.y=face==='shocked'||face==='awe'?0.25:surprised?0.23:face==='annoyed'||face==='squint'?0.14:face==='frightened'?0.21:pHappy>0?0.2:0.17;b.rotation.z=sadF?sg*0.4:detF?-sg*0.35:0;});
  P.sweat.forEach((d,i)=>{d.visible=face==='frightened'&&P.head.visible;if(d.visible){const t=((time*0.9+i*0.5)%1);d.position.y=d.userData.y0-t*0.55;}});
  if(face==='frightened'){P.armL.rotation.set(-1.1,0,0.5);P.armR.rotation.set(-1.1,0,-0.5);pb.position.x=Math.sin(time*45)*0.015;}
  if(face==='awe'&&!walking){P.armL.rotation.set(-0.25,0,-0.5);P.armR.rotation.set(-0.25,0,0.5);}
  if(coverEyes>0){const c=coverEyes;P.armL.rotation.set(-2.75*c,0,0.62*c);P.armR.rotation.set(-2.75*c,0,-0.62*c);P.head.rotation.x=0.18*c;pb.rotation.x=0.08*c;}
  if(dizzyT>0){P.eyes.forEach((e,i)=>{e.scale.set(1.25,0.3,1);e.rotation.z=(i?1:-1)*0.5+Math.sin(time*12)*0.3;});P.mouth.scale.set(1.3,1,1);P.mouth.rotation.z=Math.sin(time*9)*0.25;}
  if(pm&&pMoodT>0&&!face){const w=Math.min(1,pMoodT/0.4);
    if(pm==='happy'){by=Math.abs(Math.sin(time*11))*0.16*w;P.armL.rotation.z=-1.1*w;P.armR.rotation.z=1.1*w;}
    else if(pm==='surprised'){P.armL.rotation.set(-0.4*w,0,-2.2*w);P.armR.rotation.set(-0.4*w,0,2.2*w);pb.rotation.x=-0.12*w;}
    else if(pm==='sad'){P.head.rotation.x=0.35*w;pb.rotation.x=0.1*w;}
    else if(pm==='determined'){P.armR.rotation.set(-2.6*w+Math.sin(time*14)*0.15*w,0,0.2);by=Math.abs(Math.sin(time*7))*0.06*w;}}
  if(ownPose){const r=ownPose(dt);if(r!=null)by=r;}
  pb.position.y=by;
  P.blush.forEach(b=>b.visible=pHappy>0||stage==='creator');
  // ----- elder -----
  if(elder.visible){const ex=p.x-elder.position.x,ez=p.z-elder.position.z,ed=Math.hypot(ex,ez);
    if(!elderWalk)elder.rotation.y=lerpA(elder.rotation.y,ed<14?Math.atan2(ex,ez):0,Math.min(1,dt*4));else elder.rotation.y=lerpA(elder.rotation.y,Math.atan2(2.6,3.6),dt*6);
    if(elderHop>0){elderHop-=dt;const h=Math.abs(Math.sin(elderHop*Math.PI*2.5));eb.position.y=h*0.55;eb.scale.set(1+(1-h)*0.06,1-(1-h)*0.06,1);E.flL.rotation.set(0,0,-0.2-h*1.1);E.flR.rotation.set(0,0,0.2+h*1.1);}
    else{eb.position.y=0;const b=Math.sin(time*2.2)*0.025;eb.scale.set(1-b,1+b,1);const f=(elderSad?0.03:0.16)+Math.sin(time*2.2)*0.04;E.flL.rotation.set(0,0,-f);E.flR.rotation.set(0,0,f);}
    eb.rotation.set(elderSad?0.12:0,0,elderWalk?Math.sin(time*9)*0.1:0);if(elderWalk)eb.position.y=Math.abs(Math.sin(time*9))*0.06;
    const m=elderMood;
    if(m==='laugh'&&dOpen){eb.position.y=Math.abs(Math.sin(time*14))*0.12;const f=0.5+Math.abs(Math.sin(time*18))*0.7;E.flL.rotation.z=-f;E.flR.rotation.z=f;}
    else if(m==='proud'&&dOpen){eb.rotation.x=-0.1;E.flL.rotation.set(0.6,0,-0.1);E.flR.rotation.set(0.6,0,0.1);}
    else if(m==='question'){eb.rotation.z=0.08;E.flL.rotation.set(0,0,-0.3);E.flR.rotation.set(-0.9,0,-0.5);}
    E.tear.visible=dOpen&&m==='sad';E.sweat.visible=dOpen&&m==='worried';
    E.jaw.rotation.x=elderTalk?Math.abs(Math.sin(time*16))*0.4:0;
    eBlink-=dt;if(eBlink<-0.14)eBlink=2.5+Math.random()*3;elderHappy-=dt;
    const eHap=elderHappy>0||(dOpen&&(m==='happy'||m==='laugh'));
    E.eyes.forEach(e=>{e.scale.y=eHap?0.22:eBlink<0?0.12:m==='proud'&&dOpen?0.12:1;e.scale.x=1;});
    E.browL.rotation.z=elderSad?0.45:m==='proud'?-0.3:-0.05;E.browR.rotation.z=elderSad?-0.45:m==='proud'?0.3:m==='question'?0.35:0.05;E.browL.position.y=elderSad?3.23:3.27;E.browR.position.y=m==='question'?3.4:elderSad?3.23:3.27;
    eMark.position.y=5.25+Math.sin(time*4)*0.1;elder.position.y=groundY(elder.position.x,elder.position.z);}
  // ----- named penguins -----
  for(const k in NPC){const o=NPC[k],b=Math.sin(time*2+k.length)*0.02;o.b.scale.set(1-b,1+b,1-b);
    const f=o.talk?0.6+Math.abs(Math.sin(time*16))*0.6:0.15+Math.sin(time*2.2)*0.05;o.flipL.rotation.z=-f;o.flipR.rotation.z=f;o.b.position.y=o.talk?Math.abs(Math.sin(time*12))*0.06:0;
    if(o.mark)o.mark.position.y=2.7+Math.sin(time*4)*0.1;}
  {const o=GUARDS;o.forEach((g,i)=>{g.b.rotation.y=Math.sin(time*0.4+i*2)*0.25;});}
  // ----- giant -----
  {const b=Math.sin(time*1.4)*0.012;gb.scale.set(1+b,1-b,1+b);gb.rotation.x+=(giantLean-gb.rotation.x)*Math.min(1,dt*2.5);GI.head.rotation.y+=(giantLook-GI.head.rotation.y)*Math.min(1,dt*3);GI.head.rotation.x=giantLook>0.3?0.25:0.12;
   if(giantTalk)GI.head.position.y=3.2+Math.abs(Math.sin(time*12))*0.05;GI.eyes.forEach(e=>e.scale.y=Math.sin(time*0.7)>0.985?0.15:1);}
  // ----- chicks -----
  nearCub=null;let best=2.8;
  for(const c of ALLCUBS){if(!c.g.visible)continue;
    const g=c.g.position;c.t+=dt;c.blink-=dt;if(c.blink<-0.12)c.blink=1.5+Math.random()*3;c.happy-=dt;
    c.sqv+=(-170*c.sq-8*c.sqv)*dt;c.sq+=c.sqv*dt;c.sq=Math.max(-0.45,Math.min(0.4,c.sq));
    let hopY=0,scared=false;const look=Math.atan2(p.x-g.x,p.z-g.z),dP=Math.hypot(g.x-p.x,g.z-p.z);
    const hopMove=(tx,tz,sp,fl)=>{const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<0.05)return d;const st=Math.min(d,sp*dt);g.x+=dx/d*st;g.z+=dz/d*st;c.g.rotation.y=lerpA(c.g.rotation.y,Math.atan2(dx,dz),dt*10);
      const ph=Math.sin(c.t*(sp>4?18:14));hopY=Math.abs(ph)*0.2;if(Math.sign(ph)!==Math.sign(c.prev))stamp(g.x,g.z,c.g.rotation.y,0.16,0.18);c.prev=ph;c.l.rotation.set(0,0,-fl);c.r.rotation.set(0,0,fl);return d;};
    if(c.seq){c.seqT+=dt;
      if(c.seq==='curious'){const lk=wakePhase==='pov'?Math.atan2(p.x-g.x,p.z-1.85-g.z):look;c.g.rotation.y=lerpA(c.g.rotation.y,lk,dt*6);c.b.rotation.x=wakePhase==='pov'?0.35:c.b.rotation.x*0.85;c.h.rotation.z+=(c.tiltDir*0.42-c.h.rotation.z)*Math.min(1,dt*4);c.l.rotation.set(0,0,-0.2);c.r.rotation.set(0,0,0.2);
        if(wakePhase!=='pov'&&wakeT>0.35){c.b.rotation.x=0;c.seq='jolt';c.seqT=0;swapMark(c,'!','#e4572e');c.sqv=-7;c.jx=-Math.sin(look)*0.8;c.jz=-Math.cos(look)*0.8;}}
      else if(c.seq==='jolt'){if(c.seqT<0.25){g.x+=c.jx*dt/0.25;g.z+=c.jz*dt/0.25;}hopY=Math.sin(Math.min(1,c.seqT/0.25)*Math.PI)*0.4;c.h.rotation.z*=0.7;c.l.rotation.set(-1.2,0,0.6);c.r.rotation.set(-1.2,0,-0.6);if(c.seqT>0.3){c.seq='chest';c.seqT=0;}}
      else if(c.seq==='chest'){c.l.rotation.set(-1.2,0,0.6);c.r.rotation.set(-1.2,0,-0.6);c.g.rotation.y=lerpA(c.g.rotation.y,look,dt*6);hopY=(c.seqT*20|0)%2?0.02:0;if(c.seqT>0.75){c.seq='up';c.seqT=0;c.sqv=-5;}}
      else if(c.seq==='up'){c.l.rotation.set(0,0,-2.6);c.r.rotation.set(0,0,2.6);hopY=Math.abs(Math.sin(c.seqT*12))*0.15;if(c.seqT>0.45){c.seq=null;c.panic=1.6;c.flee=true;c.wp=0;swapMark(c,null);}}}
    else if(c.runIn){const d=Math.hypot(c.runIn.x-g.x,c.runIn.z-g.z);if(d>0.15)hopMove(c.runIn.x,c.runIn.z,3.6,2.3);
      else if(c.runPath&&c.runPath.length)c.runIn=c.runPath.shift();
      else if(c.runOut){c.runIn=null;c.runOut=false;}
      else{c.arrived=true;c.g.rotation.y=lerpA(c.g.rotation.y,-Math.PI/2,dt*6);c.l.rotation.set(0,0,-0.3);c.r.rotation.set(0,0,0.3);}}
    else if(c.flee){c.panic=Math.max(0,c.panic-dt);const wi=Math.min(c.wp,FLEE.length-1),side=c.idx?1:-1,tx=FLEE[wi][0]+side*0.4,tz=FLEE[wi][1]+side*0.8,d=Math.hypot(tx-g.x,tz-g.z);
      if(d<0.6&&c.wp<FLEE.length-1)c.wp++;const atEnd=c.wp>=FLEE.length-1&&d<0.6;
      const sp=atEnd?0:(dP<9||c.panic>0)?(c.panic>0?6.6:6.1):dP<15?2.2:0;scared=true;
      if(sp>0)hopMove(tx,tz,sp,sp>4?2.4+Math.abs(Math.sin(c.t*24))*0.4:0.5);
      else{c.g.rotation.y=lerpA(c.g.rotation.y,look,dt*5);c.b.position.x=Math.sin(c.t*40)*0.02;c.l.rotation.set(-1.0,0,0.5);c.r.rotation.set(-1.0,0,-0.5);if(dP>15&&!c.mark&&!atEnd)swapMark(c,'!','#3a86ff');}
      if(dP<13&&c.mark)swapMark(c,null);}
    else if(c.slide){const q=trailPt(c.ss);g.x=q.x;g.z=q.z;c.g.rotation.y=lerpA(c.g.rotation.y,q.a,dt*10);c.b.rotation.x=c.flop;hopY=0.3*c.flop/1.3;c.l.rotation.set(0,0,-1.3);c.r.rotation.set(0,0,1.3);}
    else if(c.trail){const ahead=c.ts-playerS;let sp=chapter==='trail'?(ahead<9?4.4:ahead<20?2.6:0):0;if(sightOn)sp*=0.3;c.ts+=sp*dt;
      const q=trailPt(c.ts),side=c.idx?0.55:-0.55;if(sp>0)hopMove(q.x+Math.cos(q.a)*side,q.z-Math.sin(q.a)*side,sp*1.3,0.5);else{c.g.rotation.y=lerpA(c.g.rotation.y,look,dt*4);c.l.rotation.set(0,0,-0.2);c.r.rotation.set(0,0,0.2);}
      if(c.ts>TLEN-0.5){c.trail=false;c.lead=true;c.wp=0;}}
    else if(c.lead){const wi=Math.min(c.wp,LEADP.length-1),side=c.idx?1:-1,last2=wi===LEADP.length-1,tx=LEADP[wi][0]+(last2?0:side*0.5),tz=LEADP[wi][1]+side*(last2?1.6:0.8),d=Math.hypot(tx-g.x,tz-g.z);
      if(d<0.5&&c.wp<LEADP.length-1)c.wp++;const end=c.wp>=LEADP.length-1&&d<0.5,sp=end||chapter!=='valley'?0:dP<11?3.6:0;
      if(sp>0)hopMove(tx,tz,sp,0.6);else{c.g.rotation.y=lerpA(c.g.rotation.y,look,dt*5);c.l.rotation.set(0,0,-0.2);c.r.rotation.set(0,0,0.2);if(dP>11&&!c.mark&&!end&&chapter==='valley')swapMark(c,'!','#3a86ff');}
      if(dP<9&&c.mark&&!c.heartS)swapMark(c,null);}
    else if(c.settled||c.isPip){if(!c.spot)c.spot=g.clone();g.x+=(c.spot.x-g.x)*Math.min(1,dt*3);g.z+=(c.spot.z-g.z)*Math.min(1,dt*3);
      c.g.rotation.y=lerpA(c.g.rotation.y,dP<9?look:c.g.rotation.y,dt*3);
      c.h.rotation.z*=0.9;hopY=c.happy>0?Math.abs(Math.sin(c.t*10))*0.12:0;c.l.rotation.x=c.r.rotation.x=0;
      const fl=c.happy>0?Math.abs(Math.sin(c.t*18))*0.9:0.1;c.l.rotation.z=-0.2-fl;c.r.rotation.z=0.2+fl;
      if(c.heartS)c.heartS.position.y=2.0+Math.sin(c.t*4)*0.08;
      if(dP<best&&stage==='play'&&(chapter==='free'||c.isPip)){best=dP;nearCub=c;}}
    if(c.ownY){}else if(!c.runIn)g.y+=(groundY(g.x,g.z)-g.y)*Math.min(1,dt*12);else g.y=GY;
    if(c.dspin!=null){c.dspin+=dt;const k=Math.min(1,c.dspin/1.8);c.dang+=dt*(5+34*k*k);c.b.rotation.y=c.dang;hopY+=k*1.1;c.l.rotation.z=-1.5*k;c.r.rotation.z=1.5*k;if(c.dspin>1.8){c.dspin=null;c.b.rotation.y=0;puff(g.x,g.y+0.5,g.z,14,1.8);startDisco(c);}}
    else if(DISCO.k>0.4&&(c.settled||c.isPip)){const ph=time*Math.PI*2+(c.idx||0);hopY+=Math.abs(Math.sin(ph))*0.25;c.l.rotation.z=-0.4-Math.abs(Math.sin(ph))*1.2;c.r.rotation.z=0.4+Math.abs(Math.cos(ph))*1.2;c.b.rotation.y=Math.sin(time*Math.PI)*0.6;}
    else if(c.spin>0){c.spin-=dt*1.4;c.b.rotation.y=(1-Math.max(0,c.spin))*Math.PI*2;hopY+=Math.sin(Math.max(0,c.spin)*Math.PI)*0.6;}else c.b.rotation.y=0;
    if(!c.slide)c.b.rotation.x=0;c.b.position.y=hopY;if(!scared)c.b.position.x=0;
    c.b.scale.set(1-c.sq*0.7,1+c.sq,1-c.sq*0.7);
    const happy=c.happy>0;
    c.eyes.forEach(e=>{e.scale.y=happy?0.28:c.blink<0?0.12:(c.seq&&c.seq!=='curious')||c.panic>0||scared?1.3:1;e.position.y=happy?0.0:-0.03;});
    c.cheeks.forEach(k=>k.scale.set(happy?1.4:1,happy?1.5:1,1));}
  // ----- story triggers -----
  if(chapter==='flee'&&p.x<10.5&&Math.abs(p.z-AZ)<5.5)archCine();
  if(chapter==='trail'||chapter==='valley'){const tn=trailNear(p.x,p.z);if(tn.d<2.6)playerS=tn.s;}
  if(chapter==='trail'&&p.x<-41&&p.y<-29.3){chapter='valley';setObj('Follow the chicks across the valley');cubs.forEach(c=>{if(c.trail){c.trail=false;c.lead=true;c.wp=0;}});}
  // reaching the igloo is enough: the chicks will already be there (no more waiting on them)
  if(chapter==='valley'&&!cut&&Math.hypot(p.x-(IG.x+IGR+1.5),p.z-IG.z)<10)iglooCine();
  // ----- colony, physics, pickups -----
  updateColony(dt);updateBirds(dt);updateSeals(dt);
  if(stage==='play'){updatePhysics(dt,p,moving?pvx:0,moving?pvz:0);updatePicks(dt);tickFish(dt);}
  tickMini(dt);tickQuests(dt);rescueTick(dt);ecoTick(dt);lifeTick(dt);viewTick(dt);
  // ----- who can you talk to? -----
  nearTalk=null;
  if(stage==='play'&&chapter==='free'&&!inputLock&&!ownP&&!CL.on){let bd=3.4;   // nobody to talk to while you're climbing
    if(elder.visible){const d=Math.hypot(p.x-elder.position.x,p.z-elder.position.z);if(d<bd){bd=d;nearTalk='elder';}}
    for(const k in NPC){const o=NPC[k].g.position,d=Math.hypot(p.x-o.x,p.z-o.z);if(d<bd){bd=d;nearTalk=k;}}
    if(T('nora').state==='active'&&!invCount('fish')&&Math.hypot(p.x-FISHSTORE.x,p.z-FISHSTORE.z)<3.4)nearTalk='store';
    if(Math.hypot(p.x-TEFBOARD.x,p.z-TEFBOARD.z)<3.2)nearTalk='board';
    {const dq=Math.hypot(p.x-QK.x,p.z-QK.z);if(dq<2.9&&(nearTalk!=='board'||dq<Math.hypot(p.x-TEFBOARD.x,p.z-TEFBOARD.z)))nearTalk='quest';}
    if(EPI.k===1&&curRoom===REST.R&&REST.bed&&Math.hypot(p.x-REST.bed.x,p.z-REST.bed.z)<2.6)nearTalk='sleep';
    else if(!nearTalk&&bedTime()&&nearBed())nearTalk='bedsleep';   // any bed, at night (p74_life)
    if(questFixNear(p))nearTalk='qfix';
    if(!nearTalk&&invCount('rod')&&!FISH.o&&fishSpotNear(p))nearTalk='fishspot';
    if(!nearTalk&&chapter==='free'&&!curRoom&&marketNear(p))nearTalk='market';
    if(!nearTalk&&chestNear(p))nearTalk='chest';}
  // ----- pet hand -----
  if(!petHand)petHand=makePetHand();
  {const hc2=(stage==='play'&&!dOpen&&!inputLock)?(comboT>0&&handCub&&(handCub.settled||handCub.isPip)?handCub:nearCub):null;
   if(hc2){petHand.visible=true;patDip=Math.max(0,patDip-dt*4);const gp=hc2.g.position,act=comboT>0;
     petHand.position.set(gp.x+(act?Math.sin(time*16)*0.14:0),gp.y+(act?2.12-patDip*0.4+Math.abs(Math.sin(time*16))*0.05:2.95+Math.sin(time*3)*0.08),gp.z+0.35);
     petHand.material.rotation=act?-1.35+Math.sin(time*16)*0.18:-1.45;}else petHand.visible=false;}
  // ----- hud -----
  if(stage==='play'){const tb=$('talk');tb.style.display=nearTalk&&!dOpen&&!inputLock?'block':'none';tb.textContent=nearTalk==='store'?'Take fish':nearTalk==='board'?'Read':nearTalk==='quest'?'Quests':nearTalk==='sleep'||nearTalk==='bedsleep'?'Sleep':nearTalk==='qfix'?'Fix':nearTalk==='fishspot'?'Fish':nearTalk==='market'?'Trade':nearTalk==='chest'?'Open':'Talk';$('pet').style.display=nearCub&&!dOpen&&!inputLock?'block':'none';$('fish').style.display=nearFish&&!nearTalk&&!dOpen&&!inputLock&&!FISH.o?'block':'none';}
  comboT-=dt;if(comboT<0)$('combo').style.opacity=0;
  // ----- weather: the blizzard whitens the air; the valley is clear -----
  const atT=chapter==='dock'?storm:(chapter==='wake'||chapter==='flee')?0.2:chapter==='arch'&&cut&&cut.i<2?0.16:0.03;
  atm+=(atT-atm)*Math.min(1,dt*(chapter==='dock'?6:1.2));
  scene.fog.near=70-64*atm;scene.fog.far=520-470*atm;scene.fog.color.copy(FOGC).lerp(WHITEC,Math.min(1,atm*1.2));scene.background.copy(scene.fog.color);
  sky.material.uniforms.bot.value.copy(skyBot).lerp(WHITEC,atm);sun.intensity=0.78-0.42*atm;nightTick(dt);
  updateDisco(dt);
  // ----- effects -----
  for(const f of FP)if(f.life>0){f.life-=dt/11;f.m.material.opacity=Math.max(0,f.life)*0.65;f.m.visible=f.life>0;}
  for(const h of HP)if(h.life>0){h.life-=dt*1.1;h.s.position.y+=h.vy*dt;h.s.position.x+=h.vx*dt;h.s.material.opacity=Math.max(0,h.life);const z=h.size*(1+(1-h.life)*0.5);h.s.scale.set(z,z,1);if(h.life<=0)h.s.visible=false;}
  {const sa=sg.attributes.position.array,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,wind=atm*(chapter==='dock'?22:6);
   for(let i=0;i<SN;i++){const j=i*3;sa[j+1]-=sv[i]*dt*(1+atm*2.5);sa[j]+=Math.sin(time*0.8+i)*0.35*dt;sa[j+2]+=wind*dt;
     if(sa[j+1]<cy-10||Math.abs(sa[j]-cx)>32||Math.abs(sa[j+2]-cz)>32){sa[j]=cx+(rnd()-.5)*60;sa[j+1]=cy+4+rnd()*16;sa[j+2]=cz+(rnd()-.5)*60;}}
   sg.attributes.position.needsUpdate=true;snow.material.size=0.26+atm*0.3;}
  floes.forEach((f,i)=>{f.position.y=f.userData.y0+Math.sin(time*1.3+i)*0.06;f.rotation.y+=dt*0.03*(i%2?1:-1);});
  if(chapter==='arch'||flashB>0)$('c').style.filter=BASEF+(flashB>0.02?` brightness(${(1+flashB*1.4).toFixed(2)})`:'');
  // ----- camera -----
  const pov=stage==='play'&&wakePhase==='pov';document.body.classList.toggle('pov',pov||inputLock);P.head.visible=!pov&&!hideSelf;pb.visible=!pov&&!hideSelf;
  let fov=34;camera.up.set(0,1,0);
  if(stage==='intro')tickIntro(dt);
  if(pov){camera.position.set(p.x,p.y+0.6,p.z-1.85);povFill.position.set(p.x,p.y+1.0,p.z-2.2);camera.lookAt(p.x+Math.sin(time*0.7)*0.12,p.y+1.95,p.z-3.35);fov=78;}
  else if(stage==='creator'&&returnToPlay){const wide=innerWidth>760;
    // wardrobe in the middle of the game: look at the player from in front, on whichever side has open ground
    if(!wardCam){for(let k=0;k<8;k++){const a=wardYaw+k*Math.PI/4,f=fwdOf(a),ok=[0.35,0.7,1].every(u=>groundY(p.x+f.x*8.2*u,p.z+f.z*8.2*u)<p.y+2.2);if(ok||k===7){wardCam=a;break;}}}
    const f=fwdOf(wardCam),rx=f.z,rz=-f.x,sx=wide?1.6:0,cx=p.x+f.x*(wide?8.2:10)+rx*sx,cz=p.z+f.z*(wide?8.2:10)+rz*sx;
    camera.position.set(cx,Math.max(p.y+(wide?3.2:4.2),groundY(cx,cz)+1.5),cz);camera.lookAt(p.x+rx*sx,p.y+(wide?1.1:-0.6),p.z+rz*sx);camPos.copy(camera.position);}
  else if(stage==='creator'){wardCam=null;const wide=innerWidth>760;camera.position.set(p.x+(wide?1.6:0),p.y+(wide?3.2:4.2),p.z+(wide?8.2:10));camera.lookAt(p.x+(wide?1.6:0),p.y+(wide?1.1:-0.6),p.z);camPos.copy(camera.position);}
  else if(stage==='intro'){if(INT.ph!=='in'){camera.position.copy(camCut.pos);camera.lookAt(camCut.look);fov=camCut.fov;}
    else{const k=Math.min(1,dt*2.2);cabCam.p.lerp(cabCam.tp,k);cabCam.l.lerp(cabCam.tl,k);CABIN.updateMatrixWorld(true);camera.position.copy(CABIN.localToWorld(cabCam.p.clone()));
      camera.up.set(0,1,0).applyQuaternion(qUp.identity().slerp(CABIN.quaternion,0.75));camera.lookAt(CABIN.localToWorld(cabCam.l.clone()));fov=innerWidth<innerHeight?62:46;}}
  else if(camMode==='cut'){camera.position.copy(camCut.pos);camera.lookAt(camCut.look);fov=camCut.fov;}
  else if(FISH.o){// reeling in: a side-on view of the player, the rod and the catch
    const it=FISH.o.g.position,mx=(p.x+it.x)/2,mz=(p.z+it.z)/2,dx=it.x-p.x,dz=it.z-p.z,dl=Math.hypot(dx,dz)||1,wp=new THREE.Vector3(mx-dz/dl*7.5-dx/dl*1.5,p.y+3.6,mz+dx/dl*7.5-dz/dl*1.5);
    camPos.lerp(wp,Math.min(1,dt*3));camera.position.copy(camPos);camera.lookAt(mx,p.y+1.0,mz);fov=50;}
  else if(VIEW.mode==='free'&&stage==='play'){freeCam(dt);fov=62;camPos.copy(camera.position);}   // the free camera (p75_camera)
  else if(curRoom&&stage==='play'){// indoors: the camera stays inside the room, high up on the far side from you, looking at you
    const R=curRoom,[plx,plz]=toLocal(R,p.x,p.z),pd=Math.hypot(plx,plz);
    // the camera swings round the room at a steady pace (never through the middle)
    if(pd>0.9||roomSnap){let ta=Math.atan2(-plx,-plz);if(roomSnap)roomAng=ta;else{let d=ta-roomAng;d=Math.atan2(Math.sin(d),Math.cos(d));roomAng+=Math.sign(d)*Math.min(Math.abs(d),dt*(0.4+Math.abs(d)*1.6));}}
    roomDir.set(Math.sin(roomAng),Math.cos(roomAng));let lx,lz;
    if(R.kind==='big'){lx=Math.max(-2.6,Math.min(2.6,plx*0.5));lz=Math.sqrt(4.4*4.4-lx*lx);}   // the Great Emperor fills the middle: watch from high up by the door
    else if(R.shape==='circle'){lx=roomDir.x*R.camR;lz=roomDir.y*R.camR;}
    else{const t=Math.min((R.hw-0.5)/Math.max(1e-3,Math.abs(roomDir.x)),(R.hd-0.5)/Math.max(1e-3,Math.abs(roomDir.y)));lx=roomDir.x*t;lz=roomDir.y*t;}
    const [wx,wz]=toWorld(R,lx,lz),wp=new THREE.Vector3(wx,R.y+R.camY,wz);
    if(roomSnap){camPos.copy(wp);roomSnap=false;}else camPos.lerp(wp,Math.min(1,dt*4));camera.position.copy(camPos);camera.lookAt(p.x,p.y+1.2,p.z);fov=64;
    // controls follow the camera, but only once you let go (so walking in a straight line never flips round)
    if(!moving&&R.kind!=='big')camYaw=Math.atan2(p.x-camPos.x,p.z-camPos.z);}
  else if(VIEW.mode==='first'){fpCam();fov=70;camPos.copy(camera.position);if(BINO.on){binoCam();fov=BINO.fov;}}
  else{const f=fwdOf(camYaw),wp=backCamPos(p,f,VIEW.pitch),lk=backLook(p,f,VIEW.pitch);
    // keep the camera out of cliffs and mountains: walk back along the line and stop before solid ground
    for(let k=1;k<=10;k++){const u=k/10,x=p.x+(wp.x-p.x)*u,z=p.z+(wp.z-p.z)*u,y=p.y+1.4+(wp.y-p.y-1.4)*u;if(groundY(x,z)+0.9>y||(!curRoom&&inShell(x,z,y))){if(k<7&&!lookedLately())camYaw=lerpA(camYaw,player.rotation.y,Math.min(1,dt*2.5));const v=Math.max(0.25,(k-1)/10);wp.set(p.x+(wp.x-p.x)*v,p.y+1.4+(wp.y-p.y-1.4)*v+0.6,p.z+(wp.z-p.z)*v);break;}}
    if(camPos.distanceTo(wp)>9||roomSnap){camPos.copy(wp);roomSnap=false;}
    camPos.lerp(wp,Math.min(1,dt*6));camera.position.copy(camPos);camera.lookAt(lk);fov=54;if(BINO.on){binoCam();fov=BINO.fov;}}
  if(shake>0){shake=Math.max(0,shake-dt*0.12);camera.position.x+=(rnd()-.5)*shake;camera.position.y+=(rnd()-.5)*shake;}
  if(Math.abs(camera.fov-fov)>0.01){camera.fov=fov;camera.updateProjectionMatrix();}
  const focus=stage==='intro'?(INT.ph==='in'?CABIN.position:ship.position):camMode==='cut'?camCut.look:p;snow.visible=!(stage==='intro'&&INT.ph==='in')&&!curRoom;
  if(pov){roomLight.intensity=1.3;roomLight.color.setHex(0xffffff);roomLight.distance=8;}
  else{const cave=curRoom&&curRoom.kind==='cave',tgt=curRoom?({igloo:0.75,big:1.9,cave:1.8}[curRoom.kind]||1.35)*(cave?1:0.9+0.1*Math.sin(time*13)*Math.sin(time*7.3)):0;roomLight.color.setHex(cave?0x8fd0ff:0xffb46a);roomLight.distance=16;roomLight.intensity+=(tgt-roomLight.intensity)*Math.min(1,dt*5);if(curRoom){const [lx,ly,lz]=curRoom.light,[wx,wz]=toWorld(curRoom,lx,lz);roomLight.position.set(wx,curRoom.y+ly,wz);}}
  for(const f of FLAMES){if(Math.abs(f.m.position.x-p.x)>30||Math.abs(f.m.position.z-p.z)>30)continue;const k=0.8+0.35*Math.abs(Math.sin(time*9+f.ph))*(0.7+0.3*Math.sin(time*23+f.ph*2));f.m.scale.y=f.h*k;f.m.position.y=f.y+f.h*(k-1)/2;}
  snow.position.set(0,0,0);sky.position.copy(camera.position);
  sun.position.set(focus.x-6,focus.y+16,focus.z+9);sun.target.position.set(focus.x,focus.y,focus.z);
  renderer.render(scene,camera);requestAnimationFrame(frame);
}
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
window.claude?.hot?.snapshot?.(()=>({cfg:CFG}));
const boot=d=>{$('loading').style.display='none';$('c').style.filter=BASEF;if(d&&d.cfg){Object.assign(CFG,d.cfg);buildPlayer();drawOpts();}drawHotbar();
  // dev tools can open the game straight at a chapter (?start=slide), everyone else gets the main menu
  // dev tools can open the game at a chapter; "Start again" opens the intro; a reload carries on from the save; otherwise the main menu
  const sq=DEVQ.get('start'),sv=loadSave();
  if(DEV.on&&(['start','slide','igloo','free'].includes(sq)||CH2[sq])){if(sq==='start')startIntro();else jumpTo(sq);}
  else if(ss.get('ev_new')){ss.del('ev_new');startGame();}
  else if(ss.get('ev_live')==='1'&&sv)resumeSave(sv);
  else openMenu();
  requestAnimationFrame(t=>{last=t;frame(t);});};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
})().catch(e=>showErr(e&&e.message||e));
