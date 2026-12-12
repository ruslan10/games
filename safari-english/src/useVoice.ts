import {useEffect,useRef,useState} from 'react';
import {voiceFiles} from './voice-files';
const decoded = new Map<string, AudioBuffer>();
export const voiceKey=(language:'he'|'en', text:string)=>`${language}|${text}`;
export function useVoice(){
  const [active,setActive]=useState('');const [error,setError]=useState('');
  const ctx=useRef<AudioContext|null>(null),node=useRef<AudioBufferSourceNode|null>(null),pending=useRef<(()=>void)|null>(null),seq=useRef(0);
  function cancel(){++seq.current;pending.current?.();pending.current=null;if(node.current){node.current.onended=null;node.current.stop();node.current.disconnect();node.current=null;}}
  function stop(){cancel();setActive('');setError('');}
  useEffect(()=>()=>{cancel();if(ctx.current){void ctx.current.close();ctx.current=null;}},[]);
  function play(items:{lang:'he'|'en';text:string}[],speed=1,done?:()=>void){stop();const run=seq.current;
    const task=async()=>{
      try{
        const AC=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
        const c=ctx.current??(ctx.current=new AC());if(c.state!=='running')await c.resume();
        for(const {lang,text} of items){
          const k=voiceKey(lang,text);const entry=voiceFiles[k];if(!entry)throw new Error('Missing audio');
          let b=decoded.get(k); if(!b){const response=await fetch(entry);if(!response.ok)throw new Error('Could not load audio');b=await c.decodeAudioData(await response.arrayBuffer());decoded.set(k,b);}
          if(run!==seq.current)return;
          const n=c.createBufferSource();node.current=n;n.buffer=b;n.playbackRate.value=speed;n.connect(c.destination);
          setActive(k);
          const finished=await new Promise<boolean>(resolve=>{pending.current=()=>resolve(false);n.onended=()=>{pending.current=null;n.disconnect();resolve(true);};n.start();});
          if(!finished||run!==seq.current)return;node.current=null;
        }
        if(run===seq.current){setActive('');done?.();}
      }catch{if(run===seq.current){setActive('');setError('השמע לא נוגן. אפשר לנסות שוב.');}}
    };void task();
  }
  return {active,error,stop,play,he:(text:string,done?:()=>void)=>play([{lang:'he',text}],1,done),en:(text:string,speed=1,done?:()=>void)=>play([{lang:'en',text}],speed,done)};
}
