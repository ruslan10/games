export function segment(f) {
  if (!(f instanceof Float32Array) || f.length < 9600 || f.length > 89600) return {code:'length'};
  let peak=0, clipped=0;
  for(const v of f){if(!Number.isFinite(v))return {code:'invalid'};peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>=.985)clipped++;}
  const hops=[];
  for(let start=0;start+320<=f.length;start+=320){let energy=0;for(let j=start;j<start+320;j++)energy+=f[j]*f[j];hops.push(Math.sqrt(energy/320));}
  const sorted=hops.slice().sort((a,b)=>a-b),floor=sorted[Math.floor(sorted.length*.30)],th=Math.max(.005,floor*3.1),active=hops.map((v,i)=>v>th&&((hops[i-1]??0)>th||(hops[i+1]??0)>th));
  const first=active.indexOf(true),last=active.lastIndexOf(true),usable=first>=0&&last-first>=20;
  const start=usable?Math.max(0,first-11)*320:0, end=usable?Math.min(f.length,(last+16)*320):f.length;
  // Conservative diagnostic guard: a separate low-energy burst outside the main
  // speech sequence is ambiguous, not a correct response. This is not a VAD.
  const low=Math.max(.0025,floor*1.75),groups=[];
  for(let i=0;i<hops.length;i++){if(hops[i]<=low)continue;let g=groups.at(-1);if(!g||i-g.last>25){g={first:i,last:i,count:0,peak:0};groups.push(g);}g.last=i;g.count++;g.peak=Math.max(g.peak,hops[i]);}
  const viable=groups.filter(g=>g.count>=5),separateSignal=viable.length>1;
  const rms95=sorted[Math.floor(sorted.length*.95)]??0;
  const db=v=>v>0?Math.max(-120,Math.round(20*Math.log10(v))):-120;
  return {pcm:f.subarray(start,end),metrics:{peakDbFS:db(peak),floorProxyDbFS:db(floor),upperFrameProxyDbFS:db(rms95),clippedPermille:Math.round(1000*clipped/f.length),onsetMs:usable?first*20:null,lastActiveFrameMs:usable?last*20:null,retainedMs:Math.round((end-start)/16),durationMs:Math.round(f.length/16),segmentFound:usable,separateSignal}};
}
