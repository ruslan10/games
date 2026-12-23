// Module loaded in a blob worker after the document applies connect-src 'none'.
// Injected imports from the downloaded local bytes are added above this code.
const realFetch=self.fetch.bind(self), inputOrigin='https://lab-m2.invalid/';
let pipe, phase='new';
const check=async pcm=>{
  try {
    const part=segment(pcm);if(part.code)return {status:'uncertain',reason:part.code};
    const blocked=!part.metrics.segmentFound||part.metrics.separateSignal;
    // Diagnostic only: also decode the guarded-out audio, trimmed if a segment exists, otherwise whole. Only an enum leaves.
    const r=await pipe(blocked&&!part.metrics.segmentFound?pcm.slice():part.pcm,{max_new_tokens:32});
    const cleaned=r.text.toLowerCase().trim().replace(/[^a-z ]+/g,' ').trim().replace(/\s+/g,' ');
    const raw=cleaned==='the dog is running'?'target':cleaned==='the dog is jumping'?'alternate':'uncertain';
    return {status:part.metrics.segmentFound?raw:'uncertain', unguarded:raw, metrics:part.metrics};
  } finally { pcm.fill(0); }
};
async function nativeBlocked(url){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2500);
  try {await realFetch(url,{cache:'no-store',credentials:'omit',signal:controller.signal,redirect:'error'});return false;}
  catch(e){return e instanceof TypeError&&!controller.signal.aborted;}
  finally{clearTimeout(timer);}
}
self.onmessage=async({data})=>{
  if(data?.type==='prepare'&&phase==='new'){
    phase='loading';const control=new Float32Array(data.control);let staged;
    try {
      if(!await nativeBlocked(data.canary))throw Error('lock');
      staged=new Map(Object.entries(data.models));
      self.fetch=async requested=>{
        const url=new URL(typeof requested==='string'||requested instanceof URL?requested:requested.url);
        if(url.hostname!=='lab-m2.invalid'||url.origin!==new URL(inputOrigin).origin||url.search||url.hash)throw TypeError('Unavailable');
        const buf=staged.get(url.pathname);
        return buf?new Response(buf,{status:200,headers:{'Content-Length':String(buf.byteLength)}}):new Response(null,{status:404});
      };
      env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath=inputOrigin;env.useBrowserCache=false;
      env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;env.backends.onnx.wasm.wasmBinary=new Uint8Array(data.ortWasm);env.backends.onnx.wasm.wasmPaths={mjs:data.ortModule};
      pipe=await pipeline('automatic-speech-recognition','onnx-community/moonshine-tiny-ONNX',{device:'wasm',dtype:'q8',local_files_only:true});
      staged.clear();self.fetch=async()=>{throw TypeError('Locked');};
      const result=await check(control);
      if(result.status!=='target')throw Error('control');
      phase='ready';postMessage({status:'ready'});
    } catch { phase='closed';postMessage({status:'engine'}); }
    finally{control.fill(0);staged?.clear();self.fetch=async()=>{throw TypeError('Locked');};}
    return;
  }
  if(data?.type==='check'&&phase==='ready'&&data.pcm instanceof ArrayBuffer){
    const pcm=new Float32Array(data.pcm);phase='busy';
    try {postMessage({id:data.id,...await check(pcm)});} catch {pcm.fill(0);postMessage({id:data.id,status:'engine'});} finally {phase='ready';}
  }
};
