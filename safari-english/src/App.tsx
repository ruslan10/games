import React,{useEffect,useRef,useState} from 'react';
import {FileCard,useLocalState} from './platform';
import {type Mission as Lesson} from './curriculum';
import {journey,normalize} from './journey';
import {Art,Icon,Mission} from './Mission';
import {useVoice} from './useVoice';

type Saved={grade:number;done:string[]};
type Tab='map'|'words'|'progress';
const base:Saved={grade:1,done:[]};
const known=new Set(journey.flatMap(g=>g.units.flatMap(u=>u.lessons.map(m=>m.id))));
export function App(){
 const [saved,setSaved,storage]=useLocalState<Saved>('safari-english.v1',base);
 const [session,setSession]=useState<Saved|null>(null),[selected,setSelected]=useState<Lesson|null>(null),[tab,setTab]=useState<Tab>('map'),[reset,setReset]=useState(false);
 const record=session??saved??base,grade=journey.find(g=>g.grade===record.grade)??journey[0],completed=new Set((record.done??[]).filter(id=>known.has(id)));
 const list=grade.units.flatMap(u=>u.lessons),next=list.findIndex(m=>!completed.has(m.id));
 const words=[...new Map(list.filter(m=>completed.has(m.id)).map(m=>[normalize(m.word),m])).values()];
 const voice=useVoice();const mapTop=useRef<HTMLHeadingElement>(null);const acted=useRef(false);
 useEffect(()=>{if(acted.current&&!selected)mapTop.current?.focus({preventScroll:true});},[selected,tab]);
 useEffect(()=>{(window as Window & {GamesUpdate?:{setSafeToReload:(test:()=>boolean)=>void}}).GamesUpdate?.setSafeToReload(()=>!selected);},[selected]);
 function store(value:Saved){setSession(value);if(storage.ready)setSaved(value);}
 function move(lesson:Lesson|null){acted.current=true;voice.stop();setSelected(lesson);}
 function complete(id:string){if(completed.has(id))return;store({grade:grade.grade,done:[...completed,id]});}
 function change(tab:Tab){acted.current=true;voice.stop();setTab(tab);setReset(false);}
 const highestUnit=next===-1?grade.units.length-1:Math.floor(next/2);
 return <FileCard lang="he" dir="rtl"><div className="sf-shell">
 {selected?<Mission key={selected.id} mission={selected} grade={grade.grade} stages={grade.steps} onExit={()=>move(null)} onComplete={()=>complete(selected.id)} onNext={list[list.indexOf(selected)+1]?()=>move(list[list.indexOf(selected)+1]):undefined}/>:<main className="sf-main" data-view={tab}>
 <header className="sf-header"><div className="sf-logo"><i><Icon type="leaf"/></i>ספארי אנגלית</div><label className="sf-grade"><span className="sf-sr">בחירת כיתה</span><select aria-label="בחירת כיתה" value={grade.grade} disabled={!storage.ready} onChange={e=>{store({grade:Number(e.target.value),done:[...completed]});change('map');}}>{journey.map(g=><option value={g.grade} key={g.grade}>כיתה {g.label}</option>)}</select></label></header>
 <div className="sf-topline"><h1 ref={mapTop} tabIndex={-1} className="sf-kicker">{tab==='map'?'מפת הלמידה':tab==='words'?'המילים שלי':'ההתקדמות שלי'}</h1><span className="sf-tag">{list.filter(m=>completed.has(m.id)).length} מתוך {list.length} בכיתה</span></div>
 {tab==='map'&&<>
 {[grade.units[highestUnit],...grade.units.filter((_,i)=>i!==highestUnit)].map(unit=>{const u=grade.units.indexOf(unit),active=u===highestUnit;return <section className="sf-unit-section" key={unit.id} aria-label={`יחידה ${u+1}: ${unit.name}`}>
 <div className={`sf-unit ${active?'sf-unit-active':''}`}><div><p className="sf-kicker">יחידה {u+1} · כיתה {grade.label}</p><h2>{unit.name}</h2>{active&&<p>{unit.detail}</p>}</div><Art id={unit.art}/></div>
 <ol className="sf-trail">{unit.lessons.map((m,j)=>{const pos=u*2+j,done=completed.has(m.id),current=next===pos,locked=!done&&!current;return <li key={m.id}><button type="button" disabled={locked||!storage.ready} data-mission-id={m.id} data-state={done?'done':current?'now':'wait'} className="sf-stop" onClick={()=>move(m)}><span className="sf-bubble" aria-hidden="true">{done?<Icon type="check"/>:locked?<Icon type="lock"/>:pos+1}</span><span><strong>{m.title}</strong><small>{done?'הושלמה · אפשר לשחק שוב':locked?'תיפתח אחרי המשימה הקודמת':m.subject}</small></span><span aria-hidden="true">{current&&<Icon type="next"/>}</span></button></li>;})}</ol></section>})}
 </>}
 {tab==='words'&&<div className="sf-collection">{words.length===0?<p>כאן יופיעו מילים מהמשימות שסיימתם בכיתה הזאת.</p>:words.map(m=>{const item=m.options.find(o=>normalize(o.en)===normalize(m.word));return <button type="button" key={m.id} className="sf-stop sf-word-entry" onClick={()=>voice.en(m.word)}><Art id={item?.art??m.art}/><span><bdi dir="ltr" lang="en">{normalize(m.word)}</bdi><small>{item?.he}</small></span><Icon type="sound"/></button>;})}</div>}
 {tab==='progress'&&<div className="sf-collection"><p>המשימות שסיימתם בכל כיתה:</p>{journey.map(g=><div key={g.grade} className="sf-entry"><strong>כיתה {g.label}</strong><span>{g.units.flatMap(u=>u.lessons).filter(m=>completed.has(m.id)).length} מתוך 10</span></div>)}{completed.size>0&&(!reset?<button className="sf-secondary" type="button" onClick={()=>setReset(true)}>איפוס ההתקדמות</button>:<><p>לאפס את ההתקדמות בכל הכיתות בתצוגה הזו?</p><button className="sf-secondary" type="button" onClick={()=>{store({grade:grade.grade,done:[]});setReset(false);}}>כן, לאפס</button><button className="sf-secondary" type="button" onClick={()=>setReset(false)}>ביטול</button></>)}</div>}
 <nav aria-label="ניווט במשחק" className="sf-nav">{([['map','המסלול'],['words','המילים שלי'],['progress','התקדמות']] as const).map(([id,label])=><button key={id} type="button" aria-current={id===tab?'page':undefined} onClick={()=>change(id)}>{label}</button>)}</nav>
 {voice.error&&<p role="alert">{voice.error}</p>}
 {storage.message&&<p className="sf-note">הדפדפן לא מאפשר לשמור התקדמות. היא תישאר רק עד שתסגרו או תרעננו את הדף.</p>}
 <p className="sf-foot">כיתות א׳ עד ו׳</p>
 </main>}
 </div></FileCard>;
}
