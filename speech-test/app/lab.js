import {files} from './pins.mjs';
import {windowUTC} from './window.mjs';
const $=s=>document.getElementById(s), phrases={target:'The dog is running.',alternate:'The dog is jumping.',negative:'The dog is not running.'};
const kinds={target:'המשפט לבדיקה',alternate:'משפט דומה',negative:'משפט עם שלילה'};
const message={target:'משפט הבדיקה זוהה.',alternate:'המשפט הדומה זוהה ולא התקבל.',uncertain:'הגיע שמע, אבל לא זוהה אחד משני המשפטים המדויקים.',noaudio:'לא הגיע אות שאפשר לבדוק.',error:'הזיהוי המקומי לא הושלם. אין תוצאה.',mismatch:'התאמה שגויה: משפט אחר התקבל כמשפט הבדיקה.'};
let phase='initial',ctx,worker,stream,record,serial=0,pending,chosen='target',sealed=false,modelReady=false,results=new Map();
const mute=s=>{for(const t of s?.getTracks()||[])t.stop();};
function state(p,text){phase=p;$('status').dataset.state=p;$('status').textContent=text;const ready=p==='ready'||p==='recording'||p==='checking';$('prepare').hidden=p!=='initial';$('adult-line').hidden=p!=='initial';$('prepare').disabled=!$('adult').checked;$('phrases').hidden=!ready;$('phrases').disabled=p!=='ready';$('phrase').hidden=!ready;$('start').hidden=p!=='ready';$('stop').hidden=p!=='recording';$('cancel').hidden=!['permission','recording','checking'].includes(p);}
function stopMic(){const old=record;record=null;if(old){clearTimeout(old.timer);old.node.port.close();old.node.disconnect();old.source.disconnect();}mute(stream);stream=null;return old;}
function clearCapture(r){r?.parts.forEach(a=>a.fill(0));if(r)r.parts=[];}
function dismiss(){releaseUrls();serial++;clearCapture(stopMic());pending?.reject(new Error('stopped'));pending=null;worker?.terminate();worker=null;void ctx?.close().catch(()=>{});ctx=null;results.clear();render();state('closed','הבדיקה נסגרה והמיקרופון כבוי.');}
function render(){const ul=$('results');ul.replaceChildren();$('details').hidden=!results.size;for(const x of results.values()){const l=document.createElement('li'),h=document.createElement('strong');h.textContent=kinds[x.phrase];if(x.code==='mismatch')l.classList.add('warning');l.append(h);const line=document.createElement('span');line.textContent=message[x.code];l.append(line);if(x.metrics){const m=x.metrics,n=document.createElement('small'),flags=x.flags.map(v=>v===true?'פעיל':v===false?'כבוי':'לא ידוע');n.append(`כניסה: ${x.rate} הרץ, ${x.frames} דגימות. ביטול הד: ${flags[0]}, סינון רעש: ${flags[1]}, הגבר: ${flags[2]}. התחלת אות משוערת: ${m.onsetMs??'לא נמצאה'} מילישניות; נותחו ${m.retainedMs} מילישניות מתוך ${m.durationMs}. שיא `);const db=v=>{const b=document.createElement('bdi');b.dir='ltr';b.textContent=`${v} dBFS`;return b;};n.append(db(m.peakDbFS),'; רקע משוער ',db(m.floorProxyDbFS),`; רוויה ${m.clippedPermille} לאלף.${m.separateSignal?' נמצא קטע נוסף של אות בנפרד.':''}`);l.append(n);}ul.append(l);}}
function ask(data,transfer,ms){return new Promise((resolve,reject)=>{if(!worker||pending){reject(Error('worker'));return;}const timer=setTimeout(()=>{pending=null;reject(Error('timeout'));},ms);pending={resolve:m=>{clearTimeout(timer);resolve(m);},reject:e=>{clearTimeout(timer);reject(e);},id:data.id};try{worker.postMessage(data,transfer);}catch(e){pending.reject(e);pending=null;}});}
const pageRoot=new URL('../',import.meta.url);
const testHost=['localhost','127.0.0.1'].includes(location.hostname);
const scope=()=>{
 if(testHost)return true;
 const from=Date.parse(windowUTC.from),until=Date.parse(windowUTC.until),now=Date.now();
 return location.origin==='https://ruslan10.github.io'&&location.pathname==='/games/speech-test/'&&Number.isFinite(from)&&Number.isFinite(until)&&from<=now&&now<until&&until-from<=36*3600e3;
};
const path=fragment=>new URL(fragment.replace(/^\//,''),pageRoot).href;
async function load(file,header={},abort){const r=await fetch(path(file),{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:abort});if(!r.ok)throw Error('asset');const b=await r.arrayBuffer();if(header.sha256){const d=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');if(d!==header.sha256||b.byteLength!==header.bytes)throw Error('integrity');}return b;}
function object(code){return URL.createObjectURL(new Blob([code],{type:'text/javascript'}));}
function releaseUrls(){for(const u of urls)URL.revokeObjectURL(u);urls=[];}
let urls=[];
async function prepare(){if(phase!=='initial'||!$('adult').checked)return;const own=++serial;state('preparing','טוענים את המודל המקומי. המיקרופון סגור.');
 const timeout=new AbortController(), clock=setTimeout(()=>timeout.abort(),105000);
 try{
 if(!scope()||!isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.AudioContext||!window.OfflineAudioContext||!window.Worker||navigator.serviceWorker?.controller||(document.permissionsPolicy??document.featurePolicy)?.allowsFeature('microphone')===false)throw Error('unsupported');
 ctx=new AudioContext();const decoder=new TextDecoder(),assets={};
 const [workerBytes,segmentBytes]=await Promise.all([load('app/moon-worker.mjs',{},timeout.signal),load('app/segment.mjs',{},timeout.signal),ctx.audioWorklet.addModule(path('app/collector.js')),...files.map(async f=>{assets[f.path]=await load(f.path,f,timeout.signal);})]);
 if(!scope()||own!==serial)throw Error('closed');
 const lock=document.createElement('meta');lock.httpEquiv='Content-Security-Policy';lock.content="connect-src 'none'; script-src blob: 'wasm-unsafe-eval'; worker-src blob:; media-src 'none'";document.head.append(lock);
 const lib=object(decoder.decode(assets['/dist/transformers.min.js'])),ortSource=object(decoder.decode(assets['/dist/ort-wasm-simd-threaded.jsep.mjs'])),seg=object(decoder.decode(segmentBytes));
 // The stock loader resolves a WASM file name before using wasmBinary. A blob has no relative base URL, so supply a never-fetched placeholder.
 const ort=object(`import init from ${JSON.stringify(ortSource)};export default options=>init({...options,locateFile:()=> 'https://lab-m2.invalid/wasm-unused'});`);
 const main=object(`import {env,pipeline} from ${JSON.stringify(lib)};import {segment} from ${JSON.stringify(seg)};\n`+decoder.decode(workerBytes));urls=[lib,ortSource,ort,seg,main];
 worker=new Worker(main,{type:'module'});worker.onmessage=e=>{if(pending&&e.data.id===pending.id){const task=pending;pending=null;task.resolve(e.data);}};worker.onerror=e=>{e.preventDefault();const task=pending;pending=null;task?.reject(Error('worker'));};
 const models=Object.fromEntries(Object.entries(assets).filter(([p])=>p.startsWith('/models/')).map(([p,b])=>[p.slice('/models'.length),b]));
 const cp=Float32Array.from(new Int16Array(assets['/engine/control.pcm']),x=>x/32768);new Uint8Array(assets['/engine/control.pcm']).fill(0);const ortWasm=assets['/dist/ort-wasm-simd-threaded.jsep.wasm'];
 state('control','בודקים דוגמה מוכנה במכשיר. המיקרופון סגור.');
 const warm=await ask({type:'prepare',control:cp.buffer,models,ortWasm,ortModule:ort,canary:path('app/lab.css')},[cp.buffer,ortWasm,...Object.values(models)],40000);releaseUrls();
 if(warm.status!=='ready'||own!==serial||!scope())throw Error('control');
 modelReady=true;sealed=true;state('ready','הדוגמה זוהתה. האינטרנט לא נדרש. אפשר לפתוח את המיקרופון לבדיקה.');
 }catch{releaseUrls();if(own!==serial)return;dismiss();state('closed','לא הצלחנו להכין בדיקה מבודדת. המיקרופון לא נפתח.');}finally{clearTimeout(clock);}}
async function start(){if(!scope()){dismiss();return;}if(phase!=='ready'||!sealed||!modelReady||navigator.serviceWorker?.controller)return;const own=++serial;if(results.has(chosen)){results.delete(chosen);render();}state('permission','מבקשים גישה למיקרופון.');try{
 const g=navigator.mediaDevices.getUserMedia({audio:true,video:false}).then(s=>{if(own!==serial){mute(s);throw Error('stopped');}stream=s;return s;});await Promise.all([g,ctx.resume()]);if(own!==serial)return;
 const track=stream.getAudioTracks()[0];if(!track)throw Error('track');const t=track.getSettings(),flags=['echoCancellation','noiseSuppression','autoGainControl'].map(k=>typeof t[k]==='boolean'?t[k]:null);const source=ctx.createMediaStreamSource(stream),node=new AudioWorkletNode(ctx,'mic-probe',{channelCount:1,channelCountMode:'explicit',outputChannelCount:[1]});const data={source,node,own,phrase:chosen,flags,rate:ctx.sampleRate,frames:0,parts:[]};record=data;
 node.port.onmessage=({data:chunk})=>{if(!(chunk instanceof Float32Array))return;if(record!==data||data.frames+chunk.length>data.rate*5.5){chunk.fill(0);return;}data.parts.push(chunk);data.frames+=chunk.length;};
 track.addEventListener('ended',cancel,{once:true});source.connect(node);node.connect(ctx.destination);state('recording','מקשיבים עכשיו. אומרים את המשפט פעם אחת ומסיימים.');data.timer=setTimeout(stop,5500);
 }catch{if(own!==serial)return;clearCapture(stopMic());state('ready','המיקרופון לא נפתח. לא בוצעה בדיקה.');}}
async function stop(){if(!scope()){dismiss();return;}if(phase!=='recording')return;const d=stopMic();if(!d)return;const {own,phrase,rate,frames,flags}=d;state('checking','בודקים במכשיר. המיקרופון כבוי.');let code='noaudio',metrics;
 try{if(frames>=rate*.6){const ac=new OfflineAudioContext(1,Math.floor(frames*16000/rate),16000),buf=ac.createBuffer(1,frames,rate);let at=0;for(const x of d.parts){buf.copyToChannel(x,0,at);at+=x.length;x.fill(0);}d.parts=[];const src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start();let got;try{got=await ac.startRendering();}finally{buf.getChannelData(0).fill(0);}const f=got.getChannelData(0);if(f.some(v=>!Number.isFinite(v))){f.fill(0);throw Error('nonfinite');}if(f.some(x=>x!==0)&&own===serial){const pcm=Float32Array.from(f);f.fill(0);const r=await ask({type:'check',id:own,pcm:pcm.buffer},[pcm.buffer],8000);code=['target','alternate','uncertain'].includes(r.status)?r.status:'error';metrics=r.metrics;if(code==='target'&&phrase!=='target')code='mismatch';}else f.fill(0);}}
 catch{code='error';}finally{clearCapture(d);}if(own!==serial)return;results.set(phrase,{phrase,code,rate,frames,flags,metrics});render();state('ready',message[code]);}
function cancel(){if(phase==='checking'){dismiss();return;}if(!['permission','recording'].includes(phase))return;serial++;clearCapture(stopMic());state('ready','הבדיקה בוטלה. המיקרופון כבוי.');}
$('adult').addEventListener('change',()=>{$('prepare').disabled=!$('adult').checked;});$('prepare').addEventListener('click',prepare);$('start').addEventListener('click',start);$('stop').addEventListener('click',stop);$('cancel').addEventListener('click',cancel);$('clear').addEventListener('click',dismiss);
$('phrases').addEventListener('change',e=>{if(phase==='ready'&&Object.hasOwn(phrases,e.target.value)){chosen=e.target.value;$('phrase').textContent=phrases[chosen];}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['permission','recording','checking'].includes(phase))cancel();});window.addEventListener('pagehide',dismiss);navigator.serviceWorker?.addEventListener('controllerchange',dismiss);if(scope()){state('initial','כדי להתחיל, מכינים את הבדיקה.');if(!testHost)setTimeout(dismiss,Math.max(0,Date.parse(windowUTC.until)-Date.now()));}else state('closed','חלון הבדיקה הזמני אינו פתוח.');
