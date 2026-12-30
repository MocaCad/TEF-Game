// builds the prompt of a clip. Used by the page and by the text file in the pack, so both always say the same
const LOOKS={
blocky:{name:'Blocky film',note:'Like the game, but film quality. Fits best, because the game goes on in blocks after each video.',text:'High-end 3D animated film. Everybody and everything is still built from cubes and straight blocks, with the same big cube heads and proportions as in the pictures, like finely made toys. Soft knitted wool, feathers and worn wood on the blocks, sparkling snow, light glowing through blue ice, soft shadows, breath in the cold air.'},
puppet:{name:'Stop-motion puppets',note:'Like handmade toys filmed on a table.',text:'Handmade stop-motion film. Blocky puppets with big cube heads made of painted wood and felt, small sets with paper mountains, cotton snow and clear resin ice, warm little lamps, tiny fingerprints and brush marks. The movement stays smooth.'},
painted:{name:'Painted storybook',note:'Like a picture book that moves. The furthest away from the game.',text:'Hand-painted animated film like a moving picture book. The same blocky characters with big cube heads, drawn with bold clean shapes, visible brush strokes, soft watercolour skies and paper grain.'}};
const VIEW={front:'front',side:'side',back:'back',three_quarter:'angle'};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function files(c,o){const F=[{kind:'video',name:`clip_${c.id}.mp4`}];
  for(const w of c.who){const W=WHO[w];if(w==='friends')for(const n of['yellow hat','orange hat','blue hat','dark hat'])F.push({kind:'image',who:w,view:n,name:`Friend ${n}.jpg`});
    else for(const v of W.views)F.push({kind:'image',who:w,view:VIEW[v],name:`${w==='voyager'?(o.kid==='girl'?'Voyager girl':'Voyager boy'):W.file} ${VIEW[v]}.jpg`});}
  if(o.look2!==false)F.push({kind:'image',who:'LOOK',name:'LOOK.jpg'});let n=0;for(const f of F)f.tag=f.kind==='video'?'@Video 1':'@Image '+(++n);return F;}
function kid(o){return o.kid==='girl'?'one small girl with a big cube head, long dark hair, light blue earmuffs and a pink sweater':'one small boy with a big cube head, a blue hat with ear flaps, an orange jacket and a short green cape';}
// with the girl, "he" and "his" become "she" and "her", but only where they mean the voyager (shots listed here talk about somebody else)
const NOTKID={'02':[0],'03':[0],'04':[0],'05':[0],'06':[0,1],'20':[1],'22':[0,1]},SHE={he:'she',He:'She',him:'her',his:'her',His:'Her',himself:'herself'};
function say(c,i,o){const t=c.beats[i].text;return o.kid==='girl'&&c.who.includes('voyager')&&!(NOTKID[c.id]||[]).includes(i)?t.replace(/\b(himself|him|his|His|he|He)\b/g,w=>SHE[w]):t;}
const sec=x=>{const r=Math.round(x*2)/2;return String(r);};
function prompt(c,o){const F=files(c,o),L=[];
  L.push('@Video 1 is a rough version of this clip from our own game. Use it only for the camera, the framing, the movement, the timing and the cuts. Do not use its simple surfaces, flat light or black outlines.');
  for(const w of c.who){const W=WHO[w],f=F.filter(x=>x.who===w),d=w==='voyager'?kid(o):W.desc;
    if(w==='friends')L.push(`${list(f.map(x=>x.tag))} show the four friends, one in each picture: ${d}.`);
    else L.push(`${list(f.map(x=>x.tag))} ${f.length>1?'show':'shows'} ${W.name}: ${d}${f.length>1?` (${list(f.map(x=>x.view))})`:''}.${w==='voyager'?' There is only one voyager.':''}`);}
  const k=F.find(x=>x.who==='LOOK');if(k)L.push(`${k.tag} shows the finished look. Copy only its surfaces, light and colours, not its place or people.`);
  if(c.who.length)L.push('Do not use the plain background of the character pictures.');
  L.push('','Look: '+LOOKS[o.look].text,'Place: '+c.place,'');
  if(c.beats.length>1)c.beats.forEach((b,i)=>L.push(`Shot ${i+1} (${sec(b.a)} to ${i===c.beats.length-1?c.dur:sec(b.z)} s): ${say(c,i,o)}`));else L.push('One shot, no cuts: '+say(c,0,o));
  if(c.talk)L.push(`When ${/^(Elder|captain|great|penguin)/.test(c.talk)?'the '+c.talk:c.talk} talks, the mouth moves, but there is no voice. In the last second everybody keeps nearly still.`);
  L.push('','Sound: '+c.sounds+'. No music. No voices.');
  L.push((c.screen?'The screen shows no words. ':'')+'Signs stay blank. Everybody keeps the same size, clothes and colours the whole time. No words, letters, subtitles, speech bubbles or symbols in the picture.');
  return L.join('\n');}
function shotPrompt(c,i,o){return `Start exactly on the start picture and end on the end picture. ${say(c,i,o)} Place: ${c.place} Look: ${LOOKS[o.look].text} Keep every character, colour and size exactly as in the pictures. Sound: ${c.sounds}. No music, no voices, no words or letters in the picture.`;}
function lookPrompt(o){return `Redraw @Image 1 as one frame of a finished film. Keep the framing, the camera angle, the place, the number of people and where everybody stands exactly the same.\n\nLook: ${LOOKS[o.look].text}\nPlace: a vast snowy valley between blue glaciers in golden early morning light, with igloos, small wooden houses, lanterns and thousands of penguins.\nThe kid in front, seen from behind, is ${kid(o)}.\n\nNo words, letters or symbols in the picture. 16:9.`;}
function redrawPrompt(c,o){return `Redraw @Image 1 as one frame of a finished film, in the surfaces, light and colours of @Image 2. Keep the framing, the camera angle, the place and where everybody stands exactly the same. Do not copy the place or people of @Image 2.\n\nLook: ${LOOKS[o.look].text}\nPlace: ${c.place}\n\nNo words or letters in the picture. 16:9.`;}
if(typeof module!=='undefined')module.exports={LOOKS,files,prompt,shotPrompt,lookPrompt,redrawPrompt,say};
