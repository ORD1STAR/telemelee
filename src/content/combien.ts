import type { T3 } from '../shared/types.ts';
const N = `
1962|En quelle année l’Algérie est-elle devenue indépendante ?|In which year did Algeria become independent?|في أي سنة استقلت الجزائر؟
1969|En quelle année a-t-on marché sur la Lune pour la première fois ?|In which year did people first walk on the Moon?|في أي سنة مشى الإنسان على القمر لأول مرة؟
1903|En quelle année les frères Wright ont-ils volé pour la première fois ?|In which year did the Wright brothers first fly?|في أي سنة طار الأخوان رايت لأول مرة؟
1789|En quelle année a-t-on pris la Bastille ?|In which year was the Bastille stormed?|في أي سنة سقط سجن الباستيل؟
1985|En quelle année est sorti le premier Super Mario Bros. ?|In which year did the first Super Mario Bros. come out?|في أي سنة صدرت أول لعبة سوبر ماريو بروس؟
2005|En quelle année YouTube a-t-il été lancé ?|In which year was YouTube launched?|في أي سنة انطلق يوتيوب؟
1930|En quelle année a eu lieu la première Coupe du monde de foot ?|In which year was the first football World Cup?|في أي سنة أقيمت أول كأس عالم لكرة القدم؟
1896|En quelle année ont eu lieu les premiers Jeux olympiques modernes ?|In which year were the first modern Olympic Games?|في أي سنة أقيمت أول ألعاب أولمبية حديثة؟
10080|Combien de minutes dans une semaine ?|How many minutes are in a week?|كم دقيقة في الأسبوع؟
86400|Combien de secondes dans une journée ?|How many seconds are in a day?|كم ثانية في اليوم؟
8760|Combien d’heures dans une année de 365 jours ?|How many hours are in a 365-day year?|كم ساعة في سنة من 365 يوما؟
1001|Combien de nuits dans le titre du recueil de Shéhérazade ?|How many nights are in the title of Scheherazade’s tales?|كم ليلة في عنوان حكايات شهرزاد؟
225|Combien de cases sur un plateau de Scrabble ?|How many squares are on a Scrabble board?|كم خانة في لوحة السكرابل؟
40|Combien de cases autour du plateau de Monopoly ?|How many spaces are around a Monopoly board?|كم خانة حول لوحة المونوبولي؟
28|Combien de dominos dans un jeu classique ?|How many dominoes are in a classic set?|كم قطعة في طقم دومينو كلاسيكي؟
1024|Combien font 2 multiplié par lui-même dix fois, 2 puissance 10 ?|What is 2 to the power of 10?|كم 2 أس 10؟
5050|Quelle est la somme de tous les nombres de 1 à 100 ?|What do all the numbers from 1 to 100 add up to?|ما مجموع الأعداد من 1 إلى 100؟
78|Quelle est la somme des nombres écrits sur une horloge ?|What do the numbers on a clock face add up to?|ما مجموع الأرقام على وجه الساعة؟
144|Combien font douze douzaines ?|How many is twelve dozen?|كم تساوي اثنتا عشرة دزينة؟
118|Combien d’éléments dans le tableau périodique ?|How many elements are in the periodic table?|كم عنصرا في الجدول الدوري؟
384|Combien de pages dans 4 cahiers de 96 pages ?|How many pages are in 4 notebooks of 96 pages?|كم صفحة في 4 دفاتر من 96 صفحة؟
4808|Quelle est la hauteur du mont Blanc, en mètres, à peu près ?|How high is Mont Blanc, in metres, roughly?|كم ارتفاع جبل مون بلان بالأمتار تقريبا؟
93|Quelle est la hauteur de la statue de la Liberté avec son socle, en mètres ?|How tall is the Statue of Liberty with its base, in metres?|كم ارتفاع تمثال الحرية مع قاعدته بالأمتار؟
265|Quelle est la hauteur du minaret de la Grande mosquée d’Alger, en mètres ?|How tall is the minaret of the Great Mosque of Algiers, in metres?|كم مترا يبلغ ارتفاع منارة جامع الجزائر؟
12742|Quel est le diamètre moyen de la Terre, en km ?|What is Earth’s average diameter, in km?|كم قطر الأرض المتوسط بالكيلومتر؟
687|Combien de jours dure une année sur Mars ?|How many days does a year on Mars last?|كم يوما تدوم السنة على المريخ؟
27|Combien de jours met la Lune pour faire le tour de la Terre, arrondi vers le bas ?|How many days does the Moon take to go around Earth, rounded down?|كم يوما يستغرق القمر ليدور حول الأرض، بعد إسقاط الكسور؟
300000|Quelle distance fait la lumière en une seconde, en km, arrondie ?|How far does light travel in one second, in km, rounded?|كم كيلومترا يقطع الضوء في ثانية واحدة تقريبا؟
32|Combien de dents a un adulte avec ses dents de sagesse ?|How many teeth does an adult have, wisdom teeth included?|كم سنا للبالغ مع أضراس العقل؟
33|Combien de tours par minute fait un grand disque vinyle, arrondi ?|How many turns a minute does an LP make, rounded?|كم دورة في الدقيقة يدور أسطوانة الفينيل الكبيرة تقريبا؟
2016|En quelle année Pokémon Go est-il sorti ?|In which year did Pokémon Go come out?|في أي سنة صدرت لعبة بوكيمون غو؟
999|Quel est le plus grand nombre à trois chiffres ?|What is the largest three-digit number?|ما أكبر عدد من ثلاثة أرقام؟
480|Combien de minutes dans une nuit de huit heures ?|How many minutes are in an eight-hour night?|كم دقيقة في ليلة من ثماني ساعات؟
17|Combien de syllabes dans un haïku ?|How many syllables are in a haiku?|كم مقطعا في قصيدة الهايكو؟
120|Combien de doigts et d’orteils ont six personnes en tout ?|How many fingers and toes do six people have in all?|كم عدد أصابع ستة أشخاص في الأيدي والأقدام؟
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
