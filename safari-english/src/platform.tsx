import React,{useEffect,useState} from 'react';
export function FileCard({lang,dir,children}:React.PropsWithChildren<{lang:string;dir:'rtl'|'ltr'}>){return <div className="sf-page" lang={lang} dir={dir}>{children}</div>;}
export function useLocalState<T>(name:string,initial:T){
 const [key]=useState(`ruslan10.games:${name}`),[storageOK,setStorageOK]=useState(true);
 const [value,assign]=useState<T>(()=>{try{const raw=localStorage.getItem(key);if(!raw)return initial;const saved=JSON.parse(raw);if(!saved||typeof saved.grade!=='number'||!Array.isArray(saved.done))return initial;return saved as T;}catch{return initial;}});
 useEffect(()=>{try{const probe=`${key}:check`;localStorage.setItem(probe,'1');localStorage.removeItem(probe);}catch{setStorageOK(false);}},[key]);
 function save(next:T){assign(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{setStorageOK(false);}}
 return [value,save,{ready:true,message:!storageOK}] as const;
}
