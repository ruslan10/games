'use strict';
const byId=id=>document.getElementById(id), feedback=byId('feedback');
const phrases={target:'The dog is running.',alternate:'The dog is jumping.'};
const modes={standard:'בדיקה רגילה',raw:'בקשה ללא עיבוד'};
const flags=['echoCancellation','noiseSuppression','autoGainControl'];
const flagLabels=['ביטול הד','סינון רעש','הגבר אוטומטי'];
const ends=Date.parse('2026-12-24T00:00:00+02:00');
let phase='initial',which='target',generation=0,ctx=null,worker=null,record=null,microphone=null,pending=null,workerURL=null;
const reports=new Map();
const {origin}=location;
const closeTracks=s=>{for(const t of s?.getTracks()??[])t.stop();};
const say=(code,text)=>{feedback.dataset.stage=code;feedback.textContent=text;};
function controls(value){
 phase=value;const ready=['ready','asking','recording','checking'].includes(phase);
 for(const [id,on] of Object.entries({prep:phase==='initial',standard:phase==='ready',raw:phase==='ready',stop:phase==='recording',cancel:['asking','recording','checking'].includes(phase),instructions:ready,download:['initial','preparing'].includes(phase)}))byId(id).hidden=!on;
 byId('samples').disabled=phase!=='ready';
}
function badge(){
 const list=byId('results');list.replaceChildren();byId('details').hidden=!reports.size;
 for(const x of reports.values()){
  const card=document.createElement('article'),title=document.createElement('strong');card.className='result';
  if(x.sentence==='alternate'&&x.code==='target')card.classList.add('is-warning');
  title.textContent=`${x.sentence==='target'?'המשפט לבדיקה':'המשפט החלופי'} · ${modes[x.mode]}`;card.append(title);
  const line=(text)=>{const node=document.createElement('span');node.textContent=text;card.append(node);return node;};
  line(x.label);
  if(x.settings){line(flags.map((k,i)=>`${flagLabels[i]}: ${x.settings[k]===true?'פעיל':x.settings[k]===false?'כבוי':'לא ידוע'}`).join(' · '));if(x.mode==='raw')line(flags.every(k=>x.settings[k]===false)?'כיבוי העיבוד אומת':'לא אומת שכל העיבוד כובה');}
  if(Number.isFinite(x.frames)){
   const end=line(`${x.frames} דגימות · ${x.rate} הרץ${x.frames&&x.peak===0?' · כולן אפס':''}`);
   if(x.peak>0){const level=document.createElement('bdi');level.dir='ltr';level.textContent=`${Math.max(-120,Math.round(20*Math.log10(x.peak)))} dBFS`;end.append(' · ',level);}
   if(x.mute)line('הדפדפן דיווח שהערוץ הושתק בחלק מהבדיקה.');
  }
  list.append(card);
 }
}
function stopMic(){
 const s=record;record=null;
 if(s){clearTimeout(s.limit);s.node.port.close();s.source.disconnect();s.node.disconnect();}
 closeTracks(microphone);microphone=null;
 return s;
}
function finishWork(code){if(pending){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(code);}}
function destroy(next='closed'){
 generation++;const s=stopMic();s?.parts?.forEach(a=>a.fill(0));finishWork('engine');worker?.terminate();worker=null;
 if(workerURL){URL.revokeObjectURL(workerURL);workerURL=null;}
 void ctx?.close().catch(()=>{});ctx=null;reports.clear();badge();controls(next);
}
function expired(){if(Date.now()<ends)return false;if(phase!=='expired'){destroy('expired');say('expired','חלון הבדיקה הזמני הסתיים. המיקרופון סגור.');}return true;}
setTimeout(expired,Math.max(0,ends-Date.now()));
const buttons=byId('samples').querySelectorAll('input');for(const input of buttons)input.addEventListener('change',e=>{if(phase==='ready'&&Object.hasOwn(phrases,e.target.value)){which=e.target.value;byId('phrase').textContent=phrases[which];}});
async function getAsset(path){const res=await fetch(path,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('download');return res;}
async function prepare(){
 if(expired()||phase!=='initial')return;
 if(!isSecureContext||!window.AudioContext||!window.OfflineAudioContext||!window.DecompressionStream||!window.Worker||!navigator.mediaDevices?.getUserMedia||(document.permissionsPolicy??document.featurePolicy)?.allowsFeature('microphone')===false||navigator.serviceWorker?.controller){controls('closed');say('unsupported','אין גישה לבדיקה מקומית בדף הזה. פותחים קישור ישירות ב־Chrome.');return;}
 controls('preparing');say('loading','טוענים את המודל המקומי. המיקרופון סגור.');
 const own=++generation;
 try{
  ctx=new AudioContext();
  const [engine,program,wasm,model,control]=await Promise.all([
    getAsset('./engine/engine.js').then(r=>r.text()),getAsset('./worker.js').then(r=>r.text()),getAsset('./engine/engine.wasm').then(r=>r.arrayBuffer()),getAsset('./engine/engine.data.gz').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),getAsset('./engine/control.pcm').then(r=>r.arrayBuffer()),ctx.audioWorklet.addModule('./collector.js')
  ]);
  if(expired()||own!==generation)return;
  const locked=document.createElement('meta');locked.httpEquiv='Content-Security-Policy';locked.content="connect-src 'none'; script-src 'wasm-unsafe-eval'; worker-src blob:; media-src 'none'";document.head.append(locked);
  const utterance=new Blob([engine,'\n',program],{type:'text/javascript'});workerURL=URL.createObjectURL(utterance);worker=new Worker(workerURL);URL.revokeObjectURL(workerURL);workerURL=null;
  say('control','בודקים דוגמה מוכנה במכשיר. המיקרופון עוד סגור.');
  const ready=await new Promise(resolve=>{
    const guard=setTimeout(()=>resolve('timeout'),20000);
    worker.onerror=()=>{clearTimeout(guard);if(phase==='preparing')resolve('engine');else failWorker();};
    worker.onmessage=({data})=>{if(phase==='preparing'){clearTimeout(guard);resolve(data.status);}else if(data.id===pending?.id)finishWork(data.status);};
    worker.postMessage({type:'prepare',wasm,model,control},[wasm,model,control]);
  });
  if(expired()||own!==generation)return;
  if(ready!=='ready'){destroy();say('control-failed','הדוגמה המוכנה לא עברה במכשיר. המיקרופון לא נפתח.');return;}
  controls('ready');say('ready','הדוגמה המוכנה זוהתה. בוחרים מצב כדי לבדוק את המיקרופון.');
 }catch{if(expired()||own!==generation)return;destroy();say('prep-failed','לא הצלחנו להכין את הבדיקה. המיקרופון נשאר סגור. אפשר לרענן כשיש חיבור ולנסות שוב.');}
}
function failWorker(){if(phase==='checking')finishWork('fatal');else{destroy();say('engine','הזיהוי המקומי הופסק. מרעננים כשיש חיבור כדי להתחיל מחדש.');}}
async function listen(mode){
 if(expired()||phase!=='ready'||!Object.hasOwn(modes,mode)||!worker)return;
 if(navigator.serviceWorker?.controller){destroy();say('unsupported','הדף אינו מבודד כרגע. המיקרופון לא נפתח.');return;}
 const own=++generation,sentence=which,key=`${sentence}.${mode}`;reports.delete(key);badge();controls('asking');say('permission','פותחים את המיקרופון במצב שנבחר.');
 let stream;
 try{
  const wait=navigator.mediaDevices.getUserMedia({audio:mode==='standard'?true:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false}).then(s=>{
   if(own!==generation||expired()){closeTracks(s);throw Error('cancelled');}microphone=stream=s;return s;
  });
  await Promise.all([wait,ctx.resume()]);if(own!==generation||expired()){closeTracks(stream);return;}
  const track=stream.getAudioTracks()[0];if(!track)throw Error('track');
  const raw=track.getSettings?.()??{},settings=Object.fromEntries(flags.map(k=>[k,typeof raw[k]==='boolean'?raw[k]:null]));
  const source=ctx.createMediaStreamSource(stream),node=new AudioWorkletNode(ctx,'mic-probe',{channelCount:1,channelCountMode:'explicit',outputChannelCount:[1]});
  const s={own,key,mode,sentence,source,node,settings,mute:track.muted,rate:ctx.sampleRate,parts:[],frames:0};record=s;
  track.addEventListener('mute',()=>{s.mute=true;},{once:true});track.addEventListener('ended',()=>{if(record===s)abort();},{once:true});
  node.port.onmessage=({data})=>{if(!(data instanceof Float32Array))return;if(record!==s||s.frames+data.length>s.rate*5.5){data.fill(0);return;}s.frames+=data.length;s.parts.push(data);};
  source.connect(node);node.connect(ctx.destination);controls('recording');say('recording','מקשיבים עכשיו. אפשר לסיים כשגומרים לדבר.');s.limit=setTimeout(stop,5500);
 }catch(e){closeTracks(stream);if(own!==generation)return;generation++;stopMic();controls('ready');const code=e?.name==='NotAllowedError'?'permission-denied':'capture-failure';const label=code==='permission-denied'?'לא ניתנה גישה למיקרופון.':'לא הצלחנו לפתוח את ערוץ השמע.';reports.set(key,{mode,sentence,code,label});badge();say(code,label);}
}
function abort(){if(expired())return;generation++;const s=stopMic();s?.parts?.forEach(x=>x.fill(0));finishWork('cancel');controls('ready');say('cancelled','הבדיקה בוטלה.');}
async function stop(){
 if(expired()||phase!=='recording')return;
 const s=stopMic();if(!s)return;controls('checking');say('checking','בודקים במכשיר. המיקרופון כבר סגור.');
 const merged=new Float32Array(s.frames);let n=0,peak=0,finite=true;
 for(const part of s.parts){for(const v of part){if(!Number.isFinite(v))finite=false;else peak=Math.max(peak,Math.abs(v));}merged.set(part,n);n+=part.length;part.fill(0);}s.parts=[];
 let code=!n?'no-frames':!finite?'conversion':n<s.rate*.6?'short':peak===0?'zero':'uncertain';
 try{if(code==='uncertain'){
  const out=new OfflineAudioContext(1,Math.floor(n*16000/s.rate),16000),buffer=out.createBuffer(1,n,s.rate);buffer.copyToChannel(merged,0);merged.fill(0);
  const inNode=out.createBufferSource();inNode.buffer=buffer;inNode.connect(out.destination);inNode.start();
  let rendered;try{rendered=await out.startRendering();}finally{buffer.getChannelData(0).fill(0);}
  const values=rendered.getChannelData(0),pcm=new Int16Array(values.length);let ok=true;
  for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))ok=false;else pcm[i]=Math.round(Math.max(-1,Math.min(1,values[i]))*32767);}values.fill(0);
  if(expired()||s.own!==generation){pcm.fill(0);return;}
  if(!ok){pcm.fill(0);code='conversion';}
  else code=await new Promise(resolve=>{const id=s.own;pending={id,resolve,timer:setTimeout(()=>finishWork('timeout'),6000)};try{worker.postMessage({type:'check',id,pcm},[pcm.buffer]);}catch{if(pcm.length)pcm.fill(0);finishWork('engine');}});
 }}catch{code='conversion';}finally{merged.fill(0);}
 if(expired()||s.own!==generation)return;
 const labels={target:s.sentence==='alternate'?'התאמה שגויה: המשפט החלופי התקבל.':'המשפט לבדיקה זוהה.',alternate:s.sentence==='alternate'?'המשפט החלופי זוהה ולא התקבל כתשובה נכונה.':'זוהה המשפט החלופי.',uncertain:'הגיע שמע, אבל לא היה זיהוי ודאי. אפשר לנסות שוב.',weak:'הגיע אות חלש או רווי. לא ניתן לבדוק אותו.',short:'השמע קצר מדי לבדיקה.',zero:'התקבלו דגימות שמע, אבל כולן אפס.',conversion:'המרת השמע במכשיר לא הצליחה.',engine:'הזיהוי המקומי נכשל.',fatal:'מנוע הזיהוי המקומי נעצר.',timeout:'הזיהוי המקומי לא הסתיים בזמן.','no-frames':'לא הגיעו דגימות שמע.'};
 const label=labels[code]??labels.uncertain;
 reports.set(s.key,{frames:s.frames,rate:s.rate,mute:s.mute,settings:s.settings,sentence:s.sentence,mode:s.mode,peak,code,label});badge();say(code,label);
 if(code==='fatal'){worker?.terminate();worker=null;void ctx?.close().catch(()=>{});ctx=null;controls('closed');}else controls('ready');
}
byId('prep').addEventListener('click',prepare);byId('standard').addEventListener('click',()=>listen('standard'));byId('raw').addEventListener('click',()=>listen('raw'));byId('stop').addEventListener('click',stop);byId('cancel').addEventListener('click',abort);
document.addEventListener('visibilitychange',()=>{if(!expired()&&document.hidden&&['asking','recording','checking'].includes(phase))abort();});
window.addEventListener('pagehide',()=>{destroy();say('closed','המיקרופון סגור. מרעננים את הדף לפני בדיקה חדשה.');});expired();
