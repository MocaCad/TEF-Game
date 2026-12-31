// Earth Voyagers: Antarctic chapter. World blocks and props: KayKit (Kay Lousberg) and Quaternius, CC0.
(async function(){
const $=id=>document.getElementById(id);
const devCalm=matchMedia('(prefers-reduced-motion: reduce)').matches,animSet=(()=>{try{return localStorage.getItem('ev_anim');}catch(e){return null;}})();
const reduce=animSet==='on'?false:animSet==='off'?true:devCalm;   // the device's own "remove animations" setting counts, unless Options > Animations says otherwise
document.documentElement.classList.toggle('noanim',reduce);
// uiAnim(element, frames, ms, easing, done): menu moves that you can always see. A panel can take a while to fill in on a slow device, and an
// animation that is already running by then is half over before the first picture. So: hold the first frame, wait until it has been
// drawn, and only then let it play. The 3D picture behind stands still meanwhile (UI.hold), so all the power goes to the move.
const UI={hold:0};
function uiAnim(el,frames,ms,ease,done){if(reduce||!el||!el.animate){if(done)done();return null;}if(el._uia){try{el._uia.cancel();}catch(e){}}
  const a=el._uia=el.animate(frames,{duration:ms,easing:ease||'ease',fill:'both'});a.pause();a.currentTime=0;UI.hold=performance.now()+ms+600;let over=false;
  const end=()=>{if(over)return;over=true;if(el._uia===a){el._uia=null;UI.hold=0;}try{a.cancel();}catch(e){}if(done)done();};
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(over)return;UI.hold=performance.now()+ms;a.play();}));a.onfinish=end;a.oncancel=()=>{if(!over){over=true;if(done)done();}};setTimeout(end,ms+2500);return a;}
if(!window.THREE)throw new Error('The 3D engine did not load. Check your internet connection and reload.');
// graphics level: ?gfx=low|high in the address, a saved choice, or automatic (tablets and phones get "low")
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const GFXQ=(new URLSearchParams(location.search).get('gfx')||'').toLowerCase(),GFXS=store.get('ev_gfx');
const AUTOLOW=matchMedia('(pointer:coarse)').matches||/Android|Mobi|iPad|HarmonyOS|HUAWEI/i.test(navigator.userAgent)||(navigator.deviceMemory||8)<=4;
const LITE=GFXQ?GFXQ==='low':GFXS?GFXS==='low':AUTOLOW;
window.__gfx={lite:LITE,mode:GFXQ||GFXS||'auto',set(m){store.set('ev_gfx',m);}};
// player settings from the Options menu (sound, music, voices, film look), kept on this device
const MUSIC0=0.39;   // how loud the music is until somebody moves the slider
const SET=Object.assign({sfx:1,music:MUSIC0,voice:1,film:true},(()=>{try{return JSON.parse(store.get('ev_set')||'{}');}catch(e){return {};}})());SET.film=!!SET.film;   // (versions 43 to 45 saved a number here)
// settings saved before the slider hold the old start value, 1. That goes to the new one; Off and Low were chosen, so they stay
if(!SET.mv){if(SET.music===1)SET.music=MUSIC0;SET.mv=1;}
if(!(SET.music>=0&&SET.music<=1))SET.music=MUSIC0;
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
  fragmentShader:'uniform vec3 top,bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(0.,.55,h)),1.);}'}));sky.renderOrder=9;scene.add(sky);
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
const mix1=(a,b,k)=>a+(b-a)*k;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const GLYPHS={};function glyph(ch,col,bubble){const gk=ch+col+(bubble?1:0);if(GLYPHS[gk])return GLYPHS[gk];const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');
  if(DOOD[ch]){const red=col==='#e4572e';doodle(x,ch,red?'#ff6a3d':'#f7ff1c',red?'#8f1f0c':'#a0a300');return GLYPHS[gk]=new THREE.CanvasTexture(cv);}
  if(bubble){x.fillStyle='#fff';x.strokeStyle='#26324d';x.lineWidth=9;x.beginPath();x.arc(64,64,52,0,7);x.fill();x.stroke();}
  else{x.strokeStyle='#fff';x.lineWidth=10;x.font='900 96px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.strokeText(ch,64,70);}
  x.fillStyle=col;x.font=(bubble?'900 72px':'900 96px')+' system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,64,bubble?68:70);
  return GLYPHS[gk]=new THREE.CanvasTexture(cv);}
const EMATS={};function emote(ch,col,through){if(DOOD[ch]&&QUESTY.has(col))return qmark3(ch);const k=ch+col+(through?'T':'');const s=new THREE.Sprite(EMATS[k]||(EMATS[k]=new THREE.SpriteMaterial({map:glyph(ch,col,true),depthTest:!through,depthWrite:false,transparent:true})));s.scale.set(0.95,0.95,1);s.renderOrder=9;return s;}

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
// Everything is drawn in map squares (CHUNK blocks wide), so squares behind you, too far off or hidden by a hill can be skipped.
// Far squares use plain cubes and drop the ink outline. CULLS lists every square for the culling pass (p78_perf).
const CHUNK=40,CULLS=[];
function chunkGeo(g,c,r){const o=new THREE.BufferGeometry();o.index=g.index;o.attributes=g.attributes;o.groups=g.groups;o.boundingSphere=new THREE.Sphere(c,r);return o;}
function bakeBlocks(){const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),cc=new THREE.Color();
  for(const k in BK){const K=BK[k],sq=new Map();
    for(const b of K.list){const key=Math.floor(b[0]/CHUNK)+'|'+Math.floor(b[2]/CHUNK);let l=sq.get(key);if(!l)sq.set(key,l=[]);l.push(b);}
    const olM=new THREE.MeshBasicMaterial({color:k==='ice'?0x1c3f66:k==='iceD'?0x0a1526:0x2a3650,side:THREE.BackSide});
    for(const L of sq.values()){const bx=new THREE.Box3();for(const [x,y,z,s] of L){bx.expandByPoint(v3.set(x-s*0.75,y-s*0.6,z-s*0.75));bx.expandByPoint(v3.set(x+s*0.75,y+s*0.6,z+s*0.75));}
      const c=bx.getCenter(new THREE.Vector3()),r=bx.getSize(v3).length()/2,im=new THREE.InstancedMesh(chunkGeo(K.geo,c,r),K.mat,L.length),ol=new THREE.InstancedMesh(chunkGeo(K.geo,c,r),olM,L.length);
      L.forEach(([x,y,z,s,ry,sh],i)=>{q.setFromEuler(e.set(0,ry,0));m4.compose(v3.set(x,y,z),q,s3.set(s,s,s));im.setMatrixAt(i,m4);const o=s+0.07;m4.compose(v3,q,s3.set(o,o,o));ol.setMatrixAt(i,m4);
        if(K.tint||sh!=null){const v=(sh!=null?sh:1)*(1-(K.tint||0)+Math.random()*(K.tint||0)*1.4);im.setColorAt(i,cc.setRGB(v,v,v*1.04));}});
      im.castShadow=!LITE;im.receiveShadow=true;im.frustumCulled=ol.frustumCulled=true;scene.add(im,ol);   // (this version of three.js never culls instanced meshes unless you ask)
      const E={box:bx,m:im,ol,far:null,c,r};
      if(K.geo!==UBOX&&K.geo.attributes.position.count>40){const f=new THREE.InstancedMesh(chunkGeo(UBOX,c,r),K.farMat||(K.farMat=new THREE.MeshLambertMaterial({color:0x9aa6b8})),L.length);f.instanceMatrix=im.instanceMatrix;f.castShadow=im.castShadow;f.receiveShadow=true;f.visible=false;f.frustumCulled=true;scene.add(f);E.far=f;}
      CULLS.push(E);}}}

// ---------- many coloured boxes merged into one mesh (for moving things like the ship) ----------
function mergeBoxes(list){const base=new THREE.BoxGeometry(1,1,1).toNonIndexed(),bp=base.attributes.position.array,bn=base.attributes.normal.array,n=bp.length/3;
  const pos=new Float32Array(list.length*bp.length),nor=new Float32Array(pos.length),col=new Float32Array(pos.length);
  const m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),t=new THREE.Vector3(),q=new THREE.Quaternion(),eu=new THREE.Euler(),sc=new THREE.Vector3();
  list.forEach(([w,h,d,c,x,y,z,ry=0,rz=0],i)=>{q.setFromEuler(eu.set(0,ry,rz));m.compose(t.set(x,y,z),q,sc.set(w,h,d));nm.getNormalMatrix(m);const cc=new THREE.Color(c);
    for(let j=0;j<n;j++){const o=(i*n+j)*3;v.fromArray(bp,j*3).applyMatrix4(m);pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;v.fromArray(bn,j*3).applyMatrix3(nm).normalize();nor[o]=v.x;nor[o+1]=v.y;nor[o+2]=v.z;col[o]=cc.r;col[o+1]=cc.g;col[o+2]=cc.b;}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));mesh.castShadow=true;mesh.receiveShadow=true;return mesh;}
// ---------- static scenery merged ----------
// packed geometry: normals and colours fit in single bytes, which nearly halves the memory of big merged meshes
function packGeo(g){const n=g.attributes.normal,c=g.attributes.color,N=g.attributes.position.count;
  if(n&&!(n.array instanceof Int8Array)){const a=new Int8Array(N*4);for(let i=0;i<N;i++){a[i*4]=Math.round(n.getX(i)*127);a[i*4+1]=Math.round(n.getY(i)*127);a[i*4+2]=Math.round(n.getZ(i)*127);}g.setAttribute('normal',new THREE.BufferAttribute(a,4,true));}
  if(c&&!(c.array instanceof Uint8Array)){const a=new Uint8Array(N*4),b=v=>Math.max(0,Math.min(255,Math.round(v*255)));for(let i=0;i<N;i++){a[i*4]=b(c.getX(i));a[i*4+1]=b(c.getY(i));a[i*4+2]=b(c.getZ(i));a[i*4+3]=255;}g.setAttribute('color',new THREE.BufferAttribute(a,4,true));}
  if(g.index&&N<65536&&!(g.index.array instanceof Uint16Array))g.setIndex(new THREE.BufferAttribute(new Uint16Array(g.index.array),1));return g;}
const STATICM=new THREE.MeshLambertMaterial({vertexColors:true});
const STATIC=[];
function sb(w,h,d,c,x,y,z,cast=true){const e={w,h,d,c,x,y,z,cast,rotation:{x:0,y:0,z:0}};STATIC.push(e);return e;}
function bake(){
  for(const cast of[true,false]){const sq=new Map();for(const e of STATIC){if(e.cast!==cast)continue;const key=Math.floor(e.x/CHUNK)+'|'+Math.floor(e.z/CHUNK);let l=sq.get(key);if(!l)sq.set(key,l=[]);l.push(e);}
   for(const list of sq.values()){
    const base=new THREE.BoxGeometry(1,1,1).toNonIndexed(),bp=base.attributes.position.array,bn=base.attributes.normal.array,n=bp.length/3;
    const pos=new Float32Array(list.length*bp.length),nor=new Float32Array(pos.length),col=new Float32Array(pos.length);
    const m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),t=new THREE.Vector3(),q=new THREE.Quaternion(),eu=new THREE.Euler(),sc=new THREE.Vector3();
    list.forEach((e,i)=>{eu.set(e.rotation.x,e.rotation.y,e.rotation.z);q.setFromEuler(eu);m.compose(t.set(e.x,e.y,e.z),q,sc.set(e.w,e.h,e.d));nm.getNormalMatrix(m);const cc=C(e.c);
      for(let j=0;j<n;j++){const o=(i*n+j)*3;v.fromArray(bp,j*3).applyMatrix4(m);pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;v.fromArray(bn,j*3).applyMatrix3(nm).normalize();nor[o]=v.x;nor[o+1]=v.y;nor[o+2]=v.z;col[o]=cc.r;col[o+1]=cc.g;col[o+2]=cc.b;}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const mesh=new THREE.Mesh(packGeo(g),STATICM);mesh.castShadow=cast;mesh.receiveShadow=true;mesh.userData.noDev=true;scene.add(mesh);g.computeBoundingBox();CULLS.push({box:g.boundingBox.clone(),m:mesh});}}
}

function snowTex(){const S=512,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');
  x.fillStyle='#e9f1f8';x.fillRect(0,0,S,S);
  for(let i=0;i<70;i++){const gx=rnd()*S,gy=rnd()*S,r=24+rnd()*80,c=rnd()<.5?'rgba(184,207,230,.7)':'rgba(255,255,255,.75)';
    for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const g=x.createRadialGradient(gx+ox,gy+oy,0,gx+ox,gy+oy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(gx+ox-r,gy+oy-r,r*2,r*2);}}
  for(let i=0;i<6000;i++){x.fillStyle=rnd()<.55?'rgba(176,202,226,.5)':'rgba(255,255,255,.95)';x.fillRect(rnd()*S,rnd()*S,1+rnd()*1.6,1+rnd()*1.6);}
  for(let i=0;i<160;i++){const sx=rnd()*S,sy=rnd()*S;x.fillStyle='#fff';x.fillRect(sx-1,sy,3,1);x.fillRect(sx,sy-1,1,3);}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,9);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;}
// ======================================================================
// MARKS AND ICONS (all drawn here in code)
//   qmark3: the gold 3D ! and ? that hang over quest givers        doodle: the hand-drawn ! and ? that pop up over surprised characters
//   burst:  the yellow badge for "this is your goal"               placeIcon / uiIcon: little pictures for the map and the menus
// ======================================================================
const MARKG={};
function markGeo(ch){if(MARKG[ch])return MARKG[ch];const V=(x,y)=>new THREE.Vector2(x,y);
  // a thick line along some points, turned into an outline
  const ribbon=(P,w,cut)=>{P=P.map(p=>p.slice());const pull=(a,b,d)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);a[0]+=(b[0]-a[0])/L*d;a[1]+=(b[1]-a[1])/L*d;};pull(P[0],P[1],cut);pull(P[P.length-1],P[P.length-2],cut);const A=[],B=[];
    P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;let k=w;if(i>0&&i<P.length-1){const u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],c=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v));k=w/Math.max(0.75,Math.sqrt((1+c)/2));}A.push(V(p[0]+nx*k,p[1]+ny*k));B.unshift(V(p[0]-nx*k,p[1]-ny*k));});return A.concat(B);};
  const hex=(y,r)=>[0,1,2,3,4,5].map(i=>V(Math.sin(i*Math.PI/3)*r*0.92,y+Math.cos(i*Math.PI/3)*r)),Q=[[-0.44,0.92],[-0.30,1.14],[-0.02,1.26],[0.26,1.18],[0.40,0.94],[0.32,0.66],[0.08,0.42],[0.0,0.20],[0.0,-0.04]];
  const rim=ch==='?'?ribbon(Q,0.215,0):[[-0.23,1.40],[0.23,1.40],[0.39,1.12],[0.215,-0.08],[-0.215,-0.08],[-0.39,1.12]].map(p=>V(...p)),face=ch==='?'?ribbon(Q,0.125,0.09):[[-0.17,1.31],[0.17,1.31],[0.285,1.09],[0.145,0.01],[-0.145,0.01],[-0.285,1.09]].map(p=>V(...p));
  const pos=[],nor=[],col=[],add=(pts,d,bev,c)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:0,bevelOffset:0,bevelSegments:1,steps:1,curveSegments:1}),p=g.attributes.position,n=g.attributes.normal,C=new THREE.Color(c);for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i)-d/2);nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(C.r,C.g,C.b);}};
  add(rim,0.30,0,0xa9782c);add(hex(-0.42,0.27),0.30,0,0xa9782c);add(face,0.40,0,0xffe51f);add(hex(-0.42,0.18),0.40,0,0xffe51f);
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.computeBoundingSphere();return MARKG[ch]=G;}
const MARKM=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x6a5200});
function qmark3(ch){const g=new THREE.Group(),m=new THREE.Mesh(markGeo(ch),MARKM);g.isMark=true;g.userData.noDev=m.userData.noDev=true;m.scale.setScalar(0.62);m.position.y=-0.25;const ph=Math.random()*6;
  // it turns slowly by itself, wherever it hangs
  m.onBeforeRender=function(){this.rotation.y=Math.sin(time*1.5+ph)*1.05;this.updateMatrix();this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);};g.add(m);return g;}
const DOOD={'!':[[[36,18],[86,10],[80,78],[57,82]],[[54,93],[78,90],[81,112],[57,115]]],'?':[[[24,26],[94,13],[101,64],[74,75],[72,87],[48,88],[46,60],[73,50],[71,39],[29,48]],[[49,97],[71,95],[73,113],[51,116]]]};
function doodle(x,ch,fill,line){x.lineJoin=x.lineCap='round';for(const [w,c] of[[25,'rgba(255,255,255,.92)'],[14,line]])for(const P of DOOD[ch]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();P.forEach(([a,b],i)=>{const q=P[(i+1)%P.length];if(!i)x.moveTo(a,b);x.quadraticCurveTo((a+q[0])/2+((i*7)%5-2)*0.9,(b+q[1])/2+((i*5)%5-2)*0.9,q[0],q[1]);});x.closePath();x.stroke();}
  x.fillStyle=fill;for(const P of DOOD[ch]){x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();}}
const QUESTY=new Set(['#ffcf3a','#f2c14e','#15b3b5']);   // these colours mean "quest": they get the gold 3D mark
function burst(x,u,v,r,rot){x.save();x.translate(u,v);x.rotate(rot||0);x.fillStyle='#ffe000';x.strokeStyle='#7a5c00';x.lineWidth=r*0.10;x.lineJoin='round';x.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,k=i%2?r*0.84:r;x.lineTo(Math.sin(a)*k,-Math.cos(a)*k);}x.closePath();x.fill();x.stroke();x.rotate(-(rot||0));
  x.fillStyle='#ff9a00';x.beginPath();x.moveTo(-r*0.17,-r*0.62);x.lineTo(r*0.17,-r*0.62);x.lineTo(r*0.11,r*0.20);x.lineTo(-r*0.11,r*0.20);x.fill();x.beginPath();x.arc(0,r*0.46,r*0.17,0,7);x.fill();x.restore();}
// ---------- pictures for places: drawn in white inside a box from -8 to 8 ----------
const PICT={
  crown:x=>{x.beginPath();x.moveTo(-7,5);x.lineTo(-7,-4);x.lineTo(-3.4,0);x.lineTo(0,-6);x.lineTo(3.4,0);x.lineTo(7,-4);x.lineTo(7,5);x.fill();},
  staff:x=>{x.fillRect(3.6,-7,1.8,14);x.beginPath();x.arc(4.5,-6,2.2,0,7);x.fill();x.beginPath();x.arc(-2,-2.6,3.1,0,7);x.fill();x.beginPath();x.moveTo(-6,7);x.lineTo(-5,1);x.lineTo(1,1);x.lineTo(2,7);x.fill();},
  stall:x=>{x.fillRect(-7,-6,14,2);for(let i=0;i<4;i++){x.beginPath();x.arc(-5.25+i*3.5,-4,1.75,0,Math.PI);x.fill();}x.fillRect(-6,-1,1.5,8);x.fillRect(4.5,-1,1.5,8);x.fillRect(-6,1.6,12,2.4);},
  note:x=>{x.fillRect(-2.6,-6.5,1.6,10.5);x.fillRect(5,-7.5,1.6,10);x.beginPath();x.moveTo(-2.6,-6.5);x.lineTo(6.6,-8);x.lineTo(6.6,-5);x.lineTo(-2.6,-3.5);x.fill();x.beginPath();x.ellipse(-3.6,4.6,2.7,2.1,-.3,0,7);x.ellipse(4,3,2.7,2.1,-.3,0,7);x.fill();},
  pond:x=>{x.lineWidth=1.8;x.beginPath();x.ellipse(0,1,7,4.2,0,0,7);x.stroke();x.beginPath();x.ellipse(0,1,3,1.7,0,0,7);x.fill();},
  wave:x=>{x.lineWidth=2;for(const y of[-4,0.4,4.8]){x.beginPath();x.moveTo(-7,y);x.quadraticCurveTo(-4.6,y-3.4,-2.3,y);x.quadraticCurveTo(0,y+3.4,2.3,y);x.quadraticCurveTo(4.6,y-3.4,7,y);x.stroke();}},
  recycle:x=>{x.lineWidth=2.2;for(let i=0;i<3;i++){x.save();x.rotate(i*Math.PI*2/3);x.beginPath();x.moveTo(-3.8,-4.2);x.lineTo(1.8,-4.2);x.stroke();x.beginPath();x.moveTo(1.2,-7.4);x.lineTo(6.2,-4.2);x.lineTo(1.2,-1);x.fill();x.restore();}},
  fish:x=>{x.beginPath();x.ellipse(-1.2,0,5.4,3.3,0,0,7);x.fill();x.beginPath();x.moveTo(3,0);x.lineTo(7.4,-3.6);x.lineTo(7.4,3.6);x.fill();x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(-3.8,-0.8,0.9,0,7);x.fill();x.restore();},
  penguin:x=>{x.beginPath();x.ellipse(0,1.4,4.2,6,0,0,7);x.fill();x.beginPath();x.arc(0,-4,2.9,0,7);x.fill();x.beginPath();x.moveTo(2,-4.6);x.lineTo(6,-3.6);x.lineTo(2,-2.8);x.fill();x.fillRect(-6,-1,2,5);x.fillRect(4,-1,2,5);x.fillRect(-3.4,6.4,2.8,1.4);x.fillRect(0.6,6.4,2.8,1.4);},
  egg:x=>{x.beginPath();x.moveTo(0,-7);x.bezierCurveTo(4.4,-6.4,5.8,0.4,5.4,2.6);x.bezierCurveTo(4.8,8,-4.8,8,-5.4,2.6);x.bezierCurveTo(-5.8,0.4,-4.4,-6.4,0,-7);x.fill();},
  slide:x=>{x.beginPath();x.moveTo(-7,-6);x.lineTo(-3,-6);x.quadraticCurveTo(-2.4,2.4,7,3);x.lineTo(7,6.4);x.lineTo(-7,6.4);x.fill();x.beginPath();x.arc(3.4,-1.6,2,0,7);x.fill();},
  ball:x=>{x.beginPath();x.arc(2.4,-1.4,4.4,0,7);x.fill();x.lineWidth=1.7;x.beginPath();x.moveTo(-7,1.2);x.lineTo(-3.6,0);x.moveTo(-6.4,4.6);x.lineTo(-2,2.8);x.moveTo(-3,7);x.lineTo(0.4,4.6);x.stroke();},
  tef:x=>{const im=logoImg('img/globe-white.png');if(im.naturalWidth)x.drawImage(im,-8,-8,16,16);else x.fillRect(-5,-5,10,10);},
  cave:x=>{x.beginPath();x.moveTo(-8,6.6);x.lineTo(-3.4,-5);x.lineTo(0,-2.4);x.lineTo(3,-6.4);x.lineTo(8,6.6);x.lineTo(3.4,6.6);x.quadraticCurveTo(3,0,0,0);x.quadraticCurveTo(-3,0,-3.4,6.6);x.fill();},
  hook:x=>{x.lineWidth=2;x.beginPath();x.moveTo(1.6,-7);x.lineTo(1.6,2);x.arc(-1.6,2,3.2,0,Math.PI);x.stroke();x.beginPath();x.moveTo(-6.6,2.6);x.lineTo(-4.8,-1.6);x.lineTo(-2.6,2.2);x.fill();x.beginPath();x.arc(1.6,-6.8,1.7,0,7);x.fill();},
  plank:x=>{x.save();x.rotate(-0.3);x.fillRect(-7,-5,14,3);x.fillRect(-7,-0.8,14,3);x.fillRect(-7,3.4,14,3);x.restore();},
  ship:x=>{x.beginPath();x.moveTo(-8,2);x.lineTo(8,2);x.lineTo(5,6.6);x.lineTo(-5.4,6.6);x.fill();x.fillRect(-4,-2,8,3);x.fillRect(-1.6,-6.6,3,4);},
  hut:x=>{x.beginPath();x.moveTo(-8,0);x.lineTo(0,-6.6);x.lineTo(8,0);x.lineTo(5.6,0);x.lineTo(5.6,6.4);x.lineTo(1.6,6.4);x.lineTo(1.6,2);x.lineTo(-1.6,2);x.lineTo(-1.6,6.4);x.lineTo(-5.6,6.4);x.lineTo(-5.6,0);x.fill();},
  arch:x=>{x.beginPath();x.moveTo(-8,6.6);x.lineTo(-8,-1);x.quadraticCurveTo(-6,-7,0,-7);x.quadraticCurveTo(6,-7,8,-1);x.lineTo(8,6.6);x.lineTo(4,6.6);x.lineTo(4,1);x.quadraticCurveTo(0,-4,-4,1);x.lineTo(-4,6.6);x.fill();}};
const PLACEI={"Great Emperor's igloo":'crown','Elder':'staff','Market':'stall','Penguin choir':'note','Frozen pond':'pond','Ice edge (bay)':'wave','Recycling bins':'recycle','Fish store':'fish',"Fathers' huddle":'penguin','Crèche':'egg','Chick slide':'slide','Snowball game':'ball','TEF Station':'tef','Ice cave':'cave','Fishing spot':'hook','Ice slide from the cliff':'slide','Fin':'penguin','Bram':'penguin','Nora & Pip':'penguin','Wreck planks':'plank',
  'Cruise dock':'ship',"Voyagers' hut":'hut','Ice arch':'arch','Top of the ice slide':'slide',"The Great Emperor's igloo":'crown','Town market':'stall','The huddle':'penguin','TEF Field Station':'tef','The big blue bay':'wave','Mountain cave':'cave','Lost chick':'egg'};
function pict(x,k,u,v,s,col){const f=PICT[k];if(!f)return false;x.save();x.translate(u,v);x.scale(s,s);x.fillStyle=x.strokeStyle=col||'#fff';x.lineCap=x.lineJoin='round';x.setLineDash([]);f(x);x.restore();return true;}
const PICU={};function placeURL(n){const k=PLACEI[n];if(!k)return '';const im=k==='tef'&&!logoImg('img/globe-white.png').naturalWidth;if(PICU[k])return PICU[k];const c=document.createElement('canvas');c.width=c.height=44;pict(c.getContext('2d'),k,22,22,2.2);const u=c.toDataURL();if(!im)PICU[k]=u;return u;}
const placeImg=n=>{const u=placeURL(n);return u?`<img class="pic" src="${u}" alt="">`:'';};
// ---------- pictures for the menus: pixel art on a 12 by 12 grid ----------
const UIPIX={play:['..##........','..####......','..######....','..########..','..##########','..##########','..########..','..######....','..####......','..##........'],
  again:['....####....','..########..','.###....###.','.##......##.','##..........','##......####','##.......###','.##.....#.##','.###...##...','..######....','....###.....'],
  shirt:['...##..##...','.####..####.','############','############','###.####.###','.##.####.##.','....####....','...######...','...######...','...######...','...######...'],
  gear:['.....##.....','..#.####.#..','.##########.','..###..###..','.###....###.','####....####','####....####','.###....###.','..###..###..','.##########.','..#.####.#..','.....##.....'],
  heart:['.###....###.','#####..#####','############','############','############','.##########.','..########..','...######...','....####....','.....##.....'],
  wrench:['.......###..','......##....','.....##...#.','.....##..##.','.....######.','....######..','...####.....','..####......','.####.......','###.........','##..........'],
  eye:['....####....','..########..','.###....###.','###..##..###','##..####..##','###..##..###','.###....###.','..########..','....####....'],
  full:['#####..#####','#####..#####','##........##','##........##','##........##','............','............','##........##','##........##','##........##','#####..#####','#####..#####'],
  small:['..##....##..','..##....##..','####....####','####....####','............','............','............','............','####....####','####....####','..##....##..','..##....##..'],
  home:['.....##.....','....####....','...######...','..########..','.##########.','############','..########..','..###..###..','..###..###..','..###..###..'],
  list:['##.#########','##.#########','............','##.#########','##.#########','............','##.#########','##.#########']};
function uiIcon(k){const R=UIPIX[k];if(!R)return '';let p='';R.forEach((r,j)=>{let i=0;while(i<r.length){if(r[i]!=='#'){i++;continue;}let n=1;while(r[i+n]==='#')n++;p+=`M${i} ${j+(12-R.length>>1)}h${n}v1h-${n}z`;i+=n;}});return `<svg class="uic" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path d="${p}" fill="currentColor"/></svg>`;}
// ======================================================================
// THE LIGHT ENGINE: one small piece of shader code shared by everything in the world.
// It adds, for almost no cost: baked light (soft shade in corners and under walls, warm pools round the lanterns),
// low mist, drifting cloud shadows, snow that sparkles, wet ground in the rain, ice that glows from inside,
// fog that turns gold towards the low sun, and the film look (a soft ACES-style curve, tuned for the cartoon colours).
// ======================================================================
const EVU={evBake:{value:null},evNoise:{value:null},evRip:{value:null},evPano:{value:null},
  evB:{value:new THREE.Vector4(0,0,1,1)},evHt:{value:new THREE.Vector2(0,1)},evCam:{value:camera.matrixWorld},evT:{value:0},evGrd:{value:1},
  evSunD:{value:new THREE.Vector3(-0.31,0.83,0.46).normalize()},evFogS:{value:new THREE.Color(0xffb070)},evFogK:{value:0},
  evMist:{value:new THREE.Vector4(0,-30,3,0)},evLamp:{value:new THREE.Color(0,0,0)},evGr:{value:new THREE.Vector4(0,0,0,0)},evIce:{value:new THREE.Color(0,0,0)},evLampY:{value:-29},evLk:{value:new THREE.Vector3(1,0,1)},evLs:{value:new THREE.Vector3()},evLh:{value:new THREE.Vector3(1,1,1)},evFm:{value:new THREE.Vector4(0,1,.86,0)},evVg:{value:new THREE.Vector4(.5,.5,.8,.6)},evRes:{value:new THREE.Vector3(1,1,0)},evDay:{value:new THREE.Color(1,1,1)},evAmb:{value:new THREE.Color(0,0,0)}};
THREE.Material.prototype.onBeforeCompile=function(s){for(const k in EVU)s.uniforms[k]=EVU[k];};   // every material shares the same live values

const EV_SKYUV=`vec2 evSkyUV(vec3 r){return vec2(atan(r.z,r.x)*.15915494+.5,pow(clamp(asin(clamp(r.y,0.,1.))*.63661977,0.,1.),.6667)*.985+.004);}\n`;
const EV_GRADE=`uniform float evGrd;uniform vec4 evFm,evVg;uniform vec3 evRes,evLk,evLs,evLh;
// story scenes only (THE FILM LOOK, further down): glacier blues, a light the eye follows, a film curve, cold shadows, warm light and grain
vec3 evFilm(vec3 c){vec3 x=pow(c,vec3(2.2))*evFm.y;vec3 w=vec3(.213,.715,.072);float l=dot(x,w);
  float b=clamp(x.b-max(x.r,x.g),0.,1.);x+=b*vec3(.04,.14,-.28);float s=max(x.r,max(x.g,x.b))-min(x.r,min(x.g,x.b));x=max(l+(x-l)*evFm.z*(1.-.28*clamp(s,0.,1.)),0.);
  vec2 q=gl_FragCoord.xy/evRes.xy-evVg.xy;q.x*=1.15;q.y*=.7;float r=length(q)/evVg.z*1.25;x*=1.-evVg.w*(1.-exp(-pow(r,2.6)));
  x*=.92;x=pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));l=dot(x,w);
  float d=pow(max(1.-l,0.),2.2),h=pow(max(l,0.),1.6);x+=d*vec3(-.014,.012,.030)+h*vec3(.012+.03*evFm.w,-.004,-.022-.03*evFm.w);
  x=x*.988+.012;x+=(fract(sin(dot(floor(gl_FragCoord.xy*.7)+evRes.z*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.034*(1.1-abs(l-.4));return clamp(x,0.,1.);}
vec3 evGrade(vec3 c){if(evGrd<.5)return c;c*=mix(1.,evLk.x,evLk.y);
  c=(c-.5)*1.24+.5;                                              // contrast
  vec3 u=max(c-.78,0.)*4.545;c=min(c,.78)+.22*u*(.96-u*(.36-u*.055));   // highlights roll off softly, so snow keeps its detail
  vec3 k=max(.05-c,0.)*20.;c=max(c,.05)-.05+.05/(1.+k+.5*k*k);          // and so do the darkest shadows
  float l=dot(c,vec3(.213,.715,.072));c=clamp(mix(vec3(l),c,1.2)*1.02,0.,1.);if(evLk.y>.01){float k=1.-l;c+=evLk.y*(evLs*1.4*k*k+c*(evLh-1.)*smoothstep(.45,1.,l)*(1.-clamp((c.b-c.r)*3.5,0.,1.)));c=clamp(c,0.,1.);}return evFm.x>.001?mix(c,evFilm(c),evFm.x):c;}\n`;
// On low graphics the fog, the baked shade, the cloud shadows and the lantern light are worked out at the corners of each block instead of
// at every pixel. The blocks are small, so it looks almost the same, and it costs a fraction of the time on a tablet.
THREE.ShaderChunk.fog_pars_vertex=`#ifdef USE_FOG
 varying float fogDepth;varying vec3 evW;uniform mat4 evCam;
 ${LITE?`varying vec4 evF;uniform vec3 fogColor;
 #ifdef FOG_EXP2
  uniform float fogDensity;
 #else
  uniform float fogNear;uniform float fogFar;
 #endif
 uniform vec4 evMist,evB,evGr;uniform vec3 evSunD,evFogS,evLamp;uniform float evFogK,evLampY,evT;uniform sampler2D evBake,evNoise;
 #if defined(EV_GROUND)||defined(TOON)||defined(EV_ICE)
  varying vec4 evM;
 #endif`:''}
#endif`;
THREE.ShaderChunk.fog_vertex=`#ifdef USE_FOG
 fogDepth=-mvPosition.z;evW=(evCam*vec4(mvPosition.xyz,1.)).xyz;
 ${LITE?`{vec3 v=evW-evCam[3].xyz;float d=length(v);v/=max(d,.001);float f=0.;
  #ifndef FOG_EXP2
   f=smoothstep(fogNear,fogFar,fogDepth);
  #endif
  if(evMist.x>.0035){float t=clamp(v.y*d/evMist.z,-16.,16.),a=exp(-max(evCam[3].y-evMist.y,0.)/evMist.z),k=abs(t)>.001?(1.-exp(-t))/t:1.;
   float m=1.-exp(-evMist.x*a*k*d);m*=.45+1.1*texture2D(evNoise,evW.xz*.011+evT*vec2(.011,.004)).r;f=max(f,clamp(m,0.,.88));}
  evF=vec4(mix(fogColor,evFogS,evFogK*pow(max(dot(v,evSunD),0.),5.)),f);}
 #if defined(EV_GROUND)||defined(TOON)||defined(EV_ICE)
  {evM=vec4(1.);
   #ifndef EV_GROUND
    vec4 k=texture2D(evBake,(evW.xz-evB.xy)*evB.zw);evM.a=evLamp.r>.01?k.g*smoothstep(7.5,1.,abs(evW.y-evLampY)):0.;
   #else
    if(evGr.x>.02)evM.rgb*=1.-evGr.x*smoothstep(.50,.66,texture2D(evNoise,evW.xz*.0042+evT*vec2(.0045,.0016)).r);
   #endif
  }
 #endif`:''}
#endif`;
THREE.ShaderChunk.fog_pars_fragment=EV_GRADE+`#ifdef USE_FOG
 uniform vec3 fogColor;varying float fogDepth;varying vec3 evW;uniform mat4 evCam;${LITE?'varying vec4 evF;':''}
 #ifdef FOG_EXP2
  uniform float fogDensity;
 #else
  uniform float fogNear;uniform float fogFar;
 #endif
 uniform sampler2D evBake,evNoise,evPano;uniform vec4 evB,evMist,evGr;uniform vec3 evSunD,evFogS,evLamp,evIce,evDay,evAmb;uniform float evT,evFogK,evLampY;
 ${EV_SKYUV}
 vec3 evFogC(vec3 r){return mix(fogColor,evFogS,evFogK*pow(max(dot(r,evSunD),0.),5.));}
 #if defined(EV_GROUND)||defined(TOON)||defined(EV_ICE)
 ${LITE?'varying vec4 evM;':''}
 #endif
 vec3 evGust(vec3 c,vec3 r,float d){vec3 q=evCam[3].xyz+r*min(d,15.);float s=texture2D(evNoise,vec2(dot(q.xz,vec2(.8,.6))*.030-evT*.42,q.y*.09+dot(q.xz,vec2(-.6,.8))*.045)).r,s2=texture2D(evNoise,vec2(dot(q.xz,vec2(.8,.6))*.085-evT*.9,q.y*.21+3.7)).g;
  return mix(c,evFogC(r),evMist.w*smoothstep(2.,17.,d)*(.30+.62*smoothstep(.40,.72,s*.68+s2*.32)));}
 vec3 evAir(vec3 c,vec3 r,float d,float dz){   // distance fog plus low mist that hangs over the ground and the water
  float f=smoothstep(fogNear,fogFar,dz);
  if(evMist.x>.0035){float t=clamp(r.y*d/evMist.z,-16.,16.),a=exp(-max(evCam[3].y-evMist.y,0.)/evMist.z),k=abs(t)>.001?(1.-exp(-t))/t:1.;
   float m=1.-exp(-evMist.x*a*k*d);m*=.45+1.1*texture2D(evNoise,evW.xz*.011+evT*vec2(.011,.004)).r;f=max(f,clamp(m,0.,.88));}
  if(evMist.w>.02){vec3 q=evCam[3].xyz+r*min(d,15.);float s=texture2D(evNoise,vec2(dot(q.xz,vec2(.8,.6))*.030-evT*.42,q.y*.09+dot(q.xz,vec2(-.6,.8))*.045)).r,s2=texture2D(evNoise,vec2(dot(q.xz,vec2(.8,.6))*.085-evT*.9,q.y*.21+3.7)).g;   // gusts of snow rushing past
   f=max(f,evMist.w*smoothstep(2.,17.,d)*(.30+.62*smoothstep(.40,.72,s*.68+s2*.32)));}
  return mix(c,evFogC(r),f);}
#endif`;
THREE.ShaderChunk.fog_fragment=LITE?`#ifdef USE_FOG
{
 #ifdef EV_GROUND
  float evUp=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec4 evK=texture2D(evBake,(evW.xz-evB.xy)*evB.zw);   // shade and lantern light for every spot: the ground is made of pieces too big to do it at their corners
  float evL=evLamp.r>.01?evK.g*smoothstep(7.5,1.,abs(evW.y-evLampY)):0.;
  gl_FragColor.rgb*=mix(vec3(1.),mix(vec3(.50,.62,.84),vec3(1.),evK.r),evGr.w*(evUp>.5?1.:.6))*evM.rgb;
  if(evGr.z>.01||evGr.y>.01){float up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);if(up>.5){vec3 evV=evW-evCam[3].xyz;float evD=length(evV);vec3 evR=evV/max(evD,.001);
    if(evGr.z>.01){float pd=smoothstep(.56,.66,texture2D(evNoise,evW.xz*.05).g)*evGr.z;gl_FragColor.rgb*=1.-.16*evGr.z;   // wet snow and puddles that mirror the sky
     vec3 rr=reflect(evR,vec3(0.,1.,0.));gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(evPano,evSkyUV(rr)).rgb,pd*(.25+.6*pow(1.-abs(evR.y),3.)));}
    if(evGr.y>.01&&evD<30.){vec2 g=floor(evW.xz*10.);float h=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453);   // glitter in the snow
     gl_FragColor.rgb+=evGr.y*step(.978,h)*pow(.5+.5*sin(h*900.+evT*1.3+(evR.x-evR.z)*34.),18.)*smoothstep(30.,7.,evD);}}}
 #endif
 #if defined(TOON)&&!defined(EV_GROUND)
  gl_FragColor.rgb+=(diffuseColor.rgb*.9+.05)*evAmb*(1.-.8*dot(diffuseColor.rgb,vec3(.3,.59,.11)));   // moonlight on the characters, so nobody is a black shape at night
 #endif
 #if defined(EV_GROUND)||defined(TOON)||defined(EV_ICE)
  #ifndef EV_GROUND
   float evL=evM.a;
  #endif
  gl_FragColor.rgb+=(gl_FragColor.rgb*2.6+.035)*evLamp*evL;
 #endif
 #ifdef EV_ICE
  {float rim=1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.);gl_FragColor.rgb+=evIce*(rim*rim*.45+.08);}
 #endif
 #ifdef EV_FLOW
  {float q=evW.x+evW.z*.6;float w1=texture2D(evNoise,vec2(q*.21,evW.y*.05+evT*.16)).g-.5;   // falling water: noise bends the streaks as they rush down
   float s=texture2D(evNoise,vec2(q*.95+w1*.5,evW.y*.055+evT*.55)).b,s2=texture2D(evNoise,vec2(q*.42-w1*.3,evW.y*.03+evT*.36)).r;gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.55,.78,.95),vec3(1.),smoothstep(.42,.78,s*.6+s2*.5));gl_FragColor.a*=.62+.55*s2;}
 #endif
 if(evMist.w>.02){vec3 evV=evW-evCam[3].xyz;float evD=length(evV);gl_FragColor.rgb=mix(gl_FragColor.rgb,evF.rgb,evF.a);gl_FragColor.rgb=evGust(gl_FragColor.rgb,evV/max(evD,.001),evD);}
 else gl_FragColor.rgb=mix(gl_FragColor.rgb,evF.rgb,evF.a);
}
#endif
gl_FragColor.rgb=evGrade(gl_FragColor.rgb);`:`#ifdef USE_FOG
{vec3 evV=evW-evCam[3].xyz;float evD=length(evV);vec3 evR=evV/max(evD,.001);
 #if defined(EV_GROUND)||defined(TOON)||defined(EV_ICE)
  vec4 evK=texture2D(evBake,(evW.xz-evB.xy)*evB.zw);
 #endif
 #ifdef EV_GROUND
  {float up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
   gl_FragColor.rgb*=mix(vec3(1.),mix(vec3(.50,.62,.84),vec3(1.),evK.r),evGr.w*(up>.5?1.:.6));          // baked shade
   if(evGr.x>.02){float cs=texture2D(evNoise,evW.xz*.0042+evT*vec2(.0045,.0016)).r;gl_FragColor.rgb*=1.-evGr.x*smoothstep(.50,.66,cs);}   // cloud shadows drift by
   if(up>.5){
    if(evGr.z>.01){float pd=smoothstep(.56,.66,texture2D(evNoise,evW.xz*.05).g)*evGr.z;gl_FragColor.rgb*=1.-.16*evGr.z;   // wet snow and puddles that mirror the sky
     vec3 rr=reflect(evR,vec3(0.,1.,0.));gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(evPano,evSkyUV(rr)).rgb,pd*(.25+.6*pow(1.-abs(evR.y),3.)));}
    if(evGr.y>.01&&evD<30.){vec2 g=floor(evW.xz*10.);float h=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453);   // glitter in the snow
     gl_FragColor.rgb+=evGr.y*step(.978,h)*pow(.5+.5*sin(h*900.+evT*1.3+(evR.x-evR.z)*34.),18.)*smoothstep(30.,7.,evD);}}}
 #endif
 #if defined(TOON)&&!defined(EV_GROUND)
  gl_FragColor.rgb+=(diffuseColor.rgb*.9+.05)*evAmb*(1.-.8*dot(diffuseColor.rgb,vec3(.3,.59,.11)));   // moonlight on the characters, so nobody is a black shape at night
 #endif
 #if defined(EV_GROUND)||defined(TOON)||defined(EV_ICE)
  {if(evLamp.r>.01){float ly=evK.g*smoothstep(7.5,1.,abs(evW.y-evLampY));gl_FragColor.rgb+=(gl_FragColor.rgb*2.6+.035)*evLamp*ly;}}   // lantern light
 #endif
 #ifdef EV_ICE
  {vec3 vn=normalize(normal),vv=normalize(vViewPosition);float rim=pow(1.-clamp(abs(dot(vn,vv)),0.,1.),2.5),thru=pow(max(dot(evR,evSunD),0.),3.);   // light scattered inside the ice
   gl_FragColor.rgb+=evIce*(rim*.38+thru*.4);}
 #endif
 #ifdef EV_FLOW
  {float q=evW.x+evW.z*.6;float w1=texture2D(evNoise,vec2(q*.21,evW.y*.05+evT*.16)).g-.5;   // falling water: noise bends the streaks as they rush down
   float s=texture2D(evNoise,vec2(q*.95+w1*.5,evW.y*.055+evT*.55)).b,s2=texture2D(evNoise,vec2(q*.42-w1*.3,evW.y*.03+evT*.36)).r;gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.55,.78,.95),vec3(1.),smoothstep(.42,.78,s*.6+s2*.5));gl_FragColor.a*=.62+.55*s2;}
 #endif
 gl_FragColor.rgb=evAir(gl_FragColor.rgb,evR,evD,fogDepth);
}
#endif
gl_FragColor.rgb=evGrade(gl_FragColor.rgb);`;
const evDef=(m,k)=>{m.defines=Object.assign({},m.defines,{[k]:''});return m;};
evDef(BK.ice.mat,'EV_ICE');evDef(BK.iceD.mat,'EV_ICE');

// ---------- noise, made once at the start: soft clouds in R and G, fine grain in B, and a ripple map for the water ----------
{const N=256,mk=(s0,oct,f0)=>{let sd=s0;const r=()=>(sd=sd*16807%2147483647)/2147483647,out=new Float32Array(N*N);let amp=1,tot=0,f=f0;
    for(let o=0;o<oct;o++){const L=new Float32Array(f*f);for(let i=0;i<f*f;i++)L[i]=r();const st=f/N;
      for(let y=0;y<N;y++){const v=y*st,j=v|0,w=v-j,wy=w*w*(3-2*w),j0=(j%f)*f,j1=((j+1)%f)*f;
        for(let x=0;x<N;x++){const u=x*st,i=u|0,t=u-i,wx=t*t*(3-2*t),i1=(i+1)%f;const a=L[j0+i]+(L[j0+i1]-L[j0+i])*wx,b=L[j1+i]+(L[j1+i1]-L[j1+i])*wx;out[y*N+x]+=(a+(b-a)*wy)*amp;}}
      tot+=amp;amp*=0.5;f*=2;}
    let lo=1e9,hi=-1e9;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v);}for(let i=0;i<out.length;i++)out[i]=(out[i]-lo)/(hi-lo);return out;};
  const A=mk(7,5,4),B=mk(91,5,4),F=mk(313,3,32),W=mk(53,4,8),d=new Uint8Array(N*N*4),q=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,o=i*4;d[o]=A[i]*255;d[o+1]=B[i]*255;d[o+2]=F[i]*255;d[o+3]=255;
    const dx=W[y*N+(x+1)%N]-W[y*N+(x+N-1)%N],dy=W[((y+1)%N)*N+x]-W[((y+N-1)%N)*N+x];q[o]=clamp8(127.5-dx*900);q[o+1]=clamp8(127.5-dy*900);q[o+2]=W[i]*255;q[o+3]=255;}
  function clamp8(v){return v<0?0:v>255?255:v;}
  const tx=a=>{const t=new THREE.DataTexture(a,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;};
  EVU.evNoise.value=tx(d);EVU.evRip.value=tx(q);}

// ---------- the sky: painted into a small picture a few times a second, then stretched over the dome ----------
// (the same picture is what the water and the puddles mirror, so the aurora shows up in the bay)
const SKYU={top:sky.material.uniforms.top,bot:sky.material.uniforms.bot,sunD:{value:new THREE.Vector3(-0.31,0.6,0.46).normalize()},sunC:{value:new THREE.Color(0xfff2d8)},sunK:{value:0.8},moonD:{value:new THREE.Vector3(-30,40,10).normalize()},moonK:{value:0},
  glow:{value:new THREE.Color(0xff9e72)},glowK:{value:0},cover:{value:0.28},cloudL:{value:new THREE.Color(0xffffff)},cloudD:{value:new THREE.Color(0x9db4cc)},aur:{value:0},flash:{value:0},wind:{value:0}};
const PANO=(()=>{const W=LITE?512:1024,H=LITE?128:256,rt=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false});rt.texture.wrapS=THREE.RepeatWrapping;rt.texture.generateMipmaps=false;
  const m=new THREE.ShaderMaterial({fog:false,depthTest:false,depthWrite:false,uniforms:SKYU,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`#define AN ${LITE?16:26}
uniform vec3 top,bot,sunD,sunC,glow,cloudL,cloudD;uniform float glowK,cover,aur,flash,wind,sunK,evT;uniform sampler2D evNoise;varying vec2 v;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float el=pow(max(v.y-.004,0.)/.985,1.5)*1.5707963,az=(v.x-.5)*6.2831853;vec3 r=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));
 vec3 c=mix(bot,top,smoothstep(0.,.55,r.y));
 // sunrise and sunset: warm light low down, strongest on the sun's side (thin air scatters the blue away)
 float sd=max(dot(normalize(vec3(r.x,0.,r.z)+1e-5),normalize(vec3(sunD.x,0.,sunD.z)+1e-5)),0.);
 c=mix(c,glow,clamp(glowK*exp(-r.y*4.5)*(.22+.78*sd*sd),0.,.92));c=mix(c,vec3(.72,.38,.62),glowK*.28*exp(-abs(r.y-.34)*6.));
 c+=sunC*sunK*(pow(max(dot(r,sunD),0.),26.)*.16+pow(max(dot(r,sunD),0.),180.)*.25);
 // clouds
 vec2 q=r.xz/(r.y+.16),w=vec2(wind,wind*.35);float n=texture2D(evNoise,q*.045+w*.01).r*.58+texture2D(evNoise,q*.13+w*.021).g*.3+texture2D(evNoise,q*.42+w*.05).r*.12;
 float n2=texture2D(evNoise,(q+sunD.xz*.5)*.045+w*.01).r*.58+texture2D(evNoise,(q+sunD.xz*.5)*.13+w*.021).g*.3;
 float lo=1.02-cover*.82,cv=smoothstep(lo,lo+.2,n+.12)*smoothstep(.0,.10,r.y+cover*.08);
 vec3 cc=mix(cloudD,cloudL,clamp(.62+(n-.12*.5-n2)*3.2,0.,1.));cc=mix(cc,glow,glowK*.45*(.3+.7*sd));cc+=flash*vec3(.55,.6,.8)*(.4+.6*n);
 c=mix(c,cc,cv*.94);c+=flash*vec3(.10,.12,.2);
 // the southern lights: thin curtains found by following the edges of slow noise, stacked upwards
 if(aur>.01&&r.y>.015){vec3 au=vec3(0.);float st=h1(v*517.);
  for(int i=0;i<AN;i++){float h=(float(i)+st)/float(AN);vec2 p=vec2(-r.x,-r.z*.93)/(r.y+.24)*(1.+h*.62);
   float wv=texture2D(evNoise,p*.060+evT*vec2(.0016,.0010)).g,w2=texture2D(evNoise,p*.17+evT*vec2(-.0021,.0013)).g;
   float f=texture2D(evNoise,vec2(p.x*.050+p.y*.082+wv*.26+w2*.035,p.y*.036-p.x*.022+wv*.13+evT*.0011)).r;
   float rib=clamp(1.-abs(f-.50)*14.,0.,1.),r2=clamp(1.-abs(f-.665)*16.,0.,1.),r3=clamp(1.-abs(f-.325)*16.,0.,1.);rib=rib*rib+.6*r2*r2+.6*r3*r3;
   float pt=.12+.88*smoothstep(.26,.62,texture2D(evNoise,p*.052+vec2(evT*.0019,.37)).r),ray=.55+.45*texture2D(evNoise,vec2(p.x*.9+p.y*.5+wv*2.,p.y*.08+evT*.010)).b;
   vec3 col=mix(vec3(.22,1.,.30),mix(vec3(.12,.80,.42),vec3(.55,.16,.80),smoothstep(.34,.92,h)),smoothstep(.10,.60,h));
   au+=col*rib*pt*ray*exp(-h*2.3)*smoothstep(0.,.06,h);}
  c+=(au*(11.5/float(AN))+vec3(.075,.016,.105)*smoothstep(0.,.5,r.y))*aur*smoothstep(.015,.16,r.y)*(1.-cv*.9);}
 gl_FragColor=vec4(c+(h1(v*911.+fract(evT))-.5)/255.,cv);}`});
  const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);EVU.evPano.value=rt.texture;return {rt,sc,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),n:0,every:LITE?5:3,last:0};})();
function paintSky(force){if(!force&&PANO.n++%PANO.every)return;renderer.setRenderTarget(PANO.rt);renderer.render(PANO.sc,PANO.cam);renderer.setRenderTarget(null);}
sky.material=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:SKYU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:EV_GRADE+EV_SKYUV+`uniform sampler2D evPano;uniform vec3 sunD,sunC,moonD;uniform float sunK,moonK;varying vec3 d;
void main(){vec3 r=normalize(d);vec4 p=texture2D(evPano,evSkyUV(r));vec3 c=p.rgb;float cl=1.-p.a*.95,s=dot(r,sunD);
 c+=sunC*sunK*cl*(smoothstep(.99885,.9991,s)*1.4+pow(max(s,0.),1400.)*.5);
 float m=dot(r,moonD);if(moonK>.01&&m>.99){vec3 mx=normalize(cross(vec3(0.,1.,0.),moonD)),my=cross(moonD,mx);vec2 q=vec2(dot(r,mx),dot(r,my))*30.;float disc=smoothstep(1.02,.94,length(q));
  float cr=smoothstep(.34,.26,length(q-vec2(.28,.22)))+smoothstep(.24,.17,length(q-vec2(-.36,.05)))+smoothstep(.2,.13,length(q-vec2(.05,-.42)));c=mix(c,vec3(.93,.95,1.)*(1.-.16*min(cr,1.)),disc*moonK*cl);}
 c+=vec3(.55,.65,.95)*moonK*cl*pow(max(m,0.),260.)*.22;
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(evGrade(c),1.);}`});

// ---------- the water: ripples, the sky mirrored in it, foam along the shore, lantern light and raindrops ----------
const WATU={deep:{value:new THREE.Color(0x1f5a8a)},rain:{value:0},choppy:{value:1}};
const waterMat=new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),WATU),
  vertexShader:'#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`#include <fog_pars_fragment>
#define RS ${LITE?7:15}
uniform vec3 deep;uniform float rain,choppy;uniform sampler2D evRip;uniform vec2 evHt;
float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
vec2 drop(vec2 w,float s){vec2 g=floor(w),f=fract(w)-.5;float h=hh(g+s),t=fract(evT*.85+h);vec2 o=f-(vec2(hh(g+s+3.1),hh(g+s+7.7))-.5)*.5;float d=length(o),k=sin((d-t*.42)*46.)*smoothstep(.09,0.,abs(d-t*.42))*(1.-t);return o/max(d,.02)*k;}
void main(){vec3 V=evW-evCam[3].xyz;float D=length(V);V/=D;vec2 w=evW.xz;float near=1./(1.+D*.02);
 vec2 n=(texture2D(evRip,w*.031+evT*vec2(.010,.007)).xy-.5)+(texture2D(evRip,w*.083+evT*vec2(-.016,.011)).xy-.5)*.7;n*=choppy;
 if(rain>.02&&D<60.)n+=(drop(w*1.3,0.)+drop(w*2.1,5.))*rain*.75*near;
 vec3 N=normalize(vec3(n.x*(.18+.42*near),1.,n.y*(.18+.42*near))),R=reflect(V,N);R.y=abs(R.y);
 float F=.05+.95*pow(1.-max(dot(-V,N),0.),4.);
 vec2 uv=(w-evB.xy)*evB.zw;float in1=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);vec4 bk=texture2D(evBake,uv);float sh=mix(1.,bk.b,in1)*10.;
 vec3 c=mix(vec3(.22,.66,.78),deep,smoothstep(.2,4.5,sh))*evDay;
 vec3 rf=texture2D(evPano,evSkyUV(R)).rgb;
 #if RS>0
 {float st=1.6;vec3 q=evW;for(int i=0;i<RS;i++){q+=R*st;st*=1.27;vec2 hu=(q.xz-evB.xy)*evB.zw;if(hu.x<0.||hu.y<0.||hu.x>1.||hu.y>1.)break;float hg=evHt.x+texture2D(evBake,hu).a*255.*evHt.y;
   if(hg>q.y){float k=clamp((hg-q.y)*.25+.55,0.,1.);vec3 hc=mix(vec3(.60,.72,.86),vec3(.24,.43,.66),clamp((q.y+26.)*.045,0.,1.))*evDay;rf=mix(rf,evAir(hc,R,length(q-evW),length(q-evW)),k);break;}}}
 #endif
 c=mix(c,rf,F*.92);
 c+=evFogS*pow(max(dot(R,evSunD),0.),240.)*1.3*evDay;
 float tl=min(2.6/max(R.y,.05),26.);vec2 lp=(w+R.xz*tl-evB.xy)*evB.zw;c+=evLamp*texture2D(evBake,lp).g*(.30+F)*in1*step(0.,lp.x)*step(lp.x,1.);   // the lanterns' light on the water
 float wv=sin(sh*3.1-evT*1.15+texture2D(evNoise,w*.06).r*7.),fm=step(.62,wv)*smoothstep(3.0,.6,sh)+step(sh,.34+.16*sin(evT*1.3+w.x*.8+w.y*.6));
 c=mix(c,vec3(.95,.99,1.)*evDay,clamp(fm,0.,1.)*.72*in1);
 gl_FragColor=vec4(evGrade(evAir(c,V,D,fogDepth)),1.);}`});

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
// Rain and meltwater wore the mountains down: thousands of drops run downhill, carry snow and rock off the steep parts and
// drop it lower down, which cuts natural gullies into the slopes. Only the far mountain slopes change (never paths, the hill or the shore).
(function erode(){const h=new Float32Array(NX*NZ),B=new Uint8Array(NX*NZ);for(let k=0;k<h.length;k++)h[k]=H2[k]/2;
  // cells near anything that isn't a mountain slope stay as they are
  for(let j=3;j<NZ-3;j++)for(let i=3;i<NX-3;i++){const k=j*NX+i;if(!MTN[k])continue;let ok=1;for(const [a,b] of[[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,2],[2,-2],[-2,-2]])if(!MTN[k+b*NX+a]){ok=0;break;}B[k]=ok;}
  const cells=[];for(let k=0;k<h.length;k++)if(B[k]&&h[k]>-24)cells.push(k);if(!cells.length)return;
  const n=Math.min(LITE?26000:46000,cells.length*2);
  for(let d=0;d<n;d++){const k0=cells[Math.floor(hsh(d,101)*cells.length)];let x=k0%NX+hsh(d,103),z=((k0/NX)|0)+hsh(d,107),vx=0,vz=0,sp=1,w=1,sed=0;
    for(let t=0;t<34;t++){const i=x|0,j=z|0;if(i<2||j<2||i>=NX-2||j>=NZ-2)break;const k=j*NX+i,u=x-i,v=z-j,a=h[k],b=h[k+1],c=h[k+NX],e=h[k+NX+1];
      const gx=(b-a)*(1-v)+(e-c)*v,gz=(c-a)*(1-u)+(e-b)*u,H=a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+e*u*v;
      vx=vx*0.25-gx*0.75;vz=vz*0.25-gz*0.75;const L=Math.hypot(vx,vz);if(L<1e-4)break;vx/=L;vz/=L;x+=vx;z+=vz;const i2=x|0,j2=z|0;if(i2<2||j2<2||i2>=NX-2||j2>=NZ-2)break;
      const k2=j2*NX+i2,u2=x-i2,v2=z-j2,H1=h[k2]*(1-u2)*(1-v2)+h[k2+1]*u2*(1-v2)+h[k2+NX]*(1-u2)*v2+h[k2+NX+1]*u2*v2,dH=H1-H,cap=Math.max(-dH,0.02)*sp*w*5;
      if(sed>cap||dH>0){const dep=dH>0?Math.min(dH,sed):(sed-cap)*0.3;sed-=dep;if(B[k])h[k]+=dep;}
      else{const er=Math.min((cap-sed)*0.32,-dH);sed+=er;if(B[k]){h[k]-=er*0.55;if(B[k+1])h[k+1]-=er*0.15;if(B[k+NX])h[k+NX]-=er*0.15;if(B[k-1])h[k-1]-=er*0.15;}}
      sp=Math.sqrt(Math.max(0,sp*sp-dH*2));w*=0.97;if(!B[k2])break;}}
  for(const k of cells)H2[k]=Math.round(Math.max(H2[k]/2-9,Math.min(H2[k]/2+4,h[k]))*2);})();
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
  const G={},CH=80;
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
    // heights are always half blocks, so whole numbers (twice the size, then shrunk back) hold them exactly in half the memory
    const P16=new Int16Array(n*4),bx=new THREE.Box3();for(let i=0;i<n;i++){P16[i*4]=Math.round(g.p[i*3]*2);P16[i*4+1]=Math.round(g.p[i*3+1]*2);P16[i*4+2]=Math.round(g.p[i*3+2]*2);}
    geo.setAttribute('position',new THREE.BufferAttribute(P16,4));geo.setAttribute('normal',new THREE.BufferAttribute(g.n.slice(0,n*3),3));
    geo.setAttribute('uv',new THREE.BufferAttribute(g.u.slice(0,n*2),2));geo.setAttribute('color',new THREE.BufferAttribute(g.c.slice(0,n*3),3));geo.setIndex(new THREE.BufferAttribute(g.ix.slice(0,g.ic),1));packGeo(geo);
    geo.computeBoundingSphere();geo.computeBoundingBox();const m=new THREE.Mesh(geo,TMAT[g.k]);m.scale.setScalar(0.5);m.receiveShadow=true;m.castShadow=false;m.userData.noDev=true;scene.add(m);
    bx.copy(geo.boundingBox);bx.min.multiplyScalar(0.5);bx.max.multiplyScalar(0.5);CULLS.push({box:bx,m,ground:true});}
  for(const k in TMAT)evDef(TMAT[k],'EV_GROUND');for(const k of['ice','iceside','glacier'])evDef(TMAT[k],'EV_ICE');
})();
// seas: the open ocean east of the dock and the bay down in the valley
{const a=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),waterMat);a.rotation.x=-Math.PI/2;a.position.set(97+2000,-0.6,0);a.renderOrder=8;scene.add(a);
 const b=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000),waterMat);b.rotation.x=-Math.PI/2;b.position.set(-40-2500,-30.6,0);b.renderOrder=8;scene.add(b);   // painted after the ground, so the water hidden under the land costs nothing
 const f=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.MeshLambertMaterial({color:0xdfe9f3}));f.rotation.x=-Math.PI/2;f.position.set(0,-42,0);f.renderOrder=7;scene.add(f);}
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
[['T','To the Valley ↑'],['P','Market'],['C','Crèche'],['F','Fish Store'],['Hd','The Huddle']].forEach(([n,t],i)=>{const [x,z]=NODES[n],[px,hy,pz,ry]=SIGNAT[n]||[x+2.2,2.0,z-2.2,i*0.7],ph=hy-0.22;   // the post stops under the board, so it never covers a letter
 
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
  furn(R,-2.12,-0.92,0,BUNK(0x2f8f53),[1.5,2.5]);furn(R,1.6,-1.75,0,DESK(),[1.7,0.9]);furn(R,1.6,-0.75,0,STOOL());
  furn(R,2.45,0.95,-1.57,STOVE(),[1.3,1.1]);furn(R,-1.3,1.98,Math.PI,SHELF(),[1.6,0.5]);furn(R,0,0.6,0,RUG(0x1f3b6f,0x7fc8f8));
  // posters: the TEF globe inside on the back wall, The Earth Foundation on the outside of the right wall
  {B(0.06,1.7,0.92,0x2b2f3a,-2.9,y+1.9,1.35,false);const [px,pz]=toWorld(R,-2.86,1.35);const pm=new THREE.Mesh(new THREE.PlaneGeometry(0.82,1.6),logoMat('img/globe-turquoise.png',200,390,'#ffffff',0.1));pm.position.set(px,y+1.9,pz);pm.rotation.y=R.rot+Math.PI/2;scene.add(pm);LOOKF.push({k:'poster',x:px,y:y+1.9,z:pz,R,s:0.85});}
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
  x.letterSpacing='.5px';x.font='700 58px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle=fg;x.fillText(text,256,50);const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t,transparent:bg==='rgba(0,0,0,0)'});}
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

// ---------- falling snow, rain and splashes ----------
// The drops are made once and never touched again by the game code: the graphics chip moves them and wraps them round the camera.
const fcv=document.createElement('canvas');fcv.width=fcv.height=32;{const x=fcv.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,15);g.addColorStop(0,'#fff');g.addColorStop(.55,'rgba(255,255,255,.95)');g.addColorStop(.75,'rgba(150,180,210,.55)');g.addColorStop(1,'rgba(150,180,210,0)');x.fillStyle=g;x.fillRect(0,0,32,32);}
const FLAKE=new THREE.CanvasTexture(fcv);
const FALLU={map:{value:FLAKE},off:{value:new THREE.Vector3()},roff:{value:new THREE.Vector3()},streak:{value:new THREE.Vector3(0,-1,0)},size:{value:0.26},scale:{value:600},lit:{value:new THREE.Color(1,1,1)},ra:{value:0.5}};
const FALLV=`uniform sampler2D evBake;uniform vec4 evB;uniform vec2 evHt;uniform mat4 evCam;uniform float evT;
float gy(vec2 p){vec2 u=((floor(p)+.5)-evB.xy)*evB.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return -99.;return evHt.x+texture2D(evBake,u).a*255.*evHt.y;}
vec3 wrapc(vec3 p,vec3 B){vec3 c=evCam[3].xyz;return mod(p-c+B*.5,B)+c-B*.5;}\n`;
const FALLN=reduce?500:LITE?2200:5200,RAINN=reduce?300:LITE?1300:3000;
function seeds(n,per){const a=new Float32Array(n*per*3),b=new Float32Array(n*per*2);for(let i=0;i<n;i++){const x=rnd(),y=rnd(),z=rnd(),s=rnd();for(let k=0;k<per;k++){const o=i*per+k;a[o*3]=x;a[o*3+1]=y;a[o*3+2]=z;b[o*2]=s;b[o*2+1]=k;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('sd',new THREE.BufferAttribute(b,2));return g;}
const snow=new THREE.Points(seeds(FALLN,1),new THREE.ShaderMaterial({uniforms:FALLU,transparent:true,depthWrite:false,fog:false,
  vertexShader:FALLV+`attribute vec2 sd;uniform vec3 off;uniform float size,scale;varying float a;void main(){vec3 B=vec3(46.,20.,46.);
   vec3 p=position*B+off*(.65+.7*sd.x);p.xz+=vec2(sin(evT*.8+sd.x*40.),cos(evT*.7+sd.x*31.))*.45;p=wrapc(p,B);float g=gy(p.xz);vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
   float d=-mv.z;a=smoothstep(.6,2.5,d)*smoothstep(25.,17.,d)*step(g,p.y);gl_PointSize=a>.01?size*(.7+.6*sd.x)*scale/max(d,.1):0.;}`,
  fragmentShader:'uniform sampler2D map;uniform vec3 lit;varying float a;void main(){vec4 t=texture2D(map,gl_PointCoord);if(t.a<.05)discard;gl_FragColor=vec4(t.rgb*min(lit*1.25,vec3(1.)),t.a*a);}'}));snow.frustumCulled=false;scene.add(snow);
const RAIN=new THREE.LineSegments(seeds(RAINN,2),new THREE.ShaderMaterial({uniforms:FALLU,transparent:true,depthWrite:false,fog:false,
  vertexShader:FALLV+`attribute vec2 sd;uniform vec3 roff,streak;varying float a;void main(){vec3 B=vec3(36.,20.,36.);vec3 p=wrapc(position*B+roff*(.85+.3*sd.x),B);float g=max(gy(p.xz),p.y<-20.?-30.6:-99.);
   a=step(g,p.y)*(.35+.65*sd.x);p+=streak*sd.y*(.7+.6*sd.x);vec4 mv=viewMatrix*vec4(p,1.);a*=smoothstep(20.,12.,-mv.z)*smoothstep(.7,2.,-mv.z)*(1.-sd.y*.6);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:'uniform vec3 lit;uniform float ra;varying float a;void main(){gl_FragColor=vec4(vec3(.80,.90,1.)*(lit*.75+.25),a*ra);}'}));RAIN.frustumCulled=false;RAIN.visible=false;scene.add(RAIN);
const SPLASH=new THREE.Points(seeds(LITE?90:200,1),new THREE.ShaderMaterial({uniforms:FALLU,transparent:true,depthWrite:false,fog:false,
  vertexShader:FALLV+`attribute vec2 sd;uniform float scale;varying float t;float h(float x){return fract(sin(x*91.7)*43758.5);}void main(){float c=evT*2.6+sd.x*7.;t=fract(c);float n=floor(c);
   vec3 p=wrapc(vec3(h(position.x+n*.37),0.,h(position.z+n*.71))*30.,vec3(30.));float g=gy(p.xz);if(p.y>-200.)p.y=max(g,evCam[3].y<-10.?-30.55:-.55)+.06;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(.10+.34*t)*scale/max(-mv.z,.5);}`,
  fragmentShader:'uniform vec3 lit;uniform float ra;varying float t;void main(){vec2 q=(gl_PointCoord-.5)*vec2(2.,4.4);float d=length(q);float a=smoothstep(1.,.86,d)*smoothstep(.55,.8,d)*(1.-t);if(a<.02)discard;gl_FragColor=vec4(vec3(.9,.96,1.)*lit,a*ra*1.3);}'}));SPLASH.frustumCulled=false;SPLASH.visible=false;scene.add(SPLASH);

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
const eMark=grp(elder,0,5.25,0);eMark.visible=false;eMark.userData.noDev=true;
// change the mark over the Elder's head
function eMarkSet(ch,col){while(eMark.children.length)eMark.remove(eMark.children[0]);const m=emote(ch,col);m.scale.multiplyScalar(1.5);eMark.add(m);}eMarkSet('?','#3a86ff');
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
const SFXV=.6;   // all sound effects together: Full in Options is this loud
let acMaster=null;function acOut(){if(!acMaster||acMaster.context!==ac){acMaster=ac.createGain();acMaster.gain.value=SET.sfx*SFXV;acMaster.connect(ac.destination);}return acMaster;}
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
  ['happy','come','come',"And here's the dock! Everybody off. I'll swing back to pick you up later. Probably."],
  ['tip','wave','wave',"Off you hop, then! Stay warm, stick together, and don't pet anything with teeth!"]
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
// Only penguins you can see are sent to the graphics chip, packed at the front of each list. Close ones get every part and an ink
// outline, further ones lose the small parts, and far ones become a flat picture of a penguin (PIMP) that turns to face you.
const PKIND=PG.map(a=>a.chick?1:a.iceB?2:0),PCT={},PSLOT={},PN={};
PARTS.forEach(([k])=>{PN[k]=0;IM[k].instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(k.startsWith('ol'))return;
  PCT[k]=[PCOL.adult[k],PCOL.chick[k],k==='plank'?0xbfe6fb:PCOL.adult[k]].map(c=>new THREE.Color(c));PSLOT[k]=new Uint8Array(NP).fill(9);for(let i=0;i<NP;i++)IM[k].setColorAt(i,PCT[k][0]);});
PARTS.forEach(([k])=>{IM[k].count=0;});   // (after the colours: they are sized by the count)
const PL={};PARTS.forEach(([k,d,c])=>{PL[k]=new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion(),new THREE.Vector3(...d));});
const _M=new THREE.Matrix4(),_H=new THREE.Matrix4(),_FL=new THREE.Matrix4(),_FR=new THREE.Matrix4(),_P=new THREE.Matrix4(),_T=new THREE.Matrix4(),_R=new THREE.Matrix4(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
// little emote bubbles over penguins that notice the player
const EMO={note:glyph('\u266a','#f2b134',true),curious:glyph('?','#3a86ff',true),cautious:glyph('\u2026','#6b7280',true),grumpy:glyph('!','#e4572e',true),love:glyph('\u2665','#ff4f87',true)};
const EP=[];for(let i=0;i<10;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:EMO.curious,depthTest:true,depthWrite:false,transparent:true}));s.visible=false;s.renderOrder=9;s.scale.set(0.8,0.8,1);scene.add(s);EP.push({s,a:null,life:0});}
let epi=0;function pEmote(a,kind){if(stage==='play'&&!a.slp)penguinSay(a,null,.8,15);const e=EP[epi++%EP.length];e.s.material.map=EMO[kind];e.s.material.needsUpdate=true;e.a=a;e.life=2.4;e.s.visible=true;}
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
        else if(a.st==='dive'){const k=1-a.stT/0.75;a.x=a.hx+(a.wx-a.hx)*k;a.z=a.hz;a.y=GY+Math.sin(k*Math.PI)*1.2+(GY-0.9-GY)*k;a.pitch=-1.2*k;fzT=1.6;if(a.stT<0){a.st='swim';sndAt('splash',a.wx,GY,a.hz,.16,30);a.stT=3+rnd()*5;}}
        else if(a.st==='swim'){a.hide=true;if(a.stT<0){a.st='leap';sndAt('splash',a.wx,GY,a.hz,.11,26,1.2);a.stT=0.7;a.fish=rnd()<0.75;}}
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
    a.hpv=(a.hpv||0)+((a.hpT||0)-(a.hpv||0))*Math.min(1,dt*3);a.hpT=0;   // the head bows when asleep
  }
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

// ---------- drawing the colony: runs once a frame, after the camera has moved ----------
const LODA=LITE?30:46,LODB=LITE?52:80,PFR=new THREE.Frustum(),PVP=new THREE.Matrix4(),PSP=new THREE.Sphere(new THREE.Vector3(),1.7);
const PIMP=(()=>{// eight views of an adult (bottom row) and a chick (top row), photographed once when the game starts
  const S=64,rt=new THREE.WebGLRenderTarget(S*8,S*2,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,format:THREE.RGBAFormat}),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1.1,1.1,2.14,-0.06,0.1,20);
  sc.add(new THREE.HemisphereLight(0xffffff,0x9fb0d0,0.75));const dl=new THREE.DirectionalLight(0xffffff,0.75);dl.position.set(-6,16,9);sc.add(dl);const gs=['adult','chick'].map(t=>{const g=new THREE.Group();PARTS.forEach(([k,d,c])=>{if(k==='egg'||k==='fish'||k==='plank')return;const m=new THREE.Mesh(BOX,k.startsWith('ol')?OL:mat(PCOL[t][k]));m.scale.set(...d);m.position.set(...c);g.add(m);});g.visible=false;sc.add(g);return g;});
  const cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),sm=renderer.shadowMap.enabled,ac0=renderer.autoClear;renderer.shadowMap.enabled=false;renderer.setClearColor(0x18233c,0);renderer.setRenderTarget(rt);renderer.clear();renderer.autoClear=false;EVU.evGrd.value=0;
  for(let r=0;r<2;r++){gs[r].visible=true;for(let f=0;f<8;f++){const a=f/8*Math.PI*2;cam.position.set(Math.sin(a)*8,0,Math.cos(a)*8);cam.lookAt(0,0,0);rt.viewport.set(f*S,r*S,S,S);rt.scissor.set(f*S,r*S,S,S);rt.scissorTest=true;renderer.setRenderTarget(rt);renderer.render(sc,cam);}gs[r].visible=false;}
  EVU.evGrd.value=1;rt.scissorTest=false;rt.viewport.set(0,0,S*8,S*2);renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);renderer.autoClear=ac0;renderer.shadowMap.enabled=sm;
  const g=new THREE.PlaneGeometry(1,1),lit={value:new THREE.Color(1,1,1)},m=new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{map:{value:rt.texture},lit}),
    vertexShader:`#include <fog_pars_vertex>
varying vec2 vu;void main(){vec3 o=instanceMatrix[3].xyz,q=instanceMatrix[0].xyz,c=evCam[3].xyz-o;float a=atan(c.x,c.z)-q.y,f=floor(mod(a/6.2831853*8.+8.5,8.));vec3 rt=normalize(vec3(c.z,0.,-c.x));
 vec3 p=o+rt*position.x*2.2*q.x+vec3(0.,(position.y+.5)*2.2*q.x-.06,0.);vu=vec2((f+clamp(uv.x,.02,.98))/8.,(q.z+clamp(uv.y,.02,.98))/2.);vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,fragmentShader:`#include <fog_pars_fragment>
uniform sampler2D map;uniform vec3 lit;varying vec2 vu;void main(){gl_FragColor=texture2D(map,vu);if(gl_FragColor.a<.45)discard;gl_FragColor=vec4(gl_FragColor.rgb*lit,1.);
 #include <fog_fragment>
}`});const im=new THREE.InstancedMesh(g,m,NP);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.count=0;scene.add(im);return {im,lit,rt};})();
const PDRAW={full:0,mid:0,far:0};
function putPart(k,m,ty){const n=PN[k]++;m.toArray(IM[k].instanceMatrix.array,n*16);const sl=PSLOT[k];if(sl&&sl[n]!==ty){sl[n]=ty;PCT[k][ty].toArray(IM[k].instanceColor.array,n*3);IM[k].instanceColor.needsUpdate=true;}}
function drawColony(){for(const k in PN)PN[k]=0;PDRAW.full=PDRAW.mid=PDRAW.far=0;let nf=0;
  camera.updateMatrixWorld();PFR.setFromProjectionMatrix(PVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const c=camera.position,zoom=Math.tan(camera.fov*Math.PI/360)/0.51,lim=Math.min(scene.fog.far+6,420),arr=PIMP.im.instanceMatrix.array;
  if(!(curRoom&&stage==='play'))for(let i=0;i<NP;i++){const a=PG[i];if(a.hide)continue;const dx=a.x-c.x,dy=a.y+1-c.y,dz=a.z-c.z,d0=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d0>lim)continue;
    PSP.center.set(a.x,a.y+1,a.z);PSP.radius=LITE||d0>30?1.7:4.5;if(!PFR.intersectsSphere(PSP))continue;   // (close by, leave room for shadows falling into view)
    const d=d0*zoom,ty=PKIND[i];
    if(d>LODB&&a.pitch<0.4&&a.pitch>-0.4){const o=nf++*16;arr[o]=a.s;arr[o+1]=a.yaw;arr[o+2]=ty===1?1:0;arr[o+3]=0;arr[o+5]=arr[o+10]=arr[o+15]=1;arr[o+12]=a.x;arr[o+13]=a.y+a.bob;arr[o+14]=a.z;continue;}
    const near=d<LODA;near?PDRAW.full++:PDRAW.mid++;const sc=a.s;_e.set(a.pitch,a.yaw,a.roll,'YXZ');_q.setFromEuler(_e);_M.compose(_v.set(a.x,a.y+a.bob,a.z),_q,_s.set(sc,sc,sc));
    _H.copy(_M).multiply(_T.makeTranslation(0,1.32,0)).multiply(_R.makeRotationY(a.hy)).multiply(_R.makeRotationX(a.hpv||0)).multiply(_T.makeTranslation(0,-1.32,0));
    _FL.copy(_M).multiply(_T.makeTranslation(-0.49,1.55,0)).multiply(_R.makeRotationZ(-a.fz)).multiply(_T.makeTranslation(0.49,-1.55,0));
    _FR.copy(_M).multiply(_T.makeTranslation(0.49,1.55,0)).multiply(_R.makeRotationZ(a.fz)).multiply(_T.makeTranslation(-0.49,-1.55,0));
    for(const [k] of PARTS){if((k==='egg'&&!a.egg)||(k==='fish'&&!a.fish)||(k==='plank'&&!a.plank))continue;if(!near&&(k==='olBody'||k==='olHead'||k==='footL'||k==='footR'||k==='patchL'||k==='patchR'||k==='beak'))continue;
      putPart(k,_P.multiplyMatrices(HEADP[k]?_H:k==='flipL'?_FL:k==='flipR'?_FR:_M,PL[k]),ty);}}
  for(const [k] of PARTS){const m=IM[k],n=PN[k];m.count=n;m.visible=n>0;if(n){m.instanceMatrix.updateRange.offset=0;m.instanceMatrix.updateRange.count=n*16;m.instanceMatrix.needsUpdate=true;}}
  PDRAW.far=nf;PIMP.im.count=nf;PIMP.im.visible=nf>0;if(nf){PIMP.im.instanceMatrix.updateRange.offset=0;PIMP.im.instanceMatrix.updateRange.count=nf*16;PIMP.im.instanceMatrix.needsUpdate=true;}}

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
let capAnim='idle',capAnimT=0,capNextAnim=null,capFace='happy',capLaugh=0,capBlink=2,deckLocal=new THREE.Vector3(-14.2,3.62,2.3);const DECK0=deckLocal.clone(),DOORX=-10.6;   // where he stands at the rail, and the door he goes in by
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
const puffMat=()=>new THREE.SpriteMaterial({map:FLAKE,transparent:true,depthWrite:false,opacity:0});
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
  while(n>0){let i=-1;for(let j=0;j<BAGCAP;j++)if(!INV[j]){i=j;break;}if(i<0){actionbar('Your bag is full!');mfx('no');break;}const a=Math.min(n,64);INV[i]={id,n:a};n-=a;}drawHotbar();}
function invTake(id,n=1){for(let i=INV.length-1;i>=0&&n>0;i--){const s=INV[i];if(s&&s.id===id){const a=Math.min(n,s.n);s.n-=a;n-=a;if(!s.n)INV[i]=null;}}drawHotbar();}
const slotHTML=(s,num)=>(num?`<i class="num">${num}</i>`:'')+(s?`<img src="${ICONS[s.id]}" alt=""><b>${s.n>1?s.n:''}</b>`:'');
// the item wheel in the corner: 12 places on a dial, 9 of them hold your items; the picked one always sits in the middle of the corner
const WHL={el:[],rot:0};
function wheelBuild(){const hb=$('hotbar');hb.innerHTML='<div class="wDisc" aria-hidden="true"></div><div class="wRing"></div>';const ring=hb.querySelector('.wRing');
  for(let i=0;i<9;i++){const d=document.createElement('button');d.type='button';d.className='slot';d.style.setProperty('--a',(i*30)+'deg');d.addEventListener('click',e=>{e.stopPropagation();if(WHL.drag>8)return;audioOn();if(i===selSlot){toggleInv(true);return;}pickSlot(i);});ring.appendChild(d);WHL.el.push(d);}}
function pickSlot(i){selSlot=(i+9)%9;drawHotbar();clickSnd();const s=INV[selSlot];if(s)actionbar(ITEMS[s.id].name);}
function drawHotbar(){if(!WHL.el.length)wheelBuild();
  let want=-selSlot*30,d=((want-WHL.rot)%360+540)%360-180;WHL.rot+=d;$('hotbar').style.setProperty('--rot',WHL.rot+'deg');   // turn the short way round
  WHL.el.forEach((el,i)=>{const s=INV[i],h=slotHTML(s,i+1);if(el._h!==h){el._h=h;el.innerHTML=h;}el.classList.toggle('sel',i===selSlot);const gap=Math.min((i-selSlot+12)%12,(selSlot-i+12)%12);el.classList.toggle('far',gap>1);el.tabIndex=gap>1?-1:0;
    el.setAttribute('aria-label',(s?`${ITEMS[s.id].name}, ${s.n}`:'Empty slot')+(i===selSlot?'. Tap to open the bag':''));});
  if($('inv').classList.contains('open'))drawInv();}
// The bag: drag an item onto another slot, or tap it to pick it up and tap where it should go.
// Dropping onto the same kind of item stacks them; onto a different item swaps the two.
const BAGUI={held:-1,drag:null};
// the open bag is the same wheel, grown big: your 9 quick slots on the inside, everything else on the rings round them
function drawInv(){const g=$('invGrid'),h=$('invHot');g.innerHTML='';h.innerHTML='';const rest=BAGCAP-9,r2=rest>27?15:12,r3=rest-r2;
  for(let i=0;i<BAGCAP;i++){const s=INV[i],d=document.createElement('button');d.type='button';d.dataset.i=i;d.className='slot'+(i===selSlot?' sel':'')+(i===BAGUI.held?' held':'');d.innerHTML=slotHTML(s,i<9?i+1:0);
    const [n,k,r]=i<9?[9,i,18.6]:i<9+r2?[r2,i-9,30.6]:[r3,i-9-r2,42.6],a=(k/n)*Math.PI*2-Math.PI/2;d.style.left=(50+Math.cos(a)*r).toFixed(2)+'%';d.style.top=(50+Math.sin(a)*r).toFixed(2)+'%';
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
function wheelFrom(big){const b=$('wBig').getBoundingClientRect(),w=$('hotbar').offsetWidth||180,s=w*2/Math.max(1,b.width);return `translate(${innerWidth-(b.left+b.width/2)}px,${innerHeight-(b.top+b.height/2)}px) scale(${s.toFixed(3)}) rotate(${big?-130:-110}deg)`;}
function toggleInv(on){const el=$('inv'),was=el.classList.contains('open');on=on==null?!was:on;BAGUI.held=-1;if(on===was)return;
  if(on){toggleTasks(false);if($('map').classList.contains('open'))toggleMap(false);if($('market'))$('market').classList.remove('open');el.classList.remove('closing');el.classList.add('open');drawInv();showItem(null);const f=wheelFrom(true);whirSnd(true);mfx('zip');
    uiAnim($('wBig'),[{transform:f},{transform:'rotate(14deg) scale(1.07)',offset:0.68},{transform:'rotate(-4deg) scale(.985)',offset:0.86},{transform:'none'}],760,'cubic-bezier(.3,.1,.3,1)');}   // the corner wheel rolls out into the middle and grows
  else{const f=reduce?null:wheelFrom(false);el.classList.remove('open');if(f&&$('wBig').animate){el.classList.add('closing');whirSnd(false);uiAnim($('wBig'),[{transform:'none'},{transform:f}],420,'cubic-bezier(.5,0,.7,.5)',()=>el.classList.remove('closing'));}}}
let abT=null;function actionbar(t){const a=$('actionbar');a.textContent=t;a.style.opacity=1;clearTimeout(abT);abT=setTimeout(()=>a.style.opacity=0,1800);}
const BURSTU=(()=>{const c=document.createElement('canvas');c.width=c.height=80;burst(c.getContext('2d'),40,40,36);return c.toDataURL();})();
let QUIET=false;   // no pop-ups while a saved game is being put back
function toast(title,body,icon){if(QUIET)return;const t=document.createElement('div');t.className='toast';t.innerHTML=`<img src="${ICONS[icon]&&!/^(New (task|quest|side)|Quest |Next)/.test(title)?ICONS[icon]:/^(New |Quest |Next|The TEF Station)/.test(title)?BURSTU:ICONS.medal}" alt=""><div><b>${title}</b><span>${body}</span></div>`;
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
function taskStart(id){const t=T(id);if(t.state!=='locked')return;t.state='active';toast('New task',t.title,t.icon);drawTasks();refreshObj();if(!QUIET)taskLook(id);}
function taskDone(id){const t=T(id);if(t.state==='done')return;t.state='done';t.got=t.need;toast('Task complete!',t.title,t.icon);setTimeout(()=>toast('Did you know?',t.fact,'feather'),900);chirp(6);drawTasks();refreshObj();if(!QUIET)taskCheer(id);
  if(TASKS.every(x=>x.state==='done'))setTimeout(()=>{eMarkSet('?','#ffcf3a');eMark.visible=true;setObj('Go back and talk to the Elder');},2500);}
function drawTasks(){const L=$('taskList');L.innerHTML='';questCards(L);
  const vis=TASKS.filter(t=>t.state!=='locked');if(!vis.length){if(!L.children.length)L.innerHTML='<p class="none">No tasks yet. Someone in the colony might need your help.</p>';return;}
  vis.sort((a,b)=>(a.state==='done')-(b.state==='done')).forEach(t=>{const d=document.createElement('div');d.className='task'+(t.state==='done'?' done':'');
    const prog=t.state==='done'?t.need:t.got;d.innerHTML=`<img src="${ICONS[t.icon]}" alt=""><div><b>${t.title}${t.state==='done'?' ✔':''}</b><span>${t.desc}</span><span class="w">${t.where}</span>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t.need}" aria-valuenow="${prog}"><i style="width:${prog/t.need*100}%"></i></div><span class="n">${prog} / ${t.need}${t.stage?` · ${t.stage}`:''}</span></div>`;L.appendChild(d);});}
function toggleTasks(on){const el=$('tasks'),was=el.classList.contains('open');on=on==null?!was:on;if(on===was)return;
  if(on){toggleInv(false);if($('map').classList.contains('open'))toggleMap(false);el.classList.remove('closing');el.classList.add('open');drawTasks();boardUp();chainSnd();setTimeout(thudSnd,reduce?0:430);const B=el.querySelector('.tBoard');
    // the board drops down on its chains, bounces, and swings until it hangs still
    uiAnim(B,[{transform:'translateY(-135%) rotate(0)',easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'translateY(5%) rotate(0)',offset:0.30,easing:'ease-out'},{transform:'translateY(-7%) rotate(1.6deg)',offset:0.42,easing:'ease-in'},{transform:'translateY(1.5%) rotate(1deg)',offset:0.53,easing:'ease-in-out'},{transform:'translateY(0) rotate(-1.5deg)',offset:0.66,easing:'ease-in-out'},{transform:'rotate(.9deg)',offset:0.79,easing:'ease-in-out'},{transform:'rotate(-.4deg)',offset:0.90,easing:'ease-in-out'},{transform:'none'}],1500,'linear');}
  else{el.classList.remove('open');if(reduce)return;el.classList.add('closing');chainSnd();uiAnim(el.querySelector('.tBoard'),[{transform:'none'},{transform:'translateY(4%)',offset:0.25},{transform:'translateY(-140%)'}],430,'cubic-bezier(.5,0,.7,.4)',()=>el.classList.remove('closing'));}}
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
  o.taken=true;o.g.visible=false;invAdd(o.id);popSnd();chirp(3);puff(player.position.x,player.position.y+1.2,player.position.z,6,0.8);actionbar('+1 '+ITEMS[o.id].name);questCaught(o.id);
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
// MAP: the whole valley on one dark sheet. Roads, houses and the shore are drawn as lines, so it stays sharp at any zoom.
// Drag to move, pinch or scroll to zoom, tap to place your pointer. The task list sits beside it.
// ======================================================================
const MAPB={x0:-252,x1:-14,z0:-116,z1:102,s:3};let mapUnlocked=false,mapBase=null,mapT=null;
function drawMapBase(){const S=MAPB.s,W=(MAPB.x1-MAPB.x0)*S,H=(MAPB.z1-MAPB.z0)*S,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),img=x.createImageData(W,H),d=img.data;
  // heights once per block, then every pixel reads the grid (quick, even on a tablet)
  const gx0=MAPB.x0-2,gz0=MAPB.z0-2,gw=MAPB.x1-MAPB.x0+4,gh=MAPB.z1-MAPB.z0+4,G=new Float32Array(gw*gh);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)G[j*gw+i]=gH(gx0+i+0.5,gz0+j+0.5);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const wx=MAPB.x0+(i+0.5)/S,wz=MAPB.z0+(j+0.5)/S,bi=Math.floor(wx-gx0),bj=Math.floor(wz-gz0),h=G[bj*gw+bi],gi=Math.floor(wx-GX0),gj=Math.floor(wz-GZ0),m=gi>=0&&gj>=0&&gi<NX&&gj<NZ?MAT[gj*NX+gi]:0;
    let c,k=1;if(h<-30.65){const near=G[bj*gw+bi-1]>-30.65||G[bj*gw+bi+1]>-30.65||G[(bj-1)*gw+bi]>-30.65||G[(bj+1)*gw+bi]>-30.65;c=near?[150,176,190]:[104,132,148];}
    else if(m===1)c=[92,120,138];else if(m===4)c=[126,135,145];else{const e=Math.max(0,Math.min(1,(h+30)/34));c=[33+e*34,38+e*35,45+e*38];k=Math.max(0.72,Math.min(1.34,1+(G[(bj-1)*gw+bi-1]-h)*0.09));}
    const o=(j*W+i)*4;d[o]=c[0]*k;d[o+1]=c[1]*k;d[o+2]=c[2]*k;d[o+3]=255;}
  x.putImageData(img,0,0);return cv;}
// house markers: every home you can walk into
const HOMES=ROOMS.filter(R=>R.kind==='igloo'||R.kind==='cabin'||R.kind==='block');
// the ground, roads and buildings, drawn in world units (the caller has already moved, turned and scaled the paper)
function drawMapWorld(x,z){x.imageSmoothingEnabled=true;x.drawImage(mapBase,MAPB.x0,MAPB.z0,MAPB.x1-MAPB.x0,MAPB.z1-MAPB.z0);x.lineJoin=x.lineCap='round';
  for(const [w,c] of[[3.7,'#12161b'],[2.4,'#a3adb8']]){x.lineWidth=w;x.strokeStyle=c;x.beginPath();for(const r of ROADS){x.moveTo(r.pts[0][0],r.pts[0][1]);x.lineTo(r.pts[1][0],r.pts[1][1]);x.lineTo(r.pts[2][0],r.pts[2][1]);}
    x.moveTo(FPATH[0][0],FPATH[0][1]);for(const p of FPATH)x.lineTo(p[0],p[1]);x.stroke();}
  x.lineWidth=0.55;x.strokeStyle='#12161b';x.fillStyle='#717c88';
  for(const R of ROOMS){if(R.kind==='cave')continue;if(R.shape==='circle'){x.beginPath();x.arc(R.x,R.z,R.ring||R.ri||3,0,7);x.fill();x.stroke();}else{x.save();x.translate(R.x,R.z);x.rotate(-R.rot);x.fillRect(-R.hw,-R.hd,R.hw*2,R.hd*2);x.strokeRect(-R.hw,-R.hd,R.hw*2,R.hd*2);x.restore();}}
  x.fillStyle='#8a94a0';for(const s of STALLS)x.fillRect(s.x-1.5,s.z-1.5,3,3);}
function mapGlyph(x,u,v,m,r,now){if(m.hi){x.strokeStyle='#ffd94a';x.lineWidth=2;x.globalAlpha=0.8-0.5*((now*0.9)%1);x.beginPath();x.arc(u,v,r+2+((now*0.9)%1)*r*0.9,0,7);x.stroke();x.globalAlpha=1;}
  if(m.hi){burst(x,u,v,r*1.3,Math.sin(now*2)*0.16);return;}   // your goal
  x.fillStyle='#0c0f13';x.beginPath();x.arc(u,v,r,0,7);x.fill();x.lineWidth=1.6;x.strokeStyle=m.hi?'#0c0f13':'#e9edf2';x.stroke();
  if(pict(x,PLACEI[m.n],u,v,r/12.5))return;x.fillStyle='#ffffff';x.font=`700 ${Math.round(r*1.25)}px "Pixelify Sans",monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(m.g,u,v+1);}
function drawHouseIcon(x,u,v,kind,sc=1){x.save();x.translate(u,v);x.scale(sc,sc);x.fillStyle='#0c0f13';x.beginPath();x.arc(0,0,8.5,0,7);x.fill();x.fillStyle='#dfe5ec';x.beginPath();
  if(kind==='igloo'){x.arc(0,3,5.5,Math.PI,0);x.fill();x.fillStyle='#0c0f13';x.beginPath();x.arc(0,3,2,Math.PI,0);x.fill();}
  else{x.moveTo(-6,0);x.lineTo(0,-5.5);x.lineTo(6,0);x.lineTo(4,0);x.lineTo(4,4.5);x.lineTo(-4,4.5);x.lineTo(-4,0);x.fill();x.fillStyle='#0c0f13';x.fillRect(-1.2,1.2,2.4,3.3);}x.restore();}
function drawMe(x,u,v,ang,s){x.save();x.translate(u,v);x.rotate(ang);x.scale(s,s);x.fillStyle='#0c0f13';x.beginPath();x.moveTo(0,12);x.lineTo(-9,-8);x.lineTo(0,-3.5);x.lineTo(9,-8);x.closePath();x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(0,9);x.lineTo(-6,-5);x.lineTo(0,-1.5);x.lineTo(6,-5);x.closePath();x.fill();x.restore();}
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
// ---------- the big map: MV is where you are looking (cx, cz) and how close (z: pixels for one block) ----------
const MV={cx:-120,cz:0,z:5,tz:5,raf:0,last:0,ptr:new Map(),moved:0,pinch:0,ani:null};
const mapFit=()=>{const r=$('mapCv').getBoundingClientRect();return {w:$('mapCv').offsetWidth||r.width||600,h:$('mapCv').offsetHeight||r.height||400};};
const mapMin=()=>{const {w,h}=mapFit();return Math.max(w/(MAPB.x1-MAPB.x0),h/(MAPB.z1-MAPB.z0));},MAPMAX=16;
function mapClamp(){const {w,h}=mapFit();MV.z=Math.max(mapMin(),Math.min(MAPMAX,MV.z));const hw=w/2/MV.z,hh=h/2/MV.z;MV.cx=Math.max(MAPB.x0+hw,Math.min(MAPB.x1-hw,MV.cx));MV.cz=Math.max(MAPB.z0+hh,Math.min(MAPB.z1-hh,MV.cz));}
const mapS=(wx,wz)=>{const {w,h}=mapFit();return [w/2+(wx-MV.cx)*MV.z,h/2+(wz-MV.cz)*MV.z];};
function drawMap(){const cv=$('mapCv');if(!$('map').classList.contains('open'))return;if(!mapBase)mapBase=drawMapBase();const {w,h}=mapFit(),dpr=Math.min(2,devicePixelRatio||1),W=Math.round(w*dpr),H=Math.round(h*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  const x=cv.getContext('2d'),now=performance.now()/1000;x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#1d2229';x.fillRect(0,0,w,h);
  x.save();x.translate(w/2,h/2);x.scale(MV.z,MV.z);x.translate(-MV.cx,-MV.cz);drawMapWorld(x,MV.z);x.restore();
  const P0=player.position,[pu,pv]=mapS(P0.x,P0.z);
  // the way to your pointers
  x.setLineDash([7,7]);x.lineDashOffset=-now*14;x.lineWidth=3;x.strokeStyle='#ff4d6d';for(const pn of PINS){const q=pinPos(pn),[u,v]=mapS(q[0],q[1]);x.beginPath();x.moveTo(pu,pv);x.lineTo(u,v);x.stroke();}x.setLineDash([]);
  if(MV.z>4.2)for(const R of HOMES){const [u,v]=mapS(R.x,R.z);drawHouseIcon(x,u,v,R.kind,1);}
  for(const o of liveTrash()){const [u,v]=mapS(o.g.position.x,o.g.position.z);x.fillStyle='#0c0f13';x.beginPath();x.arc(u,v,5,0,7);x.fill();x.fillStyle=TRASHC[o.id]||'#fff';x.beginPath();x.arc(u,v,3.4,0,7);x.fill();}
  mapHits.length=0;const marks=mapMarks().sort((a,b)=>(a.hi?1:0)-(b.hi?1:0)),boxes=[];
  for(const m of marks){const [u,v]=mapS(m.p[0],m.p[1]);mapHits.push({m,u,v});mapGlyph(x,u,v,m,11,now);}
  // names: the ones that matter first, and never one on top of another
  x.font='700 13px "Pixelify Sans",monospace';x.letterSpacing='.3px';x.textBaseline='middle';x.textAlign='left';
  for(const m of [...marks].reverse()){if(!m.hi&&MV.z<5.4)continue;const [u,v]=mapS(m.p[0],m.p[1]);if(u<4||v<4||u>w-4||v>h-4)continue;const tw=x.measureText(m.n).width+10,lx=u+15+tw>w?u-15-tw:u+15,b=[lx,v-9,lx+tw,v+9];if(boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]))continue;boxes.push(b);
    x.fillStyle='rgba(8,10,14,.78)';x.fillRect(lx,v-9,tw,18);x.fillStyle=m.hi?'#ffd94a':'#eef2f6';x.fillText(m.n,lx+5,v+1);}
  for(const pn of PINS){const q=pinPos(pn),[u,v]=mapS(q[0],q[1]);drawPinIcon(x,u,v+2,1.35);}
  drawMe(x,pu,pv,-player.rotation.y,1.35);}
function mapLoop(t){if(!$('map').classList.contains('open')){MV.raf=0;return;}const dt=Math.min(0.06,(t-MV.last)/1000);
  if(MV.ani){const a=MV.ani;a.t+=dt;const k=ease(Math.min(1,a.t/a.d));MV.z=Math.exp(Math.log(a.z0)+(Math.log(a.z1)-Math.log(a.z0))*k);MV.cx=a.x0+(a.x1-a.x0)*k;MV.cz=a.c0+(a.c1-a.c0)*k;mapClamp();if(a.t>=a.d)MV.ani=null;MV.last=t;drawMap();}
  else if(t-MV.last>(LITE?66:33)){MV.last=t;drawMap();}
  MV.raf=requestAnimationFrame(mapLoop);}
function mapGo(x,z,zoom,d){MV.ani={t:0,d:reduce?0.01:d||0.5,x0:MV.cx,c0:MV.cz,z0:MV.z,x1:x,c1:z,z1:Math.max(mapMin(),Math.min(MAPMAX,zoom||MV.z))};}
function toggleMap(on){const el=$('map'),was=el.classList.contains('open');on=on==null?!was:on;if(on&&!mapUnlocked)return;if(on===was)return;
  if(on){mfx('zoom');toggleInv(false);toggleTasks(false);el.classList.remove('closing');el.classList.add('open');const p=player.position;
    // the little square flies up and becomes the big map, while the view pulls back from where you stand
    MV.cx=p.x;MV.cz=p.z;MV.z=MAPMAX;MV.ani=null;mapClamp();drawMap();drawPinList();drawGmSide();$('gmClock').textContent=dayPart(dayHour())+' '+hhmm(Math.floor(dayHour()*6)/6);$('gmPeb').textContent=ECO.peb+' pebbles';
    mapFly(true);const go=()=>{if(!el.classList.contains('open'))return;mapGo(p.x,p.z,mapMin()*1.55,1.0);MV.last=0;cancelAnimationFrame(MV.raf);MV.raf=requestAnimationFrame(mapLoop);};if(reduce)go();else setTimeout(go,460);}
  else{el.classList.remove('open');if(reduce)return;el.classList.add('closing');mapFly(false,()=>el.classList.remove('closing'));}}
// the picture that flies between the minimap's square and the big map
function mapFly(open,done){if(reduce){done&&done();return;}const r=$('mini').getBoundingClientRect(),b=$('gmMap').getBoundingClientRect();if(r.width<10||b.width<10){done&&done();return;}
  const c=document.createElement('canvas'),src=$('miniCv');c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0);c.className='mapFly';const S=Math.max(b.width,b.height);Object.assign(c.style,{left:'0',top:'0',width:S+'px',height:S+'px',transformOrigin:'0 0'});document.body.appendChild(c);
  const small=`translate(${r.left}px,${r.top}px) scale(${r.width/S})`,big=`translate(${b.left+b.width/2-S/2}px,${b.top+b.height/2-S/2}px) scale(1)`,gs=`translate(${r.left-b.left}px,${r.top-b.top}px) scale(${r.width/b.width},${r.width/b.height})`;whooshSnd();
  const end=()=>{c.remove();done&&done();};
  if(open){uiAnim(c,[{transform:small,opacity:1},{transform:`translate(${r.left-6}px,${r.top-6}px) scale(${(r.width+12)/S})`,opacity:1,offset:0.12},{transform:big,opacity:1,offset:0.72},{transform:big,opacity:0}],820,'cubic-bezier(.45,0,.2,1)',end);uiAnim($('gm'),[{opacity:0},{opacity:0,offset:0.55},{opacity:1}],820,'linear');}
  else{uiAnim(c,[{transform:big,opacity:0.2},{transform:small,opacity:1}],420,'cubic-bezier(.45,0,.3,1)',end);uiAnim($('gm'),[{opacity:1},{opacity:0}],200,'linear');}}
// a sheet that is closing stays visible for a moment while it moves away
function sheetOut(el,ms){if(reduce)return;el.classList.add('closing');setTimeout(()=>el.classList.remove('closing'),ms);}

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
  if(i>=0){PINS.splice(i,1);actionbar('Pointer removed');}else{if(PINS.length>=MAXPINS)PINS.shift();PINS.push(pn);actionbar('Pointer: '+pn.n);popSnd();}drawMap();drawPinList();}
function drawPinList(){const L=$('pinList');L.innerHTML='';
  PINS.forEach((pn,i)=>{const b=document.createElement('button');b.type='button';b.className='gmPin';const P0=player.position,q=pinPos(pn);
    b.innerHTML=`<i></i>${placeImg(pn.n)}<span>${esc(pn.n)}</span><em>${Math.round(Math.hypot(q[0]-P0.x,q[1]-P0.z))} m</em><u aria-hidden="true">\u2715</u>`;b.setAttribute('aria-label','Remove pointer '+pn.n);
    b.addEventListener('click',e=>{e.stopPropagation();PINS.splice(i,1);drawPinList();});L.appendChild(b);});}
// the task list beside the map: tap one to see where it is
function taskSpot(id){return id==='pond'?[POND.x,POND.z]:id==='shore'?[edgeX(58)+2,58]:NPC[id]?[NPC[id].g.position.x,NPC[id].g.position.z]:null;}
function drawGmSide(){const L=$('gmList');L.innerHTML='';const add=(t,sub,k,n,p,cls)=>{const b=document.createElement('button');b.type='button';b.className='gmTask'+(cls||'');b.innerHTML=`<b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:''}${n?`<i><u style="width:${Math.min(100,k/n*100)}%"></u></i><em>${k} / ${n}</em>`:''}`;
    b.addEventListener('click',e=>{e.stopPropagation();if(p){mapGo(p[0],p[1],Math.max(8,MV.z),0.6);}});L.appendChild(b);};
  for(const a of QST.act){const q=qById(a.id),m=questMarks().find(m=>m.n===q.title);add(q.title,aDone(a)?'Go back to the TEF Station':stepText(q,a),Math.min(a.step,q.steps.length),q.steps.length,m?m.p:[QK.x,QK.z]);}
  for(const t of TASKS.filter(t=>t.state==='active'))add(t.title,t.where,t.got,t.need,taskSpot(t.id));
  if(!L.children.length)add($('obj').textContent||'Explore the valley','',0,0,(mapMarks().find(m=>m.hi)||{}).p||null);}
// dragging, pinching, scrolling and tapping the big map
{const cv=$('mapCv'),at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  const zoomAt=(u,v,k)=>{const {w,h}=mapFit(),wx=MV.cx+(u-w/2)/MV.z,wz=MV.cz+(v-h/2)/MV.z;MV.ani=null;MV.z=Math.max(mapMin(),Math.min(MAPMAX,MV.z*k));MV.cx=wx-(u-w/2)/MV.z;MV.cz=wz-(v-h/2)/MV.z;mapClamp();drawMap();};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(err){}MV.ptr.set(e.pointerId,at(e));if(MV.ptr.size===1)MV.moved=0;else MV.moved=99;MV.pinch=0;});
  cv.addEventListener('pointermove',e=>{const a=MV.ptr.get(e.pointerId);if(!a)return;const b=at(e);
    if(MV.ptr.size===1){MV.moved+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(MV.moved>7){MV.ani=null;MV.cx-=(b[0]-a[0])/MV.z;MV.cz-=(b[1]-a[1])/MV.z;mapClamp();drawMap();}MV.ptr.set(e.pointerId,b);}
    else{MV.ptr.set(e.pointerId,b);const [p,q]=[...MV.ptr.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(MV.pinch)zoomAt((p[0]+q[0])/2,(p[1]+q[1])/2,d/MV.pinch);MV.pinch=d;}});
  const up=e=>{const a=MV.ptr.get(e.pointerId);if(!a)return;MV.ptr.delete(e.pointerId);MV.pinch=0;if(e.type==='pointerup'&&MV.moved<=7&&MV.ptr.size===0)mapTap(a[0],a[1]);};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();const [u,v]=at(e);zoomAt(u,v,Math.exp(-e.deltaY*0.0016));},{passive:false});
  $('gmZoom').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const p=player.position;if(b.dataset.z==='me')mapGo(p.x,p.z,Math.max(MV.z,8));else mapGo(MV.cx,MV.cz,MV.z*(b.dataset.z==='1'?1.6:1/1.6),0.25);});
  addEventListener('keydown',e=>{if(!$('map').classList.contains('open'))return;if(e.key==='+'||e.key==='=')mapGo(MV.cx,MV.cz,MV.z*1.6,0.25);else if(e.key==='-')mapGo(MV.cx,MV.cz,MV.z/1.6,0.25);});}
// a tap places your pointer; tapping a place, or the pointer itself, picks that one
function mapTap(u,v){let best=null,bd=20;for(const h of mapHits){const d=Math.hypot(h.u-u,h.v-v);if(d<bd){bd=d;best=h;}}
  if(best){setPin({key:'mark',n:best.m.n,p:best.m.p});return;}
  const c=PINS.find(p=>p.key==='custom');if(c){const [cu,cv2]=mapS(c.p[0],c.p[1]);if(Math.hypot(u-cu,v-cv2+14)<18){setPin(c);return;}PINS.splice(PINS.indexOf(c),1);}
  const {w,h}=mapFit();setPin({key:'custom',n:'Your pointer',p:[MV.cx+(u-w/2)/MV.z,MV.cz+(v-h/2)/MV.z]});}
// tall light beams over pinned places, so you can find them in the world too
const BEAMS=[...Array(MAXPINS)].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,70,10,1,true),new THREE.MeshBasicMaterial({color:0xff2d55,transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;m.renderOrder=5;scene.add(m);return m;});
function updatePins(){const P0=player.position;BEAMS.forEach((b,i)=>{const pn=PINS[i];b.visible=!!pn&&chapter==='free';if(!pn)return;const q=pinPos(pn);b.position.set(q[0],groundY(q[0],q[1])+35,q[1]);});
  // walking up to your own pin clears it, like a waypoint
  for(let i=PINS.length-1;i>=0;i--){const pn=PINS[i];if(pn.key!=='custom')continue;if(Math.hypot(pn.p[0]-P0.x,pn.p[1]-P0.z)<5){PINS.splice(i,1);actionbar('You reached your pointer');chirp(3);}}}
let miniT=0;
// the minimap: a square sheet that turns with the camera, so "up" is always the way you are looking
function drawMini(){const cv=$('miniCv');if(!mapBase)mapBase=drawMapBase();const x=cv.getContext('2d'),S=cv.width,R=S/2,P0=player.position,z=R/38,now=performance.now()/1000;
  const a=camMode==='chase'?camYaw:player.rotation.y,th=-Math.PI/2-Math.atan2(Math.cos(a),Math.sin(a)),c=Math.cos(th),sn=Math.sin(th);
  const to=(wx,wz)=>{const dx=(wx-P0.x)*z,dy=(wz-P0.z)*z;return [dx*c-dy*sn,dx*sn+dy*c];},E=R-20,out=(u,v)=>Math.max(Math.abs(u),Math.abs(v));
  x.setTransform(1,0,0,1,0,0);x.fillStyle='#1d2229';x.fillRect(0,0,S,S);
  x.save();x.translate(R,R);x.rotate(th);x.scale(z,z);x.translate(-P0.x,-P0.z);drawMapWorld(x,z);x.restore();
  let near=null,nd=1e9;x.setLineDash([11,10]);x.lineWidth=5;x.strokeStyle='#ff4d6d';for(const pn of PINS){const q=pinPos(pn),[u,v]=to(q[0],q[1]);x.beginPath();x.moveTo(R,R);x.lineTo(R+u,R+v);x.stroke();const wd=Math.hypot(q[0]-P0.x,q[1]-P0.z);if(wd<nd){nd=wd;near=pn;}}x.setLineDash([]);
  for(const H of HOMES){const [u,v]=to(H.x,H.z);if(out(u,v)>R)continue;drawHouseIcon(x,R+u,R+v,H.kind,1.5);}
  for(const o of liveTrash()){const [u,v]=to(o.g.position.x,o.g.position.z);if(out(u,v)>R)continue;x.fillStyle='#0c0f13';x.beginPath();x.arc(R+u,R+v,8,0,7);x.fill();x.fillStyle=TRASHC[o.id]||'#fff';x.beginPath();x.arc(R+u,R+v,5.5,0,7);x.fill();}
  // places with something to do stay on the edge when they are far away
  for(const m of mapMarks().sort((p,q)=>(p.hi?1:0)-(q.hi?1:0))){const [u,v]=to(m.p[0],m.p[1]),d=out(u,v);if(d>E&&!m.hi)continue;const k=d>E?E/d:1;mapGlyph(x,R+u*k,R+v*k,m,15,now);}
  for(const pn of PINS){const q=pinPos(pn),[u,v]=to(q[0],q[1]),d=out(u,v),k=d>E-8?(E-8)/d:1;drawPinIcon(x,R+u*k,R+v*k+10,1.9);}
  {const nu=sn,nv=-c,k=E/out(nu,nv);x.fillStyle='#0c0f13';x.beginPath();x.arc(R+nu*k,R+nv*k,14,0,7);x.fill();x.fillStyle='#fff';x.font='700 20px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText('N',R+nu*k,R+nv*k+1);}
  const fy=player.rotation.y,fu=Math.sin(fy),fv=Math.cos(fy),au=fu*c-fv*sn,av=fu*sn+fv*c;drawMe(x,R,R,Math.atan2(av,au)-Math.PI/2,1.9);
  $('miniPin').textContent=near?`${near.n} \u00b7 ${Math.round(nd)} m`:'';$('miniPin').style.display=near?'block':'none';}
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
function setObj(t){const o=$('obj');if(o.textContent===t)return;o.textContent=t;boardDrop();}   // a new task: the board drops down for a few seconds (p79_hud)
function swapMark(c,ch,col){if(c.mark)c.g.remove(c.mark);c.mark=ch?emote(ch,col):null;if(c.mark){c.mark.position.y=c.markY||1.9;c.mark.scale.set(0.7,0.7,1);c.g.add(c.mark);}}
const STARS=[];for(let i=0;i<3;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glyph('\u2605','#ffd21f',false),depthTest:false,transparent:true}));sp.scale.set(0.45,0.45,1);sp.visible=false;sp.renderOrder=10;scene.add(sp);STARS.push(sp);}
// (the film look is part of the shaders now, see p15_light: the browser has no extra full-screen filter to run)
let flashB=0;
function setEyes(l,r){const L=Math.max(0,Math.min(1,l)),Rr=Math.max(0,Math.min(1,r));
  $('eL').setAttribute('ry',(L*78).toFixed(1));$('eL').setAttribute('rx',(26+L*44).toFixed(1));$('eR').setAttribute('ry',(Rr*78).toFixed(1));$('eR').setAttribute('rx',(26+Rr*44).toFixed(1));
  $('eyes').style.display=L>=1&&Rr>=1?'none':'block';const b=(1-(L+Rr)/2)*6;$('c').style.filter=b>0.05?`blur(${b.toFixed(1)}px)`:'';}
function bars(on){document.body.classList.toggle('cine',on);}
function fade(to,ms=400){const f=$('fade');f.style.transition=`opacity ${ms}ms`;f.style.opacity=to;}
function flash(on){const f=$('flash');f.style.transition=on?'opacity .18s':'opacity 1.6s';f.style.opacity=on?1:0;}
function areaTitle(t,sub){const a=$('area');a.querySelector('b').textContent=t;a.querySelector('span').textContent=sub;a.classList.remove('show');void a.offsetWidth;a.classList.add('show');}
let capT2=null;function caption(t,ms=3600){const c=$('caption');c.textContent=t||'';c.style.opacity=t?1:0;clearTimeout(capT2);if(t)capT2=setTimeout(()=>c.style.opacity=0,ms);}
function rumbleSnd(len=1.8,vol=0.18){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(38,t);o.frequency.linearRampToValueAtTime(24,t+len);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.2);g.gain.exponentialRampToValueAtTime(0.0001,t+len);o.connect(g).connect(acOut());o.start(t);o.stop(t+len+0.1);}catch(e){}}
function windSnd(len=8){if(!ac)return;try{const t=ac.currentTime,n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;
  const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(400,t);f.frequency.linearRampToValueAtTime(900,t+len);f.Q.value=0.8;const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.14,t+len*0.7);g.gain.exponentialRampToValueAtTime(0.0001,t+len);
  n.connect(f).connect(g).connect(acOut());n.start(t);n.stop(t+len);}catch(e){}}
let tipT=null,tipQ='';function tip(t){if(cut){tipQ=t;return;}$('tip').classList.add('on');   // never over a story scene: it waits until the scene is over
  const e=$('tip');e.textContent=t;e.style.opacity=1;clearTimeout(tipT);tipT=setTimeout(()=>{e.style.opacity=0;e.classList.remove('on');},Math.max(2600,1200+t.length*55));}
let cut=null;
// Scenes you should see once: the storm, the valley, and saving the chicks have no Skip button the first time. After that it is back.
const SKIPLOCK=true,cutSeen=k=>store.get('ev_seen_'+k)==='1';
function runCut(steps,done,key,score){shotReset();clipStop();for(const s of steps)if(s.clip)clipLoad(s.clip);const lock=SKIPLOCK&&!!key&&!cutSeen(key);cut={steps,i:0,t:0,lock,score,done:()=>{if(key)store.set('ev_seen_'+key,'1');done&&done();}};steps[0].start&&steps[0].start.call(steps[0]);}
function skipCut(){if(!cut||dOpen||cut.lock)return;clipStop();FILM.skip=true;const a=ac;ac=null;const c0=cut;try{let n=0;while(cut&&cut===c0&&n++<200){const st=cut.steps[cut.i];if(st.until){if(st.skip)st.skip();else break;}tickCut(Math.max(1e-4,(st.dur||0)-cut.t+1e-4));}}finally{ac=a;}}
$('skip').addEventListener('click',e=>{e.stopPropagation();skipCut();$('c').focus();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cut&&!dOpen)skipCut();});
function tickCut(dt){$('skip').classList.toggle('on',!!cut&&!dOpen&&!cut.lock);if(!cut)return;const st=cut.steps[cut.i];if(st.clip&&cut.t===0)clipPlay(st);cut.t=clipTime(cut.t+dt);st.update&&st.update.call(st,cut.t,dt);
  if(CLIP.st===st&&!CLIP.hold?CLIP.end:(st.dur!=null&&cut.t>=st.dur)||(st.until&&st.until())){cut.i++;cut.t=0;shotReset();clipNext(cut.steps[cut.i]);if(cut.i>=cut.steps.length){const d=cut.done;cut=null;d&&d();}else{const n=cut.steps[cut.i];n.start&&n.start.call(n);}}}
// ======================================================================
// THE FILM LOOK: what makes the story scenes feel like a film, and only them. The light is set up for each shot, the picture is graded,
// bright things glow, and big moments have big sounds. Options > Film look switches the picture off, Sound effects turns the sounds down.
// FLOOK: the lights. si/hi/ri = sun, sky light, rim. cov = clouds, gk = glow round the sun. ex/warm/sat = exposure, warmth, colour. v = where the light pulls the eye [x, y, size, strength].
// sun: [how far right of the lens the sun stands, how high] (degrees); without it the sun stands at dir. from: the light comes from this side of the lens
// ======================================================================
const FLOOK=(()=>{const C=h=>new THREE.Color(h),V=(x,y,z)=>new THREE.Vector3(x,y,z).normalize(),L=o=>{for(const k of['sunC','sky','gnd','rim','fog','top','bot','glow'])o[k]=C(o[k]);if(o.dir)o.dir=V(...o.dir);return o;};
  const gold={sunC:0xffbd8a,si:.78,dir:[.86,.30,.42],sky:0x7f9ae8,gnd:0x5f6aa8,hi:.52,rim:0xffb27a,ri:.30,fog:0xc9a0a4,fn:25,ff:420,top:0x2b4a86,bot:0xffb27c,glow:0xff8a4a,gk:1,cov:.45,ex:.62,warm:.4,sat:.96,v:[.5,.5,.8,.6]};
  const cold={sunC:0xffe2c4,si:.8,dir:[.5,.35,-.7],sky:0x7a98cc,gnd:0x3f5482,hi:.50,rim:0xffffff,ri:.55,fog:0x86a3cc,fn:18,ff:260,top:0x1c3a70,bot:0xa9c2e4,glow:0xffffff,gk:0,cov:.55,ex:.64,warm:.1,sat:.86,v:[.5,.5,.75,.6]};
  const storm={sunC:0x9fb4d0,si:.45,dir:[.3,.9,.3],sky:0x6d84a6,gnd:0x3b4a62,hi:0.64,rim:0xa8c4e8,ri:.5,fog:0x7f93aa,fn:0,ff:0,top:0x3a4a60,bot:0x7f92a8,glow:0x808080,gk:0,cov:1,ex:.60,warm:0,sat:.74,v:[.5,.55,.72,.7]};
  return {sunset:L({...gold,sun:[17,7],from:-62,si:.80,hi:.46,fog:0xd89a86,ff:380,cov:.42,ex:.86,warm:.4,sat:1,v:[.5,.5,.85,.5]}),
    farewell:L({...gold,sun:[-24,17],from:-58,si:.60,hi:.40,sky:0x9c8fd0,fog:0xe09a80,ff:380,top:0x80628a,bot:0xffa066,glow:0xff8a44,cov:.56,ex:.92,warm:.3,sat:1,v:[.5,.5,.85,.5]}),
    gold:L({...gold}),reveal:L({...gold,dir:[-.75,.30,.45],si:.85,ex:.56,v:[.48,.55,.85,.55]}),cave:L({...gold,si:.5,hi:.18,fn:4,ff:60,fog:0xffd9b0,bot:0xffd9b0,top:0xe8b48c,ex:1.05,v:[.5,.5,.72,.6]}),
    cold:L({...cold}),storm:L({...storm}),dusk:L({...gold,sunC:0xff7f58,si:.75,dir:[-.9,.30,.3],sky:0x5a6cc0,gnd:0x3a3f74,hi:.50,rim:0x86a0ff,ri:.4,fog:0x8d6f9c,fn:20,ff:420,top:0x172a5e,bot:0xe07d78,glow:0xff6a4a,cov:.5,ex:.80,warm:.2}),
    noir:L({...cold,sunC:0x7f9cd8,si:.34,dir:[-.4,.5,-.8],sky:0x3a5290,gnd:0x1a2444,hi:.34,rim:0x9ab4ff,ri:.6,fog:0x2a3a5c,fn:14,ff:190,top:0x0a1430,bot:0x3a4f7c,cov:.8,ex:.95,warm:0,sat:.8,v:[.5,.5,.62,.8]}),
    grade:{ex:.78,warm:.15,sat:.94,v:[.5,.5,.8,.55]},night:{ex:1.25,warm:.1,sat:.88,v:[.5,.5,.75,.6]}};})();
// which light each scene has: [step, light, seconds to change (0 = on the cut)]
const FPLAN={intro:[[0,'sunset',0]],dock:[[0,'farewell',0],[3,'storm',3.2]],arch:[[0,'cave',0],[1,'cold',0],[3,'reveal',0]],slide:[[0,'gold',0]],igloo:[[0,'grade',0]],crack:[[0,'grade',0],[10,'dusk',2.5],[17,'cold',0]],top:[[0,'cold',0]],bear:[[0,'cold',0],[1,'noir',0],[8,'cold',0]],night:[[0,'night',0]],bed:[[0,'night',0]],wave:[[0,'gold',0]]};
// the sounds: [step, seconds into it, sound, how loud]. hush: the music holds its breath for that many seconds
const FCUES={intro:[[0,.2,'swell',.55],[0,.5,'boom',.45]],
  dock:[[0,.3,'swell',.45],[3,.2,'gust',.55],[3,1.2,'braam',.75],[4,.1,'boom',.5],[4,1.8,'heart',.5],[5,.1,'heart',.7],[6,.2,'riser',.55],[6,2.75,'hush',.9],[7,.05,'slam',.8],[8,1.6,'boom',.65],[8,2.7,'heart',.6],[9,.1,'gust',.6],[9,.2,'whoosh',.7]],
  arch:[[0,.4,'swell',.4],[0,3.4,'riser',.35],[1,.02,'whoosh',.6],[1,.1,'boom',.5],[2,.9,'hush',1.3],[3,.05,'boom',.95],[3,.15,'swell',.7],[13,.1,'swell',.5]],
  slide:[[1,.2,'heart',.45],[2,.1,'whoosh',.7],[2,.2,'boom',.45]],igloo:[[2,.1,'dread',.5]],
  night:[[5,.1,'dread',.6]],crack:[[8,.1,'dread',.7],[10,.05,'slam',.8],[10,1.2,'crackle',.7],[12,.1,'heart',.6],[14,.05,'crackle',.9],[14,.6,'riser',.5],[15,.55,'hush',.85],[15,1.55,'slam',1.1],[16,.4,'heart',.6],[24,.1,'whoosh',.5]],
  top:[[1,.1,'heart',.4]],bear:[[1,.2,'dread',.9],[1,2.6,'braam',.6]]};
const FSND={b:{},on:[],asked:false};
function filmLoad(){if(FSND.asked||!ac)return;FSND.asked=true;for(const k of['boom','slam','braam','riser','whoosh','heart','crackle','gust','swell','dread'])fetch(`audio/film/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ac.decodeAudioData(b,q=>{FSND.b[k]=q;},()=>{})).catch(()=>{});}
function filmSnd(k,v){const b=FSND.b[k];if(!b||!sndOK())return;try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=v;s.connect(g).connect(acOut());s.start();const o={s,g};FSND.on.push(o);s.onended=()=>{FSND.on=FSND.on.filter(q=>q!==o);};}catch(e){}}
function filmHush(){for(const o of FSND.on)try{o.g.gain.setTargetAtTime(0,ac.currentTime,.12);o.s.stop(ac.currentTime+.8);}catch(e){}FILM.hush=0;}   // the scene was skipped
const FILM={g:0,k:'',n:'',from:null,cur:null,t:0,d:0,key:'',step:-1,done:null,hush:0,was:false,skip:false,base:null,el:null,x:null,dir:new THREE.Vector3(0,1,0)};
const FN=['si','hi','ri','fn','ff','gk','cov','ex','warm','sat'],FC=['sunC','sky','gnd','rim','fog','top','bot','glow'];
function filmScene(){if(stage==='intro')return INT.ph?'intro':'';return cut&&stage==='play'&&camMode==='cut'?cut.score||'grade':'';}
// where the sun stands for this shot, seen from the lens
function filmAim(L,o){if(!L.sun){o.dir=L.dir.clone();o.sunAt=L.dir.clone().setY(Math.max(.02,L.dir.y*.35)).normalize();return;}
  const v=camCut.look.clone().sub(camCut.pos),a=Math.atan2(v.x,v.z),D=Math.PI/180,at=(t,e)=>new THREE.Vector3(Math.sin(a-t*D)*Math.cos(e*D),Math.sin(e*D),Math.cos(a-t*D)*Math.cos(e*D));o.sunAt=at(L.sun[0],L.sun[1]);o.dir=at(L.from||L.sun[0],24);}
function filmTick(dt){const F=FILM,key=filmScene(),i=stage==='intro'?0:cut?cut.i:-1,t=stage==='intro'?INT.t:cut?cut.t:0;
  // sounds
  if(key){if(F.key!==key||i<F.step)F.done=new Set();F.key=key;filmLoad();
    for(const [n,c] of (FCUES[key]||[]).entries())if(c[0]===i&&t>=c[1]&&!F.done.has(n)&&!(stage==='intro'&&INT.ph!=='ext')){F.done.add(n);if(t-c[1]<.6){if(c[2]==='hush')F.hush=performance.now()+c[3]*1000;else filmSnd(c[2],c[3]);}}}
  if(F.skip){F.skip=false;filmHush();}
  // picture
  const on=key&&SET.film,night=NIGHT.k>.6;let n='';
  if(on){n='grade';let sec=0;for(const p of FPLAN[key]||[])if(i>=p[0]){n=p[1];sec=p[2];}
    if(FLOOK[n].si!=null&&night&&n!=='noir')n='night';if(curRoom&&stage==='play'&&FLOOK[n].si!=null)n='grade';
    const L=FLOOK[n],shot=key+i,room=stage==='intro'&&INT.ph==='in';
    if(n!==F.n||L.sun&&shot!==F.k&&!room){const c={};for(const q of FN)c[q]=L[q];for(const q of FC)if(L[q])c[q]=L[q].clone();c.v=L.v.slice();c.lit=L.si!=null;if(c.lit)filmAim(L,c);
      if(F.cur&&sec&&F.g>.5&&F.cur.lit&&c.lit){F.from=F.cur;F.t=0;F.d=sec;}else{F.from=null;if(F.g>.5)PANO.last=9;}F.to=c;F.n=n;if(!F.from)F.cur=c;}
    F.k=shot;
    if(F.from){F.t+=dt;const k=ease(Math.min(1,F.t/F.d)),A=F.from,B=F.to,c={v:A.v.map((q,j)=>q+(B.v[j]-q)*k),lit:true};for(const q of FN)c[q]=(A[q]||0)+((B[q]||0)-(A[q]||0))*k;for(const q of FC)c[q]=A[q].clone().lerp(B[q],k);c.dir=A.dir.clone().lerp(B.dir,k).normalize();c.sunAt=k<.5?A.sunAt:B.sunAt;
      if(k>=1)F.from=null;F.mix=c;}else F.mix=F.cur=F.to;}
  // a scene fades in from play quickly and lets go of it slowly; a story that starts on a black screen is simply there
  F.g+=((on?1:0)-F.g)*Math.min(1,dt*(on?9:2.2));if(on&&!F.was&&stage!=='play'||key==='dock'&&on)F.g=1;if(F.g<.004)F.g=0;F.was=!!on;
  const c=F.mix,g=F.g,U=EVU;if(!g||!c){U.evFm.value.x=0;if(!on)F.n='';filmGlow(0);if(F.base){SKYU.sunC.value.copy(F.base.sunC);SKYU.glow.value.copy(F.base.glow);if(HEMI)HEMI.groundColor.copy(F.base.gnd);rimLight.color.copy(F.base.rim);F.base=null;}return;}
  if(!on)F.n='';
  U.evFm.value.set(g,c.ex,c.sat,c.warm);U.evVg.value.set(...c.v);{const e=renderer.domElement;U.evRes.value.set(e.width,e.height,reduce?0:time*7.3%1);}   // (z: the grain moves)
 filmGlow(g);
  if(!F.base)F.base={sunC:SKYU.sunC.value.clone(),glow:SKYU.glow.value.clone(),gnd:HEMI?HEMI.groundColor.clone():null,rim:rimLight.color.clone()};const B=F.base;
  const k=c.lit?g:0,num=(o,q,v)=>{o[q]+=(v-o[q])*k;};SKYU.sunC.value.copy(B.sunC);SKYU.glow.value.copy(B.glow);if(HEMI)HEMI.groundColor.copy(B.gnd);rimLight.color.copy(B.rim);if(!k)return;
  const room=stage==='intro'&&INT.ph==='in';   // in the captain's cabin only the sky outside the windows changes
  if(!room){sun.color.lerp(c.sunC,k);num(sun,'intensity',c.si);if(HEMI){HEMI.color.lerp(c.sky,k);HEMI.groundColor.lerp(c.gnd,k);num(HEMI,'intensity',c.hi);}rimLight.color.lerp(c.rim,k);num(rimLight,'intensity',c.ri);
    F.dir.copy(SUNDIR).lerp(c.dir,k).normalize();sun.position.copy(sun.target.position).addScaledVector(F.dir,19.3);}
  scene.fog.color.lerp(c.fog,k);if(c.ff>1&&!(chapter==='dock'&&storm>.05)){num(scene.fog,'near',c.fn);num(scene.fog,'far',c.ff);}scene.background.copy(scene.fog.color);
  const haze=chapter==='dock'?Math.min(1,atm*1.1):0;SKYU.top.value.lerp(c.top,k*(1-haze*.6));SKYU.bot.value.lerp(c.bot,k*(1-haze*.6));SKYU.glow.value.lerp(c.glow,k);num(SKYU.glowK,'value',c.gk);num(SKYU.cover,'value',c.cov);SKYU.sunC.value.lerp(c.sunC,k);num(SKYU.sunK,'value',c.gk);SKYU.sunD.value.lerp(c.sunAt,k).normalize();
  U.evSunD.value.lerp(c.dir,k).normalize();U.evFogS.value.lerp(c.glow,k*.8);num(U.evFogK,'value',c.gk*.55);}
// the glow of bright things: a tiny copy of the picture, blurred and laid over it as light. Not on low graphics
function filmGlow(g){const F=FILM,e=F.el||(F.el=$('bloom')),on=g>.02&&!LITE&&!CLIP.on&&!LENSP.use;if(!on){if(F.vis){F.vis=false;e.style.display='none';}return;}
  if(!F.vis){F.vis=true;e.style.display='block';F.x=F.x||e.getContext('2d',{alpha:false});}e.style.opacity=(g*.34).toFixed(2);}
function filmShow(){const F=FILM;if(!F.vis)return;const c=renderer.domElement,e=F.el,w=Math.max(80,innerWidth>>3),h=Math.max(45,innerHeight>>3);if(e.width!==w||e.height!==h){e.width=w;e.height=h;}try{F.x.drawImage(c,0,0,w,h);}catch(q){}}
// ---------- finished film clips: a step with clip:'13' shows clips/clip_13_boy.mp4 (or _girl) over the live scene ----------
// The live scene keeps running underneath, so titles, captions, music and Skip work as always, and if a clip is missing, late or stuck
// the player simply sees the live version. Clips show the voyager in the standard clothes: anyone dressed differently keeps the live scene.
const CLIPS={'36':{kid:true},'41':{kid:true},'33':{kid:true},'18':{kid:true},'12':{kid:true},'13':{kid:true},'16':{}};   // every finished clip goes in this list. kid: the voyager is in it, so there is a boy and a girl version
const KIDS={girl:{hair:'long',hat:'muffs',jacket:'sweater',jacketC:5,badge:'heart',cape:'none',boots:'fur'},boy:{hair:'short',hat:'chullo',jacket:'parka',jacketC:0,badge:'tree',cape:'tef',boots:'snow'}};
for(const k in KIDS)Object.assign(KIDS[k],{skin:2,hairC:0,hatC:4,bootsC:0});
const CLIP={v:$('clip'),url:{},st:null,on:false,end:false,hold:false,at:0,seen:0,n:0};
function clipFile(id){const c=CLIPS[id];if(!c)return null;if(!c.kid)return `clips/clip_${id}.mp4`;
  const K=KIDS[CFG.body];return K&&!(CFG.acc||[]).length&&Object.keys(K).every(k=>CFG[k]===K[k])?`clips/clip_${id}_${CFG.body}.mp4`:null;}
// fetched whole when its scene starts, so it never stops half way to load (and not at all for players who asked their browser to save data)
function clipLoad(id){const f=clipFile(id);if(!f||f in CLIP.url||(navigator.connection&&navigator.connection.saveData))return;CLIP.url[f]=null;
  fetch(f).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{CLIP.url[f]=URL.createObjectURL(b);clipReady(f);}).catch(()=>{delete CLIP.url[f];});}
function clipReady(f){const u=CLIP.url[f];if(u&&!CLIP.st&&CLIP.v.getAttribute('src')!==u){CLIP.v.src=u;CLIP.v.load();}}   // its first picture is waiting before the scene gets there
function clipVol(){const v=CLIP.v,k=Math.min(1,SET.sfx*SFXV);if(v.volume!==k)v.volume=k;if(k<=0)v.muted=true;}
function clipPlay(st){const v=CLIP.v,f=clipFile(st.clip);if(!CLIP.url[f])return;clipReady(f);const on=v.readyState>=2;Object.assign(CLIP,{st,on,end:false,hold:false,at:0,seen:performance.now(),n:0});
  v.classList.toggle('on',on);v.muted=false;clipVol();const no=()=>{if(CLIP.st===st)clipStop();};v.play().catch(()=>{if(CLIP.st!==st)return;v.muted=true;v.play().catch(no);});}   // (some browsers only allow silent films)
// while a clip is on, the scene's clock follows the film. No new picture for over a second (and a dozen frames, so a slow device
// is not mistaken for a stuck film): back to the live scene
function clipTime(t){const v=CLIP.v,now=performance.now();if(!CLIP.st||CLIP.hold)return t;clipVol();
  if(v.ended){CLIP.end=true;return Math.max(t,v.currentTime);}
  if(v.currentTime>CLIP.at){CLIP.at=v.currentTime;CLIP.seen=now;CLIP.n=0;if(!CLIP.on&&v.readyState>=2){CLIP.on=true;v.classList.add('on');}}
  else if(++CLIP.n>12&&now-CLIP.seen>1200){clipStop();return t;}
  return CLIP.on?v.currentTime:t;}
// the last picture stays up through a short fade to black, so the live scene never peeks out
function clipNext(n){if(!CLIP.st)return;if(!CLIP.hold&&CLIP.on&&n&&!n.clip&&n.dur<=0.5){CLIP.hold=true;return;}clipStop();}
function clipStop(){if(!CLIP.st)return;const v=CLIP.v;Object.assign(CLIP,{st:null,on:false,end:false,hold:false});v.classList.remove('on');v.pause();v.removeAttribute('src');v.load();}
document.addEventListener('visibilitychange',()=>{if(!CLIP.st||CLIP.hold)return;CLIP.seen=performance.now();if(document.hidden)CLIP.v.pause();else CLIP.v.play().catch(clipStop);});
const fwdOf=a=>new THREE.Vector3(Math.sin(a),0,Math.cos(a)),rightOf=a=>new THREE.Vector3(-Math.cos(a),0,Math.sin(a));
function headPos(){return P.head.getWorldPosition(new THREE.Vector3());}
function camFront(back,side=0,up=0){const hp=headPos(),f=fwdOf(player.rotation.y),r=rightOf(player.rotation.y);camCut.pos.copy(hp).addScaledVector(f,back).addScaledVector(r,side);camCut.pos.y+=up;camCut.look.copy(hp);}
// a "drone" shot: look at L from yaw a, distance D, height H, sliding sideways by S while k goes 0..1
function slide(L,a,D,H,S,k){const f=fwdOf(a),r=rightOf(a),o=S*(k-0.5);camCut.pos.set(L[0]-f.x*D+r.x*o,L[1]+H,L[2]-f.z*D+r.z*o);camCut.look.set(L[0]+r.x*o,L[1],L[2]+r.z*o);}

// ---------- the prologue: aboard the Earth Voyager, in the captain's cabin (all 3D) ----------
const INT={ph:'',t:0,exit:-1,lineT:0};
const GEST=[['tip','happy'],['come','happy'],['point','talk'],['thumb','wink'],['come','happy'],['tip','happy']];
function startIntro(){MENU.started=true;capI=0;setStage('intro');Object.assign(INT,{ph:'ext',t:0,exit:-1,lineT:0,c:null});
  enterCabin();CABIN.visible=false;ship.visible=true;ship.rotation.set(0,0,0);ship.position.set(520,-0.6,150);shipV=4.2;cap3.visible=true;bubble.visible=false;
  document.body.classList.add('introExt');bars(true);fade(0,900);camCut.fov=44;caption('The Earth Voyager, somewhere in the Southern Ocean...',3600);audioOn();windSnd(4);clipStop();clipLoad('01');}
function introInside(){clipStop();INT.ph='in';INT.t=0;ship.visible=false;CABIN.visible=true;shipV=0;document.body.classList.remove('introExt');bars(false);caption('');fade(0,500);capLine();$('capNext').focus();}
function capLine(){const[mood,,,text]=CAP[capI];voice('captain_intro_'+(capI+1));const[g,f]=GEST[capI];capMood=mood;capFace=f;capAnim=g;capNextAnim=g==='tip'?['wave',1.5]:null;introShot(capI);INT.lineT=0;
  VOY.forEach(v=>v.st=capI===1?'cheer':capI===4?'point':capI===5?'cheer':'idle');face=capI===2?'shocked':capI===3?'awe':null;
  $('capNext').textContent=capI===CAP.length-1?'Hold on!':'Next';capFin=typeText($('capTxt'),text);const d=$('capDlg');d.classList.remove('pop');void d.offsetWidth;d.classList.add('pop');}
function tickIntro(dt){if(INT.ph==='ext'&&!INT.c){INT.c={clip:'01'};clipPlay(INT.c);}INT.t=INT.ph==='ext'?clipTime(INT.t+dt):INT.t+dt;INT.lineT+=dt;
  if(INT.ph==='ext'){const t=INT.t,k=ease(Math.min(1,t/4.4)),sp=ship.position;
    camCut.pos.set(sp.x+34-20*k,0.9+11*k,sp.z+27-7*k);camCut.look.set(sp.x+2-6*k,7.6-0.8*k,sp.z);camCut.hand=0.5;   // crane up from the waterline
   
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
let reachOut=0,dockAct='',dockT=0;
// smooth keyed movement: rows of [time, value, value...]; it eases through every key and never swings past one
function keyed(K,t){const n=K.length;if(t<=K[0][0])return K[0].slice(1);if(t>=K[n-1][0])return K[n-1].slice(1);let i=0;while(t>K[i+1][0])i++;
  const A=K[i],B=K[i+1],h=B[0]-A[0],u=(t-A[0])/h,sl=(a,b,c)=>(b[c]-a[c])/(b[0]-a[0]),tan=(j,c)=>{if(!j||j===n-1)return 0;const p=sl(K[j-1],K[j],c),q=sl(K[j],K[j+1],c);return p*q<=0?0:2*p*q/(p+q);},o=[];
  for(let c=1;c<A.length;c++){const u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*A[c]+(u3-2*u2+u)*h*tan(i,c)+(3*u2-2*u3)*B[c]+(u3-u2)*h*tan(i+1,c));}return o;}
// he runs from the storm, his toe clips the blankets, two staggering steps, down on his hands, a short slide; then he pushes up and looks back
const TRIP=0.86,LAND=1.62;
const FALLX=[[0,96.95,0.1],[0.22,97.25,0.02],[0.5,98.2,-0.1],[TRIP,99.55,-0.14],[1.08,100.25,0.05],[1.34,100.92,0.24],[LAND,101.4,0.36],[1.84,101.72,0.4],[2.1,101.8,0.4]];
//             time  lean  lift  armL x,z     armR x,z    legL  legR  head x,y    roll
const FALLP=[[TRIP,  .26,  0,    .5,-.2,      -.7,.2,     .75, -.75,  -.10,0,     0],
  [0.98,             .44,  .03, -1.1,-.6,    -1.3,.7,     1.05,-.55,  -.30,0,     .05],
  [1.16,             .62,  0,   -2.5,-.7,     -.4,1.0,    -.85, .75,  -.42,0,    -.10],
  [1.36,             .88, -.05, -1.3,-.9,    -2.3,.7,     .55, -.60,  -.55,0,     .10],
  [LAND,             1.30, .20, -2.2,-.35,   -2.3,.35,    .35,  .15,  -.62,0,     .03],
  [1.76,             1.40, .25, -2.5,-.5,    -2.6,.5,     .75,  .60,  -.05,0,     0],
  [2.02,             1.37, .22, -2.45,-.5,   -2.5,.5,     .10,  .05,  -.02,0,     0],
  [2.24,             1.37, .22, -2.4,-.45,   -2.45,.45,   .04,  .02,  -.04,0,     0],
  [2.72,             1.10, .12, -1.15,-.22,  -1.12,.22,   .02, -.05,  -.72,0,     0],
  [2.92,             1.09, .12, -1.13,-.22,  -1.12,.22,   .02, -.05,  -.74,-.15,  0],
  [3.32,             1.05, .13, -1.10,-.30,  -1.05,.18,   .10, -.10,  -.42,-1.75, -.18],
  [3.9,              1.12, .14, -1.20,-.30,  -1.12,.20,   .06, -.05,  -.34,-1.95, -.22]];
const DPOSE=[0,0,0,-.05,0,.05,0,0,0,0,0];
function dockPose(dt){   // -> how far the body is lifted. Standing poses ease into each other; the fall is keyed
  const w=time,T=dockT+=dt;let q;
  if(tumble>=0){const t=tumble,ph=t*17.5,s=Math.sin(ph),g=ease(t/0.2);
    q=keyed(FALLP,t);if(t<TRIP+0.1){const r=[0.28*g,Math.abs(Math.cos(ph))*0.07*g,-s*1.05*g,-.22,s*1.05*g,.22,s*0.95*g,-s*0.95*g,-.08,0,s*0.03],k=ease((t-TRIP+0.06)/0.16);q=q.map((v,i)=>r[i]+(v-r[i])*k);}
    if(t>LAND+0.1&&t<2.3)pBlink=-0.001;q.forEach((v,i)=>DPOSE[i]=v);
  }else{const tr=Math.sin(w*23)*0.02,sw=Math.sin(w*1.9)*0.03;
    if(face==='annoyed')q=[0,0,-.5,.7,-.5,-.7,0,0,-.05,0,0];
    else if(reachOut)q=[.16+sw*.5,0,-.35,-.3,-1.5+tr*2,.08,.18,-.22,-.12,0,0];
    else if(dockAct==='flinch'&&T<0.32)q=[-.14,.05,-1.0,-.75,-1.0,.75,-.1,.12,-.1,0,0];
    else if(dockAct==='flinch'||dockAct==='brace')q=[.10+sw,0,-.45+tr,-.22,-1.95+tr,-.42,.16,-.18,.04,0,sw*.6];        // one arm up against the wind, feet apart
    else if(dockAct==='back'){const s=Math.sin(T*11)*ease(T/.15)*(1-ease((T-.95)/.2));q=[-.10+sw,0,-1.15+tr*2,-.35,-1.25+tr*2,.35,s*.5,-s*.5,.02,0,0];}  // stepping back, hands up
    else q=[0,0,0,-.05,0,.05,0,0,0,0,0];
    const k=1-Math.exp(-dt*(dockAct==='back'?14:9));q.forEach((v,i)=>DPOSE[i]+=(v-DPOSE[i])*k);}
  const [a,b,lx,lz,rx,rz,ll,lr,hx,hy,ro]=DPOSE;
  pb.rotation.set(a,0,ro);P.armL.rotation.set(lx,0,lz);P.armR.rotation.set(rx,0,rz);P.legL.rotation.x=ll;P.legR.rotation.x=lr;P.head.rotation.set(hx,hy,0);
  if(P.cape){const f=Math.sin(w*13)*0.5+Math.sin(w*8.3)*0.5,down=tumble>LAND-.2?ease((tumble-LAND+.2)/.35):0,up=tumble>=0?ease(tumble/.3)*.75:storm*.55;P.cape.rotation.x=0.08+up*(1-down)+f*0.10*(0.2+storm)*(1-down*.6)+down*.10;P.cape.rotation.z=f*0.05*storm;}
  return b;}
function thudSnd(v){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+0.13);g.gain.setValueAtTime(0.16*v,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.2);o.connect(g).connect(acOut());o.start(t);o.stop(t+0.22);}catch(e){}}   // a body or a boot on wooden planks
function dockScene(){
  setStage('play');chapter='dock';inputLock=true;bars(true);camMode='cut';audioOn();
  player.position.set(96.6,0.2,DOCK.z+0.25);player.rotation.set(0,2.7,0);pb.rotation.set(0,0,0);face=null;reachOut=0;
  ship.visible=cap3.visible=true;ship.rotation.set(0,0,0);ship.position.copy(SHIP0);shipV=0;capFace='happy';capAnim='idle';capNextAnim=null;deckLocal.copy(DECK0);dockAct='';tumble=-1;wakeT=1;wakePhase='up';povT=0;
  const VP=[[99.6,-0.75],[100.6,0.8],[102.4,-0.8],[103.4,0.75]];
  VOY.forEach((v,i)=>{v.g.visible=true;v.gone=false;v.sw=null;v.st='idle';v.g.position.set(VP[i][0],0.2,DOCK.z+VP[i][1]);v.g.rotation.y=Math.PI*0.85;swapMark(v,null);});
  blzS=-150;blzOn=false;BLZ.visible=true;storm=0;BLZ.position.copy(blzFront());
  const toHut=Math.atan2(HUT.x-96.6,HUT.z-DOCK.z);
  runCut([
    // 1. through the player's eyes: the captain tips his hat at the stern rail, waves "Have fun!", and goes inside as the cruise ship pulls away
    {dur:6.2,start(){fade(0,700);camCut.fov=42;capAnim='tip';capNextAnim=['wave',1.6];hideSelf=true;},
      update(t){const hp=headPos();camCut.pos.set(hp.x,hp.y+0.1,hp.z);camCut.hand=0.5;const cp=cap3.position;camCut.look.set(cp.x+0.4*Math.min(1,t/3),cp.y+2.7,cp.z);
        if(t>1.6&&!this.b){this.b=1;capSay("Have fun out there! I'll toot the horn when I'm back. Probably!",2600,'Captain','captain_goodbye');capFace='wink';}
        if(t>3.9&&!this.w){this.w=1;capAnim='leave';capFace='happy';}if(t>4.1)shipV=Math.min(3.6,shipV+0.9/60);}},
    // 2. the annoyed face, right in front of the camera
    {dur:2.8,start(){face='annoyed';hideSelf=false;$('capSay').classList.remove('on');},update(t){camFront(3.3,0.5,0);crashZoom(46,30,t,0.5);if(t>0.5&&!this.z){this.z=1;whooshSnd();}if(t>1.6)bubble.visible=false;}},
    whipPan(camNow,camSet(new THREE.Vector3(99.5,3.0,DOCK.z+8.5),new THREE.Vector3(40,14,-4),52)),
    // 3. a massive blizzard rolls in from the west, over the ice ridge
    {clip:'08',dur:4.6,start(){face=null;cap3.visible=false;blzOn=true;camCut.fov=52;windSnd(13);VOY.forEach(v=>{v.st='point';v.markY=2.6;swapMark(v,'!','#e4572e');});},
      update(t){player.rotation.y=lerpA(player.rotation.y,toHut,0.05);{const k=ease(t/4.6);camCut.pos.set(99.5-3.0*k,3.0,DOCK.z+8.5-1.5*k);camCut.look.set(40,14,-4);camCut.roll=-0.17*ease(k01(t,3));camCut.hand=1;}   // the horizon tilts as the storm comes: something is wrong
        blzS=-150+55*(t/4.6);storm=0.15+0.45*(t/4.6);if(t>2.4)VOY.forEach(v=>{v.st='panic';v.g.rotation.y=lerpA(v.g.rotation.y,toHut,0.1);});
        shipV=Math.min(7,3.6+t);if(t>0.9&&!dockAct){dockAct='flinch';dockT=0;}if(t>1.2&&!this.r){this.r=1;rumbleSnd(2.6,0.1);shake=0.05;}}},
    // 4a. the others spot the hut, far off, and run for it, right past him
    {dur:3.6,start(){camCut.fov=46;VOY.forEach(v=>{v.st='run';swapMark(v,null);});caption('"The hut! Run for the hut!"',2600);face='shocked';dockAct='brace';player.rotation.y=toHut;},
      update(t,dt){const k=ease(t/3.6);blzS=-95+20*(t/3.6);storm=0.6+0.1*(t/3.6);runVoy(dt);camCut.hand=1.5;
        const A=new THREE.Vector3(100.6-1.2*k,2.5,DOCK.z+2.4-0.6*k),L=new THREE.Vector3(HUT.x,4,HUT.z),V=VOY.filter(v=>!v.gone),g=ease(k01(t-1.0,1.3));   // first over his shoulder, then the camera runs along with them
        if(V.length&&g>0){const m=new THREE.Vector3();V.forEach(v=>m.add(v.g.position));m.multiplyScalar(1/V.length);const T=new THREE.Vector3(m.x+4.8,0,m.z+3.2);T.y=Math.max(groundY(T.x,T.z)+1.3,m.y+1.5);A.lerp(T,g);L.lerp(new THREE.Vector3(m.x-4,m.y+1.4,m.z),g);}
        camCut.pos.copy(A);camCut.look.copy(L);}},
    // 4b. he reaches out after them, but they don't stop
    {dur:2.0,start(){face='frightened';reachOut=1;caption('"W-wait for me...!"',2000);pVoice('dock_wait');},
      update(t,dt){player.rotation.y=toHut;camFront(3.7-0.55*t,0.55,0.2);camCut.hand=1;blzS=-75+13*(t/2);runVoy(dt);}},
    // 4c. far away, the white wall swallows them, one by one, and then the hut
    {dur:2.8,start(){camCut.fov=46;reachOut=1;},
      update(t,dt){if(t>1.1)reachOut=0;camCut.hand=0.8;camCut.pos.set(100.4-t*0.3,1.5,DOCK.z+2.6);camCut.look.set(55,6,-3);blzS=-62+29*(t/2.8);storm=0.75+0.15*(t/2.8);runVoy(dt);}},
    // 5. alone on the dock, the ground rumbles: he steps back from it, then turns to run
    {dur:1.9,start(){reachOut=0;dockAct='back';dockT=0;VOY.forEach(v=>{v.gone=true;v.g.visible=false;});face='shocked';player.rotation.y=toHut;this.f=fwdOf(toHut);this.r=rightOf(toHut);this.h=headPos();camCut.fov=46;shake=0.22;rumbleSnd();},
      update(t){const p=player.position,k=ease(t/1.9);p.x=96.6+0.35*ease(t/1.0);p.z=DOCK.z+0.25-0.15*ease(t/1.0);if(t>1.12)player.rotation.y=lerpA(toHut,Math.PI/2,ease((t-1.12)/0.62));
        camCut.pos.copy(this.h).addScaledVector(this.f,2.7+3.4*k).addScaledVector(this.r,0.5+0.9*k);camCut.pos.y+=0.1+0.7*k;camCut.look.copy(this.h);camCut.look.y-=0.25*k;camCut.hand=1.2;blzS=-33+t*7.4;}},
    // 6. he runs back along the dock with the storm behind him, trips over the blankets, falls, and looks back (one shot, the camera backs away ahead of him)
    {clip:'10',dur:3.75,start(){tumble=0;dockAct='';face='frightened';player.rotation.y=Math.PI/2;camCut.fov=44;},
      update(t){tumble=t;const p=player.position,[x,z]=keyed(FALLX,t);p.x=x;p.z=DOCK.z+z;
        const C=keyed([[0,101.4,1.9,4.7,97.6,1.25,0.1],[0.9,103.6,1.75,4.9,99.9,1.1,0],[1.7,105.0,1.55,4.8,102.0,0.8,0.3],[2.3,105.2,1.45,4.5,102.2,0.72,0.35],[3.75,105.0,1.4,3.9,102.5,1.0,0.25]],t);
        camCut.pos.set(C[0],C[1],DOCK.z+C[2]);camCut.look.set(C[3],C[4],DOCK.z+C[5]);camCut.roll=-0.07*ease((t-TRIP)/0.7);camCut.hand=t<LAND?1.3:0.8;blzS=-19+19.5*Math.pow(t/3.75,1.35);storm=0.9+0.1*t/3.75;
        const st=Math.floor(t*17.5/Math.PI+0.5);if(t<TRIP&&st!==this.st){this.st=st;footSnd(p,st%2>0);puff(p.x,0.3,p.z,1,0.4);}
        if(t>TRIP&&!this.a){this.a=1;thudSnd(0.5);}
        if(t>LAND&&!this.b){this.b=1;thudSnd(1);shake=Math.max(shake,0.2);puff(p.x+1.2,0.4,p.z,9,1.5);}
        if(t>2.9)face='shocked';}},
    // 7. the white cloud rolls over him
    {dur:1.6,start(){$('white').classList.add('on');shake=0.22;storm=1;whooshSnd();},update(t){tumble=3.75;camCut.roll=-0.07-0.16*ease(t/1.6);camCut.pos.x+=0.004;blzS=0.5+t*6;}},
    {dur:0.8,start(){fade(1,500);}}
  ],()=>{$('white').classList.remove('on');reachOut=0;startWake();},'storm','dock');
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
  setTimeout(()=>{const qo=questObj();setObj(qo||'To be continued: the Earth Voyager is coming back for you');if(qo&&awake())toast('The TEF Station','has a quest for you. Go inside and ask Teffy');},9000);}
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
    {clip:'12',dur:6.2,start(){camCut.fov=50;autoWalk={a:player.position.clone(),b:new THREE.Vector3(-8.2,0,AZ+0.2),t:0,dur:6.2};},
      update(t){camCut.pos.set(-9.6,1.45,AZ+0.9);camCut.look.set(6,2.6,AZ-0.4);}},
    // the light hits him and he shields his eyes
    {dur:1.7,start(){autoWalk=null;flash(1);flashB=1;face='squint';coverEyes=1;player.position.set(-11.6,0,AZ-0.6);player.rotation.y=W;windSnd(3);
        cubs.forEach((c,i)=>{c.flee=false;c.trail=true;c.ts=24+i*2.2;const q=trailPt(c.ts);c.g.position.set(q.x,groundY(q.x,q.z),q.z);swapMark(c,null);});},
      update(t){camFront(2.4,0.25,0.02);}},
    {dur:2.0,start(){flash(0);},update(t){flashB=Math.max(0,1-t/1.6);coverEyes=Math.max(0,1-t/1.1);if(t>0.9)face='awe';camFront(2.4-t*0.15,0.25,0.02);}},
    // the reveal over his shoulder: a whole valley below
    {clip:'13',dur:4.6,start(){camCut.fov=58;glanceOn=true;player.position.set(-16.4,0,2.0);player.rotation.y=W;
        areaTitle('The Valley of Emperors','Antarctica · winter breeding grounds');},
      update(t){const k=ease(t/4.6),p=player.position;camCut.pos.set(p.x+2.4+2.6*k,p.y+2.3+3.6*k,p.z+1.1+1.2*k);camCut.look.set(-82-30*k,-31,4+6*k);camCut.fov=60-8*k;}},
    {dur:0.35,start(){fade(1,300);face=null;}},
    // drone shots, gliding slowly to the right
    {dur:5.2,start(){fade(0,450);camCut.fov=42;caption('The fathers huddle together. Each one balances an egg on his feet.',4800);},update(t){slide([HUD.x,GY+1,HUD.z],-Math.PI/2,24,9,14,t/5.2);}},
    {dur:0.35,start(){fade(1,300);}},
    {dur:5.0,start(){fade(0,450);camCut.fov=42;caption('The mothers dive at the ice edge to catch fish.',4600);},update(t){slide([-181,GY+0.6,6],-Math.PI/2-0.35,15,5.5,12,t/5);}},
    {dur:0.35,start(){fade(1,300);}},
    {dur:5.0,start(){fade(0,450);camCut.fov=42;caption('The chicks wait together in a crèche while a few adults keep watch.',4600);},update(t){slide([CRE.x+3,GY+0.6,CRE.z+5],-2.4,20,8,12,t/5);}},
    {dur:0.35,start(){fade(1,300);}},
    {dur:5.4,start(){fade(0,450);camCut.fov=44;caption('And look: they have built a whole town. Homes, a market, and roads between them.',5000);},update(t){slide([PLAZA.x,GY+1.5,PLAZA.z],-2.3,30,13,22,t/5.4);}},
    {dur:0.35,start(){fade(1,300);}},
    {clip:'16',dur:5.4,start(){fade(0,450);camCut.fov=50;caption('');},update(t){slide([-125,GY,8],-Math.PI/2+0.12,105,46,44,t/5.4);}},
    {dur:0.35,start(){fade(1,300);}},
  ],()=>{startSlide();},'valley','arch');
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
  const EYES=98;   // how far down the path the camera cuts to the voyager's own eyes
  const rideShot=function(t,dt){ride(dt);const p=player.position,eyes=SL.s>=EYES&&SL.s<132;hideSelf=eyes;camCut.fov=eyes?80:62;
      {const d=trailPt(SL.s+7).a-trailPt(SL.s).a,want=clamp(Math.atan2(Math.sin(d),Math.cos(d))*0.55,-0.3,0.3);this.r=(this.r||0)+(want-(this.r||0))*Math.min(1,dt*4);camCut.roll=this.r;}
      if(eyes){const q=trailPt(SL.s+8),y=p.y+1.05;camCut.pos.set(p.x,y,p.z);camCut.look.set(q.x,groundY(q.x,q.z)+0.9,q.z);SL.cam.copy(camCut.pos);SL.look.copy(camCut.look);}else
      if(SL.s>58&&SL.s<88){const f=fwdOf(player.rotation.y);camCut.pos.lerp(new THREE.Vector3(p.x-4.6+f.x*1.5,p.y+1.3,p.z+f.z*1.5),Math.min(1,dt*6));camCut.look.set(p.x,p.y+0.6,p.z);SL.cam.copy(camCut.pos);SL.look.set(p.x,p.y,p.z);}
      else if(SL.s>140&&SL.s<176){camCut.pos.lerp(new THREE.Vector3(p.x+2.5,p.y+7.5,p.z-7),Math.min(1,dt*2.5));camCut.look.lerp(new THREE.Vector3(p.x-6,p.y-1.2,p.z+4),Math.min(1,dt*3));SL.cam.copy(camCut.pos);SL.look.copy(camCut.look);}
      else chase(dt,5.2,SL.s>184&&SL.s<206?4.4:2.6,4.5);   // (higher round the last bend, to see over the snow bank)
      if(!eyes)camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1.1);   // never inside the snow walls
      if(SL.s>60&&SL.s<EYES&&!this.c1){this.c1=1;caption('Penguins really do this! It is called tobogganing: belly down, pushing with their feet.',4200);}
      if(SL.s>142&&!this.c2){this.c2=1;caption('Down below: the whole colony, and a town...',3200);}};
  runCut([
    // the chicks flop onto their bellies and whoosh off down the ice
    {dur:3.2,start(){fade(0,450);camCut.fov=48;caption('The chicks flop onto their bellies...',3000);},
      update(t,dt){const c0=cubs[0].g.position,c1=cubs[1].g.position,p=player.position,f=fwdOf(player.rotation.y),r=rightOf(player.rotation.y);camCut.pos.set(p.x-f.x*3.4+r.x*1.2,p.y+2.6,p.z-f.z*3.4+r.z*1.2);camCut.look.set((c0.x+c1.x)/2,c0.y+0.2,(c0.z+c1.z)/2);
        cubs.forEach((c,i)=>{c.flop=Math.min(1.3,c.flop+dt*3);if(t>1.3+i*0.25){c.ss+=dt*(4+t*2);}});}},
    // his turn
    {dur:2.0,start(){face='awe';caption('"Okay, here goes!"',1900);pVoice('slide_here_goes');},update(t){const h=headPos(),q=ease((t-0.55)/0.75);if(!this.h||t<0.7)this.h=h.clone();camFront(3.4+2.6*q,0.4+1.7*q,0.15);camCut.pos.y=this.h.y+0.15+0.75*q;camCut.look.y=mix1(h.y,this.h.y-0.75,q);if(t>0.72&&t<1.2&&!ownPose)ownPose=()=>{const k=ease((this.tt-0.72)/0.4);pb.rotation.set(0.34*k,0,0);P.armL.rotation.set(0.95*k,0,-0.3*k);P.armR.rotation.set(0.95*k,0,0.3*k);P.head.rotation.x=-0.3*k;return -0.1*k;};this.tt=t;   // he crouches, swings his arms back...
        if(t>1.2&&!slideP){ownPose=null;slideP=true;face=null;pHappy=2;const p=player.position;puff(p.x,p.y+0.2,p.z,8,1.2);popSnd();}}},
    // the ride: chase camera, a look back at his face, the valley opening up, then the run-out
    {until:()=>SL.s>=EYES,skip(){SL.s=EYES;},start(){camCut.fov=62;SL.cam.copy(camCut.pos);SL.look.copy(camCut.look);windSnd(6);caption('Wheeeee!',1600);pVoice('slide_wheee');},update:rideShot},
    // from here on it is film: through your own eyes, then the whole valley, down to the bottom
    {clip:'18',until:()=>SL.s>=TLEN-0.5,skip(){SL.s=TLEN-0.5;},start(){hideSelf=true;camCut.fov=80;},update:rideShot},
    // shooting out onto the valley floor and into a snow drift
    {dur:2.2,start(){camCut.fov=50;},
      update(t,dt){const k=Math.max(0,1-t/1.1),p=player.position,f=fwdOf(player.rotation.y);p.x+=f.x*SL.v*k*dt*0.7;p.z+=f.z*SL.v*k*dt*0.7;camCut.pos.set(p.x+f.x*4.9-f.z*1.3,p.y+1.9,p.z+f.z*4.9+f.x*1.3);camCut.look.set(p.x,p.y+0.85,p.z);   // from ahead, so the stalls never stand in the way
        if(t>1.15&&slideP){slideP=false;pHappy=2;puff(p.x,p.y+0.4,p.z,10,1.6);popSnd();
          cubs.forEach((c,i)=>{c.slide=false;c.lead=true;c.wp=0;c.flop=0;const q=trailPt(TLEN);c.g.position.set(q.x-2-i*1.2,GY,q.z+(i?1:-1));heart(c.g.position,8+i);});}}}
  ],()=>{bars(false);camMode='chase';camYaw=player.rotation.y;camPos.copy(player.position);inputLock=false;chapter='valley';face=null;slideP=false;ownPose=null;
    setObj('Follow the chicks to the big igloo');tip('Follow the chicks');},'slide','slide');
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
    {start(){mfx('emperor');giantLook=0.6;lantern.intensity=0.7;camCut.fov=74;this.tt=0;this.done=false;},until(){return this.done||(this.tt>2.6&&cubs.every(c=>c.arrived))||this.tt>6;},
      skip(){this.done=true;cubs.forEach((c,i)=>{c.g.position.set(IG.x+(i?0.5:1.3),GY,IG.z-(i?2.6:1.7));c.runIn=c.g.position.clone();c.runPath=[];c.arrived=true;});},
      update(t){this.tt=t;{const a=0.32+1.0*ease(t/3.2);camCut.pos.set(IG.x-0.9+4.7*Math.sin(a),GY+0.75,IG.z-0.6+4.7*Math.cos(a));camCut.look.set(IG.x-0.9,GY+3.1,IG.z-0.6);}if(t>1.7)giantLook=0;}},
    {dur:2.6,start(){face='frightened';camCut.fov=24;},update(t){const h=headPos();dollyZoom(h,h.clone().add(fwdOf(player.rotation.y)).add(new THREE.Vector3(0,0.05,0)),3.9,1.6,24,ease(k01(t-0.2,1.3)));}},   // the room stretches away behind him
    {dur:0.3,start(){fade(1,250);}},
    // comic two-shot: the giant leans in from the left, the player in profile on the right
    {until:()=>!dOpen,start(){fade(0,350);player.position.set(IG.x+2.7,GY,IG.z);player.rotation.y=W;giantLean=0.32;giantLook=0;talk('giant1');},
      update(){const g=GH(),h=headPos(),m=g.clone().lerp(h,0.5);camCut.pos.set(m.x+0.25,m.y-0.3,IG.z+4.3);camCut.look.set(m.x+0.25,m.y-0.2,IG.z);camCut.fov=50;}},
    {dur:0.3,start(){fade(1,250);}},
    {dur:0.1,start(){fade(0,400);giantLean=0;player.position.set(ENT.x+1.4,GY,IG.z+0.6);elder.visible=true;elder.position.set(IG.x+6,GY,IG.z-9.5);}},
    {dur:3.0,start(){elderWalk=true;eMarkSet('?','#3a86ff');eMark.visible=true;elderMood='question';},
      update(t){const k=ease(Math.min(1,t/2.4));elder.position.set(IG.x+6+2.6*k,GY,IG.z-9.5+3.6*k);player.rotation.y=lerpA(player.rotation.y,Math.atan2(elder.position.x-player.position.x,elder.position.z-player.position.z),0.08);if(t>2.4)elderWalk=false;
        camCut.pos.set(player.position.x+4.2,GY+3.2,player.position.z+3.6);camCut.look.set(elder.position.x,GY+1.6,elder.position.z);camCut.fov=46;}},
    {until:()=>!dOpen,start(){elderWalk=false;talk('elder1');},update(){const p=player.position,e=elder.position;camCut.pos.set(p.x+4.0,GY+3.0,p.z+3.6);camCut.look.set((e.x+p.x)/2,GY+1.8,(e.z+p.z)/2);camCut.fov=48;}}
  ],()=>{bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;face=null;eMark.visible=false;elderMood='neutral';elderHome=elder.position.clone();startFree();},null,'igloo');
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
  elder1:{who:'elder',e:'question',t:"Easy, Your Majesty, easy! A two-legged visitor on our ice, and the little ones brought you straight to us. How did you get here?",c:[["A ship dropped me off, then a snow cloud hit me.",'elder_who','frightened'],["I followed them. They found me in the snow.",'elder_who','determined']]},
  elder_who:{who:'elder',e:'proud',t:"Then the storm brought you to us. Forgive the welcome: that is the Great Emperor, head of every penguin in this valley. And I am the Elder, his adviser.",c:[["Nice to meet you both!",'giant2','happy'],["You're very big, Your Majesty!",'giant2','surprised']]},
  giant2:{who:'giant',name:'Great Emperor',t:"Hmph. Flattery won't clean my valley. The storm threw your ship's junk all over it. If you want to stay, you will help.",c:[["I'll help!",'elder2','determined']]},
  elder2:{who:'elder',e:'happy',t:"That's the spirit! Take my old fishing rod: most of the junk is floating in the pond and the bay, so reel it out. Then see if Fin, Bram or Nora need a hand. The small map shows you where they are.",c:[["Thanks, Elder!",null,'happy',()=>{invAdd('rod');toast('New item','Fishing rod','rod');}]]},
  after:{who:'elder',e:'happy',t:"Keep at it, young voyager, the Great Emperor is watching. Your task board tells you what is left to do.",hop:1,c:[["I will, Elder.",null,'happy']]},
  final:{who:'elder',e:'laugh',t:"The whole colony is talking about you. The pond is clean, the shore is clear, Pip is fed, and Bram is actually smiling. Even the Great Emperor smiled. You have earned your place among the emperors.",hop:1,
    c:[["Thank you, Elder!",'end','happy']]},
  end:{who:'elder',e:'proud',t:"You earned every word of it. Rest now, young voyager, and stay with us as long as you like. Hm? Listen... is that a ship?",c:[["The captain!",null,'surprised',()=>{storyDone=true;eMark.visible=false;shipCalls();}]]},
  rest:{who:'elder',e:'happy',t:"The Earth Voyager will come for you soon. Until then, the valley is yours: swim, slide, fish... and mind the little ones.",hop:1,c:[["Thanks, Elder!",null,'happy']]},
  tef1:{who:'board',t:"A logbook hangs on the board. 'Earth Voyager crew, Antarctic stop. The Earth Foundation backs young people who want to fix things, so here we are: counting penguins and cleaning the shore.'",c:[["Read the next page",'tef2','surprised'],["Close the logbook",null,'happy']]},
  tef2:{who:'board',t:"'Next stops: the Arctic, coral reefs, rainforests, rivers, big cities, and anywhere people and animals need a hand. Whoever reads this: welcome to the crew!'",c:[["Read the last page",'tef_who','determined'],["Close the logbook",null,'happy']]},
  tef_who:{who:'board',t:"A scribbled note: 'Did you know? Scientists find emperor colonies from space, by spotting the brown penguin droppings on the white snow in satellite photos!'",c:[["Seriously?!",null,'surprised'],["Back to the first page",'tef1','neutral']]},
  fin_intro:{who:'fin',e:'worried',t:"Oh! A two-legs. You're not here to scare my fish, are you? A ghost net is caught at the edge right next to me. If I dive in, I'll get tangled.",
    c:[["I won't scare them. Leave it to me!",null,'determined',()=>taskStart('fin')],["A ghost net?",'fin_what','surprised']]},
  fin_what:{who:'fin',e:'neutral',t:"A fishing net that got lost at sea. It drifts for years and keeps catching things: fish, seals, even penguins.",c:[["Then I'll pull it out!",null,'determined',()=>taskStart('fin')]]},
  fin_wait:{who:'fin',e:'worried',t:"It's still floating right at the edge, just next to me. Hook it with your rod and reel it in from the ice!",c:[["On it!",null,'determined']]},
  fin_give:{who:'fin',e:'happy',t:"You got it out! Now I can fish again. Here, take some of my catch, and my lucky shell too.",c:[["Thanks, Fin!",null,'happy',()=>{invTake('net');invAdd('fish',3);invAdd('shell');taskDone('fin');}]]},
  fin_done:{who:'fin',e:'happy',t:"The fish are biting again! Come back anytime, two-legs.",c:[["See you, Fin!",null,'happy']]},
  bram_intro:{who:'bram',e:'neutral',t:"Hmph. The wind howls through here and the fathers take the worst of it. I'm building them a windbreak, but I'm short on wood. That old wreck by the bay has planks. Bring me three.",
    c:[["Three planks? I'll find them!",null,'determined',()=>taskStart('bram')],["Why the fathers?",'bram_why','surprised']]},
  bram_why:{who:'bram',e:'proud',t:"They stand out here for about two months keeping the eggs warm, and they don't eat a thing the whole time. Least I can do.",c:[["Three planks, coming up!",null,'determined',()=>taskStart('bram')]]},
  bram_wait:{who:'bram',e:'neutral',t:"Three planks. The wreck is south-west, near the water. Don't dawdle.",c:[["Got it!",null,'determined']]},
  bram_give:{who:'bram',e:'happy',t:"Now that's good wood. Hmph. Thank you. Here, you've earned this badge.",c:[["Thanks, Bram!",null,'happy',()=>{invTake('plank',3);invAdd('medal');taskDone('bram');fixWindbreak();}]]},
  bram_done:{who:'bram',e:'proud',t:"The windbreak's holding. The fathers say thanks, in their own quiet way.",c:[["Glad I could help!",null,'happy']]},
  nora_intro:{who:'nora',e:'worried',t:"Shh, the little ones are napping. Well, most of them. Pip here is too hungry to sleep, and the mothers are still out fishing. Could you find a fish for Pip?",
    c:[["Of course! One fish for Pip, coming up!",null,'determined',()=>taskStart('nora')]]},
  nora_wait:{who:'nora',e:'neutral',t:"Fin at the ice edge might share one. Or try the fish store by the water.",c:[["I'll be right back!",null,'determined']]},
  nora_give:{who:'nora',e:'happy',t:"A fish! Pip, look! Oh, and Pip wants you to have this. That's chick for thank you.",c:[["Aww, thanks, Pip!",null,'happy',()=>{invTake('fish');pip.happy=3;pip.spin=1;heart(pip.g.position,8);heart(pip.g.position,9);invAdd('feather');taskDone('nora');}]]},
  nora_done:{who:'nora',e:'happy',t:"Pip has been following your footprints around all day.",c:[["Hi, Pip!",null,'happy']]}
};
function npcNode(k){
  if(k==='elder')return storyDone?(EPI.k<2?'rest':EPI.k<5?'elder_morning':awake()?'elder_day2':'elder_day'):TASKS.every(t=>t.state==='done')?'final':'after';
  const t=T(k);if(t.state==='locked')return k+'_intro';if(t.state==='done')return k+'_done';
  if(k==='fin')return invCount('net')?'fin_give':'fin_wait';
  if(k==='bram')return invCount('plank')>=3?'bram_give':'bram_wait';
  if(k==='nora')return invCount('fish')?'nora_give':'nora_wait';}
function fixWindbreak(){for(let i=0;i<5;i++){const m=box(scene,0.3,2.6,0.16,0x8a5a36,-121+i*1.1,GY+1.3,-76.2);m.rotation.z=(rnd()-.5)*0.1;}}
const WHO={giant:'???',elder:'The Elder',fin:'Fin',bram:'Bram',nora:'Nora',board:'TEF Station logbook'};
let dFin=null,pMood=null,pMoodT=0,talkWith=null;
function setPMood(m){pMood=m;pMoodT=1.8;if(m==='happy')pHappy=1.8;}
function drawBoardPortrait(){const r=pctx('portE');r('#14301f',4,4,56,56);r('#2f8f53',6,6,52,52);r('#3a86ff',14,14,36,36);r('#5a8f3a',18,20,12,10);r('#5a8f3a',32,30,14,12);r('#5a8f3a',22,36,8,6);r('#ffffff',14,14,36,3);r('#ffffff',30,8,4,8);r('#8ce08c',34,6,10,6);r('#ffffff',10,50,44,6);r('#1f2d4f',12,51,6,4);r('#1f2d4f',20,51,6,4);r('#1f2d4f',28,51,6,4);}
function drawPortrait(who,mood){if(who==='board'){drawBoardPortrait();return;}if(who==='station'){CRT.mood=mood||'neutral';drawStationPortrait();return;}if(who==='hq'){drawHQPortrait();return;}if(who==='bear'){drawBearPortrait();return;}if(who==='bird'){drawBirdPortrait();return;}if(who==='giant')drawGiantPortrait();else if(who==='elder')drawElderPortrait(mood||'neutral');else drawPenguinPortrait(who,mood||'neutral');}
function show(id){const n=D[id];CRT.who=n.who;$('ch').innerHTML='';if(n.hop)elderHop=1.2;talkWith=n.who;
  $('dlgTag').textContent=n.name||WHO[n.who];if((n.who==='station'||n.who==='hq')&&atComputer()){crtOpen();crtSay(id,n.t);}else{if(CRT.on)crtClose();voice(id);}
  if(n.who==='giant'){giantTalk=true;}else if(n.who==='elder'){elderMood=(FEEL[id]||[n.e||'neutral'])[0];elderSad=elderMood==='sad'||elderMood==='worried';elderTalk=true;}else if(NPC[n.who]){NPC[n.who].talk=true;}
  // two feelings to a line: the face changes half-way through
  const fe=FEEL[id]||[n.e,n.e];drawPortrait(n.who,fe[0]);clearTimeout(feelT);if(fe[1]!==fe[0])feelT=setTimeout(()=>{if(!dOpen||$('txt').textContent.slice(0,6)!==n.t.slice(0,6))return;drawPortrait(n.who,fe[1]);if(n.who==='elder')elderMood=fe[1];},reduce?0:n.t.length*6+260);portPop('portE');$('portE').classList.remove('dim');$('portP').classList.add('hide');
  dFin=typeText($('txt'),n.t,()=>{elderTalk=false;giantTalk=false;for(const k in NPC)NPC[k].talk=false;if(!n.noYou){drawPlayerPortrait(face||'neutral');$('portP').classList.remove('hide');$('portE').classList.add('dim');portPop('portP');}   // noYou: you aren't in this scene
    n.c.forEach(([label,next,pe,act],ci)=>{const b=document.createElement('button');b.type='button';b.textContent=label;
      b.onpointerenter=b.onfocus=()=>{if(!n.noYou)drawPlayerPortrait(pe||'neutral');};
      b.onclick=e=>{e.stopPropagation();if(!feelPlayer(id+'_'+(ci+1),450)){setPMood(pe||'neutral');drawPlayerPortrait(pe||'neutral');}portPop('portP');$('ch').innerHTML='';if(act)act();
        const go=()=>{next?show(next):closeTalk();};
        // the voyager says their line out loud (if a recording is in the voice folder), then the conversation carries on
        if(/^(Read |Close |Back to |Next$|Go on$)/.test(label))setTimeout(go,reduce?0:600);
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
  if(k==='qgive'){doQuestGive();return;}
  if(k==='fishspot'){const f=fishSpotNear(player.position);if(f)castAt(f);return;}
  if(k==='market'){openMarket();return;}
  if(k==='chest'){openChest();return;}
  if(k!=='elder'){swapMark(NPC[k],null);NPC[k].g.rotation.y=Math.atan2(player.position.x-NPC[k].g.position.x,player.position.z-NPC[k].g.position.z);}else eMark.visible=false;
  talk(questTalk(k)||npcNode(k));}
function closeTalk(){stopVoice();crtClose();dOpen=false;elderTalk=false;giantTalk=false;$('dlg').style.display='none';document.body.classList.remove('talking');elderSad=false;if(chapter==='free')elderMood='neutral';$('c').focus();}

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
  let t=0,shipA=0.6,satA=2.6,zm=0,za=0,zb=0,zt=0,zd=0;const _zp=new THREE.Vector3(),_zl=new THREE.Vector3();
  let zs=0,zcb=null;
  // the dive runs on the real clock (not on frames), so it lasts as long on a slow device as on a fast one, and what comes next waits until you have arrived
  function zoomTo(v,d,cb){za=zm;zb=v;zd=d;zs=0;zcb=cb||null;if(!d){zm=v;zt=zd;deck.visible=false;tilt.rotation.x=TX0;}else{zt=0;if(v>za)deckSet();}}
  // a deck of clouds on the way down: you fly through the gaps between them
  const deck=new THREE.Group();deck.visible=false;sc.add(deck);for(let n=0;n<16;n++){const pr=[],k=3+n%3;for(let p=0;p<k;p++)pr.push([1.3+((n+p)%3)*0.5,0.34,0.9+(p%2)*0.5,0xffffff,(p-k/2)*0.85,(p%2)*0.15,((p*5+n)%3-1)*0.5]);const m=mergeBoxes(pr);m.castShadow=false;m.material.transparent=true;m.material.opacity=0.95;m.material.fog=false;deck.add(m);}
  // the Earth turns its white south pole to you, and you fly straight at it
  const TX0=tilt.rotation.x;let zk=0;const POLX=-1.36,poleEnd=()=>{const q=tilt.rotation.clone();q.x=TX0+POLX;return new THREE.Vector3(0,-1,0).applyEuler(q);};
  function deckSet(){const asp=innerWidth/innerHeight,D=44/Math.min(1,asp*1.08),a=new THREE.Vector3(0,0.6,D),p=poleEnd();ZEND.copy(p).multiplyScalar(R+1.5).add(tilt.position);const e=p.clone().multiplyScalar(R+3).add(tilt.position),d=e.clone().sub(a).normalize(),u=new THREE.Vector3(0,1,0).cross(d).normalize(),w=d.clone().cross(u);
    deck.children.forEach((m,i)=>{const t=0.56+0.40*(i/15),an=i*2.4,r=1.7+(i%4)*0.7;m.position.lerpVectors(a,e,t).addScaledVector(u,Math.cos(an)*r).addScaledVector(w,Math.sin(an)*r);m.scale.setScalar(0.40+0.12*(i%3));m.rotation.set(1.2,an,0.4);});deck.visible=true;}
  const ZEND=new THREE.Vector3();
  function frame(dt){t+=dt;earth.rotation.y+=dt*0.07;clouds.rotation.y+=dt*0.095;
    shipA+=dt*0.16;const up=lu.clone().multiplyScalar(Math.cos(shipA)).addScaledVector(lv,Math.sin(shipA)),fw=lv.clone().multiplyScalar(Math.cos(shipA)).addScaledVector(lu,-Math.sin(shipA)),sd=fw.clone().cross(up);
    ship.position.copy(up).multiplyScalar(R+0.45+Math.sin(t*2)*0.04);ship.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fw,up,sd));
    satA+=dt*0.11;sat.position.set(Math.cos(satA)*(R+6.5),Math.sin(satA)*(R+6.5)*0.42-1.6+Math.sin(satA)*2.2,Math.sin(satA)*(R+6.5)*0.75);sat.rotation.set(0.3,t*0.25,0.5+Math.sin(t*0.3)*0.1);
    twink.material.opacity=0.55+0.4*Math.sin(t*1.7);big.forEach(s=>{const k=1+0.12*Math.sin(t*2.2+s.userData.ph);s.scale.set(s.userData.sz*k,s.userData.sz*k,1);s.material.rotation=Math.sin(t*0.6+s.userData.ph)*0.15;});
    const asp=innerWidth/innerHeight,D=44/Math.min(1,asp*1.08);cam.aspect=asp;cam.fov=40;cam.updateProjectionMatrix();
    if(zt<zd){const n=performance.now();if(!zs)zs=n;else zt=Math.min(zd,(n-zs)/1000);const k=Math.min(1,zt/zd);
      // a small step back first, then faster and faster
      zk=k;tilt.rotation.x=TX0+(zb>za?POLX*ease(Math.min(1,k*1.35)):0);
      zm=zb>za?(k<0.16?-0.055*Math.sin(k/0.16*Math.PI/2):-0.055+(1.055)*Math.pow((k-0.16)/0.84,2.1)):za+(zb-za)*ease(k);earth.rotation.y+=dt*(zb>za?1.1*k:0);
      if(zt>=zd){zm=zb;deck.visible=false;if(zcb){const f=zcb;zcb=null;f();}}}
    if(MENU.onZoom)MENU.onZoom(zm);
    cam.position.set(Math.sin(t*0.13)*0.8,0.6+Math.sin(t*0.17)*0.3,D);_zl.set(0,asp<1?-0.6:0.2,0);
    if(zm<0){cam.position.z*=1-zm*1.6;cam.fov=40-zm*40;cam.updateProjectionMatrix();cam.lookAt(_zl);}
    else if(zm>0){const q=Math.min(1,zm*2.2);_zl.lerp(_zp.copy(tilt.position),q);cam.position.lerp(ZEND,zm);cam.fov=40+22*zm;cam.updateProjectionMatrix();cam.lookAt(_zl);cam.rotateZ(zm*0.85);}   // the dive at the Earth, straight down to Antarctica
    else cam.lookAt(_zl);}
  return {scene:sc,cam,frame,zoomTo,diving:false,paused:false,back:'play',started:false};})();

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
  {heading:'Voice cast',names:['The voyager (girl): coming soon','The Captain: coming soon','The Elder: coming soon','The Great Emperor: coming soon','Fin: coming soon','Bram: coming soon','Nora: coming soon','Teffy, the last keeper and TEF Headquarters: computer voices made with Kokoro (Apache 2.0)']},
  {heading:'Made for',names:['The Earth Foundation (TEF) community'],logos:['img/globe-turquoise.png','img/earth-foundation-teal.png']},
  {heading:'Secret party song',names:['Disco, Disco! Party, Party! (Wrecked Reality Prog Remix) by Discoparty Brothers']},
  {heading:'Maths music',names:['Every tune and maths sound: made from functions, for this game only','Idea from the maths videos by Sound Factory (@Sound-Factory-x8t), Sound Labs (@sound.labs8), theglobely, MathNovaTutor and offsrambledegg','The curves tan(x³/20) and sin(8/x): after Sound Factory (@Sound-Factory-x8t), CC BY 4.0']},
  {heading:'3D models',names:['KayKit by Kay Lousberg (CC0)','Quaternius (CC0)']},
  {heading:'Engine and font',names:['three.js (MIT licence)','Pixelify Sans (SIL Open Font Licence)']},
  {heading:'Code help',names:['Claude by Anthropic']}]};
fetch('credits.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.sections))CREDITS=j;}).catch(()=>{});

// ---------- menu screens ----------
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let creatorMode='first';
const MI=()=>[...document.querySelectorAll('#mList button:not([hidden])')];
function mSel(b){MI().forEach(x=>x.classList.toggle('on',x===b));}
function openMenu(paused){let shot=null;if(paused){if(!reduce)shot=frameShot(scene,camera);MENU.paused=true;MENU.back=stage;saveGame();}hideYou();stopVoice();closePanel();closeRegions();fitSig='';setStage('menu');const sv=loadSave();$('mStartT').textContent=MENU.paused||sv?'CONTINUE':'START';$('mNew').hidden=!(MENU.paused||sv||MENU.started);
  $('mDev').hidden=!DEV.on;mSel(MI()[0]);setTimeout(()=>MI()[0].focus(),30);
  if(shot){fitMenu();MENU.frame(0.016);renderer.render(MENU.scene,MENU.cam);slideAway(shot,-1,[$('mHead'),$('mList'),$('mBrand'),$('mHint'),$('mVer')].filter(Boolean));}animNote();}   // the game slides up and away, the menu follows it from below
function closePanel(){$('mPanel').hidden=true;$('menu').classList.remove('panel');}
function panel(title,html){$('mpT').textContent=title;$('mpB').innerHTML=html;$('mPanel').hidden=false;$('menu').classList.add('panel');$('mpB').scrollTop=0;setTimeout(()=>$('mpBack').focus(),30);}
setTimeout(()=>{if(!MENU.started&&!loadSave())clipLoad('01');},2500);   // a new player's first film is fetched while the menu is up
function startGame(){MENU.started=true;ss.set('ev_live','1');lastCP=null;startIntro();}
function menuChoose(k){if(MENU.diving)return;audioOn();clickSnd();
  if(k==='start'){if(MENU.paused){const shot=reduce?null:frameShot(MENU.scene,MENU.cam);MENU.paused=false;setStage(MENU.back);$('c').focus();if(shot)slideAway(shot,1);return;}
    const sv=loadSave();earthDive(()=>{if(sv)resumeSave(sv);else openRegions();});}   // CONTINUE carries straight on; a new game picks a region first   // a new game: pick a region first (see p65b_regions)
  else if(k==='new')earthDive(openRegions);   // START AGAIN: pick a region, then PLAY asks before wiping the save
  else if(k==='ward'){creatorMode='menu';returnToPlay=false;wardYaw=player.rotation.y;wardCam=null;$('sail').textContent='Done';setStage('creator');}
  else if(k==='opts')drawOptions();
  else if(k==='credits')panel('Credits','<div class="crd">'+'<h3 class="ct">'+esc(CREDITS.title||'')+'</h3>'+CREDITS.sections.map(s=>`<h4>${esc(s.heading)}</h4>`+(s.names||[]).map(n=>`<p>${esc(n)}</p>`).join('')+(Array.isArray(s.logos)&&s.logos.length?'<div class="crl">'+s.logos.map(l=>`<img src="${esc(l)}" alt="">`).join('')+'</div>':'')).join('')+'</div>');
  else if(k==='dev')toggleDev(true);}
// Region 1 (Antarctica): carry on from the save, or make your voyager the first time, then set sail
// Region 1 (Antarctica): a brand-new voyage. If there is a saved one, ask first (returns false if you say no)
function askBox(text,yes,label){let d=$('askB');if(!d){d=document.createElement('div');d.id='askB';d.innerHTML='<div class="mp" role="alertdialog" aria-modal="true" aria-labelledby="askT"><p id="askT"></p><div class="row"><button type="button" class="big" id="askY"></button><button type="button" class="big" id="askN">Cancel</button></div></div>';document.body.appendChild(d);
    d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();$('askN').click();}else if(e.key==='Tab'||e.key.startsWith('Arrow')){e.preventDefault();(document.activeElement===$('askY')?$('askN'):$('askY')).focus();}});for(const ev of['pointerdown','click'])d.addEventListener(ev,e=>e.stopPropagation());}
  const back=document.activeElement,shut=()=>{d.hidden=true;if(back&&back.focus)back.focus();};$('askT').textContent=text;$('askY').textContent=label||'Yes';d.hidden=false;$('askY').onclick=()=>{clickSnd();shut();yes();};$('askN').onclick=()=>{clickSnd();shut();};$('askN').focus();}
function playRegion1(sure){if(MENU.started||loadSave()){if(!sure){askBox('Start a new voyage from the very beginning? Your saved progress will be lost.',()=>{if(playRegion1(true)!==false)rgShut();},'Start again');return false;}
    MENU.wiping=true;clearSave();if(MENU.started){ss.set('ev_new','1');location.reload();return;}MENU.wiping=false;}
  if(!store.get('ev_cfg')){creatorMode='first';$('sail').textContent='Set sail';setStage('creator');return;}startGame();}
function clickSnd(){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(880,t+0.04);g.gain.setValueAtTime(0.05,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);o.connect(g);g.connect(acOut());o.start(t);o.stop(t+0.13);}catch(e){}}
const LEVELS=[['0','Off'],['0.5','Low'],['1','Full']],volText=()=>SET.music<=0?'Off':Math.round(SET.music*100)+'%';
// the music slider: you hear the change while you drag
$('mpB').addEventListener('input',e=>{const s=e.target;if(s.id!=='musVol')return;audioOn();SET.music=s.value/100;s.style.setProperty('--v',s.value+'%');$('musVolT').textContent=volText();s.setAttribute('aria-valuetext',volText());saveSet();applySet();musVol(.05);});
function drawOptions(){const row=(k,l,opts)=>`<h4>${l}</h4><div class="row">`+opts.map(([v,t])=>`<button type="button" class="chip" data-set="${k}" data-v="${v}" aria-pressed="${String(SET[k])===v}">${t}</button>`).join('')+'</div>';
  panel('Options',`<h4>Graphics</h4><div class="row"><button type="button" class="chip" data-gfx="low" aria-pressed="${LITE}">Low (faster)</button><button type="button" class="chip" data-gfx="high" aria-pressed="${!LITE}">High (prettier)</button></div>`+
    row('sfx','Sound effects',LEVELS)+`<h4><label for="musVol">Music</label></h4><div class="volR"><input type="range" id="musVol" min="0" max="100" step="1" value="${Math.round(SET.music*100)}" style="--v:${Math.round(SET.music*100)}%" aria-valuetext="${volText()}"><output for="musVol" id="musVolT">${volText()}</output></div>`+'<div class="row"><button type="button" class="chip" data-maths="1">Hear the maths</button></div>'+row('voice','Voices',LEVELS)+row('chat','Chat when playing together',[['0','Off'],['1','Quick phrases only'],['2','Everyone’s messages']])+row('film','Film look (light, colour and grain)',[['true','On'],['false','Off']])+`<h4>Animations</h4><div class="row"><button type="button" class="chip" data-anim="on" aria-pressed="${!reduce}">On</button><button type="button" class="chip" data-anim="off" aria-pressed="${reduce}">Off</button></div>${devCalm?'<p class="sub">Your device asks for fewer animations.</p>':''}`+
    '<p class="sub">Voices play when your friends\' recordings are in the voice folder.</p>');}
$('mpB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.gfx){const want=b.dataset.gfx;if((want==='low')===LITE)return;const go=()=>{saveGame();window.__gfx.set(want);const u=new URL(location.href);u.searchParams.set('gfx',want);u.searchParams.delete('start');location.href=u.toString();};if(MENU.started)askBox('Changing the graphics reloads the game. You will carry on from your last save.',go,'Change it');else go();return;}
  if(b.dataset.anim){if((b.dataset.anim==='off')!==reduce)animChoose(b.dataset.anim);return;}
  if(b.dataset.set){const k=b.dataset.set,v=b.dataset.v;SET[k]=k==='film'?v==='true':+v;saveSet();applySet();clickSnd();drawOptions();}});
function animChoose(v){const go=()=>{saveGame();store.set('ev_anim',v);location.reload();};if(MENU.started)askBox('Changing this reloads the game. You will carry on from your last save.',go,'Change it');else go();}
// the device has animations switched off: say so once on the menu, and offer to turn them on for this game only
function animNote(){let n=$('animNote');if(!devCalm||animSet||n)return;n=document.createElement('div');n.id='animNote';n.innerHTML='<span>Your device has animations switched off.</span><button type="button">Turn them on here</button><button type="button">Keep off</button>';$('menu').appendChild(n);const B=n.querySelectorAll('button');B[0].addEventListener('click',()=>animChoose('on'));B[1].addEventListener('click',()=>{store.set('ev_anim','off');n.remove();});}
function applySet(){if(acMaster)acMaster.gain.value=SET.sfx*SFXV;if(typeof DSONG!=='undefined')DSONG.volume=Math.min(1,0.85*SET.music);if(VOICE.a)VOICE.a.volume=Math.min(1,SET.voice);document.body.classList.toggle('nofilm',!SET.film);}
applySet();
// a little picture in front of every menu line
{const I={start:'play',new:'again',ward:'shirt',opts:'gear',credits:'heart',dev:'wrench'};document.querySelectorAll('#mList button').forEach(b=>b.querySelector('b').insertAdjacentHTML('beforebegin',uiIcon(I[b.dataset.m])));$('menuBtn').innerHTML=uiIcon('home')+'<span>Menu</span>';}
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
  else if(TASKS.every(t=>t.state==='done')){eMarkSet('?','#ffcf3a');eMark.visible=true;setObj('Go back and talk to the Elder');}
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
function closeRegions(){if(!RG.open)return;RG.open=false;cancelAnimationFrame(RG.raf);$('regions').hidden=true;$('menu').classList.remove('reg');if(!reduce){MENU.zoomTo(1,0);MENU.zoomTo(0,0.9);}const b=MI()[0];if(b){mSel(b);b.focus();}}
function rgPlay(i){const r=REGIONS[i];if(!r)return;if(!r.ready){const c=document.querySelector(`.rgCard[data-i="${i}"] .rgLock`);if(c){c.animate([{transform:'none'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:260});}return;}
  clickSnd();if(r.play()===false)return;rgShut();}
function rgShut(){RG.open=false;cancelAnimationFrame(RG.raf);$('regions').hidden=true;$('menu').classList.remove('reg');}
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
const DEVQ=new URLSearchParams(location.search);let relayDraw=null,relaySay=null;   // filled in by the website-only relay code
const DEV={on:store.get('ev_dev')==='1'||DEVQ.get('dev')==='1',fly:false,noclip:false,fast:false,coords:false,vy:0,pick:false,held:null,box:null,layout:{}};
if(DEV.on)store.set('ev_dev','1');
// everything that stands still in the world can be picked up; characters and animals walk by themselves, so they are left out
const DEVSKIP=new Set([player,ship,cap3,elder,giant,BLZ,DGRP,bubble,sky,snow,RAIN,SPLASH,CABIN,...cubs.map(c=>c.g),pip.g,...Object.values(NPC).map(n=>n.g),...VOY.map(v=>v.g),
  ...PG.map(o=>o.g||o).filter(o=>o&&o.isObject3D),...BIRDS.map(o=>o.g||o.m||o).filter(o=>o&&o.isObject3D),...SEALS.map(o=>o.g||o.m||o).filter(o=>o&&o.isObject3D)]);
const DEVC=[];{const bb=new THREE.Box3(),sz=new THREE.Vector3();
  scene.children.forEach(o=>{if(DEVSKIP.has(o)||o.userData.noDev||o.isLight||o.isInstancedMesh||o.isPoints||o.type==='Sprite')return;bb.setFromObject(o);if(bb.isEmpty())return;bb.getSize(sz);if(Math.max(sz.x,sz.y,sz.z)>28)return;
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
  DEVCH2=[['night','Night in the cabin'],['morning','The next morning'],['bay','The bay: the melting ice'],['quake','The icequake'],['climb','Climbing the icicle'],['top','Top of the icicle'],['bear','The shadow on the cliff'],['computer','The Sleeping Computer'],['station','TEF Station quests']];
function devJump(k){if(!MENU.started&&stage!=='play'){MENU.started=true;toggleDev(false);if(k==='start')startIntro();else jumpTo(k);return;}
  const u=new URL(location.href);u.searchParams.set('start',k);location.href=u.toString();}
// the panel is split into tabs, and every tab is just buttons
const DEVTABS=[['me','Me'],['world','World'],['things','Things'],['say','Say'],['go','Go'],['live','Players']];DEV.tab='me';
function drawDev(){const t=(k,l)=>`<button type="button" class="chip" data-dt="${k}" aria-pressed="${!!DEV[k]}">${l}</button>`,a=(k,l,on)=>`<button type="button" class="chip" data-da="${k}"${on==null?'':` aria-pressed="${on}"`}>${l}</button>`,h=l=>`<h4>${l}</h4>`,r=x=>`<div class="row">${x}</div>`;
  const T={
   me:()=>h('Move')+r(t('fly','Fly')+t('noclip','Noclip')+t('fast','Speed x3'))+h('You')+admRow(['ghost','tag'])+h('Pebbles')+admRow(['give50','give500','take50'])+h('Bag')+admRow(['items','perks','reset'])+h('Progress')+admRow(['tasks','quest','save','load'])+h('View')+r(t('coords','Position')+a('hud','Hide HUD',document.body.classList.contains('nohud')))+h('Follow')+admRow(admKeys('fol_')),
   world:()=>h('Weather')+r(Object.keys(WXNAME).map(k=>`<button type="button" class="chip" data-wx="${k}" aria-pressed="${WEA.force===k}">${WXNAME[k]}</button>`).join('')+`<button type="button" class="chip" data-wx="auto" aria-pressed="${!WEA.force}">Auto</button>`)+
     h('Time')+r([['Morning',40],['Midday',270],['Sunset',556],['Night',700]].map(([l,v])=>`<button type="button" class="chip" data-day="${v}">${l}</button>`).join('')+'<button type="button" class="chip" data-day="aur">Southern lights</button>')+h('Fog')+admRow(admKeys('fog_'))+h('Fog colour')+admRow(admKeys('fogc_'))+h('Colony')+admRow(['freeze','disco'])+h('Volume')+admRow(admKeys('vol_')),
   things:()=>h('Move things')+r(a('pick','Pick up',DEV.pick)+a('copy','Copy layout')+a('resetall','Undo moves'))+h('Put down')+admRow(admKeys('put_'))+h('Clean up')+admRow(['clear'])+'<textarea id="devOut" hidden readonly></textarea>',
   say:()=>h('Send to')+admRow(['me','all'])+h('Alert')+admRow(admKeys('al_'))+h('Notice')+admRow(admKeys('no_'))+h('Countdown')+admRow(admKeys('cd_'))+h('Event')+admRow(admKeys('fx_')),
   go:()=>h('Teleport')+r(PLACES().map(([n],i)=>`<button type="button" class="chip" data-tp="${i}">${placeImg(n)}${esc(n)}</button>`).join(''))+h('Part 1')+r(DEVCH1.map(([k,l])=>`<button type="button" class="chip" data-ch="${k}">${l}</button>`).join(''))+h('Part 2')+r(DEVCH2.map(([k,l])=>`<button type="button" class="chip" data-ch="${k}">${l}</button>`).join('')),
   live:()=>'<div id="devLive"></div><div id="devRelay"></div>'+h('Dev tools')+r(a('lock','Lock'))+'<textarea id="devOut" hidden readonly></textarea>'};
  const y=$('devB').scrollTop,same=DEV.drawn===DEV.tab;DEV.drawn=DEV.tab;
  $('devB').innerHTML='<div class="dTabs" role="tablist">'+DEVTABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${DEV.tab===k}">${l}</button>`).join('')+'</div>'+T[DEV.tab]();if(same)$('devB').scrollTop=y;
  if(DEV.tab==='live'){drawDevLive();if(relayDraw)relayDraw($('devRelay'));}}
function toggleDev(on){const o=on==null?$('dev').hidden:on;$('dev').hidden=!o;if(o){drawDev();drawDevLive();}}
function devHold(o){DEV.pick=false;DEV.held={o,dy:o.position.y-standY(o.position.x,o.position.z),ry:o.rotation.y};if(DEV.box)scene.remove(DEV.box);DEV.box=new THREE.BoxHelper(o,0xffd34a);scene.add(DEV.box);
  $('devHeld').hidden=false;document.body.classList.remove('devpick');if(!$('dev').hidden)drawDev();}
function devDrop(save){const H=DEV.held;if(!H)return;if(save){const o=H.o;DEV.layout[o.userData.devKey]={x:+o.position.x.toFixed(2),y:+o.position.y.toFixed(2),z:+o.position.z.toFixed(2),ry:+o.rotation.y.toFixed(3)};saveLayout();toast('Moved','Saved on this device','plank');}
  DEV.held=null;if(DEV.box){scene.remove(DEV.box);DEV.box=null;}$('devHeld').hidden=true;if(!$('dev').hidden)drawDev();}
function devReset(o){const o0=o.userData.dev0;o.position.set(o0.x,o0.y,o0.z);o.rotation.y=o0.ry;delete DEV.layout[o.userData.devKey];saveLayout();}
$('dev').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();audioOn();clickSnd();
  if(b.dataset.tab){DEV.tab=b.dataset.tab;drawDev();return;}
  if(b.dataset.dt){const k=b.dataset.dt;DEV[k]=!DEV[k];if(k==='fly'){if(DEV.fly){swimming=false;player.position.y+=1.5;}document.body.classList.toggle('devfly',DEV.fly);}if(k==='coords')$('devXYZ').hidden=!DEV.coords;drawDev();return;}
  if(b.dataset.wx){const k=b.dataset.wx;WEA.force=k==='auto'?null:k;if(k!=='auto'){WEA.k=k;WEA.nextBolt=2;}drawDev();return;}
  if(b.dataset.day){if(b.dataset.day==='aur'){DAY.t=760;WEA.force='clear';NIGHT.k=cycleK();WEA.aur=1;}else{DAY.t=+b.dataset.day;NIGHT.k=cycleK();}drawDev();return;}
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
  room.on('reload',m=>{const d=m&&m.data;if(!d||typeof d!=='object')return;if(d.say){if(!m.sameTab)admHear(String(d.say),d.val);return;}if((d.to==='all'&&!m.sameTab)||(LIVE.me&&d.to===LIVE.me))reloadSoon();});
  room.onPeers(ch=>{LIVE.peers=ch.peers;const mine=ch.peers.find(p=>p.sameTab);if(mine)LIVE.me=mine.peer;liveNames();drawDevLive();});
  liveSend();setInterval(liveSend,4000);
  const user=await window.claude.use('user');LIVE.user=user;LIVE.admin=!!(user&&await user.canEdit());drawDevLive();}catch(e){}}
async function liveNames(){const u=LIVE.user;if(!u||!u.profiles)return;const ids=[...new Set(LIVE.peers.map(p=>p.by).filter(Boolean))].filter(id=>!(id in LIVE.names));if(!ids.length)return;
  try{const ps=await u.profiles(ids);for(const id of ids)LIVE.names[id]=(ps&&ps[id]&&ps[id].name)||'';drawDevLive();}catch(e){}}
function drawDevLive(){const el=$('devLive');if(!el||$('dev').hidden)return;
  if(!LIVE.room){el.innerHTML=relayDraw?'':'<h4>Players</h4><p class="sub">Claude version only.</p>';return;}
  if(!LIVE.admin){el.innerHTML='<h4>Players</h4><p class="sub">Creator only.</p>';return;}
  const others=LIVE.peers.filter(p=>p.kind==='viewer'&&!p.sameTab);
  el.innerHTML=`<h4>Players right now (${others.length})</h4>`+(others.length?'<div class="plist"></div><div class="row"><button type="button" class="chip" data-rl="all">Reload everyone</button></div>':'<p class="sub">Nobody else is playing.</p>');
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
  es.onmessage=async ev=>{try{const m=JSON.parse(ev.data);if(m.event&&m.event!=='message')return;const d=JSON.parse(m.message||'{}');if((d.k!=='reload'&&d.k!=='say')||typeof d.sig!=='string')return;
    // the relay's own clock must agree with the time inside the signed message, so an old signal can't be replayed later
    if(!m.time||Math.abs(m.time*1000-d.at)>120000)return;
    const seen=JSON.parse(store.get('ev_rseen')||'[]');if(seen.includes(d.id))return;
    const ok=await crypto.subtle.verify(SIGN,RELAY.pub,b64d(d.sig),new TextEncoder().encode(d.k==='say'?`say|${d.to}|${d.at}|${d.id}|${d.kind}|${d.val}`:`reload|${d.to}|${d.at}|${d.id}`));if(!ok)return;
    seen.push(d.id);store.set('ev_rseen',JSON.stringify(seen.slice(-40)));if(d.to!=='all'&&d.to!==LIVE.tag)return;if(d.k==='say')admHear(String(d.kind),d.val);else reloadSoon();}catch(e){}};})();
// the creator's side, inside dev tools
async function relaySend(to){const pj=JSON.parse(store.get('ev_rpriv')||'null');if(!pj)return false;const key=await crypto.subtle.importKey('jwk',pj,ECDSA,false,['sign']);
  const at=Date.now(),id=Math.random().toString(36).slice(2,10);const seen=JSON.parse(store.get('ev_rseen')||'[]');seen.push(id);store.set('ev_rseen',JSON.stringify(seen.slice(-40)));   // so your own game doesn't reload
  const sig=b64e(await crypto.subtle.sign(SIGN,key,new TextEncoder().encode(`reload|${to}|${at}|${id}`)));
  const r=await fetch(RELAY.url,{method:'POST',body:JSON.stringify({k:'reload',to,at,id,sig})});return r.ok;}
// messages for everyone (alerts, countdowns, events) travel the same signed way
relaySay=async(kind,val)=>{const pj=JSON.parse(store.get('ev_rpriv')||'null');if(!pj)return false;const key=await crypto.subtle.importKey('jwk',pj,ECDSA,false,['sign']),at=Date.now(),id=Math.random().toString(36).slice(2,10),seen=JSON.parse(store.get('ev_rseen')||'[]');seen.push(id);store.set('ev_rseen',JSON.stringify(seen.slice(-40)));
  const sig=b64e(await crypto.subtle.sign(SIGN,key,new TextEncoder().encode(`say|all|${at}|${id}|${kind}|${val}`))),r=await fetch(RELAY.url,{method:'POST',body:JSON.stringify({k:'say',to:'all',at,id,kind,val,sig})});return r.ok;};
async function relaySetup(){const kp=await crypto.subtle.generateKey(ECDSA,true,['sign','verify']);const priv=await crypto.subtle.exportKey('jwk',kp.privateKey),pub=await crypto.subtle.exportKey('jwk',kp.publicKey);
  store.set('ev_rpriv',JSON.stringify(priv));store.set('ev_rpub',JSON.stringify({kty:'EC',crv:'P-256',x:pub.x,y:pub.y}));}
function relayFile(){return JSON.stringify(JSON.parse(store.get('ev_rpub')||'{}'),null,1);}
relayDraw=async el=>{if(!el)return;const mine=JSON.parse(store.get('ev_rpub')||'null');if(!RELAY.pubJwk)await relayKey();const site=RELAY.pubJwk;
  const ready=mine&&site&&mine.x===site.x&&mine.y===site.y;
  let h='<h4>Reload everyone on the website</h4>';
  if(ready)h+='<div class="row"><button type="button" class="chip" data-relay="send">Reload everyone</button></div>';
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
  look_debris:["Barrels, sails, broken masts. The storm scattered them everywhere.",'frightened'],
  look_wreck:["A whole ship, stuck in the ice. I hope everyone got off okay.",'surprised'],
  look_hut:["That's the hut the others ran to. I hope they made it.",'frightened'],
  look_arch:["An arch made of solid ice! It's glowing blue.",'surprised'],
  // the town
  look_bigigloo:["The biggest igloo in the valley. That must be the Emperor's.",'surprised'],
  look_guard:["A guard. He looks very serious, and a little sleepy.",'happy'],
  look_house_igloo:["A penguin home, built from blocks of snow.",'happy'],
  look_house_cabin:["A little cabin made from shipwreck wood. Clever!",'happy'],
  look_house_block:["Snow-block walls and ice windows. So cosy!",'happy'],
  look_station:["A real research station! Scientists must stay here.",'surprised'],
  look_stall_fish:["Fresh fish! The penguins' favourite snack.",'happy'],
  look_stall_soup:["Krill soup? Krill are tiny shrimp. I'll pass, thanks!",'surprised'],
  look_stall_pebble:["Pebbles for sale! Some penguins give pebbles as presents.",'happy'],
  look_stall_crate:["Wreck finds? Hey, some of this is from our ship!",'surprised'],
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
  look_fishstore:["The mothers' fish store. It smells very, very fishy.",'surprised'],
  look_recycle:["The recycling bins. Trash goes in here, not in the sea!",'determined'],
  look_windbreak:["Bram's windbreak still has gaps. It needs more wood.",'determined'],
  look_windbreak_fixed:["The windbreak's finished. No more icy wind for the fathers!",'happy'],
  look_slide:["The chicks' slide! Made from an old lifeboat and planks.",'happy'],
  look_penguin_1:["Hello there!",'happy'],
  look_penguin_2:["Emperor penguins are the biggest penguins in the world.",'happy'],
  look_penguin_3:["They waddle everywhere. So cute!",'happy'],
  // inside the houses
  look_giant:["The Great Emperor. He's even bigger up close!",'frightened'],
  look_giantbed:["The Emperor's bed. It's enormous!",'surprised'],
  look_bed:["A bed! I could sleep for a week after that blizzard.",'happy'],
  look_furbed:["A fur bed. So soft and warm.",'happy'],
  look_bunk:["Bunk beds! I call the top one.",'happy'],
  look_stove:["A little stove. Finally, warm hands!",'happy'],
  look_furnace:["A furnace. It's toasty in here.",'happy'],
  look_firepit:["A fire pit. The snow walls keep the warmth in.",'happy'],
  look_table:["A table set for dinner. Fish again, I bet.",'happy'],
  look_shelf:["Books! Even penguins like a good story.",'happy'],
  look_chest:["A treasure chest! Probably full of fish.",'surprised'],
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
  if(!feelPlayer(key,300+txt.length*22)){setPMood(mood);drawPlayerPortrait(mood);}const pc=$('youPortC').getContext('2d');pc.imageSmoothingEnabled=false;pc.clearRect(0,0,64,64);pc.drawImage($('portP'),0,0);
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
// FEELINGS: every line of dialogue has two, one after the other, and the face changes half-way through the line.
// The words the voice cast reads are in voice/README.md; these are the faces that go with them. (first face, second face)
// ======================================================================
const FEEL={'girl_station_empty_2':['happy','determined'],'girl_q_fixes_intro_2_3':['happy','question'],'girl_q_radio_intro_2_3':['happy','question'],'station_again':['happy','question'],'station_wait':['happy','proud'],'station_wait_1':['surprised','determined'],'q_radio_tune_1':['happy','proud'],'q_radio_tune_1_1':['happy','determined'],'giant1':['worried','proud'],'giant2':['neutral','proud'],'elder1':['neutral','question'],'elder_who':['sad','happy'],'elder2':['happy','happy'],'after':['happy','happy'],'final':['proud','neutral'],'end':['happy','happy'],'rest':['happy','sad'],'elder_morning':['happy','happy'],'elder_day':['laugh','question'],'melt1':['happy','proud'],'melt2':['worried','worried'],'melt3':['worried','sad'],'melt4':['worried','sad'],'melt5':['worried','surprised'],'mother_plea':['worried','sad'],'parents_thanks':['happy','happy'],'bear1':['neutral','neutral'],'bird1':['neutral','proud'],'fin_intro':['surprised','worried'],'fin_what':['proud','sad'],'fin_wait':['worried','happy'],'fin_give':['happy','happy'],'fin_done':['happy','happy'],'bram_intro':['proud','worried'],'bram_why':['proud','proud'],'bram_wait':['proud','worried'],'bram_give':['happy','happy'],'bram_done':['proud','happy'],'nora_intro':['worried','worried'],'nora_wait':['happy','happy'],'nora_give':['happy','happy'],'nora_done':['happy','happy'],'tef1':['proud','happy'],'tef2':['happy','happy'],'tef_who':['question','happy'],'station_empty':['proud','happy'],'q_feast_intro_1':['happy','happy'],'q_feast_intro_2':['happy','happy'],'q_feast_intro_3':['happy','happy'],'q_feast_outro_1':['happy','happy'],'q_feast_outro_2':['question','proud'],'q_fixes_intro_1':['worried','worried'],'q_fixes_intro_2':['happy','happy'],'q_fixes_outro_1':['proud','happy'],'q_radio_intro_1':['worried','worried'],'q_radio_intro_2':['proud','proud'],'q_radio_outro_1':['surprised','happy'],'q_radio_outro_2':['happy','neutral'],'q_radio_outro_3':['happy','happy'],'girl_dock_wait':['frightened','frightened'],'girl_slide_here_goes':['frightened','determined'],'girl_slide_wheee':['happy','happy'],'girl_giant1_1':['frightened','frightened'],'girl_elder1_1':['frightened','happy'],'girl_elder1_2':['happy','happy'],'girl_elder_who_1':['happy','happy'],'girl_elder_who_2':['surprised','frightened'],'girl_giant2_1':['determined','happy'],'girl_elder2_1':['happy','happy'],'girl_after_1':['determined','determined'],'girl_final_1':['happy','happy'],'girl_rest_1':['happy','neutral'],'girl_elder_morning_1':['happy','happy'],'girl_elder_day_1':['surprised','happy'],'girl_melt1_1':['happy','happy'],'girl_melt2_1':['surprised','frightened'],'girl_melt3_1':['surprised','frightened'],'girl_melt4_1':['determined','frightened'],'girl_melt5_1':['surprised','frightened'],'girl_mother_plea_1':['determined','happy'],'girl_parents_thanks_1':['happy','happy'],'girl_st_morning_1':['neutral','happy'],'girl_st_morning_2':['happy','happy'],'girl_st_trust':['happy','determined'],'girl_st_quake':['frightened','surprised'],'girl_st_dodge':['frightened','determined'],'girl_st_top':['neutral','happy'],'girl_st_kiddos':['neutral','determined'],'girl_tef_who_1':['surprised','happy'],'girl_fin_intro_1':['happy','happy'],'girl_fin_intro_2':['surprised','surprised'],'girl_fin_what_1':['determined','determined'],'girl_fin_wait_1':['determined','happy'],'girl_fin_give_1':['happy','happy'],'girl_fin_done_1':['happy','happy'],'girl_bram_intro_1':['happy','happy'],'girl_bram_intro_2':['surprised','surprised'],'girl_bram_why_1':['neutral','determined'],'girl_bram_wait_1':['determined','happy'],'girl_bram_give_1':['happy','happy'],'girl_bram_done_1':['happy','happy'],'girl_nora_intro_1':['happy','happy'],'girl_nora_wait_1':['determined','happy'],'girl_nora_give_1':['happy','happy'],'girl_nora_done_1':['happy','happy'],'girl_station_empty_1':['happy','happy'],'girl_look_questkiosk':['surprised','happy'],'girl_q_feast_intro_3_1':['happy','determined'],'girl_q_feast_intro_3_2':['frightened','neutral'],'girl_q_feast_outro_2_1':['surprised','happy'],'girl_q_fixes_intro_2_1':['happy','determined'],'girl_q_fixes_intro_2_2':['frightened','frightened'],'girl_q_fixes_outro_1_1':['happy','happy'],'girl_q_radio_intro_2_1':['determined','determined'],'girl_q_radio_intro_2_2':['frightened','frightened'],'girl_q_radio_outro_1_1':['happy','happy'],'girl_q_radio_outro_2_1':['happy','happy'],'girl_q_radio_outro_3_1':['happy','happy'],'girl_look_debris':['frightened','frightened'],'girl_look_wreck':['surprised','frightened'],'girl_look_hut':['neutral','frightened'],'girl_look_arch':['surprised','happy'],'girl_look_bigigloo':['surprised','frightened'],'girl_look_guard':['happy','happy'],'girl_look_house_igloo':['happy','happy'],'girl_look_house_cabin':['surprised','happy'],'girl_look_house_block':['happy','happy'],'girl_look_station':['happy','surprised'],'girl_look_stall_fish':['happy','happy'],'girl_look_stall_soup':['frightened','happy'],'girl_look_stall_pebble':['happy','happy'],'girl_look_stall_crate':['surprised','surprised'],'girl_look_stall_ice':['surprised','happy'],'girl_look_stall_shell':['happy','happy'],'girl_look_choir':['happy','surprised'],'girl_look_snowball':['happy','happy'],'girl_look_builders':['happy','happy'],'girl_look_huddle':['happy','determined'],'girl_look_creche':['happy','happy'],'girl_look_pond':['annoyed','determined'],'girl_look_pond_clean':['happy','happy'],'girl_look_bay':['happy','surprised'],'girl_look_bay_clean':['happy','happy'],'girl_look_fishstore':['annoyed','happy'],'girl_look_recycle':['determined','happy'],'girl_look_windbreak':['frightened','determined'],'girl_look_windbreak_fixed':['happy','happy'],'girl_look_slide':['surprised','happy'],'girl_look_penguin_1':['happy','happy'],'girl_look_penguin_2':['surprised','surprised'],'girl_look_penguin_3':['happy','happy'],'girl_look_giant':['frightened','surprised'],'girl_look_giantbed':['surprised','annoyed'],'girl_look_bed':['neutral','neutral'],'girl_look_furbed':['happy','happy'],'girl_look_bunk':['happy','happy'],'girl_look_stove':['happy','happy'],'girl_look_furnace':['happy','happy'],'girl_look_firepit':['surprised','happy'],'girl_look_table':['neutral','happy'],'girl_look_shelf':['happy','surprised'],'girl_look_chest':['happy','surprised'],'girl_look_picture':['happy','happy'],'girl_look_barrel':['surprised','happy'],'girl_look_rack':['happy','neutral'],'girl_look_workbench':['surprised','determined'],'girl_look_torch':['happy','happy'],'girl_look_desk':['surprised','determined'],'girl_look_poster':['happy','happy'],'girl_act_first_trash':['happy','happy'],'girl_act_net':['happy','happy'],'girl_look_canyon':['surprised','frightened'],'girl_look_cave':['surprised','surprised'],'girl_look_crystal':['happy','happy'],'girl_act_slipped':['annoyed','annoyed'],'girl_act_plank1':['determined','neutral'],'girl_act_plank3':['happy','happy'],'girl_act_recycle':['happy','happy'],'girl_act_takefish':['happy','happy'],'girl_act_pet':['happy','happy'],'girl_bed_night':['neutral','determined'],'girl_bed_morning':['happy','happy'],'girl_act_hatch':['surprised','happy'],'girl_act_dig':['surprised','happy'],'girl_act_whistle':['determined','happy'],'girl_wx_storm':['frightened','determined'],'girl_wx_rain':['surprised','frightened'],'girl_wx_aurora':['surprised','happy']};
let feelT=null;
function feelPlayer(k,ms){const f=FEEL['girl_'+k];if(!f)return null;setPMood(f[0]);drawPlayerPortrait(f[0]);clearTimeout(feelT);feelT=setTimeout(()=>{setPMood(f[1]);drawPlayerPortrait(f[1]);if(SAY.k===k){const pc=$('youPortC').getContext('2d');pc.clearRect(0,0,64,64);pc.drawImage($('portP'),0,0);}},ms);return f;}

// ======================================================================
// TEF STATION QUESTS: after the ice rescue, the quest terminal at the TEF Station hands out quests.
// The quests themselves are further down (search for QUESTS.push). Several can be active at once.
// Step types: visit (walk to a spot), collect (have items; take:true hands them in at the end),
// talk (a penguin says a line), deliver (bring items to a spot), fix (hold a button at one or more spots),
// herd (lost chicks: walk up to one and it follows you; lead them home), tune (find a radio signal on the TEF computer),
// use (press the button at the computer: use(q) says what happens), or a step with its own tick(a,q) that returns true when it is done.
// A step can have look (what the camera shows when it starts), prog(spot,i,k) (what you see while you hold), scene(next) (how it ends).
// Voice files: the station's lines are q_<id>_intro_1 ... q_<id>_outro_1, a talk step's line is q_<id>_talk_<step>.
// ======================================================================
const QUESTS=[];
const QST={act:[],done:[],flags:{}};   // act: [{id,step,fixed:[],taken:[],home:0}]; flags: things already fixed in the world
const qById=id=>QUESTS.find(q=>q.id===id);
const qAct=id=>QST.act.find(a=>a.id===id);
function questsOpen(){return storyDone&&EPI.k>=5;}
function nextQuest(){if(!awake())return null;return QUESTS.find(q=>!QST.done.includes(q.id)&&!qAct(q.id)&&(!q.after||QST.done.includes(q.after)))||null;}
function aDone(a){const q=qById(a.id);return !!q&&a.step>=q.steps.length;}
function questReady(){return questsOpen()&&(QST.act.some(aDone)||!!nextQuest());}
// How far a "collect" step is. Only what you did for this quest counts: the part you picked up at its place, or the fish you caught since the step began.
// What happens to be in your bag already (from the market, a chest, the snow) does not finish a quest for you.
function stepGot(s,a){return s.pick?(a.taken||[]).length:a.got||0;}
function questCaught(id){if(!questsOpen())return;let hit=false;for(const a of [...QST.act]){const q=qById(a.id),s=q.steps[a.step];if(s&&s.do==='collect'&&!s.pick&&s.item===id&&stepGot(s,a)<s.n){a.got=(a.got||0)+1;hit=true;refreshQ();}}if(hit)questFound(id);}   // (endFish calls this for every catch)
function questFound(id){if(FOUND[id]&&!QST.flags['got_'+id]){QST.flags['got_'+id]=true;qQueue(()=>foundShot(id,FOUND[id]));}}
function stepText(q,a){const s=q.steps[a.step];if(!s)return 'go back to the TEF Station';
  if(s.do==='collect')return `${s.text} (${Math.min(stepGot(s,a),s.n)}/${s.n})`;
  if(s.do==='fix'&&s.spots.length>1)return `${s.text} (${(a.fixed||[]).length}/${s.spots.length})`;
  if(s.do==='herd'){const f=STRAYS.filter(c=>c.fol).length;return `${s.text} (${a.home||0}/${s.n})${f?`, ${f} following you`:''}`;}
  return s.text;}
function questObj(){if(chapter!=='free')return null;const eo=epiObj();if(eo)return eo;if(questsOpen()&&!QST.act.length&&QUESTS.every(q=>QST.done.includes(q.id)))return 'More quests are coming soon to the TEF Station';const a=QST.act.find(x=>!aDone(x)&&qById(x.id).kind==='main')||QST.act.find(x=>!aDone(x))||QST.act[0];
  if(a){const q=qById(a.id);return `${q.title}: ${stepText(q,a)}`;}
  if(questsOpen()&&!awake())return 'Look inside the orange hut on stilts';if(questsOpen()&&nextQuest())return 'Teffy has a quest for you in the TEF Station';return null;}
// ---------- the TEF computer: an old beige monitor inside the station. It gives out the quests ----------
// (the model follows MocaCad's own block model: a deep square frame, a teal-green screen and slatted vents down both sides)
const CSTN=ROOMS.find(r=>r.kind==='station');
const QK=(()=>{const R=CSTN,[x,z]=toWorld(R,-0.35,-0.45),[cx,cz]=toWorld(R,-0.35,-1.55),y=R.y;
  const g=grp(scene,cx,y+0.04,cz);g.rotation.y=R.rot;const BG=0xd6cbb2,B2=0xc2b699,B3=0xa89c80,DK=0x26221e,W=0xe9e2d0,P=[];
  // the desk
  P.push([2.0,0.1,1.05,0x6d5a44,0,0.74,0.02],[0.1,0.7,0.95,0x57462f,-0.9,0.35,0],[0.1,0.7,0.95,0x57462f,0.9,0.35,0],[1.8,0.5,0.06,0x4c3d29,0,0.45,-0.42]);
  // foot and neck
  P.push([1.0,0.07,0.62,B2,0,0.825,-0.12],[0.86,0.05,0.5,BG,0,0.88,-0.12],[0.34,0.16,0.3,B3,0,0.97,-0.16]);
  // the deep body behind, with a lid on top
  P.push([1.34,1.16,0.72,DK,0,1.68,-0.34],[1.42,0.1,0.76,B2,0,2.28,-0.34],[1.3,0.06,0.62,W,0,2.35,-0.36],[1.42,0.1,0.76,B3,0,1.09,-0.34],[1.38,1.2,0.08,B2,0,1.68,-0.70]);
  // the slats down both sides: they stick out a little, with dark gaps between them
  for(const s of[-1,1])for(let i=0;i<4;i++){P.push([0.12,0.15,0.80,i%2?B2:BG,s*0.70,1.24+i*0.295,-0.38]);P.push([0.1,1.2,0.12,B3,s*0.68,1.68,-0.05]);}
  // the front frame, and the step down to the glass
  P.push([1.62,0.2,0.2,BG,0,2.33,0.10],[1.62,0.24,0.2,BG,0,1.07,0.10],[0.2,1.46,0.2,BG,-0.71,1.70,0.10],[0.2,1.46,0.2,BG,0.71,1.70,0.10],[1.24,0.05,0.1,B3,0,2.215,0.08],[1.24,0.06,0.12,0xb9bec4,0,1.215,0.10],[0.05,1.0,0.1,B3,-0.595,1.71,0.08],[0.05,1.0,0.1,B3,0.595,1.71,0.08]);
  P.push([0.16,0.05,0.03,B3,0.42,1.02,0.21],[0.4,0.05,0.03,DK,-0.42,1.02,0.21]);
  // keyboard and mouse
  P.push([0.95,0.05,0.32,BG,-0.1,0.815,0.33],[0.18,0.05,0.24,BG,0.62,0.81,0.34]);for(let r=0;r<3;r++)for(let k=0;k<9;k++)P.push([0.08,0.03,0.07,k===8&&r===1?0x39c26a:W,-0.49+k*0.098,0.85,0.23+r*0.09]);
  const m=mergeBoxes(P);m.castShadow=!LITE;g.add(m);
  const cv=document.createElement('canvas');cv.width=320;cv.height=264;const st=new THREE.CanvasTexture(cv);st.minFilter=THREE.LinearFilter;st.generateMipmaps=false;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.17,0.97),new THREE.MeshBasicMaterial({map:st,toneMapped:false,fog:false}));scr.position.set(0,1.715,0.055);g.add(scr);
  const blink=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0x4dff88}));blink.scale.set(0.06,0.05,0.03);blink.position.set(0.6,1.02,0.215);g.add(blink);
  // one ! above the monitor, and one at the foot of the stairs, where it does not cover the big screen on the roof
  const mk2=grp(g,0,2.95,0.1);mk2.scale.setScalar(0.62);g.add(mk2);mk2.visible=false;
  const [dx,dz]=toWorld(R,1.4,3.9+R.stairs.len+0.5),mk=grp(scene,dx,y+1.7,dz);mk.scale.setScalar(2.0);for(const h of[mk,mk2]){h.add(qmark3('!'),qmark3('?'));h.children[1].visible=false;}scene.add(mk);mk.visible=false;mk.userData.noDev=true;g.userData.noDev=true;
  R.walls.push({x0:-1.38,x1:0.68,z0:-2.3,z1:-0.98});
  return {x,z,y,g,mk,mk2,blink,cv,st,R,mky:y+1.7};})();
LOOKS.push({k:'questkiosk',x:QK.g.position.x,y:QK.y+1.7,z:QK.g.position.z,s:1.0,R:CSTN,alt:null});
// ---------- dialogue: the station's own lines, and the ones built from each quest ----------
D.station_wait={who:'station',t:"You still have a job to finish, voyager. Your task board shows you the next step!",c:[["On it!",null,'determined',()=>setTimeout(boardDrop,700)]]};
D.station_empty={who:'station',t:"Great work, voyager! New quests are on their way to the station. Check back soon.",c:[["See you soon!",null,'happy'],["Can I do a job again?",'station_again','determined']]};
D.station_again={who:'station',t:"Of course you can! There is always somebody in this valley who is happy to see you. Which one would you like to do again?",c:[]};   // the answers are filled in by openQuests
// (the first time you meet, and everything Teffy says about herself: p77c_wake)
function questNodes(q){const id='q_'+q.id;
  q.intro.forEach((t,i)=>{const last=i===q.intro.length-1;D[`${id}_intro_${i+1}`]={who:q.giver||'station',t,c:last?[[q.yes||"I'll do it!",null,'determined',()=>acceptQuest(q)],["Not now",null,'neutral']]:[["Go on",`${id}_intro_${i+2}`,'neutral']]};});
  (q.outro||["Thank you, voyager!"]).forEach((t,i,arr)=>{const last=i===arr.length-1,who=(q.outroWho&&q.outroWho[i])||q.giver||'station';
    D[`${id}_outro_${i+1}`]={who,t,c:last?[[q.thanks||"Thanks!",null,'happy',()=>finishQuest(q)]]:[[(q.outroReply&&q.outroReply[i])||"Go on",`${id}_outro_${i+2}`,'happy']]};});
  q.steps.forEach((s,i)=>{if(s.do==='talk')D[`${id}_talk_${i+1}`]={who:s.who,e:'happy',t:s.line,c:[[s.reply||'Okay!',null,'happy',()=>advanceQuest(q)]]};if(s.do==='tune')D[`${id}_tune_1`]={who:'station',t:s.line,c:[[s.reply,null,'determined',()=>qQueue(()=>openTuner(q))]]};});}
function openQuests(){
  if(!questsOpen()||!awake()){wakeUse();return;}   // still asleep: The Sleeping Computer (p77c_wake)
  D.station_again.c=[...QST.done.map(qById).filter(q=>q&&!q.noAgain&&!qAct(q.id)).map(q=>[q.title,null,'determined',()=>acceptQuest(q)]),['Not now',null,'neutral']];
  const u=QST.act.find(a=>{const s=qById(a.id).steps[a.step];return s&&s.do==='tune';});if(u){talk(`q_${u.id}_tune_1`);return;}
  const r=QST.act.find(aDone);if(r){talk(`q_${r.id}_outro_1`);return;}
  const n=nextQuest();if(n){const L=D[`q_${n.id}_intro_${n.intro.length}`];L.c=L.c.slice(0,2);if(QST.done.some(id=>(qById(id)||{noAgain:1}).noAgain!==true))L.c.push(["Can I do an old job again?",'station_again','happy']);talk(`q_${n.id}_intro_1`);return;}
  if(QST.act.length){talk('station_wait');return;}
  talk('station_empty');}
function refreshQ(){refreshObj();if($('tasks').classList.contains('open'))drawTasks();}
function acceptQuest(q){if(qAct(q.id))return;const a={id:q.id,step:0,fixed:[],taken:[],home:0,got:0,again:QST.done.includes(q.id)};if(q.reset)q.reset();QST.act.push(a);stepSetup(q,a);if(!mfx('accept'))chirp(5);refreshQ();if(!stepLook(q,a,[q.title,q.kind==='side'?'Side quest':'Main quest']))toast(q.kind==='side'?'New side quest':'New quest',q.title);}
// the camera shows you where to go next
function stepLook(q,a,title){const s=q.steps[a.step];if(!s||!s.look)return false;qQueue(()=>{if(qAct(q.id)!==a||q.steps[a.step]!==s)return;lookShot(typeof s.look==='function'?s.look():s.look,title);});return true;}
function advanceQuest(q){const a=qAct(q.id);if(!a)return;const s=q.steps[a.step];stepTeardown(q,a);a.step++;a.fixed=[];a.taken=[];a.home=0;a.got=0;if(!mfx('coin'))chirp(4);if(s&&s.end)s.end();stepSetup(q,a);refreshQ();
  // first how the step ends, then where the next one is
  const next=()=>{if(qAct(q.id)!==a)return;if(aDone(a)){if(q.autoFinish)qQueue(()=>{if(qAct(q.id)===a)talk(`q_${q.id}_outro_1`);});else toast('Quest step done','Go back to the TEF Station');return;}if(!stepLook(q,a))toast('Quest updated',q.steps[a.step].text);};
  if(s&&s.scene)qQueue(()=>s.scene(()=>setTimeout(next,60)));else next();}
function finishQuest(q){const a=qAct(q.id);if(!a)return;const peb=a.again?5:q.pebbles||10;for(const s of q.steps)if(s.do==='collect'&&s.take)invTake(s.item,s.n);
  const got=[['pebble','+'+peb+' pebbles']];if(!a.again&&q.reward&&ITEMS[q.reward.item]){invAdd(q.reward.item,q.reward.n||1);drawHotbar();got.push([q.reward.item,ITEMS[q.reward.item].name+((q.reward.n||1)>1?' x'+q.reward.n:'')]);}
  QST.act=QST.act.filter(x=>x!==a);if(!QST.done.includes(q.id))QST.done.push(q.id);chirp(8);addPeb(peb,'quest reward');qQueue(()=>questBanner(q,got));if(q.onDone)q.onDone();refreshQ();
  if(nextQuest())setTimeout(()=>toast('The TEF Station','has another quest for you'),6200);}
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
const strayFree=(x,z)=>Math.abs(standY(x,z)-GY)<0.3&&Math.hypot(x-POND.x,z-POND.z)>POND.r+2&&!colliders.some(c=>x>c.x0-1&&x<c.x1+1&&z>c.z0-1&&z<c.z1+1)&&!ROOMS.some(R=>Math.hypot(R.x-x,R.z-z)<(R.bound||5)+1);
function makeStray(s,i){const an=i/s.n*Math.PI*2+0.4,r=s.r0+(i%2)*s.r1;let x=s.x+Math.cos(an)*r,z=s.z+Math.sin(an)*r;
  // every chick stands well away from the cr\u00e8che (at least 16 steps), on open ground, so you really have to bring it home
  {const d=Math.hypot(x-s.homeX,z-s.homeZ),a0=Math.atan2(z-s.homeZ,x-s.homeX);out:for(let q=0;q<14;q++)for(const e of[0,1,-1]){if(!q&&e)continue;const a=a0+e*q*0.16,D=Math.max(16+(i%3)*1.5,d);const X=s.homeX+Math.cos(a)*D,Z=s.homeZ+Math.sin(a)*D;if(strayFree(X,Z)){x=X;z=Z;break out;}}}
  const c=makeChick(x,z);c.home=new THREE.Vector3(s.homeX+(i-s.n/2)*0.9,GY,s.homeZ+(i%2)*0.8);c.going=false;c.done=false;c.fol=0;const m=emote('!','#3a86ff',true);m.position.y=1.7;c.g.add(m);c.mk=m;STRAYS.push(c);return c;}
function makeChick(x,z){const g=grp(scene,x,groundY(x,z),z),b=grp(g,0,0,0);box(b,0.7,0.7,0.6,0xc9d2de,0,0.5,0);box(b,0.5,0.45,0.45,0x26324d,0,1.05,0);box(b,0.36,0.3,0.06,0xffffff,0,1.0,0.23);
  box(b,0.1,0.1,0.06,0x15161c,-0.1,1.05,0.27);box(b,0.1,0.1,0.06,0x15161c,0.1,1.05,0.27);box(b,0.14,0.1,0.18,0x1d1410,0,0.95,0.32);const l=grp(b,-0.38,0.7,0),r=grp(b,0.38,0.7,0);box(l,0.1,0.4,0.3,0xaab5c5,0,-0.2,0);box(r,0.1,0.4,0.3,0xaab5c5,0,-0.2,0);
  outline(b,0.04);return {g,b,l,r,t:rnd()*6};}
// ---------- every frame ----------
function tickQuests(dt){tickHold(dt);computerTick(dt);trailMark();
  for(const o of QOBJ)if(o.g){const m=o.g.children[o.g.children.length-1];if(m&&(m.isSprite||m.isMark))m.position.y=(o.p.my||(o.kind==='pick'?1.6:2.2))+Math.sin(time*3+o.i)*0.1;}
  for(let i=STRAYS.length-1;i>=0;i--){const c=STRAYS[i];if(c.gone){scene.remove(c.g);STRAYS.splice(i,1);continue;}c.t+=dt;const g=c.g.position;
    if(c.going){const dx=c.home.x-g.x,dz=c.home.z-g.z,d=Math.hypot(dx,dz);if(d>0.2){const st=Math.min(d,4.2*dt);g.x+=dx/d*st;g.z+=dz/d*st;c.g.rotation.y=Math.atan2(dx,dz);c.b.position.y=Math.abs(Math.sin(c.t*16))*0.18;}else{c.going=false;c.done=true;c.b.position.y=0;heart(g,3);if(c.temp)c.leave=6;}}
    else if(c.fol){const [tx,tz]=trailBack(1.3+c.fol*1.15),dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d>0.25){const st=Math.min(d,Math.min(7.5,1.5+d*2.4)*dt);g.x+=dx/d*st;g.z+=dz/d*st;c.g.rotation.y=lerpA(c.g.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*10));c.b.position.y=Math.abs(Math.sin(c.t*15))*0.2;c.l.rotation.z=-0.6-Math.abs(Math.sin(c.t*15))*0.5;c.r.rotation.z=0.6+Math.abs(Math.sin(c.t*15))*0.5;}else c.b.position.y*=0.8;}
    else if(!c.done){c.b.position.y=Math.abs(Math.sin(c.t*5))*0.05;c.l.rotation.z=-0.3-Math.abs(Math.sin(c.t*9))*0.5;c.r.rotation.z=0.3+Math.abs(Math.sin(c.t*9))*0.5;c.g.rotation.y+=dt*0.6;}
    if(!cut||!c.temp)g.y=groundY(g.x,g.z);if(c.leave>0&&!cut){c.leave-=dt;if(c.leave<=0)c.gone=true;}}
  if(stage!=='play'||chapter!=='free')return;const p=player.position;
  for(const a of [...QST.act]){const q=qById(a.id),s=q.steps[a.step];if(!s)continue;
    if(s.pick)for(const o of QOBJ)if(o.a===a&&o.kind==='pick'&&!a.taken.includes(o.i)&&Math.hypot(p.x-o.g.position.x,p.z-o.g.position.z)<1.8){a.taken.push(o.i);scene.remove(o.g);invAdd(o.p.id);drawHotbar();popSnd();actionbar('+1 '+ITEMS[o.p.id].name);questFound(o.p.id);refreshQ();}
    if(s.tick&&s.tick(a,q)){advanceQuest(q);continue;}   // (a step can watch for something itself)
    if(s.do==='visit'&&Math.hypot(p.x-s.x,p.z-s.z)<(s.r||5))advanceQuest(q);
    else if(s.do==='collect'&&stepGot(s,a)>=s.n)advanceQuest(q);
    else if(s.do==='herd'){const near=Math.hypot(p.x-s.homeX,p.z-s.homeZ)<8.5;let ch=0;for(const o of QOBJ)if(o.a===a&&o.kind==='herd'&&!o.c.going&&!o.c.done){const c=o.c,g=c.g.position;
        if(!c.fol){if(Math.hypot(p.x-g.x,p.z-g.z)<3.2&&!cut){c.fol=1+STRAYS.filter(x=>x.fol).length;if(c.mk){c.g.remove(c.mk);c.mk=null;}chirp(5+c.fol*2);heart(g,5);actionbar(c.fol===1?'The chick follows you. Lead it to the cr\u00e8che!':`${c.fol} chicks are following you`);ch=1;}}
        else if(near){c.fol=0;c.going=true;a.home=(a.home||0)+1;chirp(8+a.home*2);ch=1;}}
      if(ch){let n=0;for(const c of STRAYS)if(c.fol)c.fol=++n;refreshQ();}
      if((a.home||0)>=s.n&&QOBJ.filter(o=>o.a===a&&o.kind==='herd').every(o=>o.c.done))advanceQuest(q);}}}
// the path you walked, so the chicks can walk it after you in a line
const TRL=[];function trailMark(){const p=player.position,l=TRL[0];if(!l||Math.hypot(p.x-l[0],p.z-l[1])>0.4){TRL.unshift([p.x,p.z]);if(TRL.length>40)TRL.pop();}}
function trailBack(d){const p=player.position;let x=p.x,z=p.z;for(const q of TRL){const s=Math.hypot(q[0]-x,q[1]-z);if(s>=d&&s>0)return [x+(q[0]-x)*d/s,z+(q[1]-z)*d/s];d-=s;x=q[0];z=q[1];if(s>14)return q;}return [x,z];}
// a fix spot you are standing next to (for the action button)
function questFixNear(p){for(const o of QOBJ)if(o.kind==='fix'&&Math.hypot(p.x-o.g.position.x,p.z-o.g.position.z)<(o.p.r||2.4)&&(o.p.R==null||o.p.R===curRoom))return o;return null;}
// handing things over: you do it yourself, with the action button, when you stand at the right place
function questGiveNear(p){if(cut||curRoom)return null;for(const a of QST.act){const q=qById(a.id),s=q.steps[a.step];if(s&&s.do==='deliver'&&Math.hypot(p.x-s.x,p.z-s.z)<(s.r||4))return {q,a,s};}return null;}
function doQuestGive(){const o=questGiveNear(player.position);if(!o)return;const {q,s}=o,miss=(s.items||[]).filter(([id,n])=>invCount(id)<n);
  if(miss.length){actionbar((s.need||'You need more for this')+'. Still missing: '+miss.map(([id,n])=>`${n-invCount(id)} ${ITEMS[id].name}`).join(', '));return;}
  (s.items||[]).forEach(([id,n])=>invTake(id,n));drawHotbar();popSnd();if(s.fx)s.fx();advanceQuest(q);}
function doQuestFix(){const o=questFixNear(player.position);if(!o)return;const s=o.q.steps[o.a.step];
  holdPrompt({low:true,label:s.verb||'Hold to fix',dur:s.hold||1.6,onDone:()=>{if(!QOBJ.includes(o))return;o.a.fixed.push(o.i);scene.remove(o.g);QOBJ.splice(QOBJ.indexOf(o),1);puff(o.g.position.x,o.g.position.y+0.8,o.g.position.z,8,1);popSnd();
    if(s.prog)s.prog(o.p,o.i,1);workEnd();if(s.done)s.done(o.p,o.i);if(o.a.fixed.length>=s.spots.length)advanceQuest(o.q);else refreshQ();}});workStart(o,s);}
// quest places on the map
function questMarks(){const out=epiMarks();for(const a of QST.act){const q=qById(a.id),s=q.steps[a.step];if(!s)continue;
  if(s.do==='tune'||s.do==='use'||s.do==='enter')out.push({n:q.title,p:[QK.x,QK.z],c:'#15b3b5',g:'!',hi:true});
  if(s.do==='visit'||s.do==='deliver')out.push({n:q.title,p:[s.x,s.z],c:'#15b3b5',g:'!',hi:true});
  for(const o of QOBJ)if(o.a===a){if(o.kind==='herd'){if(!o.c.done&&!o.c.going&&!o.c.fol)out.push({n:'Lost chick',p:[o.c.g.position.x,o.c.g.position.z],c:'#3a86ff',g:'!',hi:true});}else out.push({n:q.title,p:[o.g.position.x,o.g.position.z],c:o.kind==='fix'?'#f2c14e':'#15b3b5',g:o.kind==='fix'?'\u2692':'!',hi:true});}}
  return out;}
// quests in the Tasks list
function questCards(L){const add=(q,a)=>{const n=q.steps.length,k=a?Math.min(a.step,n):n,d=document.createElement('div');d.className='task'+(a?'':' done');
    d.innerHTML=`<img src="img/globe-turquoise.png" alt=""><div><b>${esc(q.title)}${a?'':' \u2714'}</b><span>${a?esc(k<n?stepText(q,a):'Go back to the TEF Station'):'Finished'}</span><span class="w">${q.kind==='side'?'Side quest':'Main quest'} \u00b7 TEF Station</span>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${k}"><i style="width:${n?k/n*100:100}%"></i></div><span class="n">${k} / ${n} steps</span></div>`;L.appendChild(d);};
  QST.act.forEach(a=>add(qById(a.id),a));QST.done.filter(id=>!qAct(id)).map(qById).filter(Boolean).forEach(q=>add(q,null));}
// saving and loading
function questSave(){return {act:QST.act.map(a=>({id:a.id,step:a.step,fixed:[...(a.fixed||[])],taken:[...(a.taken||[])],got:a.got||0,again:!!a.again})),done:[...QST.done],flags:{...QST.flags}};}
function questLoad(o){for(const a of QST.act)stepTeardown(qById(a.id),a);QST.act=[];QST.done=Array.isArray(o.done)?o.done.filter(qById):[];QST.flags=o.flags||{};
  for(const x of(o.act||[])){const q=qById(x.id);if(!q)continue;const a={id:x.id,step:x.step|0,fixed:x.fixed||[],taken:x.taken||[],home:0,got:Math.max(0,x.got|0),again:!!x.again};QST.act.push(a);stepSetup(q,a);}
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
  const W=innerWidth,H=innerHeight;let x=W/2,y=o.low?H-Math.max(84,H*0.17):H*0.62;if(o.random){x=o.side==='left'?W*(0.12+Math.random()*0.26):o.side==='right'?W*(0.62+Math.random()*0.26):W*(0.18+Math.random()*0.64);y=H*(0.26+Math.random()*0.42);}e.style.left=x+'px';e.style.top=y+'px';e.classList.add('on');
  e.style.setProperty('--p',0);e.querySelector('.hpT i').style.width='100%';return c;}
function tickHold(dt){const c=HLD.cur;if(!c)return;const e=HLD.el;
  if(c.down||c.kdown)c.p=Math.min(1,c.p+dt/c.dur);else c.p=Math.max(0,c.p-dt/c.dur*0.6);e.style.setProperty('--p',c.p.toFixed(3));
  if(c.timer){c.t+=dt;e.querySelector('.hpT i').style.width=Math.max(0,100*(1-c.t/c.timer))+'%';if(c.t>=c.timer&&c.p<1){c.cancel();if(c.o.onFail)c.o.onFail();return;}}
  if(c.p>=1){c.cancel();if(c.o.onDone)c.o.onDone();}}
// the TEF Station's portrait in the dialogue box: its screen with the globe
function drawStationPortrait(){const r=pctx('portE');r('#0b2f33',4,4,56,56);r('#15b3b5',6,6,52,52);r('#0d3b40',10,10,44,36);r('#e8f1f4',10,49,44,7);r('#ffd94a',46,51,5,3);r('#8a8f99',50,0,2,8);
  const im=logoImg('img/globe-white.png'),x=$('portE').getContext('2d');if(im.naturalWidth){x.imageSmoothingEnabled=true;x.drawImage(im,19,13,26,26);x.imageSmoothingEnabled=false;}}
// ======================================================================
// THE TEF COMPUTER'S SCREEN AND VOICE
// Green code types itself in the background without ever stopping; the green TEF globe flickers in the middle like a badly
// tuned old set, and pulses while the computer talks. The same picture is on the monitor in the room and, when you use it,
// on a big monitor that fills the page.
// ======================================================================
const CODE=['boot tef_os 2.6 ........ ok','load penguins.db  [all friends]','sea_ice.depth -> 1.4 m','while (ice.melting) { help(); }','if (trash.found) recycle(trash);','ping headquarters ... retry','let krill = count(bay);','watch(colony, every: 5 min);','air = -18 C   wind = 22 km/h','eggs.forEach(e => e.keepWarm());','save planet.progress','voyager.signal = strong','for (c of creche) feed(c);','radio.tune(tef, 1);','map.scan(valley) .... 100%','if (storm) shelter(everyone);','snow.melt_rate = rising','chicks.lost ? find(chicks) : rest()','log("one more day, well done")','quest.queue -> next','plastic.count -= 1;','return home_safe;'];
const CRT={lines:[],cur:'',n:0,k:0,talk:0,say:0,glitch:0,next:1.6,logo:null,on:false,t3:0,t2:0,seed:1,face:0,mood:'neutral',who:'',keep:false,top:0.6};
function crtCode(dt){CRT.k+=dt*46;while(CRT.k>=1){CRT.k--;if(!CRT.cur){CRT.cur=CODE[(CRT.seed=(CRT.seed*7+3)%101)%CODE.length];CRT.n=0;}if(++CRT.n>=CRT.cur.length+9){CRT.lines.push(CRT.cur);if(CRT.lines.length>26)CRT.lines.shift();CRT.cur='';}}
  CRT.next-=dt;if(CRT.next<0){CRT.glitch=0.16+Math.random()*0.26;CRT.next=1.1+Math.random()*2.6;}CRT.glitch=Math.max(0,CRT.glitch-dt);CRT.say=Math.max(0,CRT.say-dt);
  CRT.talk+=((CRT.say>0?0.55+0.45*Math.abs(Math.sin(time*17)*Math.sin(time*6.1)):0)-CRT.talk)*Math.min(1,dt*18);}
function crtLogo(){if(CRT.logo)return CRT.logo;const im=logoImg('img/globe-white.png');if(!im.naturalWidth)return null;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),s=Math.min(256/im.naturalWidth,256/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;x.drawImage(im,(256-w)/2,(256-h)/2,w,h);x.globalCompositeOperation='source-in';x.fillStyle='#3dff8a';x.fillRect(0,0,256,256);return CRT.logo=c;}
function crtPaint(x,W,H,up){const t=time,R=Math.random,u=H/264,fs=Math.round(12.5*u),lh=fs*1.32,g=CRT.glitch>0?1:0;
  x.globalAlpha=1;x.fillStyle='#04211a';x.fillRect(0,0,W,H);for(let i=0;i<6;i++){x.fillStyle=i%2?'rgba(20,120,96,.16)':'rgba(10,80,66,.10)';x.fillRect(0,i*H/6,W,H/6);}   // the soft bands of an old tube
  // the code, always writing itself
  x.font=`${fs}px ui-monospace,Consolas,monospace`;x.textBaseline='top';x.textAlign='left';const rows=Math.floor((H-8*u)/lh),L=CRT.lines.slice(-(rows-1));
  L.forEach((s,i)=>{x.fillStyle=`rgba(64,235,130,${(0.24+0.34*(i/rows)).toFixed(2)})`;x.fillText(s,10*u,5*u+i*lh);});
  const cs=CRT.cur.slice(0,CRT.n);x.fillStyle='rgba(150,255,190,.95)';x.fillText('> '+cs+((t*3|0)%2?'\u2588':''),10*u,5*u+L.length*lh);
  // the globe: dimmed code behind it, then the logo cut into strips that jump when the picture breaks up
  const F=CRT.face,lg=crtLogo(),cy=H*(up?0.36:0.5),S=H*(up?0.52:0.66)*(1+CRT.talk*0.07),rg=x.createRadialGradient(W/2,cy,S*0.2,W/2,cy,S*0.72);rg.addColorStop(0,'rgba(3,26,19,.94)');rg.addColorStop(0.7,'rgba(3,26,19,.80)');rg.addColorStop(1,'rgba(3,26,19,0)');x.fillStyle=rg;x.fillRect(0,cy-S*0.75,W,S*1.5);
  if(lg){const n=g?14:1,sl=256/n;x.globalAlpha=((g?0.45+R()*0.5:0.82+0.10*Math.sin(t*31)*Math.sin(t*7))+CRT.talk*0.1)*(1-0.86*F);if(g&&R()<0.22)x.globalAlpha=0.08;
    x.shadowColor='#2bff7e';x.shadowBlur=(LITE&&!up?0:10*u)+CRT.talk*14*u;for(let i=0;i<n;i++){const ox=g?(R()-.5)*26*u*(R()<0.45?1:0.15):0;x.drawImage(lg,0,i*sl,256,sl,W/2-S/2+ox,cy-S/2+i*S/n,S,S/n+0.6);}x.shadowBlur=0;}
  // Teffy looks out in front of the logo when she talks to you, or when you come close
  if(F>0.03){const j=g&&R()<0.5?(R()-.5)*16*u:0;x.globalAlpha=F*(g?0.6+R()*0.4:1);x.shadowColor='#2bff7e';x.shadowBlur=LITE&&!up?0:13*u;const q=up?CRT.top:1,fs=up?Math.min(S*1.16,q*H*1.18):S*1.16;teffyFace(x,W/2+j,up?Math.min(cy,q*H*0.47)-fs*0.09:cy-S*0.02,fs,CRT.mood||'neutral',t,CRT.talk,'#b8ffd6',{lx:up?LOOKQ.x*1.6:Math.sin(t*0.5)*0.6,ly:up?LOOKQ.y*0.8:0});x.shadowBlur=0;x.globalAlpha=1;}
  // sound waves either side while it talks
  if(CRT.talk>0.04){x.globalAlpha=Math.min(1,CRT.talk*1.3);x.strokeStyle='#8dffb8';x.lineWidth=2.4*u;for(const s of[-1,1]){x.beginPath();for(let i=0;i<=16;i++){const px=W/2+s*(S*0.58+i*7*u),py=cy+Math.sin(i*1.3+t*26)*Math.sin(i*0.55+t*9)*19*u*CRT.talk*(1-i/18);i?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}}
  // static
  x.globalAlpha=1;for(let i=0,n=g?170:26;i<n;i++){x.fillStyle=R()<0.5?'rgba(190,255,215,.30)':'rgba(0,0,0,.34)';x.fillRect(R()*W,R()*H,(2+R()*(g?26:5))*u,1.6*u);}
  if(g){const yy=R()*H;x.fillStyle='rgba(150,255,200,.13)';x.fillRect(0,yy,W,16*u);}
  {const yy=((t*46)%(264+70)-70)*u;const bg=x.createLinearGradient(0,yy,0,yy+70*u);bg.addColorStop(0,'rgba(140,255,190,0)');bg.addColorStop(1,'rgba(140,255,190,.10)');x.fillStyle=bg;x.fillRect(0,yy,W,70*u);}   // the refresh bar rolling down
  x.fillStyle='rgba(0,0,0,.20)';for(let y=0;y<H;y+=Math.max(3,Math.round(3*u)))x.fillRect(0,y,W,1.2*u);
  const v=x.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.82);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,8,5,.72)');x.fillStyle=v;x.fillRect(0,0,W,H);crtTint(x,W,H);}
// ---------- the big monitor on the page ----------
const CRTUI=(()=>{const d=document.createElement('div');d.id='crt';d.setAttribute('aria-hidden','true');d.innerHTML='<div class="cMon"><div class="cTop"></div><div class="cScr"><canvas width="640" height="480"></canvas><div class="cSlot"></div></div><div class="cLip"><i></i><b>TEF</b><u></u></div></div><div class="cNeck"></div><div class="cFoot"></div>';document.body.appendChild(d);
  const dl=$('dlg');return {d,cv:d.querySelector('canvas'),slot:d.querySelector('.cSlot'),dl,home:dl.parentNode,next:dl.nextSibling};})();
const atComputer=()=>curRoom===CSTN&&Math.hypot(player.position.x-QK.x,player.position.z-QK.z)<4;
function crtOpen(quiet){if(CRT.on)return;CRT.on=true;CRTUI.slot.appendChild(CRTUI.dl);CRTUI.d.setAttribute('aria-hidden','false');CRTUI.d.className='on';document.body.classList.add('crt');if(!quiet)crtSnd(true);}
function crtClose(){robotStop();if(!CRT.on)return;if(CRT.keep){CRT.keep=false;return;}CRT.on=false;CRTUI.home.insertBefore(CRTUI.dl,CRTUI.next);CRTUI.d.setAttribute('aria-hidden','true');document.body.classList.remove('crt');CRTUI.d.className='off';crtSnd(false);setTimeout(()=>{if(!CRT.on)CRTUI.d.className='';},300);}
// the click and rising whistle of an old set warming up, or the thump when it goes off
function crtSnd(on){if(!ac||SET.sfx<=0)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='sine';if(on){o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(1900,t+0.32);}else{o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(50,t+0.2);}g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.0005,t+(on?0.4:0.24));o.connect(g).connect(acOut());o.start(t);o.stop(t+0.42);
  if(on)[880,1175,1568].forEach((f,i)=>{const b=ac.createOscillator(),h=ac.createGain();b.type='square';b.frequency.value=f;h.gain.setValueAtTime(0.0001,t+0.34+i*0.09);h.gain.linearRampToValueAtTime(0.03,t+0.35+i*0.09);h.gain.exponentialRampToValueAtTime(0.0004,t+0.42+i*0.09);b.connect(h).connect(acOut());b.start(t+0.34+i*0.09);b.stop(t+0.44+i*0.09);});}catch(e){}}
// ---------- the computer's voice: a friendly woman's voice with a light radio sound. The lines are recorded in the voice folder (station_... and q_...);
// a line without a recording is read by the device's own voice (a woman's, if it has one), and if the device has none, by a small soft synthesiser ----------
const ROBO={u:null,nodes:[]};
function robotStop(){try{if(ROBO.u&&window.speechSynthesis)speechSynthesis.cancel();}catch(e){}ROBO.u=null;ROBO.nodes.forEach(n=>{try{n.stop();}catch(e){}});ROBO.nodes=[];CRT.say=0;}
const SHE=/female|woman|samantha|zira|aria|jenny|michelle|ava|allison|susan|karen|moira|tessa|fiona|serena|kate|hazel|sonia|libby|linda|heather|catherine|victoria|joanna|salli|kendra|amy|emma|google us english|sfg|tpf|tpc|iob|iog/i,HE=/\bmale|david|mark|daniel|alex|fred|george|james|guy|ryan|tom|oliver|rishi|aaron|arthur|gordon|iol|iom|tpd/i;
function robotSay(text){robotStop();if(SET.voice<=0)return;const len=text.length*0.068+0.4;
  try{const S=window.speechSynthesis,vs=S?S.getVoices().filter(v=>v.localService&&/^en/i.test(v.lang)):[];
    if(vs.length){const v=vs.find(v=>SHE.test(v.name)&&!/\bmale/i.test(v.name))||vs.find(v=>!HE.test(v.name))||vs[0],u=new SpeechSynthesisUtterance(text.replace(/\.\.\./g,', '));u.voice=v;u.lang=v.lang;u.pitch=SHE.test(v.name)?1.12:1.5;u.rate=0.98;u.volume=Math.min(1,SET.voice);u.onstart=()=>{CRT.say=len+4;};u.onend=()=>{if(ROBO.u===u){CRT.say=0;ROBO.u=null;}};ROBO.u=u;S.speak(u);CRT.say=len;return;}}catch(e){}
  robotSynth(text);}
const VOWEL={a:[850,1610],e:[610,2330],i:[370,2790],o:[590,920],u:[430,1170],y:[400,2500]},HISS={s:6800,z:6000,f:4800,t:5200,k:3000,c:3400,x:5600,h:2000,p:1800,j:4000,q:2800};
function robotSynth(text){if(!ac)return;try{const t0=ac.currentTime+0.05,o=ac.createOscillator(),o2=ac.createOscillator(),sm=ac.createBiquadFilter(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),f3=ac.createBiquadFilter(),g=ac.createGain(),vib=ac.createOscillator(),vg=ac.createGain(),out=ac.createGain(),dl=ac.createDelay(0.1),dg=ac.createGain(),ns=ac.createBufferSource(),nf=ac.createBiquadFilter(),ng=ac.createGain();
    o.type='sawtooth';o2.type='triangle';sm.type='lowpass';sm.frequency.value=3600;f1.type=f2.type=f3.type='bandpass';f1.Q.value=4;f2.Q.value=7;f3.Q.value=8;f3.frequency.value=3000;g.gain.value=0.0001;vib.frequency.value=5.1;vg.gain.value=3.2;vib.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);out.gain.value=0.42*SET.voice;dl.delayTime.value=0.026;dg.gain.value=0.22;
    const buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;ns.buffer=buf;ns.loop=true;nf.type='bandpass';nf.Q.value=1.2;ng.gain.value=0.0001;
    o.connect(sm);o2.connect(sm);for(const f of[f1,f2,f3]){sm.connect(f);f.connect(g);}g.connect(out);ns.connect(nf).connect(ng).connect(out);out.connect(ac.destination);out.connect(dl);dl.connect(dg).connect(ac.destination);
    let t=t0;const s=text.toLowerCase();for(let i=0;i<s.length;i++){const c=s[i],near=s.slice(i).search(/[.?!]/),p=222+(near>=0&&near<9?(s[i+near]==='?'?46:-26):0)+Math.sin(i*0.42)*20;
      if(VOWEL[c]){const [a,b]=VOWEL[c],du=0.088;o.frequency.linearRampToValueAtTime(p,t+0.03);o2.frequency.linearRampToValueAtTime(p,t+0.03);f1.frequency.linearRampToValueAtTime(a,t+0.03);f2.frequency.linearRampToValueAtTime(b,t+0.03);g.gain.linearRampToValueAtTime(0.8,t+0.025);g.gain.setValueAtTime(0.8,t+du-0.02);g.gain.linearRampToValueAtTime(0.26,t+du);t+=du;}
      else if(HISS[c]){nf.frequency.setValueAtTime(HISS[c],t);g.gain.linearRampToValueAtTime(0.02,t+0.014);ng.gain.setValueAtTime(0.0001,t);ng.gain.linearRampToValueAtTime(0.07,t+0.02);ng.gain.linearRampToValueAtTime(0.0001,t+0.055);t+=0.056;}
      else if(/[a-z]/.test(c)){f1.frequency.linearRampToValueAtTime(350,t+0.025);f2.frequency.linearRampToValueAtTime(1350,t+0.025);g.gain.linearRampToValueAtTime(0.4,t+0.025);t+=0.055;}
      else if(/[0-9]/.test(c)){g.gain.linearRampToValueAtTime(0.6,t+0.02);t+=0.12;}
      else{g.gain.linearRampToValueAtTime(0.0001,t+0.03);t+=/[.?!]/.test(c)?0.2:/[,;:]/.test(c)?0.13:0.045;}}
    g.gain.linearRampToValueAtTime(0.0001,t+0.05);for(const n of[o,o2,vib,ns]){n.start(t0);n.stop(t+0.1);}ROBO.nodes=[o,o2,vib,ns];CRT.say=t-ac.currentTime;}catch(e){}}
// a line shown on the computer: the recording first; only if there is none, the device reads it
function crtSay(id,text){let rec=false;robotStop();const n=CRT.sid=(CRT.sid||0)+1,ok=()=>CRT.on&&CRT.sid===n&&!rec;voice(id,()=>{if(CRT.sid===n)CRT.say=0;},0,()=>{rec=true;robotStop();const d=VOICE.a&&VOICE.a.duration;CRT.say=d>0&&d<40?d:text.length*0.07;});
  const t0=performance.now(),look=()=>{if(!ok())return;if(SET.voice>0&&!VOICE.miss.has(id)&&performance.now()-t0<2600){setTimeout(look,150);return;}robotSay(text);};setTimeout(look,150);}
// ---------- every frame ----------
function computerTick(dt){const near=stage==='play'&&Math.hypot(player.position.x-QK.x,player.position.z-QK.z)<11&&Math.abs(player.position.y-QK.y)<5;QK.g.visible=near;const rdy=chapter==='free'&&(questReady()||QST.act.some(a=>{const s=qById(a.id).steps[a.step];return s&&(s.do==='use'||s.do==='enter'||s.do==='tune'&&awake());}));QK.mk.visible=rdy&&curRoom!==CSTN&&!CRT.air;QK.mk2.visible=rdy;if(rdy){const back=QST.act.some(aDone);for(const h of[QK.mk,QK.mk2]){h.children[0].visible=!back;h.children[1].visible=back;}}   // ! = a new quest, ? = come and hand it in
 
  if(QK.mk.visible)QK.mk.position.y=QK.mky+Math.sin(time*3)*0.14;if(!near&&!CRT.on)return;if(rdy)QK.mk2.position.y=2.95+Math.sin(time*3)*0.07;const on=awake();QK.blink.visible=Math.sin(time*(on?4:1.6))>(on?-0.4:0.1);QK.blink.material.color.setHex(on?0x4dff88:0xffa030);crtCode(dt);
  {const f=CRT.on?CRT.who==='station':on&&Math.hypot(player.position.x-QK.x,player.position.z-QK.z)<3.2;CRT.face+=((f?1:0)-CRT.face)*Math.min(1,dt*5);if(!CRT.on)CRT.mood='happy';}
  if(CRT.on){if(CRT.tune)return;CRT.t2-=dt;if(CRT.t2<=0){CRT.t2=LITE?0.066:0.04;const c=CRTUI.cv;{const a=c.getBoundingClientRect(),b=CRTUI.dl.getBoundingClientRect(),q=b.height>20&&a.height>20?Math.max(0.16,Math.min(0.75,(b.top-a.top)/a.height)):0.75;CRT.top+=(q-CRT.top)*0.35;}crtPaint(c.getContext('2d'),c.width,c.height,true);}}
  else if(curRoom===CSTN&&!on){CRT.t3-=dt;if(CRT.t3<=0){CRT.t3=0.5;roomDark();}}
  else if(curRoom===CSTN){CRT.t3-=dt;if(CRT.t3<=0){CRT.t3=LITE?0.11:0.06;crtPaint(QK.cv.getContext('2d'),QK.cv.width,QK.cv.height,false);QK.st.needsUpdate=true;}}}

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
SAYS.look_canyon=["Look at all these icicles! I hope none of them fall on me!",'surprised'];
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
  rimLight.intensity=RIM0;if(HEMI)HEMI.intensity=HEMI0;sky.material.uniforms.top.value.copy(DAYTOP);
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
// a bear's walk. One paw after the other (hind left, front left, hind right, front right), and most of the time three of them carry the weight. So the
// heavy body stays level: it only leans from side to side, and the head swings low in front. A paw goes back slowly on the ground and comes forward quickly, a little lifted
const BSTEP=4.3;   // how far the walk goes per metre, so that the paws do not slide
const BGAIT=[0.25,0.75,0,0.5];   // when each paw steps: front left, front right, hind left, hind right
function bearWalk(ph,amp,B){B=B||BEAR;const a=amp==null?1:amp,c=ph/(Math.PI*2);B.legs.forEach((L,i)=>{const u=c+BGAIT[i]-Math.floor(c+BGAIT[i]),st=u<0.68,k=st?u/0.68:(u-0.68)/0.32,e=st?k:k*k*(3-2*k);
    const th=(st?-0.52+1.04*e:0.52-1.04*e)*a;L.rotation.x=th;L.position.y=Math.cos(th)+(st?0:Math.sin(k*Math.PI)*0.12*a);});   // a standing paw stays flat on the snow while the body moves over it
  B.b.position.y=0;B.b.rotation.z=Math.sin(ph)*0.022*a;B.b.position.x=Math.sin(ph)*0.035*a;B.h.rotation.y=Math.sin(ph+0.6)*0.05*a;B.h.rotation.x=0.10*a;}
function bearStill(B){B=B||BEAR;B.legs.forEach(L=>{L.rotation.x=0;L.position.y=1.0;});B.b.position.set(0,0,0);B.b.rotation.z=0;B.h.rotation.set(0,0,0);B.gy=null;}
// the snow lies in steps, but something this heavy does not hop up and down on them: its height is the average under its paws, and it follows slowly
function bearGround(B,dt,snap){const g=B.g,f=fwdOf(g.rotation.y),at=k=>groundY(g.position.x+f.x*k,g.position.z+f.z*k);let a=0,b=0;for(let k=0.4;k<3.3;k+=0.7){a+=at(k)/5;b+=at(-k)/5;}const y=(a+b)/2,p=Math.max(-0.12,Math.min(0.12,Math.atan2(b-a,3.6)));
  if(B.gy==null){B.gy=g.position.y;B.gm=y;B.gp=0;}if(snap||Math.abs(B.gy-y)>2){B.gy=B.gm=y;B.gp=p;}else{const k=Math.min(1,dt*2.4);B.gm+=(y-B.gm)*k;B.gy+=(B.gm-B.gy)*k;B.gp+=(p-B.gp)*k;}g.position.y=B.gy;B.b.rotation.x=B.gp;}
const BEAR=makeBear();BEAR.g.visible=false;
// ---------- dialogue for this chapter ----------
WHO.mother='Penguin mother';WHO.father='Penguin father';WHO.bear='???';WHO.bird='Strange bird';WHO.hq='TEF Headquarters';
D.end={who:'elder',e:'proud',t:"You earned every word of it. Rest now, young voyager, and stay with us as long as you like.",c:[["Next",'rest','happy',()=>{storyDone=true;eMark.visible=false;elderPointT=9;}]]};
D.rest={who:'elder',e:'happy',t:"Go rest in that cabin.",c:[["Great! I will rest in the cabin. Thanks, Elder!",null,'happy',()=>{elderPointT=3;if(EPI.k<1)startRest();}]]};
D.elder_morning={who:'elder',e:'happy',t:"Good morning, young voyager! Did you sleep well? The little ones are playing on the ice at the end of the bay.",c:[["I slept so well! Good morning, Elder!",null,'happy']]};
// at the bay, before the icequake: the chicks' parents talk about the melting ice
D.melt1={who:'mother',e:'happy',t:"Oh, hello! You're the voyager everyone is talking about. Our little ones love playing out on the ice.",c:[["They look so happy out there!",null,'happy']]};
D.melt2={who:'father',e:'worried',t:"Enjoy it while it lasts. This ice isn't what it used to be.",c:[["What do you mean?",null,'neutral']]};
D.melt3={who:'father',e:'worried',t:"Look at the glacier. It never used to drip like that. Now the meltwater pours off it all day long.",c:[["The glacier is melting!",null,'frightened']]};
D.melt4={who:'mother',e:'worried',t:"And the sea ice gets thinner every year. Big sheets crack off and drift away, and when they break, the whole shore shakes.",c:[["Because the planet keeps getting warmer.",null,'determined']]};
D.melt5={who:'father',e:'worried',t:"Warmer every single year. Wait, did you feel that? It's happening again! Hold on, everyone!",c:[["Whoa! The ice is moving!",null,'frightened']]};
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
  const sleepPose=()=>{P.armL.rotation.set(0,0,-0.12);P.armR.rotation.set(0,0,0.12);P.legL.rotation.set(0,0,0);P.legR.rotation.set(0,0,0);pb.rotation.set(0,0,0);P.head.rotation.set(0,0,0);pBlink=-0.001;return 0;};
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
        camCut.look.copy(P0).addScaledVector(this.d,4).add(new THREE.Vector3(0,-0.6,0));camCut.fov=50;camCut.hand=0.5;
        if(t>0.5)focusOn(t<1.5?new THREE.Vector3(PERCH.cabin.x,GY+2,PERCH.cabin.z):P0.clone().add(new THREE.Vector3(0,0.7,0)),t<1.5?0.15:0.24);}},   // the cabin is sharp first, then the watcher
    {clip:'24',dur:3.4,update(t){const tilt=t<0.6?0:t<1.2?0.6:t<1.7?-0.55:t<2.3?0.75:t<2.8?0.1:-0.4;BIRD.h.rotation.z+=(tilt-BIRD.h.rotation.z)*0.5;
        const P0=BIRD.g.position,c=P0.clone().addScaledVector(this.d||new THREE.Vector3(0,0,1),2.3);const sd=new THREE.Vector3(BIRD.g.rotation.y,0,0);
        const d=new THREE.Vector3(Math.sin(BIRD.g.rotation.y),0,Math.cos(BIRD.g.rotation.y)),side=new THREE.Vector3(d.z,0,-d.x);
        camCut.roll=-BIRD.h.rotation.z*0.16;camCut.hand=0.5;const cc=P0.clone().addScaledVector(d,2.7-0.24*t).addScaledVector(side,0.9);camCut.pos.set(cc.x,P0.y+1.15,cc.z);camCut.look.set(P0.x,P0.y+0.95,P0.z);camCut.fov=42;}},
    // it turns round on the pole with two little hops, to face the cliff where its master waits
    {dur:0.9,start(){BIRD.h.rotation.z=0;this.y0=BIRD.g.rotation.y;this.y1=Math.atan2(BEARAT.p.x-PERCH.x,BEARAT.p.z-PERCH.z);this.c0=BIRD.g.position.clone();},
      update(t){const k=Math.min(1,t/0.8);BIRD.g.rotation.y=lerpA(this.y0,this.y1,ease(k));BIRD.g.position.y=PERCH.y+Math.abs(Math.sin(k*Math.PI*2))*0.16;
        const d=fwdOf(this.y1),side=new THREE.Vector3(d.z,0,-d.x),c=this.c0.clone().addScaledVector(side,3.8).addScaledVector(d,-1.4);camCut.pos.set(c.x,PERCH.y+1.6,c.z);camCut.look.set(this.c0.x,PERCH.y+0.8,this.c0.z);camCut.fov=46;}},
    // it crouches with its wings raised, then takes off head first and climbs away into the night
    {dur:2.6,start(){chirp(1);this.p0=BIRD.g.position.clone();this.p0.y=PERCH.y;this.d=fwdOf(BIRD.g.rotation.y);this.ph=-Math.PI/2;},
      update(t,dt){const g=BIRD.g.position,side=new THREE.Vector3(this.d.z,0,-this.d.x);
        if(t<0.3){const k=t/0.3;BIRD.b.position.y=-0.12*Math.sin(k*Math.PI/2);{const w=mix1(1.45,-0.95,ease(k)),q=mix1(0.55,1,ease(k));BIRD.wl.rotation.set(0,0,w);BIRD.wr.rotation.set(0,0,-w);BIRD.wl.scale.x=BIRD.wr.scale.x=q;}BIRD.b.rotation.x=-0.15*k;}
        else{const u=t-0.3,s=1.4*u+2.6*u*u,h=0.5*u+1.1*u*u;this.ph+=dt*19;g.copy(this.p0).addScaledVector(this.d,s);g.y+=h;birdFlap(this.ph,0.95);BIRD.b.rotation.x=-0.3+0.12*Math.min(1,u/1.5);}
        const c=this.p0.clone().addScaledVector(side,3.8).addScaledVector(this.d,-1.4);camCut.pos.set(c.x,this.p0.y+1.6,c.z);camCut.look.lerp(g.clone().addScaledVector(this.d,1.2),Math.min(1,dt*6));camCut.fov=50;}},
    {dur:1.4,start(){BIRD.g.visible=false;foldWings(true);BIRD.b.position.y=0;BIRD.b.rotation.x=0;fade(1,200);setTimeout(()=>fade(0,400),220);},update(){camCut.pos.copy(camIn);camCut.look.copy(bedPos);camCut.fov=46;}},
    {dur:0.9,start(){fade(1,800);}},
    {dur:0.3,start(){BIRD.g.visible=false;NIGHT.force=null;DAY.t=40;NIGHT.k=cycleK();EPI.k=2;cutRoom=R;caption('Next morning...',2600);fade(0,1000);pBlink=1;pHappy=1.5;}},
    {start(){youSay('st_morning_1');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camCut.pos.lerpVectors(bedPos,camIn,0.55+0.45*ease(t/2));camCut.look.copy(bedPos);camCut.fov=48;}},
    {start(){standUp();QUILT.visible=false;player.position.copy(getUp);player.rotation.y=Math.atan2(toMid.x,toMid.z);youSay('st_morning_2');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camFront(3.2,0.4,0.2);camCut.fov=46;}}
  ],()=>{cutRoom=null;QUILT.visible=false;bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;REST.inside=true;refreshObj();toast('Good morning!','Head outside');},null,'night');}
// ---------- step 2: outside, the Elder waves ----------
function elderWave(){inputLock=true;bars(true);camMode='cut';const R=REST.R,o=REST.out,P0=new THREE.Vector3(o[0],GY,o[1]);
  const dir=new THREE.Vector3(Math.sin(R.rot),0,Math.cos(R.rot)),side=new THREE.Vector3(dir.z,0,-dir.x),EP=P0.clone().addScaledVector(dir,6).addScaledVector(side,2.6);
  runCut([
    {dur:0.4,start(){elder.visible=true;elder.position.set(EP.x,GY,EP.z);elder.rotation.y=Math.atan2(side.x,side.z);player.position.copy(P0);player.rotation.y=Math.atan2(EP.x-P0.x,EP.z-P0.z);}},
    {dur:2.4,start(){ownPose=wavePose;},update(t){const m=P0.clone().lerp(EP,0.5),c=m.clone().addScaledVector(side,-7.5).addScaledVector(dir,-1.2);camCut.pos.set(c.x,GY+3.0,c.z);camCut.look.set(m.x,GY+1.3,m.z);camCut.fov=46;
      if(t>1.1)elder.rotation.y=lerpA(elder.rotation.y,Math.atan2(P0.x-EP.x,P0.z-EP.z),0.08);}},
    {dur:2.6,start(){ownPose=null;ELW.t=2.6;elderMood='happy';elderHop=0.6;const f=new THREE.Vector3(EP.x-P0.x,0,EP.z-P0.z).normalize();this.c=P0.clone().addScaledVector(f,-1.6).add(new THREE.Vector3(f.z,0,-f.x).multiplyScalar(2.4));},update(t){camCut.pos.set(this.c.x,GY+3.1,this.c.z);camCut.look.set(EP.x,GY+3.3,EP.z);camCut.fov=52;}},
    {start(){youSay('st_trust');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camFront(3.5-0.7*ease(t/3),0.6,0.1);camCut.fov=46;}}
  ],()=>{bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;elderMood='neutral';elderHome=elder.position.clone();EPI.k=3;setupLake();refreshObj();toast('Next','Visit the chicks on the ice at the end of the bay');},null,'wave');}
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
function castAt(f){const need=[];for(const a of QST.act){const q=qById(a.id),s=q.steps[a.step];if(s&&s.do==='collect'&&['silverfish','squid','krill'].includes(s.item)&&stepGot(s,a)<s.n)need.push(s.item);if(s&&s.do==='deliver')for(const [id,n] of s.items||[])if(['silverfish','squid','krill'].includes(id)&&invCount(id)<n)need.push(id);}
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
  const A=-2.128,W=r=>toWorld(R,Math.sin(A)*r,Math.cos(A)*r),[hx,hz]=W(4.86),[sx,sz]=W(6.7);const m=box(scene,1.0,1.0,0.5,0x0c1424,hx,R.y+1.35,hz,false);m.rotation.y=R.rot+A;m.visible=false;   // exactly over one block of the wall, facing out
  for(const [x,y,w,h] of[[-0.42,0.4,0.3,0.34],[0.36,0.46,0.4,0.22],[0.47,-0.12,0.2,0.36],[-0.48,-0.3,0.18,0.42],[0.1,-0.47,0.5,0.2],[-0.1,0.5,0.22,0.16]])box(m,w,h,0.34,0xa9d3f2,x,y,0.16,false);return {x:sx,z:sz,R:null,hole:m,my:2.6};});
const BUOY=(()=>{const x=CSL.bot.x-2.9,z=CSL.bot.z-3.3,g=grp(scene,x,GY+0.15,z);const t=new THREE.Mesh(new THREE.TorusGeometry(0.92,0.36,8,18),new THREE.MeshLambertMaterial({color:0x9aa3ad}));t.rotation.x=Math.PI/2;t.scale.set(1,1,0.35);g.add(t);return {x,z,g,t};})();
QFLAG.buoy=v=>{if(v){BUOY.t.material.color.setHex(0xe4572e);BUOY.t.scale.set(1,1,1);BUOY.g.position.y=GY+0.3;}};
QFLAG.igloos=v=>{if(Array.isArray(v))v.forEach(i=>{if(IGLOO_HOLES[i])IGLOO_HOLES[i].hole.visible=false;});};
QFLAG.fed=v=>{if(v)FISHERS.ps.forEach(o=>{if(o.mk){o.g.remove(o.mk);o.mk=null;}});};
QFLAG.feast=v=>{if(v)feastTable(true);};
QFLAG.radio=v=>{};
let FEASTG=null;
function feastTable(withFood){if(!FEASTG){FEASTG=grp(scene,FEAST.x,GY,FEAST.z);box(FEASTG,4.2,0.16,1.6,0x8a5a36,0,0.9,0);for(const [x,z] of[[-1.9,-0.6],[1.9,-0.6],[-1.9,0.6],[1.9,0.6]])box(FEASTG,0.14,0.9,0.14,0x6d4429,x,0.45,z);}
  if(withFood&&!FEASTG.userData.food){FEASTG.userData.food=1;for(let i=0;i<8;i++){const c=[0xc9d6e3,0xe98aa0,0xf28c6a][i%3];box(FEASTG,0.45,0.18,0.22,c,-1.6+i*0.45,1.07,(i%2?0.3:-0.3));}}}
FISHERS.ps.forEach(o=>{const m=emote('?','#3a86ff');m.position.y=2.4;o.g.add(m);o.mk=m;});
QUESTS.push(
  {id:'feast',kind:'main',title:'A feast for the colony',
   intro:["Our first job together! The whole valley is talking about how you saved those chicks.","Tonight the colony wants a feast. Emperor penguins eat Antarctic silverfish, squid and krill. Can you catch some for them?","Look for the bubbling fishing spots along the ice edge, and cast your rod there."],
   steps:[{do:'collect',item:'silverfish',n:3,text:'Catch Antarctic silverfish at the fishing spots',look:()=>fishLook()},{do:'collect',item:'squid',n:2,text:'Catch squid at the fishing spots'},{do:'collect',item:'krill',n:3,text:'Scoop up krill at the fishing spots'},
     {do:'deliver',x:FEAST.x,z:FEAST.z,r:3.6,items:[['silverfish',3],['squid',2],['krill',3]],text:'Bring it all to the long table by the market',btn:'Lay the table',need:'Bring 3 silverfish, 2 squid and 3 krill',setup:()=>feastTable(false),end:()=>setFlag('feast'),scene:n=>feastScene(n),
      look:{c:[FEAST.x,GY+0.8,FEAST.z],a:[0.3,1.3],d:[15,8],h:[7,3.4],name:'The long table by the market',sub:'You have everything. Lay it out, and ring the bell!'}}],
   outro:["That's a feast fit for an Emperor! Thank you, voyager.","Did you know? Silverfish and krill are at the heart of the Southern Ocean food web. Without them, there would be no penguins at all."],
   pebbles:20,reward:{item:'tefpin',n:1}},
  {id:'fixes',kind:'side',title:"The penguins' problems",
   intro:["Mail for us! Some penguins have sent requests. The chicks' slide has a flat buoy, a few igloos have holes, two fishers are hungry, and some chicks have wandered off.","Could you help them out?"],
   steps:[{do:'fix',text:"Pump up the buoy at the chicks' slide",verb:'HOLD TO PUMP',hold:2.6,pump:true,spots:[{x:BUOY.x,z:BUOY.z,my:1.8,at:()=>new THREE.Vector3(BUOY.x,GY+0.4,BUOY.z)}],prog:(p,i,k)=>buoyProg(k),done:()=>setFlag('buoy'),scene:n=>buoyScene(n),
       look:{c:[BUOY.x,GY+0.5,BUOY.z],a:[-1.9,-0.9],d:[15,6],h:[6,2.6],name:'The flat buoy',sub:'It is the soft landing at the end of the slide.'}},
     {do:'fix',text:'Patch the holes in the igloos',verb:'HOLD TO PATCH',hold:1.9,spots:IGLOO_HOLES.map(h=>({x:h.x,z:h.z,my:2.6,at:()=>h.hole.position.clone()})),prog:(p,i,k)=>plugSet(i,k),scene:n=>iglooScene(n),
      setup:()=>IGLOO_HOLES.forEach((h,i)=>{if(!(QST.flags.igloos||[]).includes(i))h.hole.visible=true;}),done:(p,i)=>{IGLOO_HOLES[i].hole.visible=false;setFlag('igloos',[...(QST.flags.igloos||[]),i]);},
      look:()=>{const h=IGLOO_HOLES[0],a=Math.atan2(h.x-h.hole.position.x,h.z-h.hole.position.z);return {c:[h.hole.position.x,h.hole.position.y,h.hole.position.z],a:[a-0.7,a+0.1],d:[12,4.6],h:[4.5,1.2],name:'A hole in the wall',sub:'Three igloos have one. Press a block of snow into each.'};}},
     {do:'collect',item:'silverfish',n:2,text:'Catch 2 silverfish for the hungry fishers',look:()=>fishLook()},
     {do:'deliver',x:FISHERS.x,z:FISHERS.z,r:3.4,items:[['silverfish',2]],text:'Give the fish to the hungry fishers at the ice edge',btn:'Give the fish',need:'They need 2 silverfish',end:()=>setFlag('fed'),scene:n=>fishersScene(n)},
     {do:'herd',n:5,x:CRE.x+10,z:CRE.z-12,r0:9,r1:5,homeX:CRE.x,homeZ:CRE.z,text:'Find the lost chicks and lead them home to the cr\u00e8che',scene:n=>herdScene(n),
      look:()=>({c:[CRE.x+10,GY+0.8,CRE.z-12],a:[-2.4,-0.4],d:[21,15],h:[9,5.5],t:3.6,name:'Five lost chicks',sub:'Walk up to a chick and it follows you. Lead them all to the cr\u00e8che.'})}],
   outro:["Every penguin on our list is smiling. You're a natural, voyager!"],
   pebbles:20,reward:{item:'tefpin',n:1}},
  {id:'radio',kind:'main',title:'Fix the station radio',autoFinish:true,
   intro:["Bad news, voyager: the station's radio broke in the storm, so we can't reach TEF Headquarters.","We need three parts: an antenna from the old wreck by the bay, a battery that rolled into the ice cave, and a coil of wire from the builders' ice pile."],
   steps:[{do:'collect',item:'antenna',n:1,take:true,text:'Find the antenna at the old wreck by the bay',pick:[{id:'antenna',x:-146.5,z:67.5}],look:()=>({c:[-146.5,GY+0.5,68.1],a:[1.3,1.75],d:[15,5.6],h:[9.5,4.4],name:'The antenna',sub:'Part 1 of 3: at the old wreck by the bay.'})},
     {do:'collect',item:'battery',n:1,take:true,text:'Find the battery in the ice cave',pick:WX&&WX.cave?[{id:'battery',x:WX.cave.battery[0],z:WX.cave.battery[1],y:GY}]:[{id:'battery',x:-150,z:-60}],look:()=>{const c=WX&&WX.cave,m=c?c.mouth:[-150,-60],a=c?Math.atan2(m[0]-c.x,m[1]-c.z):0;return {c:[m[0],GY+2,m[1]],a:[a-0.5,a+0.15],d:[20,8],h:[7,2.2],name:'The ice cave',sub:'Part 2 of 3: the battery rolled inside.'};}},
     {do:'collect',item:'wire',n:1,take:true,text:"Find the coil of wire by the builders' ice pile",pick:[{id:'wire',x:ICEPILE.x+2.4,z:ICEPILE.z+1.6}],look:()=>({c:[ICEPILE.x+2.4,GY+0.7,ICEPILE.z+1.6],a:[0.4,1.4],d:[14,6],h:[6,2.6],name:'The coil of wire',sub:'Part 3 of 3: next to the builders\u2019 ice pile.'})},
     {do:'fix',text:'Fix the radio on the desk inside the TEF Station',verb:'HOLD TO FIX THE RADIO',hold:2.6,spots:[{x:RDESK?RDESK.x:STATION_R.x,z:RDESK?RDESK.z:STATION_R.z,y:STATION_R.y,R:STATION_R,r:2.4,my:2.1}],look:()=>({c:[STATION_R.x,STATION_R.y+1.6,STATION_R.z],a:[-0.6,0.5],d:[19,11],h:[5,2.6],name:'The TEF Station',sub:'You have all three parts. Fit them to the radio on the desk.'})},
     {do:'tune',text:'Turn the dial on the TEF computer and find Headquarters',line:"The parts fit! Now turn my dial slowly, and listen for Headquarters. I know you can find them.",reply:"I'm listening!",end:()=>setFlag('radio'),scene:n=>radioScene(n)}],
   outroWho:['hq','hq','hq'],
   outro:["This is TEF Headquarters. We hear you! Voyager, is that you?","We've found you on the map: you're in the Valley of Emperors, on the coast of Antarctica. The Earth Voyager rode out the storm and is safe at sea.","There's more! The captain will come back for you as soon as the sea ice opens. Until then, keep helping the penguins, and we'll radio you with more quests soon!"],
   outroReply:["Yes! It's me!","Phew, that's great news!"],thanks:'Thank you, Headquarters!',
   pebbles:30,reward:{item:'tefpin',n:2}});
// the fishing grounds, seen from the water
function fishLook(){const f=FSPOTS[0],g=FSPOTS[FSPOTS.length-1],x=(f.x+g.x)/2,z=(f.z+g.z)/2;return {c:[x,GY+0.2,z],a:[0.9,2.0],d:[24,15],h:[9,4.5],t:3.0,name:'The fishing grounds',sub:'Cast your rod where the water bubbles.'};}
QUESTS.forEach(questNodes);
// doing a job again: put its place back the way it was before
qById('feast').reset=()=>{delete QST.flags.feast;if(FEASTG&&FEASTG.userData.food){while(FEASTG.children.length>5)FEASTG.remove(FEASTG.children[5]);FEASTG.userData.food=0;}};
qById('fixes').reset=()=>{for(const k of['buoy','igloos','fed'])delete QST.flags[k];buoyProg(0);IGLOO_HOLES.forEach(h=>{if(h.plug)h.plug.visible=false;});FISHERS.ps.forEach(o=>{if(!o.mk){const m=emote('?','#3a86ff');m.position.y=2.4;o.g.add(m);o.mk=m;}});};
qById('radio').reset=()=>{delete QST.flags.radio;ANT.m.visible=false;ANT.m.position.y=-3.4;};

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
  {const G=ROADOUT.gate,d=Math.hypot(player.position.x-G.x,player.position.z-G.z);if(stage==='play'&&!cut&&d<6.5&&!ROADOUT.told){ROADOUT.told=true;actionbar('The road out of the valley is closed for now. New lands are coming soon!');}else if(d>11)ROADOUT.told=false;}   // the closed gate at the top of the road
  for(const id in ECO.buffs)if(ECO.buffs[id]>0){ECO.buffs[id]-=dt;if(ECO.buffs[id]<=0){delete ECO.buffs[id];ch=true;if(BUFFS[id])actionbar(BUFFS[id].name+' wore off');}}drawBuffs(ch);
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
  // Procedural fracture: scatter points through the ice; every block belongs to its nearest point, so the ice is made of irregular
  // shards, and the blocks between two shards are where cracks run. The shards at the tip and round the thick base can break off
  // (never the part you climb). Behind them sits a second layer of ice, so a missing shard leaves a rough scar, not a hole.
  const SEED=[];for(let q=0;q<150;q++){const y=hsh(q,201)*ICL.L,r=icR(y),an=hsh(q,203)*Math.PI*2;SEED.push([Math.cos(an)*r,y,Math.sin(an)*r]);}
  const near=(x,y,z)=>{let a=1e9,b=1e9,n=0;SEED.forEach((s,q)=>{const d=Math.hypot(s[0]-x,(s[1]-y)*1.15,s[2]-z)+(hsh((x*3+z)|0,(y*5+q)|0)-.5)*0.5;if(d<a){b=a;a=d;n=q;}else if(d<b)b=d;});return [n,b-a];};
  const loose=q=>{const y=SEED[q][1];return y<4.6?1:y<8.6?(hsh(q,207)<0.55?1:0):y>27.2?(hsh(q,209)<0.62?1:0):0;};
  const outer=cells.length;ICL.cells=cells.map(([i,y,k])=>{const [q,e]=near(i,y,k);return {i,y,k,q,edge:e<0.85,loose:!!loose(q)&&y>-1,off:false,back:false};});
  {const seen=new Set();for(const c of ICL.cells.slice(0,outer))if(c.loose&&c.y>5){const r=Math.hypot(c.i,c.k);for(const u of[1.3,2.4]){const x=Math.round(c.i*(1-u/r)),z=Math.round(c.k*(1-u/r)),y=c.y-(c.y>29?u:0),key=x+','+y+','+z;if(seen.has(key))continue;seen.add(key);cells.push([x,y,z,Math.atan2(z,x)]);ICL.cells.push({i:x,y,k:z,q:-1,edge:false,loose:false,off:false,back:true});}}}
  const im=new THREE.InstancedMesh(chunkGeo(BOX,new THREE.Vector3(0,ICL.L/2,0),ICL.L/2+ICL.RB),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x1a3654}),cells.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),one=new THREE.Vector3(1.02,1.02,1.02),col=new THREE.Color();
  cells.forEach(([i,y,k,an],n)=>{m4.compose(new THREE.Vector3(i,y,k),q,one);im.setMatrixAt(n,m4);const streak=Math.sin(an*7+y*0.15)>0.75,v=0.86+hsh(i*7+n%5,k*3)*0.12;
    col.setRGB(streak?v*0.86:v*0.93,streak?v*0.95:v*0.99,1);im.setColorAt(n,col);ICL.cells[n].c=col.clone();});
  ICL.im=im;im.castShadow=!LITE;im.receiveShadow=true;im.frustumCulled=true;g.add(im);scene.add(g);return g;})();
function icicleHang(){ICL.g.position.copy(ICL.hang);ICL.g.rotation.set(0,0,0);ICL.hanging=true;if(ICL.reset)ICL.reset();}
function icicleRest(){ICL.g.position.copy(ICL.rest);ICL.g.rotation.set(ICL.th,0,0);ICL.hanging=false;if(ICL.broken)ICL.broken();}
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
// the mothers who used to dive there now dive along the big bay's east shore, where the bay was made bigger
{const F=PG.filter(a=>a.role==='fisher'&&a.gone);F.forEach((a,i)=>{const z=-7+(i+hsh(i,31)*0.6)*25/F.length;let x=-168;while(x>-196&&groundY(x,z)>-30.7)x-=0.25;const hx=x+1.4+hsh(i,37)*2.6;Object.assign(a,{x:hx,z,hx,hz:z,wx:x-2.6,gone:false});});}
// the shore stays clear: keep out of the glacier, and (after the crash) out of the crack and the chicks' side
let BAYCOLS=0;
function bayColliders(stage){if(stage<=BAYCOLS)return;if(stage>=1&&BAYCOLS<1)colliders.push({x0:-210,x1:-178.2,z0:36,z1:74});
  if(stage>=2&&BAYCOLS<2)for(let z=34;z<74;z+=2)colliders.push({x0:-210,x1:Math.min(CRACKW.east(z),CRACKW.east(z+2))-0.3,z0:z,z1:z+2});BAYCOLS=stage;}
// ---------- the melting: meltwater pouring off the glacier, pools on the sea ice, drips, and a sheet of ice that has cracked off ----------
const MELT=(()=>{const M={on:false,t:0,falls:[],drips:[],ponds:new THREE.Group()};scene.add(M.ponds);M.ponds.visible=false;
  const wmat=new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:0.72,depthWrite:false}),gmat=new THREE.MeshBasicMaterial({color:0xdff6ff,transparent:true,opacity:0.22,depthWrite:false}),smat=new THREE.MeshBasicMaterial({color:0xf4fdff,transparent:true,opacity:0.92,depthWrite:false}),
    pmat=new THREE.MeshPhongMaterial({color:0x58aee2,emissive:0x0c2a44,shininess:100,specular:0xcfeeff});
  for(const m of[wmat,gmat,smat])evDef(m,'EV_FLOW');   // (streaks of water run down them, see p15_light)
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
// ---------- the icicle breaks apart: cracks race through it, shards snap off, tumble, bounce and settle, then melt away ----------
const SHAT=(()=>{const N=LITE?240:520,im=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x1a3654}),N);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.visible=false;scene.add(im);
  const c=new THREE.Color();for(let i=0;i<N;i++){const v=0.84+hsh(i,211)*0.14;im.setColorAt(i,c.setRGB(v*0.9,v*0.98,1));}
  return {im,N,p:Array.from({length:N},()=>({on:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,wx:0,wz:0,s:1,t:0})),n:0,live:0,crack:0};})();
const _sm=new THREE.Matrix4(),_sq=new THREE.Quaternion(),_se=new THREE.Euler(),_sv=new THREE.Vector3(),_ss=new THREE.Vector3(),_sc=new THREE.Color();
function iceCell(n){const c=ICL.cells[n];if(c.off)_sm.makeScale(0,0,0);else _sm.compose(_sv.set(c.i,c.y,c.k),_sq.identity(),_ss.set(1.02,1.02,1.02));ICL.im.setMatrixAt(n,_sm);}
// the cracks: from the broken base downwards, k from 0 (none) to 1 (all the way to the tip)
function iceCracks(k){SHAT.crack=k;ICL.cells.forEach((c,n)=>{if(c.back)return;const u=(ICL.L-c.y)/ICL.L*0.9+hsh(c.q,213)*0.25,on=c.edge&&k>0&&u<k*1.2;ICL.im.setColorAt(n,on?_sc.copy(c.c).lerp(_se2,0.72):c.c);});ICL.im.instanceColor.needsUpdate=true;}
const _se2=new THREE.Color(0x2f86c8);
ICL.reset=()=>{ICL.cells.forEach((c,n)=>{c.off=false;iceCell(n);});ICL.im.instanceMatrix.needsUpdate=true;iceCracks(0);SHAT.p.forEach(o=>o.on=false);SHAT.live=0;SHAT.im.visible=false;ICL.isBroken=false;};
ICL.broken=()=>{if(ICL.isBroken)return;ICL.isBroken=true;ICL.cells.forEach((c,n)=>{if(c.loose&&!c.off){c.off=true;iceCell(n);}});ICL.im.instanceMatrix.needsUpdate=true;iceCracks(1);};
function iceSnap(v){if(!ac)return;try{const t=ac.currentTime,b=AMB.buf||(AMB.buf=(()=>{const q=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=q.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return q;})()),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+0.22);f.Q.value=1.6;
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0008,t+0.3);s.connect(f).connect(g).connect(acOut());s.start(t,Math.random()*0.6);s.stop(t+0.32);
    for(const [fr,at] of[[1900,0],[3100,0.03],[2350,0.09]]){const o=ac.createOscillator(),h=ac.createGain();o.frequency.value=fr*(0.9+Math.random()*0.2);h.gain.setValueAtTime(v*0.16,t+at);h.gain.exponentialRampToValueAtTime(0.0005,t+at+0.16);o.connect(h).connect(acOut());o.start(t+at);o.stop(t+at+0.18);}}catch(e){}}
// break off every loose shard that passes the test; blocks fly apart from the middle of their shard
function shatter(test,push,up){ICL.g.updateMatrixWorld(true);const by=new Map();ICL.cells.forEach((c,n)=>{if(c.loose&&!c.off&&test(c)){let l=by.get(c.q);if(!l)by.set(c.q,l=[]);l.push(n);}});if(!by.size)return 0;
  for(const L of by.values()){const mid=new THREE.Vector3();for(const n of L){const c=ICL.cells[n];mid.add(_sv.set(c.i,c.y,c.k));}mid.multiplyScalar(1/L.length).applyMatrix4(ICL.g.matrixWorld);const ax=new THREE.Vector3(0,ICL.L*0.5,0).applyMatrix4(ICL.g.matrixWorld),ox=mid.x-ax.x,oz=mid.z-ax.z,ol=Math.hypot(ox,oz)||1,vx=ox/ol*push*(0.5+rnd()),vz=oz/ol*push*(0.5+rnd()),vy=up*(0.4+rnd()*0.8);
    for(const n of L){const c=ICL.cells[n];c.off=true;iceCell(n);if(LITE&&n%2)continue;const o=SHAT.p[SHAT.n++%SHAT.N];_sv.set(c.i,c.y,c.k).applyMatrix4(ICL.g.matrixWorld);
      Object.assign(o,{on:true,x:_sv.x,y:_sv.y,z:_sv.z,vx:vx+(_sv.x-mid.x)*1.4+(rnd()-.5)*2,vy:vy+(_sv.y-mid.y)*0.9+rnd()*1.5,vz:vz+(_sv.z-mid.z)*1.4+(rnd()-.5)*2,rx:rnd()*3,ry:rnd()*3,rz:0,wx:(rnd()-.5)*9,wz:(rnd()-.5)*9,s:0.55+rnd()*0.5,t:9+rnd()*8,hit:0});}
    puff(mid.x,mid.y,mid.z,2,1.1);}
  ICL.im.instanceMatrix.needsUpdate=true;SHAT.live=1;SHAT.im.visible=true;iceSnap(Math.min(0.34,0.1+by.size*0.03));return by.size;}
function shatTick(dt){if(!SHAT.live)return;let live=0;SHAT.p.forEach((o,i)=>{if(!o.on){_sm.makeScale(0,0,0);SHAT.im.setMatrixAt(i,_sm);return;}live++;o.t-=dt;const g=groundY(o.x,o.z),wet=g<-30.7,fl=(wet?-30.75:g)+o.s*0.42;
    if(o.y>fl+0.01||o.vy>0.2){o.vy-=22*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.rx+=o.wx*dt;o.rz+=o.wz*dt;}
    if(o.y<=fl){o.y=fl;if(o.vy<-3&&!o.hit){o.hit=1;if(rnd()<0.25)puff(o.x,fl+0.1,o.z,2,0.7);}o.vy=wet?0:-o.vy*0.32;if(Math.abs(o.vy)<1.2)o.vy=0;const f=wet?0.5:0.55;o.vx*=f;o.vz*=f;o.wx*=0.4;o.wz*=0.4;if(o.vy===0){o.rx=Math.round(o.rx/(Math.PI/2))*(Math.PI/2)*0.3+o.rx*0.7;o.rz=Math.round(o.rz/(Math.PI/2))*(Math.PI/2)*0.3+o.rz*0.7;}}
    if(o.t<0){o.on=false;}const z=o.s*Math.min(1,o.t/2.5);_sm.compose(_sv.set(o.x,o.y+(wet&&o.vy===0?Math.sin(time*1.6+i)*0.05:0),o.z),_sq.setFromEuler(_se.set(o.rx,o.ry,o.rz)),_ss.set(z,z,z));SHAT.im.setMatrixAt(i,_sm);});
  SHAT.im.instanceMatrix.needsUpdate=true;if(!live){SHAT.live=0;SHAT.im.visible=false;}}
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
// the view from the ground right under the hanging icicle
const ICEYE={p:new THREE.Vector3(BAY.X0+13,GY+1.5,ICL.hang.z-24),l:new THREE.Vector3(BAY.X0,GY+17,ICL.hang.z)};
function crackScene(){if(cut||dOpen)return;EPI.k=4;inputLock=true;bars(true);camMode='cut';const M=LAKE.meet,MO=PARENTS[0].g.position,FA=PARENTS[1].g.position;
  const lookAtP=()=>parentsFace(player.position.x,player.position.z);
  // side-on two-shot of you and the parents, with the bay behind; and a shot of one parent's face, from your side
  const two=()=>{const p=player.position,m=MO.clone().lerp(p,0.5),d=new THREE.Vector3(p.x-MO.x,0,p.z-MO.z).normalize();const q=Math.sin(time*0.22)*0.9;camCut.pos.set(m.x-d.z*5.8+d.x*q,GY+2.5,m.z+d.x*5.8+d.z*q);camCut.look.set(m.x,GY+1.3,m.z);camCut.fov=46;};   // sliding slowly sideways while they talk (from the open side: on the other one there is an igloo)
  const faceShot=o=>{const p=player.position,d=new THREE.Vector3(p.x-o.x,0,p.z-o.z).normalize();camCut.pos.set(o.x+d.x*4.4-d.z*1.2,GY+2.2,o.z+d.z*4.4+d.x*1.2);camCut.look.set(o.x,GY+1.3,o.z);camCut.fov=42;camCut.hand=0.3;};
  const glacierShot=t=>{camCut.pos.set(BAY.X0+8,GY+6+7.8*ease(t/3.4),18);camCut.look.set(BAY.X0,GY+15,70);camCut.fov=62;};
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
        camCut.pos.set(-171,GY+15,47);camCut.look.set(-195,GY+0.5,31);camCut.fov=54;camCut.hand=2;camCut.roll=0.13*ease(k01(t,1.6));}},
    {start(){PARENTS.forEach(o=>o.b.position.y=0);youSay('st_quake');},until(){return this.tt>1.6&&!SAY.k;},
      update(t){this.tt=t;shake=Math.max(shake,0.08);const p=player.position;player.rotation.y=lerpA(player.rotation.y,Math.atan2(-192-p.x,33-p.z),0.1);const d=fwdOf(player.rotation.y);
        {const q=1-0.22*ease(t/3);camCut.pos.set(p.x+(d.x*3.8+d.z*1.3)*q,p.y+2.5,p.z+(d.z*3.8-d.x*1.3)*q);}camCut.look.set(p.x,p.y+2.0,p.z);camCut.fov=46;camCut.hand=1.4;}},
    // a loud crack from the glacier: everyone looks up at the giant icicle and jumps back in fright
    {dur:1.6,start(){PARENTS.forEach(o=>{o.g.rotation.y=Math.atan2(BAY.X0-o.g.position.x,ICL.hang.z-o.g.position.z);});player.rotation.y=Math.atan2(BAY.X0-M.x,ICL.hang.z-M.z);
        face='surprised';rumbleSnd(1.6,0.22);popSnd();chirp(10);shake=Math.max(shake,0.2);parentsAlarm(true);ownPose=()=>{P.armL.rotation.set(-2.6,0,-0.5);P.armR.rotation.set(-2.6,0,0.5);P.head.rotation.set(0.35,0,0);return 0;};},
      update(t){parentsFlinch(t,Math.min(1,t*2.5));const m=MO.clone().lerp(FA,0.5).lerp(player.position,0.3),d=new THREE.Vector3(ICL.hang.x-m.x,0,ICL.hang.z-m.z).normalize();   // their faces, looking up past us
        dollyZoom(new THREE.Vector3(m.x,GY+2.1,m.z),new THREE.Vector3(m.x+d.x*5.8-d.z*1.4,GY+1.2,m.z+d.z*5.8+d.x*1.4),7.2,4.3,46,ease(k01(t-0.15,1.2)));camCut.hand=0.8;}},   // the world stretches away behind them
    whipPan(camNow,camSet(ICEYE.p,ICEYE.l,62)),
    // the shaking cracks it loose from the glacier: chips and snow rain down from where it hangs
    {dur:2.6,start(){face='frightened';rumbleSnd(2.6,0.2);popSnd();shake=Math.max(shake,0.18);},
      update(t,dt){parentsFlinch(1,1);if(t%0.3<(dt||0.03)){const b=ICL.hang.clone().add(new THREE.Vector3((rnd()-.5)*16,ICL.L-0.5,(rnd()-.5)*10));puff(b.x,b.y,b.z,4,1.2);}
        ICL.g.rotation.z=Math.sin(t*9)*0.006*Math.min(1,t);ICL.g.position.y=ICL.hang.y-(t>1.9?0.35:0);   // a slow sway, then a jolt as it gives way
        const ck=Math.floor(Math.min(1,t/2.3)*8);if(ck!==this.ck){this.ck=ck;iceCracks(ck/8);iceSnap(0.10);if(ck>=3)shatter(c=>c.y>27&&c.q%6===ck%6,3,1);}   // the cracks race down it and the first shards drop
        if(t<1.25){camCut.pos.copy(ICEYE.p);camCut.look.copy(ICEYE.l);camCut.fov=62-3*t;camCut.roll=0.1;camCut.hand=1.6;}   // from the ground, right under it
        else{const k=ease(k01(t-1.25,1.35));camCut.pos.set(BAY.X0+44-4*k,GY+30-3*k,16+4*k);camCut.look.set(BAY.X0,GY+15+t*1.5,ICL.hang.z);camCut.fov=56;camCut.roll=0;camCut.hand=0.8;}}},
    // it falls, tips over and lands across the ice like a wall, splitting the ice in two
    {clip:'33',dur:3.0,start(){mfx('fall',1.2);ICL.g.rotation.z=0;ICL.hanging=false;this.hit=false;this.tip=false;this.k=0;this.y0=ICL.hang.y-0.35;},update(t,dt){const g=ICL.g,T1=0.5,T2=1.55;
        parentsFlinch(1,1);PARENTS.forEach((o,i)=>{const z=ZC+(i?1.4:-0.6),tx=CRACKW.east(z)+5.5;o.g.position.x+=(tx-o.g.position.x)*Math.min(1,(dt||0.016)*0.9);});   // they back away from the shore
        const xs=ICL.hang.x+(ICL.rest.x-ICL.hang.x)*ease(Math.min(1,t/(T1+T2)));
        if(t<T1){const k=t/T1;g.position.set(xs,this.y0+(ICL.rest.y-this.y0)*k*k,ICL.rest.z);g.rotation.x=ICL.th*0.025*k*k;}                   // free fall: slow at first, faster
        else if(t<T1+T2){if(!this.tip){this.tip=true;popSnd();puff(ICL.rest.x,GY+0.6,ICL.rest.z,8,1.4);shake=Math.max(shake,0.35);iceCracks(1);shatter(c=>c.y<4.8,6,5);}       // the tip strikes the ice and bursts
          const k=(t-T1)/T2,a=0.025+0.975*k*k;g.position.set(xs,ICL.rest.y,ICL.rest.z);g.rotation.x=ICL.th*a;}                                // and it tips over, faster and faster
        else{const k=Math.min(1,(t-T1-T2)/0.55);g.position.copy(ICL.rest);g.rotation.x=ICL.th*(1-Math.sin(k*Math.PI)*0.035*(1-k));        // it lands and rocks once
          if(!this.hit){this.hit=true;shatter(()=>true,8,7);ICL.isBroken=true;shake=Math.max(shake,0.9);rumbleSnd(2.2,0.32);popSnd();chirp(14);for(let z=36;z<70;z+=1.6){puff(footX(z,true)+0.5,GY+0.6,z,4,1.6);puff(footX(z,false)-0.5,GY+0.6,z,3,1.4);}
            CRACKW.m.visible=CRACKW.ed.visible=true;CRACKW.setOpen(0.05);}}
        if(this.hit){this.k=Math.min(1,this.k+dt*1.6);CRACKW.setOpen(Math.max(0.05,this.k));}
        camCut.pos.set(BAY.X0+40,GY+28,20);camCut.look.set(BAY.X0-3,GY+9+Math.max(0,1.2-t)*5,58);camCut.fov=56;camCut.hand=0.8;}},
    // the dust settles: the chicks are stuck on the far side, and their parents can't get across
    {dur:2.2,start(){icicleRest();placeCrown(true);CRACKW.setOpen(1);bayColliders(2);face='frightened';cubs.forEach(c=>{c.mode='huddle';const m=emote('!','#e4572e');m.position.y=1.9;m.scale.set(0.7,0.7,1);c.g.add(m);c.alarm=m;});chirp(12);
        PARENTS.forEach((o,i)=>{const z=ZC+(i?1.4:-0.6);o.g.position.set(CRACKW.east(z)+1.3,GY,z);o.g.rotation.y=-Math.PI/2;});},
      update(t){if(t<1.2&&t%0.3<0.02)puff(footX(ZC+(rnd()-.5)*10,true)+0.5,GY+0.5,ZC+(rnd()-.5)*10,2,1.0);
        PARENTS.forEach((o,i)=>{if(o.flipL){const f=Math.abs(Math.sin(time*15+i));o.flipL.rotation.z=-0.6-f*1.1;o.flipR.rotation.z=0.6+f*1.1;}o.b.position.y=Math.abs(Math.sin(time*8+i))*0.2;o.b.rotation.x=0;});
        const k=ease(Math.min(1,t/2.2));camCut.pos.set(WXC-16,GY+13+14*k,29+4*k);camCut.look.set(WXC+2,GY+1,50);camCut.fov=56;}},
    // the parents rush to the edge of the water, flapping and crying out at the wall between them and their chicks
    {dur:2.0,start(){chirp(16);face='frightened';},update(t){PARENTS.forEach((o,i)=>{if(o.flipL){const f=Math.abs(Math.sin(time*17+i*1.3));o.flipL.rotation.z=-0.5-f*1.4;o.flipR.rotation.z=0.5+f*1.4;}
          o.b.position.y=Math.abs(Math.sin(time*9+i))*0.25;o.g.rotation.y=-Math.PI/2+Math.sin(time*5+i)*0.25;});if(t%0.5<0.02)chirp(4);
        const z=ZC+0.4,e=CRACKW.east(z);camCut.pos.set(e-2.4,GY+1.5,z+2.6);camCut.look.set(e+1.3,GY+1.4,z);camCut.fov=50;camCut.hand=1.8;}},
    // then they turn to you
    {dur:1.1,start(){parentsCalm();parentsAlarm(false);ownPose=null;face=null;if(ICL.hanging||ICL.g.rotation.x!==ICL.th)icicleRest();},
      update(){lookAtP();const p=player.position,d=new THREE.Vector3(MO.x-p.x,0,MO.z-p.z).normalize();camCut.pos.set(p.x-d.x*3.8+d.z*1.8,GY+3.1,p.z-d.z*3.8-d.x*1.8);camCut.look.set(MO.x,GY+1.3,MO.z);camCut.fov=42;}},
    {until:()=>!dOpen,start(){talk('mother_plea');},
      update(t){parentsFace(player.position.x,player.position.z,0.2);const m=MO.clone().lerp(FA,0.5),p=player.position,d=new THREE.Vector3(p.x-m.x,0,p.z-m.z).normalize(),D=4.3-0.9*ease(t/6);camCut.hand=0.4;camCut.pos.set(m.x+d.x*D+d.z*0.8,GY+2.1,m.z+d.z*D-d.x*0.8);camCut.look.set(m.x,GY+1.3,m.z);camCut.fov=44;}},   // both parents, looking at you
    // a pair of ice axes on a crate nearby
    {dur:1.9,start(){this.a=player.position.clone();this.b=LAKE.axes.clone().add(new THREE.Vector3(0.9,0,0.9));},update(t){const k=ease(Math.min(1,t/1.6));player.position.lerpVectors(this.a,this.b,k);
        player.rotation.y=Math.atan2(LAKE.axes.x-player.position.x,LAKE.axes.z-player.position.z);camCut.pos.set(LAKE.axes.x+3.4,GY+2.4,LAKE.axes.z-2.4);camCut.look.set(LAKE.axes.x,GY+0.8,LAKE.axes.z);camCut.fov=42;}},
    {dur:0.9,start(){AXSPOT.userData.ax.forEach(m=>m.visible=false);holdAxes(true);invAdd('axes');drawHotbar();actionbar('+1 Ice axes');popSnd();puff(LAKE.axes.x,GY+0.8,LAKE.axes.z,6,0.6);}},
    // a running jump across the crack, and the axes bite into the ice
    // (time stops at the top of the jump while the camera swings half way round, then it all goes on)
    {clip:reduce?null:'36',dur:reduce?2.4:3.9,start(){ownP=true;this.a=player.position.clone();this.b=new THREE.Vector3(LAKE.bank(),GY,ZC);this.c=facePt(ZC,phiFoot(ZC,true)+0.2,CLOFF);player.rotation.y=-Math.PI/2;
        this.r0=player.rotation.y;ownPose=()=>this.k==null||this.k<-0.2?null:leapPose(this.k,true);},
      update(rt){const H0=1.32,HD=reduce?0:1.5,t=rt<H0?rt:rt<H0+HD?H0:rt-HD,frozen=HD>0&&rt>=H0&&rt<H0+HD;SHOT.ts=frozen?0:1;if(frozen&&!this.bt){this.bt=1;whooshSnd();}
        this.k=(t-1.0)/0.7;if(t<1.0){const k=Math.pow(t,1.6),h=Math.atan2(this.b.x-this.a.x,this.b.z-this.a.z);player.position.lerpVectors(this.a,this.b,k);player.rotation.y=lerpA(lerpA(this.r0,h,ease(t/0.25)),-Math.PI/2,ease((t-0.6)/0.4));}   // he runs up to it, faster and faster
        else if(t<1.7){const k=(t-1.0)/0.7;player.position.lerpVectors(this.b,this.c,k);player.position.y+=Math.sin(k*Math.PI)*2.2;player.rotation.y=-Math.PI/2;}
        else{player.position.copy(this.c);if(!this.hit){this.hit=1;popSnd();shake=Math.max(shake,0.2);puff(this.c.x-1.2,this.c.y+2.6,this.c.z,8,0.6);}}
        camCut.pos.set(LAKE.bank()+10,GY+4.6,ZC+8);camCut.look.set(LAKE.bank()-3,GY+3,ZC);camCut.fov=52;
        if(HD){const u=k01(rt-H0+0.25,0.45),v=1-k01(rt-H0-HD,0.35),w=ease(Math.min(u,v));if(w>0){const c=player.position,a=0.25+2.55*ease(k01(rt-H0,HD)),P1=new THREE.Vector3(c.x+Math.sin(a)*5.2,c.y+1.5+0.7*Math.sin(a*1.1),c.z+Math.cos(a)*5.2);camCut.pos.lerp(P1,w);camCut.look.lerp(new THREE.Vector3(c.x,c.y+1.3,c.z),w);camCut.fov=52-6*w;}}}},
    {dur:1.5,start(){face='squint';ownPose=()=>{climbPose();P.armL.rotation.set(-1.75,0,-0.55);P.armR.rotation.set(-1.75,0,0.55);P.head.rotation.set(0.05,2.35,0);return 0;};}   // looking back over the shoulder at the parents
     ,update(){const p=player.position,h=headPos();camCut.pos.set(p.x+2.6,h.y+0.25,p.z+2.4);camCut.look.set(h.x,h.y-0.1,h.z);camCut.fov=40;}},
    {dur:1.3,start(){face=null;setPMood('determined');whooshSnd();},update(t){const p=player.position,h=headPos();camCut.pos.set(p.x+2.6,h.y+0.15,p.z+2.4);camCut.look.copy(h);crashZoom(48,27,t,0.12);}}
  ],()=>{bars(false);ownPose=null;cubs.forEach(c=>{if(c.alarm){c.g.remove(c.alarm);c.alarm=null;}});startClimb();},'rescue1','crack');}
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
      until(){return this.tt>1.6&&!SAY.k;},update(t){this.tt=t;const up=4.4+6.5*ease(t/4.5);camCut.pos.set(top.x+0.04,top.y+up,z+0.5);camCut.look.set(top.x,top.y,z+0.5);camCut.fov=50;camCut.roll=0.25+0.1*t;}},
    {dur:0.9,start(){pb.scale.set(1,1,1);player.rotation.set(0,Math.PI/2,0);player.position.copy(top);ownPose=null;face=null;}},
    // the chicks below, huddled and squeaking
    {start(){player.rotation.set(0,-Math.PI/2,0);cubs.forEach(c=>c.lookP=true);youSay('st_kiddos');},until(){return this.tt>1.4&&!SAY.k;},
      update(t){this.tt=t;if(t%0.6<0.02)chirp(9);const H=new THREE.Vector3(-201.6,GY,ZC);camCut.pos.set(H.x+3.0,GY+1.8,ZC+0.9);camCut.look.set(H.x,GY+0.8,ZC+0.1);crashZoom(98,56,t,0.3);if(t>0.3&&!this.z){this.z=1;whooshSnd();}}},   // the chicks huddled at the foot of the far side, looking up at you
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
        const q=cubs[0].g.position.clone().lerp(cubs[1].g.position,0.5);camCut.pos.set(CRACKW.east(z)+10,GY+9.5-5*ease(k01(t,1.7)),z+4);camCut.look.set(q.x,q.y+0.5,q.z);camCut.fov=54;}},   // following them down
    // ...and swim across to their parents
    {dur:2.2,start(){cubs.forEach(c=>{c.flopK=0;c.splash=0;});},update(t){const k=Math.min(1,t/2.0);cubs.forEach((c,i)=>{const zz=z+(i?1.2:-1.2),x0=CRACKW.east(zz)-CRACKW.W*0.75,x1=CRACKW.east(zz)+0.9;
          if(k<0.8){c.g.position.set(x0+(x1-0.9-x0)*(k/0.8),GY-0.25+Math.sin(time*9+i)*0.06,zz);if(time%0.3<0.02)puff(c.g.position.x,GY+0.1,zz,1,0.3);}
          else{const h=(k-0.8)/0.2;c.g.position.set(x1-0.9+0.9*h,GY-0.25+Math.sin(h*Math.PI)*0.8+0.25*h,zz);}const pp=PARENTS[i].g.position;c.g.rotation.y=lerpA(c.g.rotation.y,Math.atan2(pp.x-c.g.position.x,pp.z-c.g.position.z),0.15);c.l.rotation.z=-0.6-Math.abs(Math.sin(time*12))*0.6;c.r.rotation.z=0.6+Math.abs(Math.sin(time*12))*0.6;});
        PARENTS.forEach((o,i)=>{const c=cubs[i].g.position;o.g.rotation.y=lerpA(o.g.rotation.y,Math.atan2(c.x-o.g.position.x,c.z-o.g.position.z),0.12);});   // the parents watch their chicks swim to them
        camCut.pos.set(CRACKW.east(z)+7,GY+4.2,z-6);camCut.look.set(CRACKW.east(z)-1,GY+0.4,z);camCut.fov=50;}},
    // you slide down the wall and jump the crack after them
    {dur:2.4,start(){slideP=true;pHappy=2;cubs.forEach(c=>{c.mode='safe';});},update(t){const k=Math.min(1,t/2.2);
        if(k<0.55){const ph=Math.PI/2+(phiFoot(z,true)+0.2-Math.PI/2)*ease(k/0.55);player.position.copy(facePt(z,ph,1.0));player.rotation.set(0,Math.PI/2,0);}
        else{const h=(k-0.55)/0.45;if(slideP){slideP=false;ownPose=()=>leapPose(this.h);}this.h=0.05+h*1.05;const a=facePt(z,phiFoot(z,true)+0.2,1.0),b=new THREE.Vector3(LAKE.bank()+1.0,GY,z+4.1);player.position.lerpVectors(a,b,h);player.position.y=Math.max(GY,a.y+(b.y-a.y)*h)+Math.sin(h*Math.PI)*1.8;player.rotation.set(0,Math.PI/2,0);}
        cubs.forEach((c,i)=>{c.g.position.set(CRACKW.east(z)+1.2,GY,z+(i?1.2:-1.2));const pp=PARENTS[i].g.position;c.g.rotation.y=lerpA(c.g.rotation.y,Math.atan2(pp.x-c.g.position.x,pp.z-c.g.position.z),0.15);});PARENTS.forEach((o,i)=>{const c=cubs[i].g.position;o.g.rotation.y=lerpA(o.g.rotation.y,Math.atan2(c.x-o.g.position.x,c.z-o.g.position.z),0.15);});{const q=player.position;camCut.pos.set(CRACKW.east(z)+12,GY+6,z+10);camCut.look.set(q.x,q.y+1,q.z-1);camCut.fov=50;}}},
    // the parents hug their chicks
    {clip:reduce?null:'41',dur:4.2,start(){slideP=false;ownPose=null;holdAxes(false);ownP=true;player.rotation.set(0,Math.atan2(CRACKW.east(z)+1.4-player.position.x,z-player.position.z),0);},update(t,dt){const k=Math.min(1,(dt||0.016)*4);cubs.forEach((c,i)=>{c.g.position.lerp(new THREE.Vector3(CRACKW.east(z)+1.4,GY,z+(i?1.0:-1.0)),k);});PARENTS.forEach((o,i)=>{const c=cubs[i].g.position,tgt=new THREE.Vector3(c.x,GY,c.z+(i?1.25:-1.25));o.g.position.lerp(tgt,k);
        o.g.rotation.y=Math.atan2(c.x-o.g.position.x,c.z-o.g.position.z);if(o.flipL){o.flipL.rotation.set(-1.2,0,-0.4);o.flipR.rotation.set(-1.2,0,0.4);}});cubs.forEach((c,i)=>{const o=PARENTS[i].g.position;c.g.rotation.y=Math.atan2(o.x-c.g.position.x,o.z-c.g.position.z);});if(t>=(this.hn||0)){this.hn=t+0.5;cubs.forEach(c=>heart(c.g.position,4));}
      {const e=CRACKW.east(z);if(reduce){camCut.pos.set(e+8.4,GY+2.7,z+0.8);camCut.look.set(e+1.4,GY+0.8,z+0.4);}else{const a=Math.PI-0.05-(Math.PI+0.2)*ease(t/4.2);orbitAt(new THREE.Vector3(e+1.4,GY+0.8,z),a,6.6,2.0+3.0*Math.max(0,Math.cos(a)));}camCut.fov=48;}}},   // round the family, from the water's edge to behind you
    {until:()=>!dOpen,start(){ownP=false;player.position.set(CRACKW.east(z)+1.6,GY,z+4.1);player.rotation.y=Math.atan2(PARENTS[0].g.position.x-player.position.x,PARENTS[0].g.position.z-player.position.z);talk('parents_thanks');},
      update(){const pp=player.position;PARENTS.concat(cubs).forEach(o=>{o.g.rotation.y=lerpA(o.g.rotation.y,Math.atan2(pp.x-o.g.position.x,pp.z-o.g.position.z),0.08);});const m=new THREE.Vector3(CRACKW.east(z)+1.5,GY,z+0.9);const d=new THREE.Vector3(m.x-pp.x,0,m.z-0.4-pp.z).normalize();camCut.pos.set(pp.x-d.x*4.4+2.6,GY+4.1,pp.z-d.z*4.4);camCut.look.set(m.x+0.2,GY+0.6,m.z-0.2);camCut.fov=48;}},   // over your shoulder
    // the penguins nearby clap their flippers
    {dur:3.2,start(){PARENTS.forEach(o=>{if(o.flipL){o.flipL.rotation.set(0,0,0);o.flipR.rotation.set(0,0,0);}});CROWD=[];const cx=CRACKW.east(z)+7;for(let i=0;i<7;i++){const a=-1.1+i*0.37,x=cx+Math.cos(a)*5,zz=z+Math.sin(a)*6;CROWD.push(blockPenguin(x,zz,Math.atan2(cx-2-x,z-zz),1+(i%3)*0.08));}chirp(14);},
      update(t){CROWD.forEach((o,i)=>{if(o.flipL){const f=Math.abs(Math.sin(time*14+i));o.flipL.rotation.z=-0.4-f*1.2;o.flipR.rotation.z=0.4+f*1.2;}o.b.position.y=Math.abs(Math.sin(time*7+i))*0.15;});if(t%0.4<0.02)heart(player.position,6);
        {const k=ease(t/3.2);camCut.pos.set(CRACKW.east(z)+11+9*k,GY+3.6+7*k,z+3+2*k);camCut.look.set(CRACKW.east(z)+3,GY+1,z);camCut.fov=54;}}}   // pulling out and up
  ],()=>{CROWD.forEach(o=>scene.remove(o.g));CROWD=[];bearScene(finishRescue);},'rescue2','top');}
// ---------- the shadow on the plateau, by the junk the shipwreck left behind (just outside the ice arch into the valley) ----------
const BEARAT=(()=>{const x=16.5,z=zc(16.5)+1.0,tx=12.4,tz=zc(12.4)+3.2;return {p:new THREE.Vector3(x,groundY(x,z),z),yaw:Math.atan2(tx-x,tz-z),from:new THREE.Vector3(24.6,0,zc(24.6)-0.4),junk:new THREE.Vector3(tx,groundY(tx,tz),tz),meet:new THREE.Vector3(25.6,0,zc(25.6)+0.1)};})();
// his soldiers: three more bears waiting in the dark further along the plateau, where he came from and where he goes back to
const SOLDIERS=[[27.4,1.7],[28.3,-1.7],[29.9,0.2]].map(([x,dz])=>{const B=makeBear(),z=zc(x)+dz;B.g.visible=false;B.home=new THREE.Vector3(x,groundY(x,z),z);B.g.scale.setScalar(0.92);return B;});
function soldiersShow(on){SOLDIERS.forEach(B=>{B.g.visible=on;if(on){B.g.position.copy(B.home);B.g.rotation.y=-Math.PI/2+(hsh(B.home.x*3|0,5)-0.5)*0.4;bearStill(B);B.ph=0;}});}
function bearScene(done){camMode='cut';inputLock=true;bars(true);const B0=BEARAT.p,yaw=BEARAT.yaw,f=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),sd=new THREE.Vector3(f.z,0,-f.x),J=BEARAT.junk;
  const shoulder=()=>BEAR.g.position.clone().add(BEAR.shoulder.clone().applyAxisAngle(new THREE.Vector3(0,1,0),BEAR.g.rotation.y));
  const walkTo=(goal,sp,dt,st)=>{const g=BEAR.g,want=Math.atan2(goal.x-g.position.x,goal.z-g.position.z);g.rotation.y=lerpA(g.rotation.y,want,Math.min(1,dt*5));
    const d=Math.hypot(goal.x-g.position.x,goal.z-g.position.z);if(d>0.05){const k=Math.min(d,sp*dt),v=fwdOf(g.rotation.y);g.position.addScaledVector(v,k);bearGround(BEAR,dt);BEAR.ph=(BEAR.ph||0)+k*BSTEP;bearWalk(BEAR.ph,Math.min(1,0.4+sp*0.4));}return d;};
  runCut([
    {dur:0.7,start(){fade(1,600);}},
    // night on the plateau: the shadow lumbers up the path to the junk from the wreck
    {clip:'42',dur:5.4,start(){BEAR.g.visible=true;bearStill();soldiersShow(true);BEAR.g.position.copy(BEARAT.from);BEAR.g.position.y=groundY(BEARAT.from.x,BEARAT.from.z);BEAR.g.rotation.y=Math.atan2(B0.x-BEARAT.from.x,B0.z-BEARAT.from.z);bearStill();
        NIGHT.force=Math.max(cycleK(),0.6);fade(0,800);rumbleSnd(1.8,0.1);},
      update(t,dt){{const d=Math.hypot(B0.x-BEAR.g.position.x,B0.z-BEAR.g.position.z);if(d>0.06){walkTo(B0,1.95*clamp(0.25+d/0.9,0.3,1),dt,this);this.s=0.6;}else{this.s=Math.max(0,this.s-dt*1.6);bearWalk(BEAR.ph,ease(this.s/0.6)*0.6);BEAR.g.rotation.y=lerpA(BEAR.g.rotation.y,yaw,Math.min(1,dt*3));}}   // he slows down and settles his weight
        const c=J.clone().addScaledVector(sd,-6.5).addScaledVector(f,-2.5);camCut.pos.set(c.x,J.y+2.2,c.z);camCut.look.copy(BEAR.g.position).add(new THREE.Vector3(0,1.3,0));camCut.fov=50;camCut.roll=0.15;camCut.hand=0.9;BEAR.teeth.visible=(t*3|0)%2===0;}},
    // he stares at the barrels and planks the humans left behind
    {until:()=>!dOpen,start(){BEAR.g.position.copy(B0);BEAR.g.rotation.y=yaw;bearStill();BEAR.teeth.visible=true;talk('bear1');},
      update(t){const D=5.0-1.0*ease(t/7),c=B0.clone().addScaledVector(f,D).addScaledVector(sd,D*0.2);camCut.pos.set(c.x,Math.max(B0.y+0.6,groundY(c.x,c.z)+0.5),c.z);camCut.look.copy(B0).add(new THREE.Vector3(0,2.2,0));camCut.fov=48;camCut.roll=0.06;}},   // from the ground, looking up at him, closer and closer
    // the bird from last night flies in, head first, and lands on his shoulder
    {dur:1.9,start(){BIRD.g.visible=true;BIRD.b.scale.setScalar(0.9);BIRD.h.rotation.set(0,0,0);this.a=B0.clone().addScaledVector(f,7).add(new THREE.Vector3(0,7,0)).addScaledVector(sd,-4);},
      update(t,dt){const k=ease(Math.min(1,t/1.5)),to=shoulder();BIRD.g.position.lerpVectors(this.a,to,k);this.ph=(this.ph||0)+dt*(k<0.6?17:25);
        if(k<0.85){const v=to.clone().sub(this.a);BIRD.g.rotation.y=Math.atan2(v.x,v.z);birdFlap(this.ph,0.85);BIRD.b.rotation.x=0.12;}   // head first, gliding down toward him
        else if(k<1){BIRD.g.rotation.y=lerpA(BIRD.g.rotation.y,BEAR.g.rotation.y,0.25);birdFlap(this.ph,0.7);BIRD.b.rotation.x=-0.35;}    // flares its wings to land
        else{BIRD.g.rotation.y=BEAR.g.rotation.y;foldWings(true);BIRD.b.position.y=0;BIRD.b.rotation.x=0;}
        const c=B0.clone().addScaledVector(f,6).addScaledVector(sd,1.6);camCut.pos.set(c.x,B0.y+2.8,c.z);camCut.look.copy(B0).add(new THREE.Vector3(0,2.2,0));camCut.fov=46;}},
    {until:()=>!dOpen,start(){foldWings(true);BIRD.b.position.y=0;BIRD.b.rotation.x=0;talk('bird1');},update(t){BIRD.h.rotation.z=Math.sin(time*3)>0.6?0.5:0;const c=B0.clone().addScaledVector(f,5.2).addScaledVector(sd,1.4);camCut.pos.set(c.x,B0.y+2.6,c.z);camCut.look.copy(B0).add(new THREE.Vector3(0,2.4,0));camCut.fov=42;}},
    // he turns his back on the arch and lumbers back to his soldiers, who are waiting further along the plateau
    {dur:5.8,update(t,dt){walkTo(BEARAT.meet,1.9*Math.min(1,0.35+t),dt,this);BIRD.g.position.copy(shoulder());BIRD.g.rotation.y=BEAR.g.rotation.y;foldWings(true);
        SOLDIERS.forEach(B=>{B.g.rotation.y=lerpA(B.g.rotation.y,Math.atan2(BEAR.g.position.x-B.g.position.x,BEAR.g.position.z-B.g.position.z),Math.min(1,dt*3));});
        const p=BEAR.g.position;camCut.pos.set(B0.x-7,B0.y+3.4,zc(B0.x)+2.2);camCut.look.set(p.x+2.5,p.y+1.3,p.z);camCut.fov=50;}},
    // and the whole band turns and walks off along the plateau into the night
    {dur:3.6,start(){this.go=new THREE.Vector3(48,0,zc(48));},update(t,dt){const go=this.go;walkTo(new THREE.Vector3(go.x,0,go.z+0.1),1.9,dt,this);BIRD.g.position.copy(shoulder());BIRD.g.rotation.y=BEAR.g.rotation.y;foldWings(true);
        SOLDIERS.forEach((B,i)=>{if(t<0.25*i)return;const g=B.g,want=Math.atan2(go.x-g.position.x,go.z+(i-1)*1.6-g.position.z);g.rotation.y=lerpA(g.rotation.y,want,Math.min(1,dt*4));
          const v=fwdOf(g.rotation.y);g.position.addScaledVector(v,1.9*dt);bearGround(B,dt);B.ph+=dt*1.9*BSTEP;bearWalk(B.ph,1,B);});
        const p=BEAR.g.position,k=ease(t/3.6);camCut.pos.set(B0.x-7+2*k,B0.y+3.4+2.2*k,zc(B0.x)+2.2);camCut.look.set(p.x+1.5,p.y+1.2,p.z);camCut.fov=46;}},
    {dur:0.7,start(){fade(1,600);}},
    {dur:0.8,start(){BEAR.g.visible=false;BIRD.g.visible=false;soldiersShow(false);bearStill();NIGHT.force=null;fade(0,800);camFront(4,0.6,0.6);},update(){camFront(4,0.6,0.6);camCut.fov=50;}}
  ],done,null,'bear');}
function finishRescue(){NIGHT.force=null;BEAR.g.visible=false;soldiersShow(false);bearStill();BIRD.g.visible=false;CROWD.forEach(o=>scene.remove(o.g));CROWD=[];bars(false);camMode='chase';camYaw=player.rotation.y;camPos.copy(player.position);
  inputLock=false;ownP=false;ownPose=null;slideP=false;face=null;holdAxes(false);ROPE.visible=false;player.rotation.order='XYZ';player.rotation.set(0,player.rotation.y,0);cubs.forEach(c=>{c.mode=null;c.flopK=0;});
  // if the scene was skipped part-way, put everything where it ends up
  if(CL.ev){scene.remove(CL.ev.m);CL.ev=null;}CL.on=false;if(HLD.cur)HLD.cur.cancel();
  CRACKW.m.visible=CRACKW.ed.visible=true;CRACKW.setOpen(1);icicleRest();placeCrown(true);meltShow(true,true);
  if(player.position.x<CRACKW.east(player.position.z)+0.5||player.position.y>GY+1){player.position.set(CRACKW.east(ZC)+4.6,GY,ZC+3.2);}
  EPI.k=5;setupLake(true);refreshObj();chirp(10);saveGame();}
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
  computer(){ch2Base(5);const [x,z]=CSTN.door;player.position.set(x-1,standY(x-1,z+3),z+3);player.rotation.y=Math.PI+CSTN.rot;camYaw=player.rotation.y;},
  station(){ch2Base(5);for(const k of['clean','gen','boot'])setFlag(k);QST.done.push('wake');refreshObj();const [x,z]=CSTN.door;player.position.set(x,standY(x,z),z);player.rotation.y=Math.PI+CSTN.rot;camYaw=player.rotation.y;}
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
  skates:{name:'Ice skates',kind:'Tool',tip:'Glide fast on ice and along the laid paths. Let go and you flow round the bends. Slow on soft snow.'},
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
  if(S.things&&S.things.length){h('For sale');for(const [id,p] of S.things)row(ICONS[id],`${ITEMS[id].name} · ${p} pebbles`,ITEMS[id].tip,[['Buy',()=>{ECO.peb-=p;invAdd(id,1);mfx('coin',1,1.12);actionbar('+1 '+ITEMS[id].name);},ECO.peb>=p]]);}
  if(S.buffs&&S.buffs.length){h('Buffs (last a few minutes)');for(const id of S.buffs){const b=BUFFS[id];row(ICONS.pebble,`${b.name} · ${b.price} pebbles`,`${b.tip} (${b.mins} min)`,[['Buy',()=>{ECO.peb-=b.price;addBuff(id);mfx('coin',1,1.12);toast(b.name,b.tip,'pebble');},ECO.peb>=b.price]]);}}
  if(S.perks&&S.perks.length){h('Perks (yours for good)');for(const id of S.perks){const k=PERKS[id],own=!!ECO.perks[id],can=ECO.peb>=k.price&&(!k.pins||invCount('tefpin')>=k.pins);
    row(ICONS.pebble,`${k.name} · ${k.price} pebbles${k.pins?' + '+k.pins+' TEF pin':''}`,own?'You have it!':k.tip,own?[]:[['Buy',()=>{ECO.peb-=k.price;if(k.pins)invTake('tefpin',k.pins);ECO.perks[id]=true;applyPerks();toast('New perk: '+k.name,k.tip,'pebble');chirp(10);},can]]);}}
  const p=document.createElement('p');p.className='mkEmpty';p.textContent=STOCKHINT;$('mkList').appendChild(p);}

// ---------- night: the colony goes to sleep ----------
// From dusk to dawn the townsfolk walk home and sleep in a little huddle beside their house, the crèche chicks pile up
// together with the mothers round them, and everyone else nods off where they stand, heads bowed.
EMO.zzz=glyph('z','#9db8ff',true);
const SLEEP={on:false,mode:null,hk:{},ck:0,mk:0,told:false,yawn:40};
function sleepTime(){return stage==='play'&&chapter==='free'&&(NIGHT.force===1||(NIGHT.force==null&&cycleOn()&&DAY.t>=585&&DAY.t<1150));}
const HOMEROOMS=ROOMS.filter(R=>R.kind==='cabin'||R.kind==='igloo'||R.kind==='block');
const SL_HOME=new Set(['wander','shopper','builder','icebuild']),SL_CHICK=new Set(['chick','slider','ball']);
// beside the house (its local +x side, so the door stays free), packed in a sunflower spiral
function homeSpot(a){let best=null,bd=1e9;for(const R of HOMEROOMS){const d=Math.hypot(R.x-a.x,R.z-a.z);if(d<bd){bd=d;best=R;}}if(!best||bd>60)return [a.x,a.z,null,null];
  const key=best.x+','+best.z,k=SLEEP.hk[key]=(SLEEP.hk[key]||0)+1,side=best.shape==='circle'?best.ring+2.3:best.hw+2.6,[cx,cz]=toWorld(best,side,0),r=0.62*Math.sqrt(k-0.5),an=k*2.39996;
  return [cx+Math.cos(an)*r,cz+Math.sin(an)*r,cx,cz];}
// (the same places are used to shelter from a blizzard; in the rain only the chicks and their mothers bunch up)
function sleepFrame(){const zz=sleepTime(),sh=zz?null:shelterMode(),mode=zz?'sleep':sh,on=!!mode;if(mode===SLEEP.mode)return;SLEEP.mode=mode;SLEEP.on=on;SLEEP.hk={};SLEEP.ck=0;SLEEP.mk=0;
  for(const a of PG){a.slx=null;a.slA=false;a.slp=false;a.stk=0;a.lastD=null;if(on)a.fol=0;}}
// nightP: true while the penguin is going to bed or asleep (its daytime job waits till morning)
function nightP(a,dt,i){if(!SLEEP.on||a.hide)return false;const r=a.role;
  if(r==='hatch'||(r==='fisher'&&a.st!=='stand')||(r==='slider'&&a.st==='slide'))return false;
  if(SLEEP.mode==='rain'&&!SL_CHICK.has(r)&&r!=='commute'&&r!=='nanny')return false;
  if(SLEEP.mode==='storm'&&(r==='vendor'||r==='trail'))return false;
  if(a.slx==null){
    if(SL_HOME.has(r)){const s=homeSpot(a);a.slx=s[0];a.slz=s[1];a.slcx=s[2];a.slcz=s[3];}
    else if(SL_CHICK.has(r)){const k=SLEEP.ck++,rr=0.5*Math.sqrt(k+0.5),an=k*2.39996;a.slx=CRE.x+Math.cos(an)*rr;a.slz=CRE.z+Math.sin(an)*rr;a.slcx=CRE.x;a.slcz=CRE.z;}
    else if(r==='commute'){const k=SLEEP.mk++,an=k*0.78,rr=4.7+(k%2)*0.9;a.slx=CRE.x+Math.cos(an)*rr;a.slz=CRE.z+Math.sin(an)*rr;a.slcx=CRE.x;a.slcz=CRE.z;}
    else{a.slx=a.x;a.slz=a.z;a.slcx=null;a.slA=true;}}
  if(!a.slA){if(walkTo(a,a.slx,a.slz,a.chick?1.3:1.0,dt))a.slA=true;return true;}
  a.slp=true;if(a.slcx!=null&&Math.hypot(a.slcx-a.x,a.slcz-a.z)>0.3)a.yaw=lerpA(a.yaw,Math.atan2(a.slcx-a.x,a.slcz-a.z),Math.min(1,dt*2));
  a.pitch=0.07;a.hpT=(SLEEP.mode==='sleep'?0.55:0.4)+Math.sin(a.t*1.1+i)*0.06;if(SLEEP.mode==='storm')a.x+=Math.sin(a.t*21+i)*0.004;   // shivering
  a.cd-=dt;if(a.cd<0){a.cd=5+rnd()*9;if(SLEEP.mode==='sleep'&&rnd()<0.5&&Math.hypot(player.position.x-a.x,player.position.z-a.z)<22)pEmote(a,'zzz');}
  return true;}

// ---------- you sleep too: press Sleep at any bed at night ----------
function nearBed(){if(!curRoom)return null;const p=player.position;for(const f of LOOKF)if(f.k==='bed'&&f.R===curRoom&&Math.hypot(p.x-f.x,p.z-f.z)<2.6)return f;return null;}
function bedTime(){return chapter==='free'&&EPI.k!==1&&NIGHT.force==null&&!cut&&DAY.t>=560&&DAY.t<1150;}
function bedSleep(){const B=nearBed();if(!B||cut||dOpen)return;const R=B.R;inputLock=true;bars(true);camMode='cut';cutRoom=R;
  const ry=B.ry!=null?B.ry:R.rot,hdir=new THREE.Vector3(-Math.sin(ry),0,-Math.cos(ry)),bedC=new THREE.Vector3(B.x,R.y,B.z),SL=0.74;
  const feet=bedC.clone().addScaledVector(hdir,-1.28);feet.y=R.y+0.98;const bedPos=bedC.clone().addScaledVector(hdir,0.3);bedPos.y=R.y+1.0;
  const toMid=new THREE.Vector3(R.x-bedC.x,0,R.z-bedC.z).normalize(),getUp=bedC.clone().addScaledVector(toMid,1.5);
  const camIn=bedC.clone().addScaledVector(toMid,2.1).addScaledVector(hdir,-1.0);camIn.y=R.y+3.1;
  const sleepPose=()=>{P.armL.rotation.set(0,0,-0.12);P.armR.rotation.set(0,0,0.12);P.legL.rotation.set(0,0,0);P.legR.rotation.set(0,0,0);pb.rotation.set(0,0,0);P.head.rotation.set(0,0,0);pBlink=-0.001;return 0;};
  const look=()=>{camCut.pos.copy(camIn);camCut.look.copy(bedPos);};
  if(BINO.on)binoToggle();if(SKATE.on)skateToggle();if(SLED.on)sledToggle();
  runCut([
    {dur:0.7,start(){fade(1,600);}},
    {dur:0.2,start(){lieOn(feet,ry,SL);ownPose=sleepPose;QUILT.visible=true;QUILT.position.copy(bedC).addScaledVector(hdir,-0.86);QUILT.position.y=R.y+0.86;QUILT.rotation.set(0,ry,0);
      caption('Good night...',2200);look();camCut.fov=52;fade(0,900);}},
    {dur:3.6,update(t){look();camCut.fov=52-t*1.6;if(t%0.8<0.03){const z=emote('z','#9db8ff');z.scale.set(0.4,0.4,1);z.position.copy(bedPos).add(new THREE.Vector3(0,0.9,0));scene.add(z);setTimeout(()=>scene.remove(z),900);}}},
    {dur:0.9,start(){fade(1,800);}},
    {dur:1.8,start(){DAY.t=1160;NIGHT.k=cycleK();SLEEP.told=false;caption('The next morning...',2400);fade(0,1000);pBlink=1;pHappy=1.5;},update(t){camCut.pos.lerpVectors(bedPos,camIn,0.55+0.45*ease(t/1.7));camCut.look.copy(bedPos);camCut.fov=48;}},
    {start(){standUp();QUILT.visible=false;player.position.copy(getUp);player.rotation.y=Math.atan2(toMid.x,toMid.z);youSay('bed_morning');},until(){return this.tt>1&&!SAY.k;},update(t){this.tt=t;camFront(3.2,0.4,0.2);camCut.fov=46;}}
  ],()=>{cutRoom=null;QUILT.visible=false;bars(false);camMode='chase';camPos.copy(player.position);inputLock=false;refreshObj();},null,'bed');}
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
  const [ox,oz]=outOf(f);a.x=f.x+ox*0.6;a.z=f.z+oz*0.6;a.yaw=Math.atan2(ox,oz)+Math.sin(a.t*0.6)*0.5;   // on the outside of its father's feet, peeking out
  a.s=0.42*(0.35+0.65*a.pop);a.bob=0;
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
function digTick(dt){for(const o of DIGS){if(o.on){o.g.visible=Math.abs(o.x-camera.position.x)+Math.abs(o.z-camera.position.z)<(LITE?45:70);if(o.g.visible)o.sp.forEach((s,k)=>{s.material.opacity=0.35+0.65*Math.abs(Math.sin(time*2.2+k*1.7+o.x));});continue;}
    if(o.t>0){o.t-=dt;if(o.t<=0){const free=DIGS.filter(q=>!q.on&&q!==o&&q.t<=0);const n=free.length?free[(rnd()*free.length)|0]:o;n.on=true;n.g.visible=true;n.t=0;}}}}
// ice skates: fast on ice, slow on soft snow, and you keep gliding for a moment when you let go on the ice
const SKATE={on:false,vx:0,vz:0,bl:[]};
function onIce(p){const i=Math.floor(p.x-GX0),j=Math.floor(p.z-GZ0),m=MAT[j*NX+i];if(m===1||m===3)return true;if(Math.hypot(p.x-POND.x,p.z-POND.z)<POND.r)return true;
  return p.x<-160&&p.z>18&&p.z<80&&p.x-edgeX(p.z)<10;}
function skateBlades(){for(const [k,leg] of[[0,P.legL],[1,P.legR]]){let b=SKATE.bl[k];if(!b){b=new THREE.Group();box(b,0.08,0.1,0.56,0xc9d2dc,0,-0.04,0.04);box(b,0.05,0.12,0.05,0x5d6673,0,0.05,0.22);box(b,0.05,0.12,0.05,0x5d6673,0,0.05,-0.14);SKATE.bl[k]=b;}
  if(b.parent!==leg){if(b.parent)b.parent.remove(b);leg.add(b);b.position.set(0,-0.66,0.04);}}}
function skateToggle(){SKATE.on=!SKATE.on;SKATE.vx=SKATE.vz=0;if(SKATE.on){skateBlades();actionbar('Skates on! Glide on the ice and along the paths. Press Use again to take them off.');}
  else for(const b of SKATE.bl)if(b&&b.parent)b.parent.remove(b);drawHotbar();}
// skates run on ice and on the laid paths (trodden hard and icy), never on loose snow
function onPath(p){return !roomAt(p.x,p.z)&&MAT[Math.floor(p.z-GZ0)*NX+Math.floor(p.x-GX0)]===4;}
const skateSurf=p=>onIce(p)||onPath(p);
// which way the path runs here, and how far you are from its middle
const PATHSEG=(()=>{const L=[];for(const rd of ROADS)for(let s=0;s<2;s++)L.push([...rd.pts[s],...rd.pts[s+1]]);for(let i=0;i<ROADOUT.length-1;i++)L.push([ROADOUT[i][0],ROADOUT[i][1],ROADOUT[i+1][0],ROADOUT[i+1][1]]);for(let i=0;i<FPATH.length-1;i++)L.push([...FPATH[i],...FPATH[i+1]]);return L;})();
function pathDir(p){let best=null,bd=2.6;for(const [ax,az,bx,bz] of PATHSEG){const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);let t=((p.x-ax)*dx+(p.z-az)*dz)/(L*L);t=t<0?0:t>1?1:t;const cx=ax+dx*t,cz=az+dz*t,d=Math.hypot(p.x-cx,p.z-cz);if(d<bd){bd=d;best={x:dx/L,z:dz/L,ox:cx-p.x,oz:cz-p.z,d};}}return best;}
function skateSpeed(){if(!SKATE.on)return 1;return skateSurf(player.position)?1.9:0.6;}
// pushing off: the speed builds up and turns carry on a little, instead of stopping dead
function skateMove(vx,vz,dt){const k=1-Math.exp(-dt*3.4);SKATE.vx+=(vx-SKATE.vx)*k;SKATE.vz+=(vz-SKATE.vz)*k;return [SKATE.vx,SKATE.vz];}
function skateGlide(p,moving,dt){if(!SKATE.on)return;if(SKATE.bl[0]&&SKATE.bl[0].parent!==P.legL)skateBlades();
  if(moving){const ax=(p.x-lastP.x)/Math.max(dt,1e-4),az=(p.z-lastP.z)/Math.max(dt,1e-4);if(!skateSurf(p)){SKATE.vx=ax;SKATE.vz=az;}else{if(Math.abs(ax)<Math.abs(SKATE.vx)*.5)SKATE.vx=ax;if(Math.abs(az)<Math.abs(SKATE.vz)*.5)SKATE.vz=az;}return;}
  let v=Math.hypot(SKATE.vx,SKATE.vz);if(v<0.25){SKATE.vx=SKATE.vz=0;return;}const ice=onIce(p),path=!ice&&onPath(p);
  if(path){const d=pathDir(p);if(d){const s=SKATE.vx*d.x+SKATE.vz*d.z<0?-1:1,q=Math.min(1,dt*3.2);let tx=d.x*s+d.ox*.35,tz=d.z*s+d.oz*.35;const l=Math.hypot(tx,tz)||1;SKATE.vx+=(tx/l*v-SKATE.vx)*q;SKATE.vz+=(tz/l*v-SKATE.vz)*q;player.rotation.y=lerpA(player.rotation.y,Math.atan2(SKATE.vx,SKATE.vz),Math.min(1,dt*5));}}   // let go, and you flow along the bends of the path
  const nx=p.x+SKATE.vx*dt,nz=p.z+SKATE.vz*dt;if(canStep(p,nx,nz)){p.x=nx;p.z=nz;}else{SKATE.vx=SKATE.vz=0;}const k=Math.exp(-dt*(ice?.8:path?.5:7));SKATE.vx*=k;SKATE.vz*=k;}
// the whistle: penguins and chicks nearby follow you for half a minute
function whistleSnd(){if(!ac)return;try{const t=ac.currentTime;for(const [f0,f1,d,o0] of[[1900,2500,0.16,0],[2500,1900,0.32,0.2]]){const o=ac.createOscillator(),g=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(f0,t+o0);o.frequency.linearRampToValueAtTime(f1,t+o0+d);v.frequency.value=28;vg.gain.value=60;v.connect(vg);vg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001,t+o0);g.gain.exponentialRampToValueAtTime(0.12,t+o0+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+o0+d);o.connect(g);g.connect(acOut());o.start(t+o0);o.stop(t+o0+d+0.05);v.start(t+o0);v.stop(t+o0+d+0.05);}}catch(e){}}
const FOLLOWERS=new Set(['wander','shopper','chick','ball','builder','icebuild','commute']);
function blowWhistle(){whistleSnd();const p=player.position;P.armR.rotation.set(-1.9,0,0.3);
  if(SLEEP.mode==='sleep'){actionbar('Shh! The penguins are fast asleep.');return;}
  if(SLEEP.mode==='storm'){actionbar('The penguins are staying in their huddle until the blizzard passes.');return;}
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
const VIEWP=0.18;   // the normal height while you walk: low behind you, about 10 degrees down, so you see where you are going and the sky
const VIEW={mode:'back',pitch:VIEWP,lift:0,fp:0.08,lookT:-99,vy:0,hid:false,ret:false,walk:false,fc:{pos:new THREE.Vector3(),yaw:0,pitch:0.2},told:{}};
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
{const c=document.createElement('div');c.id='xhair';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
  const st=document.createElement('style');st.textContent=`#viewBtn{white-space:nowrap}body.cine #viewBtn,body.pov #viewBtn{display:none}
#fcFly{position:fixed;right:24px;top:40%;z-index:23;display:none;flex-direction:column;gap:12px}#fcFly button{width:64px;height:64px;font-size:26px;touch-action:none}
body.freecam[data-stage=play] #fcFly{display:flex}body.desk #fcFly{display:none!important}
#xhair{position:fixed;left:50%;top:50%;width:10px;height:10px;border-radius:50%;transform:translate(-50%,-50%);z-index:5;pointer-events:none;background:rgba(0,0,0,.1);display:none}
body[data-stage=play] #xhair{display:block}body.cine #xhair,body.pov #xhair,body.talking #xhair{display:none}`;document.head.appendChild(st);}
function drawViewBtn(){VIEWBTN.innerHTML=uiIcon('eye')+`<span>View: ${VIEWNAME[VIEW.mode]}</span>`;document.body.classList.toggle('freecam',VIEW.mode==='free');}
drawViewBtn();
function setView(m){if(m===VIEW.mode)return;if(m==='free'){const f=VIEW.fc,d=new THREE.Vector3();f.pos.copy(camera.position);camera.getWorldDirection(d);f.yaw=Math.atan2(d.x,d.z);f.pitch=-Math.asin(Math.max(-1,Math.min(1,d.y)));}
  if(VIEW.mode==='first'&&m!=='first'){VIEW.pitch=VIEWP;}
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
// the camera sits low, so a slope behind you can be in its way. Then it rises just enough to look over it, and sinks back when the way is clear.
// true: a higher seat helps. false: it does not (a cliff, a mountain), so the camera has to come closer (p7_loop)
function viewClear(p,f,th){const w=backCamPos(p,f,th);for(let k=2;k<=10;k++){const u=k/10,x=p.x+(w.x-p.x)*u,z=p.z+(w.z-p.z)*u,y=p.y+1.4+(w.y-p.y-1.4)*u;if(groundY(x,z)+0.9>y||(!curRoom&&inShell(x,z,y)))return false;}return true;}
function viewLift(p,f,dt){let want=0,ok=false;for(const q of VIEW.pitch<0.45?[0,0.08,0.16,0.26,0.36,0.48,0.64,0.82,1.0]:[0])if(viewClear(p,f,VIEW.pitch+q)){want=q;ok=true;break;}
  VIEW.lift+=((ok?want:0)-VIEW.lift)*Math.min(1,dt*(want>VIEW.lift?6:1.6));if(VIEW.lift<0.002&&!want)VIEW.lift=0;return ok;}
const firstOn=()=>VIEW.mode==='first'&&camMode==='chase'&&stage==='play'&&!curRoom&&!cut&&!FISH.o;

// ---------- every frame ----------
// after a few seconds without looking, ease back: behind you, or looking straight ahead in first person
function viewReturn(dt){if(!VIEW.ret||time-VIEW.lookT<VIEWIDLE||camMode!=='chase'||stage!=='play'||cut)return;const k=Math.min(1,dt*2.2);
  if(VIEW.mode==='first'){VIEW.fp+=(0.08-VIEW.fp)*k;if(Math.abs(VIEW.fp-0.08)<0.01)VIEW.ret=false;return;}
  if(VIEW.mode!=='back')return;const walking=VIEW.walk;
  VIEW.pitch+=(VIEWP-VIEW.pitch)*k;if(!curRoom&&!walking)camYaw=lerpA(camYaw,player.rotation.y,k);   // (while you walk, the usual follow takes over)
  let d=camYaw-player.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(VIEW.pitch-VIEWP)<0.01&&(curRoom||walking||Math.abs(d)<0.02))VIEW.ret=false;}
function viewTick(dt){viewReturn(dt);if(VIEW.mode==='free'&&!DEV.on)setView('back');const fp=firstOn();if(fp&&player.visible&&!BINO.on){player.visible=false;VIEW.hid=true;}else if(!fp&&VIEW.hid){VIEW.hid=false;if(!BINO.on)player.visible=true;}
  if(VIEW.mode==='free'&&(cut||stage!=='play'||FISH.o))setView('back');
  if(document.pointerLockElement===$('c')&&(stage!=='play'||dOpen||cut||anyPanel()||inputLock))document.exitPointerLock();
  if(stage==='play'&&chapter==='free'&&!cut&&!dOpen&&!VIEW.told.hint){VIEW.told.hint=true;if(!store.get('ev_viewtip')){store.set('ev_viewtip','1');
    setTimeout(()=>tip(document.body.classList.contains('desk')?'Click the game to look around with the mouse. V changes the camera (or the black gear, then View).':'Drag on the screen to look around. The black gear, then View, changes the camera.'),14000);}}}
// ======================================================================
// WEATHER AND LIGHT: the sun travels over the valley, clouds build up, it snows, a blizzard blows in, it even rains
// (a sign of a warming Antarctica), mist settles, and on clear nights the southern lights dance over the bay.
// ======================================================================

// ---------- light baked into a map of the world: worked out once, then almost free ----------
// R: how open the ground is to the sky (corners and the feet of walls are darker) · G: lantern and window light
// B: distance from the shore, for the water · A: the height of the ground, for snow, rain and splashes
(function bakeLight(){const N=NX*NZ,d=new Uint8Array(N*4),lamp=new Float32Array(N);let lo=1e9;for(let k=0;k<N;k++)lo=Math.min(lo,H2[k]);
  const DIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],ST=[1,2,4,7];
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,h=H2[k]/2;let s=0;
      for(const [dx,dz] of DIR){const L=dx&&dz?1.414:1;let t=0;for(const n of ST){const a=i+dx*n,b=j+dz*n;if(a<0||b<0||a>=NX||b>=NZ)break;const q=(H2[b*NX+a]/2-h)/(n*L);if(q>t)t=q;}s+=t/Math.sqrt(1+t*t);}
      d[k*4]=Math.max(0,Math.min(255,255*(1-s/8*1.25)));d[k*4+3]=Math.min(255,H2[k]-lo);}
  // soft contact shade round houses, stalls, barrels and everything else you can bump into
  const shade=(x,z,r,v)=>{for(let j=Math.floor(z-r-GZ0);j<=z+r-GZ0;j++)for(let i=Math.floor(x-r-GX0);i<=x+r-GX0;i++){if(i<0||j<0||i>=NX||j>=NZ)continue;const q=Math.hypot(i+0.5+GX0-x,j+0.5+GZ0-z)/r;if(q<1)d[(j*NX+i)*4]*=1-v*(1-q*q);}};
  for(const c of colliders){const w=c.x1-c.x0,h=c.z1-c.z0;if(w>12||h>12||w<0.5)continue;shade((c.x0+c.x1)/2,(c.z0+c.z1)/2,Math.max(w,h)*0.5+1.2,0.34);}
  for(const R of ROOMS)if(R.kind!=='cave')shade(R.x,R.z,R.bound?Math.min(R.bound+1.2,11):5.5,0.38);
  // warm pools of light under the lantern posts and in front of lit windows
  const glow=(x,z,r,v)=>{for(let j=Math.floor(z-r-GZ0);j<=z+r-GZ0;j++)for(let i=Math.floor(x-r-GX0);i<=x+r-GX0;i++){if(i<0||j<0||i>=NX||j>=NZ)continue;const q=Math.hypot(i+0.5+GX0-x,j+0.5+GZ0-z)/r;if(q<1)lamp[j*NX+i]+=v*(1-q)*(1-q)*(1+0.8*q);}};
  for(const [x,,z] of LAMPS)glow(x,z,8.5,1);for(const g of GLOWB)if(g[3]!==0xbfe8ff&&g[3]!==0xcfeeff)glow(g[4],g[6],6.5,0.62);
  for(let k=0;k<N;k++)d[k*4+1]=Math.min(255,lamp[k]*255);
  // distance from the shore, spread outwards from the land
  const D=new Float32Array(N),wet=k=>H2[k]<=-62||(H2[k]<-1&&(k%NX)+GX0>60);for(let k=0;k<N;k++)D[k]=wet(k)?99:0;
  for(let p=0;p<2;p++)for(let q=0;q<N;q++){const k=p?N-1-q:q,i=k%NX,s=p?1:-1;if(!D[k])continue;let m=D[k];if(i+s>=0&&i+s<NX)m=Math.min(m,D[k+s]+1);const a=k+s*NX;if(a>=0&&a<N){m=Math.min(m,D[a]+1);if(i>0)m=Math.min(m,D[a-1]+1.4);if(i<NX-1)m=Math.min(m,D[a+1]+1.4);}D[k]=m;}
  for(let k=0;k<N;k++)d[k*4+2]=Math.min(255,D[k]*25.5);
  const t=new THREE.DataTexture(d,NX,NZ,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
  EVU.evBake.value=t;EVU.evB.value.set(GX0,GZ0,1/NX,1/NZ);EVU.evHt.value.set(lo/2,0.5);EVU.evGr.value.w=1;})();

// ---------- the weather ----------
const WXDEF={ // cloud cover · falling snow · rain · wind · how thick the air is · low mist · how dark
  clear:{cloud:.26,snow:.05,rain:0,wind:.12,fog:0,mist:.10,dark:0},cloudy:{cloud:.70,snow:.10,rain:0,wind:.25,fog:.10,mist:.18,dark:.20},
  snow:{cloud:.96,snow:.62,rain:0,wind:.32,fog:.42,mist:.2,dark:.26},storm:{cloud:1.15,snow:1,rain:0,wind:1,fog:.90,mist:0,dark:.30},
  rain:{cloud:1.06,snow:0,rain:.9,wind:.4,fog:.38,mist:.5,dark:.46},mist:{cloud:.5,snow:.02,rain:0,wind:.05,fog:.34,mist:1,dark:.06}};
const WEA={k:'clear',t:95,force:null,cur:{...WXDEF.clear},last:'',flash:0,boltT:0,nextBolt:9,aur:0,aurS:.7,said:{},wdir:new THREE.Vector2(.8,.6),windT:0,allowed:false};
const WXNAME={clear:'Clear',cloudy:'Cloudy',snow:'Snow',storm:'Blizzard',rain:'Rain',mist:'Mist'};
// the weather only changes while you are free to roam; the story scenes keep their own sky
function wxFree(){return stage==='play'&&chapter==='free'&&!cut&&!ownP&&!CL.on&&(EPI.k===0||EPI.k===2||EPI.k===3||EPI.k===5);}
function wxNext(){const r=rnd();if(WEA.k==='clear'||WEA.k==='mist')return ['cloudy',35+rnd()*30];
  if(WEA.k==='storm'||WEA.k==='rain')return rnd()<.6?['cloudy',25+rnd()*20]:['mist',50+rnd()*40];
  if(WEA.k==='snow')return r<.42?['storm',65+rnd()*40]:['clear',130+rnd()*110];
  // from cloudy: anything can happen, but never the same thing twice in a row
  const op=[['snow',75+rnd()*50,.44],['rain',70+rnd()*50,.26],['clear',120+rnd()*90,.16],['mist',60+rnd()*40,.14]].filter(o=>o[0]!==WEA.last);let s=0;for(const o of op)s+=o[2];let q=rnd()*s;for(const o of op){q-=o[2];if(q<=0)return o;}return op[0];}
function setWeather(k,t){if(k==='snow'||k==='rain'||k==='storm'||k==='mist')WEA.last=k;WEA.k=k;WEA.t=t;WEA.nextBolt=7+rnd()*8;if(!wxFree()||curRoom)return;
  const once=(id,f)=>{if(!WEA.said[id]){WEA.said[id]=1;f();}};
  if(k==='snow')actionbar('It is starting to snow');
  else if(k==='storm'){actionbar('A blizzard is blowing in!');once('storm',()=>{youSay('wx_storm');toast('Blizzard!','The penguins huddle together and take turns on the cold outside, just like real emperors.','flake');});}
  else if(k==='rain'){actionbar('It is raining');once('rain',()=>{youSay('wx_rain');toast('Rain in Antarctica','It rains here more often as the planet warms. A chick\u2019s fluffy down isn\u2019t waterproof yet, so getting soaked is dangerous.','drop');});}
  else if(k==='mist')actionbar('Mist settles over the valley');}
{const mk=f=>{const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');f((c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a,b,w,h);});return cv.toDataURL();};
  ICONS.flake=mk(r=>{r('#cfeaff',7,1,2,14);r('#cfeaff',1,7,14,2);for(let i=0;i<5;i++){r('#8fc9f2',3+i,3+i);r('#8fc9f2',12-i,3+i);r('#8fc9f2',3+i,12-i);r('#8fc9f2',12-i,12-i);}r('#ffffff',7,7,2,2);});
  ICONS.drop=mk(r=>{r('#3a86ff',7,2,2,2);r('#3a86ff',6,4,4,2);r('#3a86ff',5,6,6,3);r('#3a86ff',4,9,8,4);r('#3a86ff',5,13,6,1);r('#9fd3ff',6,8,1,4);});
  ICONS.aurora=mk(r=>{r('#0b1430',0,0,16,16);for(let i=0;i<14;i++){const y=5+Math.round(Math.sin(i*.7)*2);r('#8a4fd0',1+i,y-3,1,3);r('#38e08a',1+i,y,1,4);r('#b6ffd4',1+i,y+3,1,1);}r('#ffffff',3,2);r('#ffffff',12,1);});}
Object.assign(SAYS,{wx_storm:["Whoa, a blizzard! I'd better find shelter.",'surprised'],wx_rain:["Rain? In Antarctica? It should be snowing!",'surprised'],wx_aurora:["The southern lights! They're dancing over the bay.",'happy']});

// ---------- sounds made from scratch: wind, rain and thunder ----------
const AMB={on:false};
function ambOn(){if(AMB.on||!ac)return;try{const len=3,b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;p=p*.97+w*.03;d[i]=w*.5+p*4;}
    const src=()=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.start(0,Math.random()*len);return s;},fl=(t,f,q)=>{const x=ac.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;return x;},gn=()=>{const g=ac.createGain();g.gain.value=0;return g;};
    AMB.wf=fl('bandpass',320,.7);AMB.wg=gn();src().connect(AMB.wf).connect(AMB.wg).connect(acOut());
    AMB.hf=fl('bandpass',760,7);AMB.hg=gn();src().connect(AMB.hf).connect(AMB.hg).connect(acOut());   // the howl
    AMB.rf=fl('highpass',1900,.4);AMB.rg=gn();src().connect(AMB.rf).connect(AMB.rg).connect(acOut());AMB.buf=b;AMB.on=true;}catch(e){}}
function ambTick(){if(!ac)return;if(!AMB.on){if(stage==='play'&&(WEA.cur.wind>.2||WEA.cur.rain>.05))ambOn();return;}const t=ac.currentTime,play=stage==='play'?1:0,ind=curRoom?.28:1,c=WEA.cur,gust=.7+.3*Math.sin(time*.7)+.25*Math.sin(time*1.9+1);
  AMB.wg.gain.setTargetAtTime(Math.max(0,c.wind-.04)*.15*gust*ind*play,t,.4);AMB.wf.frequency.setTargetAtTime(230+c.wind*330*gust,t,.4);AMB.hg.gain.setTargetAtTime(Math.max(0,c.wind-.5)*.11*gust*ind*play,t,.5);AMB.hf.frequency.setTargetAtTime(520+320*gust,t,.6);
  AMB.rg.gain.setTargetAtTime(c.rain*.085*(curRoom?.45:1)*play,t,.4);AMB.rf.frequency.setTargetAtTime(curRoom?500:1900,t,.3);}
function thunder(dist){if(!ac||!AMB.on)return;try{const t=ac.currentTime+dist/340,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),v=Math.min(.5,34/dist);s.buffer=AMB.buf;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(70,t+2.6);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.05);g.gain.exponentialRampToValueAtTime(v*.35,t+.5);g.gain.exponentialRampToValueAtTime(v*.6,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+3.4);s.connect(f).connect(g).connect(acOut());s.start(t);s.stop(t+3.6);}catch(e){}}

// ---------- lightning: one jagged, blocky bolt that is used again and again ----------
// (a single soft flash, never flickering, at least 6 seconds apart, and none at all if the device asks for less motion)
const BOLT=(()=>{const im=new THREE.InstancedMesh(BOX,new THREE.MeshBasicMaterial({color:0xeef3ff,fog:false,transparent:true}),30);im.frustumCulled=false;im.visible=false;scene.add(im);return im;})();
function strike(){const a=rnd()*Math.PI*2,D=130+rnd()*110,x0=player.position.x+Math.cos(a)*D,z0=player.position.z+Math.sin(a)*D,g=Math.max(gH(x0,z0),-30),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(x0+(rnd()-.5)*20,g+85,z0+(rnd()-.5)*20),n=30;
  for(let i=0;i<n;i++){const k=(i+1)/n,to=new THREE.Vector3(x0+(rnd()-.5)*13*(1-k),g+85*(1-k),z0+(rnd()-.5)*13*(1-k)),mid=p.clone().add(to).multiplyScalar(.5),d=to.clone().sub(p),L=d.length();q.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.compose(mid,q,new THREE.Vector3(.95-.45*k,L*1.05,.95-.45*k));BOLT.setMatrixAt(i,m);p.copy(to);}
  BOLT.instanceMatrix.needsUpdate=true;WEA.boltT=.34;WEA.flash=1;thunder(D);}

// materials with a built-in glow (snow walls, ice, glacier): they dim with the daylight now, instead of shining at night
const GLOWM=[...Object.values(TMAT),BK.ice.mat,BK.iceD.mat].filter(m=>m.emissive&&m.emissive.getHex()).map(m=>[m,m.emissiveIntensity]);

// ---------- every frame ----------
const SUNDIR=new THREE.Vector3(-6,16,9).normalize(),SUNT=new THREE.Vector3(),SUN0=SUNDIR.clone(),SUNL=new THREE.Vector3(-9,8.6,8).normalize(),SUNCOL=sun.color.clone(),SUNLOW=new THREE.Color(0xffa566),HEMIC=HEMI?HEMI.color.clone():null,AURC=new THREE.Color(0x63e6a0),GREY=new THREE.Color(),LIT=new THREE.Color(),TMPC=new THREE.Color();
function weatherTick(dt){const c=WEA.cur,free=wxFree(),k=NIGHT.k,nk=sstep(.42,.9,k);
  // choose the weather
  if(WEA.force){WEA.k=WEA.force;}else if(!free){if(!(stage==='play'&&chapter==='free'&&!cut)&&WEA.k!=='clear'){WEA.k='clear';WEA.t=60;}}else{WEA.t-=dt;if(WEA.t<=0){const [n,t]=wxNext();setWeather(n,t);}}
  const T=WXDEF[WEA.k],sp=Math.min(1,dt/(free||WEA.force?6.5:2));for(const q in c)c[q]+=(T[q]-c[q])*sp;
  const show=stage==='play'&&!pauseSky(),dark=c.dark;
  // where the sun is: it rises over the sea, crosses the valley and sets behind the western hills
  const t=((DAY.t%DAY.len)+DAY.len)%DAY.len,u=t>1140?(t-1170)/600:(t+30)/600,cyc=cycleOn()&&NIGHT.force==null;let sunUp=0;
  if(cyc&&u>-.05&&u<1.05){const a=Math.PI*clamp(u,0,1),el=Math.sin(a);SUNT.set(Math.cos(a)*.95,0,Math.sin(a)*.62+.28).normalize();const lo=SET.film?.36+.30*el:Math.max(.42,.42+.56*el);SUNT.multiplyScalar(Math.cos(lo)).setY(Math.sin(lo));
    const vis=(u<0||u>1)?-.06:el*.95-.02;SKYU.sunD.value.set(SUNT.x,0,SUNT.z).normalize().multiplyScalar(Math.cos(vis)).setY(Math.sin(vis));sunUp=sstep(-.05,.06,vis);}
  else if(cyc){SUNT.copy(MOON.position).normalize();SKYU.sunD.value.y=-.3;}else{SUNT.copy(SET.film?SUNL:SUN0);SKYU.sunD.value.set(-6,SET.film?5.5:9,9).normalize();sunUp=1-k;}
  SUNDIR.lerp(SUNT,Math.min(1,dt*.8)).normalize();
  const glow=cyc?sunsetGlow():0,clr=clamp(1-(c.cloud-.3)*1.35,0,1);
  sun.color.copy(SUNCOL).lerp(SUNLOW,glow*.8);sun.intensity*=(1-.62*dark)*(1-.35*clamp(c.cloud-.4,0,1));if(HEMI){HEMI.intensity=HEMI.intensity*(1+.16*clamp(c.cloud-.4,0,1))+.13*nk;HEMI.color.copy(HEMIC);}
  // the southern lights: best on clear nights, waxing and waning slowly
  WEA.aurS=.62+.38*Math.sin(time*.021+1.3)*Math.sin(time*.0127);const aT=cyc?nk*clr*WEA.aurS:0;WEA.aur+=(aT-WEA.aur)*Math.min(1,dt*.5);
  if(WEA.aur>.35&&free&&!curRoom&&!WEA.said.aurora&&t>640&&t<1080){WEA.said.aurora=1;setTimeout(()=>{if(wxFree()&&!curRoom){youSay('wx_aurora');toast('The southern lights','Tiny particles from the Sun hit oxygen high in the sky and make it glow green. Here in the south it is called the aurora australis.','aurora');}},2500);}
  if(HEMI&&WEA.aur>.01){HEMI.color.lerp(AURC,.5*WEA.aur);HEMI.intensity*=1+.35*WEA.aur*(.85+.15*Math.sin(time*.9));}
  // lightning, only in the rain
  WEA.flash=Math.max(0,WEA.flash-dt*2.6);WEA.boltT-=dt;BOLT.visible=WEA.boltT>0;if(BOLT.visible)BOLT.material.opacity=Math.min(1,WEA.boltT/.2);
  if(c.rain>.55&&show&&!reduce){WEA.nextBolt-=dt;if(WEA.nextBolt<0){WEA.nextBolt=9+rnd()*13;strike();}}
  if(WEA.flash>0)sun.intensity+=WEA.flash*.5;
  // sky, fog and mist follow the light
  const day=clamp((sun.intensity*.75+(HEMI?HEMI.intensity:.47)*.9)/1.02,.05,1.25);GREY.setRGB(.70+.14*c.wind*c.snow,.755+.12*c.wind*c.snow,.82+.08*c.wind*c.snow).multiplyScalar(.16+.84*Math.min(1,day*1.05));if(nk>0)GREY.lerp(TMPC.setRGB(.05,.075,.15),nk*.75);
  const g=clamp(c.fog*1.05+Math.max(0,c.cloud-.5)*.55,0,1);scene.fog.color.lerp(GREY,g*.9);scene.background.copy(scene.fog.color);SKYU.bot.value.lerp(GREY,g*.92);SKYU.top.value.lerp(GREY,Math.max(g*.72,c.fog));
  if(c.fog>.005&&chapter!=='dock'){scene.fog.near=scene.fog.near*Math.pow(2/70,c.fog);scene.fog.far=scene.fog.far*Math.pow(38/520,c.fog);}
  if(curRoom&&stage==='play'){scene.fog.near=26;scene.fog.far=62;}
  if(WEA.flash>0){TMPC.setRGB(.62,.68,.85);scene.fog.color.lerp(TMPC,WEA.flash*.3);}
  SKYU.cover.value=c.cloud;SKYU.wind.value+=dt*(.35+c.wind*2.2);SKYU.sunK.value=sunUp*clr*.9;SKYU.moonK.value=nk*clr;SKYU.glowK.value=glow*(.35+.65*clr);SKYU.aur.value=WEA.aur;SKYU.flash.value=WEA.flash;
  SKYU.cloudL.value.setRGB(1,1,1).multiplyScalar(.10+.92*Math.min(1,day*1.04)).lerp(TMPC.setRGB(.10,.13,.24),nk*.8);SKYU.cloudD.value.setRGB(.60,.68,.78).multiplyScalar((.10+.9*Math.min(1,day))*(1-.35*dark)).lerp(TMPC.setRGB(.035,.05,.11),nk*.85);
  Q2STARS.material.opacity*=clr;if(clr<.02)Q2STARS.visible=false;
  EVU.evT.value=time;EVU.evSunD.value.copy(nk>.5?SKYU.moonD.value:SUNDIR);EVU.evFogS.value.copy(nk>.5?TMPC.setRGB(.42,.52,.78):TMPC.copy(SUNCOL).lerp(SUNLOW,.35+.65*glow));EVU.evFogK.value=(.18+.6*glow)*clr*(1-nk*.75);
  EVU.evMist.value.set((.002+.075*c.mist*c.mist+.012*glow*clr)*(c.wind>.6?.2:1)*(curRoom?0:1),GY+.6,3.4,curRoom?0:sstep(.45,1,c.wind));
  EVU.evGr.value.set(.30*(1-nk)*clamp(1.25-Math.abs(c.cloud-.55)*2,0,1)*(1-dark),(.55*(1-nk)*sunUp+.22*nk)*clr,sstep(.15,.7,c.rain),.85);
  EVU.evIce.value.setRGB(.20,.52,.82).multiplyScalar(.10+.62*Math.min(1,day));if(WEA.aur>.01)EVU.evIce.value.lerp(TMPC.setRGB(.14,.62,.40),.5*WEA.aur);
  for(const [m,e] of GLOWM)m.emissiveIntensity=e*(.10+.90*Math.min(1,day));
  EVU.evAmb.value.setRGB(.34,.46,.66).multiplyScalar(nk);if(WEA.aur>.01)EVU.evAmb.value.lerp(TMPC.setRGB(.24,.66,.46),.45*WEA.aur);
  const lg=sstep(.42,.8,k)*(LAMPGLOW?1:0)*(1-DISCO.k);EVU.evLamp.value.setRGB(1,.60,.24).multiplyScalar(lg*.92);
  if(LAMPGLOW){const air=clamp(c.mist*c.mist*1.1+c.snow*.45+c.rain*.35+c.fog*.4,0,1.2);LAMPGLOW.pm.size=3.4+4.6*air;LAMPGLOW.pm.opacity*=1-.25*air;}   // lamplight scatters in mist and snow
  LIT.setRGB(1,1,1).multiplyScalar(.10+.9*Math.min(1,day*1.02));LIT.r*=1-.28*nk;LIT.g*=1-.14*nk;EVU.evDay.value.copy(LIT);WATU.deep.value.setRGB(.06,.36,.66).lerp(TMPC.setRGB(.15,.27,.36),dark);WATU.rain.value=c.rain;WATU.choppy.value=.8+c.wind*1.5;
  PIMP.lit.value.setRGB(1,1,1).multiplyScalar(.16+.86*Math.min(1,day)+.22*nk);if(nk>0){PIMP.lit.value.r*=1-.35*nk;PIMP.lit.value.g*=1-.2*nk;}
  // what falls from the sky
  const hide=!show||!!curRoom||(stage==='intro'&&INT.ph==='in'),A=chapter==='dock'?atm:Math.max(atm*.7,0),sn=reduce?Math.min(c.snow,.3):c.snow,amt=clamp(Math.max(sn,.05)+A*1.1,0,1);WEA.windT+=dt;
  snow.visible=!hide&&amt>.02;snow.geometry.setDrawRange(0,Math.floor(FALLN*Math.pow(amt,1.35)));FALLU.size.value=.24+A*.3+.12*sstep(.4,1,c.wind);FALLU.lit.value.copy(LIT);FALLU.scale.value=renderer.domElement.height*.5;
  const wv=(c.wind*c.wind)*17*(1+.35*Math.sin(time*.9))+.3,wx=chapter==='dock'?0:WEA.wdir.x*wv,wz=chapter==='dock'?A*22:WEA.wdir.y*wv+A*6;
  const F=FALLU.off.value;F.x+=wx*dt;F.z+=wz*dt;F.y-=(1.25+A*3+c.wind*2.2)*dt;
  RAIN.visible=SPLASH.visible=!hide&&c.rain>.03;if(RAIN.visible){RAIN.geometry.setDrawRange(0,2*Math.floor(RAINN*c.rain));FALLU.ra.value=.95*Math.min(1,c.rain*1.4);const R=FALLU.roff.value;R.x+=wx*.8*dt;R.z+=wz*.8*dt;R.y-=17*dt;FALLU.streak.value.set(wx*.8*.06,-17*.06,wz*.8*.06);}
  ambTick();}
function pauseSky(){return stage==='menu';}
// just before the picture is drawn: the camera is in place, so the shared values and the sky can be brought up to date
function lightTick(){camera.updateMatrixWorld();EVU.evCam.value=camera.matrixWorld;const jump=Math.abs(SKYU.cover.value-PANO.last)>.2;if(jump)PANO.last=SKYU.cover.value;if(!curRoom||PANO.n<3)paintSky(jump||WEA.flash>.05||PANO.n<3);else PANO.n++;}

// ---------- the colony takes shelter in bad weather (see p74_life for how they settle down) ----------
function shelterMode(){if(!wxFree()&&!(stage==='play'&&chapter==='free'))return null;return WEA.k==='storm'&&WEA.cur.wind>.45?'storm':WEA.k==='rain'&&WEA.cur.rain>.3?'rain':null;}
// ======================================================================
// THE CAMERA KIT: the moves a film camera makes, used by the story scenes.
//   tension: push in, dolly zoom, dutch angle, handheld      reveal: pull out, crane up, bird's eye, rack focus
//   hero:    orbit, arc, worm's eye, bullet time             energy: whip pan, crash zoom, barrel roll, FPV dive
//   inside:  truck, tracking, POV, over the shoulder
// camCut.roll tilts the horizon, camCut.hand is how much the hand holding the camera shakes. Both go back to zero at every cut.
// With "reduce motion" switched on in the device's settings the camera never tilts, spins, shakes or blurs.
// ======================================================================
const SHOT={ts:1,blur:0,focus:null,fr:0.2,fx:0.5,fy:0.5,fk:0,el:null};
camCut.roll=0;camCut.hand=0;
function shotReset(){camCut.roll=0;camCut.hand=0;SHOT.ts=1;SHOT.blur=0;SHOT.focus=null;}   // called whenever a scene moves to its next step (p6_story)
const outExpo=k=>k>=1?1:1-Math.pow(2,-10*k),mixN=(a,b,k)=>a+(b-a)*k,k01=(t,d)=>Math.max(0,Math.min(1,t/d));
// put the camera on a circle round a point: angle a, distance d, height h
function orbitAt(c,a,d,h,lookUp){camCut.pos.set(c.x+Math.sin(a)*d,c.y+h,c.z+Math.cos(a)*d);camCut.look.set(c.x,c.y+(lookUp||0),c.z);}
// dolly zoom: the camera moves in while the lens opens up (or the other way round), so the subject keeps its size and the world behind it stretches
const _dz=new THREE.Vector3();
function dollyZoom(look,from,d0,d1,f0,k){_dz.copy(from).sub(look).normalize();const d=reduce?d0:mixN(d0,d1,k);camCut.look.copy(look);camCut.pos.copy(look).addScaledVector(_dz,d);camCut.fov=Math.min(110,2*Math.atan(Math.tan(f0*Math.PI/360)*d0/d)*180/Math.PI);}
// crash zoom: slams in on the subject, overshoots a touch and settles
function crashZoom(f0,f1,t,at){const k=k01(t-(at||0),0.26);camCut.fov=reduce?f1:t<(at||0)?f0:mixN(f0,f1,outExpo(k))-Math.sin(k*Math.PI)*(f0-f1)*0.06;return k;}
// whip pan: an extra step that snaps the view from one place to the next in a blur. a() and b() give {pos, look, fov}
function whipPan(a,b,snd){return {dur:reduce?0.05:0.3,start(){this.a=a();this.b=b();if(snd!==false)whooshSnd();},update(t){const k=ease(k01(t,0.28)),A=this.a,B=this.b,la=A.look.clone().sub(A.pos),lb=B.look.clone().sub(B.pos),ya=Math.atan2(la.x,la.z),yb=Math.atan2(lb.x,lb.z);
    camCut.pos.lerpVectors(A.pos,B.pos,k);const y=lerpA(ya,yb,k),h=mixN(Math.hypot(la.x,la.z),Math.hypot(lb.x,lb.z),k);camCut.look.set(camCut.pos.x+Math.sin(y)*h,camCut.pos.y+mixN(la.y,lb.y,k),camCut.pos.z+Math.cos(y)*h);camCut.fov=mixN(A.fov,B.fov,k);SHOT.blur=Math.sin(Math.min(1,k)*Math.PI);}};}
const camNow=()=>({pos:camCut.pos.clone(),look:camCut.look.clone(),fov:camCut.fov});
const camSet=(p,l,f)=>()=>({pos:p.clone(),look:l.clone(),fov:f});
function whooshSnd(){if(!ac)return;try{const t=ac.currentTime,b=AMB.buf||(AMB.buf=(()=>{const q=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=q.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return q;})()),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(2400,t+0.14);f.frequency.exponentialRampToValueAtTime(400,t+0.34);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.12,t+0.12);g.gain.exponentialRampToValueAtTime(0.0001,t+0.36);s.connect(f).connect(g).connect(acOut());s.start(t);s.stop(t+0.4);}catch(e){}}
// rack focus: everything goes soft except a circle round the thing you should look at; moving the focus moves the eye
function focusOn(v,r){SHOT.focus=v;SHOT.fr=r||0.2;}
{const d=document.createElement('div');d.id='rack';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;display:none;opacity:0;-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)';document.body.appendChild(d);SHOT.el=d;
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.style.position='absolute';s.innerHTML='<filter id="whipB" x="-5%" width="110%" y="0" height="100%"><feGaussianBlur stdDeviation="22 0"/></filter>';document.body.appendChild(s);}
let blurOn=false;const _fp=new THREE.Vector3();
// after the scene has placed the camera: tilt, hand shake, blur and focus
function shotTick(dt){const on=(camMode==='cut'&&!!cut)||(stage==='intro'&&INT.ph==='ext');if(!on&&SHOT.ts!==1)SHOT.ts=1;
  if(on&&!reduce){const h=camCut.hand;if(h>0){const t=time;camera.rotateY((Math.sin(t*1.7)+Math.sin(t*3.1+1.3)*0.55+Math.sin(t*7.3)*0.16)*0.011*h);camera.rotateX((Math.sin(t*2.1+0.7)+Math.sin(t*3.9)*0.5+Math.sin(t*8.1+2)*0.16)*0.009*h);camera.rotateZ(Math.sin(t*1.3+2.2)*0.010*h);}
    if(camCut.roll)camera.rotateZ(camCut.roll);}
  const bl=on&&!reduce&&SHOT.blur>0.08;if(bl!==blurOn){blurOn=bl;$('c').style.filter=bl?'url(#whipB)':'';}
  const E=SHOT.el,want=on&&SHOT.focus&&!reduce?1:0;SHOT.fk+=(want-SHOT.fk)*Math.min(1,dt*9);
  if(want||SHOT.fk>0.02){if(SHOT.focus){camera.updateMatrixWorld();_fp.copy(SHOT.focus).project(camera);const x=_fp.x*0.5+0.5,y=0.5-_fp.y*0.5,k=SHOT.fk<0.15?1:Math.min(1,dt*6);SHOT.fx+=(x-SHOT.fx)*k;SHOT.fy+=(y-SHOT.fy)*k;}
    const m=`radial-gradient(circle ${(SHOT.fr*2.1*100).toFixed(0)}vmin at ${(SHOT.fx*100).toFixed(1)}% ${(SHOT.fy*100).toFixed(1)}%,transparent 42%,#000 100%)`;E.style.display='block';E.style.opacity=SHOT.fk.toFixed(2);E.style.webkitMaskImage=m;E.style.maskImage=m;}
  else if(E.style.display!=='none'){E.style.display='none';E.style.opacity=0;}}
// ======================================================================
// QUEST SCENES: every quest is told with the camera now.
//   taking a quest or a new step   pull out, whip pan to the place, push in or pan across it, whip pan back (lookShot)
//   finding something              the camera swings round to your face while you hold it up (foundShot)
//   working on something           from the side, closer and closer as the ring fills (workTick)
//   finishing                      its own scene for each quest: the slide, the igloo, the fishers, the feast, the radio
// All of them can be skipped. They wait in a line (QS.q) until you are free, so two never start at once.
// ======================================================================
const QS={q:[],calm:0,score:null};   // score: the tune of the scene that starts next (SCORE, p80_music)
function qQueue(fn){QS.q.push(fn);}
const qFree=()=>stage==='play'&&!cut&&!dOpen&&!FISH.o&&!CL.on&&!inputLock&&!ownP&&!HLD.cur&&!TUNE.on&&!anyPanel()&&camMode==='chase'&&!swimming;
function qPlay(steps,done,score){toggleInv(false);toggleTasks(false);bars(true);camMode='cut';inputLock=true;$('tip').classList.remove('on');const cy=camYaw,p0=player.position.clone(),mk=Object.values(NPC).map(o=>o.mark).filter(m=>m&&m.visible);mk.forEach(m=>m.visible=false);   // no quest marks in front of the lens
  runCut(steps,()=>{QS.lens=null;mk.forEach(m=>m.visible=true);bars(false);camMode='chase';inputLock=false;ownPose=null;face=null;cutRoom=null;roomSnap=true;itemCard(null);camYaw=player.position.distanceTo(p0)>0.5?player.rotation.y:cy;if(done)done();},null,score||QS.score);QS.score=null;}
// the camera where it is right now, as a start for a move
function camHere(){const d=new THREE.Vector3();camera.getWorldDirection(d);return {pos:camera.position.clone(),look:camera.position.clone().addScaledVector(d,8),fov:camera.fov};}
const camPut=c=>{camCut.pos.copy(c.pos);camCut.look.copy(c.look);camCut.fov=c.fov;};
// ---------- the card at the bottom: a name, and one line about it ----------
const ICARD=(()=>{const d=document.createElement('div');d.id='iCard';d.setAttribute('role','status');document.body.appendChild(d);return d;})();
function itemCard(title,text,img){if(!title){ICARD.classList.remove('on');return;}ICARD.innerHTML=(img?`<img src="${img}" alt="">`:'')+`<div><b>${esc(title)}</b>${text?`<span>${esc(text)}</span>`:''}</div>`;ICARD.classList.add('on');}
// ---------- "look over there": L = {c:[x,y,z], a:[from,to], d:[from,to], h:[from,to], f:fov, name, sub} ----------
function lookCam(L,k){const e=ease(Math.min(1,k)),c={x:L.c[0],y:L.c[1],z:L.c[2]};orbitAt(c,mixN(L.a[0],L.a[1],e),mixN(L.d[0],L.d[1],e),mixN(L.h[0],L.h[1],e),0.6);camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1.2);camCut.fov=L.f||46;}
// is the view from A to B open: no hill, house, wreck or stall in between?
function openView(A,B,skip){for(let k=0;k<=9;k++){const u=k/10,x=mixN(A.x,B.x,u),y=mixN(A.y,B.y,u),z=mixN(A.z,B.z,u);if(groundY(x,z)>y-0.3||inShell(x,z,y))return false;if(y<groundY(x,z)+4.5&&u<0.85)for(const c of colliders)if(x>c.x0-0.4&&x<c.x1+0.4&&z>c.z0-0.4&&z<c.z1+0.4)return false;}return true;}
// turn the shot round its subject until nothing is in the way (it keeps the planned side if that one is free)
function clearArc(L){if(L._ok)return L;const B=new THREE.Vector3(L.c[0],L.c[1]+0.6,L.c[2]),m=(L.a[0]+L.a[1])/2;let best=null,bs=-1;   // (a shorter arc when the free gap is a narrow one)
  for(const wk of[1,0.5]){const w=(L.a[1]-L.a[0])*wk;for(let i=0;i<24;i++){const a0=m-w/2+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/12;let s=0;for(let k=0;k<=4;k++){const u=k/4,a=a0+w*u,d=mixN(L.d[0],L.d[1],u),h=mixN(L.h[0],L.h[1],u),A=new THREE.Vector3(L.c[0]+Math.sin(a)*d,L.c[1]+h,L.c[2]+Math.cos(a)*d),P=A.clone();P.x+=Math.cos(a)*0.9;P.z-=Math.sin(a)*0.9;const Q=A.clone();Q.x-=Math.cos(a)*0.9;Q.z+=Math.sin(a)*0.9;
      if(openView(A,B)&&openView(P,B)&&openView(Q,B))s+=k===4?2:1;}
      if(s>bs){bs=s;best=[a0,a0+w];}if(s===6)break;}if(bs===6)break;}
  L.a=best;L._ok=1;return L;}
function lookShot(L,title){L=clearArc({...L,a:[...L.a]});const H=camHere(),B=()=>{const p=player.position,f=fwdOf(camYaw);return {pos:backCamPos(p,f,VIEW.pitch).clone(),look:backLook(p,f,VIEW.pitch).clone(),fov:54};},R=curRoom,T=()=>{const k=camNow();lookCam(L,0);const o=camNow();camPut(k);return o;};
  qPlay([{dur:0.5,start(){cutRoom=R;camPut(H);$('area').classList.toggle('q',!!title);if(title)areaTitle(title[0],title[1]);},update(t){const k=ease(t/0.5),d=H.look.clone().sub(H.pos).normalize();camCut.pos.copy(H.pos).addScaledVector(d,-1.1*k);camCut.pos.y+=R?0:0.7*k;camCut.look.copy(H.look);camCut.fov=H.fov+5*k;}},   // a small pull out first
    whipPan(camNow,T),
    {dur:L.t||2.7,start(){cutRoom=L.room||null;QS.lens={x:L.c[0],z:L.c[2]};if(L.name)itemCard(L.name,L.sub);if(L.on)L.on();},update(t){lookCam(L,t/((L.t||2.7)-0.15));if(L.tick)L.tick(t);}},
    whipPan(camNow,()=>{if(R)return H;return B();}),
    {dur:0.25,start(){cutRoom=R;QS.lens=null;itemCard(null);},update(){camPut(R?H:B());}}]);}
// ---------- you found something: hold it up high ----------
const HELD=(()=>{const g=new THREE.Group(),s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,fog:false})),r=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);for(let i=0;i<14;i++){x.rotate(Math.PI/7);const q=x.createLinearGradient(0,0,0,-62);q.addColorStop(0,'rgba(255,225,130,.75)');q.addColorStop(1,'rgba(255,225,130,0)');x.fillStyle=q;x.beginPath();x.moveTo(-3,0);x.lineTo(-9,-62);x.lineTo(9,-62);x.lineTo(3,0);x.fill();}
  r.material.map=new THREE.CanvasTexture(c);r.scale.set(3.4,3.4,1);s.scale.set(1.05,1.05,1);s.renderOrder=13;r.renderOrder=12;g.add(r,s);g.visible=false;g.userData.noDev=true;scene.add(g);return {g,s,r,t:{}};})();
function heldTex(id){if(HELD.t[id])return HELD.t[id];const t=new THREE.Texture();const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;};im.src=ICONS[id];t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return HELD.t[id]=t;}
const holdUp=()=>{P.armL.rotation.set(-2.95,0,0.22);P.armR.rotation.set(-2.95,0,-0.22);return null;};
function foundSnd(){if(!ac||mfx('found'))return;try{const t=ac.currentTime;[523,659,784,1047].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;const a=t+i*0.11;g.gain.setValueAtTime(0.0001,a);g.gain.linearRampToValueAtTime(0.12,a+0.02);g.gain.exponentialRampToValueAtTime(0.0005,a+(i===3?0.75:0.2));o.connect(g).connect(acOut());o.start(a);o.stop(a+0.8);});}catch(e){}}
function foundShot(id,text){const H=camHere(),R=curRoom,I=ITEMS[id];if(!I)return;HELD.s.material.map=heldTex(id);HELD.s.material.needsUpdate=true;
  qPlay([{dur:2.9,start(){cutRoom=R;camPut(H);ownPose=holdUp;pHappy=3.2;foundSnd();const d=camera.position.clone().sub(player.position),a0=Math.atan2(d.x,d.z);this.a=a0;if(!R){let b=0;const h=headPos();for(const q of[0,0.6,-0.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,3.14]){const D=clearDist(h,fwdOf(a0+q),5.6);if(D>b+0.3){b=D;this.a=a0+q;}if(b>=5.5)break;}}this.y=player.rotation.y;itemCard(I.name,text||I.tip,ICONS[id]);},
     update(t){const p=player.position,k=ease(k01(t,0.8)),h=headPos();player.rotation.y=lerpA(this.y,this.a,k);HELD.g.visible=true;HELD.g.position.set(p.x,h.y+1.72+0.08*Math.sin(t*5),p.z);HELD.s.scale.setScalar(1.05*Math.min(1,0.2+k*1.1+Math.sin(k*Math.PI)*0.3));HELD.r.material.rotation=t*0.8;HELD.r.material.opacity=k;
       const f=fwdOf(this.a),r=rightOf(this.a);if(!this.D)this.D=R?3.3:clearDist(h,f,5.6);const a=new THREE.Vector3(h.x,h.y+0.35,h.z).addScaledVector(f,this.D).addScaledVector(r,0.9-1.5*ease(t/2.9));a.y=Math.max(a.y-0.5,groundY(a.x,a.z)+1);camCut.pos.lerpVectors(H.pos,a,k);camCut.look.lerpVectors(H.look,new THREE.Vector3(h.x,h.y+(R?0.35:0.05),h.z),k);const f0=R?68:62,f1=R?62:54;if(k<1)camCut.fov=mixN(H.fov,f0,k);else crashZoom(f0,f1,t,0.95);}}],()=>{HELD.g.visible=false;player.rotation.y=camYaw;camPos.copy(camCut.pos);});}
// how far the camera can go in this direction before a wall or a hill is in the way
function clearDist(h,f,D){for(let d=1.2;d<=D+0.8;d+=0.4){const x=h.x+f.x*d,z=h.z+f.z*d;if(groundY(x,z)>h.y-0.2||inShell(x,z,h.y))return Math.max(1.8,d-1.2);}return D;}
// what the first of each catch or part tells you
const FOUND={silverfish:'The most common fish in the cold water near the coast, and an emperor’s favourite dinner.',squid:'Emperor penguins can dive deeper than 500 metres to catch one.',krill:'Tiny, but there are hundreds of trillions of them. Whales, seals and penguins all depend on krill.',antenna:'Part 1 of 3. A bit bent, but it still points at the sky.',battery:'Part 2 of 3. The cold has not hurt it.',wire:'Part 3 of 3. Now fit everything to the radio in the TEF Station.'};
// ---------- the hanging sign when a quest is finished ----------
const QBAN=(()=>{const d=document.createElement('div');d.id='qBan';d.setAttribute('role','status');document.body.appendChild(d);return d;})();
function questBanner(q,got){QBAN.innerHTML=`<div class="tBoard qb"><i class="chn l"></i><i class="chn r"></i><span>QUEST COMPLETE</span><b>${esc(q.title)}</b><div class="st" aria-hidden="true">${'<i>★</i>'.repeat(3)}</div><p>${got.map(([i,t])=>`<img src="${ICONS[i]}" alt="">${esc(t)}`).join(' ')}</p></div>`;QBAN.classList.add('on');chainSnd();setTimeout(thudSnd,reduce?0:380);setTimeout(()=>{if(!mfx("done"))foundSnd();},reduce?0:420);
  const B=QBAN.firstChild;uiAnim(B,[{transform:'translateY(-150%)',easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'translateY(5%)',offset:0.30,easing:'ease-out'},{transform:'translateY(-6%) rotate(1.8deg)',offset:0.44},{transform:'rotate(-1.4deg)',offset:0.62},{transform:'rotate(.7deg)',offset:0.8},{transform:'none'}],1300,'linear');
  clearTimeout(QBAN._t);QBAN._t=setTimeout(()=>{if(reduce)QBAN.classList.remove('on');else uiAnim(B,[{transform:'none'},{transform:'translateY(4%)',offset:0.3},{transform:'translateY(-160%)'}],480,'ease-in',()=>QBAN.classList.remove('on'));},4600);}
// ---------- working on something: the camera swings to your side and leans in as the ring fills ----------
const WORK={c:null,o:null,s:null,idle:0};
function workStart(o,s){Object.assign(WORK,{c:HLD.cur,o,s,idle:0,R:curRoom,H:camHere(),t:0});inputLock=true;camMode='cut';cutRoom=null;const g=o.g.position,p=player.position;const T=o.p.at?o.p.at():new THREE.Vector3(g.x,g.y+1.1,g.z);WORK.yaw=Math.atan2(T.x-p.x,T.z-p.z);WORK.T=T;WORK.A=null;WORK.cy=camYaw;o.g.visible=false;
  // the side with a free view
  {const m=new THREE.Vector3((p.x+T.x)/2,p.y+1.4,(p.z+T.z)/2),r=rightOf(WORK.yaw),f=fwdOf(WORK.yaw);WORK.m=m;WORK.sd=1;if(!WORK.R)for(const q of[1,-1]){const A=m.clone().addScaledVector(r,q*4.3).addScaledVector(f,-3.3);A.y+=1.0;if(openView(A,m)){WORK.sd=q;break;}}}
  ownPose=()=>{const k=HLD.cur?HLD.cur.p:0,on=HLD.cur&&(HLD.cur.down||HLD.cur.kdown),a=on?Math.sin(time*(s.pump?9:15)):0;
    if(s.cord){const y=WORK.yank||0;P.armR.rotation.set(-1.35+y*1.9,0,-0.1);P.armL.rotation.set(-1.0+y*0.3,0,0.35);pb.rotation.x=0.28-y*0.5;}else if(s.pump){P.armL.rotation.set(-0.9+a*0.55,0,0.3);P.armR.rotation.set(-0.9+a*0.55,0,-0.3);pb.rotation.x=0.18+a*0.1;}else{P.armL.rotation.set(-1.45+a*0.12,0,0.25);P.armR.rotation.set(-1.45-a*0.16,0,-0.25);}return null;};}
// the best corner of a room to watch from: it sees the desk, and your head is not in the way
function roomView(R,h,T){let best=null,bs=-1e9;const y=R.y+Math.min(R.ceil-0.45,3.4);for(let i=0;i<=12;i++)for(let j=0;j<=12;j++){const u=(i/6-1)*(R.hw-0.45),v=(j/6-1)*(R.hd-0.45);if(R.shape==='circle'&&Math.hypot(u/R.hw,v/R.hd)>0.85)continue;const [x,z]=toWorld(R,u,v),A=new THREE.Vector3(x,y,z),dT=A.distanceTo(T),dH=A.distanceTo(h);if(dH<2.1||dT<1.8)continue;
    const d=T.clone().sub(A).normalize(),w=h.clone().sub(A),t=w.dot(d),off=w.addScaledVector(d,-t).length();   // how far your head is from the line to the desk
    const s=Math.min(off,1.5)*2-Math.abs(dT-3.2)*0.5-(t>dT?0:0.3);if(s>bs){bs=s;best=A;}}
  return best||new THREE.Vector3(h.x,y,h.z);}
function workEnd(){if(!WORK.c)return;WORK.c=null;if(WORK.o)WORK.o.g.visible=true;inputLock=false;ownPose=null;if(!cut){camMode='chase';roomSnap=true;camYaw=WORK.cy;}}
function workTick(dt){if(!WORK.c)return;const c=HLD.cur;if(c!==WORK.c||stage!=='play'){workEnd();return;}
  // let go and do nothing for a while: you get your legs back
  WORK.idle=(c.down||c.kdown)?0:WORK.idle+dt;if(WORK.idle>2.6&&c.p<=0){if(WORK.s.prog)WORK.s.prog(WORK.o.p,WORK.o.i,0);c.cancel();workEnd();return;}
  WORK.t+=dt;const p=player.position,T=WORK.T,k=ease(k01(WORK.t,0.55)),z=c.p;player.rotation.y=lerpA(player.rotation.y,WORK.yaw,Math.min(1,dt*8));const f=fwdOf(WORK.yaw),r=rightOf(WORK.yaw),h=headPos(),z2=ease(z);let a,l;
  if(WORK.R){if(!WORK.A)WORK.A=roomView(WORK.R,h,T);a=WORK.A.clone().lerp(T,0.16*z2);l=new THREE.Vector3().copy(h).lerp(T,0.5+0.25*z2);}   // indoors: up under the ceiling, where both you and the desk are in view
  else{a=WORK.m.clone().addScaledVector(r,WORK.sd*(4.3-0.7*z2)).addScaledVector(f,WORK.s.cord?0.9:-3.3+0.9*z2);a.y=Math.max(WORK.m.y+1.1-0.7*z2,groundY(a.x,a.z)+0.9);l=WORK.m.clone().lerp(T,0.35*z2);l.y+=0.15;}
  camCut.pos.lerpVectors(WORK.H.pos,a,k);camCut.look.lerpVectors(WORK.H.look,l,k);camCut.fov=mixN(WORK.H.fov,WORK.R?56-12*z:54-11*z2,k);if(WORK.s.prog)WORK.s.prog(WORK.o.p,WORK.o.i,z);}
// ---------- quest 2a: the first slide onto the pumped-up buoy ----------
function buoyProg(k){BUOY.t.scale.set(1,1,0.35+0.65*k);BUOY.g.position.y=GY+0.15+0.15*k;BUOY.t.material.color.setHex(0x9aa3ad).lerp(new THREE.Color(0xe4572e),k);}
function buoyScene(next){QS.score='buoy';const T=CSL.top,B=CSL.bot,dx=B.x-T.x,dz=B.z-T.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,c=makeChick(T.x,T.z),yaw=Math.atan2(dx,dz),at=(k)=>{c.g.position.set(T.x+dx*k,CSL.trackY(T.x+dx*k,T.z+dz*k),T.z+dz*k);};at(0);c.g.rotation.y=yaw;c.temp=1;const E=new THREE.Vector3(BUOY.x,GY+0.62,BUOY.z),V=new THREE.Vector3();let S=null;
  qPlay([{dur:1.5,start(){chirp(6);},update(t){c.b.position.y=Math.abs(Math.sin(t*9))*0.25;c.l.rotation.z=-1.2-Math.sin(t*18)*0.8;c.r.rotation.z=1.2+Math.sin(t*18)*0.8;const g=c.g.position;camCut.pos.set(g.x+ux*3.4+uz*1.2,g.y+0.5,g.z+uz*3.4-ux*1.2);camCut.look.set(g.x,g.y+0.8,g.z);crashZoom(56,42,t,0.4);}},
    {dur:1.9,start(){whooshSnd();},update(t){const k=Math.min(1,t/1.8),q=k*k*0.75+k*0.25;at(q);c.b.position.y=0.15;c.b.rotation.x=1.35;c.l.rotation.z=-2.3;c.r.rotation.z=2.3;const g=c.g.position;camCut.pos.set(g.x-uz*4.6+ux*1.6,g.y+1.5,g.z+ux*4.6+uz*1.6);camCut.look.set(g.x+ux*0.8,g.y+0.4,g.z+uz*0.8);camCut.fov=54;camCut.hand=0.8;}},   // tracking beside it
    {dur:2.9,start(){S=c.g.position.clone();},update(rt){const H0=1.12,HD=reduce?0:0.9,t=rt<H0?rt:rt<H0+HD?H0:rt-HD,X=new THREE.Vector3(E.x+ux*3.4,GY,E.z+uz*3.4);SHOT.ts=HD&&rt>=H0&&rt<H0+HD?0.05:1;const k1=k01(t,0.5),k=k01(t-0.5,1.15);
        if(k1<1){V.lerpVectors(S,E,k1);V.y+=Math.sin(k1*Math.PI)*1.7;}else{if(!this.p){this.p=1;popSnd();dingSnd();puff(E.x,E.y,E.z,10,1.3);}V.lerpVectors(E,X,k);V.y=mixN(E.y,GY,k)+Math.sin(k*Math.PI)*3.9;}
        c.g.position.copy(V);c.b.position.y=0;c.b.rotation.x=k1<1?1.35*(1-k1):-k*Math.PI*2;c.l.rotation.z=-2.4;c.r.rotation.z=2.4;BUOY.t.scale.z=k1<1?1:1-0.6*Math.max(0,Math.sin(Math.min(1,k/0.3)*Math.PI));
        const a=0.55-1.0*ease(k01(rt,2.6));camCut.pos.set(E.x+Math.sin(yaw+a)*9.5,GY+4.1-1.2*Math.sin(k*Math.PI),E.z+Math.cos(yaw+a)*9.5);camCut.look.set(mixN(E.x,V.x,0.6),GY+1.0+(V.y-GY)*0.55,mixN(E.z,V.z,0.6));camCut.fov=46;}},   // over the buoy, with a breath of bullet time
    {dur:2.1,start(){BUOY.t.scale.z=1;heart(c.g.position,8);chirp(12);caption('Boing! The slide is open again.',2400);},update(t){c.b.rotation.x=0;c.b.position.y=Math.abs(Math.sin(t*10))*0.3;c.l.rotation.z=-1.4-Math.sin(t*20)*0.9;c.r.rotation.z=1.4+Math.sin(t*20)*0.9;const g=c.g.position,k=ease(t/2.1);if(((t*4)|0)!==this.n){this.n=(t*4)|0;heart(g,4);}camCut.pos.set(g.x+ux*(5+6*k),g.y+3.0+4.2*k,g.z+uz*(5+6*k));camCut.look.set(g.x-ux*2*k,g.y+0.9,g.z-uz*2*k);camCut.fov=48;}}   // pull out
  ],()=>{BUOY.t.scale.set(1,1,1);const g=c.g.position;g.set(E.x+ux*3.4,GY,E.z+uz*3.4);c.b.rotation.x=0;c.b.position.y=0;c.home=new THREE.Vector3(CRE.x,GY,CRE.z);c.going=true;STRAYS.push(c);next();});}
// ---------- quest 2b: warm igloos again ----------
function plugSet(i,k){const h=IGLOO_HOLES[i];if(!h.plug){h.plug=box(scene,1,1,0.6,0xdcecf8,h.hole.position.x,h.hole.position.y,h.hole.position.z,true);h.plug.rotation.y=h.hole.rotation.y;h.plug.userData.noDev=true;}const p=player.position,m=h.hole.position;h.plug.visible=k>0.02;const q=ease(Math.min(1,k*1.05)),hx=p.x+Math.sin(WORK.yaw||0)*0.9,hz=p.z+Math.cos(WORK.yaw||0)*0.9;h.plug.position.set(mixN(hx,m.x,q),mixN(p.y+1.2,m.y,q)+Math.sin(q*Math.PI)*0.35,mixN(hz,m.z,q));h.plug.scale.set(0.45+0.6*q,0.45+0.6*q,0.4+0.62*q);}
function iglooScene(next){const h=IGLOO_HOLES.map((q,i)=>i).sort((a,b)=>Math.hypot(IGLOO_HOLES[a].x-player.position.x,IGLOO_HOLES[a].z-player.position.z)-Math.hypot(IGLOO_HOLES[b].x-player.position.x,IGLOO_HOLES[b].z-player.position.z))[0],R=ROOMS.filter(r=>r.kind==='igloo').sort((a,b)=>Math.hypot(a.x-IGLOO_HOLES[h].x,a.z-IGLOO_HOLES[h].z)-Math.hypot(b.x-IGLOO_HOLES[h].x,b.z-IGLOO_HOLES[h].z))[0];
  const [dx,dz]=toWorld(R,0,1),out=new THREE.Vector3(dx-R.x,0,dz-R.z).normalize(),sd=new THREE.Vector3(out.z,0,-out.x),W=[],D=R.bound||6;for(let i=0;i<3;i++){const s=(i-1)*1.25,x=R.x+out.x*(D*0.72)+sd.x*s,z=R.z+out.z*(D*0.72)+sd.z*s;W.push(i===1?makeChick(x,z):blockPenguin(x,z,Math.atan2(out.x,out.z),0.95));W[i].g.rotation.y=Math.atan2(out.x,out.z);W[i].x0=x;W[i].z0=z;}
  qPlay([{dur:4.0,start(){chirp(9);caption('No more icy wind inside. The families are warm again!',3400);},update(t){const k=ease(t/4),c=new THREE.Vector3(R.x+out.x*D*0.72,GY+1.2,R.z+out.z*D*0.72);W.forEach((o,i)=>{const j=ease(k01(t-i*0.15,0.7));o.g.position.x=o.x0-out.x*2.6*(1-j);o.g.position.z=o.z0-out.z*2.6*(1-j);o.b.position.y=Math.abs(Math.sin(t*8+i))*0.18;const w=2.4+Math.sin(t*13+i)*0.4;if(o.flipR)o.flipR.rotation.z=w;else o.r.rotation.z=w;});if(((t*3)|0)!==this.n){this.n=(t*3)|0;heart(W[this.n%3].g.position,5);}
      camCut.pos.copy(c).addScaledVector(out,4.6+10*k).addScaledVector(sd,2.2-4*k);camCut.pos.y=c.y+0.4+5.2*k;camCut.look.copy(c);camCut.look.y+=0.6*k;camCut.fov=48;}}   // push out and up from their front door
  ],()=>{W.forEach(o=>scene.remove(o.g));next();});}
// ---------- quest 2c: dinner for the fishers ----------
function fishersScene(next){const F=FISHERS.ps,m=new THREE.Vector3((F[0].g.position.x+F[1].g.position.x)/2,GY+1.3,(F[0].g.position.z+F[1].g.position.z)/2),p=player.position,d=new THREE.Vector3(p.x-m.x,0,p.z-m.z).normalize(),a0=Math.atan2(d.x,d.z),fs=F.map(()=>{const g=grp(scene,0,-99,0);box(g,0.62,0.26,0.24,0xc9d6e3,0,0,0);box(g,0.16,0.34,0.08,0xaab8c6,-0.36,0,0);return g;});
  player.position.set(m.x+d.x*3.6,GY,m.z+d.z*3.6);player.rotation.y=a0+Math.PI;F.forEach(o=>o.g.rotation.y=Math.atan2(p.x-o.g.position.x,p.z-o.g.position.z));
  qPlay([{dur:3.8,start(){popSnd();},update(t){F.forEach((o,i)=>{const s=0.35+i*0.55,k=k01(t-s,0.75),g=fs[i],q=o.g.position;if(k>0&&k<1){g.position.set(mixN(p.x,q.x,k),mixN(p.y+1.6,q.y+1.7,k)+Math.sin(k*Math.PI)*2.4,mixN(p.z,q.z,k));g.rotation.z=t*11;}else g.position.y=-99;if(k>=1&&!o._ate){o._ate=1;heart(q,9);chirp(7+i*3);popSnd();}o.b.position.y=k>=1?Math.abs(Math.sin(t*9+i))*0.25:0;const w=k>=1?1.8+Math.sin(t*16)*0.7:0.15;o.flipL.rotation.z=-w;o.flipR.rotation.z=w;});
      const e=ease(t/3.8),q=new THREE.Vector3(mixN(m.x,p.x,0.25),m.y,mixN(m.z,p.z,0.25));orbitAt(q,a0+2.05-0.6*e,9.2-2.0*e,2.3-0.7*e,0.3);camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1.2);camCut.fov=48;}}],()=>{F.forEach(o=>{o._ate=0;o.b.position.y=0;o.flipL.rotation.z=-0.15;o.flipR.rotation.z=0.15;});fs.forEach(g=>scene.remove(g));next();});}
// ---------- quest 2d: all the chicks are home ----------
function herdScene(next){const C=new THREE.Vector3(CRE.x,GY+0.9,CRE.z);qPlay([{dur:5.2,start(){chirp(14);caption('All five are home. The crèche is full again!',3800);},update(t){const k=ease(t/5.2);STRAYS.forEach((c,i)=>{c.b.position.y=Math.abs(Math.sin(t*9+i))*0.3;});if(((t*4)|0)!==this.n){this.n=(t*4)|0;const c=STRAYS[this.n%Math.max(1,STRAYS.length)];if(c)heart(c.g.position,5);}orbitAt(C,-0.6+2.2*k,5.5+9*k*k,1.0+5.6*k*k,0.2);camCut.fov=50;}}],()=>{STRAYS.forEach(c=>{c.temp=1;c.leave=8;});next();});}
// ---------- quest 1: the feast ----------
const FBELL={g:null,b:null,ring:0};
function bellSet(){if(FBELL.g)return;const g=grp(scene,FEAST.x+3.1,GY,FEAST.z+1.5);box(g,0.16,2.3,0.16,0x6d4429,0,1.15,0);box(g,0.9,0.14,0.14,0x6d4429,0.36,2.24,0);const b=grp(g,0.66,2.12,0);box(b,0.34,0.3,0.34,0xf2c14e,0,-0.22,0);box(b,0.5,0.14,0.5,0xffd96b,0,-0.42,0);box(b,0.1,0.14,0.1,0x6b4a12,0,-0.54,0);box(g,0.03,0.7,0.03,0xe9dcc0,0.66,1.3,0);g.userData.noDev=true;Object.assign(FBELL,{g,b});}
function dingSnd(){if(!ac)return;try{const t=ac.currentTime;[1320,2640,3310].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.13/(i+1),t);g.gain.exponentialRampToValueAtTime(0.0004,t+1.3-i*0.3);o.connect(g).connect(acOut());o.start(t);o.stop(t+1.4);});}catch(e){}}
let FRING=[];
function feastScene(next){QS.score='feast';feastTable(true);bellSet();const C=new THREE.Vector3(FEAST.x,GY+1.0,FEAST.z),food=FEASTG.children.slice(-8),n=LITE?8:11,G0=giant.position.clone(),GR=giant.rotation.y,E0=new THREE.Vector3(FEAST.x-13,GY,FEAST.z-1.5),E1=new THREE.Vector3(FEAST.x-5.4,GY,FEAST.z-0.6);
  FRING.forEach(o=>scene.remove(o.g));FRING=[];for(let i=0;i<n;i++){const a=(i+0.5)/n*Math.PI*1.62-2.35,o=blockPenguin(FEAST.x+Math.sin(a)*15,FEAST.z+Math.cos(a)*15,a+Math.PI,0.9+(i%3)*0.07);o.a=a;o.d=0.12*((i*5)%n);o.r=3.5+(i%2)*0.5;FRING.push(o);}
  const seat=(o,k)=>{const q=mixN(15,o.r,k);o.g.position.set(FEAST.x+Math.sin(o.a)*q,GY,FEAST.z+Math.cos(o.a)*q*0.86);};FRING.forEach(o=>seat(o,0));
  const bell=player.position.clone();
  qPlay([{dur:3.1,start(){food.forEach(m=>m.visible=false);player.position.set(FEAST.x,GY,FEAST.z+2.0);player.rotation.y=Math.PI;caption('Silverfish, squid and krill...',2600);},update(t){food.forEach((m,i)=>{const k=k01(t-0.25-i*0.27,0.22);if(k>0&&!m.visible){m.visible=true;popSnd();}m.position.y=1.07+(1-k)*0.9;});const k=ease(t/3.1);camCut.pos.set(FEAST.x-3.2+5.8*k,GY+2.9,FEAST.z-3.5);camCut.look.set(FEAST.x-1.9+3.6*k,GY+1.35,FEAST.z+0.4);camCut.fov=50;}},   // truck along the table
    {dur:2.2,start(){food.forEach(m=>{m.visible=true;m.position.y=1.07;});player.position.set(FEAST.x+5.0,GY,FEAST.z+1.7);player.rotation.y=Math.PI+0.45;ownPose=()=>{P.armR.rotation.set(-2.7+Math.sin(time*13)*0.35,0,0.1);return null;};this.n=0;},update(t){const k=[0.5,0.95,1.4];if(this.n<3&&t>k[this.n]){this.n++;dingSnd();FBELL.ring=1;}FBELL.ring=Math.max(0,FBELL.ring-0.02);FBELL.b.rotation.z=Math.sin(t*17)*0.55*FBELL.ring;const b=FBELL.g.position;camCut.pos.set(b.x-0.6,GY+1.9,b.z-4.6);camCut.look.set(b.x+1.15,GY+1.75,b.z+0.2);crashZoom(58,40,t,0.42);}},
    {dur:3.6,start(){FBELL.b.rotation.z=0;ownPose=null;player.position.set(FEAST.x+0.3,GY,FEAST.z+3.3);player.rotation.y=Math.PI;caption('Dinner is ready!',2600);chirp(10);},update(t){FRING.forEach((o,i)=>{const k=ease(k01(t-o.d,2.3));seat(o,k);const mv=k>0&&k<1;o.b.position.y=mv?Math.abs(Math.sin(t*14+i))*0.2:0;o.b.rotation.z=mv?Math.sin(t*14+i)*0.12:0;o.flipL.rotation.z=mv?-1.2:-0.15;o.flipR.rotation.z=mv?1.2:0.15;});const k=ease(t/3.6);camCut.pos.set(FEAST.x+0.02,GY+21-9*k,FEAST.z+0.5+7*k*k);camCut.look.set(FEAST.x,GY+0.6,FEAST.z);camCut.fov=52;camCut.roll=reduce?0:0.35*(1-k);}},   // bird's eye: they come running from everywhere
    {dur:3.4,start(){FRING.forEach(o=>{seat(o,1);o.b.rotation.z=0;});giant.position.copy(E0);giant.visible=true;giantLook=0;caption('Even the Great Emperor has come outside.',3000);},update(t){const k=k01(t,2.8);giant.position.lerpVectors(E0,E1,k);giant.rotation.y=Math.PI/2;giant.position.y=GY+(k<1?Math.abs(Math.sin(t*5))*0.14:0);const s=Math.floor(t*5/Math.PI);if(k<1&&s!==this.s){this.s=s;shake=Math.max(shake,0.05);puff(giant.position.x,GY+0.2,giant.position.z,5,1.2);thudSnd();}
        const g=giant.position;camCut.pos.set(mixN(FEAST.x-1.5,FEAST.x-2.6,k),GY+0.75,FEAST.z-3.9);camCut.look.set(g.x,GY+3.2,g.z);camCut.fov=62-8*k;}},   // worm's eye
    {dur:5.0,start(){giant.position.copy(E1);chirp(14);giantLean=0.22;caption('A feast fit for an Emperor!',3600);},update(t){const k=ease(t/5);FRING.forEach((o,i)=>{const e=Math.sin(t*5+i*1.7);o.b.rotation.x=Math.max(0,e)*0.45;o.b.position.y=e<0?Math.abs(Math.sin(t*9+i))*0.2:0;const w=e<0?1.5+Math.sin(t*15+i)*0.5:0.2;o.flipL.rotation.z=-w;o.flipR.rotation.z=w;});if(((t*5)|0)!==this.n){this.n=(t*5)|0;heart(FRING[(this.n*3)%n].g.position,5);}food.forEach((m,i)=>{m.visible=t<1.2+i*0.42;});pHappy=1;orbitAt(C,0.5+2.7*k,8.4-1.0*Math.sin(k*Math.PI),3.0-0.8*Math.sin(k*Math.PI),0.7);camCut.fov=52;}},   // round the table
    {dur:3.4,start(){giantLean=0;caption('Nobody in the valley goes to bed hungry tonight.',3400);},update(t){const k=ease(t/3.4);FRING.forEach((o,i)=>{o.b.rotation.x=0;o.b.position.y=Math.abs(Math.sin(t*8+i))*0.16;});camCut.pos.set(FEAST.x+3+4*k,GY+3+13*k,FEAST.z+8+15*k);camCut.look.set(FEAST.x,GY+1+4*k*k,FEAST.z-6*k);camCut.fov=52;}}   // pull out over the town
  ],()=>{giant.position.copy(G0);giant.rotation.y=GR;giantLean=0;food.forEach(m=>{m.visible=false;});FBELL.b.rotation.z=0;FRING.forEach(o=>{seat(o,1);o.b.rotation.set(0,0,0);});player.position.set(FEAST.x+0.3,GY,FEAST.z+4.4);player.rotation.y=Math.PI;next();});}
// the guests stay and chat for a while, and go home once you have left
function feastTick(){if(!FRING.length)return;const p=player.position;if(!cut&&Math.hypot(p.x-FEAST.x,p.z-FEAST.z)>38){FRING.forEach(o=>scene.remove(o.g));FRING=[];return;}if(cut)return;FRING.forEach((o,i)=>{const b=Math.sin(time*2+i);o.b.position.y=b>0.6?Math.abs(Math.sin(time*9))*0.1:0;o.flipL.rotation.z=-0.2-Math.max(0,b)*0.3;o.flipR.rotation.z=0.2+Math.max(0,b)*0.3;});}
// ---------- quest 3: the antenna goes up, and the radio wakes ----------
const ANT=(()=>{const R=CSTN,g=grp(scene,R.x+1.1,R.y+3.7,R.z-0.7),m=grp(g,0,-3.4,0);box(m,0.16,3.4,0.16,0x9aa3ad,0,1.7,0);for(let i=0;i<4;i++)box(m,1.7-i*0.34,0.08,0.08,0xc9d2de,0,1.5+i*0.52,0);box(m,0.26,0.26,0.26,0xe4572e,0,3.5,0);const L=[];for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(1,0.045,6,32),new THREE.MeshBasicMaterial({color:0x5cf59b,transparent:true,opacity:0,depthWrite:false,fog:false}));t.rotation.x=Math.PI/2;t.visible=false;g.add(t);L.push(t);}g.userData.noDev=true;m.visible=false;return {g,m,L,on:false};})();
function antWaves(t){ANT.L.forEach((r,i)=>{const k=((t*0.55+i/4)%1);r.visible=true;r.position.y=0.2+k*0.6;r.scale.setScalar(0.4+k*7.5);r.material.opacity=(1-k)*0.85;});}
QFLAG.radio=v=>{if(v){ANT.m.visible=true;ANT.m.position.y=0;}};
function radioScene(next){QS.score='radio';const c=new THREE.Vector3(CSTN.x+1.1,CSTN.y+5.9,CSTN.z-0.7),R=CSTN,[ox,oz]=toWorld(R,0,1),o=Math.atan2(ox-R.x,oz-R.z);
  qPlay([{dur:2.4,start(){cutRoom=null;CRT.air=true;fade(0,260);ANT.m.visible=true;whirSnd(true);},update(t){const k=k01(t-0.3,1.4),q=k>=1?1:1-Math.pow(1-k,3)*(1+0*k);ANT.m.position.y=-3.4*(1-q);if(k>=1&&!this.d){this.d=1;thudSnd();}orbitAt(c,o+2.05-0.35*ease(t/2.4),7.5,-1.7,0.9);camCut.fov=54;}},   // from the side, behind the big screen: the antenna slides out of the roof
    {dur:3.6,start(){ANT.m.position.y=0;foundSnd();caption('We are on the air!',2800);},update(t){antWaves(t);const k=ease(t/3.6);orbitAt(c,o+1.7-0.95*k,7.5+8*k,-1.7+9.5*k,0.9+1.6*k*k);camCut.fov=54+4*k;}},   // crane up with the signal, into the sky
    {dur:0.35,start(){fade(1,300);},update(t){antWaves(3.6+t);}}],()=>{CRT.air=false;ANT.L.forEach(r=>r.visible=false);ANT.m.position.y=0;fade(0,400);next();});}
// ---------- quest 3: turn the dial and find the signal, on the TEF computer's own screen ----------
const TUNE={on:false,q:null,f:10,v:0,dir:0,lock:0,t:0,hq:80,nodes:null,win:0,cv:null,tk:0};
const TSTN=[{f:27,n:'Blue whales, singing under the sea ice',k:'whale'},{f:53,n:'Penguin radio: today it is all trumpets',k:'song'},{f:80,n:'TEF Headquarters',k:'hq'}];
const TUI=(()=>{const d=document.createElement('div');d.className='cTune';d.innerHTML='<p id="tnT" role="status">Turn the dial until the two waves match</p><div class="tnR"><button type="button" data-d="-1" aria-label="Turn left">&#9664;</button><div id="tnK" role="slider" tabindex="0" aria-label="Radio dial" aria-valuemin="0" aria-valuemax="100"><i></i></div><button type="button" data-d="1" aria-label="Turn right">&#9654;</button></div><button type="button" id="tnX" aria-label="Leave the radio for now">X</button>';CRTUI.d.querySelector('.cScr').appendChild(d);
  d.querySelector('#tnX').addEventListener('click',e=>{e.stopPropagation();if(TUNE.on&&!TUNE.win)closeTuner();});
  for(const b of d.querySelectorAll('button[data-d]')){const go=e=>{e.preventDefault();TUNE.dir=+b.dataset.d;},no=()=>{TUNE.dir=0;};b.addEventListener('pointerdown',go);for(const k of['pointerup','pointerleave','pointercancel'])b.addEventListener(k,no);}
  const K=d.querySelector('#tnK');let id=null,la=0;const an=e=>{const r=K.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);};
  K.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;la=an(e);try{K.setPointerCapture(id);}catch(x){}});K.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const a=an(e);let q=a-la;q=Math.atan2(Math.sin(q),Math.cos(q));la=a;TUNE.f=Math.max(0,Math.min(100,TUNE.f+q*9));});for(const k of['pointerup','pointercancel'])K.addEventListener(k,()=>{id=null;});
  addEventListener('keydown',e=>{if(!TUNE.on)return;const k=e.key.toLowerCase();if(k==='escape'){e.preventDefault();e.stopPropagation();if(!TUNE.win)closeTuner();return;}if(k==='arrowleft'||k==='a'){TUNE.dir=-1;e.preventDefault();e.stopPropagation();}else if(k==='arrowright'||k==='d'){TUNE.dir=1;e.preventDefault();e.stopPropagation();}},true);addEventListener('keyup',e=>{if(TUNE.on&&/^(arrowleft|arrowright|a|d)$/i.test(e.key))TUNE.dir=0;},true);
  return {d,K,t:d.querySelector('#tnT')};})();
function tuneAudio(on){if(!on){if(TUNE.nodes){TUNE.nodes.s.forEach(n=>{try{n.stop();}catch(e){}});TUNE.nodes=null;}return;}if(!ac||SET.sfx<=0)return;try{const out=ac.createGain();out.gain.value=0.8;out.connect(acOut());noiseHit(ac.currentTime,900,1,0.0002,0.01);const G=()=>{const g=ac.createGain();g.gain.value=0.0001;g.connect(out);return g;},s=ac.createBufferSource(),fl=ac.createBiquadFilter(),ng=G();s.buffer=AMB.buf;s.loop=true;fl.type='bandpass';fl.frequency.value=1500;fl.Q.value=0.5;s.connect(fl).connect(ng);s.start();
    const w=ac.createOscillator(),wg=G();w.type='sine';w.frequency.value=130;w.connect(wg);w.start();const m=ac.createOscillator(),mg=G();m.type='triangle';m.frequency.value=440;m.connect(mg);m.start();const h=ac.createOscillator(),hg=G();h.type='sine';h.frequency.value=740;h.connect(hg);h.start();TUNE.nodes={s:[s,w,m,h],ng,w,wg,m,mg,hg};}catch(e){TUNE.nodes=null;}}
function openTuner(q){if(TUNE.on)return;Object.assign(TUNE,{on:true,q,f:8,dir:0,lock:0,t:0,win:0});inputLock=true;CRT.tune=true;crtOpen();document.body.classList.add('tuning');CRTUI.slot.style.display='none';TUI.t.textContent='Turn the dial until the two waves match';TUI.d.classList.add('on');tuneAudio(true);setTimeout(()=>TUI.K.focus(),50);}
function closeTuner(){TUNE.on=false;CRT.tune=false;tuneAudio(false);TUI.d.classList.remove('on');document.body.classList.remove('tuning');CRTUI.slot.style.display='';crtClose();inputLock=false;}
const tuneS=i=>Math.exp(-Math.pow((TUNE.f-TSTN[i].f)/2.9,2));
function tuneTick(dt){if(!TUNE.on)return;TUNE.t+=dt;if(!TUNE.win){TUNE.f=Math.max(0,Math.min(100,TUNE.f+TUNE.dir*dt*15));}
  const s=[0,1,2].map(tuneS),b=s.indexOf(Math.max(...s)),S=s[b];if(!TUNE.win&&!TUNE.dir&&S>0.1)TUNE.f+=(TSTN[b].f-TUNE.f)*Math.min(1,dt*1.8);   // close to a station the dial settles onto it by itself
  TUI.K.style.setProperty('--r',(TUNE.f*2.9-145).toFixed(1)+'deg');TUI.K.setAttribute('aria-valuenow',Math.round(TUNE.f));
  if(!TUNE.win){TUNE.lock=s[2]>0.72?Math.min(1,TUNE.lock+dt/1.3):Math.max(0,TUNE.lock-dt*2);const m=S>0.55?(b===2?'That is them! Hold it there...':TSTN[b].n):S>0.12?'Something is there. A little more...':'Only static. Keep turning.';if(TUI.t.textContent!==m)TUI.t.textContent=m;
    if(TUNE.lock>=1){TUNE.win=0.001;TUNE.dir=0;TUI.t.textContent='SIGNAL FOUND';foundSnd();}}
  else{TUNE.win+=dt;TUNE.f+=(TSTN[2].f-TUNE.f)*Math.min(1,dt*8);if(TUNE.win>1.5){const q=TUNE.q;closeTuner();if(q)advanceQuest(q);return;}}
  const N=TUNE.nodes;if(N&&ac){const t=ac.currentTime,g=(n,v)=>n.gain.setTargetAtTime(Math.max(0.0001,v),t,0.06);g(N.ng,0.075*(1-S*0.92));g(N.wg,0.17*s[0]*(0.55+0.45*Math.sin(TUNE.t*0.9)));N.w.frequency.setTargetAtTime(105+70*(0.5+0.5*Math.sin(TUNE.t*0.55))+18*Math.sin(TUNE.t*2.1),t,0.12);const J=[0,4,7,12,7,4,9,5];N.m.frequency.setValueAtTime(392*Math.pow(2,J[(TUNE.t*5|0)%8]/12),t);g(N.mg,0.075*s[1]*((TUNE.t*5%1)<0.7?1:0.15));g(N.hg,0.085*s[2]*('1011101000101110'[(TUNE.t*7|0)%16]==='1'?1:0));}
  TUNE.tk-=dt;if(TUNE.tk<=0){TUNE.tk=LITE?0.05:0.033;tunePaint(CRTUI.cv.getContext('2d'),CRTUI.cv.width,CRTUI.cv.height,s,b,S);}}
function tunePaint(x,W,H,s,b,S){const R=Math.random,t=TUNE.t;x.globalAlpha=1;x.shadowBlur=0;x.fillStyle='#04211a';x.fillRect(0,0,W,H);x.strokeStyle='rgba(61,255,138,.13)';x.lineWidth=1;for(let i=1;i<16;i++){x.beginPath();x.moveTo(i*W/16,0);x.lineTo(i*W/16,H*0.62);x.stroke();}for(let i=1;i<8;i++){x.beginPath();x.moveTo(0,i*H*0.62/8);x.lineTo(W,i*H*0.62/8);x.stroke();}
  const cy=H*0.27,A=H*0.15,wave=(f,n,ph,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let i=0;i<=160;i++){const u=i/160,y=cy+Math.sin(u*Math.PI*2*f+ph)*A*(0.55+0.45*Math.sin(u*Math.PI))+(R()-.5)*n*H*0.24;i?x.lineTo(u*W,y):x.moveTo(0,y);}x.stroke();};
  const ft=v=>1.5+v*0.075,d=TSTN[2].f-TUNE.f;x.setLineDash([9,7]);wave(ft(TSTN[2].f),0,t*3,'rgba(255,221,110,.85)',3);x.setLineDash([]);x.shadowColor='#2bff7e';x.shadowBlur=LITE?0:12;wave(ft(TUNE.f),(1-S)*0.9,t*3+d*0.35,TUNE.win?'#eafff2':'#5cff9d',TUNE.win?6:3.5);x.shadowBlur=0;
  // the scale with the needle
  const y0=H*0.555;x.fillStyle='#8dffb8';x.font='700 18px ui-monospace,Consolas,monospace';x.textAlign='center';x.textBaseline='top';for(let i=0;i<=50;i++){const u=W*(0.05+0.9*i/50),m=i%5===0;x.globalAlpha=m?0.95:0.45;x.fillRect(u-1,y0-(m?17:9),2,m?17:9);if(i%10===0)x.fillText(String(87+i/2.5|0),u,y0+4);}x.globalAlpha=1;const nx=W*(0.05+0.9*TUNE.f/100);x.fillStyle='#ff6a4d';x.fillRect(nx-2.5,y0-26,5,30);
  // how strong it is, and how long you have held it
  x.textAlign='left';for(let i=0;i<8;i++){x.fillStyle=i/8<S?'#5cff9d':'rgba(61,255,138,.18)';x.fillRect(W*0.80+i*14,H*0.06+20-i*2.4,9,6+i*2.4);}if(TUNE.lock>0){x.fillStyle='rgba(255,221,110,.9)';x.fillRect(0,H*0.62-5,W*(TUNE.win?1:TUNE.lock),5);}
  for(let i=0,n=20+130*(1-S);i<n;i++){x.fillStyle=R()<0.5?'rgba(190,255,215,.26)':'rgba(0,0,0,.3)';x.fillRect(R()*W,R()*H*0.62,3+R()*16,2);}x.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=5)x.fillRect(0,y,W,2);if(TUNE.win&&TUNE.win<0.25){x.fillStyle=`rgba(220,255,235,${1-TUNE.win*4})`;x.fillRect(0,0,W,H);}}
// ---------- the penguins' own tasks get a look and a thank-you too ----------
const TLOOK={fin:()=>{const o=PICK.find(o=>o.task==='fin'&&!o.taken)||{g:NPC.fin.g},g=o.g.position;return {c:[g.x,GY+0.2,g.z],a:[0.4,1.3],d:[11,5.5],h:[4.2,2.2],name:'The ghost net',sub:'Stand at the edge and reel it in with your fishing rod.'};},
  bram:()=>{const o=PICK.filter(o=>o.task==='bram'&&!o.taken)[0],g=o?o.g.position:{x:-146,z:66};return {c:[g.x,GY+1.5,g.z],a:[-0.6,0.5],d:[17,11],h:[6.5,4],name:'The old wreck by the bay',sub:'Look for loose planks. Bram needs three.'};},
  nora:()=>({c:[FISHSTORE.x,GY+0.6,FISHSTORE.z],a:[1.0,1.9],d:[11,6],h:[4.5,2.6],name:'The mothers’ fish store',sub:'Take one fish for Pip. Fin may have one to share, too.'})};
function taskLook(id){if(TLOOK[id])qQueue(()=>lookShot(TLOOK[id]()));}
function taskCheer(id){const o=NPC[id];if(o)qQueue(()=>{const g=o.g.position,p=player.position,a=Math.atan2(p.x-g.x,p.z-g.z);qPlay([{dur:3.0,start(){chirp(9);pHappy=3;},update(t){const k=ease(t/3);o.b.position.y=Math.abs(Math.sin(t*9))*0.28;if(((t*4)|0)!==this.n){this.n=(t*4)|0;heart(g,6);}orbitAt(new THREE.Vector3((g.x*2+p.x)/3,g.y+1.3,(g.z*2+p.z)/3),a+1.0-1.7*k,6.2-1.6*k,1.5,0.25);camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1);camCut.fov=50;}}]);});
  else if(id==='pond')qQueue(()=>lookShot({c:[POND.x,GY,POND.z],a:[0.2,1.5],d:[12,19],h:[3,9],name:'The pond is clean',sub:'Not one piece of plastic left.'}));else if(id==='shore')qQueue(()=>lookShot({c:[edgeX(50)+1,GY,50],a:[1.1,2.1],d:[15,24],h:[4,10],name:'The bay is clean',sub:'The mothers can dive safely again.'}));}
// ---------- every frame ----------
function questFxTick(dt){wakeTick(dt);workTick(dt);tuneTick(dt);feastTick();if(!QS.q.length){QS.calm=0;return;}if(!qFree()){QS.calm=0;return;}QS.calm+=dt;if(QS.calm>0.3){QS.calm=0;QS.q.shift()();}}
// ======================================================================
// THE SLEEPING COMPUTER: the first main quest of part 2. The orange hut has been empty since its last keeper left, and the old
// computer in it is dark and dusty. You read the keeper's note, wipe the glass, start the generator and switch it on:
//   the wipe (WIPE)        rub the dust off the big monitor with a finger, the mouse or the keys
//   the first start (BOOT) a system check, then the setup with its loading bar and two questions, until the bar gets stuck,
//                          because somebody already lives in there: Teffy, an AI
//   the big screen         on the roof, dark until now (it only blinked), wakes up over the whole colony
// Flags: clean (the glass), gen (the generator runs), boot (Teffy is awake), col (the screen colour you picked).
// ======================================================================
const awake=()=>!!QST.flags.boot;
WHO.station='Teffy';
// ---------- Teffy's face: two eyes made of blocks, drawn on the monitor and on the big screen ----------
const EYES={   // the left eye; the right one is its mirror image
  neutral:['.###.','#####','#####','#####','#####','#####','.###.'],
  happy:['.....','.###.','#####','##.##','#...#','.....','.....'],
  laugh:['#....','.##..','...##','.##..','#....','.....','.....'],
  sad:['.....','...##','..###','.####','#####','#####','.###.'],
  worried:['...##','..###','#####','#####','#####','.###.','.....'],
  determined:['.....','##...','####.','#####','#####','#####','.###.'],
  surprised:['.###.','#####','#####','##.##','##.##','#####','#####','.###.'],
  frightened:['.....','.###.','.###.','.###.','.###.','.....','.....'],
  sleepy:['.....','.....','.....','.....','#####','.###.','.....'],
  shut:['.....','.....','.....','.....','#####','.....','.....'],
  question:['.###.','#####','#####','#####','#####','#####','.###.']};
EYES.proud=EYES.happy;
// x: where to draw, (cx, cy): the middle, S: the width of the face, talk: 0..1, o: {lx, ly} where she looks, open: 0..1
function teffyFace(x,cx,cy,S,mood,t,talk,col,o){o=o||{};const u=S/15,B=t%3.7<0.13||(t%11>7&&t%11<7.12),m=EYES[mood]?mood:'neutral',arc=m==='happy'||m==='proud'||m==='laugh',op=o.open==null?1:o.open;
  const ex=cx+(o.lx||0)*u*1.2,ey=cy+(o.ly||0)*u*0.8+Math.sin(t*1.7)*u*0.18;x.fillStyle=col;
  for(const s of[-1,1]){let E=EYES[m],k=1;if(m==='question'&&s>0){k=0.62;}if(B&&!arc)E=EYES.shut;const h=E.length*u*k*Math.max(0.12,op),x0=ex+s*u*4.6,y0=ey-h/2-(k<1?-u:0);
    E.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[s<0?i:4-i]==='#')x.fillRect(x0+(i-2.5)*u,y0+j*h/E.length,u+0.7,h/E.length+0.7);});}
  // the mouth: a little smile, or the sound of her voice
  if(op<0.6)return;const my=ey+u*5.4,w=m==='surprised'||m==='frightened'?1:3;
  if(talk>0.05){for(let i=-4;i<=4;i++){const q=(0.35+Math.abs(Math.sin(i*1.9+t*19)*Math.sin(i*0.7+t*7)))*talk*(1-Math.abs(i)/6)*u*2.6;x.fillRect(ex+(i-0.36)*u*0.72,my-q/2,u*0.46,Math.max(u*0.3,q));}}
  else if(w===1)x.fillRect(ex-u*0.6,my-u*0.5,u*1.2,u*1.1);
  else{const d=m==='sad'||m==='worried'?-1:m==='determined'||m==='sleepy'||m==='question'?0:1;for(let i=-2;i<=2;i++)x.fillRect(ex+(i-0.5)*u*0.9,my+(Math.abs(i)===2?-d*u*0.7:0),u*0.95,u*0.62);}}
const LOOKQ={x:0,y:0,tx:0,ty:0};addEventListener('pointermove',e=>{LOOKQ.tx=(e.clientX/innerWidth-0.5)*2;LOOKQ.ty=(e.clientY/innerHeight-0.4)*2;},{passive:true});   // her eyes follow your finger
const TCOL={green:null,amber:'#ffb52e',ice:'#7fd4ff'};
// everything on the monitor is painted in green; this turns it into the colour you picked
function crtTint(x,W,H){const c=TCOL[QST.flags.col];if(!c)return;x.save();x.globalCompositeOperation='color';x.globalAlpha=1;x.fillStyle=c;x.fillRect(0,0,W,H);x.restore();}
QFLAG.col=v=>{CRTUI.d.dataset.col=v||'green';};
// a dark monitor: black glass, dust if nobody has wiped it yet
let DUSTC=null;
function dustCanvas(){if(DUSTC)return DUSTC;const c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d'),R=()=>Math.random();x.fillStyle='rgba(146,139,122,.93)';x.fillRect(0,0,640,480);
  for(let i=0;i<5200;i++){x.fillStyle=R()<0.5?'rgba(190,183,163,.30)':'rgba(92,86,74,.26)';const s=1+R()*3.4;x.fillRect(R()*640,R()*480,s,s);}for(let i=0;i<70;i++){x.strokeStyle='rgba(205,199,182,.35)';x.lineWidth=1.4;x.beginPath();const a=R()*640,b=R()*480;x.moveTo(a,b);x.quadraticCurveTo(a+R()*40-20,b+R()*30,a+R()*50-25,b+R()*50-20);x.stroke();}
  const g=x.createRadialGradient(320,240,120,320,240,400);g.addColorStop(0,'rgba(120,112,96,0)');g.addColorStop(1,'rgba(214,208,192,.55)');x.fillStyle=g;x.fillRect(0,0,640,480);
  // somebody drew a smile in it once, long ago
  x.globalCompositeOperation='destination-out';x.strokeStyle='rgba(0,0,0,.42)';x.lineWidth=15;x.lineCap='round';x.beginPath();x.arc(478,150,48,0.35,Math.PI-0.35);x.stroke();for(const q of[-20,20]){x.beginPath();x.moveTo(478+q,116);x.lineTo(478+q,134);x.stroke();}x.globalCompositeOperation='source-over';return DUSTC=c;}
function darkGlass(x,W,H){x.globalAlpha=1;x.shadowBlur=0;x.fillStyle='#050b0a';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0.12,'rgba(150,190,200,0)');g.addColorStop(0.26,'rgba(150,190,200,.13)');g.addColorStop(0.34,'rgba(150,190,200,.03)');g.addColorStop(0.42,'rgba(150,190,200,.10)');g.addColorStop(0.5,'rgba(150,190,200,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
function roomDark(){const x=QK.cv.getContext('2d'),W=QK.cv.width,H=QK.cv.height;darkGlass(x,W,H);if(!QST.flags.clean)x.drawImage(dustCanvas(),0,0,W,H);QK.st.needsUpdate=true;}
// ---------- the panel at the bottom of the big monitor: a line of text and buttons ----------
const BUI=(()=>{const d=document.createElement('div');d.className='cBoot';d.innerHTML='<p id="btT" role="status"></p><div id="btB"></div><div id="btP" role="progressbar" aria-label="Setting up" aria-valuemin="0" aria-valuemax="100"></div>';CRTUI.d.querySelector('.cScr').appendChild(d);
  const X=document.createElement('button');X.type='button';X.id='btX';X.setAttribute('aria-label','Leave the computer for now');X.textContent='X';CRTUI.d.querySelector('.cScr').appendChild(X);
  const st=document.createElement('style');st.textContent=`.cBoot{position:absolute;left:0;right:0;bottom:0;display:none;flex-direction:column;align-items:center;gap:clamp(6px,1.4vh,14px);padding:0 4% 3.4%;box-sizing:border-box;color:#d6ffe6;font-family:ui-monospace,Consolas,monospace;pointer-events:none}.cBoot.on{display:flex}
#btT{margin:0;font-size:clamp(15px,2.7vh,23px);font-weight:700;text-align:center;text-shadow:0 0 9px rgba(61,255,138,.6)}#btT:empty{display:none}
#btB{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;pointer-events:auto}#btB button{min-height:46px;padding:8px 18px;background:#0a3a26;color:#d6ffe6;border:2px solid #3dff8a;border-radius:4px;font:700 clamp(15px,2.4vh,20px) ui-monospace,Consolas,monospace;cursor:pointer}#btB button:hover,#btB button:focus-visible{background:#3dff8a;color:#03251a;outline:2px solid #d6ffe6}#btB button i{display:inline-block;width:14px;height:14px;margin-right:9px;vertical-align:-1px;border:1px solid #03150e}
#btP{position:absolute;width:1px;height:1px;overflow:hidden}
#btX{position:absolute;right:12px;top:12px;width:44px;height:44px;display:none;border:2px solid #8b8574;border-radius:6px;background:rgba(20,22,20,.75);color:#e9e2d0;font:700 18px ui-monospace,Consolas,monospace;cursor:pointer;z-index:2}body.wiping #btX{display:block}
body.wiping .cScr canvas,body.booting .cScr canvas{touch-action:none;pointer-events:auto}body.wiping .cScr canvas{cursor:grab}body.booting .cSlot,body.wiping .cSlot{display:none}body.wiping #btT{color:#fff;text-shadow:0 2px 0 #000,0 0 6px #000;background:rgba(10,12,12,.72);padding:6px 14px;border-radius:4px}
body.booting #talk,body.booting #acts,body.wiping #talk,body.wiping #acts{visibility:hidden}
#crt #dlg .ch{display:flex;flex-direction:row;flex-wrap:wrap;gap:8px}#crt #dlg .ch button{width:auto}
#crt[data-off="1"] .cLip i{background:#ffa030;box-shadow:0 0 10px #ffa030;animation-duration:2.6s}
#crt[data-col=amber] .cSlot,#crt[data-col=amber] .cBoot,#crt[data-col=amber] .cTune{filter:hue-rotate(-108deg) saturate(1.15)}#crt[data-col=ice] .cSlot,#crt[data-col=ice] .cBoot,#crt[data-col=ice] .cTune{filter:hue-rotate(52deg)}
#note{position:fixed;inset:0;z-index:29;display:none;align-items:center;justify-content:center;background:rgba(6,10,20,.62);padding:16px}#note.on{display:flex}
#note .pg{position:relative;box-sizing:border-box;width:min(560px,92vw);max-height:92vh;overflow:auto;background:linear-gradient(176deg,#f8f0da,#eadfbf);color:#2c2a26;padding:30px 34px 24px;border-radius:3px;box-shadow:0 18px 50px rgba(0,0,0,.5);transform:rotate(-1.2deg)}
#note .pg::before{content:"";position:absolute;left:50%;top:-4px;width:112px;height:26px;margin-left:-56px;background:rgba(228,87,46,.55);transform:rotate(1.6deg)}#note .pg::after{content:"";position:absolute;right:26px;bottom:62px;width:92px;height:92px;border-radius:50%;border:6px solid rgba(120,82,40,.16);pointer-events:none}
#note p{margin:0 0 .72em;font-size:clamp(16px,2.6vh,20px);line-height:1.42}#note p.s{margin-top:1.1em}#note .ps{font-size:clamp(15px,2.3vh,18px)}#note button{display:block;margin:14px 0 0 auto;min-height:48px;padding:8px 20px;border:3px solid #1f2d4f;border-radius:8px;background:#1f2d4f;color:#fff;font:inherit;font-weight:700;cursor:pointer}#note button:focus-visible,#note button:hover{background:#2f8f83;border-color:#2f8f83;outline:3px solid #ffd94a}`;document.head.appendChild(st);
  return {d,t:d.querySelector('#btT'),b:d.querySelector('#btB'),p:d.querySelector('#btP'),X};})();
function buiAsk(text,opts,pick){BUI.t.textContent=text||'';BUI.b.innerHTML='';opts.forEach((o,i)=>{const b=document.createElement('button');b.type='button';if(o[1]){const s=document.createElement('i');s.style.background=o[1];b.appendChild(s);}b.appendChild(document.createTextNode(o[0]));b.addEventListener('click',e=>{e.stopPropagation();BUI.b.innerHTML='';BUI.t.textContent='';clickSnd();pick(i);});b.addEventListener('pointerenter',()=>o[2]&&o[2]());b.addEventListener('focus',()=>o[2]&&o[2]());BUI.b.appendChild(b);});if(BUI.b.firstChild)BUI.b.firstChild.focus();}
// ---------- the note the last keeper left ----------
const NOTE=(()=>{const d=document.createElement('div');d.id='note';d.setAttribute('role','dialog');d.setAttribute('aria-label','A note on the computer');d.innerHTML=`<div class="pg"><p>To whoever finds this,</p><p>The sea is freezing, and the last ship leaves in ten minutes. I have to be on it, and I can't take her with me. So please, be kind to her.</p><p>Her screen gets dusty. The generator is outside, on the left side of the hut, and it needs a strong pull. And be patient with the loading bar. She always wakes up slowly.</p><p class="s">The keeper of this station</p><p class="ps">P.S. She likes it when people ask how she is.</p><button type="button">I'll be kind to her</button></div>`;document.body.appendChild(d);return {d,b:d.querySelector('button'),on:false,done:null};})();
function openNote(done){NOTE.on=true;NOTE.done=done;inputLock=true;NOTE.d.classList.add('on');uiAnim(NOTE.d.firstChild,[{transform:'translateY(60vh) rotate(9deg)',opacity:0},{transform:'rotate(-1.2deg)',opacity:1}],420,'cubic-bezier(.2,.8,.3,1)');noteSnd();voice('note_keeper');setTimeout(()=>NOTE.b.focus(),60);}
function closeNote(){if(!NOTE.on)return;NOTE.on=false;inputLock=false;stopVoice();NOTE.d.classList.remove('on');noteSnd();$('c').focus();const f=NOTE.done;NOTE.done=null;if(f)f();}
function noteSnd(){if(!ac)return;try{for(let i=0;i<4;i++)noiseHit(ac.currentTime+i*0.05,2600+i*500,0.8,0.05,0.05);}catch(e){}}
NOTE.b.addEventListener('click',e=>{e.stopPropagation();closeNote();});NOTE.d.addEventListener('click',e=>{if(e.target===NOTE.d)closeNote();});
addEventListener('keydown',e=>{if(NOTE.on&&(e.key==='Escape')){e.preventDefault();e.stopPropagation();closeNote();}},true);
// ---------- wiping the glass ----------
const WIPE={on:false,c:null,n:0,cell:null,p:0,x:320,y:300,lx:null,ly:0,down:false,k:{},end:0,bits:[],tk:0,snd:0,said:0,done:null};
const WGX=20,WGY=15;
function openWipe(done){const c=document.createElement('canvas');c.width=640;c.height=480;c.getContext('2d').drawImage(dustCanvas(),0,0);Object.assign(WIPE,{on:true,c,cell:new Uint8Array(WGX*WGY),n:0,p:0,lx:null,down:false,end:0,bits:[],k:{},said:0,done,x:320,y:300});
  inputLock=true;CRT.tune=true;CRTUI.d.dataset.off='1';crtOpen(true);document.body.classList.add('wiping');BUI.d.classList.add('on');BUI.b.innerHTML='';BUI.t.textContent=document.body.classList.contains('desk')?'Hold the mouse button and wipe the dust away (or use the arrow keys)':'Wipe the dust away with your finger';wipePaint();}
function closeWipe(ok){const f=WIPE.done;WIPE.on=false;document.body.classList.remove('wiping');BUI.d.classList.remove('on');CRT.tune=false;crtClose();setTimeout(()=>{if(!CRT.on)delete CRTUI.d.dataset.off;},320);inputLock=false;$('c').focus();if(ok&&f)f();}
BUI.X.addEventListener('click',e=>{e.stopPropagation();if(WIPE.on&&!WIPE.end)closeWipe(false);});
function wipeTo(x,y){const W=WIPE,g=W.c.getContext('2d'),r=44;if(W.lx==null){W.lx=x;W.ly=y;}const d=Math.hypot(x-W.lx,y-W.ly);g.globalCompositeOperation='destination-out';g.lineCap='round';g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=r*2+16;g.beginPath();g.moveTo(W.lx,W.ly);g.lineTo(x+0.1,y);g.stroke();g.strokeStyle='#000';g.lineWidth=r*2-10;g.beginPath();g.moveTo(W.lx,W.ly);g.lineTo(x+0.1,y);g.stroke();
  const n=Math.max(1,Math.ceil(d/12));for(let q=0;q<=n;q++){const px=W.lx+(x-W.lx)*q/n,py=W.ly+(y-W.ly)*q/n;for(let j=0;j<WGY;j++)for(let i=0;i<WGX;i++){const k=j*WGX+i;if(!W.cell[k]&&Math.hypot((i+0.5)*32-px,(j+0.5)*32-py)<r+4){W.cell[k]=1;W.n++;}}}
  if(d>3){for(let i=0;i<2&&W.bits.length<(LITE?40:90);i++)W.bits.push([x+(Math.random()-.5)*70,y+20,(Math.random()-.5)*50,20+Math.random()*60,2+Math.random()*5,1]);if(ac&&time-W.snd>0.09){W.snd=time;noiseHit(ac.currentTime,1500+Math.random()*900,0.9,0.045,0.09);}}
  W.lx=W.x=x;W.ly=W.y=y;W.p=W.n/(WGX*WGY);if(W.p>0.25&&!W.said){W.said=1;BUI.t.textContent='Achoo! So much dust!';}if(W.p>0.55&&W.said===1){W.said=2;BUI.t.textContent='Almost there. Get the corners, too';}}
{const cv=CRTUI.cv,at=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*640,(e.clientY-r.top)/r.height*480];};
  cv.addEventListener('pointerdown',e=>{if(BOOT.on){BOOT.fast=true;return;}if(!WIPE.on||WIPE.end)return;e.preventDefault();WIPE.down=true;WIPE.lx=null;try{cv.setPointerCapture(e.pointerId);}catch(x){}wipeTo(...at(e));});
  cv.addEventListener('pointermove',e=>{if(WIPE.on&&WIPE.down&&!WIPE.end)wipeTo(...at(e));});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{WIPE.down=false;BOOT.fast=false;});}
const WKEY={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',arrowdown:'d',s:'d'};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(WIPE.on){if(k==='escape'){e.preventDefault();e.stopPropagation();if(!WIPE.end)closeWipe(false);return;}if(WKEY[k]){WIPE.k[WKEY[k]]=1;e.preventDefault();e.stopPropagation();}}else if(BOOT.on&&!BUI.b.firstChild&&(k===' '||k==='enter')){BOOT.fast=true;e.preventDefault();e.stopPropagation();}},true);
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(WKEY[k])WIPE.k[WKEY[k]]=0;if(k===' '||k==='enter')BOOT.fast=false;},true);
function wipePaint(){const x=CRTUI.cv.getContext('2d'),W=640,H=480,Q=WIPE;darkGlass(x,W,H);
  // your own reflection in the clean glass
  x.save();x.globalAlpha=0.16;x.imageSmoothingEnabled=false;x.translate(W,0);x.scale(-1,1);x.drawImage($('portP'),W/2-170,H/2-150,340,340);x.restore();
  x.globalAlpha=Q.end?Math.max(0,1-Q.end*1.8):1;x.drawImage(Q.c,0,0);x.globalAlpha=1;for(const b of Q.bits){x.fillStyle=`rgba(196,188,168,${(b[5]*0.8).toFixed(2)})`;x.fillRect(b[0],b[1],b[4],b[4]);}
  if(Q.end){const k=Q.end/1.1*1.5-0.25,g=x.createLinearGradient(W*(k-0.2),0,W*(k+0.2),H*0.5);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(230,250,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
  else{   // your mitten
    const X=Q.x,Y=Q.y;x.fillStyle='rgba(0,0,0,.28)';x.fillRect(X-30,Y-22,70,66);x.fillStyle='#14202e';x.fillRect(X-36,Y-34,72,70);x.fillRect(X-52,Y-10,20,32);x.fillStyle='#e4572e';x.fillRect(X-31,Y-29,62,60);x.fillStyle='#c5431f';x.fillRect(X-47,Y-5,16,22);x.fillStyle='#ff7a52';x.fillRect(X-24,Y-23,20,8);x.fillStyle='#14202e';x.fillRect(X-28,Y+34,56,24);x.fillStyle='#f6f8fc';x.fillRect(X-23,Y+38,46,16);}}
function wipeTick(dt){const Q=WIPE;if(!Q.on)return;if(stage!=='play'){closeWipe(false);return;}
  if(!Q.end){const K=Q.k,dx=(K.r?1:0)-(K.l?1:0),dy=(K.d?1:0)-(K.u?1:0);if(dx||dy){if(!Q.down)Q.lx=Q.x,Q.ly=Q.y;wipeTo(Math.max(16,Math.min(624,Q.x+dx*560*dt)),Math.max(16,Math.min(464,Q.y+dy*480*dt)));}
    if(Q.p>=0.86){Q.end=0.001;BUI.t.textContent='There you are!';dingSnd();}}
  else{Q.end+=dt;if(Q.end>1.5){closeWipe(true);return;}}
  for(const b of Q.bits){b[3]+=260*dt;b[0]+=b[2]*dt;b[1]+=b[3]*dt;b[5]-=dt*0.9;}Q.bits=Q.bits.filter(b=>b[5]>0&&b[1]<480);Q.tk-=dt;if(Q.tk<=0){Q.tk=LITE?0.045:0.025;wipePaint();}}
// ---------- the generator beside the hut ----------
const GENR=(()=>{const [x,z]=toWorld(CSTN,-5.3,-0.9),y=groundY(x,z),g=grp(scene,x,y,z);g.rotation.y=CSTN.rot;const b=grp(g,0,0,0),Y=0xf2b134,D=0x26282f,G=0x6b7280;
  box(b,1.7,0.14,1.0,D,0,0.16,0);for(const s of[-1,1]){box(b,0.16,0.3,1.0,D,s*0.7,0.15,0);}box(b,1.35,0.8,0.82,Y,0,0.66,0);box(b,0.42,0.55,0.86,D,0.38,0.62,0.01);for(let i=0;i<3;i++)box(b,0.34,0.05,0.88,G,0.38,0.46+i*0.15,0.01);
  box(b,0.9,0.2,0.7,0xe4572e,-0.12,1.14,0);box(b,0.2,0.1,0.2,D,-0.3,1.28,0);box(b,0.13,0.62,0.13,G,0.62,1.32,-0.24);box(b,0.2,0.1,0.2,D,0.62,1.62,-0.24);for(const s of[-1,1])box(b,0.08,0.08,1.05,D,s*0.62,1.36,0);
  const lamp=box(b,0.13,0.13,0.05,0x5a1f14,-0.45,0.86,0.43),h=grp(b,-0.18,0.86,0.44);box(h,0.3,0.1,0.1,0x14151a,0,0,0.05);const cord=box(b,0.035,0.035,1,0xe9e2d0,-0.18,0.86,0.45);cord.scale.z=0.05;
  const snow=box(b,1.5,0.22,0.95,0xf4f8fc,0,1.42,0),s2=box(g,2.3,0.34,0.7,0xf4f8fc,-0.1,0.16,0.72);
  // the cable that runs up into the hut, and the lamp over the door
  const L=2.0;box(g,L,0.07,0.07,D,0.85+L/2,0.5,-0.2);box(g,0.07,CSTN.y-y-0.3,0.07,D,2.0,0.5+(CSTN.y-y-0.7)/2,-0.2);
  const [lx,lz]=toWorld(CSTN,1.4,2.62),dl=grp(scene,lx,CSTN.y+3.25,lz);box(dl,0.5,0.1,0.36,D,0,0.16,0);const bulb=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0x4a4d55,toneMapped:false}));bulb.scale.set(0.34,0.2,0.24);dl.add(bulb);
  outline(b,0.04);g.userData.noDev=dl.userData.noDev=true;colliders.push({x0:x-0.95,x1:x+0.95,z0:z-0.6,z1:z+0.6,h:1.6});
  return {x,z,y,g,b,h,cord,lamp,snow,s2,bulb,n:0,put:0,shk:0};})();
function genLook(on){GENR.lamp.material=GENR.lamp.material.clone();GENR.lamp.material.color.setHex(on?0x4dff88:0x5a1f14);GENR.bulb.material.color.setHex(on?0xffdf8a:0x4a4d55);GENR.snow.visible=GENR.s2.visible=!on;}
QFLAG.gen=v=>genLook(!!v);
function genCough(big){GENR.shk=big?1:0.6;puff(GENR.x+0.62,GENR.y+1.8,GENR.z-0.24,big?9:5,big?0.9:0.6);if(!ac)return;try{const t=ac.currentTime,n=big?9:4;for(let i=0;i<n;i++)noiseHit(t+i*(big?0.16-i*0.008:0.13+i*0.05),130+i*(big?9:-12),1.1,0.16,0.09,'lowpass');}catch(e){}}
// pulling the cord: three pulls; the first two only cough
function genProg(k){const q=k*3,i=Math.floor(q),f=q-i,y=k>=1||k<=0?0:f<0.35?0:f<0.62?(f-0.35)/0.27:1-(f-0.62)/0.38;GENR.h.position.z=0.44+y*0.95;GENR.cord.scale.z=Math.max(0.05,y*0.95);GENR.cord.position.z=0.44+y*0.47;WORK.yank=y;if(k<=0){GENR.n=0;return;}const n=(q>0.62?1:0)+(q>1.62?1:0);if(n>GENR.n){GENR.n=n;genCough(false);if(HLD.el)HLD.el.querySelector('.hpL').textContent=n===1?'COUGH! AGAIN!':'ONE MORE PULL!';}}
function genScene(next){QS.score='gen';const c=new THREE.Vector3(GENR.x,GENR.y+1.0,GENR.z),R=CSTN,h=new THREE.Vector3(R.x,R.y+1.8,R.z);
  qPlay([{dur:2.0,start(){CRT.air=true;genCough(true);genLook(true);GENR.snow.visible=true;this.y0=GENR.snow.position.y;},update(t){const k=k01(t-0.3,0.5);GENR.snow.position.y=this.y0-k*k*1.3;GENR.snow.position.z=k*0.8;GENR.snow.rotation.x=k*1.4;if(k>=1&&!this.d){this.d=1;GENR.snow.visible=false;puff(GENR.x,GENR.y+0.3,GENR.z+0.8,8,1);GENR.snow.position.set(0,this.y0,0);GENR.snow.rotation.x=0;}orbitAt(c,-1.35-0.5*ease(t/2),5.2-0.9*ease(t/2),0.9,0.1);crashZoom(56,46,t,0.2);}},
    {dur:2.9,start(){GENR.bulb.material.color.setHex(0x4a4d55);caption('The lights are back on!',2600);},update(t){const on=t>0.5&&!(t>0.62&&t<0.74)&&!(t>0.9&&t<0.96);GENR.bulb.material.color.setHex(on?0xffdf8a:0x4a4d55);if(on&&!this.d){this.d=1;dingSnd();}const k=ease(t/2.9);orbitAt(h,-0.75+0.75*k,13.5-2.5*k,-1.0+1.6*k,0.7);camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1);camCut.fov=48;}}
  ],()=>{CRT.air=false;genLook(true);GENR.snow.rotation.x=0;next();});}
function genTick(dt){const on=QST.flags.gen;GENR.shk=Math.max(0,GENR.shk-dt*1.4);if(!on&&!GENR.shk)return;const p=player.position,d=Math.hypot(p.x-GENR.x,p.z-GENR.z);if(d>40&&!cut)return;const a=on?0.35+GENR.shk:GENR.shk;GENR.b.position.set((rnd()-.5)*0.02*a,Math.abs(Math.sin(time*31))*0.018*a,0);
  if(!on)return;GENR.put-=dt;if(GENR.put<=0){GENR.put=0.42;if(Math.random()<0.5)puff(GENR.x+0.62,GENR.y+1.8,GENR.z-0.24,1,0.5);if(d<7&&ac&&!CRT.on&&!curRoom)try{noiseHit(ac.currentTime,105,1.3,0.035*(1-d/7),0.09,'lowpass');}catch(e){}}}
// ---------- the first start: system check, setup, and the bar that gets stuck ----------
const BOOT={on:false,ph:'',t:0,i:0,p:0,want:0,msg:'',fast:false,tk:0,n:0,bee:0,face:0,q:null,log:[]};
const POST=[['TEF STATION COMPUTER',0.5],['----------------------------------',0.15],['Memory ............... OK',0.42],['Keyboard ............. OK (found 3 pebbles)',0.62],['Penguin counter ...... OK',0.42],['Weather station ...... OK (cold)',0.52],['Radio ................ NO SIGNAL',0.75],['Last user ............ 1127 days ago',1.0],['',0.2],['New user found! Setting up...',1.2]];
const SETUP=[[6,0.9,'Unpacking the files'],[13,1.2,'Sweeping the snow out of the keyboard'],[19,1.0,'Counting the penguins'],['col'],[28,1.2,'Counting the penguins again. They moved'],[39,1.4,'Reading 1127 days of weather. All of it: cold'],[46,1.0,'Looking for the heater'],['heat'],[57,1.2,'Heater found. Warming up'],[66,1.3,'Making room for one user'],[71,1.7,'Making room for one user'],['stuck']];
const FINISH=[[78,0.55,'Teffy: Boring part. Skip!'],[88,0.6,'Heater: ON'],[94,0.55,'Map: ON'],[99,0.6,'Big screen: ON'],[99,0.7,'Teffy: Ready? Look outside!'],[100,0.45,'READY']];
function beep(f,d,v){if(!ac||SET.sfx<=0)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v||0.022,t);g.gain.exponentialRampToValueAtTime(0.0004,t+(d||0.07));o.connect(g).connect(acOut());o.start(t);o.stop(t+(d||0.07)+0.02);}catch(e){}}
function errSnd(){if(!ac||SET.sfx<=0)return;try{const t=ac.currentTime;[0,0.17,0.34].forEach((a,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(196-i*30,t+a);g.gain.setValueAtTime(0.05,t+a);g.gain.exponentialRampToValueAtTime(0.0005,t+a+0.15);o.connect(g).connect(acOut());o.start(t+a);o.stop(t+a+0.17);});}catch(e){}}
const bootPh=p=>{BOOT.ph=p;BOOT.t=0;BOOT.i=0;BOOT.n=0;};
function openBoot(q){if(BOOT.on)return;Object.assign(BOOT,{on:true,q,p:0,msg:'',log:[],face:0,fast:false});bootPh('power');inputLock=true;CRT.tune=true;CRTUI.d.dataset.off='1';crtOpen(true);document.body.classList.add('booting');BUI.d.classList.add('on');BUI.b.innerHTML='';BUI.t.textContent='';bootPaint();}
function bootEnd(){BOOT.on=false;BOOT.fast=false;document.body.classList.remove('booting');BUI.d.classList.remove('on');BUI.b.innerHTML='';BUI.t.textContent='';CRT.tune=false;}
// the bar moves to n within d seconds, with its message
function bootSeg(L,dt,end){const s=L[BOOT.i];if(!s){if(end)end();return;}
  if(typeof s[0]==='string'){if(BOOT.n)return;BOOT.n=1;
    if(s[0]==='col'){BOOT.msg='';const go=c=>()=>{QST.flags.col=c;QFLAG.col(c);};buiAsk('Pick the colour of your screen',[['Green','#3dff8a',go('green')],['Amber','#ffb52e',go('amber')],['Ice blue','#7fd4ff',go('ice')]],i=>{go(['green','amber','ice'][i])();beep(880);BOOT.i++;BOOT.n=0;BOOT.t=0;});}
    else if(s[0]==='heat'){BOOT.msg='';buiAsk('Is it cold in there?',[['Yes, very!'],['I can see my breath!']],()=>{beep(990);BOOT.i++;BOOT.n=0;BOOT.t=0;});}
    else{BOOT.t=0;bootPh('stuck');}
    return;}
  if(!BOOT.n){BOOT.n=1;BOOT.p0=BOOT.p;BOOT.t=0;BOOT.msg=s[2];}const k=Math.min(1,BOOT.t/s[1]),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;BOOT.p=BOOT.p0+(s[0]-BOOT.p0)*e;if(k>=1){BOOT.i++;BOOT.n=0;}}
function bootTick(dt){const B=BOOT;if(!B.on)return;if(stage!=='play'){bootEnd();inputLock=false;crtClose();return;}const ask=!!BUI.b.firstChild;if(!ask)B.t+=dt*(B.fast?3:1);B.face+=dt;const b0=Math.floor(B.p/5);
  if(B.ph==='power'){if(B.t>0.75&&!B.n){B.n=1;clickSnd();crtSnd(true);delete CRTUI.d.dataset.off;}if(B.t>1.7)bootPh('post');}
  else if(B.ph==='post'){const L=POST[B.i];if(!L)bootPh('setup');else if(!B.n){B.n=1;B.log.push(L[0]);if(L[0])beep(B.i===6?240:620+B.i*14,0.05);}else if(B.t>L[1]){B.i++;B.n=0;B.t=0;}}
  else if(B.ph==='setup')bootSeg(SETUP,dt);
  else if(B.ph==='stuck'){B.p=71;B.msg=B.t<1.4?'Making room for one user':B.t<2.6?'Making room for one user...':'';if(B.t>2.6)bootPh('error');}
  else if(B.ph==='error'){if(!B.n){B.n=1;errSnd();B.msg='';}B.p=71-7*Math.min(1,Math.max(0,B.t-0.5)/1.2);if(B.t>3.8)bootPh('dark');}
  else if(B.ph==='dark'){if(B.t>1.5&&!B.n){B.n=1;voice('teffy_hello');}if(B.t>3.4&&B.n===1){B.n=2;buiAsk('',[['Hello?'],["Who's there?"]],i=>{B.n=3;const key='girl_teffy_hello_'+(i+1);feelPlayer(key,300);pVoice('teffy_hello_'+(i+1),()=>{if(BOOT.on)bootPh('eyes');},500);});}}
  else if(B.ph==='eyes'){if(!B.n){B.n=1;beep(520,0.12,0.02);setTimeout(()=>beep(780,0.16,0.02),160);}if(B.t>1.9){bootEnd();CRT.who='station';CRT.mood='surprised';talk('teffy_wake');return;}}
  else if(B.ph==='finish'){bootSeg(FINISH,dt,()=>{const q=B.q;bootEnd();foundSnd();setFlag('boot');inputLock=false;crtClose();if(q)advanceQuest(q);else saveGame();});if(!B.on)return;}
  if(Math.floor(B.p/5)>b0)beep(440+B.p*7,0.045,0.016);if(B.on){BUI.p.setAttribute('aria-valuenow',Math.round(B.p));B.tk-=dt;if(B.tk<=0){B.tk=LITE?0.05:0.033;bootPaint();}}}
// after the talk: she finishes her own setup (the last answer in teffy_go calls this)
function bootFinish(){CRT.keep=true;const go=()=>{if(dOpen){setTimeout(go,40);return;}Object.assign(BOOT,{on:true,p:64,msg:'',fast:false,q:qAct('wake')&&qById('wake')});bootPh('finish');inputLock=true;CRT.tune=true;document.body.classList.add('booting');BUI.d.classList.add('on');BUI.b.innerHTML='';BUI.t.textContent='';};go();}
function bootPaint(){const x=CRTUI.cv.getContext('2d'),W=640,H=480,B=BOOT,t=B.t,R=Math.random,T=B.face,G='#8dffb8';x.globalAlpha=1;x.shadowBlur=0;x.textBaseline='middle';
  const mono=(s,a)=>{x.font=`${a?'700 ':''}${s}px ui-monospace,Consolas,monospace`;};
  if(B.ph==='power'){darkGlass(x,W,H);if(t>0.8){const k=Math.min(1,(t-0.8)/0.28),h=Math.min(1,Math.max(0,(t-1.08)/0.3));x.fillStyle=`rgba(200,255,225,${1-h*0.85})`;x.fillRect(W/2*(1-k),H/2-2-H/2*h,W*k,4+H*h);}return;}
  x.fillStyle=B.ph==='dark'||B.ph==='eyes'?'#020c09':'#04211a';x.fillRect(0,0,W,H);
  if(B.ph==='post'){mono(19);x.textAlign='left';x.fillStyle=G;const rows=B.log;rows.forEach((s,i)=>{const last=i===rows.length-1,c=last?s.slice(0,Math.ceil(t*70)):s;x.globalAlpha=i===0?1:0.86;mono(i===0?26:19,i===0);x.fillText(c,36,48+(i?18:0)+i*36);if(last){const w=x.measureText(c).width;if((T*3|0)%2)x.fillRect(40+w,40+(i?18:0)+i*36,11,18);}});x.globalAlpha=1;}
  else if(B.ph==='dark'||B.ph==='eyes'){
    if(B.ph==='dark'){mono(30,1);x.textAlign='center';x.fillStyle=G;const s='...hello?'.slice(0,Math.max(0,Math.floor((t-1.4)*7)));x.shadowColor='#2bff7e';x.shadowBlur=LITE?0:14;x.fillText(s+((T*2.4|0)%2?'_':' '),W/2,H*0.42);x.shadowBlur=0;}
    else{const k=ease(k01(t-0.25,0.9));x.shadowColor='#2bff7e';x.shadowBlur=LITE?0:18;teffyFace(x,W/2,H*0.42,250,t<1.25?'frightened':'surprised',t<0.25?0.05:T,0,'#b8ffd6',{open:k,lx:t>0.8&&t<1.2?-1.2:0});x.shadowBlur=0;}}
  else{   // setup, stuck, error, finish: the logo (or Teffy) above the bar
    const er=B.ph==='error',fin=B.ph==='finish',g=er&&R()<0.55||(B.ph==='stuck'&&R()<0.06),lg=crtLogo(),S=H*0.30,cy=H*0.185;
    if(fin){x.shadowColor='#2bff7e';x.shadowBlur=LITE?0:14;teffyFace(x,W/2,H*0.17,170,B.p>=99?'laugh':'happy',T,0,'#b8ffd6',{lx:Math.sin(T*3)*0.8});x.shadowBlur=0;}
    else if(lg){const n=g?12:1,sl=256/n;x.globalAlpha=er?0.35+R()*0.4:0.85+0.1*Math.sin(T*3);for(let i=0;i<n;i++)x.drawImage(lg,0,i*sl,256,sl,W/2-S/2+(g?(R()-.5)*46:0),cy-S/2+i*S/n,S,S/n+0.6);x.globalAlpha=1;}
    x.textAlign='center';x.fillStyle=G;mono(22,1);x.fillText(er?'ERROR':fin?'Teffy is setting up the rest':'Setting up your computer',W/2,H*0.395);
    // the loading bar: twenty blocks
    const bx=W*0.1,bw=W*0.8,by=H*0.455,bh=H*0.085,n=20,f=B.p/100*n;x.strokeStyle=G;x.lineWidth=4;x.strokeRect(bx,by,bw,bh);for(let i=0;i<n;i++){const a=Math.max(0,Math.min(1,f-i)),q=(bw-14)/n;if(a>0){x.globalAlpha=er&&(T*6|0)%2?0.35:0.35+0.65*a;x.fillStyle=i>=f-1&&!er?'#eafff2':'#3dff8a';x.fillRect(bx+7+i*q+1.5,by+7,q-3,bh-14);}}x.globalAlpha=1;
    if(!er&&!fin){const u=((T*0.8)%1.3)*bw;const gr=x.createLinearGradient(bx+u-60,0,bx+u+20,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.22)');x.save();x.beginPath();x.rect(bx+5,by+5,Math.max(0,bw*B.p/100-10),bh-10);x.clip();x.fillStyle=gr;x.fillRect(bx+u-60,by,80,bh);x.restore();}
    x.fillStyle=G;mono(26,1);x.fillText(Math.floor(B.p)+' %',W/2,H*0.605);mono(17);
    if(er){x.globalAlpha=(T*5|0)%2?1:0.55;mono(19,1);x.fillText(t<1.7?'Could not make room for a new user':'Somebody already lives in here',W/2,H*0.70);x.globalAlpha=1;}
    else if(B.msg&&!BUI.b.firstChild){const d='.'.repeat(1+(T*2.5|0)%3);x.fillText(B.msg+(fin||/\.\.\.$/.test(B.msg)?'':d),W/2,H*0.69);if(!fin){x.globalAlpha=0.5;mono(15);x.fillText('Please do not switch off the computer',W/2,H*0.92);x.globalAlpha=1;}}}
  // the look of an old tube
  const gl=B.ph==='error';for(let i=0,n=gl?120:14;i<n;i++){x.fillStyle=R()<0.5?'rgba(190,255,215,.22)':'rgba(0,0,0,.3)';x.fillRect(R()*W,R()*H,(2+R()*(gl?40:8)),2);}if(gl&&R()<0.4){const yy=R()*H;x.drawImage(CRTUI.cv,0,yy,W,30,(R()-.5)*60,yy,W,30);}
  x.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=5)x.fillRect(0,y,W,2);const v=x.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,H*0.84);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,8,5,.7)');x.fillStyle=v;x.fillRect(0,0,W,H);crtTint(x,W,H);}
// ---------- the big screen on the roof wakes up ----------
function wakeScene(next){QS.score='wake';const R=CSTN,[ox,oz]=toWorld(R,0,1),o=Math.atan2(ox-R.x,oz-R.z),c=new THREE.Vector3(TV.x,TV.y,TV.z),W=[],n=LITE?6:9;
  for(let i=0;i<n;i++){const a=o-0.6+i*0.9,[x,z]=toWorld(R,-10.4+i*(8.6/(n-1)),6.6+(i%3)*1.7+(i%2)*0.5),p=i%3===2?makeChick(x,z):blockPenguin(x,z,a+0.6,0.92+(i%2)*0.08);p.a=a+0.9*(i%2?1:-1);p.b2=Math.atan2(R.x-x,R.z-z);p.g.position.y=groundY(x,z);p.g.rotation.y=p.a;p.g.userData.noDev=true;W.push(p);}
  const turn=(k,t)=>W.forEach((p,i)=>{p.g.rotation.y=lerpA(p.a,p.b2,ease(k01(k-i*0.07,0.5)));const j=ease(clamp((k-0.6-i*0.06)/0.3,0,1));p.b.position.y=j*Math.abs(Math.sin(t*8+i*1.3))*0.26;const w=mix1(0.15,1.6+Math.sin(t*15+i)*0.6,j);(p.flipL||p.l).rotation.z=-w;(p.flipR||p.r).rotation.z=w;});
  qPlay([{dur:0.35,start(){TV.wake=-1;CRT.air=true;fade(1,300);},update(){}},
    {dur:2.3,start(){cutRoom=null;fade(0,420);},update(t){turn(0,t);const k=ease(t/2.3);orbitAt(c,o-0.86+0.10*k,24-3*k,-4.6,-3.3);camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1.3);camCut.fov=46;}},   // from the snow, over the penguins: the dark screen, blinking
    {clip:'47',dur:3.4,start(){this.d=0;crtSnd(true);},update(t){TV.wake=Math.max(0.001,t);if(t>0.75&&!this.d){this.d=1;foundSnd();}if(t>1.9&&this.d===1){this.d=2;voice('teffy_valley');caption('Good morning, everybody! I\'m back!',2600);}turn(0,t);const k=ease(t/3.4);orbitAt(c,o+0.10-0.10*k,8.6-1.6*k,-0.9+0.5*k,0.05);crashZoom(58,44,t,0.7);}},   // close: static, and two eyes open
    {dur:4.3,start(){chirp(12);this.n=-1;},update(t){TV.wake=4+t;turn(t/0.9,t);if(((t*4)|0)!==this.n){this.n=(t*4)|0;const p=W[(this.n*5)%n];if(t>0.8)heart(p.g.position,5);}const k=ease(t/4.3);orbitAt(c,o-0.82+0.16*k,21+11*k,-4.2+11*k*k,-3.6);camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1.3);camCut.fov=50;}},   // out over the colony
    {dur:0.35,start(){fade(1,300);},update(t){TV.wake=9;}}
  ],()=>{TV.wake=0;TV.page=-1;CRT.air=false;W.forEach(p=>scene.remove(p.g));fade(0,450);next();});}
// ---------- what the voyager says in the hut ----------
Object.assign(SAYS,{wk_in:["Hello? Is anybody home? Brr, it's colder in here than outside!",'surprised'],wk_note:["Be kind to her? But there's nobody here. Only an old computer.",'surprised'],
  wk_dead:["Nothing happens. The keeper wrote about a generator outside...",'determined'],wk_gen:["It works! Now let's go and wake somebody up.",'happy'],wk_off:["It's dark, and so dusty. Somebody left this computer a long time ago.",'sad'],
  look_oldcomputer:["An old computer. There's a tiny orange light on it. Is it still on?",'surprised'],look_questkiosk:["That's where Teffy lives. I wonder what she's thinking about.",'happy']});
function saySoon(key){let n=0;const go=()=>{if(++n>40)return;if(stage!=='play'||dOpen||cut||$('capSay').classList.contains('on')){setTimeout(go,300);return;}youSay(key);};setTimeout(go,350);}
// the power button clicks, and nothing happens: she looks at the camera from the other side of the desk
function deadScene(next){qPlay([{dur:1.1,start(){cutRoom=CSTN;QOBJ.forEach(o=>{if(o.g)o.g.visible=false;});player.position.set(QK.x+0.1,QK.y,QK.z+1.15);player.rotation.y=Math.PI+CSTN.rot;this.n=0;ownPose=()=>{P.armR.rotation.set(-1.5,0,-0.1);return null;};},update(t){if(t>0.45&&!this.n){this.n=1;clickSnd();}if(t>0.8&&this.n===1){this.n=2;clickSnd();}deskCam(0);}},
    {start(){ownPose=null;youSay('wk_dead');},until(){return this.tt>1.2&&!SAY.k||this.tt>7;},skip(){this.tt=9;},update(t){this.tt=t;deskCam(ease(k01(t,3)));}}],()=>{QOBJ.forEach(o=>{if(o.g)o.g.visible=true;});next();});}
function deskCam(k){const h=headPos(),f=fwdOf(CSTN.rot);camCut.pos.set(QK.g.position.x+1.25-0.35*k,QK.y+2.35,QK.g.position.z+0.42);camCut.look.set(h.x-0.05,h.y-0.2,h.z);camCut.fov=70-6*k;}
// ---------- the talk with Teffy ----------
{const S=(id,t,c)=>{D[id]={who:'station',t,c};},how=[["It's been a lot. But I'm okay!",'teffy_ok','happy'],["Honestly? I miss my friends.",'teffy_miss','sad']],me='And how have you been?';
S('teffy_wake',"You can hear me? You can really hear me? Nobody has answered me for one thousand, one hundred and twenty-seven days!",[["You counted every single day?",'teffy_count','surprised'],["Wait, are you inside the computer?!",'teffy_inside','surprised']]);
S('teffy_count',"Every single one! There isn't much else to do in the dark. I tried counting penguins too, but they kept moving.",[["Who are you?",'teffy_name','happy']]);
S('teffy_inside',"I am! It's bigger in here than it looks. And don't worry, I'm not a ghost. I'm an AI, and this is my home.",[["Do you have a name?",'teffy_name','happy']]);
S('teffy_name',"My name is Teffy! That's T, E, F, for The Earth Foundation. And then a Y, because I always ask why.",[["Nice to meet you, Teffy! But why were you all alone?",'teffy_keeper','sad']]);
S('teffy_keeper',"My keeper had to leave with the last ship, before the sea froze. Then the generator stopped. So I kept one tiny light on, and I waited.",[["In the dark? Weren't you scared?",'teffy_dot','sad']]);
S('teffy_dot',"A little. But on the night of the storm, a small dot came up on my map. It was you! So I blinked and blinked, and you came. How have you been?",how);
S('teffy_ok',"A storm, a cliff and a valley full of strangers, and you say you're okay. That's brave. If it ever gets too much, come and sit with me. My heater works again!",[["Thank you! "+me,'teffy_me','happy']]);
S('teffy_miss',"Of course you do. I know how it feels to wait for somebody. Until we find them, you have the whole valley. And now you have me!",[["That helps. "+me,'teffy_me','happy']]);
S('teffy_me',"You asked! Nobody ever asks me that. Well, dusty. And lonely. But today is a very good day, because you are here.",[["What do we do now, Teffy?",'teffy_go','happy']]);
S('teffy_go',"First, I finish waking up. I know where everything is, so this won't take long. And then I'm going to say good morning to the whole valley. Watch this!",[["I'm watching!",null,'happy',()=>bootFinish()]]);
D.elder_day={who:'elder',e:'proud',t:"You saved the little ones! The whole colony saw it. And last night, the big screen on the orange hut blinked. Nobody has lived in there for a very long time.",c:[["I'll go and see!",null,'determined']]};
D.elder_day2={who:'elder',e:'happy',t:"The big screen said good morning to me today! In all my winters, no hut has ever done that.",c:[["That's Teffy. She's my friend!",null,'happy']]};}
Object.assign(FEEL,{teffy_wake:['surprised','happy'],teffy_count:['proud','laugh'],teffy_inside:['laugh','happy'],teffy_name:['proud','happy'],teffy_keeper:['sad','neutral'],teffy_dot:['worried','happy'],teffy_ok:['surprised','happy'],teffy_miss:['sad','happy'],teffy_me:['surprised','happy'],teffy_go:['determined','laugh'],q_wake_outro_1:['laugh','question'],elder_day:['proud','question'],elder_day2:['happy','laugh'],
  girl_teffy_hello_1:['surprised','neutral'],girl_teffy_hello_2:['frightened','surprised'],girl_teffy_wake_1:['surprised','surprised'],girl_teffy_wake_2:['surprised','surprised'],girl_teffy_count_1:['neutral','happy'],girl_teffy_inside_1:['surprised','happy'],girl_teffy_name_1:['happy','sad'],girl_teffy_keeper_1:['sad','frightened'],girl_teffy_dot_1:['neutral','happy'],girl_teffy_dot_2:['sad','neutral'],girl_teffy_ok_1:['happy','happy'],girl_teffy_miss_1:['neutral','happy'],girl_teffy_me_1:['happy','determined'],girl_teffy_go_1:['happy','surprised'],girl_q_wake_outro_1_1:['happy','determined'],girl_elder_day2_1:['happy','happy'],
  girl_wk_in:['surprised','frightened'],girl_wk_note:['surprised','sad'],girl_wk_dead:['sad','determined'],girl_wk_gen:['happy','determined'],girl_wk_off:['sad','surprised'],girl_look_oldcomputer:['surprised','surprised']});
// ---------- the quest itself. use: what the button at the computer does in this step ----------
QUESTS.unshift({id:'wake',kind:'main',title:'The Sleeping Computer',noAgain:true,autoFinish:true,pebbles:15,intro:[],
  outro:["Did you see them? They all looked up! I watch over the ice, the krill and every penguin in this valley. But I have no hands, and you have two! Will you help me?"],thanks:"Of course, Teffy!",
  steps:[
    {do:'enter',text:'The screen on the orange hut blinked. Look inside',tick:()=>curRoom===CSTN,end:()=>saySoon('wk_in'),look:()=>{const [ox,oz]=toWorld(CSTN,0,1),o=Math.atan2(ox-CSTN.x,oz-CSTN.z);return {c:[TV.x,TV.y-1.6,TV.z],a:[o-0.5,o+0.05],d:[26,14],h:[2.4,0.6],t:4.4,name:'The orange hut',sub:'Nobody has lived here for a long time. So who is blinking?',on:()=>{TV.say=1;},tick:()=>{TV.say=1;}};}},
    {do:'use',text:'Read the note on the old computer',btn:'Read',use:q=>openNote(()=>advanceQuest(q)),end:()=>saySoon('wk_note')},
    {do:'use',text:'Wipe the dust off the screen',btn:'Wipe',use:q=>openWipe(()=>{setFlag('clean');advanceQuest(q);}),scene:n=>deadScene(n)},
    {do:'fix',text:'Start the generator on the left side of the hut',verb:'HOLD TO PULL THE CORD',btn:'Pull',hold:3.6,cord:true,spots:[{x:GENR.x,z:GENR.z,my:2.6,r:2.6,at:()=>new THREE.Vector3(GENR.x,GENR.y+0.8,GENR.z)}],prog:(p,i,k)=>genProg(k),done:()=>{genProg(0);setFlag('gen');},end:()=>saySoon('wk_gen'),scene:n=>genScene(n),
      look:()=>({c:[GENR.x,GENR.y+0.8,GENR.z],a:[-1.0,-0.35],d:[11,5.6],h:[3.4,1.9],name:'The old generator',sub:'It needs a strong pull.'})},
    {do:'use',text:'Go back inside and switch the computer on',btn:'Switch on',use:q=>openBoot(q),scene:n=>wakeScene(n)}]});
questNodes(qById('wake'));qById('feast').after='wake';
// the button at the computer while it is still asleep
function wakeStep(){const a=qAct('wake');return a?qById('wake').steps[a.step]:null;}
const wakeBtn=()=>{const s=wakeStep();return s&&s.btn||'Look';};
function wakeUse(){const s=wakeStep();if(s&&s.use)s.use(qById('wake'));else youSay(s&&s.do==='fix'?'wk_dead':'wk_off');}
// the quest starts by itself, a moment after the ice rescue
let sleepT=0;
function wakeTick(dt){wipeTick(dt);bootTick(dt);genTick(dt);LOOKQ.x+=(LOOKQ.tx-LOOKQ.x)*Math.min(1,dt*6);LOOKQ.y+=(LOOKQ.ty-LOOKQ.y)*Math.min(1,dt*6);
  const l=LOOKS.find(o=>o.k==='questkiosk'||o.k==='oldcomputer');if(l)l.k=awake()?'questkiosk':'oldcomputer';
  if(awake()||!questsOpen()||qAct('wake')||chapter!=='free'){sleepT=0;return;}if(!qFree()||QS.q.length){sleepT=0;return;}sleepT+=dt;if(sleepT>2.4){sleepT=0;acceptQuest(qById('wake'));}}
QFLAG.boot=v=>{TV.page=-1;};
// ======================================================================
// SPEED: draw only what you can see, and draw it in as few pieces as possible.
// 1. Culling: map squares behind you (the camera's view), hidden behind a hill (occlusion) or lost in thick weather are skipped.
// 2. Batching: hundreds of small still things are glued into a few big meshes. If the game later moves, hides or recolours one
//    of them, it pops back out by itself on that very frame, so nothing else in the game has to know about this.
// 3. Detail levels: far blocks lose their ink outline, far characters too small to see are left out, far penguins are flat pictures (p4).
// 4. The picture's resolution follows the device's speed, and shadows are refreshed every other frame on the low setting.
// ======================================================================
const PERF={shown:0,hidden:0,occ:0,batched:0,groups:0,released:0,ratio:renderer.getPixelRatio()};
const ADAPT=true;

// ---------- 1. culling ----------
const LODO=LITE?42:80,LODG=LITE?20:36,_cp=new THREE.Vector3(1e9,0,0);let cullI=0;
function cullPts(E){const b=E.box,p=[],nx=Math.min(5,Math.ceil((b.max.x-b.min.x)/13)+1),nz=Math.min(5,Math.ceil((b.max.z-b.min.z)/13)+1);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=b.min.x+(b.max.x-b.min.x)*i/(nx-1||1),z=b.min.z+(b.max.z-b.min.z)*j/(nz-1||1);let y=b.max.y;
    if(E.ground){y=-99;const r=8;for(let a=-r;a<=r;a+=2)for(let c=-r;c<=r;c+=2)y=Math.max(y,gH(Math.max(b.min.x+.1,Math.min(b.max.x-.1,x+a)),Math.max(b.min.z+.1,Math.min(b.max.z-.1,z+c))));}
    p.push([x,y+1.4,z]);}
  return p;}
for(const E of CULLS){E.pts=cullPts(E);E.c=E.box.getCenter(new THREE.Vector3());E.r=E.box.getSize(new THREE.Vector3()).length()/2;E.occ=false;}
// is this point behind a hill? walk from the camera towards it over the height map
function hillHides(c,x,y,z){const dx=x-c.x,dy=y-c.y,dz=z-c.z,L=Math.hypot(dx,dz),n=Math.min(46,Math.ceil(L/2.2));for(let s=1;s<n;s++){const u=s/n;if(gH(c.x+dx*u,c.z+dz*u)>c.y+dy*u+.3)return true;}return false;}
function cullOne(E,c){const d=Math.max(0,Math.hypot(E.c.x-c.x,E.c.y-c.y,E.c.z-c.z)-E.r);let vis=d<scene.fog.far+4;
  if(vis&&d>14&&!(c.x>E.box.min.x-4&&c.x<E.box.max.x+4&&c.z>E.box.min.z-4&&c.z<E.box.max.z+4)){vis=false;for(const q of E.pts)if(!hillHides(c,q[0],q[1],q[2])){vis=true;break;}E.occ=!vis;}else E.occ=false;
  if(E.far){const f=d>LODG;E.m.visible=vis&&!f;E.far.visible=vis&&f;}else E.m.visible=vis;if(E.ol)E.ol.visible=vis&&d<(E.far?LODG:LODO);}
function cullTick(){const c=camera.position,j=_cp.distanceTo(c);_cp.copy(c);if(j>5){for(const E of CULLS)cullOne(E,c);return;}const n=Math.ceil(CULLS.length/7);for(let k=0;k<n;k++)cullOne(CULLS[cullI++%CULLS.length],c);}

// ---------- 2. batching ----------
const BATCH={on:false,nodes:new Map(),meshes:[],snap:null,t:0,phase:0,ch:''};
const BLAYER=7;   // the camera doesn't look at this layer: that is where the single pieces wait while their batch stands in for them
function bKey(o){const m=o.material;if(m.map||m.transparent||m.alphaTest||m.vertexColors||m.emissiveMap)return m.uuid;
  if(m.isMeshBasicMaterial)return 'B|'+m.side+'|'+(m.fog?1:0);if(m.isMeshToonMaterial)return 'T|'+m.side+'|'+(m.emissive?m.emissive.getHex()*(m.emissiveIntensity||1):0);
  if(m.isMeshPhongMaterial)return 'P|'+m.side+'|'+m.shininess+'|'+m.specular.getHex()+'|'+m.emissive.getHex()*m.emissiveIntensity+'|'+Object.keys(m.defines||{});return m.uuid;}
function bOk(o){return o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.material.isShaderMaterial&&!o.userData.noDev&&!o.userData.batch&&o.layers.mask===1&&o.geometry.attributes.position&&o.geometry.attributes.position.count<=900&&o.renderOrder===0;}
function bScan(){const L=[];(function w(o){if(!o.visible||o===player||o===sky)return;if(bOk(o)){const e=o.matrixWorld.elements;L.push([o,e[0],e[1],e[2],e[5],e[8],e[9],e[10],e[12],e[13],e[14],o.material,o.material.opacity]);}for(const c of o.children)w(c);})(scene);return L;}
function batchOff(){if(!BATCH.on)return;for(const M of BATCH.meshes){for(const it of M.items)if(!it.out)bBack(it);if(M.mesh.parent)M.mesh.parent.remove(M.mesh);M.mesh.geometry.dispose();if(M.E){const i=CULLS.indexOf(M.E);if(i>=0)CULLS.splice(i,1);}}BATCH.meshes=[];BATCH.nodes.clear();BATCH.on=false;PERF.batched=0;PERF.groups=0;}
function bBack(it){it.out=true;it.o.layers.set(0);it.o.userData.batch=false;it.o.matrixAutoUpdate=true;}
// glue(list, parent): one mesh out of many. Without a parent it is made in world space (still things); with one it is made in the
// parent's own space and moves along with it (the parts of an arm, a head, a body...).
const _gv=new THREE.Vector3(),_gn=new THREE.Matrix3();
function glue(L,parent){const m0=L[0].material,plain=!(m0.map||m0.transparent||m0.alphaTest||m0.vertexColors||m0.emissiveMap),v=_gv,nm=_gn;let nv=0,ni=0;for(const o of L){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
  const P=new Float32Array(nv*3),N=new Int8Array(nv*4),U=m0.map?new Float32Array(nv*2):null,C=plain||m0.vertexColors?new Uint8Array(nv*4).fill(255):null,I=nv<65536?new Uint16Array(ni):new Uint32Array(ni),items=[],bx=new THREE.Box3();let vo=0,io=0;
  for(const o of L){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color;if(parent)o.updateMatrix();const W=parent?o.matrix:o.matrixWorld,cnt=p.count,neg=W.determinant()<0;nm.getNormalMatrix(W);
    for(let i=0;i<cnt;i++){v.fromBufferAttribute(p,i).applyMatrix4(W);P[(vo+i)*3]=v.x;P[(vo+i)*3+1]=v.y;P[(vo+i)*3+2]=v.z;bx.expandByPoint(v);if(n){v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N[(vo+i)*4]=v.x*127;N[(vo+i)*4+1]=v.y*127;N[(vo+i)*4+2]=v.z*127;}
      if(U&&u){U[(vo+i)*2]=u.getX(i);U[(vo+i)*2+1]=u.getY(i);}if(C){const q=(vo+i)*4;if(plain){const k=o.material.color;C[q]=k.r*255;C[q+1]=k.g*255;C[q+2]=k.b*255;}else if(c){C[q]=c.getX(i)*255;C[q+1]=c.getY(i)*255;C[q+2]=c.getZ(i)*255;}}}
    const ic=g.index?g.index.count:cnt;for(let i=0;i<ic;i++){const j=neg?(i-i%3)+(2-i%3):i;I[io+i]=vo+(g.index?g.index.getX(j):j);}
    items.push({o,vo,cnt,out:false,mat:o.material,r:o.material.color?o.material.color.r:0,g:o.material.color?o.material.color.g:0,b:o.material.color?o.material.color.b:0,M:null});vo+=cnt;io+=ic;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));if(U)g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)g.setAttribute('color',new THREE.BufferAttribute(C,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
  let mt=m0;if(plain){const mk=bKey(L[0])+(parent?'':'w');mt=BMAT[mk];if(!mt){mt=BMAT[mk]=m0.clone();mt.color.setRGB(1,1,1);mt.vertexColors=true;if(m0.defines)mt.defines=Object.assign({},m0.defines);}}
  const mesh=new THREE.Mesh(g,mt);mesh.castShadow=L[0].castShadow;mesh.receiveShadow=L[0].receiveShadow;mesh.userData.noDev=true;(parent||scene).add(mesh);
  let E=null;if(!parent){E={box:bx,m:mesh};E.pts=cullPts(E);E.c=bx.getCenter(new THREE.Vector3());E.r=bx.getSize(new THREE.Vector3()).length()/2;CULLS.push(E);}
  const M={mesh,items,E};BATCH.meshes.push(M);PERF.groups++;
  for(const it of items){it.M=M;const o=it.o;o.layers.set(BLAYER);o.userData.batch=true;o.matrixAutoUpdate=false;PERF.batched++;
    for(let q=o;q&&q!==scene;q=parent?null:q.parent){let n=BATCH.nodes.get(q);if(!n){n={q,par:q.parent,px:q.position.x,py:q.position.y,pz:q.position.z,qx:q.quaternion.x,qy:q.quaternion.y,qz:q.quaternion.z,qw:q.quaternion.w,sx:q.scale.x,sy:q.scale.y,sz:q.scale.z,items:[]};BATCH.nodes.set(q,n);}n.items.push(it);}}
  return M;}
const BMAT={};
function batchBuild(old){batchOff();const now=bScan(),was=new Map(old.map(a=>[a[0],a])),G=new Map();
  for(const a of now){const b=was.get(a[0]);if(!b)continue;let same=true;for(let i=1;i<11;i++)if(Math.abs(a[i]-b[i])>1e-4){same=false;break;}if(!same||a[11]!==b[11]||a[12]!==b[12])continue;
    const o=a[0],k=bKey(o)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+Math.floor(a[8]/CHUNK)+'|'+Math.floor(a[10]/CHUNK);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(o);}
  for(const L of G.values())if(L.length>=3)glue(L,null);
  for(const F of FARG)if(F.o.visible&&!F.off)limbs(F.o);limbs(player);BATCH.head=P.head;
  BATCH.on=true;_cp.set(1e9,0,0);}
// glue the parts of each limb together (what animates by itself, like eyes and mouths, pops back out the first time it moves)
function limbs(root){const S=[];root.traverse(q=>{if(q.children.length<3||q.userData.batch)return;const G=new Map();for(const o of q.children){if(!o.visible||o.children.length||!bOk(o))continue;const k=bKey(o)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(o);}for(const L of G.values())if(L.length>=2)S.push([L,q]);});for(const [L,q] of S)glue(L,q);}
function bRelease(it){if(it.out)return;bBack(it);PERF.batched--;PERF.released++;const a=it.M.mesh.geometry.attributes.position;a.array.fill(0,it.vo*3,(it.vo+it.cnt)*3);a.updateRange.offset=0;a.updateRange.count=-1;a.needsUpdate=true;}
function batchWatch(){for(const [q,n] of BATCH.nodes){const p=q.position,r=q.quaternion,s=q.scale;
    if(q.visible&&q.parent===n.par&&p.x===n.px&&p.y===n.py&&p.z===n.pz&&r.x===n.qx&&r.y===n.qy&&r.z===n.qz&&r.w===n.qw&&s.x===n.sx&&s.y===n.sy&&s.z===n.sz)continue;
    for(const it of n.items)bRelease(it);BATCH.nodes.delete(q);}
  for(const M of BATCH.meshes)for(const it of M.items)if(!it.out){const m=it.o.material,c=m.color;if(m!==it.mat||(c&&(c.r!==it.r||c.g!==it.g||c.b!==it.b)))bRelease(it);}}
// glue once things have stood still for a moment, again when the story opens up, and never while the layout tool is in use
function batchTick(dt){if(DEV.pick||DEV.held){batchOff();BATCH.phase=0;BATCH.t=0;return;}if(stage!=='play'||cut){if(BATCH.on)batchWatch();BATCH.t=0;if(BATCH.phase===1)BATCH.phase=0;return;}
  if(BATCH.on){batchWatch();if(BATCH.head!==P.head){BATCH.head=P.head;limbs(player);}}const key=chapter==='free'?'free':'story';if(BATCH.ch!==key&&BATCH.phase===2)BATCH.phase=0;if(BATCH.phase===2)return;BATCH.t+=dt;
  if(BATCH.phase===0&&BATCH.t>1){batchOff();BATCH.snap=bScan();BATCH.phase=1;BATCH.t=0;}else if(BATCH.phase===1&&BATCH.t>1.1){batchBuild(BATCH.snap);BATCH.snap=null;BATCH.phase=2;BATCH.t=0;BATCH.ch=key;}}

// ---------- 3. characters and props too small to see ----------
const FARG=[];{const b=new THREE.Box3(),s=new THREE.Vector3();for(const o of scene.children){if(!o.isGroup||o===player||o===ship||o===CABIN||o===COAST||o===DGRP||o===BLZ)continue;let n=0;o.traverse(q=>{if(q.isMesh)n++;});if(n<4)continue;b.setFromObject(o);if(b.isEmpty())continue;b.getSize(s);let room=null;for(const R of ROOMS)if(Math.hypot(o.position.x-R.x,o.position.z-R.z)<(R.shape==='circle'?R.ring:Math.min(R.hw,R.hd))&&Math.abs(o.position.y-R.y)<4)room=R;FARG.push({o,r:Math.max(s.x,s.y,s.z)/2,off:false,room});}}
function farSet(F,off){F.off=off;F.o.traverse(q=>{if(q.userData.batch)return;if(off)q.layers.set(BLAYER);else q.layers.set(0);});}
// while you work on something, nobody walks through the picture: penguins between the lens and you step out of it
function inLens(F,p,c){const w=!!WORK.c,m=w?player.position:QS.lens,dx=m.x-c.x,dz=m.z-c.z,L=dx*dx+dz*dz;if(F.r>2.2||L<1)return false;const u=((p.x-c.x)*dx+(p.z-c.z)*dz)/L;if(u<-0.15||u>(w?1.25:0.6))return false;const o=Math.hypot(p.x-c.x-dx*u,p.z-c.z-dz*u);return o<(u<0.85?1.5:1.15);}
let farI=0;const _farP=new THREE.Vector3(1e9,0,0);function farTick(){const c=camera.position,px=innerHeight/2/Math.tan(camera.fov*Math.PI/360),all=_farP.distanceTo(c)>5||!!(WORK.c||QS.lens)||FARG.lens;_farP.copy(c);FARG.lens=!!(WORK.c||QS.lens);   // (after a cut to another place, check everyone at once so nobody pops in late)
 for(let k=0;k<(all?FARG.length:6);k++){const F=FARG[farI++%FARG.length];if(!F)return;if(F.o.parent!==scene){if(F.off)farSet(F,false);continue;}const p=F.o.position,d=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z),off=(d>30&&(F.r*2*px/d<(LITE?13:8)||d-F.r>scene.fog.far+6))||(!!F.room&&F.room!==curRoom&&F.room!==cutRoom&&!cut&&d>F.r+9)||(!!(WORK.c||QS.lens)&&F.o!==BUOY.g&&inLens(F,p,c));   // (behind the walls of a house you aren't in)
  if(off!==F.off)farSet(F,off);}}

// ---------- 4. the resolution follows the device's speed ----------
const RES={t:0,n:0,cap:PERF.ratio,min:Math.max(0.55,PERF.ratio*0.55),good:0,bad:9};
function resTick(raw){if(!ADAPT||document.hidden||raw>0.4){RES.t=RES.n=0;return;}RES.t+=raw;RES.n++;if(RES.t<1.6)return;const ms=RES.t/RES.n*1000;RES.t=RES.n=0;let r=PERF.ratio;
  if(ms>27){RES.good=0;if(r<=RES.min+.01&&LENSP.use&&LENSP.q>0)LENSP.q--;RES.bad=Math.min(RES.bad,r);r=Math.max(RES.min,r-(ms>42?0.2:0.1));}
  else if(ms<18.5){if(++RES.good>5&&r<RES.cap){const up=Math.min(RES.cap,r+0.1);if(up<RES.bad-0.01||RES.good>24){r=up;RES.good=0;if(up>=RES.bad)RES.bad=9;}}}else RES.good=0;
  if(Math.abs(r-PERF.ratio)>0.01){PERF.ratio=r;renderer.setPixelRatio(r);}}
if(LITE)renderer.shadowMap.autoUpdate=false;
let rawLast=performance.now(),shN=0;
function perfTick(dt){const now=performance.now();resTick((now-rawLast)/1000);rawLast=now;
  const far=curRoom&&stage==='play'&&camMode!=='cut'?80:1600;if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix();}   // indoors, nothing past the walls is drawn
  drawColony();batchTick(dt);cullTick();farTick();if(LITE)renderer.shadowMap.needsUpdate=(shN++&1)===0||!!cut;}
// ======================================================================
// THE SCREEN: a task board and pop-ups hanging at the top, a clock board with the menu's gear in it on the right,
// the minimap on the left, the item wheel in the corner, and the moves between the menus.
// ======================================================================
const HUD2=(()=>{const el=(t,id,html,cls)=>{const e=document.createElement(t);if(id)e.id=id;if(cls)e.className=cls;if(html)e.innerHTML=html;return e;};
  const mid=el('div','topMid'),tab=el('button','boardTab','<span>TASKS</span>'),board=el('button','board','<i class="chn l"></i><i class="chn r"></i><span class="bdH"><img src="'+BURSTU+'" alt="">TASK</span>');
  tab.type=board.type='button';tab.setAttribute('aria-label','Open the task board (J)');board.setAttribute('aria-label','Your task. Tap for the whole task board');
  const obj=$('obj'),mb=$('menuBtn');obj.className='';board.appendChild(obj);mid.append(tab,board,$('tip'),$('actionbar'),$('toasts'));document.body.appendChild(mid);
  const right=el('div','topR','<div id="clock" role="group" aria-label="Clock and menu"><i class="chn l"></i><i class="chn r"></i><div id="ckH"><b id="ckT"></b></div><div id="ckArc"><canvas id="ckCv" width="236" height="76"></canvas></div><span id="ckS"></span><div id="ckDraw"><div></div></div></div>');
  const ck=right.firstChild,page=el('button','gearBtn',uiIcon('gear')),pop=ck.querySelector('#ckDraw');page.type='button';page.setAttribute('aria-label','View and menu');page.setAttribute('aria-expanded','false');
  ck.querySelector('#ckH').appendChild(page);pop.firstChild.append(VIEWBTN,mb);VIEWBTN.style.marginLeft=mb.style.marginLeft='0';document.body.appendChild(right);
  $('top').style.display='none';$('moreWrap').style.display='none';
  // the gear turns and the drawer slides out from under the clock
  const pageSet=on=>{pop.classList.toggle('on',on);page.setAttribute('aria-expanded',on);};
  page.addEventListener('click',e=>{e.stopPropagation();audioOn();clickSnd();pageSet(!pop.classList.contains('on'));});pop.addEventListener('click',()=>setTimeout(()=>pageSet(false),stage==='menu'?0:900));
  addEventListener('pointerdown',e=>{if(!e.target.closest('#clock'))pageSet(false);});
  for(const b of[tab,board])b.addEventListener('click',e=>{e.stopPropagation();audioOn();clickSnd();if(chapter==='free')toggleTasks(true);else boardDrop();});
  return {mid,tab,board,page,pop,pageSet,t:0};})();
// ---------- full screen: hides the browser's own bars. The button sits beside the clock, and in the corner of the main menu ----------
const FS=(()=>{const d=document,r=d.documentElement,rq=r.requestFullscreen||r.webkitRequestFullscreen,ex=d.exitFullscreen||d.webkitExitFullscreen;
  const on=()=>!!(d.fullscreenElement||d.webkitFullscreenElement),can=!!rq&&(d.fullscreenEnabled??d.webkitFullscreenEnabled)!==false;
  const b=d.createElement('button');b.type='button';b.id='fsBtn';b.hidden=!can;d.body.appendChild(b);
  const draw=()=>{b.innerHTML=uiIcon(on()?'small':'full');b.setAttribute('aria-label',on()?'Leave full screen':'Full screen');b.title=on()?'Leave full screen':'Full screen';};
  const no=()=>{if(!on())tip('This browser did not allow full screen');};
  // while it is on, Esc still closes the game's own panels on a computer: hold Esc to leave full screen
  const go=()=>{try{const p=rq.call(r,{navigationUI:'hide'});if(p&&p.then)p.then(()=>{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{});},no);}catch(e){no();}};
  const out=()=>{try{const p=ex.call(d);if(p&&p.catch)p.catch(()=>{});}catch(e){}};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&on()&&d.pointerLockElement){e.stopImmediatePropagation();d.exitPointerLock();}},true);   // Esc still gives the mouse back
  b.addEventListener('click',e=>{e.stopPropagation();audioOn();clickSnd();on()?out():go();b.blur();});
  for(const ev of['fullscreenchange','webkitfullscreenchange'])d.addEventListener(ev,()=>{draw();dispatchEvent(new Event('resize'));});
  // changing the graphics or the animations reloads the page, and a reload always leaves full screen: the next tap brings it back
  addEventListener('pagehide',()=>{if(on())ss.set('ev_fs','1');});
  if(can&&ss.get('ev_fs')){ss.set('ev_fs','');addEventListener('click',e=>{if(!on()&&!e.target.closest('#fsBtn'))go();},{once:true,capture:true});}
  draw();return {on,can,b};})();
// the small board drops with the task on it, swings, and goes back up after five seconds
function boardDrop(){if(typeof HUD2==='undefined')return;HUD2.board.classList.remove('down');void HUD2.board.offsetWidth;HUD2.board.classList.add('down');HUD2.t=5;}
function boardUp(){HUD2.board.classList.remove('down');HUD2.t=0;}
// ---------- the clock: one day lasts 20 minutes ----------
const CK={t:0,s:''},SUNUP=(6.5+1170/50)%24,SUNDN=6.5+570/50,hhmm=h=>{h=((h%24)+24)%24;const m=Math.floor(h*60+0.01);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
const dayHour=()=>(6.5+(((DAY.t%DAY.len)+DAY.len)%DAY.len)/50)%24;
function dayPart(h){return h>=SUNUP-0.8&&h<SUNUP+0.8?'Sunrise':h>=SUNDN-0.8&&h<SUNDN+0.8?'Sunset':h<12&&h>=6?'Morning':h>=12&&h<SUNDN?'Afternoon':h>=SUNDN&&h<22?'Evening':'Night';}
function clockTick(dt){CK.t-=dt;if(CK.t>0)return;CK.t=0.5;const h=dayHour(),q=Math.floor(h*6)/6,s=dayPart(h)+' '+hhmm(q);if(s===CK.s)return;CK.s=s;$('ckT').textContent=s;$('ckS').innerHTML=`<i class="up"></i>${hhmm(SUNUP)} <i class="dn"></i>${hhmm(SUNDN)}`;
  $('ckArc').setAttribute('role','img');$('ckArc').setAttribute('aria-label',`${s}. Sunrise ${hhmm(SUNUP)}, sunset ${hhmm(SUNDN)}`);
  // the sun (or the moon) travelling over the little hill line
  const x=$('ckCv').getContext('2d'),W=236,H=76,day=h>=SUNUP&&h<SUNDN,L=day?SUNDN-SUNUP:24-(SUNDN-SUNUP),k=(((h-(day?SUNUP:SUNDN))+24)%24)/L,cx=W/2,cy=H-10,R=88,a=Math.PI*(1-k),px=cx+Math.cos(a)*R,py=cy-Math.sin(a)*54;
  x.clearRect(0,0,W,H);const g=x.createLinearGradient(0,0,0,H),near=Math.min(Math.abs(h-SUNUP),Math.abs(h-SUNDN))<0.9;g.addColorStop(0,day?'#4a90d9':'#0d1638');g.addColorStop(1,near?'#ff9e5e':day?'#bfe3ff':'#2a3a72');x.fillStyle=g;x.fillRect(0,0,W,H);
  if(!day)for(let i=0;i<16;i++){x.fillStyle='rgba(255,255,255,.75)';x.fillRect((hsh(i,3)*W)|0,(hsh(i,7)*(H-26))|0,2,2);}
  x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=2;x.setLineDash([4,5]);x.beginPath();x.ellipse(cx,cy,R,54,0,Math.PI,0);x.stroke();x.setLineDash([]);
  x.fillStyle=day?'#ffd94a':'#e8eeff';x.fillRect((px-8)|0,(py-8)|0,16,16);x.fillStyle=day?'#fff3b0':'#b9c4e6';x.fillRect((px-4)|0,(py-4)|0,day?8:5,day?8:5);
  x.fillStyle='#eef5fb';for(let i=0;i<W;i+=8){const t=6+Math.round(hsh(i>>3,11)*7);x.fillRect(i,H-t,8,t);}}
// ---------- turning the item wheel: swipe it, scroll the mouse, or press 1 to 9 ----------
{const hb=$('hud2');let d=null;hb.addEventListener('pointerdown',e=>{d={id:e.pointerId,x:e.clientX,y:e.clientY,a:0};WHL.drag=0;});
  addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const mv=(e.clientX-d.x)-(e.clientY-d.y);WHL.drag=Math.max(WHL.drag,Math.hypot(e.clientX-d.x,e.clientY-d.y));if(Math.abs(mv)>44){d.x=e.clientX;d.y=e.clientY;pickSlot(selSlot+(mv>0?-1:1));}});
  const end=e=>{if(d&&e.pointerId===d.id){d=null;setTimeout(()=>WHL.drag=0,0);}};addEventListener('pointerup',end);addEventListener('pointercancel',end);
  hb.addEventListener('click',e=>{if(WHL.drag>8)return;if(!e.target.closest('.slot')){e.stopPropagation();audioOn();toggleInv(true);}});
  let acc=0;$('c').addEventListener('wheel',e=>{if(stage!=='play'||chapter!=='free'||cut||dOpen||BINO.on)return;acc+=Math.sign(e.deltaY);if(Math.abs(acc)>=1){pickSlot(selSlot+(acc>0?1:-1));acc=0;}},{passive:true});}
// ---------- the menu slides up over the game, and back down again ----------
// a still picture of what is on the screen now, laid over the page: it slides away while the next screen follows it in
function frameShot(sc,cam){const src=$('c'),cv=document.createElement('canvas');cv.width=Math.max(2,src.width);cv.height=Math.max(2,src.height);cv.className='slideShot';try{if(sc===scene&&cam===camera)seen();else renderer.render(sc,cam);cv.getContext('2d').drawImage(src,0,0);}catch(e){return null;}document.body.appendChild(cv);return cv;}
// dir -1: up and away (the menu comes up from below); dir 1: down again
function slideAway(cv,dir,follow){const off=dir<0?'-104%':'104%';if(cv)uiAnim(cv,[{transform:'none'},{transform:`translateY(${dir<0?3:-3}%)`,offset:0.16,easing:'cubic-bezier(.55,0,.2,1)'},{transform:`translateY(${off})`}],900,'ease-out',()=>cv.remove());
  if(follow)for(const el of follow)uiAnim(el,[{translate:`0 ${dir<0?78:-78}vh`},{translate:`0 ${dir<0?80:-80}vh`,offset:0.16,easing:'cubic-bezier(.45,0,.15,1)'},{translate:`0 ${dir<0?-1.6:1.6}vh`,offset:0.88,easing:'ease-out'},{translate:'0 0'}],1000,'ease-out');whooshSnd();}
// ---------- START: the camera dives at the Earth, through the clouds, down to Antarctica ----------
const ZOOMW=(()=>{const d=document.createElement('div');d.id='zoomW';document.body.appendChild(d);return d;})();
MENU.onZoom=k=>{const w=Math.max(0,Math.min(1,(k-0.87)/0.12));ZOOMW.style.opacity=(w*w*(3-2*w)).toFixed(3);};
function earthDive(then){if(reduce){then();return;}if(MENU.diving)return;MENU.diving=true;const m=$('menu');m.classList.add('dive');diveSnd();
  // the title flies past you, the buttons drop away
  uiAnim($('mHead'),[{transform:'none',opacity:1},{transform:'scale(.96)',opacity:1,offset:0.2},{transform:'scale(3.4)',opacity:0}],1150,'cubic-bezier(.6,0,.8,.4)',()=>{if(MENU.diving)$('mHead').style.opacity=0;});
  for(const el of[$('mList'),$('mBrand'),$('mHint'),$('mVer')])if(el)uiAnim(el,[{translate:'0 0',opacity:1},{translate:'0 70vh',opacity:0}],620,'cubic-bezier(.5,0,.8,.4)',()=>{if(MENU.diving)el.style.opacity=0;});
  UI.hold=0;
  MENU.zoomTo(1,2.5,()=>{MENU.diving=false;m.classList.remove('dive');for(const el of[$('mHead'),$('mList'),$('mBrand'),$('mHint'),$('mVer')])if(el)el.style.opacity='';then();MENU.zoomTo(0,0);
    // out of the clouds: the region cards come up at you, or you drop down to your voyager
    if(stage==='menu'&&RG.open){const c=document.querySelector('.rgCard.cur');if(c)uiAnim(c,[{transform:'scale(.12) rotate(-5deg)'},{transform:'scale(1.07) rotate(1deg)',offset:0.72},{transform:'none'}],820,'cubic-bezier(.2,.7,.3,1)');}else landing();
    ZOOMW.style.opacity='';uiAnim(ZOOMW,[{opacity:1},{opacity:0}],620,'ease-out');});}
// CONTINUE: the dive goes on, from high above the valley down to where you are standing
function landing(){if(reduce||cut||stage!=='play'||chapter!=='free'||curRoom||roomAt(player.position.x,player.position.z)||dOpen)return;const p=player.position.clone();camMode='cut';inputLock=true;bars(true);
  const f=fwdOf(camYaw),A=new THREE.Vector3(p.x-f.x*34,p.y+92,p.z-f.z*34),B=backCamPos(p,f,VIEW.pitch).clone(),L=backLook(p,f,VIEW.pitch).clone();camCut.pos.copy(A);camCut.look.copy(p);camCut.fov=60;
  runCut([{dur:2.6,update(t){const k=1-Math.pow(1-Math.min(1,t/2.5),2.6);camCut.pos.lerpVectors(A,B,k);camCut.pos.y=Math.max(camCut.pos.y,groundY(camCut.pos.x,camCut.pos.z)+1.4);camCut.look.lerpVectors(p,L,k);camCut.roll=0.5*(1-k)*(1-k);camCut.fov=60-6*k;}}],()=>{bars(false);camMode='chase';camPos.copy(B);inputLock=false;});}
// ---------- the sounds of the moves ----------
function noiseHit(t,f,q,v,d,type){const b=AMB.buf||(AMB.buf=(()=>{const n=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),x=n.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;return n;})()),s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(fl).connect(g).connect(acOut());s.start(t,Math.random()*0.8);s.stop(t+d+0.02);}
function chainSnd(){if(!ac)return;try{const t=ac.currentTime;for(let i=0;i<9;i++)noiseHit(t+i*0.042+Math.random()*0.014,3300+Math.random()*2400,9,0.10,0.05);}catch(e){}}
function thudSnd(){if(!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(58,t+0.13);g.gain.setValueAtTime(0.26,t);g.gain.exponentialRampToValueAtTime(0.0006,t+0.2);o.connect(g).connect(acOut());o.start(t);o.stop(t+0.22);noiseHit(t,480,0.8,0.12,0.08);chainSnd();}catch(e){}}
// the wheel's ratchet
function whirSnd(open){if(!ac)return;try{const t=ac.currentTime,n=open?11:7;for(let i=0;i<n;i++){const k=i/n;noiseHit(t+(open?0.55*Math.pow(k,1.5):0.34*k),1500+(open?k:1-k)*1500,5,0.075,0.028);}}catch(e){}}
function diveSnd(){if(!ac)return;try{const t=ac.currentTime,s=ac.createBufferSource();noiseHit(t,300,0.5,0.0002,0.01);s.buffer=AMB.buf;s.loop=true;const f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.Q.value=0.9;f.frequency.setValueAtTime(180,t);f.frequency.exponentialRampToValueAtTime(2600,t+2.3);f.frequency.exponentialRampToValueAtTime(300,t+3.3);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.20,t+2.2);g.gain.exponentialRampToValueAtTime(0.0001,t+3.4);s.connect(f).connect(g).connect(acOut());s.start(t);s.stop(t+3.5);}catch(e){}}
// ---------- every frame ----------
const RDYM={t:0,n:{}},RDY={fin:()=>invCount('net')>0,bram:()=>invCount('plank')>=3,nora:()=>invCount('fish')>0};
// a gold ? over a penguin once you have what they asked for
function readyMarks(dt){RDYM.t-=dt;if(RDYM.t>0||chapter!=='free')return;RDYM.t=0.4;for(const k in RDY){const o=NPC[k];if(!o)continue;const on=T(k).state==='active'&&RDY[k]();if(on&&!RDYM.n[k]){swapMark(o,'?','#ffcf3a');RDYM.n[k]=o.mark;}else if(!on&&RDYM.n[k]){if(o.mark===RDYM.n[k])swapMark(o,null);RDYM.n[k]=null;}}}
function hudTick(dt){readyMarks(dt);const play=stage==='play';if(HUD2.t>0&&play&&!dOpen&&!cut){HUD2.t-=dt;if(HUD2.t<=0)boardUp();}
  if(play)clockTick(dt);const free=play&&chapter==='free'&&!cut&&!dOpen&&!CL.on;HUD2.tab.hidden=!free;}
drawHotbar();boardDrop();
document.body.classList.toggle('lowgfx',LITE);   // low graphics: no blurred backgrounds behind the panels
// ======================================================================
// ADMIN BUTTONS (dev tools only). Every command is one short button; "Me" or "Everyone" picks who a message goes to.
// "Everyone" only works for the game's maker: the live room (Claude version) or the signed relay (website) refuses anybody else.
// ======================================================================
const ADM={fog:0,fogC:0,freeze:false,ghost:false,tag:null,all:false,spawn:[],fol:-1,cd:0,cdT:0,seen:0};
const FOGS=[['Off',0],['Light',1],['Thick',2],['Total',3]],FOGCS=[['White',0xffffff],['Pink',0xff9ed2],['Green',0x8dffb0],['Purple',0xb18cff],['Orange',0xffb070]],FOGD=[0,[30,190],[10,85],[3,30]];
// ---------- messages: a red alert board, a quiet notice, a countdown ----------
const ADMB=(()=>{const d=document.createElement('div');d.id='admB';d.hidden=true;d.setAttribute('role','alert');d.innerHTML='<i class="chn l"></i><i class="chn r"></i><b></b>';HUD2.mid.prepend(d);
  const c=document.createElement('div');c.id='admC';c.hidden=true;document.body.appendChild(c);return {d,b:d.querySelector('b'),c,t:0};})();
function bell(n){for(let i=0;i<n;i++)setTimeout(()=>{if(!ac)return;try{const t=ac.currentTime;for(const f of[988,1319]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0.09,t);g.gain.exponentialRampToValueAtTime(0.0006,t+0.5);o.connect(g).connect(acOut());o.start(t);o.stop(t+0.52);}}catch(e){}},i*420);}
function alertShow(t){ADMB.b.textContent=String(t).slice(0,80);ADMB.d.hidden=false;ADMB.d.classList.remove('in');void ADMB.d.offsetWidth;ADMB.d.classList.add('in');bell(3);clearTimeout(ADMB.t);ADMB.t=setTimeout(()=>ADMB.d.hidden=true,7000);}
function countShow(n){ADM.cd=Math.max(1,Math.min(600,n|0))+0.99;ADM.cdT=-1;}
const SAYT=['New update is out!','Thanks for playing!','Event in the town!','Look up at the sky!','Take a break!','Game over for today!'];
// what a message can do on anyone's screen: nothing outside this list
const SAYDO={alert:v=>alertShow(SAYT[v]||''),notice:v=>toast('From the TEF Station',SAYT[v]||'','feather'),count:v=>countShow(+v),fx:v=>{if(stage!=='play')return;
  if(v==='aurora'){DAY.t=760;WEA.force=null;WEA.k='clear';NIGHT.k=cycleK();WEA.aur=1;}else if(v==='storm'){WEA.k='storm';WEA.t=0;}else if(v==='disco'&&chapter==='free'){DISCO.cool=0;startDisco(cubs[0]);}}};
function admHear(kind,val){if(Object.prototype.hasOwnProperty.call(SAYDO,kind))SAYDO[kind](val);}
async function admSend(kind,val){if(!ADM.all){admHear(kind,val);return;}let ok=false;try{if(LIVE.room&&LIVE.admin){await LIVE.room.emit('reload',{to:'all',say:kind,val});ok=true;admHear(kind,val);}else if(relaySay){ok=await relaySay(kind,val);if(ok)admHear(kind,val);}}catch(e){}actionbar(ok?'Sent to everyone':'Could not send');}
const canAll=()=>!!(LIVE.room&&LIVE.admin)||!!(relaySay&&store.get('ev_rpriv'));
// ---------- things to put down ----------
function admPut(k){const p=player.position,f=fwdOf(player.rotation.y),x=p.x+f.x*2.6,z=p.z+f.z*2.6,y=standY(x,z);let g;
  if(k==='penguin'){g=blockPenguin(x,z,player.rotation.y+Math.PI,1).g;}
  else if(k==='clone'){g=player.clone(true);g.position.set(x,y,z);g.rotation.set(0,player.rotation.y+Math.PI,0);scene.add(g);}
  else{const B={snowman:[[1.1,1,1.1,0xf4f8fc,0,0.5,0],[0.85,0.8,0.85,0xffffff,0,1.35,0],[0.62,0.6,0.62,0xf4f8fc,0,2.0,0],[0.1,0.1,0.06,0x15161c,-0.14,2.08,0.32],[0.1,0.1,0.06,0x15161c,0.14,2.08,0.32],[0.1,0.1,0.34,0xf28c28,0,1.94,0.44],[0.72,0.08,0.72,0x26324d,0,2.33,0],[0.46,0.34,0.46,0x26324d,0,2.52,0],[0.95,0.16,0.95,0xe4572e,0,1.72,0]],
      lantern:[[0.16,2.2,0.16,0x5a3a22,0,1.1,0],[0.5,0.5,0.5,0xffd36b,0,2.4,0],[0.62,0.1,0.62,0x3e2715,0,2.7,0]],crate:[[1,1,1,0xa0703f,0,0.5,0],[1.04,0.14,1.04,0x6d4a28,0,0.1,0],[1.04,0.14,1.04,0x6d4a28,0,0.92,0]],
      flag:[[0.12,3.4,0.12,0x8a8f99,0,1.7,0],[1.3,0.8,0.05,0x15b3b5,0.7,2.9,0],[0.4,0.4,0.07,0xffffff,0.7,2.9,0]]}[k];if(!B)return;g=grp(scene,x,y,z);g.rotation.y=player.rotation.y+Math.PI;const m=mergeBoxes(B);g.add(m);}
  g.userData.noDev=true;ADM.spawn.push(g);if(ADM.spawn.length>40)scene.remove(ADM.spawn.shift());popSnd();puff(x,y+0.6,z,6,1);}
function admClear(){ADM.spawn.forEach(g=>scene.remove(g));ADM.spawn=[];ADM.fog=0;ADM.freeze=ADM.ghost=false;admTag(false);admFollow(-1);ADM.cd=0;ADMB.c.hidden=true;ADMB.d.hidden=true;if(DISCO.on)endDisco();WEA.force=null;actionbar('Cleared');}
function admTag(on){if(ADM.tag){player.remove(ADM.tag);ADM.tag=null;}if(!on)return;const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(10,14,40,.8)';x.fillRect(40,6,176,52);x.strokeStyle='#ffd94a';x.lineWidth=4;x.strokeRect(42,8,172,48);x.fillStyle='#ffd94a';x.font='700 34px "Pixelify Sans",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText('CREATOR',128,34);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(2.2,0.55,1);s.position.y=3.6;player.add(s);ADM.tag=s;}
// the camera follows somebody else for a while
const FOLS=()=>[['Elder',elder],['Fin',NPC.fin.g],['Bram',NPC.bram.g],['Nora',NPC.nora.g],['Chick',cubs[0].g]];
function admFollow(i){const was=ADM.fol;ADM.fol=i===was?-1:i;if(ADM.fol<0&&was>=0&&VIEW.mode==='free')setView('back');if(ADM.fol>=0&&VIEW.mode!=='free')setView('free');}
function admReset(){if(!confirm('Reset your pebbles, perks and bag?'))return;ECO.peb=0;ECO.perks={};ECO.buffs={};INV.fill(null);applyPerks();invAdd('rod');drawPeb();drawHotbar();saveGame();actionbar('Stats reset');}
function admQuest(){const a=QST.act[0];if(!a){const n=nextQuest();if(questsOpen()&&n)acceptQuest(n);else actionbar('No quest running');return;}const q=qById(a.id);if(aDone(a))finishQuest(q);else advanceQuest(q);}
// ---------- the buttons: [label, what it does, is it on?] ----------
const ADMC={
  give50:['+50',()=>addPeb(50)],give500:['+500',()=>addPeb(500)],take50:['-50',()=>addPeb(-50)],
  items:['All items',()=>{for(const k in ITEMS)if(!invCount(k))invAdd(k);actionbar('Bag filled');}],perks:['All perks',()=>{for(const k in PERKS)ECO.perks[k]=true;applyPerks();drawHotbar();saveGame();actionbar('All perks on');}],reset:['Reset stats',admReset],
  save:['Save',()=>{saveGame();actionbar('Saved');}],load:['Load',()=>{location.reload();}],
  tasks:['Finish tasks',()=>{const q=QUIET;QUIET=true;TASKS.forEach(t=>{if(t.state!=='done'){t.state='done';t.got=t.need;}});QUIET=q;drawTasks();refreshObj();actionbar('Tasks done');}],quest:['Next quest step',admQuest],
  freeze:['Freeze',()=>{ADM.freeze=!ADM.freeze;},()=>ADM.freeze],ghost:['Invisible',()=>{ADM.ghost=!ADM.ghost;},()=>ADM.ghost],tag:['Creator tag',()=>admTag(!ADM.tag),()=>!!ADM.tag],clear:['Clear all',admClear],
  disco:['Disco',()=>{if(DISCO.on)endDisco();else{DISCO.cool=0;startDisco(cubs[0]);}},()=>DISCO.on],mute:['Mute',()=>{const m=SET.sfx>0;if(m)SET.was=[SET.sfx,SET.music,SET.voice];[SET.sfx,SET.music,SET.voice]=m?[0,0,0]:SET.was||[1,MUSIC0,1];saveSet();applySet();},()=>SET.sfx<=0]};
{const put=[['penguin','Penguin'],['clone','Clone me'],['snowman','Snowman'],['lantern','Lantern'],['crate','Crate'],['flag','Flag']];for(const [k,l] of put)ADMC['put_'+k]=[l,()=>admPut(k)];
  FOGS.forEach(([l],i)=>ADMC['fog_'+i]=[l,()=>{ADM.fog=i;},()=>ADM.fog===i]);FOGCS.forEach(([l],i)=>ADMC['fogc_'+i]=[l,()=>{ADM.fogC=i;if(!ADM.fog)ADM.fog=1;},()=>ADM.fog>0&&ADM.fogC===i]);
  SAYT.forEach((t,i)=>{ADMC['al_'+i]=[t,()=>admSend('alert',i)];ADMC['no_'+i]=[t,()=>admSend('notice',i)];});for(const n of[10,30,60])ADMC['cd_'+n]=[n+' s',()=>admSend('count',n)];
  for(const [k,l] of[['aurora','Southern lights'],['storm','Blizzard'],['disco','Disco']])ADMC['fx_'+k]=[l,()=>admSend('fx',k)];
  ['Elder','Fin','Bram','Nora','Chick'].forEach((l,i)=>ADMC['fol_'+i]=[l,()=>admFollow(i),()=>ADM.fol===i]);
  for(const [v,l] of[[0,'Off'],[0.5,'Half'],[1,'Full']])ADMC['vol_'+v]=[l,()=>{SET.sfx=SET.music=SET.voice=v;saveSet();applySet();},()=>SET.sfx===v];
  ADMC.me=['Me',()=>{ADM.all=false;},()=>!ADM.all];ADMC.all=['Everyone',()=>{if(!canAll()){actionbar('Set up "Reload everyone" first');return;}ADM.all=true;},()=>ADM.all];}
const admRow=ks=>'<div class="row">'+ks.map(k=>{const c=ADMC[k];return `<button type="button" class="chip" data-adm="${k}"${c[2]?` aria-pressed="${!!c[2]()}"`:''}>${esc(c[0])}</button>`;}).join('')+'</div>',admKeys=p=>Object.keys(ADMC).filter(k=>k.startsWith(p));
$('dev').addEventListener('click',e=>{const b=e.target.closest('button[data-adm]');if(!b)return;const k=b.dataset.adm,c=ADMC[k];if(!c)return;if(stage!=='play'&&!/^(vol_|mute|me$|all$|al_|no_)/.test(k)){toast('Start the game first','','feather');return;}c[1]();if(DEV.on&&!$('dev').hidden)drawDev();});
// ---------- every frame ----------
function adminTick(dt){if(ADM.fog>0&&!curRoom){const [n,f]=FOGD[ADM.fog];scene.fog.near=n;scene.fog.far=f;scene.fog.color.setHex(FOGCS[ADM.fogC][1]);if(NIGHT.k>0.5)scene.fog.color.multiplyScalar(0.45);scene.background.copy(scene.fog.color);SKYU.bot&&SKYU.bot.value.copy(scene.fog.color);}
  if(ADM.fol>=0&&VIEW.mode==='free'){const t=FOLS()[ADM.fol][1],f=VIEW.fc,a=t.rotation.y+Math.PI*0.86,w=new THREE.Vector3(t.position.x+Math.sin(a)*5,t.position.y+3.1,t.position.z+Math.cos(a)*5);f.pos.lerp(w,Math.min(1,dt*3));f.yaw=Math.atan2(t.position.x-f.pos.x,t.position.z-f.pos.z);f.pitch=0.24;}else if(ADM.fol>=0)ADM.fol=-1;
  if(ADM.cd>0){ADM.cd-=dt;const n=Math.floor(ADM.cd);if(n!==ADM.cdT){ADM.cdT=n;const c=ADMB.c;c.hidden=false;c.textContent=n>0?n:'GO!';c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');if(n<=5)bell(1);}if(ADM.cd<=0)setTimeout(()=>{if(ADM.cd<=0)ADMB.c.hidden=true;},900);}}
// ====================================================================
// MATHS MUSIC: there are no music files. Every tune is a set of functions, worked out into sound on the player's own device.
//   x = time in beats, y = pitch. A gap in the graph is silence. A steep drop y = -16 + 24*exp(-6u) is a drum.
//   A chord is its notes swapped 24 times a beat. (Way of thinking: the "maths functions you can hear" videos. The tunes are MocaCad's own game's.)
// mathsSound() is one closed box: it runs in a worker so the game never stutters, and it gives back a loop with no seam.
// ====================================================================
function mathsSound(kind,name,SR){
  const PI2=Math.PI*2,{sin,cos,tan,exp,abs,floor,round,tanh,sqrt,pow,min,max,log}=Math,mod=(a,b)=>a-b*floor(a/b),hz=m=>440*pow(2,(m-69)/12);
  let seed=0;const rnd=()=>{const v=sin(++seed*12.9898)*43758.5453;return (v-floor(v))*2-1;};   // the maths "random": the fraction part of a huge sine
  const SC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],lyd:[0,2,4,6,7,9,11],pent:[0,2,4,7,9],mpent:[0,3,5,7,10],phr:[0,1,3,5,7,8,10],har:[0,2,3,5,7,8,11]};
  let N=1,L,R,SL,SRv,B=1,TR=[];   // loop length in samples, left and right, what goes to the room, seconds in a beat
  const add=(i,v,l,r,w)=>{i%=N;L[i]+=v*l;R[i]+=v*r;SL[i]+=v*l*w;SRv[i]+=v*r*w;};
  const pan=p=>[cos((p+1)*Math.PI/4)*1.3,sin((p+1)*Math.PI/4)*1.3];
  // a struck note: each overtone is one line of maths that rings and dies by itself, s = 2r*cos(w)*s1 - r*r*s2
  function struck(P,beat,dur,m,g,p,w,tail=0.35,atk=0.004){const i0=round(beat*B*SR),[l,r]=pan(p),hold=dur*B,n=floor((hold+tail)*SR),k=pow(hz(m)/262,0.45),rel=exp(-1/(SR*tail/4)),n0=floor(hold*SR),at=floor(SR*atk);const S=P.filter(q=>q[0]*hz(m)<SR*0.45).map(([o,a,d])=>{const W=PI2*o*hz(m)/SR,rr=exp(-d*k/SR);return [2*rr*cos(W),rr*rr,sin(W)*a*rr,0];});
    let e=1;for(let i=0;i<n;i++){let v=0;for(const s of S){const y=s[2];v+=y;s[2]=s[0]*y-s[1]*s[3];s[3]=y;}if(i>n0)e*=rel;add(i0+i,v*g*e*(i<at?i/at:1)*(i>n-200?(n-i)/200:1),l,r,w);}}
  const PIANO=[[1,1,1.5],[2,.42,2.4],[3,.17,3.9],[4,.08,5.6],[5.02,.04,8]],KALIMBA=[[1,1,4.2],[3,.16,9],[4.2,.10,15],[2,.12,6]],FELT=[[1,.62,1.15],[1.0022,.42,.8],[2,.30,2.1],[3,.10,3.6],[4,.035,5.5]],GLASS=[[1,1,2.4],[2.003,.16,3.6],[4,.07,8]],SNAP=[[1,1,6],[2,.46,8],[3,.30,10],[4,.17,13],[5,.09,16]],BELL=[[1,1,1.0],[2.76,.34,2.1],[5.4,.13,3.6],[2,.14,1.6]],BASS=[[1,1,1.1],[2,.4,2.2],[3,.16,4]];
  // a sung or chip note: the pitch falls onto the note from 2.5 semitones above, 2.5*exp(-18t), then a slow vibrato
  function tone(beat,dur,m,g,p,w,o={}){const i0=round(beat*B*SR),[l,r]=pan(p),n=floor((dur*B+0.09)*SR),n0=dur*B*SR,sc=o.scoop??2.5,vb=o.vib??0.16,dr=o.drive??2.2,fl=o.flute;let th=0,e=0;const a=1/(SR*(o.at||0.005)),rl=exp(-1/(SR*0.02));
    for(let i=0;i<n;i++){const t=i/SR,y=m+sc*exp(-18*t)+vb*sin(PI2*5.4*t)*min(1,max(0,t*3-0.5));th+=PI2*hz(y)/SR;e=i<n0?min(1,e+a)*(1-(o.fade||0.35)/SR):e*rl;const s=sin(th);add(i0+i,(fl?s+0.2*sin(2*th)+0.05*sin(3*th):tanh(dr*s)*0.8)*g*e*(i>n-60?(n-i)/60:1),l,r,w);}}
  function pad(beat,dur,ms,g,w,br=0.22){const i0=round(beat*B*SR),A=min(0.9,dur*B*0.3),D=0.9,n=floor((dur*B+D)*SR);ms.forEach((m,q)=>{for(const [dt,p] of[[1.0028,-.6],[0.9972,.6]]){const [l,r]=pan(p),W=PI2*hz(m)*dt/SR,c1=2*cos(W),c2=2*cos(2*W);let a=sin(q*1.7),b=sin(q*1.7-W),c=0,d=-sin(2*W);
      for(let i=0;i<n;i++){const y=c1*a-b;b=a;a=y;const z=c2*c-d;d=c;c=z;const t=i/SR,e=t<A?t/A:t>dur*B?max(0,1-(t-dur*B)/D):1;add(i0+i,(y+br*z)*g*e*e*(1+0.18*sin(t*1.9+q)),l,r,w);}}});}
  // chords as one line that jumps between its notes 24 times a beat
  function flick(beat,dur,ms,g,p,w,rate=24){const i0=round(beat*B*SR),[l,r]=pan(p),n=floor(dur*B*SR);let th=0,f=0;for(let i=0;i<n;i++){const t=i/SR,m=ms[floor(t/B*rate)%ms.length];f+=(hz(m)-f)*(i?0.02:1);th+=PI2*f/SR;add(i0+i,tanh(1.7*sin(th))*g*min(1,i/(SR*0.004))*min(1,(n-i)/(SR*0.012))*exp(-t*1.6),l,r,w);}}
  function curve(beat,dur,fy,g,p,w,o={}){const i0=round(beat*B*SR),[l,r]=pan(p),n=floor(dur*B*SR);let th=0,f=0;for(let i=0;i<n;i++){const u=i/n;if(i%16===0){const y=fy(u*dur);f=y===null?0:hz(max(24,min(100,y)));}th+=PI2*f/SR;const s=sin(th);add(i0+i,f?(o.drive?tanh(o.drive*s)*0.8:s+0.22*sin(2*th))*g*min(1,u*(o.a||12))*min(1,(1-u)*(o.r||8)):0,l,r,w);}}
  // drums: y = -16 + 24*exp(-6u), and the random function for the skins
  // a held sound made of n waves on top of each other: sin(x) + sin(2x)/2 + sin(3x)/3 + ... n = 1 is a pure hum, and every wave more makes it brighter
  function waves(beat,dur,m,n,g,p,w){const i0=round(beat*B*SR),[l,r]=pan(p),A=min(.7,dur*B*.25),E=.8,len=floor((dur*B+E)*SR),f=hz(m)/SR,k=min(n,floor(.42/f)),W=Array.from({length:k+1},(_,h)=>1/pow(h+1,1.15));let th=sin(m)*.5;for(let i=0;i<len;i++){const t=i/SR;th+=f*(1+.0016*sin(PI2*4.7*t+m));const s1=sin(PI2*th),c2=2*cos(PI2*th);let v=s1,a=s1,q=0;for(let h=1;h<k;h++){const y=c2*a-q;q=a;a=y;v+=y*W[h];}const e=t<A?t/A:t>dur*B?1-(t-dur*B)/E:1;add(i0+i,v*g*e*e*(3-2*e),l,r,w);}}
  // fat chords for dancing: two voices a little apart, n waves each, that duck away on every beat: 1 - exp(-6 mod(x, 1))
  function pump(beat,dur,ms,n,g,w,depth=1){const i0=round(beat*B*SR),len=floor(dur*B*SR),W=Array.from({length:n+1},(_,h)=>1/pow(h+1,1.05));ms.forEach((m,q)=>{for(const [dt,p] of[[1.0042,-.7],[.9958,.7]]){const [l,r]=pan(p),f=hz(m)*dt/SR,k=min(n,floor(.42/f));let th=sin(q*2.1+dt*900);for(let i=0;i<len;i++){th+=f;const s1=sin(PI2*th),c2=2*cos(PI2*th);let v=s1,a=s1,z=0;for(let h=1;h<k;h++){const y=c2*a-z;z=a;a=y;v+=y*W[h];}const x=mod(beat+i/SR/B,1);add(i0+i,v*g*(1-depth*exp(-6*x))*min(1,i/200)*min(1,(len-i)/400),l,r,w);}}});}
  function clap(beat,g=.3){const i0=round(beat*B*SR),n=floor(.2*SR);let a=0,b=0;for(let i=0;i<n;i++){const t=i/SR,x=rnd();a+=(x-a)*.5;b+=(a-b)*.12;const e=t<.024?(mod(t,.012)<.006?1:.35):exp(-(t-.024)*21);add(i0+i,(a-b)*e*g,1,.9,.22);}}
  function kick(beat,g=0.5){const i0=round(beat*B*SR),n=floor(0.3*SR);let th=0;for(let i=0;i<n;i++){const t=i/SR;th+=PI2*(46+170*exp(-t*32))/SR;add(i0+i,sin(th)*g*exp(-t*12)*min(1,i/40),.92,.92,0.04);}}
  function snare(beat,g=0.2){const i0=round(beat*B*SR),n=floor(0.18*SR);let lp=0;for(let i=0;i<n;i++){const t=i/SR,x=rnd();lp+=(x-lp)*0.45;add(i0+i,((x-lp)*0.75*exp(-t*24)+sin(PI2*185*t)*0.5*exp(-t*32))*g,.95,.85,0.2);}}
  function hat(beat,g=0.07,op=0){const i0=round(beat*B*SR),n=floor((op?0.14:0.045)*SR);let a=0,b=0;for(let i=0;i<n;i++){const x=rnd(),y=x-a;a=x;const z=y-b;b=y;add(i0+i,z*0.4*g*exp(-i/SR*(op?22:80)),.6,1,0.05);}}
  function tom(beat,m,g=0.32){const i0=round(beat*B*SR),n=floor(0.42*SR);let th=0;for(let i=0;i<n;i++){const t=i/SR;th+=PI2*hz(m+9*exp(-t*20))/SR;add(i0+i,sin(th)*g*exp(-t*8)*min(1,i/40),.95,.95,0.3);}}
  function wind(beat,dur,g){const i0=round(beat*B*SR),n=floor(dur*B*SR);let a=0,b=0;for(let i=0;i<n;i++){const u=i/n,c=0.02+0.05*pow(sin(Math.PI*u),2);a+=(rnd()-a)*c;b+=(a-b)*c;add(i0+i,b*g*8*pow(sin(Math.PI*u),2),.9+.3*cos(u*7),.9-.3*cos(u*7),0.2);}}
  // ----- the film orchestra -----
  // one wave drawn once and read again and again: W(x) = sum of sin(2 pi h x) / h^p for h = 1 ... n
  const WT={},wave=(n,p)=>WT[n+'|'+p]||(WT[n+'|'+p]=(()=>{const a=new Float32Array(2050);for(let h=1;h<=n;h++)for(let i=0;i<2050;i++)a[i]+=sin(PI2*h*i/2048)/pow(h,p);return a;})()),rd=(a,x)=>{const q=(x-floor(x))*2048,i=q|0;return a[i]+(a[i+1]-a[i])*(q-i);};
  // strings: three players a hair apart. at: how slowly the bow starts, sw: grows through the note, tr: a shivering bow (times a second), n: how bright
  function str(beat,dur,m,g,p,w,o={}){const at=o.at??.10,rl=o.rel??.30,sw=o.sw||0,tr=o.tr||0,i0=round(beat*B*SR),D=dur*B,len=floor((D+rl)*SR);[[1.0034,-.4],[1,0],[.9963,.4]].forEach(([dt,dp],q)=>{const [l,r]=pan(max(-1,min(1,p+dp))),f=hz(m)*dt/SR,T=wave(max(1,min(o.n||8,floor(.42/f))),1.2);let th=mod(m*.37+q*.31,1);
      for(let i=0;i<len;i++){const t=i/SR;th+=f*(1+.0021*sin(PI2*(5+q*.27)*t+q*2)*min(1,t*1.4));let e=t<at?t/at:1;e*=e*(3-2*e);if(t>D){const z=1-(t-D)/rl;e*=z*z;}if(sw)e*=1-sw+sw*pow(min(1,t/D),2);if(tr)e*=.62+.38*sin(PI2*(tr+q*.4)*t);add(i0+i,rd(T,th)*g*e*.5,l,r,w);}});}
  // brass: quiet it is round, loud it shines. It opens up while it blows: (1 - b) W4 + b W14
  function brass(beat,dur,m,g,p,w,o={}){const at=o.at??.06,rl=o.rel??.22,i0=round(beat*B*SR),D=dur*B,len=floor((D+rl)*SR);for(const [dt,dp] of[[1.002,-.25],[.998,.25]]){const [l,r]=pan(max(-1,min(1,p+dp))),f=hz(m)*dt/SR,A=wave(max(1,min(4,floor(.42/f))),1.1),Z=wave(max(1,min(o.n||14,floor(.42/f))),.95);let th=mod(m*.21,1);
      for(let i=0;i<len;i++){const t=i/SR;th+=f*(1+.0016*sin(PI2*4.6*t)*min(1,t));let e=t<at?t/at:1;if(t>D){const z=1-(t-D)/rl;e*=z*z;}if(o.sw)e*=1-o.sw+o.sw*pow(min(1,t/D),2);const b=(o.b??.6)*e*(.55+.45*exp(-t*2.2));add(i0+i,tanh((rd(A,th)*(1-b)+rd(Z,th)*b)*1.15)*g*e*(.75+.25*exp(-t*3)),l,r,w);}}}
  // the big low hit: a pitch that falls, 14 exp(-9t), and rings
  function boom(beat,g=.8,m=33,len=2.4){const i0=round(beat*B*SR),n=floor(len*SR);let th=0,a=0,b=0;for(let i=0;i<n;i++){const t=i/SR;th+=PI2*hz(m+14*exp(-t*9))/SR;a+=(rnd()-a)*.05;b+=(a-b)*.05;add(i0+i,(tanh(1.9*sin(th))*exp(-t*1.9)*.62+b*7*exp(-t*7))*g*min(1,i/60)*min(1,(n-i)/2000),.95,.95,.4);}}
  // air rushing in: the random function, louder and brighter with u^3
  function riser(beat,dur,g){const i0=round(beat*B*SR),n=floor(dur*B*SR);let a=0,b=0;for(let i=0;i<n;i++){const u=i/n,c=.03+.35*u*u,x=rnd();a+=(x-a)*c;b+=(a-b)*c*.35;add(i0+i,(a-b)*g*u*u*u*min(1,(n-i)/500),.9,1,.35);}}
  function tick(beat,g,m=91){const i0=round(beat*B*SR),n=floor(.05*SR);for(let i=0;i<n;i++){const t=i/SR;add(i0+i,(sin(PI2*hz(m)*t)+.5*sin(PI2*hz(m)*2.76*t))*g*exp(-t*95),.8,1,.25);}}
  const parse=s=>s.replace(/\|/g,' ').trim().split(/\s+/);   // numbers are steps of the scale, a dot holds, a dash is a rest
  // walks a line of numbers: gives beat, length, step
  function line(s,div,fn,from=0){const q=parse(s);for(let i=0;i<q.length;i++){if(q[i]==='.'||q[i]==='-')continue;let j=i+1;while(q[j]==='.')j++;fn(from+i/div,(j-i)/div,+q[i]);}}
  function song(T){B=60/T.bpm;N=round(T.beats*B*SR);L=new Float32Array(N);R=new Float32Array(N);SL=new Float32Array(N);SRv=new Float32Array(N);const s=SC[T.sc||'maj'],z=s.length,K=T.root,D=(d,o=0)=>K+12*o+12*floor(d/z)+s[mod(d,z)];
    // everything a tune draws goes on the graph too: [beat, length, pitch, which line, pitch at the end]
    const G=(i,b,d,m,e)=>{TR.push([b%T.beats,d,m,i,e??m]);};
    const bar=T.bar||4,ch=T.ch||[],c=b=>ch[floor(b/bar)%ch.length],tri=(d,q=3)=>Array.from({length:q},(_,i)=>d+2*i);
    T.play({D,G,bar,c,ch,tri,s,z});
    // the room: an echo three quarters of a beat behind, and four loops of different length that fill the gaps. Run twice, so the end flows into the start
    const out=[L,R],snd=[SL,SRv],sc=SR/44100;for(let k=0;k<2;k++){const x=snd[k],o=out[k],e=new Float32Array(max(1,round(B*0.75*SR))),C=[1116,1188,1277,1356,1491].map(v=>({b:new Float32Array(round((v+k*23)*sc)),i:0,l:0})),A=[556,225].map(v=>({b:new Float32Array(round((v+k*23)*sc)),i:0}));let ei=0,el=0;const fb=T.room?.[0]??0.8,wet=T.room?.[1]??0.35,ec=T.echo??0.25;
      for(let p=0;p<2;p++)for(let i=0;i<N;i++){const d=e[ei];el+=(d-el)*0.45;const inn=x[i]+el*0.42;e[ei]=inn;if(++ei>=e.length)ei=0;let v=0;const q=x[i]*0.7+d*ec;for(const h of C){const y=h.b[h.i];h.l+=(y-h.l)*0.62;h.b[h.i]=q+h.l*fb;if(++h.i>=h.b.length)h.i=0;v+=y;}v*=0.2;for(const h of A){const y=h.b[h.i],w=v+y*0.5;h.b[h.i]=w;v=y-w*0.5;if(++h.i>=h.b.length)h.i=0;}if(p)o[i]+=d*ec+v*wet;}}
    let e=0,q=0;const qa=PI2*220/SR;for(let i=0;i<N;i++){const v=(L[i]+R[i])/2;q+=(v-q)*qa;e+=(v-q)*(v-q);}const g=(T.vol||1)*0.078/sqrt(e/N+1e-12);   // as loud as a small speaker plays it: the deep bass does not count
    for(let i=0;i<N;i++){L[i]=tanh(L[i]*g*1.1)/1.1;R[i]=tanh(R[i]*g*1.1)/1.1;}
    return {L,R,beats:T.beats,bpm:T.bpm,notes:TR};}

  // ---------- the main theme. The menu plays it, the captain sails to it, the climb turns it to minor, and it comes home at the end ----------
  const A1='2 . . 4 7 . . . | 6 . 5 4 4 . . . | 5 . . 7 9 . 8 . | 8 . . . . . - - |',A2='2 . . 4 7 . . . | 6 . 5 4 4 . . . | 3 . . 4 5 . 7 . | 7 . . . . . - -',
    B1='9 . . 8 7 . 5 . | 6 . . 5 4 . . . | 5 . . 7 9 . 10 . | 11 . . 10 8 . . . | 9 . . 8 7 . 5 . | 6 . . 7 8 . . . | 7 . 5 . 3 . 5 . | 4 . . . 6 . 8 .';
  const TUNES={
    menu:{bpm:76,beats:64,root:50,ch:[0,4,5,3,0,4,3,0,5,2,3,4,5,2,3,4],room:[.84,.5],echo:.28,play({D,G,c,tri}){
      for(let k=0;k<128;k++){const x=k/2,d=c(x)+[0,2,4,7,9][abs(mod(k,8)-4)];struck(PIANO,x,.9,D(d,1),k%8===4?.13:.095,(mod(k,8)-4)/9,.5,.6);G(0,x,.45,D(d,1));}      // y = c(x) + p(|mod(2x, 8) - 4|), p = root, third, fifth, octave, tenth
      line(A1+A2+'|'+B1,2,(b,l,d)=>{struck(PIANO,b,l,D(d,1),.34,.12,.55,.7);struck(BELL,b,l,D(d,2),.045,.3,.8,.6);G(1,b,l,D(d,1));});
      for(let b=0;b<64;b+=4){const r=c(b);pad(b,4,tri(r).map(d=>D(d,0)),.040,.45);const lo=r===4?6-7:r;struck(BASS,b,2.6,D(lo,-1)<33?D(lo,0):D(lo,-1),.34,0,.1);struck(BASS,b+2.5,1.4,D(r+4,-1),.18,0,.1);G(2,b,2.6,D(lo,-1)<33?D(lo,0):D(lo,-1));}}},
    sea:{bpm:138,beats:96,bar:3,root:55,ch:[0,4,5,3,0,4,4,0,0,4,5,3,0,4,4,0,3,0,4,0,3,0,1,4,0,4,5,3,0,4,4,0],room:[.76,.3],echo:.1,play({D,G,c,tri}){
      const A='2 . . 4 7 . | 6 . 5 . 4 . | 5 . . 7 9 . | 8 . . . . . | 2 . . 4 7 . | 6 . 5 . 4 . | ',m=A+'6 . 5 . 6 . | 7 . . . . -',n=A+'8 . 7 . 6 . | 7 . . . . -';
      line(m+'|'+n+'| 5 . 7 . 5 . | 4 . 2 . 4 . | 6 . 4 . 6 . | 7 . 4 . 2 . | 5 . 7 . 9 . | 7 . 4 . 7 . | 8 . 7 . 5 . | 6 . . . . - |'+n,2,(b,l,d)=>{tone(b,l*.92,D(d,1),.15,-.1,.3,{flute:1,scoop:1.2,vib:.22,at:.02});tone(b,l*.92,D(d,0),.05,.25,.25,{drive:1.3,scoop:1.2,vib:.2,at:.02});G(1,b,l,D(d,1));});
      for(let b=0;b<96;b+=3){const r=c(b),lo=D(r,-1)<40?D(r,0):D(r,-1);struck(BASS,b,1.2,lo,.42,0,.08);G(2,b,1,lo);for(const o of[1,2]){flick(b+o,.42,tri(r).map(d=>D(d,0)),.075,.2,.25);G(0,b+o,.4,D(r+2,0));hat(b+o,.05);}}}},   // oom-pah-pah: mod(x, 3)
    valley:{bpm:84,beats:64,root:55,sc:'pent',room:[.84,.45],echo:.3,vol:.85,play({D,G}){
      const n=x=>round(3*sin(Math.PI*x/8)+2*sin(3*Math.PI*x/8)+1.6*cos(Math.PI*x/32));                                                                         // y = P(round(3 sin(pi x/8) + 2 sin(3 pi x/8) + 1.6 cos(pi x/32)))
      for(let k=0;k<256;k++){const x=k/4;if(mod(5*k,16)<5&&!(mod(x,32)>28)){struck(KALIMBA,x,1.2,D(n(x)+3,1),.26,.35*sin(x),.5,.5);G(1,x,.5,D(n(x)+3,1));}}                 // a note only where mod(5k, 16) < 5
      const R=[0,0,3,3,1,1,2,2,0,0,4,4,2,2,3,3];for(let b=0;b<64;b+=4){const r=[0,9,5,7,2][R[b/4]]+43,m=[0,7,12,16].map(v=>r+12+(R[b/4]===1&&v===16?15:R[b/4]===4&&v===16?15:v));pad(b,4,m,.034,.4);struck(PIANO,b,2.4,r,.22,-.1,.3,.8);struck(PIANO,b+1.5,2,r+12,.11,.1,.3,.8);struck(PIANO,b+3,1.5,r+7,.10,.2,.3,.8);G(2,b,2.4,r);G(0,b+1.5,1,r+12);G(0,b+3,1,r+7);}
      for(let k=0;k<128;k++)if(k%2)hat(k/2,.018);}},
    night:{bpm:56,beats:48,root:51,room:[.9,.75],echo:.35,vol:.8,ch:[0,0,5,5,3,3,4,4,0,2,3,4],play({D,G,c,tri}){
      const H=[0,0,5,5,3,3,4,4,0,2,3,4];for(let i=0;i<12;i++){if(i%2&&i<8)continue;const l=i<8?8:4,r=H[i];pad(i*4,l,[...tri(r,4).map(d=>D(d,0)),D(r+8,0)],.034,.6,.16);const lo=D(r,-1);struck(BASS,i*4,l*.8,lo<34?lo+12:lo,.26,0,.15,1.5);G(2,i*4,l*.8,lo<34?lo+12:lo);}
      const q=x=>H[floor(x/4)%12];for(let k=0;k<96;k++){const x=k/2;if(mod(3*k,8)<3){const h=q(x),e=mod(round(2.6+2.4*sin(x*0.9)+cos(x*2.3)),5),d=h+2*(h===2&&e===4?3:e);struck(BELL,x,2.5,D(d,1),.115,.6*sin(x*1.3),.8,1.4);G(1,x,.6,D(d,1));}}                           // bells where mod(3k, 8) < 3
      for(let i=0;i<12;i+=2){const a=D(H[i]+4,1),b=D(H[(i+2)%12]+4,1);curve(i*4,8,x=>a+(b-a)*(.5+.5*tanh((x-6.4)*1.6))+.22*sin(x*4.6),.034,.3*cos(i),.9,{a:3,r:4});G(3,i*4,8,a,b);}}},                                               // the southern light: y slides, a + (b - a)(1 + tanh(x))/2
    market:{bpm:116,beats:64,root:60,room:[.7,.22],echo:.12,ch:[0,4,0,4,3,0,4,0,5,2,3,0,1,4,0,0],play({D,G,c,tri}){
      line('4 - 4 5 4 2 0 - | 1 - 3 - 4 . . - | 4 - 4 5 7 5 4 2 | 3 - 1 - 4 . . - | 5 - 5 7 5 3 5 - | 4 - 4 5 4 2 4 - | 3 2 1 - 4 3 1 - | 0 - 2 - 0 . - - | 9 - 7 - 5 7 9 - | 8 - 6 - 4 6 8 - | 7 - 5 - 3 5 7 - | 4 5 4 2 0 - - - | 3 - 5 - 8 . 7 5 | 6 - 4 - 8 . 6 4 | 7 - 4 - 2 4 7 - | 7 . . - - - 4 -',2,(b,l,d)=>{const sw=b%1?.12:0;tone(b+sw,l*.8,D(d,0),.15,.1,.25,{drive:2.4});struck(KALIMBA,b+sw,l,D(d,1),.10,-.2,.3,.3);G(1,b+sw,l*.8,D(d,0));});
      for(let b=0;b<64;b++){const r=c(b),lo=D(r+(b%2?4:0),-2);struck(BASS,b,.7,lo<36?lo+12:lo,.28,0,.05);G(2,b,.6,lo<36?lo+12:lo);flick(b+.56,.3,tri(r).map(d=>D(d,-1)),.085,-.35,.2);G(0,b+.56,.3,D(r+2,-1));hat(b+.56,.10);if(b%2)snare(b,.07);if(b%4===0)kick(b,.28);}}},
    // a slow piano in an empty valley. Every note lands a hair late and a little softer or louder, t = x + 0.02(1 + sin(7x)), so it sounds played, not typed
    steps:{bpm:70,beats:96,root:53,room:[.9,.7],echo:.22,vol:.85,ch:[0,2,3,3,5,4,3,4,0,2,3,3,5,4,3,4,3,4,2,5,1,3,0,4],play({D,G,c,tri}){
      const late=x=>x+.02*(1+sin(7*x)),soft=x=>.82+.18*sin(x*2.3+1),low=(d)=>{const m=D(d,-1);return m<41?m+12:m;};
      const hand=[[0,0],[1.5,4],[2.5,7],[3.5,9]];for(let b=0;b<96;b+=4){const r=c(b),n=low(r);hand.forEach(([o,d],i)=>{if(b<32&&i===3)return;const m=i?D(r+d,n>D(r,-1)?0:-1):n;struck(FELT,late(b+o),4-o,m,(i?.17:.27)*soft(b+o),-.25+i*.12,.5,1.8,.010);G(i?0:2,b+o,i?1:2.5,m);});}
      const M='- - 2 . 4 . 7 . | 6 . . . 4 . . . | 5 . 4 . 2 . . . | 0 . . . . . - - | - - 4 . 7 . 9 . | 8 . . . 6 . . . | 7 . 5 . 4 . . . | 4 . . . . . - - | '
        +'- - 2 . 4 . 7 . | 6 . . 4 . . 8 . | 9 . 7 . 5 . 4 . | 7 . . . . . - - | - - 4 . 7 . 9 . | 11 . . . 8 . 6 . | 7 . 9 . 11 . 9 . | 8 . . . . . . . | '
        +'9 . . . 12 . 11 . | 11 . . . 8 . 6 . | 8 . 9 . 11 . 8 . | 9 . . . 7 . . . | 8 . 7 . 5 . 3 . | 5 . . . 7 . 5 . | 4 . . . 2 . . . | 1 . . . . . - -';
      line(M,2,(b,l,d)=>{struck(FELT,late(b),l+1,D(d,1),.34*soft(b*1.7),.14,.6,2,.009);if(b>=64)struck(FELT,late(b),l+1,D(d,0),.13,-.05,.5,2,.010);G(1,b,l,D(d,1));});
      for(let b=32;b<96;b+=4){const k=pow(sin(Math.PI*(b-28)/72),1.2);pad(b,4,[...tri(c(b)).map(d=>D(d,0)),D(c(b)+4,1)],.052*k,.6,.14);}                                                                    // the air fills up and empties again: sin(pi x)
      for(let k=0;k<64;k++){const x=32+k;if(mod(5*k,8)<2){const d=c(x)+2*mod(3*k,4);struck(BELL,x+.5,2,D(d,2),.038*sin(Math.PI*(x-30)/68),.7*sin(k),1,1.6,.006);G(3,x+.5,.4,D(d,2));}}}},
    // two lines on the same chord: one counts to five, the other to three. They only line up again every seven and a half beats
    stars:{bpm:96,beats:128,root:54,sc:'dor',room:[.86,.5],echo:.42,vol:.95,ch:[0,0,3,3,6,6,2,4,0,0,3,3,6,6,2,4,2,6,0,3,2,6,4,4,0,0,3,3,6,6,2,4],play({D,G,c,tri}){
      const up=(x,a,b,q)=>max(0,min(1,(x-a)/q,(b-x)/q)),A=[0,4,7,9,11],B3=[2,7,4];
      for(let k=0;k<512;k++){const x=k/4,d=c(x)+A[mod(k,5)],v=.115+.035*sin(Math.PI*x/16);struck(GLASS,x,.6,D(d,0),v*(k%5?1:1.25),-.45+.12*mod(k,5),.5,.7,.007);G(0,x,.22,D(d,0));                                                           // y1 = c(mod(4x, 5))
        const w=up(x,28,124,8);if(w>0&&k%2===0){const e=c(x)+B3[mod(k/2,3)];struck(KALIMBA,x,.8,D(e,1),.15*w,.5*cos(k*.7),.6,.5,.005);G(3,x,.3,D(e,1));}}                                                                                                                                  // y2 = c(mod(2x, 3))
      for(let b=0;b<128;b+=4){const r=c(b),q=.6+.4*sin(Math.PI*b/128);pad(b,4,[...tri(r).map(d=>D(d,0)),D(r+6,0)],.040*q,.6,.2);const lo=D(r,-2)<37?D(r,-1):D(r,-2),w=up(b+1,32,122,1);if(w)for(const [o,l,g] of[[0,1.4,.34],[1.5,.9,.24],[2.75,1,.26]]){struck(BASS,b+o,l,lo+(o===2.75&&b%8?12:0),g,0,.08,.2,.008);G(2,b+o,l,lo+(o===2.75&&b%8?12:0));}}
      line('4 . . . 6 . 4 . | 3 . . . 1 . . . | 2 . . . 4 . 7 . | 5 . . . . . - - | 4 . . . 6 . 8 . | 8 . 6 . 3 . . . | 4 . . . 6 . . . | 8 . . . . . - -',2,(b,l,d)=>{tone(b,l*.98,D(d,1),.115,-.1,.7,{flute:1,scoop:.8,vib:.2,at:.07});struck(FELT,b,l+1,D(d,1),.15,.2,.6,1.4,.008);G(1,b,l,D(d,1));},64);
      line('- - - - 7 . 4 . | 5 . . . . . - - | - - - - 9 . 7 . | 7 . . . . . - - | - - - - 8 . 6 . | 10 . . . . . - - | - - - - 8 . 6 . | 6 . . . 8 . - -',2,(b,l,d)=>{struck(BELL,b,l+1,D(d,1),.11,.25,.8,1.6,.006);G(1,b,l,D(d,1));},32);
      for(const [b,a,e] of[[96,7,9],[104,9,10],[112,8,6]])curve(b,8,x=>D(a,1)+(D(e,1)-D(a,1))*(.5+.5*tanh((x-5)*1.4))+.2*sin(x*4.4),.045,.2*cos(b),.9,{a:3,r:4});
      for(let k=0;k<384;k++){const x=32+k/4,w=up(x,48,112,6);if(!w)continue;if(k%16===0||k%16===10)kick(x,.30*w);if(k%16===8)snare(x,.07*w);if(mod(5*k,16)<6)hat(x,.045*w);}}},
    // running after the chicks. The beat is uneven on purpose: 3 + 3 + 2, a push wherever mod(3k, 8) < 3
    run:{bpm:126,beats:96,root:51,room:[.8,.36],echo:.2,vol:.95,ch:[0,0,4,4,1,1,3,3,0,0,4,4,5,5,3,4,5,5,2,2,3,3,1,4],play({D,G,c,tri}){
      const T=[0,4,2,7,4,9,7];for(let k=0;k<384;k++){const x=k/4,g=.6+.4*sin(Math.PI*x/96);if(mod(5*k,8)>4)continue;const d=c(x)+T[mod(k,7)],a=mod(3*mod(k,8),8)<3;struck(SNAP,x,.3,D(d,0),(a?.17:.10)*g,-.4+.8*mod(k,2),.3,.12,.003);if(x>=32)struck(SNAP,x,.3,D(d,1),(a?.075:.045)*g,.4-.8*mod(k,2),.4,.12,.003);G(0,x,.2,D(d,0));}
      for(let b=0;b<96;b+=4){const r=c(b),lo=D(r,-1)<41?D(r,0)-(D(r,0)>52?12:0):D(r,-1),q=.55+.45*sin(Math.PI*(b+6)/108);for(const [o,l] of[[0,1.4],[1.5,1.4],[3,.9]]){struck(BASS,b+o,l,lo,.30*q,0,.08,.2,.005);G(2,b+o,l,lo);}pad(b,4,[...tri(r).map(d=>D(d,0)),D(r+4,1)],.050*q,.5,.3);
        if(b>=16){kick(b,.36*q);kick(b+1.5,.24*q);kick(b+3,.28*q);}if(b>=32){tom(b+2,45,.22*q);tom(b+3.5,42,.16*q);}if(b%32===28)for(let i=0;i<8;i++)tom(b+2+i/4,40+i,.07+.022*i);}
      for(let k=0;k<384;k++)if(k>=128&&k%2)hat(k/4,k%4===3?.05:.03);
      line('- - - - - - - - | - - - - 4 . 5 . | 6 . . . 8 . . . | 6 . 5 . 4 . . . | 5 . . . 3 . . . | 5 . 6 . 8 . . . | 7 . . . . . 5 . | 7 . . . . . - - | 9 . . . 7 . . . | 9 . 8 . 7 . 4 . | 8 . . . 6 . . . | 8 . 9 . 11 . . . | 12 . . . 9 . . . | 12 . 11 . 9 . 7 . | 10 . . . 9 . 7 . | 8 . . . . . . . | 9 . . . . . 11 . | 12 . . . 9 . . . | 11 . . . . . 9 . | 8 . . . 6 . . . | 7 . . . 9 . 10 . | 12 . . . 10 . . . | 10 . 8 . 7 . 5 . | 6 . . . 4 . - -',2,(b,l,d)=>{const q=b<32?.8:1;tone(b,l*.97,D(d,0),.13*q,-.12,.45,{drive:1.3,scoop:1,vib:.18,at:.03});tone(b,l*.97,D(d,1),(b<32?.03:.075),.15,.5,{flute:1,scoop:1,vib:.18,at:.03});G(1,b,l,D(d,0));});}},
    // one hum, and then one wave more every bar until the sound shines. The bells only ring on prime numbers: 2, 3, 5, 7, 11, 13 ...
    prime:{bpm:80,beats:96,root:48,sc:'lyd',room:[.9,.7],echo:.38,vol:.95,ch:[0,1,0,1,5,2,0,1,0,1,5,1,2,2,0,1,5,5,2,2,0,0,1,1],play({D,G,c,tri}){
      const isP=n=>{if(n<2)return false;for(let q=2;q*q<=n;q++)if(n%q===0)return false;return true;},N=[1,1,2,2,3,3,4,4,5,5,6,6,7,8,9,10,12,12,12,10,7,4,2,1];
      for(let i=0;i<24;i++){const b=i*4,r=c(b),n=N[i],q=.034+.0016*n;tri(r).forEach((d,j)=>waves(b,4,D(d,j===0?0:1),n,q*(j?0.75:1),-.5+.5*j,.6));const lo=D(r,-1)<38?D(r,0)-12+(D(r,0)-12<36?12:0):D(r,-1);waves(b,4,lo,min(n,4),.085,0,.25);G(2,b,3.8,lo);G(3,b,3.8,D(r,0));}
      for(let k=0;k<384;k++){const x=k/4,n=mod(k,96)+2;if(!isP(n))continue;const d=c(x)+2*mod(n,5),v=.085+.05*sin(Math.PI*x/96);struck(BELL,x,2,D(d,1),v,.65*sin(n*1.7),.8,1.5,.004);struck(GLASS,x,1.4,D(d,1),v*.7,-.65*sin(n*1.7),.6,1,.004);G(0,x,.5,D(d,1));}
      for(let b=32;b<88;b+=2){const q=min(1,(b-28)/20)*min(1,(90-b)/10);kick(b,.26*q);kick(b+.5,.14*q);}
      line('4 . . . 9 . 7 . | 8 . . . . . 5 . | 7 . . . 9 . 12 . | 10 . . . 8 . . . | 11 . . . 9 . 8 . | 9 . . . 6 . . . | 7 . . . 4 . 2 . | 3 . . . 5 . - - | 9 . . . . . 12 . | 14 . . . 12 . . . | 13 . . . 11 . 9 . | 11 . . . . . - - | 11 . . . 9 . 7 . | 4 . . . . . 5 . | 8 . . . 5 . 3 . | 1 . . . . . - -',2,(b,l,d)=>{const n=N[floor(b/4)];waves(b,l*.96,D(d,1),min(n,6),.062,.1,.7);struck(FELT,b,l+1,D(d,1),.15,-.1,.6,1.6,.008);G(1,b,l,D(d,1));},32);}},
    // the bangers: what plays when you stand still for a while
    dance:{bpm:128,beats:128,root:53,sc:'min',room:[.74,.2],echo:.24,vol:1.25,ch:[0,5,2,6,0,5,2,6,0,5,2,6,0,5,2,6,5,6,0,0,5,6,2,4,0,5,2,6,0,5,2,6],play({D,G,c,tri}){
      const H='7 - 7 . 9 - 7 - 4 . - 5 . - 4 - | 5 - 5 . 7 - 5 - 4 . - 2 . - 4 - | 6 - 6 . 8 - 6 - 4 . - 6 . - 8 - | 8 . . 6 . . 8 . 10 . 9 . 8 . 6 . |',U='11 - 11 . 9 - 7 - 9 . - 7 . - 4 - | 9 - 9 . 7 - 5 - 7 . - 5 . - 4 - | 11 - 11 . 9 - 6 - 8 . - 6 . - 4 - | 10 . . 8 . . 10 . 13 . 12 . 10 . 8 .';
      const lead=(b,l,d)=>{tone(b,l*.85,D(d,0),.20,.05,.35,{drive:2.8,scoop:1.5,vib:.1});tone(b,l*.85,D(d,1),.06,-.3,.4,{drive:1.6,scoop:1.5});G(1,b,l*.85,D(d,0));};line(H+H,4,lead,0);line(H+U,4,lead,32);line(H+U,4,lead,96);
      line('9 . . . . . 7 . | 8 . . . . . 6 . | 7 . . . 4 . 5 . | 7 . . . . . - - | 9 . . . . . 11 . | 10 . . . 8 . 10 . | 11 . . . 13 . . . | 13 . 11 . 9 . 8 .',2,(b,l,d)=>{tone(b,l*.95,D(d,0),.15,0,.6,{flute:1,scoop:1,at:.03});G(1,b,l,D(d,0));},64);
      for(let b=0;b<128;b+=4){const r=c(b),br=b>=64&&b<96;pump(b,4,tri(r).map(d=>D(d,0)-(D(d,0)>69?12:0)),br?6:9,br?.030:.040,.3,br?.5:1);G(3,b,3.9,D(r,0)-(D(r,0)>69?12:0));}
      for(let b=0;b<128;b++){const r=c(b),lo=D(r,-1)>45?D(r,-2):D(r,-1),br=b>=64&&b<96;if(!br||b>=80&&b<92)kick(b,.80);if(!br&&b%2)clap(b,.42);if(!br){hat(b+.5,.17,1);for(const q of[.25,.75])hat(b+q,.06);}
        if(!br)for(const q of[.5,.75]){tone(b+q,.21,lo,.30,0,.03,{drive:3,scoop:0,vib:0});tone(b+q,.21,lo+12,.10,0,.05,{drive:3.4,scoop:0,vib:0});G(2,b+q,.21,lo);}}
      for(let k=0;k<32;k++)snare(88+k*(k<16?.25:.125)+(k<16?0:2),.05+.010*k);curve(80,16,x=>58+26*pow(x/16,2)+1.5*sin(x*20),.07,0,.6,{drive:1.6,a:2,r:40});G(3,80,16,58,84);}},          // the climb before the drop: y = x^2
    // the main theme again, but at 174 beats a minute, with a broken drum beat
    rush:{bpm:174,beats:128,root:50,room:[.78,.3],echo:.22,vol:1.25,ch:[0,4,5,3,0,4,3,0,5,2,3,4,5,2,3,4],play({D,G,c,tri}){
      const all=A1+A2+'|'+B1;for(const o of[0,64])line(all,2,(b,l,d)=>{tone(b,l*.94,D(d,1),.17,.05,.4,{drive:2.4,scoop:1.6,vib:.2});if(o)tone(b,l*.94,D(d+2,1),.07,-.4,.45,{drive:1.6,scoop:1.6,vib:.2});tone(b,l*.94,D(d,0),.06,.3,.3,{drive:1.5,scoop:1.2});G(1,b,l*.94,D(d,1));},o);
      for(let b=0;b<128;b+=4){const r=c(b);pump(b,4,tri(r).map(d=>D(d,0)),7,.028,.4,.35);const lo=D(r,-1)>47?D(r,-2):D(r,-1);for(const [o,l] of[[0,1.4],[1.5,.9],[2.5,1.4]]){const i0=lo<33?lo+12:lo;tone(b+o,l,i0,.26,0,.04,{drive:2.6,scoop:0,vib:0});tone(b+o,l,i0+.16,.16,0,.05,{drive:3,scoop:0,vib:0});G(2,b+o,l,i0);}   // two basses 1.01 apart: they growl
        kick(b,.78);kick(b+2.5,.70);if(b%8===4)kick(b+1.75,.45);clap(b+1,.36);snare(b+1,.30);clap(b+3,.36);snare(b+3,.30);snare(b+1.75,.07);snare(b+2.25,.09);for(let q=0;q<8;q++)hat(b+q/2,q%2?.13:.08,q===7);}
      for(let k=0;k<256;k++){const x=k/2;if(mod(5*k,8)<5){const d=c(x)+[0,2,4,7][mod(k,4)];struck(SNAP,x,.3,D(d,1),.10,.6*cos(k),.35,.15,.003);G(0,x,.25,D(d,1));}}for(let i=0;i<8;i++){tom(62+i/4,52-i,.2);tom(126+i/4,52-i,.2);}}},
    storm:{bpm:120,beats:64,root:50,sc:'min',room:[.84,.4],echo:.2,ch:[0,0,5,5,3,3,4,4,0,0,5,5,3,1,4,4],play({D,G,c,tri}){
      for(let k=0;k<128;k++){const x=k/2,r=c(x),lo=D(r,-1),m=(lo<36?lo+12:lo)+(mod(3*k,8)<3&&k%4===3?12:0);struck(BASS,x,.45,m,k%2?.18:.27,0,.06,.12);G(2,x,.4,m);}
      for(let k=0;k<256;k++){const x=k/4,d=c(x)+2*mod(3*k,4)+(mod(k,16)>11?7:0);struck(KALIMBA,x,.4,D(d,1)-(c(x)===4&&mod(d,7)===6?-1:0),.085+.05*sin(Math.PI*x/16)**2,.5*sin(k*.8),.4,.25);G(0,x,.22,D(d,1));}                          // y = c(x) + 2 mod(3k, 4)
      line('0 . . . . . . . | 2 . . . 1 . . . | 5 . . . . . . . | 7 . . . 5 . . . | 3 . . . . . . . | 5 . . . 3 . . . | 4 . . . . . . . | . . . . - - - - | 7 . . . . . . . | 9 . . . 8 . . . | 5 . . . 7 . . . | 9 . . . . . 8 . | 7 . . . 5 . . . | 3 . . . 5 . . . | 4 . . . . . . . | . . . . - - - -',2,(b,l,d)=>{tone(b,l*.97,D(d,0),.12,-.15,.5,{drive:1.5,scoop:.8,at:.06,vib:.25});tone(b,l*.97,D(d,-1),.09,.15,.4,{drive:1.2,scoop:.5,at:.06,vib:.2});G(1,b,l,D(d,0));});
      for(const b of[24,56]){curve(b,8,x=>62+5*tanh(tan(pow(x/8*3.05,3)/20)),.045,0,.6,{drive:1.4,a:3,r:14});G(3,b,8,60,69);}                                                                                                          // the siren: tan(x^3/20)
      for(let b=0;b<64;b++){if([0,1.5,2.5].includes(b%4)||b%4===0){kick(b,.5);kick(b+1.5,.36);}if(b%4===2){tom(b,43,.34);tom(b+.75,40,.24);}hat(b+.5,.05);}for(let b=0;b<64;b+=16)wind(b,16,.10);}},
    climb:{bpm:138,beats:64,root:52,sc:'min',room:[.76,.28],echo:.18,ch:[0,4,5,6,0,4,3,0,5,6,0,0,5,6,4,4],play({D,G,c,tri}){
      line(A1+A2+'| 9 . 9 . 8 . 7 . | 8 . 8 . 10 . 8 . | 7 . . . 9 . 11 . | 11 . . . . . - - | 9 . 9 . 8 . 7 . | 8 . 10 . 12 . 10 . | 11 . . . 8 . 6 . | 8 . . . 6 . 4 .',2,(b,l,d)=>{tone(b,l*.94,D(d,1),.135,.08,.35,{drive:2.1});tone(b,l*.94,D(d,0),.07,-.2,.3,{drive:1.4});G(1,b,l,D(d,1));});
      for(let k=0;k<256;k++){const x=k/4,d=c(x)+2*abs(mod(k,6)-3);struck(KALIMBA,x,.3,D(d,1),.11,.45*(k%2?1:-1),.3,.2);G(0,x,.2,D(d,1));}                                                                                             // y = c(x) + 2|mod(4x, 6) - 3|
      for(let b=0;b<64;b++){kick(b,.46);if(b%2)snare(b,.20);hat(b+.5,.09,b%4===3);hat(b,.05);const r=c(b),lo=D(r,-1);const m=lo<36?lo+12:lo;struck(BASS,b+.5,.42,m,.42,0,.05,.1);struck(BASS,b,.42,m,.3,0,.05,.1);G(2,b,.9,m);}for(let i=0;i<8;i++)tom(60+i*.5,47-i,.2+.02*i);}},
    slide:{bpm:152,beats:64,root:57,room:[.7,.22],echo:.15,ch:[0,4,5,3,0,4,3,0,5,2,3,0,5,2,3,4],play({D,G,c,tri}){
      line('7 - 7 4 7 - 8 - | 6 - 6 4 6 . - - | 5 - 5 7 9 - 8 7 | 8 . 7 . 5 . - - | 7 - 7 4 7 - 8 - | 6 - 6 4 6 . 8 - | 10 . 8 . 7 . 5 . | 7 . . . - - - - | 9 - 9 8 7 - 5 - | 6 - 6 7 8 . - - | 7 - 7 5 3 - 5 - | 4 . 5 . 7 . - - | 9 - 9 10 11 - 9 - | 8 - 8 6 4 . - - | 5 - 7 - 10 . 8 . | 8 . . . 6 . 4 .',2,(b,l,d)=>{tone(b,l*.8,D(d,0),.15,0,.25,{drive:2.6});G(1,b,l*.8,D(d,0));});
      for(let k=0;k<256;k++){const x=k/4,d=c(x)+2*floor(3.99*mod(x*1.25,1));struck(KALIMBA,x,.25,D(d,1),.09,.5*cos(k*1.1),.3,.18);G(0,x,.2,D(d,1));}                                                                                  // a saw: y = c(x) + 2 floor(4 mod(5x/4, 1))
      for(let b=0;b<64;b++){kick(b,.42);if(b%2)snare(b,.17);hat(b+.5,.10,1);const r=c(b),lo=D(r,-2),m=lo<36?lo+12:lo;struck(BASS,b,.4,m,.25,0,.05,.1);struck(BASS,b+.5,.4,m+12,.19,0,.05,.1);G(2,b,.9,m);}}},
    cave:{bpm:60,beats:48,root:57,sc:'mpent',room:[.92,.95],echo:.45,vol:.7,play({D,G}){
      const H=[45,45,41,41,43,43,45,45,41,43,40,40];for(let i=0;i<12;i+=2){const l=i<8?8:4;if(i<8){pad(i*4,8,[H[i],H[i]+7,H[i]+12],.045,.5,.3);G(2,i*4,8,H[i]);}}for(const [b,m] of[[32,41],[36,43],[40,40],[44,40]]){pad(b,4,[m,m+7,m+12],.045,.5,.3);G(2,b,4,m);}
      for(let k=0;k<96;k++){const x=k/2;if(mod(5*k+floor(k/16)*3,16)<4){const d=round(3.4+3*sin(5*k)+1.5*sin(k/7));struck(BELL,x,1.6,D(d,1),.12*(.6+.4*sin(k)),.7*sin(k*2.1),1,1.2);G(1,x,.4,D(d,1));if(k%3===0){struck(KALIMBA,x+.16,.6,D(d+5,1),.05,-.5,1,.6);G(0,x+.16,.2,D(d+5,1));}}}                // drips: sin(5k) never repeats
      for(let b=0;b<48;b+=24)wind(b,24,.05);}},
    station:{bpm:96,beats:32,root:53,room:[.72,.25],echo:.22,vol:.8,ch:[0,5,3,4,0,5,1,4],play({D,G,c,tri}){
      for(let b=0;b<32;b++){const r=c(b);if(b%2===0){flick(b,1.7,[...tri(r).map(d=>D(d,0)),D(r+7,0)],.085,-.2,.35);for(let i=0;i<4;i++)G(0,b+i*.42,.4,D(r+2*i,0));}const lo=D(r,-1),m=lo<36?lo+12:lo;struck(BASS,b,.8,m,.34,0,.05);G(2,b,.7,m);hat(b+.5,.06);if(b%2===0)kick(b,.2);}   // four notes, swapped 24 times a beat
      const M='===...=...=.=.===.='.split('');for(let r=0;r<4;r++){let i=0;while(i<M.length){if(M[i]==='='){let j=i;while(M[j]==='=')j++;const b=r*8+i/4,d=c(b)+4+(j-i>1?0:2);tone(b,(j-i)/4*.85,D(d,1),.075,.35,.5,{drive:1.2,scoop:0,vib:0});G(1,b,(j-i)/4,D(d,1));i=j;}else i++;}}                 // the high beeps spell T E F in Morse code
      line('- - - - - - 4 5 | 7 . . . . . - - | - - - - - - 5 4 | 3 . . . 1 . . . | - - - - - - 4 5 | 7 . . . 9 . . . | 8 . . . 5 . 3 . | 4 . . . . . - -',2,(b,l,d)=>{struck(PIANO,b,l,D(d,1),.22,-.1,.5,.5);G(3,b,l,D(d,1));});}},
    feast:{bpm:112,beats:64,bar:2,root:62,room:[.74,.28],echo:.1,ch:[0,0,4,4,0,3,4,0,0,0,4,4,0,3,4,0,5,2,3,0,5,3,4,0,0,0,4,4,0,3,4,0],play({D,G,c,tri}){
      const A='7 . 4 2 4 7 | 9 . 8 7 . . | 8 . 6 4 6 8 | 10 . 9 8 . . | 7 . 4 2 4 7 | 5 7 9 10 . 9 | 8 7 6 4 5 6 | 7 . . 7 . -';
      line(A+'|'+A+'| 9 . 7 5 7 9 | 8 . 6 4 . . | 7 . 5 3 5 7 | 4 . 5 4 . . | 9 . 7 5 7 9 | 10 . 9 7 . . | 8 9 8 6 5 4 | 7 . . . . - |'+A,3,(b,l,d)=>{tone(b,l*.88,D(d,0),.12,.12,.25,{flute:1,scoop:1.6,vib:.12,at:.01});struck(KALIMBA,b,l,D(d,0),.16,-.15,.25,.25);G(1,b,l*.88,D(d,0));});
      for(let b=0;b<64;b++){const r=c(b),lo=D(r+(b%2?4:0),-2),m=lo<38?lo+12:lo;struck(BASS,b,.6,m,.28,0,.06);G(2,b,.6,m);flick(b+2/3,.26,tri(r).map(d=>D(d,-1)),.085,-.3,.2);G(0,b+2/3,.26,D(r+2,-1));kick(b,b%2?.18:.34);if(b%2)snare(b,.10);hat(b+1/3,.05);hat(b+2/3,.08);if(b%8===7)tom(b+2/3,50,.2);}}},   // three steps to a beat: a jig
    home:{bpm:66,beats:64,root:50,room:[.88,.65],echo:.3,ch:[0,4,5,3,0,4,3,0,5,2,3,4,5,2,3,4],play({D,G,c,tri}){
      line(A1+A2+'|'+B1,2,(b,l,d)=>{tone(b,l*.98,D(d,1),.13,0,.6,{flute:1,scoop:.7,vib:.2,at:.05});struck(PIANO,b,l,D(d,1),.16,.1,.5,.7);G(1,b,l,D(d,1));});
      for(let k=0;k<192;k++){const x=k/3,r=c(x),d=r+[0,2,4,7][3-abs(mod(k,6)-3)];struck(PIANO,x,1.1,D(d,0),.085,.4*sin(k),.45,.7);G(0,x,.3,D(d,0));}                                                                  // three notes a beat, up and over: p(3 - |mod(3x, 6) - 3|)
      for(let b=0;b<64;b+=4){const r=c(b);pad(b,4,[...tri(r).map(d=>D(d,0)),D(r+7,0)],.050,.55);const lo=r===4?6-7:r,m=D(lo,-1)<33?D(lo,0):D(lo,-1);struck(BASS,b,3.4,m,.36,0,.12,1);G(2,b,3.4,m);}for(let b=0;b<64;b+=16){hat(b,.10,1);tom(b,38,.22);}}},
    // ---------- the scene music (which tune belongs to which moment: SCORE, further down). Many of them are the main theme in disguise: 2 4 7, 6 5 4 ----------
    // the title: one big hit, and the first three notes of the main theme
    title:{bpm:72,beats:24,root:50,room:[.9,.7],echo:.3,vol:1.05,play({D,G}){boom(0,.9,33,3);boom(12,.4,33,3);
      for(const [b,l,c,g] of[[0,4,[0,4,7],.11],[4,4,[-2,2,5,9],.10],[8,4,[-4,3,5,7],.09],[12,12,[0,4,7,9],.08]]){c.forEach((d,i)=>str(b,l,D(d,0),g,-.6+.4*i,.6,{at:b?.4:.05,rel:1.2,n:7}));G(2,b,l,D(c[0],0));}
      line('2 . 4 . 7 . . . 6 . 5 4 4 . . . 5 . 7 9 8 . . .',2,(b,l,d)=>{struck(PIANO,b,l+1,D(d,1),.34,0,.6,1.4);struck(BELL,b,l+1,D(d,2),.10,.3,.9,1.6);str(b,l,D(d,1),.10,.1,.6,{at:.08,rel:.6});G(1,b,l,D(d,1));});
      for(let k=0;k<20;k++){struck(BELL,13+k/2,1.5,D([7,9,11,14][mod(3*k,4)],1),.05*(1-k/22),.6*sin(k),1,1.4);G(0,13+k/2,.4,D([7,9,11,14][mod(3*k,4)],1));}}},
    // the others run away and nobody waits. The main theme in minor, one finger, a lot of room
    lone:{bpm:60,beats:32,root:50,sc:'min',ch:[0,5,3,4,0,5,3,0],room:[.92,.8],echo:.25,vol:.85,play({D,G,c,tri}){
      line('2 . . 4 7 . . . | 7 . 6 5 5 . . . | 5 . . 7 10 . 9 . | 8 . . . . . - - | 9 . . 7 4 . . . | 5 . 6 7 7 . . . | 5 . . 4 3 . 2 . | 2 . . . . . - -',2,(b,l,d)=>{struck(FELT,b+.02,l+1.2,D(d,1),.42,.1,.8,2.2,.010);if(b>=8)str(b,l,D(d,0),.050,-.3,.7,{at:.3,rel:.6,n:5});G(1,b,l,D(d,1));});
      for(let b=0;b<32;b+=4){const r=c(b);tri(r).forEach((d,i)=>str(b,4,D(d,0)-(D(d,0)>60?12:0),.045,-.5+.5*i,.7,{at:.9,rel:1.1,n:5}));const m=D(r,-1);struck(FELT,b,3.6,m<41?m+12:m,.26,-.2,.5,2,.012);G(2,b,3.6,m<41?m+12:m);G(0,b,3.8,D(r+2,0)-(D(r+2,0)>60?12:0));}for(let b=0;b<32;b+=16)wind(b,16,.11);}},
    // something is coming. Every bar one more thing starts to move
    thrill:{bpm:104,beats:32,root:38,sc:'phr',room:[.82,.35],echo:.12,vol:1.05,play({D,G}){const O=[0,0,1,0,0,3,1,0],R=[0,0,1,1,0,0,3,1];
      for(let k=0;k<64;k++){const b=k/2,u=b/32,r=R[floor(b/4)],d=r+O[k%8],a=k%8===0||k%8===5;str(b,.30,D(d,1),(a?.20:.12)*(.6+.4*u),-.3,.3,{at:.012,rel:.09,n:9});if(b>=8)str(b,.30,D(d,2),(a?.10:.055)*(.5+.7*u),.35,.35,{at:.012,rel:.09,n:7});G(0,b,.3,D(d,1));tick(b,.035+.05*u);if(b>=16)tick(b+.25,.05*u,96);}                          // y = r + [0, 0, 1, 0, 0, 3, 1, 0]
      for(let b=0;b<32;b+=2){tom(b,36,.30);tom(b+.5,36,.20);if(b>=24){tom(b+1,36,.30);tom(b+1.5,38,.34);}}                                                                                          // a heart: boom-boom, rest
      for(let i=0;i<4;i++){const b=i*8,m=D([0,1,0,3][i],0);boom(b,i%2?.45:.8,31);brass(b,3.4,m,.15,-.1,.45,{b:.75,at:.05,rel:.8});brass(b,3.4,m+7,.09,.2,.45,{b:.7,at:.05,rel:.8});G(2,b,3.4,m);}
      for(let b=0;b<32;b+=8)[[0,3],[1,3],[4,3]].forEach(([d,o],i)=>{str(b+1,7,D(d,o),.030+.012*b/8,-.6+.6*i,.8,{sw:.95,tr:11,at:.3,rel:.25,n:6});G(3,b+1,7,D(d,o));});riser(24,8,.26);}},
    // the bear. Two notes that sit right next to each other, 0 and 1, and a slow heart
    villain:{bpm:60,beats:32,root:38,sc:'phr',room:[.9,.6],echo:.2,vol:1.1,play({D,G}){
      for(let b=0;b<32;b+=8){for(const [m,g] of[[D(0,0),.12],[D(4,0),.075],[D(0,1),.05]])str(b,8,m,g,m%5/5-.4,.4,{at:.8,rel:1.2,n:12});boom(b,b%16?.5:.9,30,3);str(b+3,5,D(1,2),.030,.5,.9,{sw:1,tr:9,at:.5,rel:.5,n:6});str(b+3,5,D(0,2),.030,-.5,.9,{sw:1,tr:10,at:.5,rel:.5,n:6});G(3,b+3,5,D(1,2));}
      for(let b=0;b<32;b+=2){tom(b,31,.50);tom(b+.32,31,.34);}
      line('0 . . 1 . 0 . . | 3 . 1 . 0 . . . | 0 . . 1 . 4 . 3 | 1 . . . 0 . . .',1,(b,l,d)=>{brass(b,l*.94,D(d,1),.19,-.05,.5,{at:.10,b:.55,rel:.5});brass(b,l*.94,D(d,0),.13,.1,.4,{at:.10,b:.7,rel:.5});G(1,b,l*.94,D(d,1));G(2,b,l*.94,D(d,0));});
      for(let k=0;k<64;k++)if(mod(5*k,16)<2){const m=k%4<2?74:80;struck(BELL,k/2+.5,2,m,.085,.7*sin(k*2.3),1,2);G(0,k/2+.5,.5,m);}                                                                 // D and A flat: six half steps, the most uneasy distance there is
      for(const [b,a,e] of[[5,75,69],[13,72,74],[21,76,69],[29,70,63]])curve(b,3,x=>a+(e-a)*pow(x/3,2)+.35*sin(x*30),.040,.3,1,{a:3,r:3});for(let b=0;b<32;b+=16)wind(b,16,.14);}},
    // night, and someone is watching. A music box in threes, with one note that is too high for the key
    mystery:{bpm:92,beats:48,bar:6,root:57,sc:'har',ch:[0,3,4,0,5,3,4,0],room:[.9,.7],echo:.35,vol:.85,play({D,G,c,tri}){const P6=[0,4,7,9,7,4];
      for(let k=0;k<96;k++){const x=k/2,d=c(x)+P6[k%6];struck(GLASS,x,1,D(d,1),(k%6?.10:.16),.5*sin(k*.9),.7,1.1,.004);if(k%12===5)struck(BELL,x,2,D(d+2,2),.05,-.5,1,1.8);G(0,x,.4,D(d,1));}                                       // y = c(x) + [0, 4, 7, 9, 7, 4]
      for(let b=0;b<48;b+=3){const r=c(b),m=D(r+(b%6?4:0),-2),q=m<33?m+12:m;struck(SNAP,b,.6,q,.26,0,.3,.25);struck(BASS,b,.7,q,.12,0,.2,.3);G(2,b,.6,q);tick(b+1,.045,88);tick(b+2,.03,88);}
      for(let b=0;b<48;b+=6)tri(c(b)).forEach((d,i)=>str(b,6,D(d,0),.026,-.6+.6*i,.8,{tr:7,at:1,rel:1,n:5}));
      line('- - - - 7 . 6 . 4 . . . | 5 . . . . . 3 . 5 . . . | 4 . . . 6 . 8 . . . 6 . | 7 . . . . . . . - - - - | 9 . . . 8 . 7 . 5 . . . | 7 . . . . . 5 . 3 . . . | 6 . . . 4 . 6 . 8 . . . | 7 . . . . . . . - - - -',2,(b,l,d)=>{tone(b,l*.95,D(d,1),.085,-.15,.9,{flute:1,scoop:-1.2,vib:.28,at:.07});G(1,b,l,D(d,1));});}},
    // the parents tell you about the ice. Every little run goes down, like water
    melt:{bpm:66,beats:64,root:53,ch:[5,3,0,4,5,3,1,4,3,4,2,5,3,1,4,4],room:[.9,.65],echo:.28,vol:.8,play({D,G,c,tri}){const F=[9,7,4,2,7,4,2,0];
      for(let k=0;k<128;k++){const x=k/2,r=c(x),d=r+F[k%8],q=D(d,0);struck(FELT,x+.015*sin(k*5),1.6,q>77?q-12:q,(k%8?.13:.19),.35*sin(k*.8),.5,1.4,.008);G(0,x,.45,q>77?q-12:q);}                                                                   // y = c(x) + [9, 7, 4, 2, 7, 4, 2, 0]
      for(let b=0;b<64;b+=4){const r=c(b),q=.4+.6*sin(Math.PI*(b+6)/76),lo=D(r,-1),m=lo<41?lo+12:lo;struck(FELT,b,3.6,m,.24,-.2,.4,2,.01);G(2,b,3.6,m);tri(r).forEach((d,i)=>str(b,4,D(d,0),.030*q,-.6+.6*i,.7,{at:.9,rel:1,n:5}));}
      for(let i=0;i<8;i++)for(let j=0;j<5;j++)struck(GLASS,i*8+6+j*.22,1,D(c(i*8+6)+[14,11,9,7,4][j],1),.05*(1-j*.13),.7-.3*j,1,1.2);
      line('9 . . 8 7 . . . | 7 . . 6 5 . . . | 5 . . 7 8 . . . | 8 . . 7 6 . . . | 7 . . 9 10 . . . | 11 . . 10 8 . . . | 9 . . 8 6 . . . | 7 . 9 . 12 . . . | 10 . . 9 7 . . . | 8 . . 7 5 . . . | 6 . 8 . 11 . . . | . . . . - - - -',2,(b,l,d)=>{struck(FELT,b,l+1,D(d,1),.30,.12,.6,1.8,.009);str(b,l,D(d,1),.040,.1,.7,{at:.25,rel:.5,n:5});G(1,b,l,D(d,1));},16);}},
    // the ice breaks. 3 + 3 + 2 on the drums, brass on top, and a siren at the end: y = x^2
    quake:{bpm:152,beats:64,root:38,sc:'min',ch:[0,0,5,5,3,3,6,6,0,0,5,5,3,3,4,4],room:[.8,.32],echo:.12,vol:1.2,play({D,G,c}){const O=[0,4,7,4,0,4,8,7],up=(m,r)=>r===4&&mod(m-38,12)===10?m+1:m;
      for(let k=0;k<128;k++){const x=k/2,r=c(x),d=r+O[k%8],a=k%8===0||k%8===3||k%8===6,q=up(D(d,1),r);str(x,.27,q,a?.17:.10,-.35,.25,{at:.010,rel:.08,n:9});str(x,.27,q+12,a?.08:.045,.35,.3,{at:.010,rel:.08,n:7});G(0,x,.35,q);}
      for(let b=0;b<64;b+=4){const r=c(b),lo=D(r,0),m=lo>45?lo-12:lo;for(const [o,l] of[[0,1.3],[1.5,1.3],[3,.8]]){kick(b+o,.46);tom(b+o,38,.32);brass(b+o,l*.8,m,.17,0,.25,{b:.85,at:.02,rel:.15});brass(b+o,l*.8,up(D(r+4,0),r),.08,.2,.25,{b:.7,at:.02,rel:.15});G(2,b+o,l,m);}snare(b+2,.26);snare(b+3.5,.14);for(let q=0;q<4;q++)hat(b+q+.5,.09);if(b%16===12)for(let i=0;i<8;i++)tom(b+2+i/4,47-i,.16+.03*i);}
      line('7 . . . 5 . 3 . | 7 . . . . . - - | 8 . . . 6 . 5 . | 6 . . . 8 . . . | 9 . . . 7 . 4 . | 7 . . . 9 . . . | 9 . . . 7 . 5 . | 12 . . . 9 . . . | 10 . . . 9 . 7 . | 12 . . . 10 . . . | 11 . . . . . 8 . | 11 . . . . . . .',2,(b,l,d)=>{const m=up(D(d,1),c(b));brass(b,l*.95,m,.17,-.05,.4,{b:.8,at:.03});str(b,l*.95,m+12,.055,.3,.5,{n:7});G(1,b,l*.95,m);},16);
      boom(0,1,31);boom(32,.8,31);for(let k=0;k<24;k++)snare(58+k/4,.05+.011*k);curve(52,12,x=>57+24*pow(x/12,2)+.8*sin(x*16),.050,0,.6,{drive:1.5,a:2,r:30});G(3,52,12,57,81);riser(52,12,.20);}},
    // "Please save our chicks!" The main theme, played low by one string player who can hardly go on
    plea:{bpm:63,beats:32,root:50,sc:'min',ch:[0,5,2,6,0,5,3,4],room:[.92,.75],echo:.2,vol:.95,play({D,G,c,tri}){const up=(m,r)=>r===4&&mod(m-50,12)===10?m+1:m;
      line('2 . . 4 7 . . . | 7 . 6 5 5 . . . | 6 . . 7 9 . . . | 10 . 9 8 6 . . . | 7 . . 9 11 . . . | 12 . 11 9 9 . . . | 10 . . 9 7 . 5 . | 8 . . . 8 . . .',2,(b,l,d)=>{const m=up(D(d,0),c(b));str(b,l*.98,m,.20,0,.7,{at:.16,rel:.4,n:9});if(b>=16)str(b,l*.98,m+12,.09,.3,.8,{at:.16,rel:.4,n:7});struck(FELT,b,l+.6,m+12,.13,.2,.6,1.6,.01);G(1,b,l,m);});
      for(let b=0;b<32;b+=4){const r=c(b),lo=D(r,-1),m=lo<41?lo+12:lo,q=.6+.4*b/32;struck(FELT,b,3.8,m,.30*q,-.2,.4,2,.01);G(2,b,3.8,m);[0,2,4,2,4,2,4].forEach((o,i)=>{const n=up(D(r+o,0),r),v=n>69?n-12:n;struck(FELT,b+.5+i/2,1.2,v,.10*q,-.3+.1*i,.5,1.3,.01);G(0,b+.5+i/2,.4,v);});tri(r).forEach((d,i)=>str(b,4,up(D(d,0),r),.030*q,-.7+.7*i,.8,{at:.8,rel:1,n:5}));}}},
    // "Leave it to me!" The main theme as a march, with a galloping drum: 1, and-a 2
    hero:{bpm:120,beats:64,root:50,ch:[0,4,5,3,0,4,3,0,5,2,3,4,5,2,3,4],room:[.8,.32],echo:.12,vol:1.05,play({D,G,c,tri}){
      line(A1+A2+'|'+B1,2,(b,l,d)=>{brass(b,l*.93,D(d,1),.19,-.05,.45,{b:.75,at:.03});if(b>=16)str(b,l*.95,D(d,2),.075,.3,.5,{n:7});brass(b,l*.93,D(d,0),.09,.2,.35,{b:.6,at:.03});G(1,b,l*.93,D(d,1));});
      for(let k=0;k<128;k++){const x=k/2,r=c(x),d=r+[0,4,2,4][k%4],q=D(d,0);str(x,.26,q,k%2?.09:.14,-.4,.25,{at:.01,rel:.08,n:8});G(0,x,.3,q);}
      for(let b=0;b<64;b++){const r=c(b),lo=D(r,-1),m=lo<38?lo+12:lo;tom(b,38,b%4?.24:.42);tom(b+.5,43,.13);tom(b+.75,43,.17);if(b%2)snare(b,.17);if(b%4===0){kick(b,.55);brass(b,2.6,m,.14,0,.3,{b:.65});tri(r).forEach((d,i)=>str(b,4,D(d,0),.032,-.6+.6*i,.5,{at:.3,rel:.4,n:6}));G(2,b,2.6,m);}}
      boom(0,.8);boom(32,.8);for(let k=0;k<12;k++){snare(29+k/4,.03+.014*k);snare(61+k/4,.03+.014*k);}}},
    // in the ice tunnel, eight beats toward the light. It never lands: the landing is the next tune
    rise:{bpm:78,beats:16,root:50,room:[.88,.6],echo:.3,vol:.9,play({D,G}){for(const [b,l,c] of[[0,4,[3,5,7]],[4,4,[4,6,8]],[8,8,[4,8,11]]]){c.forEach((d,i)=>{str(b,l,D(d,0),b<8?.05+.012*b:.05,-.6+.6*i,.7,{at:.7,rel:.8,n:4+b,sw:b===4?.6:0});if(b===4)str(b,l,D(d,1),.06,.6-.6*i,.8,{sw:.95,tr:12,at:.3,rel:.4,n:8});});const m=D(c[0],-1);waves(b,l,m,3,.10,0,.3);G(2,b,l,m);}
      for(let k=0;k<32;k++){const x=k/4,d=(x<4?3:4)+[0,2,4,7,9,11,14,16][mod(k,8)],u=x/8;struck(BELL,x,1,D(d,1),.03+.09*u*u,.6*sin(k*1.3),.9,1);struck(GLASS,x,.8,D(d,0),.05+.08*u,-.5*sin(k*1.3),.6,.8);G(0,x,.22,D(d,1));}                                           // the glitter: louder with u^2
      line('4 . . . 5 . . . | 6 . . . 8 . . .',2,(b,l,d)=>{tone(b,l*.97,D(d,1),.08+.02*b/4,0,.8,{flute:1,scoop:.6,vib:.2,at:.12});G(1,b,l,D(d,1));});for(let b=0;b<8;b++){kick(b,.14+.05*b);if(b>=4)kick(b+.5,.12+.04*b);}riser(1,7,.30);}},
    // the light hits him on beat 0, the valley opens on beat 4, and on beat 36 the camera starts to fly
    reveal:{bpm:65,beats:52,root:50,room:[.92,.75],echo:.28,vol:1.1,play({D,G}){const H=[0,0,4,5,3,0,4,3,0,5,2,3,4,5,2,3],hh=b=>H[floor(b/4)%16];
      boom(0,1,33,3.4);boom(4,.8,33,3);boom(36,.8,33,3);riser(33,3,.22);
      for(let i=0;i<13;i++){const b=i*4,r=H[i],mid=b>=20&&b<36,g=b<4?.095:mid?.036:.078;[0,2,4,7].forEach((o,j)=>{const m=D(r+o,0);str(b,4,m>69?m-12:m,g,-.75+.5*j,.7,{at:b?.35:.03,rel:.9,n:mid?5:8});});const lo=D(r===4?-3:r,-1),m=lo<33?lo+12:lo;if(!mid){str(b,4,m,.12,0,.4,{at:.1,rel:.6,n:7});brass(b,3.7,m+12,.06,.1,.5,{at:.3,b:.5,rel:.8});}struck(BASS,b,3.2,m,.34,0,.15,.8);G(2,b,3.5,m);}
      for(let k=0;k<16;k++){struck(BELL,k/4,2,D([14,11,9,7][mod(k,4)]-(k>>2),1),.10*(1-k/20),.7*sin(k),1,1.6);G(0,k/4,.3,D([14,11,9,7][mod(k,4)]-(k>>2),1));}
      line(A1,2,(b,l,d)=>{str(b,l,D(d,1),.17,-.1,.6,{at:.09,rel:.5,n:9});str(b,l,D(d,2),.06,.4,.7,{at:.09,rel:.5,n:6});brass(b,l*.96,D(d,0),.12,.1,.5,{b:.6,at:.08});struck(PIANO,b,l,D(d,1),.16,.1,.6,1);G(1,b,l,D(d,1));},4);                                       // the main theme, as big as it gets
      line(A2,2,(b,l,d)=>{tone(b,l*.97,D(d,1),.115,-.1,.7,{flute:1,scoop:1,vib:.2,at:.04});struck(KALIMBA,b,l+.5,D(d,1),.16,.2,.6,.8);G(1,b,l,D(d,1));},20);
      for(let k=0;k<64;k++){const x=20+k/4,d=hh(x)+[0,2,4,7,9,7,4,2][k%8];struck(KALIMBA,x,.8,D(d,0),.10+.04*(k%4===0),.5*sin(k),.5,.6);G(0,x,.22,D(d,0));}for(let b=20;b<36;b+=2)struck(SNAP,b,.8,D(hh(b),-1)+(b%4?7:0),.24,0,.3,.3);                              // the town: small and busy
      line(B1.split('|').slice(0,4).join('|'),2,(b,l,d)=>{str(b,l,D(d,1),.16,-.1,.6,{at:.07,rel:.4,n:9});brass(b,l*.96,D(d,0),.13,.15,.5,{b:.7,at:.06});str(b,l,D(d,2),.06,.4,.7,{n:6});G(1,b,l,D(d,1));},36);
      for(let k=0;k<64;k++){const x=36+k/4,d=hh(x)+[0,4,2,4][k%4];str(x,.17,D(d,0),k%4?.06:.10,-.5,.3,{at:.01,rel:.07,n:8});G(0,x,.2,D(d,0));if(k%4===0)tom(x,40,k%16?.24:.40);if(k%8===6)tom(x,45,.16);if(k%8===4)snare(x,.10);}}},
    // the Great Emperor. Very slow, very low, and it gets grand in the end
    emperor:{bpm:58,beats:32,root:43,sc:'min',ch:[0,5,2,6,3,0,4,4],room:[.93,.85],echo:.2,vol:1.05,play({D,G,c}){const up=(m,r)=>r===4&&mod(m-43,12)===10?m+1:m;
      for(let b=0;b<32;b+=4){const r=c(b),q=.75+.25*b/32,lo=D(r,-1),m=lo<33?lo+12:lo;[0,2,4].forEach((o,i)=>{brass(b,3.5,up(D(r+o,0),r)-(D(r+o,0)>57?12:0),.10*q,-.4+.4*i,.6,{at:.22,b:.45,rel:.9});waves(b,3.8,up(D(r+o,1),r)-(D(r+o,1)>69?12:0),3,.030*q,-.6+.6*i,.9);});brass(b,3.6,m,.17*q,0,.4,{at:.08,b:.7,rel:.8});G(2,b,3.6,m);boom(b,b%16?.45:.95,31,2.6);tom(b+2,34,.38);tom(b+3,34,.26);tom(b+3.5,36,.30);if(b%16===0)struck(BELL,b,6,43,.20,0,1,4,.006);}
      line('4 . . . 2 . 4 . | 7 . . . 5 . . . | 6 . . . 4 . 6 . | 8 . . . 6 . . . | 7 . . . 5 . 7 . | 9 . . . 7 . . . | 8 . . . 11 . . . | 8 . . . . . - -',2,(b,l,d)=>{const r=c(b);brass(b,l*.95,up(D(d,1),r),.13,-.1,.7,{at:.09,b:.5,rel:.4});str(b,l,up(D(d,1),r),.05,.2,.7,{at:.2,rel:.5,n:6});G(1,b,l,up(D(d,1),r));});
      for(let b=0;b<32;b+=1)struck(SNAP,b+.5,.5,up(D(c(b)+[0,4][b%2],0),c(b)),.10,.3,.4,.3);for(let b=0;b<32;b+=2)G(0,b,1.8,D(c(b)+2,0));}},
    // two small faces look down at him. Tiptoes, and an answer like a chirp
    curious:{bpm:108,beats:48,root:60,ch:[0,0,3,0,1,4,0,4,5,3,4,0],room:[.76,.35],echo:.2,vol:.85,play({D,G,c,tri}){
      line('4 - 7 - 4 - 5 4 | 2 - 4 - - - - - | 5 - 7 - 5 - 3 5 | 4 - 2 - - - - - | 3 - 5 - 8 - 5 3 | 4 - 6 - - - 4 - | 7 - 4 - 2 - 4 - | 1 - 4 - - - - - | 5 - 7 - 9 - 7 5 | 3 - 5 - 7 - - - | 6 - 4 - 8 - 6 - | 7 - - - 7 - - -',2,(b,l,d)=>{struck(SNAP,b,.35,D(d,0),.34,-.1,.35,.18,.003);struck(KALIMBA,b,.6,D(d,1),.09,.2,.5,.4);G(1,b,.4,D(d,0));});
      for(const [b,s] of[[6,[9,11,9]],[14,[7,9,11]],[23,[11,13]],[30,[8,11,8]],[39,[12,14]],[45,[11,14,16]]])s.forEach((d,i)=>{tone(b+i*.5,.32,D(d,1),.085,.4,.6,{flute:1,scoop:-3.5,vib:0,at:.01});G(3,b+i*.5,.3,D(d,1));});                                                        // the chirps slide up into the note
      for(let b=0;b<48;b+=2){const r=c(b),m=D(r+(b%4?4:0),-2),q=m<36?m+12:m;struck(BASS,b,.6,q,.34,0,.08,.2);struck(SNAP,b,.4,q+12,.14,0,.1,.15);G(2,b,.5,q);tri(r).forEach((d,i)=>struck(SNAP,b+1,.25,D(d,-1),.10,-.4+.2*i,.25,.14));G(0,b+1,.3,D(r+2,-1));tick(b+1.5,.03,88);}
      for(let b=0;b<48;b+=4)pad(b,4,tri(c(b)).map(d=>D(d,0)),.012,.6);}}};

  // ---------- sound effects: one bare function each. x runs from 0 to 1 over the sound ----------
  const FX={
    found:[1.1,(x)=>84+7*exp(-3*x)*sin(8/(x+.12)),{g:.16,d:3.2,k:1.3}],                                  // y = sin(8/x): wild at first, then it settles
    accept:[.62,x=>67+[0,4,7,12][min(3,floor(x*5))],{g:.17,d:1.6,k:2,st:5}],                             // y = steps of floor(5x)
    done:[1.9,x=>62+[4,7,12,12,11,12,16,16,16,16,16,16][min(11,floor(x*12))],{g:.17,d:1.1,k:2,st:12,two:7}],   // the first notes of the main theme
    coin:[.26,x=>x<.35?83:88,{g:.11,d:4,k:1.6}],                                                         // y = 83, then 88
    fall:[1.5,x=>88-46*x*x,{g:.10,d:.5,k:1.2}],                                                          // y = -x^2: a thing falling
    freeze:[.9,x=>40+30/(1+9*x),{g:.17,d:1.2,k:1.4}],                                                    // y = 1/x: time running down
    resume:[.45,x=>40+30*x*x*x,{g:.14,d:.2,k:1.4}],                                                      // y = x^3: time running up
    emperor:[2.6,x=>38-3*floor(x*3)*(x>.34?1:0)+.25*sin(x*60),{g:.26,d:.7,k:1.3,two:12}],                // three deep steps
    aurora:[3.2,x=>74+5*cos(Math.PI*x*3)+2.5*cos(Math.PI*x*9)+1.2*cos(Math.PI*x*27),{g:.06,d:.6,k:0,two:7}],   // y = cos(pi x) + cos(3 pi x)/2 + cos(9 pi x)/4
    dawn:[2.4,x=>62+[0,4,7,11,14,14,14,14][min(7,floor(x*8))],{g:.10,d:1.1,k:0,st:8,two:12}],
    warn:[1.0,x=>66+5*tanh(tan(pow(x*3.3,3)/9)),{g:.12,d:.8,k:2.2}],                                     // y = tan(x^3)
    zip:[.34,x=>60+floor(24*sqrt(x))*.9,{g:.08,d:1.6,k:1.8}],                                            // y = sqrt(x)
    zoom:[.5,x=>62+13*tanh(4*x-1),{g:.075,d:1.2,k:.9}],                                                  // y = tanh(x)
    no:[.28,x=>x<.45?55:50,{g:.13,d:1.5,k:2.4}]};
  if(kind==='names')return {tunes:Object.keys(TUNES),fx:Object.keys(FX)};
  if(kind==='tune')return song(TUNES[name]);
  const [len,fy,o]=FX[name];N=floor((len+.5)*SR);L=new Float32Array(N);R=new Float32Array(N);let t1=0,t2=0,py=0,at=0;const n=floor(len*SR),pts=[];
  for(let i=0;i<n;i++){const x=i/n;let y=fy(x);if(o.st){const s=floor(x*o.st);if(abs(y-py)>.01||(!i)){at=i;}y+=2.5*exp(-18*(i-at)/SR);py=fy(x);}t1+=PI2*hz(y)/SR;t2+=PI2*hz(y-(o.two||0))/SR;const f=q=>o.k?tanh(o.k*sin(q))*.8:sin(q)+.2*sin(2*q),e=min(1,i/(SR*.006))*exp(-(o.st?(i-at)/SR*3:x*o.d))*min(1,(n-i)/(SR*.03)),v=(f(t1)+(o.two?.6*f(t2):0))*o.g*e;L[i]+=v*.9;R[i]+=v*.9;if(i%floor(n/160)===0)pts.push([x,fy(x)]);}
  for(const [d,g,k] of[[.11,.34,0],[.17,.26,1],[.23,.18,0],[.31,.12,1]]){const q=floor(d*SR),X=k?R:L;for(let i=N-1;i>=q;i--)X[i]+=(k?L:R)[i-q]*g*.6;}
  return {L,R,len,pts};
}

// ---------- the player: which tune, when ----------
// Tunes are worked out once in a worker, kept as sound (three at a time), and looped. Two tunes swap over by fading.
var MUS={cur:null,want:'',wantT:0,t0:0,force:null,buf:{},fx:{},lru:[],wait:{},rest:0,turn:0,bang:null,bi:0,act:0,hold:false,on:{},w:null,g:null,dead:false,pos:{},night:false,aur:false,wx:'',ts:1};
const MSR=24000;
function musWorker(){if(MUS.w||MUS.dead)return MUS.w;try{const src='const M='+mathsSound.toString()+';onmessage=e=>{const [k,n,sr]=e.data,s=M(k,n,sr);postMessage({k,n,s},[s.L.buffer,s.R.buffer]);};';
    const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(u);w.onmessage=e=>musGot(e.data);w.onerror=()=>{MUS.dead=true;MUS.w=null;};MUS.w=w;}catch(e){MUS.dead=true;}return MUS.w;}
function musGot({k,n,s}){if(!ac)return;const b=ac.createBuffer(2,s.L.length,MSR);b.copyToChannel(s.L,0);b.copyToChannel(s.R,1);
  if(k==='fx'){MUS.fx[n]={b,pts:s.pts,len:s.len};return;}
  delete MUS.wait[n];MUS.buf[n]={b,beats:s.beats,bpm:s.bpm,notes:s.notes};MUS.lru=MUS.lru.filter(q=>q!==n);MUS.lru.push(n);
  const soon=soonTunes(),most=soon.length?9:4;while(MUS.lru.length>most){const o=MUS.lru.find(q=>q!==MUS.cur?.n&&q!==n&&!soon.includes(q))||MUS.lru.find(q=>q!==MUS.cur?.n&&q!==n);if(!o)break;MUS.lru.splice(MUS.lru.indexOf(o),1);delete MUS.buf[o];}}
function musNeed(n){if(MUS.buf[n]){MUS.lru=MUS.lru.filter(q=>q!==n);MUS.lru.push(n);return true;}if(!MUS.wait[n]&&ac&&musWorker()){MUS.wait[n]=1;MUS.w.postMessage(['tune',n,MSR]);}return false;}
function musOut(){if(!MUS.g||MUS.g.context!==ac){MUS.g=ac.createGain();MUS.g.gain.value=0;MUS.g.connect(ac.destination);}return MUS.g;}
// one short maths sound. True if it played (so the old sound can stand in while the first ones are being worked out)
function mfx(n,v=1,rate=1){if(!ac||SET.sfx<=0)return SET.sfx<=0;const f=MUS.fx[n];if(!f)return false;try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=f.b;s.playbackRate.value=rate;g.gain.value=v*.8;s.connect(g).connect(acOut());s.start();MUS.on.fx=n;return true;}catch(e){return false;}}
function musStop(fadeS=1.2){const c=MUS.cur;if(!c)return;MUS.cur=null;MUS.pos[c.n]=[((ac.currentTime-c.t0)%c.len+c.len)%c.len,performance.now()];try{const t=ac.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,fadeS/4);c.s.stop(t+fadeS*1.6);}catch(e){}}
function musPlay(n,level,fadeS=2,from=null){const B=MUS.buf[n];if(!B)return;musStop(Math.max(.5,fadeS));const t=ac.currentTime+0.05,s=ac.createBufferSource(),g=ac.createGain(),old=MUS.pos[n],off=from!=null?from%B.b.duration:old&&!MUS.force&&performance.now()-old[1]<150000&&n!=='menu'?old[0]:0;   // back within a couple of minutes: carry on from there
  s.buffer=B.b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(level,t,fadeS/4);s.connect(g).connect(musOut());s.start(t,off);MUS.cur={n,s,g,level,t0:t-off,len:B.b.duration};MUS.t0=performance.now();}
// the tune for this moment: [name, how loud, does it take rests]
// how loud the music is, compared with the slider: soft under speech in scenes, silent while people talk in the valley, quiet while you are busy, loud when you stand still
const MIX={bg:.42,climb:.62,menu:.55,loud:1.6,scene:.72,talk:.36},IDLE=10000,BANG=['dance','rush','run','climb'];
// ---------- the score: every scene has ONE tune, from its first picture to its last. Only two scenes have a second one, because there the story turns from calm to danger.
// The number is the step of the scene (the pictures in p6, p70, p73, p74) where a tune begins. A tune never changes while somebody speaks ----------
const SCORE={
  dock:[[0,'sea',.62],[3,'thrill',.95]],     // goodbye · from the moment the blizzard comes
  arch:[[0,'reveal',1]],slide:[[0,'slide',.75]],igloo:[[0,'emperor',.95]],night:[[0,'night',.8]],wave:[[0,'valley',.7]],
  crack:[[0,'melt',.9],[10,'thrill',.95]],   // the talk about the melting ice · from the moment the ice breaks
  top:[[0,'home',.85]],bear:[[0,'villain',1.1]],bed:[[0,'night',.7]],feast:[[0,'feast',.8]],buoy:[[0,'slide',.6]],radio:[[0,'station',.6]],gen:[[0,'curious',.7]],wake:[[0,'mystery',.8]]};
// somebody is speaking right now
const talking=()=>dOpen||voiceOn()||!!SAY.k||!!ROBO.u||$('capSay').classList.contains('on');
// the tune for the scene that is on now: [step, name, how loud], or undefined if the scene has no tune of its own. While somebody speaks, it stays what it was
function sceneCue(){const s=cut&&cut.score&&SCORE[cut.score];if(!s)return undefined;let q=s[0];for(const c of s)if(cut.i>=c[0])q=c;if(cut.cue&&cut.cue!==q&&talking())q=cut.cue;return cut.cue=q;}
// what will be needed soon, so it is worked out before its moment comes (that takes a few seconds on a slow device)
function soonTunes(){if(cut&&cut.score){const own=(SCORE[cut.score]||[]).filter((c,i,a)=>(a[i+1]?a[i+1][0]:1e9)>cut.i).map(c=>c[1]);return [...own,...({dock:['curious','run'],arch:['slide','emperor'],slide:['valley','emperor'],top:['villain'],crack:['climb','home']}[cut.score]||[]),MUS.turn%2?'valley':'steps'];}
  if(stage==='intro')return ['sea','thrill'];if(stage!=='play')return [];
  if(chapter==='wake')return ['curious','run','reveal'];if(chapter==='flee')return ['reveal','slide'];if(chapter==='valley')return ['valley','emperor'];
  if(chapter==='free'){if(EPI.k===1)return ['night'];if(EPI.k===3)return ['melt','thrill'];if(EPI.k===4&&CL.on)return ['climb','home'];if(questsOpen()&&!awake())return ['lone','curious','mystery','station'];}return [];}
function musTalking(){return dOpen||!!ROBO.u||ROBO.nodes.length>0||CRT.say>0||$('capSay').classList.contains('on')||!!cut&&(voiceOn()||!!SAY.k||$('caption').style.opacity==='1'&&!!$('caption').textContent);}
// anything you do counts as being busy
const musBusy=()=>{MUS.act=performance.now();};
for(const e of['keydown','pointerdown','pointerup','touchmove','wheel'])addEventListener(e,musBusy,{capture:true,passive:true});
addEventListener('pointermove',e=>{if(e.buttons||document.pointerLockElement)musBusy();},{capture:true,passive:true});
addEventListener('pointerdown',()=>{MUS.hold=true;},{capture:true,passive:true});for(const e of['pointerup','pointercancel','blur'])addEventListener(e,()=>{MUS.hold=false;},{capture:true,passive:true});
function musIdle(){const p=player.position,v=Math.hypot(p.x-(MUS.px||0),p.y-(MUS.py||0),p.z-(MUS.pz||0));MUS.px=p.x;MUS.py=p.y;MUS.pz=p.z;
  if(v>.05||MUS.hold||stage!=='play'||cut||dOpen||inputLock||chapter==='wake'||CL.on||slideP||FISH.o||CRT.on||TUNE.on||DISCO.on||chapter==='none'||NIGHT.force!=null||Object.values(keys).some(Boolean)||document.querySelector('#inv.open,#map.open,#tasks.open,#market.open,#reel.open'))musBusy();return performance.now()-(MUS.act||0);}
function musMix(){if(MUS.force)return 1;if(stage==='menu'||stage==='creator')return MIX.menu;if(cut&&stage==='play')return performance.now()<FILM.hush&&!talking()?.04:talking()?MIX.talk:MIX.scene;   // in a scene the music plays on, softer while somebody speaks
  if(stage==='play'&&musTalking()){MUS.said=performance.now();return 0;}if(performance.now()-(MUS.said||-1e9)<1400&&cut)return 0;   // stay silent between two lines
  return (MUS.bang?MIX.loud:CL.on?MIX.climb:MIX.bg)*(voiceOn()?.4:1);}   // a remark while you walk only turns it down
function musPick(){if(MUS.force)return [MUS.force,1.15,0];
  if(MUS.bang&&stage==='play')return [MUS.bang,1,0];
  if(cut&&stage==='play'){const q=sceneCue();if(q!==undefined)return [q[1],q[2],0];if(MUS.cur)return [MUS.cur.n,MUS.cur.level,0];}   // one tune for the whole scene (SCORE). A short shot without a tune of its own keeps what is playing
  if(DISCO.on||DISCO.k>.3||TUNE.on)return null;                                       // the secret party and the radio dial have their own sound
  if(stage==='menu')return ['menu',.85,0];if(stage==='creator')return ['menu',.6,0];
  if(stage==='net')return ['steps',.5,0];if(stage==='intro')return ['sea',INT.ph==='ext'?1:.62,0];if(stage!=='play')return null;
  if(chapter==='dock')return ['storm',.62,0];if(chapter==='wake')return ['curious',.8,0];if(chapter==='arch')return ['reveal',.9,0];if(chapter==='slide')return ['slide',.75,0];if(chapter==='iglooCine')return ['emperor',.8,0];if(chapter==='flee')return ['run',.7,0];
  if(chapter!=='free')return ['valley',.6,0];
  if(EPI.k===4)return CL.on?['climb',.72,0]:CL.top?['home',.85,0]:['storm',.68,0];
  if(NIGHT.force!=null)return ['night',.8,0];
  if(FRING.length)return ['feast',.72,0];
  if(BOOT.on)return BOOT.ph==='setup'?['curious',.7,0]:BOOT.ph==='finish'?['station',.6,0]:null;   // the loading screen, and the silence when it gets stuck
  if(curRoom&&curRoom.kind==='station'&&!awake())return ['lone',.6,0];                             // an empty hut
  if(CRT.on||curRoom&&curRoom.kind==='station')return ['station',.55,0];
  if(curRoom&&curRoom.kind==='cave')return ['cave',.8,1];
  if(WEA.k==='storm'&&WEA.cur.snow>.3&&!curRoom)return ['storm',.55,0];
  if(!curRoom&&Math.hypot(player.position.x-PLAZA.x,player.position.z-PLAZA.z)<MKR&&NIGHT.k<.6)return ['market',.52,1];
  if(NIGHT.k>.5&&WEA.aur>.35)return ['prime',.8,1];   // the southern lights
  if(NIGHT.k>.5)return [MUS.turn%2?'night':'stars',.75,1];
  return [MUS.turn%2?'valley':'steps',.66,1];}
const MKR=26,MQUIET=75,MREST=35;   // near the market · a tune plays to its end (this many seconds at least), then the valley is quiet for a while and the next tune takes its turn
const voiceOn=()=>{const a=VOICE.a;return !!a&&!a.paused&&!a.ended&&!a.error&&a.currentTime>0;};   // a recording that can really be heard (most lines have none yet)
const musTalk=()=>voiceOn()||!!ROBO.u||ROBO.nodes.length>0||CRT.say>0;
function musVol(slow){if(!ac)return;const m=musMix(),v=Math.min(1.7,SET.music*m*1.15),up=v>(MUS.v||0);MUS.v=v;musOut().gain.setTargetAtTime(v,ac.currentTime,slow||(m===0?.15:up?.7:.3));}
function musTick(){if(!ac||MUS.dead||document.hidden)return;const now=performance.now(),dt=Math.min(1,(now-(MUS.last||now))/1000);MUS.last=now;if(ac.state!=='running')return;
  if(!MUS.on.asked){MUS.on.asked=1;if(musWorker())for(const n of mathsSound('names').fx)MUS.w.postMessage(['fx',n,MSR]);}
  // ten seconds without doing anything: a banger. The first move brings the quiet music back
  const idle=musIdle();if(idle>IDLE*.4&&!MUS.bang)musNeed(BANG[MUS.bi%BANG.length]);
  if(idle>IDLE&&!MUS.bang&&MUS.buf[BANG[MUS.bi%BANG.length]]&&SET.music>0){MUS.bang=BANG[MUS.bi++%BANG.length];MUS.pos={};}
  else if(MUS.bang&&idle<IDLE){MUS.bang=null;if(MUS.cur&&!cut)musStop(1);}
  else if(MUS.bang&&MUS.cur&&MUS.cur.n===MUS.bang&&ac.currentTime-MUS.cur.t0>MUS.cur.len*(MUS.cur.len<50?2:1)-2){const n=BANG[MUS.bi%BANG.length];if(musNeed(n)){MUS.bang=n;MUS.bi++;}}   // still there? then the next one
  musVol();
  if(SET.music<=0){if(MUS.cur)musStop(.4);return;}
  const w=musPick(),key=w?w[0]:'';if(key!==MUS.want){MUS.want=key;MUS.wantT=now;MUS.rest=0;}
  if(!w){if(MUS.cur)musStop(1);return;}
  if(w[2]&&!MUS.force){if(MUS.rest>0){MUS.rest-=dt;if(MUS.cur)musStop(4);return;}const m=MUS.cur;if(m&&m.n===key&&ac.currentTime-m.t0>m.len*Math.ceil(MQUIET/m.len)-3.5){musStop(4);MUS.pos={};MUS.rest=MREST;MUS.turn++;MUS.want=(musPick()||[''])[0];return;}}
  const cue=!!cut&&stage==='play'&&sceneCue()!==undefined&&!MUS.force;
  if(!musNeed(key))return;
  if(!Object.keys(MUS.wait).length){const n=soonTunes().find(q=>!MUS.buf[q]);if(n)musNeed(n);}   // have the next tunes ready before their moment
  if(MUS.cur&&MUS.cur.n===key){if(Math.abs(MUS.cur.level-w[1])>.02){MUS.cur.level=w[1];MUS.cur.g.gain.setTargetAtTime(w[1],ac.currentTime,.5);}return;}
  if(cue){if(MUS.cur&&talking())return;musPlay(key,w[1],{thrill:1.2,villain:1.4}[key]||1.8,0);return;}   // a tune that is ready a moment late waits until nobody speaks
  if(!MUS.force&&!MUS.bang&&(now-MUS.wantT<600||MUS.cur&&now-MUS.t0<2500))return;                 // never hop between tunes when you walk along a border
  musPlay(key,w[1],MUS.force?.5:MUS.bang?1.2:2);}
setInterval(musTick,200);
// every frame: the moments that have a sound of their own
function musFrame(){if(!ac||stage!=='play')return;{const q=cut?sceneCue():undefined,n=q?q[1]:'';if(n!==MUS.cueN){MUS.cueN=n;MUS.cueT=performance.now();if(n)musTick();}}   // a new moment: change the tune on the spot
  const T=Math.min(SHOT.ts,CL.on?CL.ts:1);if(T<.3&&MUS.ts>=.3)mfx('freeze',CL.on?.55:1);else if(T>=.3&&MUS.ts<.3)mfx('resume',CL.on?.5:1);MUS.ts=T;
  if(chapter!=='free')return;const n=NIGHT.k>.5,a=WEA.aur>.35&&!curRoom,k=WEA.k;
  if(MUS.night&&!n)mfx('dawn');if(a&&!MUS.aur)mfx('aurora');if(k==='storm'&&MUS.wx&&MUS.wx!=='storm')mfx('warn',.8);MUS.night=n;MUS.aur=a;MUS.wx=k;}
// the first tap anywhere wakes the sound up (browsers keep a page silent until then); a hidden page is silent
function musWake(){audioOn();if(ac&&ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{});}
for(const e of['pointerup','click','keydown','touchend'])addEventListener(e,musWake,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{});});

// ---------- Options > Hear the maths: every tune and sound, its graph and its formula ----------
const TUNEINFO={dance:['Ice Breaker','When you stand still','chords · (1 − e^(−6mod(x, 1)))','A dance beat. The chords duck away on every beat and jump back, so everything bounces.'],rush:['Little Blue Rush','When you stand still','the main theme at 174 beats a minute','Two basses play almost the same note, s(ft) + s(1.01ft), and that makes them growl.'],run:['Wait for Me!','Running after the chicks','a push where mod(3k, 8) < 3','Eight steps, split into 3 + 3 + 2. The uneven beat keeps pulling you forward.'],prime:['One More Wave','Under the southern lights','y = sin(x) + sin(2x)/2 + sin(3x)/3 + ...','It starts as one plain wave and gets one more at a time. The bells ring only on prime numbers.'],steps:['Small Footprints','Walking in the valley','y = c(x) + q(mod(2x, 8)) · t = x + 0.02(1 + sin(7x))','A slow piano. Every note lands a tiny bit late, like a real player.'],stars:['Count the Stars','Night','y₁ = c(mod(4x, 5)) · y₂ = c(mod(2x, 3))','One line counts to five and the other counts to three, so the pattern keeps changing.'],menu:['Little Blue World','Main menu','y = c(x) + p(|mod(2x, 8) − 4|)','c is the chord. The rolling notes walk up it and back down, for ever.'],sea:["The Captain's Waltz",'On the ship','mod(x, 3) = 0 : bass · else : chord','Three beats in a bar, like a boat rocking.'],
  valley:['Valley Morning','Walking in the valley','y = P(round(3sin(πx/8) + 2sin(3πx/8) + 1.6cos(πx/32)))','Three waves added up, then rounded to the nearest note. It only plays where mod(20x, 16) < 5.'],night:['Southern Lights','Night','y = a + (b − a)(1 + tanh(1.6(x − 6.4)))/2','The high voice slides like the lights in the sky. Bells ring where mod(6x, 8) < 3.'],
  market:['Market Day','The market','y = chord(mod(⌊24x⌋, 3))','One line that jumps between three notes 24 times a beat. Your ear hears a chord.'],storm:['Icequake','Storms and the cracking ice','y = 62 + 5tanh(tan((0.38x)³ / 20))','The siren. The drums are a pitch that drops: 46 + 170e^(−32t).'],
  climb:['The Climb','The rescue','y = c(x) + 2|mod(4x, 6) − 3|','The main theme again, in a minor key and nearly twice as fast.'],slide:['The Big Slide','Sliding down to the valley','y = c(x) + 2⌊4mod(5x/4, 1)⌋','A saw wave: up four steps, then back to the start.'],
  cave:['Crystal Cave','The ice cave','y = P(round(3.4 + 3sin(10x) + 1.5sin(2x/7)))','Drips. The two waves never line up again, so it never repeats itself inside the loop.'],station:['TEF Station','The station','y = chord(mod(⌊24x⌋, 4))','The high beeps spell T E F in Morse code.'],
  feast:['Dinner Is Ready!','The feast','x = ⌊3t⌋ / 3','Three steps to every beat. That makes a jig.'],home:['Home Again','The end of the rescue','y = c(x) + p(3 − |mod(3x, 6) − 3|)','The main theme, slow, with three notes to a beat.']};
// the scene music has its own list
const SCENEINFO={title:['Earth Voyagers','Not in the story, only here to listen to','2, 4, 7 · 6, 5, 4 · 5, 7, 9, 8','One big hit and the start of the main theme. Many scene tunes hide these notes.'],curious:['Two Small Faces','Waking up','y = 2.5 up into the note: m − 3.5e^(−18t)','Tiptoes, and an answer like a chirp: the high voice slides up into every note.'],thrill:['White Wall','The blizzard and the icequake','y = r + [0, 0, 1, 0, 0, 3, 1, 0]','Eight short notes over and over. Every bar one more thing starts to move.'],lone:['Left Behind','The empty station','the main theme in minor','One finger on a soft piano, with a lot of room around it.'],rise:['Toward the Light','Not in the story, only here to listen to','how loud = (x / 8)²','Eight beats that only go up. The tune after it is the landing.'],
  reveal:['Valley of Emperors','Into the valley','W(x) = sin(x) + sin(2x)/2^1.2 + sin(3x)/3^1.2 ...','The main theme, as big as it gets.'],emperor:['His Majesty','The Great Emperor','b = 0.45 · louder means brighter','Very low brass. When it gets louder it also gets brighter, like a real horn.'],mystery:['Someone Is Watching','The sleeping computer','y = c(x) + [0, 4, 7, 9, 7, 4]','A music box in threes. One note is too high for the key, and that makes it strange.'],melt:['Meltwater','The melting ice','y = c(x) + [9, 7, 4, 2, 7, 4, 2, 0]','Every little run of notes goes down, like water.'],
  quake:['It Breaks!','Not in the story, only here to listen to','y = 57 + 24(x / 12)²','Drums in 3 + 3 + 2. The siren at the end is x squared.'],plea:['Our Little Ones','Not in the story, only here to listen to','the main theme in minor, an octave lower','One low string player, and a second one who joins to help.'],hero:['Leave It to Me!','Not in the story, only here to listen to','a drum at x = 0, 1/2 and 3/4 of every beat','The main theme as a march with a galloping drum.'],villain:['Red Eyes','The bear','y = 0, 1 · two notes side by side','The two closest notes there are, and a slow heart: boom-boom, rest.']};
Object.assign(TUNEINFO,SCENEINFO);
const FXINFO={accept:['New quest','y = 67 + step(⌊5x⌋)'],done:['Quest complete','the first notes of the main theme'],found:['Found it','y = 84 + 7e^(−3x) · sin(8/x)'],coin:['Next step','y = 83, then 88'],no:['Not enough','y = 55, then 50'],fall:['Falling icicle','y = 88 − 46x²'],freeze:['Time slows','y = 40 + 30/(1 + 9x)'],resume:['Time runs again','y = 40 + 30x³'],
  emperor:['The Emperor','y = 38 − 3⌊3x⌋'],aurora:['Lights in the sky','y = 5cos(3πx) + 2.5cos(9πx) + 1.2cos(27πx)'],dawn:['Morning','y = 62 + step(⌊8x⌋)'],warn:['Blizzard coming','y = 66 + 5tanh(tan((3.3x)³ / 9))'],zip:['Open the bag','y = 60 + √x'],zoom:['Open the map','y = 62 + 13tanh(4x − 1)']};
const MSHOW={k:'tune',n:'menu',fxT:0,raf:0};
function openMaths(){const chip=(k,n,t)=>`<button type="button" class="chip" data-mk="${k}" data-mn="${n}" aria-pressed="false">${t}</button>`;
  panel('Hear the maths',`<div class="mathTop"><canvas id="mathG" role="img" aria-label="Graph of the sound that is playing"></canvas><p id="mathF"></p><p class="sub" id="mathN"></p></div><div class="mathL"><h4>Tunes</h4><div class="row">${Object.entries(TUNEINFO).filter(([n])=>!SCENEINFO[n]).map(([n,i])=>chip('tune',n,i[0])).join('')}</div><h4>Scene music</h4><div class="row">${Object.entries(SCENEINFO).map(([n,i])=>chip('tune',n,i[0])).join('')}</div><h4>Sounds</h4><div class="row">${Object.entries(FXINFO).map(([n,i])=>chip('fx',n,i[0])).join('')}</div><h4>The valley</h4><div class="row">${Object.entries(NATINFO).map(([n,i])=>chip('nat',n,i[0])).join('')}</div></div>`);
  mathsPick('tune',MUS.cur&&TUNEINFO[MUS.cur.n]?MUS.cur.n:'menu');cancelAnimationFrame(MSHOW.raf);MSHOW.raf=requestAnimationFrame(mathsDraw);}
function mathsPick(k,n){MSHOW.k=k;MSHOW.n=n;const I=k==='tune'?TUNEINFO[n]:k==='fx'?FXINFO[n]:NATINFO[n];if(k==='tune')MUS.force=n;else{MSHOW.fxT=performance.now();if(k==='fx')mfx(n,1.2);else{if(MSHOW.s)try{MSHOW.s.stop();}catch(e){}SND.lb=null;if(ac)sndBus().gain.value=1;MSHOW.s=snd1(n,.55);}}
  $('mathF').textContent=k==='tune'?I[2]:I[1];$('mathN').textContent=SET.music<=0&&k==='tune'?'Music is off. Turn it on in Options to hear this.':SET.sfx<=0&&k!=='tune'?'Sound effects are off. Turn them on in Options to hear this.':k==='tune'?I[1]+'. '+I[3]:k==='nat'?I[2]+' This graph is the sound wave itself.':'x runs from 0 to 1 while you hear it. y is how high the sound is.';
  document.querySelectorAll('#mpB [data-mk]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mk===k&&b.dataset.mn===n)));}
function mathsDraw(){const c=$('mathG');if(!c||$('mPanel').hidden||stage!=='menu'){MUS.force=null;return;}MSHOW.raf=requestAnimationFrame(mathsDraw);
  const r=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w)return;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r);}
  const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.fillStyle='#0d1330';g.fillRect(0,0,w,h);const COL=['#6fe3d2','#ffd54a','#ff8f6b','#c79bff'],nat=MSHOW.k==='nat',fx=MSHOW.k==='fx',B=nat?SND.lb:fx?MUS.fx[MSHOW.n]:MUS.buf[MSHOW.n];
  const grid=(x0,x1,y0,y1,sx,sy)=>{g.lineWidth=1;for(let x=Math.ceil(x0/sx)*sx;x<=x1+1e-6;x+=sx){g.strokeStyle=Math.round(x/sx)%4?'#1c2550':'#2c3a78';g.beginPath();g.moveTo((x-x0)/(x1-x0)*w,0);g.lineTo((x-x0)/(x1-x0)*w,h);g.stroke();}for(let y=Math.ceil(y0/sy)*sy;y<=y1;y+=sy){g.strokeStyle=y%12?'#1c2550':'#2c3a78';const Y=h-(y-y0)/(y1-y0)*h;g.beginPath();g.moveTo(0,Y);g.lineTo(w,Y);g.stroke();}};
  const dot=(x,y,q)=>{g.fillStyle=q+'44';g.beginPath();g.arc(x,y,10,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,4.2,0,7);g.fill();};
  g.lineCap='round';g.lineJoin='round';
  if(!B){grid(0,16,36,84,1,6);g.fillStyle='#cfd6ff';g.font='700 15px "Pixelify Sans",sans-serif';g.textAlign='center';g.fillText(MUS.dead?'This browser cannot work out the music.':'Working it out...',w/2,h/2);return;}
  if(nat){const D=B.getChannelData(0),k=(performance.now()-MSHOW.fxT)/1000/B.duration,n=Math.floor(w/3);grid(0,1,-12,12,1/16,3);g.lineWidth=2;for(let i=0;i<n;i++){let hi=0,lo=0;const a=Math.floor(i/n*D.length),b=Math.floor((i+1)/n*D.length),st=Math.max(1,(b-a)>>5);for(let q=a;q<b;q+=st){const v=D[q];if(v>hi)hi=v;if(v<lo)lo=v;}g.strokeStyle=COL[0];g.globalAlpha=i/n<k?1:.35;g.beginPath();g.moveTo(i*3+1.5,h/2-hi*h*.44-.5);g.lineTo(i*3+1.5,h/2-lo*h*.44+.5);g.stroke();}g.globalAlpha=1;if(k<1)dot(k*w,h/2,COL[1]);else if(MSHOW.n==='flakes'&&MSHOW.s){try{MSHOW.s.stop();}catch(e){}MSHOW.s=null;}return;}
  if(fx){const P=B.pts,ys=P.map(p=>p[1]),lo=Math.min(...ys)-4,hi=Math.max(...ys)+4,X=x=>14+x*(w-28),Y=y=>h-(y-lo)/(hi-lo)*h,k=Math.min(1.02,(performance.now()-MSHOW.fxT)/1000/B.len);grid(0,1,lo,hi,1/16,3);g.lineWidth=3.5;
    for(const [a,b,al] of[[0,1,.32],[0,k,1]]){g.globalAlpha=al;g.strokeStyle=COL[1];g.beginPath();let up=true,py=0;for(const [x,y] of P){if(x<a||x>b)continue;if(up||Math.abs(y-py)>(hi-lo)*.12&&/st|accept|done|dawn|coin|no|emperor/.test(MSHOW.n)){g.moveTo(X(x),Y(y));up=false;}else g.lineTo(X(x),Y(y));py=y;}g.stroke();}g.globalAlpha=1;
    if(k<1){const p=P[Math.min(P.length-1,Math.floor(k*P.length))];dot(X(p[0]),Y(p[1]),COL[1]);}return;}
  const cu=MUS.cur,play=cu&&cu.n===MSHOW.n,now=play?((ac.currentTime-cu.t0)%cu.len+cu.len)%cu.len*B.bpm/60:0,W=w<420?10:16,x0=now-W*.3,x1=x0+W,ms=B.notes.map(n=>n[2]),lo=Math.min(...ms)-3,hi=Math.max(...ms)+4,X=x=>(x-x0)/W*w,Y=y=>h-(y-lo)/(hi-lo)*h;grid(x0,x1,lo,hi,1,6);
  const dots=[];for(const [b0,l,y0,i,ye] of B.notes)for(const wrap of[-B.beats,0,B.beats]){const b=b0+wrap;if(b>x1||b+l<x0)continue;const live=now>=b&&now<b+l,f=u=>ye===y0?y0+(i===1?1.6*Math.exp(-u*14):0):y0+(ye-y0)*(.5+.5*Math.tanh((u-l*.8)*1.6));
    g.strokeStyle=COL[i];g.lineWidth=i===1?4:i===2?3.5:2.5;g.globalAlpha=live?1:i===0?.45:.72;g.beginPath();const n=ye===y0&&i!==1?1:14;for(let q=0;q<=n;q++){const u=l*.93*q/n;q?g.lineTo(X(b+u),Y(f(u))):g.moveTo(X(b),Y(f(0)));}g.stroke();if(live&&now-b<l*.93)dots.push([X(now),Y(f(now-b)),COL[i]]);}
  g.globalAlpha=1;g.strokeStyle='#ffffff55';g.lineWidth=1.5;g.beginPath();g.moveTo(X(now),0);g.lineTo(X(now),h);g.stroke();if(play)dots.forEach(d=>dot(...d));
  g.fillStyle='#8f9be0';g.font='700 13px "Pixelify Sans",sans-serif';g.textAlign='left';g.fillText('y = how high',8,16);g.textAlign='right';g.fillText('x = time in beats',w-8,h-8);}
$('mpB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.maths){audioOn();clickSnd();openMaths();}else if(b.dataset.mk)mathsPick(b.dataset.mk,b.dataset.mn);});
// ====================================================================
// SOUNDS OF THE VALLEY: penguins, chicks, wind, falling snow, water, fire and footsteps.
// No sound files here either: each one is worked out from functions the first time it is needed, then played at the place it comes from.
// ====================================================================
const SSR=24000,SND={b:{},bus:null,loop:{},next:2,gust:4,tick:0,wd:99,fire:99,sp:0,lx:0,ly:0,lz:0,after:[],last:'',n:0};
const NATURE={
  // a grown emperor penguin has two voices at the same time, a little apart. Where they meet the sound buzzes: s(f t) + s(1.045 f t)
  call:{v:3,make(q){const syl=[[[0,.17],[.22,.10],[.37,.10],[.52,.46]],[[0,.12],[.17,.12],[.34,.34],[.74,.22]],[[0,.30],[.36,.10],[.50,.38]]][q],f0=[286,268,304][q];return penguin(syl,f0,.07);}},
  honk:{v:4,make(q){return penguin([[[0,.20]],[[0,.11],[.15,.15]],[[0,.27]],[[0,.09],[.13,.09],[.26,.12]]][q],[300,322,276,336][q],[.12,.09,-.10,.14][q]);}},
  // a chick whistles: the pitch goes up and comes down again, y = f + b sin(pi u)
  cheep:{v:4,make(q){return whistle([[[0,.09],[.13,.09]],[[0,.10]],[[0,.07],[.10,.07],[.20,.10]],[[0,.12],[.17,.07]]][q],[2350,2600,2480,2200][q],780,.2);}},
  joy:{v:2,make(q){return whistle([[0,.06],[.08,.06],[.16,.06],[.24,.13]],[2300,2500][q],700,.5);}},
  sad:{v:2,make(q){return whistle([[0,.24],[.34,.30]],[2900,2700][q],-850,0);}},
  snooze:{v:2,make(q){const n=1.7*SSR|0,a=new Float32Array(n);let l=0,m=0;for(let i=0;i<n;i++){const t=i/SSR,u=t<.8?Math.sin(Math.PI*t/.8)**2:t>1?.55*Math.sin(Math.PI*(t-1)/.7)**2:0;l+=(Math.random()*2-1-l)*(.05+.05*u);m+=(l-m)*.12;a[i]=(m*5+.16*Math.sin(2*Math.PI*(118+q*16)*t)*(Math.sin(2*Math.PI*21*t)>0?1:.35))*u;}return a;}},
  // steps: a handful of tiny crunches (snow), one tap that rings (ice), a thump (wood). All of them soft, as if heard through a hood
  snow:{v:4,make:()=>crunch(.17,15,.10,.24,.05)},path:{v:4,make:()=>crunch(.11,7,.05,.36,.06)},stone:{v:3,make:()=>crunch(.09,3,.02,.30,.10)},
  ice:{v:3,make(q){return ring(.10,[[1180+q*70,75,.30],[610+q*30,60,.6]],.3,.35);}},wood:{v:3,make(q){return ring(.16,[[186+q*11,32,1],[402+q*18,46,.45]],.35,.14);}},
  scrape:{v:3,make(){const n=.30*SSR|0,a=new Float32Array(n);let l=0,b=0;for(let i=0;i<n;i++){const u=i/n,x=Math.random()*2-1;l+=(x-l)*.35;b+=(l-b)*.05;a[i]=(l-b)*Math.sin(Math.PI*Math.sqrt(u))**2;}return a;}},
  splash:{v:3,make(q){const n=.7*SSR|0,a=new Float32Array(n);let l=0,b=0;for(let i=0;i<n;i++){const t=i/SSR,x=Math.random()*2-1;l+=(x-l)*(.5*Math.exp(-5*t)+.06);b+=(l-b)*.03;a[i]=(l-b)*(1-Math.exp(-220*t))*Math.exp(-6.5*t);}for(let k=0;k<7;k++){const t0=.08+k*.06+Math.random()*.04,f=420+Math.random()*700,j=t0*SSR|0;for(let i=0;i<.05*SSR&&i+j<n;i++){const t=i/SSR;a[i+j]+=.16*Math.sin(2*Math.PI*(f*t+f*7*t*t))*Math.exp(-70*t)*Math.min(1,i/40);}}return a;}},
  lap:{v:3,make(){const n=2.2*SSR|0,a=new Float32Array(n);let l=0,m=0;for(let i=0;i<n;i++){const u=i/n,e=Math.sin(Math.PI*Math.pow(u,.7))**2,x=Math.random()*2-1;l+=(x-l)*(.03+.09*e);m+=(l-m)*.2;a[i]=m*e*(1+.4*Math.sin(u*31));}return a;}},
  // loops: tiny flakes landing (each one a grain a few thousandths of a second long), a fire, blades on ice
  flakes:{loop:1,v:1,make(){const n=6*SSR,a=new Float32Array(n);let l=0;for(let i=0;i<n;i++){l+=(Math.random()*2-1-l)*.55;a[i]=l*.020;}for(let k=0;k<420;k++){const j=Math.random()*n|0,f=2400+Math.random()*3400,g=.05+.25*Math.random()**3,d=500+Math.random()*900;for(let i=0;i<200;i++)a[(i+j)%n]+=g*Math.sin(2*Math.PI*f*i/SSR)*Math.exp(-d*i/SSR)*Math.min(1,i/8);}return a;}},
  fire:{loop:1,v:1,make(){const n=5*SSR,a=new Float32Array(n);let l=0,m=0;for(let i=0;i<n*2;i++){l+=(Math.random()*2-1-l)*.03;m+=(l-m)*.05;if(i>=n)a[i-n]=(l-m)*1.6*(1+.5*Math.sin((i-n)/n*Math.PI*6));}for(let k=0;k<46;k++){const j=Math.random()*n|0,g=.12+.6*Math.random()**3,d=260+Math.random()*700;let q=0;for(let i=0;i<500;i++){q+=(Math.random()*2-1-q)*.6;a[(i+j)%n]+=g*q*Math.exp(-d*i/SSR);}}return a;}},
  glide:{loop:1,v:1,make(){const n=3*SSR,a=new Float32Array(n);let l=0,b=0;for(let i=0;i<n*2;i++){const x=Math.random()*2-1;l+=(x-l)*.42;b+=(l-b)*.10;if(i>=n)a[i-n]=(l-b)*(1+.25*Math.sin((i-n)/n*Math.PI*34));}return a;}}};
function penguin(syl,f0,bend){const L=syl[syl.length-1],n=(L[0]+L[1]+.05)*SSR|0,a=new Float32Array(n);let p1=0,p2=0,l=0;const W=[];for(let h=1;h<=11;h++){const f=h*f0;W.push(.10+Math.exp(-(((f-1050)/620)**2)));}
  for(const [t0,d] of syl){const j=t0*SSR|0,m=d*SSR|0;for(let i=0;i<m&&i+j<n;i++){const u=i/m,f=f0*(1+bend*Math.sin(Math.PI*u)-.03*u);p1+=f/SSR;p2+=f*1.045/SSR;let v=0;for(let h=1;h<=11;h++)v+=W[h-1]*(Math.sin(2*Math.PI*h*p1)+.8*Math.sin(2*Math.PI*h*p2))/Math.sqrt(h);const e=Math.min(1,u*9)*Math.min(1,(1-u)*5);l+=(v-l)*.5;a[i+j]+=l*e;}}return a;}
function whistle(syl,f0,b,up){const L=syl[syl.length-1],n=(L[0]+L[1]+.03)*SSR|0,a=new Float32Array(n);let p=0;syl.forEach(([t0,d],k)=>{const j=t0*SSR|0,m=d*SSR|0;for(let i=0;i<m&&i+j<n;i++){const u=i/m,f=f0*(1+up*.12*k)+(b<0?b*u:b*Math.sin(Math.PI*u));p+=f/SSR;a[i+j]+=(Math.sin(2*Math.PI*p)+.16*Math.sin(4*Math.PI*p))*Math.sin(Math.PI*Math.pow(u,.7))**1.3;}});return a;}
function crunch(len,grains,spread,lp,thump){const n=len*SSR|0,a=new Float32Array(n);for(let g=0;g<grains;g++){const t0=spread*Math.random()**1.4,j=t0*SSR|0,m=60+Math.random()*150|0,v=(1-t0/(spread*1.3))*(.4+.6*Math.random());for(let i=0;i<m&&i+j<n;i++)a[i+j]+=(Math.random()*2-1)*v*Math.exp(-i/m*4);}
  let l=0,k=0;for(let i=0;i<n;i++){l+=(a[i]-l)*lp;k+=(l-k)*lp;const t=i/SSR;a[i]=k*2+thump*Math.sin(2*Math.PI*(95-160*t)*t)*Math.exp(-34*t);a[i]*=Math.min(1,(n-i)/200);}return a;}
function ring(len,parts,noise,lp){const n=len*SSR|0,a=new Float32Array(n);let l=0;for(let i=0;i<n;i++){const t=i/SSR;let v=0;for(const [f,d,g] of parts)v+=g*Math.sin(2*Math.PI*f*t)*Math.exp(-d*t);l+=((Math.random()*2-1)*Math.exp(-t*160)*noise*6-l)*lp;a[i]=(v+l)*Math.min(1,i/30)*Math.min(1,(n-i)/200);}return a;}
// the sound as a buffer: made once, all of them equally loud
function sndBuf(k,q){const N=NATURE[k],id=k+q;let b=SND.b[id];if(b)return b;const a=N.make(q);let m=1e-6;for(const v of a)m=Math.max(m,Math.abs(v));for(let i=0;i<a.length;i++)a[i]/=m;b=ac.createBuffer(1,a.length,SSR);b.copyToChannel(a,0);return SND.b[id]=b;}
function sndBus(){if(!SND.bus||SND.bus.context!==ac){SND.bus=ac.createGain();SND.bus.gain.value=.6;SND.bus.connect(acOut());SND.loop={};}return SND.bus;}
const sndOK=()=>ac&&ac.state==='running'&&SET.sfx>0;
// play one. v = how loud, rate = how high, pan -1..1, lp = how muffled (Hz)
function snd1(k,v,rate=1,pan=0,lp=0){if(!sndOK())return null;try{const N=NATURE[k],s=ac.createBufferSource(),g=ac.createGain();s.buffer=sndBuf(k,Math.floor(Math.random()*N.v));s.playbackRate.value=rate;g.gain.value=v;let o=s;if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);o=f;}o.connect(g);o=g;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;o.connect(p);o=p;}o.connect(sndBus());s.start();SND.last=k;SND.lb=s.buffer;SND.n++;return s;}catch(e){return null;}}
// play one where it happens: softer and duller when it is far away, left or right of you, muffled through a wall
function sndAt(k,x,y,z,v=1,max=26,rate=1){if(!sndOK())return false;const cm=SND.cam||camera,c=cm.position,dx=x-c.x,dy=y-c.y,dz=z-c.z,d=Math.hypot(dx,dy,dz);if(d>max)return false;const e=cm.matrixWorld.elements,pan=d>.5?Math.max(-1,Math.min(1,(dx*e[0]+dy*e[1]+dz*e[2])/d))*.75:0,q=d/max,wall=!SND.cam&&curRoom&&roomAt(x,z)!==curRoom;
  return !!snd1(k,v*Math.pow(1-q,1.7)*(wall?.35:1),rate*(.96+Math.random()*.08),pan,wall?620:9000-7000*q);}
function sndLater(s,fn){SND.after.push([s,fn]);}
function sndLoop(k,v,rate=1,lp=0){if(!sndOK())return;let L=SND.loop[k];if(!L){if(v<.0005)return;sndBus();const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=sndBuf(k,0);s.loop=true;f.type='lowpass';f.frequency.value=9000;g.gain.value=0;s.connect(f).connect(g).connect(sndBus());s.start(0,Math.random());L=SND.loop[k]={s,f,g};}
  const t=ac.currentTime;L.g.gain.setTargetAtTime(v,t,.18);L.s.playbackRate.setTargetAtTime(rate,t,.2);L.f.frequency.setTargetAtTime(lp||9000,t,.2);}

// ---------- footsteps ----------
const FLOOR={igloo:'snow',big:'snow',cabin:'wood',block:'snow',station:'wood',cave:'stone'};
function surfAt(p){if(curRoom)return FLOOR[curRoom.kind]||'snow';if(chapter==='dock')return 'wood';if(onBayIce(p.x,p.z)||Math.hypot(p.x-POND.x,p.z-POND.z)<POND.r)return 'ice';if(p.y-gH(p.x,p.z)>.35)return 'wood';   // stairs, steps, the dock
  const m=MAT[Math.floor(p.z-GZ0)*NX+Math.floor(p.x-GX0)];return m===1||m===3?'ice':m===2||m===4?'path':'snow';}
const STEPV={snow:.10,path:.10,stone:.075,ice:.06,wood:.075};
function footSnd(p,left){if(!sndOK())return;if(swimming){if(left)return;snd1('splash',.03,1.2+Math.random()*.2,left?-.2:.2,1500);return;}if(FISH.o||DEV.fly)return;const k=surfAt(p);
  if(SKATE.on&&skateSurf(p)){snd1('scrape',.03,.8+Math.random()*.2,left?-.18:.18,1700);return;}snd1(k,STEPV[k]*(SLED.on?.5:1)*(.8+Math.random()*.4),.9+Math.random()*.2,left?-.13:.13,k==='ice'?1300:850);}

// ---------- who speaks, and when ----------
// Parents call for their chicks and the chicks answer, as emperor penguins do: every call is a little different, and that is how they find each other in the crowd.
function penguinSay(a,k,v=1,max=26){if(time-(SND.vt||-9)<.4)return false;SND.vt=time;   // never a wall of noise: one voice at a time
  const chick=a.chick||a.role==='chick'||a.role==='slider';return sndAt(k||(chick?'cheep':'honk'),a.x,a.y+1,a.z,(chick?.085:.13)*v,max,a.temper==='grumpy'&&!chick?.84:1);}
function colonyVoices(dt){SND.next-=dt;if(SND.next>0||DISCO.on)return;const c=camera.position,near=[];for(let q=0;q<46;q++){const a=PG[(Math.random()*NP)|0];if(!a||a.hide||a.role==='huddle'&&Math.random()<.7)continue;const d=Math.hypot(a.x-c.x,a.z-c.z);if(d<25&&Math.abs(a.y-c.y)<14)near.push([a,d]);}
  SND.next=(cut?2.2:1.1)+Math.random()*2.4+4/(1+near.length)+(NIGHT.k>.5?1.6:0);if(!near.length)return;near.sort((a,b)=>a[1]-b[1]);const [a,d]=near[Math.floor(Math.random()**1.6*near.length)],v=cut?.55:1;
  if(a.slp){if(d<11)penguinSay(a,'snooze',.55,12);return;}const chick=a.chick||a.role==='chick'||a.role==='slider';
  if(chick){penguinSay(a,Math.random()<.25?'joy':'cheep',v);return;}
  if(Math.random()<.34){penguinSay(a,'call',v,34);let ch=null,bd=22;for(const o of PG)if((o.chick||o.role==='chick')&&!o.hide&&!o.slp){const e=Math.hypot(o.x-a.x,o.z-a.z);if(e<bd){bd=e;ch=o;}}if(ch)sndLater(1.15+Math.random()*.5,()=>penguinSay(ch,'joy',v*1.1,30));}
  else penguinSay(a,'honk',v);}
function chickVoices(dt){if(chapter==='none'||chapter==='dock')return;
  for(const c of cubs){if(!c.g.visible)continue;c.sv=(c.sv==null?2+Math.random()*4:c.sv)-dt;if(c.sv>0)continue;const p=c.g.position,lost=EPI.k===4&&!CL.top,sad=lost||chapter==='wake'||c.flee;c.sv=lost?2.2+Math.random()*1.8:sad?1.6+Math.random()*1.6:6+Math.random()*8;if(NIGHT.k>.6&&!lost)continue;sndAt(sad?'sad':c.happy>.5?'joy':'cheep',p.x,p.y+.8,p.z,.10,lost?70:26);}
  for(const c of STRAYS){if(c.gone||c.done)continue;c.sv=(c.sv==null?Math.random()*3:c.sv)-dt;if(c.sv>0)continue;const p=c.g.position;c.sv=c.fol?4+Math.random()*5:2.6+Math.random()*2;sndAt(c.fol?'joy':'sad',p.x,p.y+.8,p.z,c.fol?.07:.13,c.fol?20:48);}}   // a lost chick keeps calling: follow the sound

// ---------- wind that comes and goes, snow, water, fire ----------
function gust(v,len=2.6){if(!sndOK()||!AMB.buf)return;try{const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),d=Math.random()<.5?-1:1,top=500+Math.random()*450;s.buffer=AMB.buf;s.loop=true;f.type='bandpass';f.Q.value=1.5;
    f.frequency.setValueAtTime(190,t);f.frequency.exponentialRampToValueAtTime(top,t+len*.45);f.frequency.exponentialRampToValueAtTime(170,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+len*.42);g.gain.exponentialRampToValueAtTime(.0001,t+len);let o=s.connect(f).connect(g);
    if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.setValueAtTime(-.7*d,t);p.pan.linearRampToValueAtTime(.7*d,t+len);o=o.connect(p);}o.connect(sndBus());s.start(t,Math.random()*2);s.stop(t+len+.05);SND.last='gust';SND.n++;}catch(e){}}
function sndFrame(dt){if(!ac)return;const on=stage==='play'&&sndOK();if(!on){if(SND.loop.flakes&&ac.state==='running')for(const k in SND.loop)sndLoop(k,0);return;}
  if(!AMB.on)ambOn();const p=player.position,c=camera.position,W=WEA.cur;
  for(let i=SND.after.length-1;i>=0;i--){const a=SND.after[i];a[0]-=dt;if(a[0]<=0){SND.after.splice(i,1);a[1]();}}
  colonyVoices(dt);chickVoices(dt);
  const v=Math.hypot(p.x-SND.lx,(p.y-SND.ly)*.7,p.z-SND.lz)/Math.max(dt,.001);SND.lx=p.x;SND.ly=p.y;SND.lz=p.z;if(v<60)SND.sp+=(v-SND.sp)*Math.min(1,dt*5);
  SND.gust-=dt;if(SND.gust<0){const w=Math.max(.12,W.wind)*(chapter==='dock'?1.5:1),hi=Math.max(0,Math.min(1,(p.y-GY-3)/26));SND.gust=(5+Math.random()*10)/(1+w*2);gust((.035+.11*w+.05*hi)*(curRoom?.22:1),2+Math.random()*2);}
  SND.tick-=dt;if(SND.tick>0)return;SND.tick=.12;
  const talk=musTalk();sndBus().gain.setTargetAtTime(talk?.3:.6,ac.currentTime,.2);
  sndLoop('flakes',Math.min(1,W.snow+(blzOn?.5:0))*.16*(curRoom?0:1));
  const sk=SKATE.on&&skateSurf(p)&&!cut,sl=slideP||SLED.on&&SND.sp>4,g=(sk||sl)?Math.min(1,SND.sp/9):0;sndLoop('glide',g*(sk?.045:.06),(sk?.8:.55)+g*.5,(sk?3600:1500)+g*1200);
  SND.wd+=.12;if(SND.wd>1.1+Math.random()){SND.wd=0;let b=99,bx=0,bz=0;if(!curRoom)for(let q=0;q<10;q++){const a=q/10*6.283,r=3+(q%3)*5,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(r<b&&isWater(x,z)){b=r;bx=x;bz=z;}}if(b<99&&Math.random()<.8)sndAt('lap',bx,GY,bz,.12,26,.85+Math.random()*.3);}
  const R=curRoom,fire=R&&R.kind!=='cave'&&R.kind!=='big';sndLoop('fire',fire?.09:0,1,4500);}
// how these look in Options > Hear the maths
const NATINFO={call:['Penguin calling','s(ft) + s(1.045ft)','A grown emperor penguin has two voices at once. Where they meet, the sound buzzes. Parents and chicks find each other by it.'],honk:['Penguin','s(ft) + s(1.045ft), short','A quick hello.'],cheep:['Chick','f = 2350 + 780sin(πu)','The whistle goes up and comes down again.'],sad:['Lost chick','f = 2900 − 850u','It slides down. Follow it to find a lost chick.'],
  snow:['Step on snow','15 tiny crunches','Each crunch is a few thousandths of a second long.'],path:['Step on the path','7 tiny crunches','Trodden snow is harder, so there are fewer of them.'],ice:['Step on ice','sin(1180·2πt) · e^(−75t)','One tap that rings and dies away.'],wood:['Step on wood','sin(186·2πt) · e^(−32t)','The same idea as ice, but much lower.'],flakes:['Falling snow','420 grains in 6 seconds','Each flake that lands is one grain.'],splash:['Splash','noise · e^(−6.5t)','Random numbers that fade, with a few bubbles.']};
// ====================================================================
// THE BIG SCREEN on the roof of the TEF Station: a blocky LED wall you can read from all over the colony, day and night.
// It is drawn on a small canvas (every dot is one light) a few times a second, and only while you can see it.
// ====================================================================
const TV={W:176,H:88,t:0,next:0,page:-1,k:0,scroll:0,wake:0,say:0,cv:null,tex:null,m:null,x:0,y:0,z:0,logo:null};
{const R=ROOMS.find(r=>r.kind==='station'),y=R.roofY-3.9+3.7,g=grp(scene,...(([a,b])=>[a,y,b])(toWorld(R,0,1.55)));g.rotation.y=R.rot;const w=6.6,h=3.3,cy=0.75+h/2+0.12,DK=0x20242f,GR=0x5d6470;
  // two posts with braces hold it on the roof; behind it, a flat box with its power supply
  for(const s of[-1,1]){box(g,0.22,1.2,0.22,GR,s*2.3,0.5,-0.12);box(g,0.4,0.1,0.7,GR,s*2.3,0.05,-0.2);const b=box(g,0.12,1.9,0.12,GR,s*2.3,0.75,-0.75);b.rotation.x=0.72;}
  const f=grp(g,0,cy,0);f.rotation.x=0.07;box(f,w+0.36,h+0.36,0.26,DK,0,0,-0.04);box(f,w+0.5,0.14,0.42,0xe4572e,0,h/2+0.24,0.02);box(f,w+0.5,0.14,0.42,0xe4572e,0,-h/2-0.24,0.02);box(f,2.4,1.3,0.22,GR,0,-0.2,-0.26);
  for(const s of[-1,1]){box(f,0.34,0.9,0.3,DK,s*(w/2+0.36),0,-0.02);for(let i=0;i<3;i++)box(f,0.2,0.16,0.04,0x3a4152,s*(w/2+0.36),-0.26+i*0.26,0.15,false);}   // the speakers
  box(f,1.1,0.1,0.3,0xf6f8fc,-1.6,h/2+0.35,0.02,false);box(f,1.9,0.12,0.32,0xf6f8fc,1.3,h/2+0.36,0.02,false);   // snow that settled on top
  const cv=document.createElement('canvas');cv.width=TV.W*2;cv.height=TV.H*2;TV.cv=cv;const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;TV.tex=t;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.material.toneMapped=false;m.position.z=0.095;m.castShadow=m.receiveShadow=false;f.add(m);TV.m=m;m.userData.noDev=true;
  g.updateMatrixWorld(true);const q=new THREE.Vector3();m.getWorldPosition(q);TV.x=q.x;TV.y=q.y;TV.z=q.z;TV.R=R;
  const im=new Image();im.onload=()=>{TV.logo=im;TV.next=0;};im.src='img/globe-turquoise.png';}
// the pages it goes through. Everything on it is true: the time, the weather and your quest are the game's own
const TVPAGES=[
  c=>{teffyFace(c,50,40,62,'happy',TV.t,0,'#7ff3e4',{lx:Math.sin(TV.t*0.9)*1.6});tvText(c,'TEFFY',126,28,28,'#ffffff');tvText(c,'IS AWAKE',126,54,16,'#ffd98a');},
  c=>{const k=Math.min(1,TV.k*1.6);tvGlobe(c,46,40,58);tvText(c,'TEF',122,24+(1-k)*-40,38,'#7ff3e4');tvText(c,'STATION',122,56+(1-k)*40,24,'#ffffff');},
  c=>{tvText(c,'THE EARTH',88,18,20,'#ffffff');tvText(c,'FOUNDATION',88,38,20,'#7ff3e4');tvText(c,'Field station, Antarctica',88,60,11,'#ffd98a');},
  c=>{const w=WXNAME[WEA.k]||'';tvText(c,hhmm(Math.floor(dayHour()*6)/6),88,26,36,'#ffffff');tvText(c,String(w).toUpperCase(),88,57,17,'#9fd0ff');},
  c=>{const q=QST.act.length?qById(QST.act[0].id):null,a=storyDone&&EPI.k>=5;tvText(c,q?'NOW HELPING WITH':a&&nextQuest()?'A JOB FOR YOU':'WELCOME, VOYAGER',88,20,15,'#ffd98a');const s=q?q.title:a?'Up the stairs':'Everyone is welcome';tvText(c,s,88,44,s.length>20?12:s.length>14?15:19,'#ffffff');if(a&&!q){c.fillStyle='#7ff3e4';for(let i=0;i<3;i++){const y=60+i*5-(Math.floor(TV.t*4)%3===i?2:0);c.fillRect(80+i*2,y,16-i*4,2);}}}];
const TVTICK='TEF STATION   *   EMPEROR PENGUINS NEED SEA ICE TO RAISE THEIR CHICKS   *   PUT YOUR TRASH IN THE RECYCLING BIN   *   THE GLACIER IS MELTING: SMALL ACTIONS ADD UP   *   ';
function tvText(c,s,x,y,px,col){c.font='700 '+px+'px "Pixelify Sans",monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;let q=px;while(c.measureText(s).width>TV.W-10&&q>8){q--;c.font='700 '+q+'px "Pixelify Sans",monospace';}c.fillText(s,x,y);}
function tvGlobe(c,x,y,d){if(!TV.logo)return;const r=TV.logo.width/TV.logo.height,h=d,w=d*r,p=1+.03*Math.sin(TV.t*2);c.drawImage(TV.logo,x-w*p/2,y-h*p/2,w*p,h*p);}
// before Teffy wakes up the screen is dark, with one small light. Now and then it types a word. TV.wake: the seconds since she opened her eyes (wakeScene)
function tvSleep(step){const g=TV.cv.getContext('2d'),R=Math.random,w=TV.wake,W=TV.W,H=TV.H;g.setTransform(2,0,0,2,0,0);g.fillStyle='#05070f';g.fillRect(0,0,W,H);
  if(!w||w<0){const q=TV.t%12,say=TV.say||q>8.4&&q<11.2||w<0;TV.say=0;if(say){tvText(g,'...hello?',W/2,H/2,24,'#8ff3e4');for(let i=0;i<26;i++){g.fillStyle='rgba(143,243,228,.18)';g.fillRect(R()*W,R()*H,3+R()*16,1);}}else if((TV.t*1.4|0)%2){g.fillStyle='#ffb04a';g.fillRect(W-14,H-14,5,5);}}
  else if(w<0.75){for(let i=0;i<420;i++){const v=R()<0.5;g.fillStyle=v?'rgba(210,255,248,.8)':'rgba(47,143,131,.7)';g.fillRect(R()*W,R()*H,2+R()*9,1+R()*2);}}
  else{const k=Math.min(1,(w-0.75)/0.45),m=w<1.7?'surprised':w<3.4?'happy':w%2.4<1.2?'laugh':'happy';for(let i=0;i<5;i++){g.fillStyle=`rgba(47,143,131,${(.20-.03*i)*k})`;g.fillRect(0,H-9-i*9,W,9);}teffyFace(g,W/2,w>4?H*0.36:H*0.44,w>4?70:86,m,TV.t,voiceOn()?0.8:0,'#7ff3e4',{open:k,lx:w<1.9?Math.sin((w-0.75)*5)*2:0});if(w>4)tvText(g,'GOOD MORNING!',W/2,H-15,18,'#ffffff');}
  g.fillStyle='rgba(4,8,26,.26)';for(let i=0;i<H;i++)g.fillRect(0,i+.5,W,.5);for(let i=0;i<W;i++)g.fillRect(i+.5,0,.5,H);TV.tex.needsUpdate=true;}
function tvTick(dt){TV.t+=dt;if((TV.next-=dt)>0)return;const c=camera.position,d=Math.hypot(c.x-TV.x,c.z-TV.z);if(d>150||c.z<TV.z-1||curRoom&&!cut){TV.next=.4;return;}TV.next=TV.wake?.05:d<45?.12:.3;const step=TV.next;
  if(!awake()||TV.wake){tvSleep(step);return;}
  const P=Math.floor(TV.t/6)%TVPAGES.length;if(P!==TV.page){TV.page=P;TV.k=0;}TV.k+=step;TV.scroll+=step*22;
  const g=TV.cv.getContext('2d');g.setTransform(2,0,0,2,0,0);g.fillStyle='#0a1030';g.fillRect(0,0,TV.W,TV.H);for(let i=0;i<5;i++){g.fillStyle=`rgba(47,143,131,${.10-.016*i})`;g.fillRect(0,TV.H-14-i*9,TV.W,9);}
  g.save();g.globalAlpha=reduce?1:Math.min(1,TV.k*3);TVPAGES[P](g);g.restore();
  g.fillStyle='#e4572e';g.fillRect(0,TV.H-13,TV.W,13);g.font='700 10px "Pixelify Sans",monospace';g.textAlign='left';g.textBaseline='middle';g.fillStyle='#fff';const L=TV.tw||(TV.tw=g.measureText(TVTICK).width);let x=reduce?4:-(TV.scroll%L);for(;x<TV.W;x+=L)g.fillText(TVTICK,x,TV.H-6);
  g.fillStyle='rgba(4,8,26,.26)';for(let i=0;i<TV.H;i+=1)g.fillRect(0,i+.5,TV.W,.5);for(let i=0;i<TV.W;i+=1)g.fillRect(i+.5,0,.5,TV.H);   // the gaps between the lights
  TV.tex.needsUpdate=true;}
// ====================================================================
// PLAYING TOGETHER, part 1: the rules. The server and the game both run THIS file, so they always agree on what a move does.
//   step()   one 1/30 s step of one player. Only + - * / and square roots, so every device gets the same answer.
//   Room     the truth. It lives on the server: players send what they PRESS, never where they are.
//   Lobby    matchmaking: finds a room with a free place, makes private rooms with a code, brings back players who lost their connection.
//   Client   the game's side: clock sync, moving at once (prediction), checking against the server, and smooth movement of everybody else.
// No screen, no network and no timers in here. That is why it can be tested, and why the practice room can run without a server.
// ====================================================================
const NETS=(()=>{
const V=1,TICK=30,DT=1/TICK,SNAP=2,REWIND=300,STEPUP=0.56,RAD=0.42,HIGH=2.1,SPD=5.2,BALLV=17,BALLG=9,KEEP=20000;
const {floor,abs,min,max,sqrt,hypot,round}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,int=(v,a,b)=>Number.isFinite(v)?clamp(round(v),a,b):0;
const lerpAng=(a,b,k)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*k;};

// ---------- maps: a map is only numbers, so the server knows every wall and step. The new valley will be added here ----------
// box = [x, z, width, depth, bottom, top] · cyl = [x, z, radius, bottom, top] · ice = [x, z, radius] · spawn = [x, z, yaw]
const MAPS={};
function addMap(id,m){m={half:30,floor:0,box:[],cyl:[],ice:[],spawn:[[0,0,0]],max:12,need:1,...m,id};m.B=m.box.map(b=>({x0:b[0]-b[2]/2,x1:b[0]+b[2]/2,z0:b[1]-b[3]/2,z1:b[1]+b[3]/2,y0:b[4],y1:b[5]}));m.C=m.cyl.map(c=>({x:c[0],z:c[1],r:c[2],y0:c[3],y1:c[4]}));MAPS[id]=m;return m;}
// is there something in the way here, at this height? (things you can step on do not count)
function blocked(m,x,z,y,r){if(abs(x)>m.half-r||abs(z)>m.half-r)return true;for(const b of m.B)if(b.y1>y+STEPUP&&b.y0<y+HIGH&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)return true;for(const c of m.C)if(c.y1>y+STEPUP&&c.y0<y+HIGH){const dx=x-c.x,dz=z-c.z,R=c.r+r;if(dx*dx+dz*dz<R*R)return true;}return false;}
function ground(m,x,z,y){let g=typeof m.ground==='function'?m.ground(x,z):m.floor;for(const b of m.B)if(b.y1>g&&b.y1<=y+STEPUP&&x>b.x0-.2&&x<b.x1+.2&&z>b.z0-.2&&z<b.z1+.2)g=b.y1;for(const c of m.C)if(c.y1>g&&c.y1<=y+STEPUP){const dx=x-c.x,dz=z-c.z,R=c.r+.15;if(dx*dx+dz*dz<R*R)g=c.y1;}return g;}
const icy=(m,x,z)=>{for(const i of m.ice){const dx=x-i[0],dz=z-i[1];if(dx*dx+dz*dz<i[2]*i[2])return true;}return false;};
const newState=(x=0,z=0,y=0)=>({x,y,z,vx:0,vy:0,vz:0,fz:0,cd:0});
// one step. i.mx and i.mz are the stick, -100 to 100
function step(s,i,m){let mx=i.mx/100,mz=i.mz/100;const l=mx*mx+mz*mz;if(l>1){const q=sqrt(l);mx/=q;mz/=q;}const f=s.fz>0?.35:1,ice=s.y<m.floor+.1&&icy(m,s.x,s.z),k=ice?.055:.42;if(s.fz>0)s.fz--;if(s.cd>0)s.cd--;
  s.vx+=(mx*SPD*f*(ice?1.35:1)-s.vx)*k;s.vz+=(mz*SPD*f*(ice?1.35:1)-s.vz)*k;if(abs(s.vx)<.004)s.vx=0;if(abs(s.vz)<.004)s.vz=0;
  const nx=s.x+s.vx*DT,nz=s.z+s.vz*DT;if(!blocked(m,nx,s.z,s.y,RAD))s.x=nx;else s.vx=0;if(!blocked(m,s.x,nz,s.y,RAD))s.z=nz;else s.vz=0;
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
  constructor(map,o={}){this.map=MAPS[map];this.id=o.id||rid(6);this.priv=!!o.priv;this.code=o.priv?this.id:null;this.P=new Map();this.balls=[];this.ev=[];this.tk=0;this.nid=1;this.bid=1;this.empty=0;this.log=o.log||(()=>{});this.goAt=0;this.said=[];}
  get count(){let n=0;for(const p of this.P.values())if(p.on)n++;return n;}
  get size(){return this.P.size;}
  roster(p){return [p.id,p.name,p.look,p.tags];}
  all(m,but){for(const p of this.P.values())if(p.on&&p!==but)p.send(m);}
  join(send,hello,now){const sp=this.map.spawn[(this.nid-1)%this.map.spawn.length],id=this.nid++;let base=NAMEA[int(hello.name?.[0],0,NAMEA.length-1)]+' '+NAMEB[int(hello.name?.[1],0,NAMEB.length-1)],name=base,q=2;const used=new Set([...this.P.values()].map(p=>p.name));while(used.has(name))name=base+' '+q++;
    const p={id,name,look:cleanLook(hello.look),send,on:true,tok:rid(16),st:newState(sp[0],sp[1],ground(this.map,sp[0],sp[1],9)),yaw:sp[2]||0,q:[],ack:0,bud:4,hist:[],gone:0,tags:0,mv:0,said:{n:3,t:now},rep:new Set(),shut:0};this.P.set(id,p);
    this.hello(p,now);this.all({t:'in',p:this.roster(p)},p);if(!this.goAt&&this.count>=this.map.need){this.goAt=now+(this.map.need>1?4000:0);this.all({t:'go',at:this.goAt});}return p;}
  hello(p,now){p.send({t:'hi',v:V,id:p.id,tok:p.tok,room:this.id,code:this.code,map:this.map.id,n:now,go:this.goAt,need:this.map.need,m:this.me(p),y:round(p.yaw*1000),ps:[...this.P.values()].filter(o=>o!==p&&o.on).map(o=>this.roster(o))});}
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
  tick(now){this.tk++;
    for(const p of this.P.values()){if(!p.on){if(now-p.gone>KEEP)this.P.delete(p.id);continue;}
      p.bud=min(p.bud+1.02,8);let n=p.q.length>5?3:p.q.length>2?2:1;   // one step for each tick. The small extra lets a player catch up after a hiccup, but nobody can run faster by sending more
      while(n-->0&&p.q.length&&p.bud>=1){const i=p.q.shift();p.bud--;p.ack=i.n;p.yaw=i.yaw;if(this.goAt&&now<this.goAt){i.mx=i.mz=0;i.b=0;}step(p.st,i,this.map);p.mv=i.mx||i.mz?1:0;if(i.b&1&&p.st.cd<=0&&p.st.fz<=0)this.throwBall(p,i,now);}
      p.hist.push({t:now,x:p.st.x,y:p.st.y,z:p.st.z});while(p.hist.length>TICK+4)p.hist.shift();}
    for(const b of this.balls)this.moveBall(b,now-b.t);this.balls=this.balls.filter(b=>!b.dead);
    if(this.tk%SNAP===0)this.snap(now);this.empty=this.count?0:this.empty||now;}
  me(p){const s=p.st;return [s.x,s.y,s.z,s.vx,s.vy,s.vz].map(v=>round(v*1e5)/1e5).concat(s.fz,s.cd);}
  snap(now){const L=[];for(const p of this.P.values())if(p.on)L.push([p.id,round(p.st.x*100),round(p.st.y*100),round(p.st.z*100),round(p.yaw*100),p.mv|(p.st.fz>0?2:0)]);const e=this.ev;this.ev=[];for(const p of this.P.values())if(p.on)p.send({t:'s',n:now,a:p.ack,m:this.me(p),p:L.filter(a=>a[0]!==p.id),...(e.length?{e}:{})});}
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
  constructor(o={}){this.R=new Map();this.log=o.log||(()=>{});this.maxRooms=o.maxRooms||60;}
  open(map,priv){if(!MAPS[map]||this.R.size>=this.maxRooms)return null;const r=new Room(map,{priv,log:this.log});this.R.set(r.id,r);return r;}
  // quick match: the fullest open room that still has a place. If there is none, a new one opens
  find(map){let b=null;for(const r of this.R.values())if(!r.priv&&r.map.id===map&&r.size<r.map.max&&(!b||r.count>b.count))b=r;return b||this.open(map,false);}
  enter(c,r,m,now){if(!r){c.send({t:'no',why:'room'});return;}if(r.size>=r.map.max){c.send({t:'no',why:'full'});return;}this.leave(c,now);c.room=r;c.p=r.join(c.send,m,now);}
  leave(c,now,gone){if(!c.room)return;c.room.drop(c.p,now);if(gone)c.room.P.delete(c.p.id);c.room=c.p=null;}
  on(c,m,now){if(!m||typeof m!=='object')return;
    // a player who sends far too much is shown the door
    c.rate=(c.rate||0)*Math.exp(-(now-(c.rt||now))/1000)+1;c.rt=now;if(c.rate>90){c.close('too many messages');return;}
    switch(m.t){
      case 'ping':c.send({t:'pong',c:Number(m.c)||0,n:now});break;
      case 'i':if(c.p)c.room.input(c.p,m.l);break;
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
  constructor(o){this.send=o.send;this.now=o.now||(()=>performance.now());this.on=o.on||(()=>{});this.id=0;this.map=null;this.st=newState();this.pr=newState();this.seq=0;this.pend=[];this.out=[];this.O=new Map();this.err={x:0,y:0,z:0};this.off=null;this.rtt=0;this.jit=0;this.S=[];this.lastPing=-1e9;this.pings=0;this.lag=130;this.lastSnap=0;this.go=0;this.stat={fix:0,big:0,snaps:0};}
  // CLOCK SYNC: ask the server for its time. Half the trip there and back is the delay. The quickest answers are the most exact, so only those count
  get server(){return this.now()+(this.off||0);}
  ping(){const n=this.now();if(n-this.lastPing<(this.pings<6?160:2000))return;this.lastPing=n;this.pings++;this.send({t:'ping',c:n});}
  pong(m){const n=this.now(),rtt=n-m.c;if(rtt<0||rtt>10000)return;this.S.push({rtt,off:m.n+rtt/2-n});if(this.S.length>12)this.S.shift();const b=[...this.S].sort((a,b)=>a.rtt-b.rtt).slice(0,Math.ceil(this.S.length/3)),o=b.reduce((s,q)=>s+q.off,0)/b.length;this.rtt+=(rtt-this.rtt)*(this.S.length<3?1:.2);if(this.off==null||this.pings<=6||abs(o-this.off)>250)this.off=o;else this.off+=(o-this.off)*.25;}   // small corrections are spread out, so time never jumps
  msg(m){switch(m.t){
    case 'pong':this.pong(m);break;
    case 'hi':{this.id=m.id;this.tok=m.tok;this.code=m.code;this.room=m.room;this.map=MAPS[m.map];this.go=m.go;this.need=m.need;this.O.clear();for(const p of m.ps)this.add(p);this.seq=0;this.pend=[];this.out=[];this.set(m.m);this.pr={...this.st};this.err={x:0,y:0,z:0};if(this.off==null)this.off=m.n-this.now();this.on('hi',m);break;}
    case 'in':this.add(m.p);this.on('in',m.p);break;
    case 'out':this.on('out',this.O.get(m.id));this.O.delete(m.id);break;
    case 's':this.snap(m);break;
    case 'go':this.go=m.at;this.on('go',m);break;
    default:this.on(m.t,m);}}
  add(p){this.O.set(p[0],{id:p[0],name:String(p[1]),look:cleanLook(p[2]),tags:p[3]|0,b:[]});}
  set(a){const s=this.st;[s.x,s.y,s.z,s.vx,s.vy,s.vz,s.fz,s.cd]=a;}
  // PREDICTION: your own steps happen at once, with the same rules as the server, and are remembered until the server has answered
  step(i){if(!this.map||!this.id)return;if(this.go&&this.server<this.go)i={...i,mx:0,mz:0,b:0};this.pr={...this.st};i.n=++this.seq;this.pend.push(i);if(this.pend.length>90)this.pend.shift();step(this.st,i,this.map);const shot=i.b&1&&this.st.cd<=0&&this.st.fz<=0;if(shot)this.st.cd=14;
    this.out.push([i.n,i.mx,i.mz,round(i.yaw*1000),i.b,round(this.view),round((i.up||0)*1000)]);if(this.out.length>=2||shot){this.send({t:'i',l:this.out});this.out=[];}return shot;}
  // RECONCILIATION: start from what the server says, repeat the steps it has not seen yet, and hide what is left of the difference
  snap(m){this.stat.snaps++;const n=this.now();if(this.lastSnap){const g=abs(n-this.lastSnap-SNAP*1000*DT);this.jit+=(g-this.jit)*.08;}this.lastSnap=n;
    const x=this.st.x,y=this.st.y,z=this.st.z;while(this.pend.length&&this.pend[0].n<=m.a)this.pend.shift();this.set(m.m);for(const i of this.pend){step(this.st,i,this.map);if(i.b&1&&this.st.cd<=0&&this.st.fz<=0)this.st.cd=14;}
    const dx=x-this.st.x,dy=y-this.st.y,dz=z-this.st.z,d=hypot(dx,dy,dz);if(d>.002){this.stat.fix++;this.stat.big=max(this.stat.big,d);this.pr.x-=dx;this.pr.y-=dy;this.pr.z-=dz;if(d<3){this.err.x+=dx;this.err.y+=dy;this.err.z+=dz;}else this.err={x:0,y:0,z:0};}
    for(const a of m.p){const o=this.O.get(a[0]);if(!o)continue;o.b.push({t:m.n,x:a[1]/100,y:a[2]/100,z:a[3]/100,yaw:a[4]/100,f:a[5]});while(o.b.length>40)o.b.shift();}if(m.e)for(const e of m.e)this.on('ev',e);}
  // INTERPOLATION: everybody else is shown a moment in the past, between two places the server really told us about
  get view(){return this.server-this.lag;}
  frame(dt){this.ping();const want=clamp(2.2*SNAP*1000*DT+2.5*this.jit,120,280);this.lag+=(want-this.lag)*min(1,dt*.8);const k=Math.exp(-dt*11);this.err.x*=k;this.err.y*=k;this.err.z*=k;}
  see(o){const b=o.b,t=this.view;if(!b.length)return null;if(t<=b[0].t)return {...b[0],v:0};for(let i=b.length-1;i>=0;i--)if(b[i].t<=t){const a=b[i],c=b[i+1];if(!c){const p=b[i-1],e=min(120,t-a.t);if(!p||e<=0)return {...a,v:0};const q=(a.t-p.t)||1;return {x:a.x+(a.x-p.x)/q*e,y:a.y,z:a.z+(a.z-p.z)/q*e,yaw:a.yaw,f:a.f,v:hypot(a.x-p.x,a.z-p.z)/q*1000};}const k=(t-a.t)/((c.t-a.t)||1);return {x:a.x+(c.x-a.x)*k,y:a.y+(c.y-a.y)*k,z:a.z+(c.z-a.z)*k,yaw:lerpAng(a.yaw,c.yaw,k),f:c.f,v:hypot(c.x-a.x,c.z-a.z)/((c.t-a.t)||1)*1000};}return {...b[0],v:0};}
  // where to draw yourself: between your last two steps, plus the difference that is still fading away
  self(k){const a=this.pr,b=this.st,e=this.err;return {x:a.x+(b.x-a.x)*k+e.x,y:a.y+(b.y-a.y)*k+e.y,z:a.z+(b.z-a.z)*k+e.z,v:hypot(b.vx,b.vz)};}
}

// ---------- the test ground: a small snowfield to try everything out. It is a stand-in until the new valley's own map arrives ----------
addMap('test',{name:'Test ground',half:26,max:12,ice:[[9,-8,6.5]],spawn:[[0,14,Math.PI],[-4,15,Math.PI],[4,15,Math.PI],[-8,13,Math.PI],[8,13,Math.PI],[0,18,Math.PI]],
  box:[[-10,0,4,1,0,1.4],[-12,-4,1,7,0,1.4],[4,3,3,1,0,1.2],[-3,-6,6,6,0,.5],[-3,-6,4,4,.5,1],[-3,-6,2,2,1,1.5],[16,8,2,2,0,2.6],[16,4,2,2,0,2.6],[16,6,2,2,2,2.6],[-18,12,3,3,0,1.8]],
  cyl:[[-16,-14,2.4,0,2.4],[2,-18,.6,0,3],[-7,8,.6,0,3],[12,16,1.2,0,1]]});
return {V,TICK,DT,SNAP,REWIND,KEEP,WORDS,CHARS,PHRASES,NAMEA,NAMEB,MAPS,addMap,step,ground,blocked,icy,newState,cleanChat,cleanLook,Room,Lobby,Client,lerpAng,BALLV,BALLG,RAD};
})();
// ====================================================================
// PLAYING TOGETHER, part 2: what you see. The rules, the clock, prediction and chat checks are in p82_netshared.
// It has its own little world (NETV.sc), because it will happen on a new map: the new valley behind the closed gate. Until that map is ready,
// only dev tools can open it, on the test ground, and the gate stays shut.
//   onlineOpen('practice')         a room inside this device, with a pretend slow connection and three helpers. No internet needed
//   onlineOpen('quick'|'make'|'code',{map,code})   the real server, from online.json
// ====================================================================
const ONLINE={url:null,map:'test',ready:false};
(async()=>{const h=location.hostname;if(/^(localhost|127\.0\.0\.1)$/.test(h)){const q=new URLSearchParams(location.search).get('net');if(q&&/^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(q)){ONLINE.url=q;return;}}
  if(typeof RELAY==='undefined')return;   // the version inside Claude never talks to the internet
  try{const r=await fetch('online.json',{cache:'no-store'}),j=r.ok?await r.json():null;if(j&&typeof j.server==='string'&&/^wss:\/\/[a-z0-9.-]+(:\d+)?$/i.test(j.server))ONLINE.url=j.server;}catch(e){}})();
const NETV={on:false,sc:null,cam:null,C:null,link:null,kind:'',A:new Map(),me:null,balls:[],mine:[],ev:[],yaw:0,pitch:.16,acc:0,keys:{},jx:0,jy:0,jid:null,lid:null,thr:false,face:0,faceT:0,mute:new Set(),lagMs:0,log:[],puffs:[],back:'play',built:'',dbg:true};
$('menu').insertAdjacentHTML('afterend',`<div id="net" aria-label="Playing together"><div id="netL" aria-hidden="true"></div><div id="netPad"></div><div id="netX" aria-hidden="true"></div>
<div id="netTop"><b id="netRoom"></b><span id="netPing"></span><button type="button" class="chip" data-n="who">Players</button><button type="button" class="chip" data-n="leave">Leave</button></div>
<div id="netLog" role="log" aria-live="polite"></div><div id="netStick" aria-hidden="true"><i></i></div>
<div id="netBtns"><button type="button" class="big" data-n="chat">Chat</button><button type="button" class="big" data-n="throw">Throw</button></div>
<div id="netChat" class="nPan" hidden role="dialog" aria-label="Chat"><div class="nH"><b>Chat</b><button type="button" class="mcb" data-n="chat" aria-label="Close chat">&times;</button></div><div class="row" id="netPh"></div>
<form id="netF"><input id="netI" type="text" maxlength="120" autocomplete="off" enterkeyhint="send" aria-label="Your message" placeholder="Say something"><button type="submit" class="chip">Send</button></form><p class="sub" id="netC"></p><p class="sub">Never share your real name, phone number, address or school.</p></div>
<div id="netWho" class="nPan" hidden role="dialog" aria-label="Players"><div class="nH"><b>Players</b><button type="button" class="mcb" data-n="who" aria-label="Close">&times;</button></div><div id="netWL"></div></div>
<div id="netMsg" hidden><p></p><button type="button" class="chip" data-n="leave">Cancel</button></div><pre id="netDbg" aria-hidden="true" hidden></pre></div>`);
if(SET.chat==null)SET.chat=2;   // 2 everybody's messages · 1 quick phrases only · 0 off

// ---------- the ways to reach a server ----------
function practiceLink(C){const L=new NETS.Lobby(),d=()=>NETV.lagMs/2+Math.random()*NETV.lagMs*.12;let up=0,dn=0,dead=false;const later=(f,k)=>{const t=Math.max(performance.now()+d(),k?up:dn);if(k)up=t;else dn=t;setTimeout(()=>dead||f(),t-performance.now());};
  const c={room:null,p:null,close(){},send:m=>{const s=JSON.stringify(m);later(()=>C.msg(JSON.parse(s)));}};let next=performance.now(),bots=[];
  const h=setInterval(()=>{const t=performance.now();if(t-next>400)next=t-33;while(next<=t){bots.forEach(b=>botStep(b,next));L.tick(next);next+=1000*NETS.DT;}},16);
  return {send:m=>{const s=JSON.stringify(m);later(()=>{const j=JSON.parse(s);L.on(c,j,performance.now());if(j.t==='quick'&&c.room&&!bots.length)for(let k=0;k<3;k++)bots.push(botIn(L,c.room,k));},1);},close(){dead=true;clearInterval(h);}};}
// the helpers in the practice room: ordinary players that a few lines of code press the buttons for
function botIn(L,room,k){const pick=o=>o.v?o.v[(Math.random()*o.v.length)|0][0]:(Math.random()*o.sw.length)|0,look={};for(const o of OPTS)if(!o.multi&&o.k!=='body')look[o.k]=pick(o);look.body=k%2?'girl':'boy';const c={room,p:null,send(){},close(){}};c.p=room.join(c.send,{name:[(Math.random()*16)|0,(Math.random()*16)|0],look},performance.now());return {c,n:0,tx:0,tz:0,t:0,say:4+Math.random()*9,thr:3+Math.random()*4};}
function botStep(b,now){const p=b.c.p,s=p.st,m=b.c.room.map;b.t-=NETS.DT;if(b.t<0||Math.hypot(b.tx-s.x,b.tz-s.z)<.6){b.t=2+Math.random()*4;const r=m.half-4;b.tx=(Math.random()*2-1)*r;b.tz=(Math.random()*2-1)*r;b.stop=Math.random()<.25;}
  const dx=b.tx-s.x,dz=b.tz-s.z,l=Math.hypot(dx,dz)||1;let yaw=Math.atan2(dx,dz),btn=0;b.thr-=NETS.DT;if(b.thr<0){b.thr=3+Math.random()*5;let q=null,qd=15;for(const o of b.c.room.P.values())if(o!==p){const d=Math.hypot(o.st.x-s.x,o.st.z-s.z);if(d<qd){qd=d;q=o;}}if(q){yaw=Math.atan2(q.st.x-s.x,q.st.z-s.z)+(Math.random()-.5)*.25;btn=1;}}
  b.c.room.input(p,[[++b.n,b.stop?0:Math.round(dx/l*70),b.stop?0:Math.round(dz/l*70),Math.round(yaw*1000),btn,now,30]]);b.say-=NETS.DT;if(b.say<0){b.say=9+Math.random()*16;b.c.room.say(p,{q:(Math.random()*NETS.PHRASES.length)|0},now);}}
function wsLink(C,url){let ws=null,dead=false,tries=0,q=[],t0=performance.now(),got=false;
  const open=()=>{if(dead)return;ws=new WebSocket(url);ws.onopen=()=>{tries=0;if(C.tok&&got)ws.send(JSON.stringify({t:'back',tok:C.tok}));for(const m of q)ws.send(m);q=[];C.S=[];C.pings=0;};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(err){return;}if(m.t==='hi')got=true;if(m.t==='no'&&m.why==='gone'){got=false;netFirst();return;}C.msg(m);};
    ws.onclose=e=>{if(dead)return;if(e.code===1008){netEnd('The server closed the connection.');return;}const s=(performance.now()-t0)/1000;if(!got&&s>100||tries>9){netEnd('Could not reach the server. Try again in a minute.');return;}if(got&&!tries)t0=performance.now();tries++;netSay(got?'Connection lost. Trying again...':s>6?'The server is waking up. This can take a minute...':'Connecting...');setTimeout(open,Math.min(5000,400*tries*tries));};ws.onerror=()=>{};};open();
  return {send:m=>{const s=JSON.stringify(m);if(ws&&ws.readyState===1)ws.send(s);else if(m.t!=='i'&&m.t!=='ping'&&q.length<4)q.push(s);},close(){dead=true;if(ws){try{if(ws.readyState===1)ws.send('{"t":"bye"}');ws.close();}catch(e){}}}};}

// ---------- in and out ----------
const NETWHY={room:'There is no room with that code.',full:'That room is full.',old:'The game has been updated. Reload the page first.',long:`Keep it to ${NETS.WORDS} words and ${NETS.CHARS} letters.`,fast:'Wait a moment before you send more.',private:'Keep phone numbers, addresses, links and other apps out of the chat.',words:'Please choose kinder words.',shut:'Other players reported your messages. You can use quick phrases again later.',empty:''};
const netName=()=>{let n=null;try{n=JSON.parse(store.get('ev_nname')||'null');}catch(e){}if(!Array.isArray(n)||n.length!==2||!NETS.NAMEA[n[0]]||!NETS.NAMEB[n[1]]){n=[(Math.random()*NETS.NAMEA.length)|0,(Math.random()*NETS.NAMEB.length)|0];store.set('ev_nname',JSON.stringify(n));}return n;};
function netSay(t){const m=$('netMsg');m.hidden=!t;m.querySelector('p').textContent=t||'';}
function netFirst(){const o=NETV.want;NETV.link.send({t:o.mode==='practice'?'quick':o.mode,v:NETS.V,map:o.map,c:o.code,name:netName(),look:NETS.cleanLook(CFG)});}
function onlineOpen(mode,o={}){if(NETV.on)return false;if(mode!=='practice'&&!ONLINE.url){toast('No server yet','Follow server/README.md first, then try again','feather');return false;}audioOn();
  Object.assign(NETV,{on:true,kind:mode,back:stage==='net'?'play':stage,want:{mode,map:o.map||ONLINE.map,code:o.code},log:[],ev:[],balls:[],mine:[],acc:0,thr:false,jx:0,jy:0,keys:{}});NETV.mute.clear();
  setStage('net');netSay('Connecting...');$('netChat').hidden=$('netWho').hidden=true;$('netLog').textContent='';netWorld(NETV.want.map);
  const C=NETV.C=new NETS.Client({send:m=>NETV.link&&NETV.link.send(m),on:netOn});NETV.link=mode==='practice'?practiceLink(C):wsLink(C,ONLINE.url);netFirst();SND.cam=NETV.cam;return true;}
function netEnd(why){if(!NETV.on)return;NETV.link&&NETV.link.close();NETV.link=NETV.C=null;NETV.on=false;for(const a of NETV.A.values())netGone(a);NETV.A.clear();if(NETV.me){NETV.sc.remove(NETV.me.g);NETV.me=null;}for(const b of NETV.balls)b.m.visible=false;NETV.balls=[];SND.cam=null;netSay('');$('netI').blur();setStage(NETV.back);if(why)toast('Playing together',why,'feather');}
function netOn(t,m){const C=NETV.C;if(!C)return;
  if(t==='hi'){netSay('');for(const a of NETV.A.values())netGone(a);NETV.A.clear();for(const o of C.O.values())netAdd(o);if(!NETV.me){NETV.me=avatarFrom(NETS.cleanLook(CFG));NETV.sc.add(NETV.me.g);}NETV.yaw=m.y/1000;NETV.face=NETV.yaw;$('netRoom').textContent=NETV.kind==='practice'?'Practice room':C.code?'Room code: '+C.code:C.map.name;netWho();}
  else if(t==='in'){const o=C.O.get(m[0]);if(o){netAdd(o);netLine('',o.name+' is here');netWho();}}
  else if(t==='out'){if(m){const a=NETV.A.get(m.id);if(a){netGone(a);NETV.A.delete(m.id);}netLine('',m.name+' left');netWho();}}
  else if(t==='say')netHear(m);
  else if(t==='ev'){const own=m[0]==='h'&&(m[2]===C.id||m[3]===C.id)||m[0]==='b'&&m[2]===C.id;NETV.ev.push([performance.now()+(own?0:C.lag),m]);}
  else if(t==='no'){if(['room','full','old'].includes(m.why)){netEnd(NETWHY[m.why]);return;}$('netC').textContent=NETWHY[m.why]||'';$('netC').classList.add('bad');}
  else if(t==='moved')netEnd('You opened the game somewhere else.');}

// ---------- the look of other players: built with the same wardrobe as your own ----------
function safeLook(l){const o={};for(const q of OPTS){if(q.multi){const ok=q.multi.map(v=>v[0]);o[q.k]=(Array.isArray(l[q.k])?l[q.k]:[]).filter(v=>ok.includes(v));}else if(q.v)o[q.k]=q.v.some(v=>v[0]===l[q.k])?l[q.k]:q.v[0][0];else if(q.sw)o[q.k]=Number.isInteger(l[q.k])&&q.sw[l[q.k]]!=null?l[q.k]:0;}return o;}
function avatarFrom(look){const keep=JSON.parse(JSON.stringify(CFG));Object.assign(CFG,safeLook(look));buildPlayer();const g=new THREE.Group(),M=new Map(),pair=(a,b)=>{M.set(a,b);for(let i=0;i<a.children.length;i++)if(b.children[i])pair(a.children[i],b.children[i]);};
  const c=pb.clone(true);pair(pb,c);c.position.set(0,0,0);c.rotation.set(0,0,0);g.add(c);const R=k=>P[k]&&M.get(P[k]),A={g,b:c,legL:R('legL'),legR:R('legR'),armL:R('armL'),armR:R('armR'),head:R('head'),headY:P.headY,cape:P.cape?R('cape'):null,w:0,amp:0,thr:0,hit:0};
  for(const k of['mouthO',...'']){const m=R(k);if(m)m.visible=false;}P.sweat.forEach(s=>{const m=M.get(s);if(m)m.visible=false;});A.head.position.y=A.headY;c.visible=true;Object.assign(CFG,keep);buildPlayer();return A;}
function netAdd(o){if(NETV.A.has(o.id))netGone(NETV.A.get(o.id));const a=avatarFrom(o.look);a.id=o.id;a.name=o.name;NETV.sc.add(a.g);a.el=document.createElement('div');a.el.className='nT';const p=document.createElement('p'),b=document.createElement('b');p.hidden=true;b.textContent=o.name;a.el.append(p,b);a.bub=p;$('netL').appendChild(a.el);NETV.A.set(o.id,a);}
function netGone(a){NETV.sc.remove(a.g);if(a.el)a.el.remove();}
function avMove(a,s,dt,me){a.g.position.set(s.x,s.y,s.z);a.g.rotation.y=me?NETV.face:s.yaw;const v=Math.min(8,s.v||0);a.amp+=((v>.4?Math.min(1,v/3.5):0)-a.amp)*Math.min(1,dt*10);a.w+=dt*(3+v*1.55);const k=Math.sin(a.w)*a.amp;a.legL.rotation.x=k*.75;a.legR.rotation.x=-k*.75;a.armL.rotation.set(-k*.65,0,-.08);a.armR.rotation.set(k*.65,0,.08);
  a.b.position.y=Math.abs(k)*.07;a.head.position.y=a.headY+Math.sin(time*2.6+a.w*.2)*.04;if(a.cape)a.cape.rotation.x=.08+a.amp*.45;
  if(a.thr>0){a.thr-=dt;const q=1-a.thr/.34;a.armR.rotation.x=q<.4?-2.9*q/.4:-2.9+3.6*(q-.4)/.6;}if(a.hit>0){a.hit-=dt;a.b.rotation.z=Math.sin(a.hit*38)*.12*Math.max(0,a.hit/.5);}else a.b.rotation.z=0;
  if(Math.sign(k)!==Math.sign(a.k0||0)&&a.amp>.4){const c=NETV.C,ice=NETS.icy(c.map,s.x,s.z)&&s.y<.1,q=ice?'ice':s.y>.2?'path':'snow';if(me)snd1(q,STEPV[q],.9+Math.random()*.2,0,850);else sndAt(q,s.x,s.y,s.z,STEPV[q]*1.1,14);}a.k0=k;}

// ---------- the place, made from the map's numbers ----------
function netWorld(id){const m=NETS.MAPS[id];if(NETV.built===id){return;}NETV.built=id;const sc=NETV.sc=new THREE.Scene();sc.background=new THREE.Color(0xbfdcf2);sc.fog=new THREE.Fog(0xcfe3f3,34,110);NETV.cam=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,300);
  sc.add(new THREE.HemisphereLight(0xd6e8ff,0x8aa6c4,.66));const sun=new THREE.DirectionalLight(0xffecd0,.72);sun.position.set(26,40,18);if(!LITE){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const c=sun.shadow.camera,h=m.half+4;c.left=c.bottom=-h;c.right=c.top=h;c.far=120;sun.shadow.bias=-.0008;}sc.add(sun);
  const T=topTex.clone();T.wrapS=T.wrapT=THREE.RepeatWrapping;T.repeat.set(m.half/3.5,m.half/3.5);T.needsUpdate=true;const fl=new THREE.Mesh(new THREE.PlaneGeometry(m.half*2,m.half*2),new THREE.MeshLambertMaterial({map:T,color:0xdce9f8}));fl.rotation.x=-Math.PI/2;fl.position.y=m.floor;fl.receiveShadow=true;sc.add(fl);
  for(const [x,z,r] of m.ice){const q=new THREE.Mesh(new THREE.CircleGeometry(r,LITE?20:36),new THREE.MeshLambertMaterial({color:0x9fd4f2}));q.rotation.x=-Math.PI/2;q.position.set(x,m.floor+.015,z);q.receiveShadow=true;sc.add(q);const e=new THREE.Mesh(new THREE.RingGeometry(r-.12,r+.1,LITE?20:36),new THREE.MeshLambertMaterial({color:0xf4fbff}));e.rotation.x=-Math.PI/2;e.position.set(x,m.floor+.02,z);sc.add(e);}
  const B=[],ICE=[0x8fc4e8,0x7fb7e0,0x9ccdf0],add=(w,h,d,c,x,y,z)=>B.push([w,h,d,c,x,y,z]);m.B.forEach((b,i)=>{const w=b.x1-b.x0,d=b.z1-b.z0,h=b.y1-b.y0,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,cap=Math.min(.18,h*.4);add(w,h-cap,d,ICE[i%3],x,b.y0+(h-cap)/2,z);add(w+.06,cap,d+.06,0xf6faff,x,b.y1-cap/2,z);});
  const H=m.half;for(let i=-H;i<H;i+=2)for(const [x,z] of[[i+1,-H-1],[i+1,H+1],[-H-1,i+1],[H+1,i+1]]){const h=1.6+hsh(Math.round(x*3+90),Math.round(z*5+70))*2.6;add(2,h,2,0xeaf3fb,x,h/2,z);add(2,.8,2,0xb7d6ee,x*1.06,h+.9,z*1.06);}
  const M=mergeBoxes(B);M.receiveShadow=true;sc.add(M);for(const c of m.C){const q=new THREE.Mesh(new THREE.CylinderGeometry(c.r,c.r*1.04,c.y1-c.y0,8),new THREE.MeshLambertMaterial({color:0x8fc4e8}));q.position.set(c.x,(c.y0+c.y1)/2,c.z);q.castShadow=!LITE;q.receiveShadow=true;sc.add(q);const t=new THREE.Mesh(new THREE.CylinderGeometry(c.r*1.05,c.r*1.05,.16,8),new THREE.MeshLambertMaterial({color:0xf6faff}));t.position.set(c.x,c.y1,c.z);sc.add(t);}
  const g=new THREE.BoxGeometry(.3,.3,.3),w=new THREE.MeshLambertMaterial({color:0xffffff});NETV.bm=[...Array(24)].map(()=>{const q=new THREE.Mesh(g,w);q.visible=false;sc.add(q);return q;});NETV.puffs=[...Array(48)].map(()=>{const q=new THREE.Mesh(g,w);q.visible=false;q.v=new THREE.Vector3();q.l=0;sc.add(q);return q;});}
function netPuff(x,y,z,n=8){for(const q of NETV.puffs){if(q.l>0)continue;q.l=.55;q.visible=true;q.position.set(x,y,z);q.v.set((Math.random()-.5)*5,1+Math.random()*3,(Math.random()-.5)*5);if(--n<=0)break;}sndAt('snow',x,y,z,.32,24,.8);}
function netBall(o,x,y,z,vx,vy,vz,id){const m=NETV.bm.find(q=>!q.visible);if(!m)return null;m.visible=true;const b={o,id,x,y,z,vx,vy,vz,m,l:3};NETV.balls.push(b);const a=o===NETV.C.id?NETV.me:NETV.A.get(o);if(a)a.thr=.34;if(ac)sndAt('scrape',x,y,z,.10,20,1.5);return b;}

// ---------- every frame ----------
function netFrame(dt){sndFrame(dt);ambTick();const C=NETV.C;if(!C)return;C.frame(dt);const K=NETV.keys;let ix=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0)+NETV.jx,iz=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0)-NETV.jy;const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l;}
  const s=Math.sin(NETV.yaw),c=Math.cos(NETV.yaw),mx=s*iz-c*ix,mz=c*iz+s*ix;NETV.faceT-=dt;if(l>.12&&NETV.faceT<0)NETV.face=lerpA(NETV.face,Math.atan2(mx,mz),Math.min(1,dt*13));
  if(C.id){NETV.acc=Math.min(.25,NETV.acc+dt);while(NETV.acc>=NETS.DT){NETV.acc-=NETS.DT;let b=0,up=0,yaw=NETV.face;if(NETV.thr&&C.st.cd<=1&&C.st.fz<=0){b=1;[yaw,up]=netAim();NETV.face=yaw;NETV.faceT=.4;NETV.thr=false;}
      const shot=C.step({mx:Math.round(mx*100),mz:Math.round(mz*100),yaw,b,up});if(shot){const q=Math.cos(up),dx=Math.sin(yaw)*q,dz=Math.cos(yaw)*q,B=netBall(C.id,C.st.x+dx*.6,C.st.y+1.5,C.st.z+dz*.6,dx*NETS.BALLV,Math.sin(up)*NETS.BALLV+1.6,dz*NETS.BALLV);if(B)NETV.mine.push(B);}}
    const p=C.self(NETV.acc/NETS.DT);NETV.pos=p;if(NETV.me)avMove(NETV.me,p,dt,true);netCam(p,dt);}
  else netCam(NETV.pos||{x:0,y:0,z:12},dt);
  for(const o of C.O.values()){const a=NETV.A.get(o.id);if(!a)continue;const q=C.see(o);a.g.visible=!!q;if(q)avMove(a,q,dt);}
  const t=performance.now();while(NETV.ev.length&&NETV.ev[0][0]<=t){const e=NETV.ev.shift()[1],id=e[1];if(e[0]==='b'){if(e[2]===C.id){const b=NETV.mine.shift();if(b)b.id=id;}else netBall(e[2],e[3]/100,e[4]/100,e[5]/100,e[6]/100,e[7]/100,e[8]/100,id);}
    else{const b=NETV.balls.find(b=>b.id===id);if(b)b.l=0;const q=e[0]==='h'?4:2;netPuff(e[q]/100,e[q+1]/100,e[q+2]/100,e[0]==='h'?14:6);if(e[0]==='h'){const a=e[3]===C.id?NETV.me:NETV.A.get(e[3]);if(a)a.hit=.5;if(e[2]===C.id){NETV.hits=(NETV.hits||0)+1;mfx('coin');$('netX').classList.remove('hit');void $('netX').offsetWidth;$('netX').classList.add('hit');}if(e[3]===C.id)shake=.2;}}}
  for(let i=NETV.balls.length-1;i>=0;i--){const b=NETV.balls[i];b.l-=dt;b.vy-=NETS.BALLG*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<NETS.ground(C.map||NETS.MAPS.test,b.x,b.z,b.y+.2))b.m.scale.setScalar(.001);if(b.l<=0||b.y<-2){b.m.visible=false;b.m.scale.setScalar(1);NETV.balls.splice(i,1);continue;}b.m.position.set(b.x,b.y,b.z);b.m.rotation.x+=dt*9;}
  for(const q of NETV.puffs)if(q.l>0){q.l-=dt;q.v.y-=11*dt;q.position.addScaledVector(q.v,dt);q.scale.setScalar(Math.max(.01,q.l*1.1));if(q.l<=0)q.visible=false;}
  netTags();NETV.cam.aspect=innerWidth/innerHeight;NETV.cam.fov=NETV.cam.aspect<1?76:58;NETV.cam.updateProjectionMatrix();renderer.render(NETV.sc,NETV.cam);netHud(dt);}
function netCam(p,dt){const c=NETV.cam,cp=Math.cos(NETV.pitch),d0=6.3,y0=p.y+2.35;let d=d0;const fx=Math.sin(NETV.yaw)*cp,fz=Math.cos(NETV.yaw)*cp,fy=-Math.sin(NETV.pitch),m=NETV.C&&NETV.C.map;if(m)for(let q=1;q<=9;q++){const e=d0*q/9,y=y0-fy*e+.35;if(NETS.blocked(m,p.x-fx*e,p.z-fz*e,y-.56,.25)){d=Math.max(1.1,e-.5);break;}}
  NETV.cd=NETV.cd==null?d:d<NETV.cd?d:NETV.cd+(d-NETV.cd)*Math.min(1,dt*4);const as=innerWidth/innerHeight,sd=1.15*Math.min(1,NETV.cd/4)*Math.min(1,.3+as*.55),rx=-Math.cos(NETV.yaw)*sd,rz=Math.sin(NETV.yaw)*sd,sh=shake>0?(shake=Math.max(0,shake-dt),(Math.random()-.5)*.12):0;c.position.set(p.x-fx*NETV.cd+rx,Math.max(.4,y0-fy*NETV.cd+.35+sh),p.z-fz*NETV.cd+rz);c.lookAt(c.position.x+fx*10,c.position.y+fy*10,c.position.z+fz*10);c.updateMatrixWorld();}
// where the cross in the middle of the screen points to, seen from your hand
function netAim(){const c=NETV.cam,s=NETV.C.st,cp=Math.cos(NETV.pitch),fx=Math.sin(NETV.yaw)*cp,fz=Math.cos(NETV.yaw)*cp,fy=-Math.sin(NETV.pitch),m=NETV.C.map;let D=NETV.cd+18;for(let q=NETV.cd+.8;q<NETV.cd+26;q+=.4){const x=c.position.x+fx*q,y=c.position.y+fy*q,z=c.position.z+fz*q;let hit=y<m.floor+.05||NETS.blocked(m,x,z,y-.56,.05);for(const a of NETV.A.values()){const g=a.g.position,dx=x-g.x,dz=z-g.z;if(a.g.visible&&dx*dx+dz*dz<.62&&y>g.y-.2&&y<g.y+2.6)hit=true;}if(hit){D=q;break;}}
  const tx=c.position.x+Math.sin(NETV.yaw)*cp*D-s.x,tz=c.position.z+Math.cos(NETV.yaw)*cp*D-s.z,ty=c.position.y-Math.sin(NETV.pitch)*D-(s.y+1.5),h=Math.hypot(tx,tz)||1;return [Math.atan2(tx,tz),Math.max(-1.1,Math.min(1.1,ty/h+.5*NETS.BALLG*(h/NETS.BALLV)/NETS.BALLV-1.6/NETS.BALLV))];}
const _nv=new THREE.Vector3();function netTags(){const w=innerWidth,h=innerHeight;for(const a of NETV.A.values()){_nv.set(a.g.position.x,a.g.position.y+3.05,a.g.position.z);const d=_nv.distanceTo(NETV.cam.position);_nv.project(NETV.cam);const on=a.g.visible&&_nv.z<1&&d<60;a.el.style.display=on?'':'none';if(on)a.el.style.transform=`translate(-50%,-100%) translate(${((_nv.x+1)/2*w).toFixed(1)}px,${((1-_nv.y)/2*h).toFixed(1)}px) scale(${Math.max(.62,Math.min(1,9/d)).toFixed(2)})`;if(a.bt&&time>a.bt){a.bt=0;a.bub.hidden=true;}}}
let netHT=0;function netHud(dt){if((netHT-=dt)>0)return;netHT=.25;const C=NETV.C;if(!C)return;const p=$('netPing');p.textContent=C.rtt?Math.round(C.rtt)+' ms':'';p.className=C.rtt<120?'':C.rtt<250?'mid':'bad';
  if(C.go>C.server)netSay('Starting in '+Math.ceil((C.go-C.server)/1000));else if(C.id&&!C.go&&C.need>1)netSay('Looking for players...');else if(/^(Starting|Looking)/.test($('netMsg').textContent.trim()))netSay('');
  const g=$('netDbg');g.hidden=!(DEV.on&&NETV.dbg);if(!g.hidden)g.textContent=`there and back  ${C.rtt.toFixed(0)} ms\nclock exact to  ${(Math.min(...C.S.map(s=>s.rtt),999)/2).toFixed(0)} ms\nothers shown    ${C.lag.toFixed(0)} ms ago\nwaiting steps   ${C.pend.length}\ncorrections     ${C.stat.fix} (biggest ${(C.stat.big*100).toFixed(1)} cm)`;}

// ---------- chat and the list of players ----------
function netLine(n,t){const L=$('netLog'),d=document.createElement('div');if(n){const b=document.createElement('b');b.textContent=n+': ';d.append(b);}d.append(t);if(!n)d.className='sys';L.appendChild(d);while(L.children.length>6)L.firstChild.remove();setTimeout(()=>d.classList.add('old'),9000);}
function netHear(m){const C=NETV.C,me=m.id===C.id,o=C.O.get(m.id);if(!me&&(!o||NETV.mute.has(m.id)||SET.chat<=0||m.q==null&&SET.chat<2))return;let t=m.q!=null?NETS.PHRASES[m.q]:null;if(t==null){const r=NETS.cleanChat(m.x);if(!r.ok)return;t=r.text;}netLine(me?'You':o.name,t);if(!me){const a=NETV.A.get(m.id);if(a){a.bub.textContent=t;a.bub.hidden=false;a.bt=time+5;}popSnd();}}
function netWords(){const t=$('netI').value.trim(),n=t?t.split(/\s+/).length:0,c=[...t].length,e=$('netC'),bad=n>NETS.WORDS||c>NETS.CHARS;e.textContent=`${n} / ${NETS.WORDS} words`+(c>NETS.CHARS?`, ${c-NETS.CHARS} letters too many`:'');e.classList.toggle('bad',bad);return !bad&&n>0;}
$('netPh').innerHTML=NETS.PHRASES.map((p,i)=>`<button type="button" class="chip" data-ph="${i}">${esc(p)}</button>`).join('');
$('netI').addEventListener('input',netWords);$('netF').addEventListener('submit',e=>{e.preventDefault();if(!NETV.C||!netWords())return;const r=NETS.cleanChat($('netI').value);if(!r.ok){$('netC').textContent=NETWHY[r.why]||'';$('netC').classList.add('bad');return;}NETV.link.send({t:'say',x:r.text});$('netI').value='';netWords();if(matchMedia('(pointer:coarse)').matches){$('netI').blur();netPan('chat',false);}});
function netPan(k,on){const c=$('netChat'),w=$('netWho');if(k==='chat'){c.hidden=on==null?!c.hidden:!on;w.hidden=true;$('netF').hidden=SET.chat<2;if(!c.hidden){netWords();if(!matchMedia('(pointer:coarse)').matches&&SET.chat>1)$('netI').focus();}else $('netI').blur();}else{w.hidden=on==null?!w.hidden:!on;c.hidden=true;if(!w.hidden)netWho();}NETV.keys={};}
function netWho(){const L=$('netWL'),C=NETV.C;if(!C||!L)return;L.textContent='';const row=(n,id)=>{const d=document.createElement('div');d.className='prow';const s=document.createElement('span');s.textContent=n;d.append(s);if(id!=null)for(const [k,t] of[['mute',NETV.mute.has(id)?'Unmute':'Mute'],['rep','Report']]){const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=t;b.dataset.w=k;b.dataset.id=id;d.append(b);}L.append(d);};const n=netName();row(NETS.NAMEA[n[0]]+' '+NETS.NAMEB[n[1]]+' (you)');for(const o of C.O.values())row(o.name,o.id);}
$('net').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.n;if(k==='leave')netEnd();else if(k==='chat')netPan('chat');else if(k==='who')netPan('who');else if(b.dataset.ph){NETV.link.send({t:'say',q:+b.dataset.ph});netPan('chat',false);}
  else if(b.dataset.w){const id=+b.dataset.id;if(b.dataset.w==='mute'){if(NETV.mute.has(id))NETV.mute.delete(id);else NETV.mute.add(id);netWho();}else{NETV.link.send({t:'rep',id});NETV.mute.add(id);netWho();toast('Reported','Thank you. You will not see their messages any more','feather');}}});
$('net').querySelector('[data-n=throw]').addEventListener('pointerdown',e=>{e.preventDefault();NETV.thr=true;});

// ---------- keys, mouse and fingers ----------
addEventListener('keydown',e=>{if(stage!=='net')return;const k=e.key.toLowerCase(),typing=document.activeElement===$('netI');if(k==='escape'){e.preventDefault();if(!$('netChat').hidden||!$('netWho').hidden){netPan('chat',false);$('netWho').hidden=true;}else netEnd();return;}if(typing)return;if(k==='enter'||k==='t'){e.preventDefault();netPan('chat',true);return;}if(k===' '){e.preventDefault();NETV.thr=true;return;}NETV.keys[k]=1;if(k.startsWith('arrow'))e.preventDefault();});
addEventListener('keyup',e=>{delete NETV.keys[e.key.toLowerCase()];});addEventListener('blur',()=>{NETV.keys={};});
{const pad=$('netPad'),st=$('netStick'),kn=st.firstElementChild,R=52;let ox=0,oy=0,lx=0,ly=0;const end=e=>{if(e.pointerId===NETV.jid){NETV.jid=null;NETV.jx=NETV.jy=0;st.style.display='';}if(e.pointerId===NETV.lid)NETV.lid=null;};
  pad.addEventListener('pointerdown',e=>{if(!$('netChat').hidden||!$('netWho').hidden){netPan('chat',false);$('netWho').hidden=true;return;}pad.setPointerCapture(e.pointerId);if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&NETV.jid==null){NETV.jid=e.pointerId;ox=e.clientX;oy=e.clientY;st.style.display='block';st.style.left=ox+'px';st.style.top=oy+'px';kn.style.transform='translate(-50%,-50%)';}else if(NETV.lid==null){NETV.lid=e.pointerId;lx=e.clientX;ly=e.clientY;if(e.pointerType==='mouse'&&e.button===0)NETV.down=performance.now();}});
  pad.addEventListener('pointermove',e=>{if(e.pointerId===NETV.jid){let dx=e.clientX-ox,dy=e.clientY-oy;const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l;}NETV.jx=dx/R;NETV.jy=dy/R;kn.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;}else if(e.pointerId===NETV.lid){NETV.yaw-=(e.clientX-lx)*.0052;NETV.pitch=Math.max(-.5,Math.min(.9,NETV.pitch+(e.clientY-ly)*.004));lx=e.clientX;ly=e.clientY;}});
  pad.addEventListener('pointerup',e=>{if(e.pointerId===NETV.lid&&e.pointerType==='mouse'&&performance.now()-(NETV.down||0)<220)NETV.thr=true;end(e);});pad.addEventListener('pointercancel',end);}

// ---------- dev tools > Players: open the test ground ----------
const drawDev0=drawDev;drawDev=function(){drawDev0();if(DEV.tab!=='live')return;const el=document.createElement('div');el.id='devNet';el.innerHTML='<h4>Play together: test ground</h4><div class="row"><button type="button" class="chip" data-net="practice">Practice (no server)</button>'+(ONLINE.url?'<button type="button" class="chip" data-net="quick">Quick match</button><button type="button" class="chip" data-net="make">New private room</button></div><div class="row"><input id="devCode" type="text" maxlength="6" autocomplete="off" placeholder="Room code" aria-label="Room code"><button type="button" class="chip" data-net="code">Join</button>':'')+'</div><h4>Pretend delay in practice</h4><div class="row">'+[0,100,200,400].map(v=>`<button type="button" class="chip" data-lagms="${v}" aria-pressed="${NETV.lagMs===v}">${v?v+' ms':'None'}</button>`).join('')+'</div>'+(ONLINE.url?'':'<p class="sub">There is no server yet. The steps are in server/README.md on GitHub.</p>');const tb=$('devB').querySelector('.dTabs');if(tb)tb.after(el);else $('devB').prepend(el);};
$('dev').addEventListener('click',e=>{const b=e.target.closest('button[data-net],button[data-lagms]');if(!b)return;e.stopPropagation();if(b.dataset.lagms!=null){NETV.lagMs=+b.dataset.lagms;drawDev();return;}const code=($('devCode')?.value||'').trim().toUpperCase();if(b.dataset.net==='code'&&code.length!==6)return;toggleDev(false);onlineOpen(b.dataset.net,{code});},true);
// ====================================================================
// SMALL THINGS THAT MAKE IT BELIEVABLE: shade under everybody's feet, ice that sprays from skates and sleds, breath in the cold,
// a view that opens up when you go fast, and an echo in the ice cave. The snow and the paths themselves stay as they always were.
// ====================================================================
// ---------- a soft dark place under everybody, so nobody floats ----------
const FEET=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  const n=LITE?36:80,ge=new THREE.PlaneGeometry(1,1);ge.rotateX(-Math.PI/2);const m=new THREE.InstancedMesh(ge,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),color:0x16263f,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=1;m.count=0;m.userData.noDev=true;scene.add(m);return {m,n,M:new THREE.Matrix4(),t:0};})();
function feetTick(){const F=FEET,c=camera.position,on=stage==='play';let n=0;const put=(x,y,z,s)=>{if(n<F.n){F.M.makeScale(s,1,s);F.M.setPosition(x,y+.02,z);F.m.setMatrixAt(n++,F.M);}};
  if(on){const p=player.position,fl=curRoom?p.y:standY(p.x,p.z);if(player.visible&&!swimming&&!DEV.fly&&!CL.on&&p.y-fl<1.2)put(p.x,Math.max(fl,p.y-1.2),p.z,1.5-Math.max(0,p.y-fl)*.5);
    for(const q of cubs)if(q.g.visible){const g=q.g.position,y=curRoom?p.y:standY(g.x,g.z);if(g.y-y<.9)put(g.x,y,g.z,.95-Math.max(0,g.y-y)*.5);}
    if(!curRoom)for(const k in NPC){const g=NPC[k].g;if(g.visible&&Math.abs(g.position.x-c.x)<34&&Math.abs(g.position.z-c.z)<34)put(g.position.x,g.position.y,g.position.z,1.9);}
    if(!curRoom)for(const a of PG){if(n>=F.n)break;if(a.hide||a.st==='swim'||a.st==='dive'||a.st==='leap')continue;const dx=a.x-c.x,dz=a.z-c.z;if(dx*dx+dz*dz>1500)continue;put(a.x,a.y,a.z,(a.s||1)*(a.chick?1.1:1.75));}}
  F.m.count=n;F.m.instanceMatrix.needsUpdate=true;F.m.material.opacity=.42*(1-.35*NIGHT.k);}

// ---------- chips of ice from skates and sleds ----------
const CHIP=(()=>{const n=LITE?50:110,m=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x3d5f85,emissiveIntensity:.5}),n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.count=n;m.userData.noDev=true;const O=new THREE.Object3D(),L=[];O.scale.setScalar(0);O.updateMatrix();for(let i=0;i<n;i++){m.setMatrixAt(i,O.matrix);L.push({l:0,p:new THREE.Vector3(),v:new THREE.Vector3(),s:.1,r:0});}scene.add(m);return {m,O,L,i:0,live:0,e:0,a:0};})();
function chip(x,y,z,vx,vz,k){const c=CHIP.L[CHIP.i=(CHIP.i+1)%CHIP.L.length];c.l=1;c.p.set(x+(Math.random()-.5)*.3,y+.05,z+(Math.random()-.5)*.3);c.v.set(vx*(.25+Math.random()*.3)+(Math.random()-.5)*2*k,.9+Math.random()*2.2*k,vz*(.25+Math.random()*.3)+(Math.random()-.5)*2*k);c.s=.035+Math.random()*.075;c.r=Math.random()*6;CHIP.live=1;}
function chipTick(dt){const p=player.position,sk=SKATE.on&&skateSurf(p),v=SND.sp,on=stage==='play'&&!curRoom&&!DEV.fly&&!swimming&&(sk&&v>4.5||SLED.on&&v>5||slideP);
  if(on){const a=player.rotation.y,turn=Math.abs(Math.atan2(Math.sin(a-CHIP.a),Math.cos(a-CHIP.a)))/Math.max(dt,.001);CHIP.a=a;CHIP.e+=dt*(3+Math.min(12,v)*1.3+Math.min(5,turn)*7)*(slideP?1.6:1);const sx=Math.sin(a),sz=Math.cos(a);while(CHIP.e>1){CHIP.e--;const s=Math.random()<.5?-.2:.2;chip(p.x-sx*.35+sz*s,p.y,p.z-sz*.35-sx*s,sx*v*.4,sz*v*.4,Math.min(1.3,.5+v/14+turn*.12));}}
  if(!CHIP.live)return;let live=0;const O=CHIP.O;CHIP.L.forEach((c,i)=>{if(c.l<=0)return;c.l-=dt*1.5;c.v.y-=9*dt;c.p.addScaledVector(c.v,dt);const g=curRoom?-99:groundY(c.p.x,c.p.z)+.03;if(c.p.y<g){c.p.y=g;c.v.set(c.v.x*.4,Math.abs(c.v.y)*.2,c.v.z*.4);}O.position.copy(c.p);O.rotation.set(c.r+c.l*7,c.r,c.l*5);O.scale.setScalar(c.l>0?c.s*Math.min(1,c.l*2.5):0);O.updateMatrix();CHIP.m.setMatrixAt(i,O.matrix);if(c.l>0)live=1;});CHIP.live=live;CHIP.m.instanceMatrix.needsUpdate=true;}

// ---------- breath in the cold ----------
const BRE=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');for(let i=0;i<9;i++){const a=i/9*6.283,q=i?12:0,X=32+Math.cos(a)*q,Y=32+Math.sin(a)*q,g=x.createRadialGradient(X,Y,0,X,Y,18);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}
  const t=new THREE.CanvasTexture(cv),L=[...Array(LITE?10:22)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.userData.noDev=true;scene.add(s);return {s,l:0,v:new THREE.Vector3(),k:1};});return {L,i:0,me:2,o:1};})();
function breathe(x,y,z,a,k){for(let q=0;q<2;q++){const b=BRE.L[BRE.i=(BRE.i+1)%BRE.L.length];b.l=1+q*.18;b.k=k;b.s.position.set(x+Math.sin(a)*.12*q,y,z+Math.cos(a)*.12*q);b.v.set(Math.sin(a)*(.42-q*.12),.16+Math.random()*.1,Math.cos(a)*(.42-q*.12));}}
function breathTick(dt){const p=player.position,on=stage==='play'&&!curRoom&&!swimming;BRE.me-=dt*(1+Math.min(1.2,SND.sp/8));if(BRE.me<0){BRE.me=3+Math.random();if(on&&player.visible&&VIEW.mode!=='first')breathe(p.x+Math.sin(player.rotation.y)*1.0,p.y+1.66,p.z+Math.cos(player.rotation.y)*1.0,player.rotation.y,1);}
  BRE.o-=dt;if(BRE.o<0){BRE.o=.5+Math.random()*.7;if(on){const c=camera.position;for(let q=0;q<14;q++){const a=PG[(Math.random()*NP)|0];if(!a||a.hide||a.st==='swim')continue;const d=Math.hypot(a.x-c.x,a.z-c.z);if(d<13&&Math.abs(a.y-c.y)<8){const s=(a.s||1)*(a.chick?.55:1),r=a.r||0;breathe(a.x+Math.sin(r)*.8*s,a.y+1.75*s,a.z+Math.cos(r)*.8*s,r,.8*s+.2);break;}}}}
  for(const b of BRE.L){if(b.l<=0)continue;b.l-=dt*.62;const u=Math.max(0,1-b.l);b.s.position.addScaledVector(b.v,dt);b.v.multiplyScalar(Math.exp(-dt*1.4));b.s.position.x+=WEA.wdir.x*WEA.cur.wind*dt*2.4;b.s.position.z+=WEA.wdir.y*WEA.cur.wind*dt*2.4;b.s.scale.setScalar(b.k*(.22+.75*u));b.s.material.opacity=b.l>1?0:Math.min(1,u*7)*Math.max(0,b.l)*.62*(LIT.g*.8+.2);b.s.visible=b.l>0;}}

// ---------- the ice cave answers: a room you can hear ----------
const ECHO={n:null,g:null,ac:null};
function echoTick(){if(!ac||ac.state!=='running')return;const k=curRoom?curRoom.kind:'',v=stage!=='play'?0:k==='cave'?.55:k==='big'?.30:0;if(!ECHO.n&&v<=0)return;
  if(ECHO.ac!==ac){ECHO.ac=ac;const sr=ac.sampleRate,lp=Math.min(1,24000/sr),len=1.9*sr|0,b=ac.createBuffer(2,len,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<len;i++){const t=i/sr,x=(Math.random()*2-1)*Math.exp(-t*2.9);l+=(x-l)*(.55*Math.exp(-t*1.7)+.06)*lp;d[i]=l*(t<.018?t/.018:1);}}ECHO.n=ac.createConvolver();ECHO.n.buffer=b;ECHO.g=ac.createGain();ECHO.g.gain.value=0;ECHO.n.connect(ECHO.g);ECHO.g.connect(acOut());sndBus().connect(ECHO.n);}
  ECHO.g.gain.setTargetAtTime(v,ac.currentTime,.4);}

// ---------- speed you can feel: on skates, a sled or the slide the view opens up a little ----------
const SPD={f:0};function spdTick(dt){const on=stage==='play'&&!devCalm&&!curRoom&&!BINO.on&&(SKATE.on||SLED.on||slideP),t=on?Math.max(0,Math.min(7,(SND.sp-5)*.75)):0;SPD.f+=(t-SPD.f)*Math.min(1,dt*(t>SPD.f?1.8:3));if(SPD.f<.02&&!t)SPD.f=0;}

let betT=0;function betterTick(dt){spdTick(dt);feetTick();chipTick(dt);breathTick(dt);if((betT-=dt)<0){betT=.25;echoTick();}}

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
// ---------- acting in story scenes: feet that step, and a body that moves from one pose into the next instead of snapping ----------
const ACT={at:new THREE.Vector3(),v:0,on:false,prev:null,off:null,t:0,d:0.26,p0:new THREE.Vector3(),
  speed(p,dt){const d=Math.hypot(p.x-this.at.x,p.z-this.at.z),v=d/Math.max(dt,1e-3);this.at.copy(p);
    const ground=chapter!=='dock'&&!slideP&&!swimming&&player.rotation.order==='XYZ'&&Math.abs(p.y-standY(p.x,p.z))<0.35;
    if(!ground||d>0.8||dt<=0){this.v=0;return 0;}this.v+=(v-this.v)*Math.min(1,dt*12);return this.v;},
  joints(by){const J=[by];for(const o of[pb,P.armL,P.armR,P.legL,P.legR,P.head])J.push(o.rotation.x,o.rotation.y,o.rotation.z);return J;},
  flow(by,dt,p){if(!cut||stage!=='play'||chapter==='dock'){this.prev=this.off=null;return by;}
    const J=this.joints(by),A=this.prev,held=this.key&&A&&A.key;let jump=0;   // held: a keyed move already flows by itself
    if(A&&this.p0.distanceTo(p)<0.8){if(!held)for(let i=1;i<J.length;i++){const lim=0.32+dt*9;if(Math.abs(J[i]-A.raw[i])>lim)jump=Math.max(jump,Math.abs(J[i]-A.raw[i]));}}else this.off=null;   // (a new place is a new shot: start clean)
    if(jump){this.off=J.map((v,i)=>A.out[i]-v);this.t=0;const lean=Math.abs(J[1]-A.raw[1]);this.hop=lean>0.8&&J[1]>A.raw[1]?0.42:0;this.d=lean>0.8?(this.hop?0.40:0.62):0.28;}
    let out=J;if(this.off){this.t+=dt;const k=1-ease(this.t/this.d);if(k<=0)this.off=null;else{out=J.map((v,i)=>v+this.off[i]*k);out[0]+=this.hop*Math.sin(Math.PI*Math.min(1,this.t/this.d));let i=1;for(const o of[pb,P.armL,P.armR,P.legL,P.legR,P.head]){o.rotation.set(out[i],out[i+1],out[i+2]);i+=3;}}}
    this.prev={raw:J,out,key:this.key};this.key=0;this.p0.copy(p);return out[0];}};
// a jump, by how far through it he is (0 pushes off, 1 lands); reach: both hands go up to grab the ice
//             k     lean  lift  arms x,z    legL  legR  head
const LEAP=[[-0.22,  .30,  0,    .75,.25,   .35, -.30, -.10],[-0.06,.36,-.09, .85,.30,   .10, -.10, -.18],[0.08,.12,.02,-1.3,.45,  .85, -.95, -.25],[0.4,-.10,.04,-2.35,.40,-.55,-.85,-.22],[0.7,.06,.02,-1.9,.60,-.75,-.60,.05],[0.98,.16,0,-1.0,.55,-.35,-.30,.12],[1.10,.42,-.12,-.35,.40,-.15,-.15,-.10],[1.4,0,0,0,.05,0,0,0]];
const LEAPR=[[-0.22, .30,  0,    .75,.25,   .35, -.30, -.10],[-0.06,.36,-.09, .85,.30,   .10, -.10, -.18],[0.08,.12,.02,-1.5,.75,  .85, -.95, -.25],[0.45,-.14,.04,-2.30,.95,-.75,.55,-.28],[0.86,-.04,.02,-2.55,.85,-.45,.25,-.30],[1.0,.16,0,-1.65,.30,-.70,-.45,-.15],[1.16,.05,-.03,-1.85,.38,-.10,-.35,-.22],[1.5,.08,0,-1.95,.38,-.25,.10,-.30]];
function leapPose(k,reach){const K=reach?LEAPR:LEAP;const [a,b,ax,az,ll,lr,h]=keyed(K,k);pb.rotation.set(a,0,0);P.armL.rotation.set(ax,0,-az);P.armR.rotation.set(ax,0,az);P.legL.rotation.set(ll,0,0);P.legR.rotation.set(lr,0,0);P.head.rotation.set(h,0,0);ACT.key=1;return b;}
const lastP=new THREE.Vector3(),FOGC=new THREE.Color(0xc6d8e8),WHITEC=new THREE.Color(0xeef2f6),skyBot=new THREE.Color(0xdce8f2);
// ----- houses: a warm light that follows you indoors, and the room you are in -----
const roomLight=povFill;   // the wake-up fill light doubles as the warm indoor light (one light less to draw)
let curRoom=null,roomSnap=false,roomAng=0;const roomDir=new THREE.Vector2(0,-1);
const inShell=(x,z,y)=>{for(const R of ROOMS){if(Math.abs(x-R.x)>R.bound||Math.abs(z-R.z)>R.bound||y>R.roofY)continue;const [lx,lz]=toLocal(R,x,z);
  if(R.shape==='circle'?Math.hypot(lx,lz)<R.ring+0.4:(Math.abs(lx)<R.hw+0.7&&Math.abs(lz)<R.hd+0.7))return true;}return false;};
// ======================================================================
// THE LENS: the whole picture goes through one camera and one film, in play and in story scenes.
// The world is drawn in high dynamic range, then: light shafts cut out by the sun's own shadows, rays from the sun, haze that separates
// near from far, soft shade in corners, glow, a film curve, and colour (cool shadows against warm light).
// Each place and hour has its own look in LENS. The looks follow the scenes of Titanfall 2 that they are named after in the comments.
// Needs WebGL 2 and high graphics. Everything else keeps the simple grade that is built into the materials.
// ex exposure, con contrast, sat colour | sh/mi/hi tint of shadows, middle and lights | hz haze colour, hs haze towards the sun, hk how much, hd how far it takes
// key/fill: how strong the sun and the sky light are, keyC/fillC their colour (story scenes with their own light keep it)
// gobo how much the gaps in the drifting cloud cut the light into beams and pools
// shaft beams through the air, ray rays from the sun, gl glow, vg darker corners
// ======================================================================
const LENS={
  // the forest: teal mist in layers, golden beams, dark shapes in front. Clear days
  jungle:{ex:.57,con:1.20,sat:.80,sh:[-.008,.006,.008],mi:[1.0,1.0,.965],hi:[1.05,1.0,.92],hz:[.27,.40,.43],hs:[1.20,.95,.60],hk:.56,hd:75,shaft:1.6,ray:.9,gl:.17,vg:.46,key:1.38,fill:.66,gobo:1,keyC:[1.10,.94,.72],fillC:[.94,1.0,1.0]},
  // the Beacon: thin cold air, clean light. Cold story scenes
  beacon:{ex:.72,con:1.18,sat:.96,sh:[-.014,.004,.026],mi:[.98,1.0,1.02],hi:[1.04,1.0,.94],hz:[.38,.55,.72],hs:[1.0,.88,.68],hk:.48,hd:80,shaft:.8,ray:.6,gl:.15,vg:.44,key:1.2,fill:.72,gobo:.5,keyC:[1.04,.96,.84],fillC:[.88,1.0,1.1]},
  // Effect and Cause: gold light on old walls. Low sun
  ruins:{ex:.76,con:1.20,sat:1.08,sh:[-.020,.008,.030],mi:[1.02,1.0,.96],hi:[1.07,1.0,.85],hz:[.50,.36,.44],hs:[1.75,.98,.42],hk:.46,hd:85,shaft:1.6,ray:1.1,gl:.20,vg:.48,key:1.32,fill:.70,gobo:.8,keyC:[1.12,.84,.58],fillC:[.86,.94,1.16]},
  // rain in the forest: shapes that sink into the grey. Bad weather
  mist:{ex:.98,con:1.12,sat:.80,sh:[-.014,.012,.020],mi:[.97,1.01,1.01],hi:[1.01,1.01,.97],hz:[.30,.41,.45],hs:[.55,.60,.58],hk:.74,hd:30,shaft:.35,ray:.1,gl:.22,vg:.50,key:1.0,fill:.80,gobo:.3,keyC:[.96,1.0,1.0],fillC:[.88,1.02,1.06]},
  // the Fold Weapon: deep blue night, lights that burn
  fold:{ex:1.12,con:1.14,sat:.98,sh:[-.010,.006,.026],mi:[.95,1.0,1.05],hi:[1.09,1.0,.86],hz:[.026,.068,.115],hs:[.07,.14,.22],hk:.46,hd:62,shaft:.7,ray:.2,gl:.28,vg:.50,key:1.1,fill:.85,gobo:.6,keyC:[.92,1.0,1.1],fillC:[.9,1.0,1.05]},
  // Into the Abyss: a warm room round one lamp
  inside:{ex:1.0,con:1.14,sat:1.0,sh:[-.010,.006,.020],mi:[1.02,1.0,.97],hi:[1.05,1.0,.89],hz:[.30,.26,.22],hs:[.5,.4,.3],hk:.06,hd:20,shaft:.3,ray:0,gl:.22,vg:.48,key:1,fill:.80,gobo:0,keyC:[1,1,1],fillC:[.95,1,1.08]}};
const LENSP=(()=>{const V={ok:false,use:false,cur:null,to:'',cutI:-1,q:2,tint:{}},gl2=renderer.capabilities.isWebGL2;
  // which look belongs to this moment
  function pick(){const f=FILM.g>.3?FILM.n:'';if(NIGHT.k>.6)return curRoom||cutRoom?'inside':'fold';if(f)return {sunset:'ruins',farewell:'ruins',gold:'ruins',reveal:'ruins',cave:'ruins',dusk:'ruins',cold:'beacon',storm:'mist',noir:'fold',night:'fold'}[f]||(curRoom||cutRoom?'inside':'jungle');
    if(curRoom||stage==='intro')return 'inside';if(chapter==='dock')return storm>.3?'mist':'ruins';const c=WEA.cur;if(c.fog>.35||c.rain>.3||c.snow>.45||c.wind>.6)return 'mist';return SKYU.glowK.value>.35?'ruins':'jungle';}
  const NUM=['ex','con','sat','hk','hd','shaft','ray','gl','vg','key','fill','gobo'],COL=['sh','mi','hi','hz','hs','keyC','fillC'];
  function follow(dt){const n=V.force||pick(),T=LENS[n],i=cut?cut.i:-1,snap=!V.cur||stage!==V.st||(cut&&i!==V.cutI)||roomSnap;V.cutI=i;V.st=stage;V.to=n;if(!V.cur){V.cur={};}const c=V.cur,k=snap?1:Math.min(1,dt*.9);for(const q of NUM)c[q]=c[q]==null?T[q]:c[q]+(T[q]-c[q])*k;for(const q of COL)c[q]=c[q]?c[q].map((v,j)=>v+(T[q][j]-v)*k):T[q].slice();return c;}
  // sun, sky light and edge light take the colours of the look while the picture is drawn; the returned function puts them back
  const K0=new THREE.Color(),K1=new THREE.Color(),K2=new THREE.Color();
  V.light=L=>{const f=FILM.g,own=FILM.mix&&FILM.mix.lit?1-f:1,mul=(c,a)=>c.setRGB(c.r*(1+(a[0]-1)*own),c.g*(1+(a[1]-1)*own),c.b*(1+(a[2]-1)*own)),si=sun.intensity,hi=HEMI.intensity,ri=rimLight.intensity;K0.copy(sun.color);K1.copy(HEMI.color);K2.copy(HEMI.groundColor);
    sun.intensity*=1+(L.key-1)*own;HEMI.intensity*=1+(L.fill-1)*own;rimLight.intensity*=1+.5*own;mul(sun.color,L.keyC);mul(HEMI.color,L.fillC);mul(HEMI.groundColor,L.fillC);
    return ()=>{sun.intensity=si;HEMI.intensity=hi;rimLight.intensity=ri;sun.color.copy(K0);HEMI.color.copy(K1);HEMI.groundColor.copy(K2);};};
  V.now=()=>{const dt=Math.min(.1,Math.max(0,time-(V.t||time)));V.t=time;return follow(dt||.016);};
  // tablets, phones and old browsers: the same looks from the grade inside the materials, with the light and the haze but without beams and glow
  V.simple=()=>{const L=V.now(),back=V.light(NIGHT.k>.6?{...L,key:1,fill:1}:L),F=scene.fog,n=F.near,q=F.far,own=1-FILM.g;K3.copy(F.color);if(!curRoom&&stage==='play'){F.color.lerp(K4.setRGB(...L.hz.map(v=>Math.pow(Math.min(1,v*(NIGHT.k>.6?1:1.25)),.4545))),.55*own);F.far=q*(1-.35*own);F.near=n*(1-.6*own);}
    EVU.evLk.value.set(1-Math.max(0,1-L.ex)*.75*own,own,L.sat);EVU.evLs.value.set(...L.sh);EVU.evLh.value.set(...L.hi);const s=scene.background;s.copy(F.color);renderer.render(scene,camera);F.near=n;F.far=q;F.color.copy(K3);s.copy(K3);EVU.evLk.value.y=0;back();};
  const K3=new THREE.Color(),K4=new THREE.Color();
  if(LITE||!gl2||!renderer.extensions.has('EXT_color_buffer_float'))return V;
  const H=THREE.HalfFloatType,o={type:H,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false},RT=(w,h,d)=>new THREE.WebGLRenderTarget(w,h,{...o,depthBuffer:!!d});
  const main=new THREE.WebGLMultisampleRenderTarget(4,4,{...o,depthBuffer:true});main.samples=4;main.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
  const N=5,dn=[],up=[];for(let i=0;i<N;i++){dn.push(RT(4,4));if(i<N-1)up.push(RT(4,4));}const air=RT(4,4),rays=RT(4,4);
  const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);quad.frustumCulled=false;sc.add(quad);sc.autoUpdate=false;
  const u=v=>({value:v}),vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(U,f)=>new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false,fog:false});
  const lin='vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}\n',PROJ={dep:u(main.depthTexture),nf:u(new THREE.Vector2(.1,1600)),ip:u(new THREE.Matrix4()),cw:u(new THREE.Matrix4())};
  const DEP='uniform sampler2D dep;uniform vec2 nf;uniform mat4 ip,cw;float zAt(vec2 p){float d=texture2D(dep,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}\nvec3 rayAt(vec2 p){vec4 q=ip*vec4(p*2.-1.,1.,1.);return (cw*vec4(q.xyz/q.w/-(q.z/q.w),0.)).xyz;}\n';   // the ray is one unit deep, so world = eye + ray * z
  // first step down: to light values, and remember in alpha where the sky is
  const first=M({t:u(main.texture),dep:PROJ.dep,px:u(new THREE.Vector2())},lin+`uniform sampler2D t,dep;uniform vec2 px;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*px*2.;vec3 q=min(lin(texture2D(t,v+o).rgb),vec3(9.));float k=1./(1.+max(q.r,max(q.g,q.b)));c+=q*k;w+=k;}
    gl_FragColor=vec4(c/w,step(.99999,texture2D(dep,v).r));}`);
  const down=M({t:u(null),px:u(new THREE.Vector2())},`uniform sampler2D t;uniform vec2 px;void main(){vec4 a=texture2D(t,v)*4.;a+=texture2D(t,v+px*vec2(-1.,-1.));a+=texture2D(t,v+px*vec2(1.,-1.));a+=texture2D(t,v+px*vec2(-1.,1.));a+=texture2D(t,v+px*vec2(1.,1.));gl_FragColor=a/8.;}`);
  const upm=M({t:u(null),b:u(null),px:u(new THREE.Vector2()),k:u(.6)},`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec4 a=vec4(0.);a+=texture2D(t,v+px*vec2(-1.,0.))*2.;a+=texture2D(t,v+px*vec2(1.,0.))*2.;a+=texture2D(t,v+px*vec2(0.,-1.))*2.;a+=texture2D(t,v+px*vec2(0.,1.))*2.;
    a+=texture2D(t,v+px*vec2(-.7,-.7));a+=texture2D(t,v+px*vec2(.7,-.7));a+=texture2D(t,v+px*vec2(-.7,.7));a+=texture2D(t,v+px*vec2(.7,.7));gl_FragColor=mix(texture2D(b,v),a/12.,k);}`);
  // the air: r = sunlight in the air on the way to this spot (the sun's own shadow map cuts the beams), g = soft shade where blocks meet, b = distance
  const airm=M({...PROJ,eye:u(new THREE.Vector3()),sd:u(new THREE.Vector3()),sm:u(null),smx:u(new THREE.Matrix4()),noise:EVU.evNoise,T:u(0),gb:u(0),ps:u(1),asp:u(1),gy:u(0)},'#include <packing>\n'+DEP+`uniform vec3 eye,sd;uniform sampler2D sm,noise;uniform mat4 smx;uniform float T,ps,asp,gy,gb;
    float gap(vec3 p){vec2 q=p.xz-sd.xz/max(sd.y,.22)*p.y;q=q*.021+vec2(T*.0032,T*.0014);float n=texture2D(noise,q).r*.62+texture2D(noise,q*2.7+.31).g*.38;return mix(1.,smoothstep(.45,.56,n),gb);}   // the light that comes through: the same gap is found at every height along the beam
    void main(){float z=zAt(v);vec3 r=rayAt(v);float rl=length(r),far=min(z*rl,64.);vec3 d=r/rl;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,w=0.;
     for(int i=0;i<14;i++){float t=far*(float(i)+j)/14.;vec3 p=eye+d*t;vec3 q=(smx*vec4(p,1.)).xyz;vec2 e=smoothstep(vec2(.5),vec2(.40),abs(q.xy-.5));float in_=e.x*e.y*step(abs(q.z-.5),.5);
      float lit=in_>.001?mix(.55,step(q.z-.002,unpackRGBAToDepth(texture2D(sm,q.xy))),in_):.55;
      float m=.35+1.3*texture2D(noise,p.xz*.035+vec2(T*.010,T*.004)+p.y*.02).r;float h=exp(-max(p.y-gy,0.)*.085);s+=lit*gap(p)*m*h;}
     float g=max(dot(d,sd),0.);s=s/14.*(1.-exp(-far*.032))*(.34+1.5*pow(g,2.5));
     float iz=1./z,ao=0.;if(z<120.){float R=.75,rp=clamp(R*ps*iz,.004,.09);float a0=j*3.14159;for(int k=0;k<4;k++){float a=a0+float(k)*.7854,rr=rp*(.35+.65*fract(j*7.3+float(k)*.618));vec2 o=vec2(cos(a),sin(a)*asp)*rr;float A=1./zAt(v+o),B=1./zAt(v-o);
       float c=((A+B)*.5*z-1.)*z/R;float f=(1.-smoothstep(1.,3.,abs(1./A-z)/R))*(1.-smoothstep(1.,3.,abs(1./B-z)/R));ao+=clamp(c*2.4-.03,0.,1.)*f;}ao*=.25*(1.-smoothstep(60.,120.,z));}
     gl_FragColor=vec4(s,1.-ao,z,gap(eye+r*z));}`);
  const raym=M({t:u(null),sp:u(new THREE.Vector2()),asp:u(1)},`uniform sampler2D t;uniform vec2 sp;uniform float asp;void main(){vec2 d=(sp-v);float L=length(d*vec2(1.,asp));d*=min(1.,.75/max(L,.001))/20.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 p=v+d*j;vec3 c=vec3(0.);float w=1.;
    for(int i=0;i<20;i++){vec4 q=texture2D(t,p);c+=q.rgb*q.a*w;w*=.95;p+=d;}gl_FragColor=vec4(c/13.*exp(-L*1.9),1.);}`);
  const G={t:u(main.texture),b1:u(null),b2:u(null),gw:u(null),wide:u(null),airT:u(air.texture),rayT:u(rays.texture),...PROJ,px:u(new THREE.Vector2()),apx:u(new THREE.Vector2()),sd:airm.uniforms.sd,sunC:u(new THREE.Color()),ex:u(1),con:u(1),sat:u(1),sh:u(new THREE.Vector3()),mi:u(new THREE.Vector3()),hi:u(new THREE.Vector3()),hz:u(new THREE.Vector3()),hs:u(new THREE.Vector3()),
    H:u(new THREE.Vector4()),K:u(new THREE.Vector4()),fm:u(new THREE.Vector4()),ey:u(new THREE.Vector4(.5,.5,.8,.4)),dof:u(new THREE.Vector4(0,0,0,0)),gr:u(0)};
  // the film: everything above comes together here
  const fin=M(G,lin+DEP+`uniform sampler2D t,b1,b2,gw,wide,airT,rayT;uniform vec2 px,apx;uniform vec3 sd,sunC,sh,mi,hi,hz,hs;uniform vec4 H,K,fm,ey,dof;uniform float ex,con,sat,gr;const vec3 W=vec3(.2126,.7152,.0722);
    vec3 curve(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 c0=(v-.5);vec2 ab=c0*dot(c0,c0)*.0045;vec3 raw=vec3(texture2D(t,v+ab).r,texture2D(t,v).g,texture2D(t,v-ab).b);vec3 c=lin(raw);float z=zAt(v),sky=step(1500.,z);
     // out of focus in story scenes: soft behind and in front of what the lens looks at
     if(dof.x>0.){float cc=dof.x*clamp(abs(z-dof.y)/max(dof.y*dof.z,1.)-.35,0.,1.);cc*=mix(1.,.55,sky);c=mix(c,texture2D(b1,v).rgb,smoothstep(0.,.45,cc));c=mix(c,texture2D(b2,v).rgb,smoothstep(.4,1.,cc));}
     // the air values are half size: take the neighbours that lie at the same distance
     vec4 A=vec4(0.);float aw=0.;for(int i=0;i<9;i++){vec2 o=vec2(float(i-(i/3)*3)-1.,float(i/3)-1.)*apx;vec4 q=texture2D(airT,v+o);float w=1./(.02+abs(q.z-z)/z);A+=q*w;aw+=w;}A/=aw;
     float al=clamp(texture2D(t,v).a,0.,1.);A.x*=mix(.2,1.,al);float ao=mix(1.,A.y,.85*(1.-sky)*al);c*=mix(vec3(1.),vec3(ao*ao,ao*sqrt(ao),ao),.9);
     c*=mix(vec3(1.),mix(vec3(.40,.53,.70),vec3(1.22,1.14,1.00),A.a),K.w*al*(1.-sky)*(1.-smoothstep(90.,170.,z)));   // pools of light on the ground
     // local contrast: shapes stand out from the light around them
     float l=dot(c,W),lb=dot(texture2D(wide,v).rgb,W);c*=clamp(pow((l+.02)/(lb+.02),.13),.72,1.35);
     vec3 r=normalize(rayAt(v));float tow=pow(max(dot(r,sd),0.),3.5);
     float h=H.x*(1.-exp(-max(z-H.w,0.)/H.y))*mix(1.,.42*exp(-max(r.y,0.)*5.)/.42*.75,sky);vec3 hc=mix(hz,hs,tow*H.z);c=mix(c,hc,clamp(h,0.,.92)*mix(.15,1.,al));
     c+=sunC*A.x*K.x;c+=texture2D(rayT,v).rgb*K.y;
     vec3 g=texture2D(gw,v).rgb;c=mix(c,g,K.z);float hot=max(dot(g,W)-.75,0.);c+=hot*vec3(.16,.035,.0)*K.z*2.;   // glow, and the red ring film has round strong light
     // exposure, a dark edge that keeps the eye inside, contrast round middle grey
     vec2 q=v-ey.xy;q.x*=1.1;q.y*=.8;float vr=length(q)/ey.z*1.2;c*=1.-ey.w*(1.-exp(-pow(vr,2.8)));
     c*=ex*fm.y;c=.18*pow(max(c,0.)/.18,vec3(con));
     float m=dot(c,W);c=max(mix(vec3(m),c,sat*fm.z),0.);
     c=pow(curve(c*.86),vec3(.4545));m=dot(c,W);
     // colour: tint shadows, middle and lights apart, then pull warm things to amber and cold things to teal
     float s=(1.-smoothstep(0.,.62,m)),e=smoothstep(.45,1.,m);c*=mix(vec3(1.),mi,4.*m*(1.-m));c*=mix(vec3(1.),hi,e);c+=sh*s*(.35+m*2.)+vec3(.022,.004,-.024)*fm.w*e;
     float wm=clamp((c.r-c.b)*1.6,0.,1.),cl=clamp((c.b-c.r)*1.6,0.,1.);c+=wm*vec3(.018,.0,-.022)+cl*vec3(-.012,.016,-.020);
     c=c*.985+.012;float n=fract(sin(dot(floor(gl_FragCoord.xy*.8)+gr*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*.030*(1.1-abs(m-.4));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
  const S=new THREE.Vector2(),P=new THREE.Vector3(),pass=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);renderer.render(sc,cam);};let W=0,HH=0;
  function size(){renderer.getDrawingBufferSize(S);if(S.x===W&&S.y===HH)return;W=S.x;HH=S.y;main.setSize(W,HH);let w=W,h=HH;for(let i=0;i<N;i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);dn[i].setSize(w,h);if(i<N-1)up[i].setSize(w,h);}air.setSize(Math.max(2,W>>1),Math.max(2,HH>>1));rays.setSize(Math.max(2,W>>2),Math.max(2,HH>>2));}
  const signs=()=>scene.traverse(o=>{const m=o.isSprite&&o.material;if(m&&!m.depthTest){m.depthTest=true;m.depthFunc=THREE.AlwaysDepth;m.depthWrite=true;if(!m.alphaTest)m.alphaTest=.08;m.needsUpdate=true;}});let sn=0;const clear=m=>{m.transparent=true;m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;m.userData.clear=1;m.needsUpdate=true;};   // bubbles and quest marks stamp a hole in the alpha: the haze keeps off them, so a child can read them in a blizzard
  const marks=()=>{for(const e of EP){const m=e.s.material;if(!m.userData.clear){m.depthWrite=true;m.alphaTest=.08;clear(m);}}if(!MARKM.userData.clear)clear(MARKM);for(const k in EMATS){const m=EMATS[k];if(!m.userData.clear){m.depthWrite=true;m.alphaTest=Math.max(m.alphaTest||0,.08);clear(m);}}};   // bubbles and marks drawn over everything leave their distance too, so the haze behind them does not cover them
  V.render=(scn,c)=>{size();marks();if(sn--<=0){sn=90;signs();}const L=V.now(),f=FILM.g,F=EVU.evFm.value,vg=EVU.evVg.value,g0=EVU.evGrd.value;
    const back=V.light(L);
    EVU.evGrd.value=0;renderer.setRenderTarget(main);renderer.clear();renderer.render(scn,c);EVU.evGrd.value=g0;back();
    PROJ.nf.value.set(c.near,c.far);PROJ.ip.value.copy(c.projectionMatrixInverse);PROJ.cw.value.copy(c.matrixWorld);
    first.uniforms.px.value.set(1/W,1/HH);pass(first,dn[0]);for(let i=1;i<N;i++){down.uniforms.t.value=dn[i-1].texture;down.uniforms.px.value.set(1/dn[i-1].width,1/dn[i-1].height);pass(down,dn[i]);}
    for(let i=N-2;i>=0;i--){const s=i===N-2?dn[N-1]:up[i+1];upm.uniforms.t.value=s.texture;upm.uniforms.b.value=dn[i].texture;upm.uniforms.px.value.set(1.4/s.width,1.4/s.height);pass(upm,up[i]);}
    // where the light comes from
    const sm=sun.shadow.map,A=airm.uniforms,sdir=P.copy(sun.position).sub(sun.target.position).normalize(),day=clamp(sun.intensity/.9,0,1.2),low=SKYU.sunD.value;A.sd.value.copy(NIGHT.k>.6?sdir:FILM.g>.5||SKYU.sunK.value>.05?low:sdir);A.eye.value.copy(c.position);A.T.value=time;A.gb.value=curRoom||stage!=='play'?0:L.gobo;A.ps.value=1/Math.tan(c.fov*Math.PI/360)*.5/c.aspect;A.asp.value=c.aspect;A.gy.value=player.position.y;
    if(sm&&V.q>0){A.sm.value=sm.texture;A.smx.value.copy(sun.shadow.matrix);pass(airm,air);}
    const v=P.copy(low).multiplyScalar(100).applyMatrix4(c.matrixWorldInverse),front=v.z<-1;let ray=0;if(front&&V.q>1){v.applyMatrix4(c.projectionMatrix);const x=v.x*.5+.5,y=v.y*.5+.5,off=Math.max(0,Math.abs(v.x)-1,Math.abs(v.y)-1);ray=Math.max(0,1-off/.8)*Math.min(1,SKYU.sunK.value*1.3)*clamp((low.y+.05)*12,0,1);raym.uniforms.sp.value.set(x,y);}
    raym.uniforms.asp.value=1/c.aspect;raym.uniforms.t.value=dn[1].texture;if(ray*L.ray>.01)pass(raym,rays);else ray=0;
    G.b1.value=dn[0].texture;G.b2.value=up[1].texture;G.gw.value=up[0].texture;G.wide.value=dn[4].texture;G.px.value.set(1/W,1/HH);G.apx.value.set(1/air.width,1/air.height);
    G.sunC.value.copy(sun.color).multiplyScalar(day);G.ex.value=L.ex;G.con.value=L.con;G.sat.value=L.sat;G.sh.value.fromArray(L.sh);G.mi.value.fromArray(L.mi);G.hi.value.fromArray(L.hi);const lum=curRoom?1:clamp(.25+day*.8,0,1.05),nt=NIGHT.k>.6?1:lum;G.hz.value.fromArray(L.hz).multiplyScalar(nt);G.hs.value.fromArray(L.hs).multiplyScalar(nt);
    const near=c.position.distanceTo(player.position);G.H.value.set(L.hk*(stage==='intro'?.28:1-.35*f*(FILM.n==='cave'?0:1)),L.hd,SKYU.sunK.value>.05?1:.5,camMode==='chase'?near+2:4);G.K.value.set(V.q>0?L.shaft*(stage==='intro'?.14:curRoom?.3:.62):0,ray*L.ray*(stage==='intro'?.45:1),L.gl,V.q>0&&!curRoom&&stage==='play'?L.gobo*.8*clamp(1.3-NIGHT.k,0,1):0);
    G.fm.value.set(f,1+(clamp(F.y/.72,.85,1.2)-1)*f,1+(clamp(F.z/.94,.85,1.06)-1)*f,F.w*f);G.ey.value.set(.5+(vg.x-.5)*f,.5+(vg.y-.5)*f,.8+(vg.z-.8)*f*.6,L.vg);G.gr.value=reduce?0:time*7.3%1;
    const story=cut&&camMode==='cut'&&!reduce&&stage==='play';G.dof.value.set(story&&V.q>1&&chapter!=='slide'?.55*f:0,story?c.position.distanceTo(camCut.look):10,2.2,0);
    if(!V.q){air.scissorTest=false;}pass(fin,null);};
  V.ok=true;V.main=main;return V;})();
// draws one picture. sim: the world of the voyage, seen by the voyager's camera
function seen(){const on=LENSP.ok&&SET.film&&!LENSP.off;if(on!==LENSP.use){LENSP.use=on;document.body.classList.toggle('lens',on);}
  if(!on){if(SET.film)LENSP.simple();else renderer.render(scene,camera);filmShow();return;}
  try{LENSP.render(scene,camera);}catch(e){LENSP.ok=false;EVU.evGrd.value=1;renderer.setRenderTarget(null);console.warn('lens off:',e.message);renderer.render(scene,camera);}}
function frame(now){
  const rdt=Math.min((now-last)/1000,0.05),dt=cut?rdt*SHOT.ts:rdt;last=now;time+=dt;   // SHOT.ts: bullet time stops the world while the camera keeps moving
  if(stage==='net'){netFrame(rdt);requestAnimationFrame(frame);return;}   // playing together has its own little world
  if(stage==='menu'){MENU.frame(dt);renderer.render(MENU.scene,MENU.cam);requestAnimationFrame(frame);return;}   // the main menu (the voyage is paused underneath)
  const p=player.position,W=WALK[CFG.walk];
  tickCut(rdt);if(tipQ&&!cut){const q=tipQ;tipQ='';tip(q);}
  // ----- player movement (terrain-aware: cannot climb or drop more than half a block at once) -----
  let mx=0,mz=0,fwdIn=0;
  if(stage==='play'&&!dOpen&&!inputLock&&!ownP&&wakePhase==='up'&&dizzyT<=0){
    const ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+jv.x,iz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+jv.y;
    if(BINO.on)binoSteer(ix,iz,dt);else if(VIEW.mode==='free'&&camMode==='chase')freeMove(ix,iz,dt);else if(camMode==='chase'){const f=fwdOf(camYaw),r=rightOf(camYaw);fwdIn=-iz;mx=f.x*-iz+r.x*ix;mz=f.z*-iz+r.z*ix;}else{mx=ix;mz=iz;}}
  const len=Math.hypot(mx,mz);if(len>1){mx/=len;mz/=len;}
  const moving=len>0.1;lastP.copy(p);VIEW.walk=moving;
  if(moving){let spd=(CFG.walk==='playful'?5.5:CFG.walk==='graceful'?4.8:5.1)*(DEV.fast?3:1)*(DEV.fly?1.5:1)*ecoSpeed();if(chapter==='trail'&&MAT[Math.floor(p.z-GZ0)*NX+Math.floor(p.x-GX0)]===2)spd*=0.68;
    if(swimming)spd*=0.52;
    let vx=mx*spd,vz=mz*spd;if(SKATE.on&&!DEV.fly&&!DEV.noclip&&skateSurf(p))[vx,vz]=skateMove(vx,vz,dt);const nx=p.x+vx*dt,nz=p.z+vz*dt,ok=(x,z)=>canStep(p,x,z);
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
  {let r=stage==='play'&&!cut&&(camMode==='chase'||WORK.c)&&!FISH.o?roomAt(p.x,p.z):(cut&&cutRoom)||null;if(r&&p.y>r.y+2.4)r=null;if(r!==curRoom){curRoom=r;roomSnap=true;camYaw=r?r.rot+Math.PI:player.rotation.y;}}
  if(camMode==='chase'&&moving&&!curRoom&&VIEW.mode==='back'&&!lookedLately())camYaw=lerpA(camYaw,player.rotation.y,dt*(fwdIn>0.2?1.6:0.35));   // (not once you look around yourself)
  if(stage==='creator'){player.rotation.y+=dt*0.7;if(!returnToPlay&&!MENU.paused)p.set(70,groundY(70,6),6);}
  // in a story scene his feet step whenever the scene moves him, as fast as he really goes
  const sceneV=cut&&stage==='play'?ACT.speed(p,dt):0,stepping=sceneV>0.4,walking=moving||!!autoWalk||stepping,want=stage==='creator'?1:stepping?clamp(0.5+sceneV*0.1,0.55,1):walking?1:0;
  amp+=(want-amp)*Math.min(1,dt*10);walkT+=dt*W.f*amp*(stepping?clamp(sceneV/5,0.5,1.4):1);
  const s=Math.sin(walkT);
  P.legL.rotation.set(s*W.leg*amp,0,0);P.legR.rotation.set(-s*W.leg*amp,0,0);
  P.armL.rotation.set(-s*W.arm*amp,0,-W.out*amp);P.armR.rotation.set(s*W.arm*amp,0,W.out*amp);
  let by=Math.abs(s)*W.bob*amp;pb.rotation.set(0,Math.sin(walkT)*W.sway*amp,s*W.tilt*amp);pb.position.x=0;
  P.head.rotation.set(0,0,Math.sin(walkT*0.5)*W.head*amp);
  P.head.position.y=P.headY+Math.sin(time*2.6)*0.045+(amp>0.3?Math.abs(Math.sin(walkT))*0.05:0);
  if(P.tail){P.tail.rotation.x=-0.15-Math.abs(s)*0.5*amp;P.tail.rotation.z=s*0.35*amp;}
  if(P.cape){P.cape.rotation.x=0.08+amp*0.45+Math.sin(time*7)*0.05*amp+atm*0.5;P.cape.rotation.z=s*0.04*amp;}
  if(stage==='play'&&amp>0.5&&Math.sign(s)!==Math.sign(prevS)){const side=s>0?1:-1,a=player.rotation.y;footSnd(p,side>0);stamp(p.x+Math.cos(a)*0.21*side,p.z-Math.sin(a)*0.21*side,a,0.26,0.38);if(CFG.walk==='playful'||rnd()<0.4)puff(p.x,p.y+0.1,p.z,1,0.35);}
  prevS=s;
  // ----- dock: annoyed, bracing, reaching, the fall (dockPose, p6_story) -----
  if(chapter==='dock'){
    by=dockPose(dt);}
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
    if(stage==='play'&&ship.visible){ship.updateMatrixWorld(true);cap3.position.copy(ship.localToWorld(deckLocal.clone()));const pp=player.position;const inside=capAnim==='leave';cap3.rotation.y=lerpA(cap3.rotation.y,inside?ship.rotation.y+Math.PI/2:Math.atan2(pp.x-cap3.position.x,pp.z-cap3.position.z),Math.min(1,dt*(inside?5:4)));
      if(inside&&capAnimT>0.45){deckLocal.x+=1.7*dt*ease((capAnimT-0.45)/0.35);if(deckLocal.x>DOORX)cap3.visible=false;}}
    if(capAnim!==lastCap){lastCap=capAnim;capAnimT=0;}capAnimT+=dt;const T=capAnimT;if(capNextAnim&&T>capNextAnim[1]){capAnim=capNextAnim[0];capNextAnim=null;}
    const br=Math.sin(time*2.2)*0.02,talk=stage==='intro'&&!!typing;cb3.scale.set(1-br,1+br,1-br);
    C3.armL.rotation.set(0,0,-0.08);C3.armR.rotation.set(0,0,0.08);C3.legL.rotation.set(0,0,0);C3.legR.rotation.set(0,0,0);C3.cap.position.set(0,0.62,0);C3.cap.rotation.set(0,0,0);C3.head.rotation.set(talk?Math.sin(time*7)*0.04:0,talk?Math.sin(time*1.3)*0.14:0,0);cb3.rotation.set(0,0,0);cb3.position.y=0;
    const k=ease(Math.min(1,T/0.35));
    if(capAnim==='tip'){C3.armL.rotation.set(-3.0*k,0,0.11*k);C3.cap.position.y=0.62+0.2*k;C3.cap.position.x=-0.12*k;C3.cap.rotation.z=0.25*k;C3.head.rotation.z=-0.1*k;cb3.rotation.x=0.08*k;}
    else if(capAnim==='wave'){C3.armR.rotation.set(0,0,2.5+Math.sin(time*11)*0.4);cb3.rotation.z=Math.sin(time*5.5)*0.05;cb3.position.y=Math.abs(Math.sin(time*5.5))*0.06;C3.head.rotation.z=Math.sin(time*5.5)*0.08;}
    else if(capAnim==='leave'){const d=ease(Math.min(1,T/0.45)),g=ease((T-0.35)/0.4),w=Math.sin(T*8.5)*g;C3.armR.rotation.set(w*0.55,0,mix1(2.5,0.08,d));C3.armL.rotation.set(-w*0.55,0,-0.08);C3.legL.rotation.x=w*0.6;C3.legR.rotation.x=-w*0.6;cb3.position.y=Math.abs(w)*0.05;}   // the hand comes down, he turns and walks in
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
  by=ACT.flow(by,dt,p);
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
  updateColony(ADM.freeze?0:dt);updateBirds(dt);updateSeals(dt);
  if(stage==='play'){updatePhysics(dt,p,moving?pvx:0,moving?pvz:0);updatePicks(dt);tickFish(dt);}
  tickMini(dt);tickQuests(dt);rescueTick(dt);shatTick(dt);ecoTick(dt);hudTick(rdt);questFxTick(rdt);lifeTick(dt);viewTick(dt);
  // ----- who can you talk to? -----
  nearTalk=null;
  if(stage==='play'&&chapter==='free'&&!inputLock&&!ownP&&!CL.on){let bd=3.4;   // nobody to talk to while you're climbing
    if(elder.visible){const d=Math.hypot(p.x-elder.position.x,p.z-elder.position.z);if(d<bd){bd=d;nearTalk='elder';}}
    for(const k in NPC){const o=NPC[k].g.position,d=Math.hypot(p.x-o.x,p.z-o.z);if(d<bd){bd=d;nearTalk=k;}}
    if(T('nora').state==='active'&&!invCount('fish')&&Math.hypot(p.x-FISHSTORE.x,p.z-FISHSTORE.z)<3.4)nearTalk='store';
    if(Math.hypot(p.x-TEFBOARD.x,p.z-TEFBOARD.z)<3.2)nearTalk='board';
    {const dq=Math.hypot(p.x-QK.x,p.z-QK.z);if(curRoom===CSTN&&dq<2.3)nearTalk='quest';}
    if(EPI.k===1&&curRoom===REST.R&&REST.bed&&Math.hypot(p.x-REST.bed.x,p.z-REST.bed.z)<2.6)nearTalk='sleep';
    else if(!nearTalk&&bedTime()&&nearBed())nearTalk='bedsleep';   // any bed, at night (p74_life)
    if(questFixNear(p))nearTalk='qfix';else if(questGiveNear(p))nearTalk='qgive';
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
  if(stage==='play'){const tb=$('talk');tb.style.display=nearTalk&&!dOpen&&!inputLock?'block':'none';tb.textContent=nearTalk==='store'?'Take fish':nearTalk==='board'?'Read':nearTalk==='quest'?(awake()?'Use':wakeBtn()):nearTalk==='sleep'||nearTalk==='bedsleep'?'Sleep':nearTalk==='qfix'?((o=>o&&o.q.steps[o.a.step].btn)(questFixNear(player.position))||'Fix'):nearTalk==='qgive'?(questGiveNear(player.position)||{s:{}}).s.btn||'Give':nearTalk==='fishspot'?'Fish':nearTalk==='market'?'Trade':nearTalk==='chest'?'Open':'Talk';$('pet').style.display=nearCub&&!dOpen&&!inputLock?'block':'none';$('fish').style.display=nearFish&&!nearTalk&&!dOpen&&!inputLock&&!FISH.o?'block':'none';}
  comboT-=dt;if(comboT<0)$('combo').style.opacity=0;
  // ----- weather: the blizzard whitens the air; the valley is clear -----
  const atT=chapter==='dock'?storm:(chapter==='wake'||chapter==='flee')?0.2:chapter==='arch'&&cut&&cut.i<2?0.16:0.03;
  atm+=(atT-atm)*Math.min(1,dt*(chapter==='dock'?6:1.2));
  scene.fog.near=70-64*atm;scene.fog.far=520-470*atm;scene.fog.color.copy(FOGC).lerp(WHITEC,Math.min(1,atm*1.2));scene.background.copy(scene.fog.color);
  sky.material.uniforms.bot.value.copy(skyBot).lerp(WHITEC,atm);sun.intensity=0.78-0.42*atm;nightTick(dt);weatherTick(dt);   // (p76_weather)
  updateDisco(dt);
  // ----- effects -----
  for(const f of FP)if(f.life>0){f.life-=dt/11;f.m.material.opacity=Math.max(0,f.life)*0.65;f.m.visible=f.life>0;}
  for(const h of HP)if(h.life>0){h.life-=dt*1.1;h.s.position.y+=h.vy*dt;h.s.position.x+=h.vx*dt;h.s.material.opacity=Math.max(0,h.life);const z=h.size*(1+(1-h.life)*0.5);h.s.scale.set(z,z,1);if(h.life<=0)h.s.visible=false;}
  floes.forEach((f,i)=>{f.position.y=f.userData.y0+Math.sin(time*1.3+i)*0.06;f.rotation.y+=dt*0.03*(i%2?1:-1);});
  if(chapter==='arch'||flashB>0)$('c').style.filter=flashB>0.02?`brightness(${(1+flashB*1.4).toFixed(2)})`:'';
  // ----- camera -----
  const pov=stage==='play'&&wakePhase==='pov';document.body.classList.toggle('pov',pov||inputLock);P.head.visible=pb.visible=!pov&&!hideSelf&&!ADM.ghost;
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
  else if(VIEW.mode==='first'){fpCam();fov=70+SPD.f;camPos.copy(camera.position);if(BINO.on){binoCam();fov=BINO.fov;}}
  else{const f=fwdOf(camYaw),up=viewLift(p,f,dt),wp=backCamPos(p,f,VIEW.pitch+VIEW.lift),lk=backLook(p,f,VIEW.pitch+VIEW.lift);if(up)wp.y=Math.max(wp.y,groundY(wp.x,wp.z)+0.95);else
    // keep the camera out of cliffs and mountains: walk back along the line and stop before solid ground
    for(let k=1;k<=10;k++){const u=k/10,x=p.x+(wp.x-p.x)*u,z=p.z+(wp.z-p.z)*u,y=p.y+1.4+(wp.y-p.y-1.4)*u;if(groundY(x,z)+0.9>y||(!curRoom&&inShell(x,z,y))){if(k<7&&!lookedLately())camYaw=lerpA(camYaw,player.rotation.y,Math.min(1,dt*2.5));const v=Math.max(0.25,(k-1)/10);wp.set(p.x+(wp.x-p.x)*v,p.y+1.4+(wp.y-p.y-1.4)*v+0.6,p.z+(wp.z-p.z)*v);break;}}
    if(camPos.distanceTo(wp)>9||roomSnap){camPos.copy(wp);roomSnap=false;}
    camPos.lerp(wp,Math.min(1,dt*6));camera.position.copy(camPos);camera.lookAt(lk);fov=54+SPD.f;if(BINO.on){binoCam();fov=BINO.fov;}}
  shotTick(rdt);musFrame();sndFrame(rdt);tvTick(rdt);betterTick(rdt);
  if(shake>0){shake=Math.max(0,shake-dt*0.12);camera.position.x+=(rnd()-.5)*shake;camera.position.y+=(rnd()-.5)*shake;}
  if(Math.abs(camera.fov-fov)>0.01){camera.fov=fov;camera.updateProjectionMatrix();}
  const focus=stage==='intro'?(INT.ph==='in'?CABIN.position:ship.position):camMode==='cut'?camCut.look:p;
  if(pov){roomLight.intensity=1.3;roomLight.color.setHex(0xffffff);roomLight.distance=8;}
  else{const cave=curRoom&&curRoom.kind==='cave',tgt=curRoom?({igloo:0.75,big:1.05,cave:1.8}[curRoom.kind]||1.35)*(cave?1:curRoom===CSTN&&!QST.flags.gen?0.34:0.9+0.1*Math.sin(time*13)*Math.sin(time*7.3)):0;roomLight.color.setHex(cave||curRoom===CSTN&&!QST.flags.gen?0x8fd0ff:0xffb46a);roomLight.distance=16;roomLight.intensity+=(tgt-roomLight.intensity)*Math.min(1,dt*5);if(curRoom){const [lx,ly,lz]=curRoom.light,[wx,wz]=toWorld(curRoom,lx,lz);roomLight.position.set(wx,curRoom.y+ly,wz);}}
  for(const f of FLAMES){if(Math.abs(f.m.position.x-p.x)>30||Math.abs(f.m.position.z-p.z)>30)continue;const k=0.8+0.35*Math.abs(Math.sin(time*9+f.ph))*(0.7+0.3*Math.sin(time*23+f.ph*2));f.m.scale.y=f.h*k;f.m.position.y=f.y+f.h*(k-1)/2;}
  sky.position.copy(camera.position);
  sun.position.set(focus.x+SUNDIR.x*19.3,focus.y+SUNDIR.y*19.3,focus.z+SUNDIR.z*19.3);sun.target.position.set(focus.x,focus.y,focus.z);
  filmTick(dt);adminTick(dt);lightTick(dt);perfTick(dt);if(UI.hold<performance.now()&&!CLIP.on){seen();}requestAnimationFrame(frame);
}
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
window.claude?.hot?.snapshot?.(()=>({cfg:CFG}));
const boot=d=>{$('loading').style.display='none';if(d&&d.cfg){Object.assign(CFG,d.cfg);buildPlayer();drawOpts();}drawHotbar();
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
