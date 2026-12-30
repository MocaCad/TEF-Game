// writes prompts.json: every clip with its files and its prompt. Change the look or the voyager here, then run: node make-prompts.js
const fs=require('fs');const {CLIPS}=require('./data.js');const P=require('./prompt.js');
const look=process.argv[2]||'blocky';   // blocky, puppet or painted
const make=kid=>{const o={look,kid};return CLIPS.map(c=>({id:c.id,title:c.title,scene:c.scene,seconds:c.dur,bigMoment:c.best,
  files:P.files(c,o).map(f=>({tag:f.tag,file:f.kind==='video'?'guide-videos/'+f.name:f.name==='LOOK.jpg'?'LOOK.jpg':'characters/'+f.name})),prompt:P.prompt(c,o),
  shots:c.beats.map((b,i)=>({start:`single-shots/clip_${c.id}_shot_${i+1}_start.jpg`,end:`single-shots/clip_${c.id}_shot_${i+1}_end.jpg`,from:b.a,to:b.z,prompt:P.shotPrompt(c,i,o)}))}));};
fs.writeFileSync('prompts.json',JSON.stringify({look,lookPrompt:{boy:P.lookPrompt({look,kid:'boy'}),girl:P.lookPrompt({look,kid:'girl'})},boy:make('boy'),girl:make('girl')},null,1));console.log('prompts.json',CLIPS.length,'clips, look:',look);
