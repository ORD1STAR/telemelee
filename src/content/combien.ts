import type { T3 } from '../shared/types.ts';
const N = `
30|Combien de dents a un requin-marteau adulte par rangée, environ ?|How many teeth per row does a hammerhead have, roughly?|كم سنا تقريبا في الصف الواحد عند القرش المطرقة؟
1665|Combien de marches jusqu’au sommet de la tour Eiffel ?|How many steps to the top of the Eiffel Tower?|كم درجة إلى قمة برج إيفل؟
384400|Quelle est la distance moyenne de la Terre à la Lune, en km ?|Average distance from Earth to the Moon, in km?|كم المسافة المتوسطة إلى القمر بالكيلومتر؟
195|Combien de pays sont membres ou observateurs de l’ONU ?|How many UN member and observer states are there?|كم دولة عضو أو مراقب في الأمم المتحدة؟
8849|Quelle est la hauteur de l’Everest, en mètres ?|How tall is Everest, in metres?|كم ارتفاع إيفرست بالأمتار؟
206|Combien d’os a un adulte ?|How many bones does an adult have?|كم عظمة في جسم البالغ؟
828|Quelle est la hauteur du Burj Khalifa, en mètres ?|How tall is the Burj Khalifa, in metres?|كم ارتفاع برج خليفة بالأمتار؟
88|Combien de touches a un piano ?|How many keys on a piano?|كم مفتاحا في البيانو؟
1440|Combien de minutes dans une journée ?|How many minutes in a day?|كم دقيقة في اليوم؟
365|Combien de jours dans une année normale ?|How many days in a normal year?|كم يوما في السنة العادية؟
42|Combien de kilomètres, arrondis, dans un marathon ?|How many km in a marathon, rounded?|كم كيلومترا تقريبا في الماراثون؟
2381741|Quelle est la superficie de l’Algérie, en km² ?|What is the area of Algeria, in km²?|كم مساحة الجزائر بالكيلومتر المربع؟
2908|À quelle altitude est le mont Tahat, en mètres ?|How high is Mount Tahat, in metres?|كم ارتفاع جبل تاهات بالأمتار؟
40075|Combien de km mesure le tour de la Terre à l’équateur ?|How many km around the equator?|كم كيلومترا محيط الأرض عند خط الاستواء؟
120|Quelle vitesse atteint un guépard au maximum, en km/h, environ ?|Roughly how fast can a cheetah go, in km/h?|كم أقصى سرعة للفهد تقريبا بالكيلومتر في الساعة؟
64|Combien de cases sur un échiquier ?|How many squares on a chessboard?|كم مربعا في رقعة الشطرنج؟
1889|En quelle année la tour Eiffel a-t-elle été inaugurée ?|In what year did the Eiffel Tower open?|في أي سنة افتتح برج إيفل؟
2007|En quelle année est sorti le premier iPhone ?|In what year did the first iPhone come out?|في أي سنة صدر أول آيفون؟
168|Combien d’heures dans une semaine ?|How many hours in a week?|كم ساعة في الأسبوع؟
52|Combien de cartes dans un jeu, sans les jokers ?|How many cards in a deck without jokers?|كم ورقة في اللعب بلا جوكر؟
180|Combien de degrés font les angles d’un triangle ?|How many degrees in a triangle?|كم درجة مجموع زوايا المثلث؟
6650|Combien de km mesure le Nil, environ ?|How long is the Nile, in km, roughly?|كم طول النيل تقريبا بالكيلومتر؟
4|Combien d’estomacs, ou plutôt de poches, a une vache ?|How many stomach chambers does a cow have?|كم حجرة في معدة البقرة؟
22|Combien de mois dure la grossesse d’une éléphante, environ ?|How many months is an elephant pregnant, roughly?|كم شهرا يدوم حمل الفيلة تقريبا؟
5500|Combien de grammes pèse un violoncelle… non, un gros chat de 5,5 kilos ?|How many grams in a big 5.5 kilo cat?|كم غراما في قط ضخم وزنه 5.5 كيلوغرام؟
330|Quelle est la hauteur de la tour Eiffel, antennes comprises, en mètres ?|How tall is the Eiffel Tower with its aerials, in metres?|كم ارتفاع برج إيفل مع الهوائيات بالأمتار؟
343|À quelle vitesse va le son dans l’air, en mètres par seconde ?|Speed of sound in air, in metres per second?|كم سرعة الصوت في الهواء بالمتر في الثانية؟
1912|En quelle année le Titanic a-t-il coulé ?|In what year did the Titanic sink?|في أي سنة غرقت التيتانيك؟
1989|En quelle année est tombé le mur de Berlin ?|In what year did the Berlin Wall fall?|في أي سنة سقط جدار برلين؟
27|Combien de lettres avec le ñ dans l’alphabet espagnol ?|How many letters in the Spanish alphabet, ñ included?|كم حرفا في الأبجدية الإسبانية؟
28|Combien de lettres dans l’alphabet arabe ?|How many letters in the Arabic alphabet?|كم حرفا في الأبجدية العربية؟
111|Quelle est la somme des numéros 36, 37 et 38 ?|What is 36 plus 37 plus 38?|كم مجموع 36 و37 و38؟
225|Combien font 15 fois 15 ?|What is 15 times 15?|كم 15 ضرب 15؟
3600|Combien de secondes dans une heure ?|How many seconds in an hour?|كم ثانية في الساعة؟
1492|En quelle année Colomb est-il arrivé en Amérique ?|In what year did Columbus reach America?|في أي سنة وصل كولومبوس إلى أمريكا؟
79|Combien de km/h fait un cheval au galop de pointe, environ 70 et plus ?|Top speed of a racehorse, in km/h?|كم أقصى سرعة لحصان السباق بالكيلومتر في الساعة؟
12|Combien d’étoiles sur le drapeau européen ?|How many stars on the European flag?|كم نجمة في العلم الأوروبي؟
50|Combien d’étoiles sur le drapeau américain ?|How many stars on the US flag?|كم نجمة في العلم الأمريكي؟
300|Combien de pièces dans un puzzle de 20 sur 15 ?|How many pieces in a 20 by 15 jigsaw?|كم قطعة في أحجية 20 على 15؟
11034|Quelle est la profondeur de la fosse des Mariannes, en mètres, environ ?|How deep is the Mariana Trench, in metres, roughly?|كم عمق خندق ماريانا تقريبا بالأمتار؟
5895|Quelle est la hauteur du Kilimandjaro, en mètres ?|How tall is Kilimanjaro, in metres?|كم ارتفاع كليمنجارو بالأمتار؟
21|Combien de points en tout sur un dé ?|How many dots on a die in total?|كم نقطة على النرد كله؟
1000|Combien de grammes dans un kilo de plumes ?|How many grams in a kilo of feathers?|كم غراما في كيلوغرام من الريش؟
7|Combien de vertèbres a le cou d’une girafe ?|How many neck bones does a giraffe have?|كم فقرة في عنق الزرافة؟
45|Combien de mini-jeux dans Télémêlée ?|How many mini-games in Télémêlée?|كم لعبة صغيرة في Télémêlée؟
`.trim().split('\n');
export const NOMBRES: { v: number; q: T3 }[] = N.map(l => l.split('|')).filter(p => !/requin-marteau|violoncelle|environ 70|numéros 36/.test(p[1])).map(p => ({ v: +p[0], q: [p[1], p[2], p[3]] as T3 }));
