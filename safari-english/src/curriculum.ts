import {space,pet,city,comic} from './extra';
export type Band = 'b1'|'b2'|'b3';
export const bands = [
  {id:'b1' as const,name:'מתחילים',grades:'א׳–ב׳',description:'מילים ותמונות'},
  {id:'b2' as const,name:'מתקדמים',grades:'ג׳–ד׳',description:'משפטים ושאלות'},
  {id:'b3' as const,name:'מומחים',grades:'ה׳–ו׳',description:'סיפור, משפטים ושאלת הבנה'},
];
export type WorldId='island'|'space'|'pet'|'city'|'comic';
export const worlds: {id:WorldId;name:string;detail:string;color:string;art:string}[] = [
  {id:'island',name:'אי החיות',detail:'חיות, טבע והרפתקה',color:'green',art:'fox'},
  {id:'space',name:'משימת חלל',detail:'מדברים עם החייזר',color:'purple',art:'alien'},
  {id:'pet',name:'חיית המילים',detail:'עוזרים לדרקון הקטן',color:'pink',art:'pet'},
  {id:'city',name:'עיר המילים',detail:'בונים עיר במשפטים',color:'blue',art:'city'},
  {id:'comic',name:'גיבור הקומיקס',detail:'קולות וסיפורים של גיבורים',color:'orange',art:'hero'},
];
export type Option = {en:string;he:string;art?:string};
export type Mission = {id:string;band:Band;title:string;subject:string;art:string;word:string;options:Option[];sentence:string;meaning:string;question?:string;questionHe?:string;story?:string;storyHe?:string;review?:{answer:string;options:Option[]};kind?:'fox'};
const opts=(...rows:[string,string,string?][]):Option[]=>rows.map(([en,he,art])=>({en,he,art}));
const islandB1: Mission[]=[
  {id:'island-b1-1',band:'b1',title:'איפה השועל?',subject:'מילה ומשפט קצר',art:'fox',word:'Fox.',options:opts(['fox','שועל','fox'],['owl','ינשוף','owl'],['frog','צפרדע','frog']),sentence:'I see a fox.',meaning:'אני רואה שועל.',kind:'fox'},
  {id:'island-b1-2',band:'b1',title:'מי קורא מהעץ?',subject:'מקשיבים ומזהים ינשוף',art:'owl',word:'Owl.',options:opts(['fox','שועל','fox'],['owl','ינשוף','owl'],['bird','ציפור','bird']),sentence:'I see an owl.',meaning:'אני רואה ינשוף.'},
  {id:'island-b1-3',band:'b1',title:'קפיצה לבריכה',subject:'מזהים צפרדע בתוך משפט',art:'frog',word:'Frog.',options:opts(['fish','דג','fish'],['frog','צפרדע','frog'],['duck','ברווז','duck']),sentence:'The frog can jump.',meaning:'הצפרדע יכולה לקפוץ.'},
  {id:'island-b1-4',band:'b1',title:'נוצות ליד האגם',subject:'מוצאים ברווז ומקשיבים למשפט',art:'duck',word:'Duck.',options:opts(['frog','צפרדע','frog'],['fish','דג','fish'],['duck','ברווז','duck']),sentence:'I see a duck.',meaning:'אני רואה ברווז.'},
];
const islandB2: Mission[]=[
  {id:'island-b2-1',band:'b2',title:'מעל העץ',subject:'יכולת: can',art:'bird',word:'Bird.',options:opts(['bird','ציפור','bird'],['fish','דג','fish'],['frog','צפרדע','frog']),sentence:'The bird can fly.',meaning:'הציפור יכולה לעוף.',question:'Who can fly?',questionHe:'מי יכול לעוף?'},
  {id:'island-b2-2',band:'b2',title:'ליד הבריכה',subject:'מיקום: next to',art:'frog',word:'Frog.',options:opts(['duck','ברווז','duck'],['frog','צפרדע','frog'],['owl','ינשוף','owl']),sentence:'The frog is next to the pond.',meaning:'הצפרדע ליד הבריכה.',question:'Who is next to the pond?',questionHe:'מי נמצא ליד הבריכה?'},
  {id:'island-b2-3',band:'b2',title:'כלב על השביל',subject:'פעולה שמתרחשת עכשיו',art:'dog',word:'Dog.',options:opts(['fox','שועל','fox'],['cat','חתול','cat'],['dog','כלב','dog']),sentence:'The dog is running.',meaning:'הכלב רץ עכשיו.',question:'Who is running?',questionHe:'מי רץ?'},
  {id:'island-b2-4',band:'b2',title:'חתול מתחת לעץ',subject:'מיקום: under',art:'cat',word:'Cat.',options:opts(['cat','חתול','cat'],['owl','ינשוף','owl'],['duck','ברווז','duck']),sentence:'The cat is under the tree.',meaning:'החתול מתחת לעץ.',question:'Who is under the tree?',questionHe:'מי נמצא מתחת לעץ?'},
];
const islandB3: Mission[]=[
  {id:'island-b3-1',band:'b3',title:'למה הברווז חזר?',subject:'סיבה: because',art:'duck',word:'Duck.',options:opts(['frog','צפרדע','frog'],['duck','ברווז','duck'],['bird','ציפור','bird']),sentence:'The duck went back because it was hungry.',meaning:'הברווז חזר מפני שהיה רעב.',story:'A duck left the pond to look for food. It did not find any on the path. It was hungry, so it went back to the pond.',storyHe:'ברווז יצא מהבריכה לחפש אוכל. הוא לא מצא אוכל בשביל. הוא היה רעב, ולכן חזר לבריכה.',question:'Why did the duck go back?',questionHe:'למה הברווז חזר?',review:{answer:'It was hungry.',options:opts(['It was tired.','הוא היה עייף.'],['It was hungry.','הוא היה רעב.'],['It was afraid.','הוא פחד.'])}},
  {id:'island-b3-2',band:'b3',title:'מי הגיע ראשון?',subject:'השוואה בין חיות',art:'horse',word:'Horse.',options:opts(['horse','סוס','horse'],['duck','ברווז','duck'],['frog','צפרדע','frog']),sentence:'The horse ran faster than the duck.',meaning:'הסוס רץ מהר יותר מהברווז.',story:'The horse and the duck started at the same time. The horse ran fast. The duck was still crossing the field when the horse reached the gate.',storyHe:'הסוס והברווז התחילו באותו זמן. הסוס רץ מהר. הברווז עדיין חצה את השדה כשהסוס הגיע לשער.',question:'Who reached the gate first?',questionHe:'מי הגיע ראשון לשער?',review:{answer:'The horse.',options:opts(['The duck.','הברווז.'],['The frog.','הצפרדע.'],['The horse.','הסוס.'])}},
  {id:'island-b3-3',band:'b3',title:'הינשוף והצל',subject:'מסיקים מהסיפור',art:'owl',word:'Owl.',options:opts(['bird','ציפור','bird'],['fox','שועל','fox'],['owl','ינשוף','owl']),sentence:'The owl stayed in the shade.',meaning:'הינשוף נשאר בצל.',story:'It was a hot day. The sunny branch felt warm. The owl flew under a dark tree and stayed there until evening.',storyHe:'היה יום חם. הענף בשמש היה חמים. הינשוף עף מתחת לעץ מוצל ונשאר שם עד הערב.',question:'Why did the owl move under the tree?',questionHe:'למה הינשוף עבר אל מתחת לעץ?',review:{answer:'It was cooler there.',options:opts(['It was cooler there.','היה שם קריר יותר.'],['It wanted to swim.','הוא רצה לשחות.'],['It saw a fish.','הוא ראה דג.'])}},
  {id:'island-b3-4',band:'b3',title:'הדרך הביתה',subject:'אתגר קריאה: סדר אירועים',art:'fox',word:'Fox.',options:opts(['fox','שועל','fox'],['frog','צפרדע','frog'],['cat','חתול','cat']),sentence:'Before it got dark, the fox went home.',meaning:'לפני שהחשיך, השועל הלך הביתה.',story:'The fox found a small bridge. It crossed the bridge and followed the path. Before the sun went down, it reached home.',storyHe:'השועל מצא גשר קטן. הוא חצה את הגשר והלך בשביל. לפני שהשמש שקעה, הוא הגיע הביתה.',question:'What did the fox do before it followed the path?',questionHe:'מה השועל עשה לפני שהלך בשביל?',review:{answer:'It crossed the bridge.',options:opts(['It climbed a tree.','הוא טיפס על עץ.'],['It crossed the bridge.','הוא חצה את הגשר.'],['It went to sleep.','הוא הלך לישון.'])}},
];
export const curriculum: Record<WorldId,Mission[]> = {island:[...islandB1,...islandB2,...islandB3],space,pet,city,comic};
