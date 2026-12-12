import {vocabulary} from "./enrichment";
import { curriculum, type Band, type Mission, type WorldId } from './curriculum';
export const gradeLabels=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳'];
export type Step='teach'|'word'|'phrase'|'question'|'build'|'speak'|'review'|'grammar'|'story'|'storyQuestion';
export const stagePlan:Step[][]=[['teach','word','phrase','speak','review'],['teach','word','phrase','speak','review'],['word','question','build','speak','review'],['word','question','build','speak','grammar'],['word','build','speak','grammar','story','storyQuestion'],['word','build','speak','grammar','story','storyQuestion']];
export const unitInfo:{id:WorldId;name:string;art:string;detail:string}[]=[
 {id:'island',name:'היער מתעורר',art:'fox',detail:'עוקבים אחרי החיות ומגלים מה קורה בשביל.'},
 {id:'space',name:'מסביב לירח',art:'alien',detail:'עולים על החללית ופוגשים חברים חדשים.'},
 {id:'pet',name:'הפיקניק של הדרקון',art:'pet',detail:'עוזרים לדרקון הקטן להכין אוכל לחברים.'},
 {id:'city',name:'חוצה את העיר',art:'city',detail:'מגלים מקומות, דרכים ואנשים בעיר.'},
 {id:'comic',name:'צוות ההצלה',art:'hero',detail:'מצטרפים לגיבורים ופותרים תעלומה קטנה.'},
];
const bands:Band[]=['b1','b1','b2','b2','b3','b3'];
export const journey=gradeLabels.map((label,index)=>({label,grade:index+1,steps:stagePlan[index],units:unitInfo.map(u=>({...u,lessons:curriculum[u.id].filter(m=>m.band===bands[index]).slice((index%2)*2,(index%2)*2+2).map(m=>vocabulary[m.id]?{...m,options:vocabulary[m.id]}:m)}))}));
export const normalize=(s:string)=>s.trim().replace(/[.!?,]+$/u,'').toLowerCase();
export const lessonPosition=(m:Mission)=>journey.flatMap(g=>g.units.flatMap((u,i)=>u.lessons.map((lesson,j)=>({grade:g.grade,unit:i+1,mission:j+1,lesson})))).find(r=>r.lesson.id===m.id);
export function grammarOptions(sentence:string, seed:number){
 const words=sentence.trim().replace(/[.!?]+$/,'').split(/\s+/u);
 const altered=(i:number,j:number)=>{const parts=[...words];[parts[i],parts[j]]=[parts[j],parts[i]];return parts.join(' ')+'.';};
 const choices=[sentence];for(let i=0;i<words.length-1&&choices.length<3;i++){if(words[i].toLowerCase()!==words[i+1].toLowerCase())choices.push(altered(i,i+1));}
 const unique=[...new Set(choices)];const shift=seed%unique.length;
 return [...unique.slice(shift),...unique.slice(0,shift)];
}
