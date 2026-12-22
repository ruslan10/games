'use strict';
let engine,state='new';
const maximum=89600;
function recognize(pcm){
 const length=pcm.length;
 if(length<9600)return 'short';
 if(length>maximum)return 'engine';
 let sum=0,percentClipped=0;
 for(let i=0;i<length;i++){const v=pcm[i];sum+=v*v;if(Math.abs(v)>=32250)percentClipped++;}
 if(Math.sqrt(sum/length)<110||percentClipped>length*.04)return 'weak';
 const offset=engine._malloc(length*2);if(!offset)return 'engine';
 const slot=offset>>>1;
 try{
   engine.HEAP16.set(pcm,slot);
   const found=engine._check_audio(offset,length);
   return ['uncertain','target','alternate'][found]??'engine';
 }catch{return 'engine';}
 finally{engine.HEAP16.fill(0,slot,slot+length);engine._free(offset);}
}
self.addEventListener('message',async({data})=>{
 if(data?.type==='prepare'&&state==='new'){
  state='loading';
  try{
   const {wasm,model,control}=data;
   engine=await createSpeechEngine({wasmBinary:wasm,getPreloadedPackage:()=>model,print:()=>{},printErr:()=>{}});
   if(engine._init_decoder()!==1)throw Error('init');
   const example=new Int16Array(control);let passed;
   try{passed=recognize(example)==='target';}finally{example.fill(0);}
   if(!passed||engine._restart_frontend()!==1){state='closed';postMessage({status:'control-failed'});return;}
   state='ready';postMessage({status:'ready'});
  }catch{state='closed';postMessage({status:'engine-not-ready'});}
  return;
 }
 if(data?.type==='check'&&state==='ready'&&data.pcm instanceof Int16Array){
  const pcm=data.pcm;
  try{postMessage({status:recognize(pcm),id:data.id});}finally{pcm.fill(0);}
 }
});
