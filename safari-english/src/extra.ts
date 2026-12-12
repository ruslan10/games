import type {Band,Mission,Option,WorldId} from './curriculum';
type Seed=[title:string,correct:string,d1:string,d2:string,sentence:string,meaning:string,question?:string,questionHe?:string];
type Story=[title:string,character:string,sentence:string,meaning:string,story:string,storyHe:string,q:string,qHe:string,answers:[string,string,string],correct:number];
const dictionary:Record<string,[string,string]>={
 rocket:['חללית','rocket'],moon:['ירח','moon'],star:['כוכב','star'],earth:['כדור הארץ','earth'],alien:['חייזר','alien'],
 apple:['תפוח','apple'],milk:['חלב','milk'],bread:['לחם','bread'],banana:['בננה','banana'],water:['מים','water'],rice:['אורז','rice'],cheese:['גבינה','cheese'],juice:['מיץ','juice'],pet:['דרקון','pet'],
 house:['בית','house'],bus:['אוטובוס','bus'],shop:['חנות','shop'],school:['בית ספר','school'],library:['ספרייה','library'],park:['פארק','park'],train:['רכבת','train'],bank:['בנק','bank'],
 hero:['גיבור','hero'],cat:['חתול','cat'],dog:['כלב','dog'],bird:['ציפור','bird'],villain:['נבל','villain'],heart:['לב','heart'],starBadge:['כוכב','star'],
};
const key=(id:string)=>id==='starBadge'?'star':id;
const pick=(id:string):Option=>({en:key(id),he:dictionary[id][0],art:dictionary[id][1]});
function seed(world:WorldId,band:Band,row:Seed,i:number):Mission{
 const [title,correct,a,b,sentence,meaning,question,questionHe]=row; const options=[pick(correct),pick(a),pick(b)];
 if(i%3===1)options.push(options.shift()!); if(i%3===2)options.unshift(options.pop()!);
 return {id:`${world}-${band}-${i+1}`,band,title,subject:band==='b1'?'מקשיבים ומזהים':'מקשיבים, עונים ובונים משפט',art:dictionary[correct][1],word:`${key(correct)[0].toUpperCase()+key(correct).slice(1)}.`,options,sentence,meaning,question,questionHe};
}
function storySeed(world:WorldId,row:Story,i:number):Mission{
 const [title,character,sentence,meaning,story,storyHe,question,questionHe,options,correct]=row;
 return {id:`${world}-b3-${i+1}`,band:'b3',title,subject:'סיפור קצר ושאלת הבנה',art:dictionary[character][1],word:character,options:[],sentence,meaning,story,storyHe,question,questionHe,review:{answer:options[correct],options:options.map(en=>({en,he:''}))}};
}
const build=(world:WorldId,b1:Seed[],b2:Seed[],b3:Story[])=>[...b1.map((m,i)=>seed(world,'b1',m,i)),...b2.map((m,i)=>seed(world,'b2',m,i)),...b3.map((m,i)=>storySeed(world,m,i))];
export const space=build('space',[
 ['מוכנים לשיגור','rocket','star','moon','I see a rocket.','אני רואה חללית.'],
 ['אור בחלון','star','rocket','earth','I see a star.','אני רואה כוכב.'],
 ['המקום לנחיתה','moon','star','rocket','The moon is bright.','הירח בהיר.'],
 ['חבר מהחלל','alien','earth','moon','The alien says hello.','החייזר אומר שלום.'],
],[
 ['מה בחוץ?','moon','earth','rocket','The moon is outside the window.','הירח מחוץ לחלון.','What is outside the window?','מה נמצא מחוץ לחלון?'],
 ['בחזרה הביתה','earth','moon','star','I can see Earth from here.','אני יכול לראות את כדור הארץ מכאן.','What can I see from here?','מה אני יכול לראות מכאן?'],
 ['כוכב מעלינו','star','moon','rocket','A star shines over the rocket.','כוכב זורח מעל החללית.','What shines over the rocket?','מה זורח מעל החללית?'],
 ['מי מחכה?','alien','rocket','star','An alien is waiting for us.','חייזר מחכה לנו.','Who is waiting for us?','מי מחכה לנו?'],
],[
 ['ההודעה מהחללית','rocket','They waited until the message was clear.','הם חיכו עד שההודעה הייתה ברורה.','The crew heard a message, but it was too quiet. They turned off the noisy fan. Then they heard where to land.','הצוות שמע הודעה, אבל היא הייתה חלשה מדי. הם כיבו את המאוורר הרועש. אחר כך שמעו איפה לנחות.','Why did they turn off the fan?','למה הם כיבו את המאוורר?',['To hear the message.','To make the room colder.','To turn on a light.'],0],
 ['אור קטן על הירח','moon','The team followed the blue light.','הצוות עקב אחר האור הכחול.','Maya saw two lights on the moon. The red light marked a cliff. The blue light showed the safe path.','מאיה ראתה שני אורות על הירח. האור האדום סימן מצוק. האור הכחול סימן את הדרך הבטוחה.','Which light showed a safe route?','איזה אור סימן דרך בטוחה?',['The red light.','The green light.','The blue light.'],2],
 ['חבר חדש','alien','The alien smiled when Lior waved.','החייזר חייך כשליאור נופף לשלום.','The alien did not speak Hebrew or English. Lior waved through the window. The alien smiled and waved back.','החייזר לא דיבר עברית או אנגלית. ליאור נופף דרך החלון. החייזר חייך ונופף בחזרה.','How did Lior say hello?','איך ליאור אמר שלום?',['He sang a song.','He waved.','He wrote a letter.'],1],
 ['המסע חזרה','earth','Before they went home, they checked the map.','לפני שחזרו הביתה, הם בדקו את המפה.','The rocket was ready. The crew checked the map before taking off. After the rocket landed on Earth, everyone cheered.','החללית הייתה מוכנה. הצוות בדק את המפה לפני ההמראה. אחרי הנחיתה בכדור הארץ, כולם הריעו.','When did everyone cheer?','מתי כולם הריעו?',['Before checking the map.','On the moon.','After landing on Earth.'],2],
]);
export const pet=build('pet',[
 ['מה בסל?','apple','bread','banana','The dragon sees an apple.','הדרקון רואה תפוח.'],
 ['ארוחת בוקר','bread','apple','cheese','I have some bread.','יש לי קצת לחם.'],
 ['הכוס של הדרקון','milk','juice','water','The dragon drinks milk.','הדרקון שותה חלב.'],
 ['פרי צהוב','banana','apple','cheese','The banana is yellow.','הבננה צהובה.'],
],[
 ['קערה חמה','rice','milk','bread','The dragon wants some rice.','הדרקון רוצה קצת אורז.','What does the dragon want?','מה הדרקון רוצה?'],
 ['המשקה של נועה','juice','water','milk','Noa is drinking juice.','נועה שותה מיץ.','What is Noa drinking?','מה נועה שותה?'],
 ['בין שתי פרוסות','cheese','apple','rice','There is cheese between the slices.','יש גבינה בין הפרוסות.','What is between the slices?','מה נמצא בין הפרוסות?'],
 ['אחרי המשחק','water','milk','juice','I drink water after the game.','אני שותה מים אחרי המשחק.','What do I drink after the game?','מה אני שותה אחרי המשחק?'],
],[
 ['הסל נשאר סגור','apple','The dragon washed the apple before eating it.','הדרקון שטף את התפוח לפני שאכל אותו.','The dragon found an apple on the ground. It was dusty. He took it to the sink and washed it before eating it.','הדרקון מצא תפוח על האדמה. הוא היה מאובק. הוא לקח אותו לכיור ושטף לפני שאכל.','Why did he wash the apple?','למה הוא שטף את התפוח?',['It was cold.','It was dusty.','It was too sweet.'],1],
 ['ארוחה לחבר','bread','She brought bread because her friend was hungry.','היא הביאה לחם כי החבר שלה היה רעב.','Tali and her dragon went for a walk. Her dragon said he was hungry. Tali took bread from her bag and shared it.','טלי והדרקון שלה יצאו לטייל. הדרקון אמר שהוא רעב. טלי הוציאה לחם מהתיק וחלקה אותו.','What did Tali share?','מה טלי נתנה לדרקון?',['Bread.','Rice.','Milk.'],0],
 ['כוס אחרי ריצה','water','After running, the dragon asked for water.','אחרי הריצה, הדרקון ביקש מים.','It was a hot afternoon. The dragon ran around the garden. He stopped, sat in the shade and asked for a drink.','היה אחר צהריים חם. הדרקון רץ בגינה. הוא עצר, התיישב בצל וביקש לשתות.','What probably made the dragon thirsty?','מה כנראה גרם לדרקון להיות צמא?',['Sleeping in the sun.','Eating dinner.','Running on a hot day.'],2],
 ['פיקניק בהפתעה','banana','They shared the fruit after the rain stopped.','הם חלקו את הפירות אחרי שהגשם הפסיק.','The dragon put fruit in a basket. Then it started to rain. They waited under a roof and shared the fruit when the rain stopped.','הדרקון שם פירות בסל. ואז התחיל לרדת גשם. הם חיכו מתחת לגג וחלקו את הפירות כשהגשם הפסיק.','What happened just before they shared the fruit?','מה קרה רגע לפני שהם חלקו את הפירות?',['It started snowing.','The rain stopped.','The basket broke.'],1],
]);
export const city=build('city',[
 ['ברחוב שלנו','house','shop','school','I see a house.','אני רואה בית.'],
 ['בדרך לכיתה','school','house','bank','We go to school.','אנחנו הולכים לבית הספר.'],
 ['התחנה ליד הבית','bus','train','shop','Here comes the bus.','הנה בא האוטובוס.'],
 ['פתוח היום','shop','school','house','The shop is open.','החנות פתוחה.'],
],[
 ['ספר חדש','library','house','school','We borrow books from the library.','אנחנו שואלים ספרים מהספרייה.','Where do we borrow books?','איפה אנחנו שואלים ספרים?'],
 ['איפה נשחק?','park','bank','shop','We play in the park on Fridays.','אנחנו משחקים בפארק בימי שישי.','Where do we play on Fridays?','איפה אנחנו משחקים בימי שישי?'],
 ['רגע לפני הנסיעה','train','bus','house','The train is waiting at the station.','הרכבת מחכה בתחנה.','What is waiting at the station?','מה מחכה בתחנה?'],
 ['מול החנות','bank','library','shop','The bank is across from the shop.','הבנק נמצא מול החנות.','What is across from the shop?','מה נמצא מול החנות?'],
],[
 ['מתחת למטרייה','bus','They waited under a roof because it was raining.','הם חיכו מתחת לגג כי ירד גשם.','Eli and Dana left for school. When the rain started, they waited under the roof at the bus stop. The bus came five minutes later.','אלי ודנה יצאו לבית הספר. כשהגשם התחיל, הם חיכו מתחת לגג בתחנת האוטובוס. האוטובוס הגיע אחרי חמש דקות.','Why did they wait under the roof?','למה הם חיכו מתחת לגג?',['It was raining.','It was very sunny.','They needed to study.'],0],
 ['הספר האחרון','library','Noa returned the book before choosing another one.','נועה החזירה את הספר לפני שבחרה ספר אחר.','Noa finished her book at home. At the library, she put it in the return box. Then she chose a book about trains.','נועה סיימה את הספר בבית. בספרייה היא שמה אותו בתיבת ההחזרות. אחר כך בחרה ספר על רכבות.','What did Noa do before choosing a new book?','מה נועה עשתה לפני שבחרה ספר חדש?',['She bought a ticket.','She read about trains.','She returned her book.'],2],
 ['שביל קצר יותר','park','The path through the park was shorter.','השביל דרך הפארק היה קצר יותר.','Amit could walk to school along the road or through the park. The road took twenty minutes. The park path took ten.','עמית יכל ללכת לבית הספר לאורך הכביש או דרך הפארק. דרך הכביש ארכה עשרים דקות. דרך הפארק ארכה עשר.','Which route was faster?','באיזו דרך הגיעו מהר יותר?',['Along the road.','Through the park.','Both took the same time.'],1],
 ['השוק של יום שישי','shop','The shop opened after the truck arrived.','החנות נפתחה אחרי שהמשאית הגיעה.','The shopkeeper waited for a truck with fresh fruit. When it arrived, she carried the fruit inside. Then she opened the shop.','בעלת החנות חיכתה למשאית עם פירות טריים. כשהמשאית הגיעה, היא הכניסה את הפירות לחנות. אחר כך פתחה את החנות.','What happened first?','מה קרה קודם?',['The truck arrived.','The shop opened.','The customers bought fruit.'],0],
]);
export const comic=build('comic',[
 ['סמל בשמיים','starBadge','heart','cat','I see a star.','אני רואה כוכב.'],
 ['חתול על הגג','cat','dog','bird','I will help the cat.','אני אעזור לחתול.'],
 ['מי בא לעזור?','hero','villain','dog','Here comes the hero.','הנה בא הגיבור.'],
 ['חבר על השביל','dog','bird','cat','The dog runs fast.','הכלב רץ מהר.'],
],[
 ['מי רואה מלמעלה?','bird','cat','dog','The bird can see the whole street.','הציפור יכולה לראות את כל הרחוב.','Who can see the whole street?','מי יכול לראות את כל הרחוב?'],
 ['הסוד של הנבל','villain','hero','cat','The villain hides behind the wall.','הנבל מסתתר מאחורי הקיר.','Who hides behind the wall?','מי מסתתר מאחורי הקיר?'],
 ['קריאה לעזרה','hero','villain','dog','The hero hears a call for help.','הגיבור שומע קריאה לעזרה.','Who hears a call for help?','מי שומע קריאה לעזרה?'],
 ['קופסה עם סימן','heart','starBadge','bird','There is a heart on the box.','יש לב על הקופסה.','What is on the box?','מה מצויר על הקופסה?'],
],[
 ['חתול משני צדדים','cat','The hero brought a ladder so the cat could climb down.','הגיבור הביא סולם כדי שהחתול יוכל לרדת.','A cat was on the roof. It was too high to jump down. The hero placed a ladder against the wall. The cat climbed down slowly.','חתול היה על הגג. היה גבוה מדי לקפוץ. הגיבור הציב סולם מול הקיר. החתול ירד לאט.','Why did the hero bring a ladder?','למה הגיבור הביא סולם?',['To look through a window.','To help the cat get down.','To climb onto a bus.'],1],
 ['רמז בצל','villain','They looked behind the wall after they saw a shadow.','הם הסתכלו מאחורי הקיר אחרי שראו צל.','The street seemed empty. Then Maya noticed a moving shadow next to the wall. She called her friend, and they looked behind it together.','הרחוב נראה ריק. ואז מאיה שמה לב לצל זז ליד הקיר. היא קראה לחבר, והם הסתכלו יחד מאחורי הקיר.','What made Maya look behind the wall?','מה גרם למאיה להסתכל מאחורי הקיר?',['A moving shadow.','A barking dog.','A falling leaf.'],0],
 ['שני גיבורים','hero','The friends worked together to open the gate.','החברים עבדו יחד כדי לפתוח את השער.','The gate was too heavy for Lee. Ron lifted one side while Lee lifted the other. The gate opened and the puppy ran out.','השער היה כבד מדי ללי. רון הרים צד אחד ולי הרים את הצד השני. השער נפתח והגור רץ החוצה.','Why did the gate open this time?','למה השער נפתח הפעם?',['It became lighter.','The puppy pushed it.','Two friends lifted it together.'],2],
 ['תודה לגיבור','heart','The children thanked the hero after the rescue.','הילדים הודו לגיבור אחרי ההצלה.','A small dog was trapped in the yard. The hero opened the gate and carried the dog outside. The children made a thank you card with a heart.','כלב קטן נתקע בחצר. הגיבור פתח את השער והוציא אותו. הילדים הכינו כרטיס תודה עם לב.','Why did the children make a card?','למה הילדים הכינו כרטיס?',['To say thank you.','To invite the hero to school.','To draw a new map.'],0],
]);
