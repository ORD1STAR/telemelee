import type { T3 } from '../shared/types.ts';
export interface Question { th: number; q: T3; r: (T3 | string)[] }
export const THEMES: T3[] = [['Animaux', 'Animals', 'الحيوانات'], ['Géographie', 'Geography', 'الجغرافيا'], ['Cuisine', 'Food', 'الطبخ'], ['Espace', 'Space', 'الفضاء'], ['Corps humain', 'The human body', 'جسم الإنسان'], ['Sport', 'Sport', 'الرياضة'], ['Inventions', 'Inventions', 'الاختراعات'], ['Algérie', 'Algeria', 'الجزائر'], ['Jeux et écrans', 'Games and screens', 'الألعاب والشاشات'], ['En vrac', 'Odds and ends', 'متفرقات']];
// Thème ; question ; bonne réponse ; trois mauvaises. « / » sépare français, anglais et arabe.
const Q = `
0;Comment s’appelle le petit de la jument ?/What is a baby horse called?/ما اسم صغير الفرس؟;Le poulain/A foal/المهر;Le veau/A calf/العجل;L’agneau/A lamb/الحمل;Le faon/A fawn/الخشف
0;Combien de bosses a un dromadaire ?/How many humps does a dromedary have?/كم سناما للجمل العربي؟;1;2;3;0
0;Quel insecte fabrique le miel ?/Which insect makes honey?/أي حشرة تصنع العسل؟;L’abeille/The bee/النحلة;La guêpe/The wasp/الدبور;La fourmi/The ant/النملة;Le papillon/The butterfly/الفراشة
0;Quel est l’animal terrestre le plus rapide ?/Which land animal is the fastest?/ما أسرع حيوان بري؟;Le guépard/The cheetah/الفهد الصياد;Le lièvre/The hare/الأرنب البري;Le cheval/The horse/الحصان;Le lion/The lion/الأسد
0;Quel mammifère sait vraiment voler ?/Which mammal can truly fly?/أي حيوان ثديي يطير فعلا؟;La chauve-souris/The bat/الخفاش;L’écureuil volant/The flying squirrel/السنجاب الطائر;Le koala/The koala/الكوالا;L’ornithorynque/The platypus/خلد الماء
0;Que devient une chenille ?/What does a caterpillar turn into?/إلى ماذا تتحول اليرقة؟;Un papillon/A butterfly/فراشة;Une araignée/A spider/عنكبوت;Un ver luisant/A glow-worm/دودة مضيئة;Une limace/A slug/بزاقة
0;Combien de pattes a un insecte ?/How many legs does an insect have?/كم رجلا للحشرة؟;6;4;8;10
0;Où vivent les manchots empereurs ?/Where do emperor penguins live?/أين تعيش بطاريق الإمبراطور؟;En Antarctique/In Antarctica/في القارة القطبية الجنوبية;Au pôle Nord/At the North Pole/في القطب الشمالي;En Islande/In Iceland/في آيسلندا;En Alaska/In Alaska/في ألاسكا
0;Quel est le plus grand animal terrestre ?/Which is the largest land animal?/ما أكبر حيوان بري؟;L’éléphant d’Afrique/The African elephant/الفيل الأفريقي;La girafe/The giraffe/الزرافة;Le rhinocéros/The rhino/وحيد القرن;L’hippopotame/The hippo/فرس النهر
0;Quel animal porte sa maison sur le dos ?/Which animal carries its home on its back?/أي حيوان يحمل بيته على ظهره؟;L’escargot/The snail/الحلزون;Le hérisson/The hedgehog/القنفذ;Le castor/The beaver/القندس;La taupe/The mole/الخلد
1;Quelle est la capitale du Canada ?/What is the capital of Canada?/ما عاصمة كندا؟;Ottawa/Ottawa/أوتاوا;Toronto/Toronto/تورونتو;Montréal/Montreal/مونتريال;Vancouver/Vancouver/فانكوفر
1;Quelle est la capitale du Brésil ?/What is the capital of Brazil?/ما عاصمة البرازيل؟;Brasilia/Brasília/برازيليا;Rio de Janeiro/Rio de Janeiro/ريو دي جانيرو;São Paulo/São Paulo/ساو باولو;Salvador/Salvador/سالفادور
1;Quelle est la capitale de la Turquie ?/What is the capital of Turkey?/ما عاصمة تركيا؟;Ankara/Ankara/أنقرة;Istanbul/Istanbul/إسطنبول;Izmir/Izmir/إزمير;Antalya/Antalya/أنطاليا
1;Quel est le plus grand pays du monde ?/Which is the largest country in the world?/ما أكبر بلد في العالم؟;La Russie/Russia/روسيا;Le Canada/Canada/كندا;La Chine/China/الصين;Les États-Unis/The United States/الولايات المتحدة
1;Dans quel pays est la ville de Pétra ?/Which country is Petra in?/في أي بلد تقع البتراء؟;La Jordanie/Jordan/الأردن;L’Égypte/Egypt/مصر;La Syrie/Syria/سوريا;Le Liban/Lebanon/لبنان
1;Quelle mer borde le nord de l’Algérie ?/Which sea lies north of Algeria?/أي بحر يحد الجزائر شمالا؟;La Méditerranée/The Mediterranean/المتوسط;La mer Rouge/The Red Sea/البحر الأحمر;La mer Noire/The Black Sea/البحر الأسود;La mer du Nord/The North Sea/بحر الشمال
1;Dans quelle ville est le Colisée ?/Which city is the Colosseum in?/في أي مدينة يوجد الكولوسيوم؟;Rome/Rome/روما;Athènes/Athens/أثينا;Milan/Milan/ميلانو;Naples/Naples/نابولي
1;Dans quel pays est le Taj Mahal ?/Which country is the Taj Mahal in?/في أي بلد يوجد تاج محل؟;L’Inde/India/الهند;Le Pakistan/Pakistan/باكستان;L’Iran/Iran/إيران;Le Népal/Nepal/نيبال
1;Quelle est la plus grande île du monde ?/Which is the largest island in the world?/ما أكبر جزيرة في العالم؟;Le Groenland/Greenland/غرينلاند;Madagascar/Madagascar/مدغشقر;Bornéo/Borneo/بورنيو;L’Islande/Iceland/آيسلندا
2;Quel fruit donne l’huile la plus célèbre de Kabylie ?/Which fruit gives Kabylia its famous oil?/أي ثمرة تعطي أشهر زيت في القبائل؟;L’olive/The olive/الزيتون;L’argan/The argan nut/الأركان;La noix/The walnut/الجوز;L’amande/The almond/اللوز
2;Avec quoi fait-on le chocolat ?/What is chocolate made from?/مم تصنع الشوكولاتة؟;Du cacao/Cocoa/الكاكاو;Du café/Coffee/القهوة;De la caroube/Carob/الخروب;De la vanille/Vanilla/الفانيليا
2;De quel pays vient le tajine le plus connu ?/Which country is best known for its tagine?/أي بلد هو الأشهر بالطاجين؟;Le Maroc/Morocco/المغرب;La Grèce/Greece/اليونان;L’Inde/India/الهند;Le Mexique/Mexico/المكسيك
2;Quelle céréale donne la semoule du couscous ?/Which grain is couscous semolina made from?/من أي حبوب يصنع سميد الكسكس؟;Le blé dur/Durum wheat/القمح الصلب;Le riz/Rice/الأرز;Le maïs/Corn/الذرة;L’avoine/Oats/الشوفان
2;De quel pays viennent les tacos ?/Which country do tacos come from?/من أي بلد جاءت التاكو؟;Le Mexique/Mexico/المكسيك;L’Espagne/Spain/إسبانيا;Le Brésil/Brazil/البرازيل;Cuba/Cuba/كوبا
2;Que met-on dans une chakchouka ?/What goes in a shakshuka?/ماذا نضع في الشكشوكة؟;Des œufs et des tomates/Eggs and tomatoes/بيض وطماطم;Du riz et du lait/Rice and milk/أرز وحليب;Des lentilles et du thon/Lentils and tuna/عدس وتونة;Des pâtes et du miel/Pasta and honey/معكرونة وعسل
2;Quel fruit porte ses graines à l’extérieur ?/Which fruit wears its seeds on the outside?/أي فاكهة بذورها في الخارج؟;La fraise/The strawberry/الفراولة;La cerise/The cherry/الكرز;Le melon/The melon/الشمام;La pêche/The peach/الخوخ
2;Le beurre est fait avec…/Butter is made from…/تصنع الزبدة من…;de la crème/cream/القشدة;de la farine/flour/الدقيق;de l’huile/oil/الزيت;du sucre/sugar/السكر
2;Quelle couleur donne le curcuma ?/What colour does turmeric give?/أي لون يعطي الكركم؟;Jaune/Yellow/أصفر;Bleu/Blue/أزرق;Vert/Green/أخضر;Rouge/Red/أحمر
3;Quelle planète est la plus proche du Soleil ?/Which planet is closest to the Sun?/أي كوكب هو الأقرب إلى الشمس؟;Mercure/Mercury/عطارد;Vénus/Venus/الزهرة;La Terre/Earth/الأرض;Mars/Mars/المريخ
3;Combien de lunes a la Terre ?/How many moons does Earth have?/كم قمرا للأرض؟;1;2;0;4
3;Qui fut le premier humain dans l’espace ?/Who was the first human in space?/من كان أول إنسان في الفضاء؟;Youri Gagarine/Yuri Gagarin/يوري غاغارين;Neil Armstrong/Neil Armstrong/نيل أرمسترونغ;Buzz Aldrin/Buzz Aldrin/باز ألدرين;Laïka/Laika/لايكا
3;Quelle planète est la plus chaude ?/Which planet is the hottest?/أي كوكب هو الأشد حرارة؟;Vénus/Venus/الزهرة;Mercure/Mercury/عطارد;Mars/Mars/المريخ;Jupiter/Jupiter/المشتري
3;Comment appelle-t-on une étoile filante arrivée au sol ?/What do we call a shooting star that reached the ground?/ماذا نسمي الشهاب إذا وصل إلى الأرض؟;Une météorite/A meteorite/نيزك;Une comète/A comet/مذنب;Un satellite/A satellite/قمر صناعي;Un quasar/A quasar/كوازار
3;Combien de temps met la Terre pour tourner sur elle-même ?/How long does Earth take to spin once?/كم تستغرق الأرض لتدور حول نفسها؟;Un jour/One day/يوما واحدا;Une heure/One hour/ساعة واحدة;Un mois/One month/شهرا واحدا;Un an/One year/سنة واحدة
3;Quelle planète a été déclassée en 2006 ?/Which planet was demoted in 2006?/أي كوكب فقد لقبه عام 2006؟;Pluton/Pluto/بلوتو;Neptune/Neptune/نبتون;Uranus/Uranus/أورانوس;Mercure/Mercury/عطارد
3;Que cache la Lune pendant une éclipse solaire ?/What does the Moon hide during a solar eclipse?/ماذا يحجب القمر أثناء كسوف الشمس؟;Le Soleil/The Sun/الشمس;Mars/Mars/المريخ;La Terre/Earth/الأرض;Les étoiles/The stars/النجوم
3;Qu’est-ce qui provoque surtout les marées ?/What mainly causes the tides?/ما السبب الرئيسي للمد والجزر؟;La Lune/The Moon/القمر;Le vent/The wind/الرياح;Les volcans/Volcanoes/البراكين;Les baleines/Whales/الحيتان
4;Combien de doigts a-t-on en tout, pieds compris ?/How many fingers and toes do we have in all?/كم إصبعا لدينا في اليدين والقدمين؟;20;10;18;24
4;Quel organe filtre le sang et fait l’urine ?/Which organ filters blood and makes urine?/أي عضو ينقي الدم وينتج البول؟;Les reins/The kidneys/الكليتان;Le cœur/The heart/القلب;L’estomac/The stomach/المعدة;La rate/The spleen/الطحال
4;Où sont les biceps ?/Where are your biceps?/أين توجد العضلة ذات الرأسين؟;Dans les bras/In your arms/في الذراعين;Dans les mollets/In your calves/في الساقين;Dans le dos/In your back/في الظهر;Dans le cou/In your neck/في الرقبة
4;Quelle partie de l’œil lui donne sa couleur ?/Which part of the eye gives it its colour?/أي جزء من العين يعطيها لونها؟;L’iris/The iris/القزحية;La pupille/The pupil/البؤبؤ;La rétine/The retina/الشبكية;Le cristallin/The lens/العدسة
4;Combien de chambres a le cœur ?/How many chambers does the heart have?/كم حجرة في القلب؟;4;2;3;6
4;Quelle est la température normale du corps, environ ?/What is normal body temperature, roughly?/كم حرارة الجسم الطبيعية تقريبا؟;37 °C;34 °C;40 °C;42 °C
4;Quelle vitamine la peau fabrique-t-elle au soleil ?/Which vitamin does skin make in sunlight?/أي فيتامين تصنعه البشرة تحت الشمس؟;La vitamine D/Vitamin D/فيتامين د;La vitamine C/Vitamin C/فيتامين ج;La vitamine A/Vitamin A/فيتامين أ;La vitamine K/Vitamin K/فيتامين ك
4;Où est la rotule ?/Where is the kneecap?/أين توجد الرضفة؟;Au genou/In the knee/في الركبة;Au coude/In the elbow/في المرفق;À l’épaule/In the shoulder/في الكتف;À la cheville/In the ankle/في الكاحل
4;Que pousse-t-il même quand on dort ?/What grows even while you sleep?/ما الذي ينمو حتى أثناء النوم؟;Les ongles/Your nails/الأظافر;Les dents d’adulte/Your adult teeth/أسنان البالغ;Les yeux/Your eyes/العينان;La langue/Your tongue/اللسان
5;Combien de joueurs par équipe au basket, sur le terrain ?/How many basketball players per team are on court?/كم لاعبا لكل فريق في ملعب كرة السلة؟;5;6;7;11
5;Combien de minutes dure un match de foot, sans prolongation ?/How many minutes is a football match, without extra time?/كم دقيقة تدوم مباراة كرة القدم دون وقت إضافي؟;90;80;100;120
5;Dans quel sport marque-t-on un essai ?/In which sport do you score a try?/في أي رياضة تسجل «المحاولة»؟;Le rugby/Rugby/الرغبي;Le handball/Handball/كرة اليد;Le hockey/Hockey/الهوكي;Le golf/Golf/الغولف
5;Quelle est la plus longue distance de sprint olympique ?/Which is the longest Olympic sprint?/ما أطول سباق سرعة أولمبي؟;400 m;100 m;200 m;800 m
5;De quel pays vient le judo ?/Which country does judo come from?/من أي بلد جاء الجودو؟;Le Japon/Japan/اليابان;La Chine/China/الصين;La Corée/Korea/كوريا;La Thaïlande/Thailand/تايلاند
5;Quel carton exclut un joueur de foot ?/Which card sends a footballer off?/أي بطاقة تطرد لاعب كرة القدم؟;Le rouge/Red/الحمراء;Le jaune/Yellow/الصفراء;Le bleu/Blue/الزرقاء;Le vert/Green/الخضراء
5;Quel pays a accueilli la Coupe du monde 2010 ?/Which country hosted the 2010 World Cup?/أي بلد استضاف كأس العالم 2010؟;L’Afrique du Sud/South Africa/جنوب أفريقيا;L’Allemagne/Germany/ألمانيا;Le Brésil/Brazil/البرازيل;Le Qatar/Qatar/قطر
5;Où se sont tenus les Jeux d’été 2024 ?/Where were the 2024 Summer Games held?/أين أقيمت ألعاب 2024 الصيفية؟;Paris/Paris/باريس;Tokyo/Tokyo/طوكيو;Londres/London/لندن;Los Angeles/Los Angeles/لوس أنجلوس
5;Combien de trous sur un parcours de golf complet ?/How many holes on a full golf course?/كم حفرة في ملعب غولف كامل؟;18;9;12;24
6;Qui a créé le World Wide Web ?/Who created the World Wide Web?/من ابتكر شبكة الويب العالمية؟;Tim Berners-Lee/Tim Berners-Lee/تيم بيرنرز لي;Bill Gates/Bill Gates/بيل غيتس;Steve Jobs/Steve Jobs/ستيف جوبز;Alan Turing/Alan Turing/آلان تورينغ
6;Quel instrument agrandit les choses minuscules ?/Which instrument magnifies tiny things?/أي أداة تكبر الأشياء الدقيقة؟;Le microscope/The microscope/المجهر;Le télescope/The telescope/التلسكوب;Le périscope/The periscope/المنظار الغاطس;Le stéthoscope/The stethoscope/سماعة الطبيب
6;Le mot « algorithme » vient du nom d’un savant :/The word “algorithm” comes from a scholar’s name:/كلمة «خوارزمية» مأخوذة من اسم عالم:;Al-Khwarizmi/Al-Khwarizmi/الخوارزمي;Avicenne/Avicenna/ابن سينا;Ibn Battûta/Ibn Battuta/ابن بطوطة;Averroès/Averroes/ابن رشد
6;Qui a développé l’imprimerie à caractères mobiles en Europe ?/Who developed movable-type printing in Europe?/من طور الطباعة بالحروف المتحركة في أوروبا؟;Gutenberg/Gutenberg/غوتنبرغ;Galilée/Galileo/غاليليو;Newton/Newton/نيوتن;Pascal/Pascal/باسكال
6;Quel animal a donné l’idée du Velcro, grâce à son poil ?/Whose fur, full of burrs, inspired Velcro?/فرو أي حيوان ألهم فكرة الفيلكرو؟;Un chien/A dog/كلب;Un chat/A cat/قط;Un mouton/A sheep/خروف;Un ours/A bear/دب
6;Que mesure un thermomètre ?/What does a thermometer measure?/ماذا يقيس الترمومتر؟;La température/Temperature/الحرارة;Le poids/Weight/الوزن;La vitesse/Speed/السرعة;Le bruit/Noise/الضجيج
6;Que mesure un sismographe ?/What does a seismograph record?/ماذا يسجل مقياس الزلازل؟;Les tremblements de terre/Earthquakes/الزلازل;La pluie/Rain/المطر;Le vent/Wind/الرياح;Les marées/Tides/المد والجزر
6;Qui a découvert la pénicilline en 1928 ?/Who discovered penicillin in 1928?/من اكتشف البنسلين عام 1928؟;Alexander Fleming/Alexander Fleming/ألكسندر فليمنغ;Louis Pasteur/Louis Pasteur/لويس باستور;Marie Curie/Marie Curie/ماري كوري;Albert Einstein/Albert Einstein/ألبرت أينشتاين
6;Quel signe trouve-t-on dans chaque adresse e-mail ?/Which sign is in every email address?/أي رمز يوجد في كل عنوان بريد إلكتروني؟;@;#;&;%
7;Quelle est la capitale de l’Algérie ?/What is the capital of Algeria?/ما عاصمة الجزائر؟;Alger/Algiers/الجزائر العاصمة;Oran/Oran/وهران;Annaba/Annaba/عنابة;Sétif/Sétif/سطيف
7;Quelle est la monnaie de l’Algérie ?/What is Algeria’s currency?/ما عملة الجزائر؟;Le dinar/The dinar/الدينار;Le dirham/The dirham/الدرهم;La livre/The pound/الجنيه;Le franc/The franc/الفرنك
7;Dans quelle région est la vallée de Ghardaïa ?/Ghardaïa lies in which valley?/في أي واد تقع غرداية؟;Le M’zab/The M’zab/وادي ميزاب;La Soummam/The Soummam/وادي الصومام;Le Chélif/The Chelif/وادي الشلف;La Mitidja/The Mitidja/متيجة
7;Quel jour fête-t-on l’indépendance de l’Algérie ?/When is Algeria’s Independence Day?/متى تحتفل الجزائر بعيد الاستقلال؟;Le 5 juillet/5 July/5 جويلية;Le 1er novembre/1 November/1 نوفمبر;Le 19 mars/19 March/19 مارس;Le 8 mai/8 May/8 ماي
7;Quel est le vrai nom de l’écrivain Yasmina Khadra ?/What is Yasmina Khadra’s real name?/ما الاسم الحقيقي لياسمينة خضرا؟;Mohammed Moulessehoul/Mohammed Moulessehoul/محمد مولسهول;Kateb Yacine/Kateb Yacine/كاتب ياسين;Mohammed Dib/Mohammed Dib/محمد ديب;Mouloud Feraoun/Mouloud Feraoun/مولود فرعون
7;Quel quartier ancien d’Alger est au patrimoine mondial ?/Which old part of Algiers is a World Heritage site?/أي حي قديم في العاصمة ضمن التراث العالمي؟;La Casbah/The Casbah/القصبة;Hydra/Hydra/حيدرة;Kouba/Kouba/القبة;Bab Ezzouar/Bab Ezzouar/باب الزوار
7;Quelle ville est connue pour le Ain El Fouara ?/Which city has the Ain El Fouara fountain?/أي مدينة فيها عين الفوارة؟;Sétif/Sétif/سطيف;Tlemcen/Tlemcen/تلمسان;Béjaïa/Béjaïa/بجاية;Skikda/Skikda/سكيكدة
7;Quelle musique est née à Oran ?/Which music was born in Oran?/أي موسيقى ولدت في وهران؟;Le raï/Raï/الراي;Le malouf/Malouf/المالوف;Le chaâbi/Chaabi/الشعبي;Le gnawa/Gnawa/القناوي
7;Combien de fois l’Algérie a-t-elle gagné la CAN, jusqu’en 2025 ?/How many Africa Cups had Algeria won by 2025?/كم مرة فازت الجزائر بكأس أفريقيا حتى 2025؟;2;1;3;4
8;Comment s’appelle le frère de Mario ?/What is Mario’s brother called?/ما اسم أخ ماريو؟;Luigi/Luigi/لويجي;Wario/Wario/واريو;Toad/Toad/تود;Yoshi/Yoshi/يوشي
8;Au Monopoly, que touche-t-on en passant par la case Départ ?/In Monopoly, what do you get for passing Go?/ماذا تأخذ في المونوبولي عند المرور بخانة البداية؟;De l’argent/Money/مالا;Une maison/A house/بيتا;Une gare/A station/محطة;Une amende/A fine/غرامة
8;Combien de pièces a chaque joueur aux échecs ?/How many pieces does each chess player start with?/كم قطعة لكل لاعب في الشطرنج؟;16;8;12;20
8;Aux dominos classiques, quel est le plus gros double ?/In classic dominoes, what is the highest double?/ما أكبر «دوبل» في الدومينو الكلاسيكي؟;Le double six/Double six/دوبل ستة;Le double neuf/Double nine/دوبل تسعة;Le double cinq/Double five/دوبل خمسة;Le double douze/Double twelve/دوبل اثني عشر
8;Combien de faces a un dé classique ?/How many faces does a standard die have?/كم وجها للنرد العادي؟;6;4;8;12
8;Quel Pokémon est jaune et électrique ?/Which Pokémon is yellow and electric?/أي بوكيمون أصفر وكهربائي؟;Pikachu/Pikachu/بيكاتشو;Bulbizarre/Bulbasaur/بولباصور;Salamèche/Charmander/شارمندر;Carapuce/Squirtle/سكويرتل
8;Combien de lignes gagnantes au morpion, sur 3 cases ?/How many winning lines are there in noughts and crosses?/كم خطا رابحا في لعبة إكس أو؟;8;3;6;9
8;Quelle pièce ne doit jamais être prise aux échecs ?/Which chess piece must never be captured?/أي قطعة شطرنج لا يجوز أن تؤخذ؟;Le roi/The king/الملك;La dame/The queen/الوزير;La tour/The rook/القلعة;Le pion/The pawn/البيدق
8;Quel pays a vu naître Nintendo ?/Which country is Nintendo from?/من أي بلد نينتندو؟;Le Japon/Japan/اليابان;Les États-Unis/The USA/الولايات المتحدة;La Corée/Korea/كوريا;La Finlande/Finland/فنلندا
9;Combien de jours a une année bissextile ?/How many days are in a leap year?/كم يوما في السنة الكبيسة؟;366;365;364;367
9;Quel mélange donne du vert ?/Which mix makes green?/أي خليط يعطي الأخضر؟;Bleu et jaune/Blue and yellow/أزرق وأصفر;Rouge et bleu/Red and blue/أحمر وأزرق;Rouge et jaune/Red and yellow/أحمر وأصفر;Noir et rose/Black and pink/أسود ووردي
9;Combien de côtés a un octogone ?/How many sides does an octagon have?/كم ضلعا للمثمن؟;8;6;7;10
9;Quel est le symbole chimique de l’or ?/What is the chemical symbol for gold?/ما الرمز الكيميائي للذهب؟;Au;Or;Ag;Go
9;Combien de siècles dans un millénaire ?/How many centuries are in a millennium?/كم قرنا في الألفية؟;10;5;12;100
9;Dans quel sens s’écrit l’arabe ?/Which way is Arabic written?/في أي اتجاه تكتب العربية؟;De droite à gauche/Right to left/من اليمين إلى اليسار;De gauche à droite/Left to right/من اليسار إلى اليمين;De haut en bas/Top to bottom/من الأعلى إلى الأسفل;En spirale/In a spiral/بشكل حلزوني
9;Quel instrument a des touches noires et blanches ?/Which instrument has black and white keys?/أي آلة لها مفاتيح سوداء وبيضاء؟;Le piano/The piano/البيانو;La flûte/The flute/الناي;Le violon/The violin/الكمان;La derbouka/The darbuka/الدربوكة
9;Qui a écrit « Les Misérables » ?/Who wrote “Les Misérables”?/من كتب «البؤساء»؟;Victor Hugo/Victor Hugo/فيكتور هوغو;Émile Zola/Émile Zola/إميل زولا;Molière/Molière/موليير;Jules Verne/Jules Verne/جول فيرن
9;Quelle est la moitié d’un quart ?/What is half of a quarter?/ما نصف الربع؟;Un huitième/An eighth/الثمن;Un demi/A half/النصف;Un sixième/A sixth/السدس;Deux/Two/اثنان
9;Dans « Les Mille et Une Nuits », qui raconte les histoires ?/Who tells the stories in “One Thousand and One Nights”?/من تروي الحكايات في «ألف ليلة وليلة»؟;Shéhérazade/Scheherazade/شهرزاد;Aladin/Aladdin/علاء الدين;Sindbad/Sinbad/السندباد;Ali Baba/Ali Baba/علي بابا
0;Combien de cœurs a une pieuvre ?/How many hearts does an octopus have?/كم قلبا للأخطبوط؟;3;1;2;8
0;Quel est le plus grand félin ?/Which is the biggest cat?/ما أكبر السنوريات؟;Le tigre/The tiger/النمر;Le lion/The lion/الأسد;Le jaguar/The jaguar/الجاغوار;Le léopard/The leopard/الفهد
0;Quel animal dort debout ?/Which animal can sleep standing up?/أي حيوان ينام واقفا؟;Le cheval/The horse/الحصان;Le chat/The cat/القط;Le lapin/The rabbit/الأرنب;Le hérisson/The hedgehog/القنفذ
0;Combien de pattes a une araignée ?/How many legs does a spider have?/كم رجلا للعنكبوت؟;8;6;10;12
0;Quel oiseau court le plus vite ?/Which bird runs the fastest?/أي طائر هو الأسرع جريا؟;L’autruche/The ostrich/النعامة;Le coq/The rooster/الديك;Le pingouin/The penguin/البطريق;La pie/The magpie/العقعق
0;De quelle couleur est la langue d’une girafe ?/What colour is a giraffe’s tongue?/ما لون لسان الزرافة؟;Bleu-noir/Blue-black/أزرق مسود;Rose vif/Bright pink/وردي;Verte/Green/أخضر;Blanche/White/أبيض
0;Quel est le plus gros animal du monde ?/What is the largest animal on Earth?/ما أضخم حيوان في العالم؟;La baleine bleue/The blue whale/الحوت الأزرق;L’éléphant/The elephant/الفيل;Le requin-baleine/The whale shark/القرش الحوت;L’hippopotame/The hippo/فرس النهر
0;Que mange surtout un panda géant ?/What does a giant panda mostly eat?/ماذا تأكل الباندا العملاقة غالبا؟;Du bambou/Bamboo/الخيزران;Du poisson/Fish/السمك;Du miel/Honey/العسل;Des fourmis/Ants/النمل
0;Où un kangourou porte-t-il son petit ?/Where does a kangaroo carry its baby?/أين يحمل الكنغر صغيره؟;Dans une poche/In a pouch/في جيب;Sur le dos/On its back/على ظهره;Dans la bouche/In its mouth/في فمه;Sur la queue/On its tail/على ذيله
0;Quel animal change de couleur ?/Which animal changes colour?/أي حيوان يغير لونه؟;Le caméléon/The chameleon/الحرباء;Le koala/The koala/الكوالا;Le zèbre/The zebra/الحمار الوحشي;La taupe/The mole/الخُلد
1;Quel est le plus grand océan ?/Which is the largest ocean?/ما أكبر محيط؟;Pacifique/Pacific/الهادئ;Atlantique/Atlantic/الأطلسي;Indien/Indian/الهندي;Arctique/Arctic/المتجمد الشمالي
1;Quelle est la capitale du Japon ?/What is the capital of Japan?/ما عاصمة اليابان؟;Tokyo/Tokyo/طوكيو;Kyoto/Kyoto/كيوتو;Osaka/Osaka/أوساكا;Séoul/Seoul/سيول
1;Quelle est la capitale de l’Australie ?/What is the capital of Australia?/ما عاصمة أستراليا؟;Canberra/Canberra/كانبرا;Sydney/Sydney/سيدني;Melbourne/Melbourne/ملبورن;Perth/Perth/بيرث
1;Quel est le plus haut sommet du monde ?/What is the highest mountain?/ما أعلى قمة في العالم؟;L’Everest/Everest/إيفرست;Le K2/K2/كي 2;Le mont Blanc/Mont Blanc/الجبل الأبيض;Le Kilimandjaro/Kilimanjaro/كليمنجارو
1;Dans quel pays est Machu Picchu ?/Which country is Machu Picchu in?/في أي بلد تقع ماتشو بيتشو؟;Pérou/Peru/بيرو;Mexique/Mexico/المكسيك;Chili/Chile/تشيلي;Brésil/Brazil/البرازيل
1;Quel pays a la forme d’une botte ?/Which country is shaped like a boot?/أي بلد على شكل حذاء طويل؟;L’Italie/Italy/إيطاليا;La Grèce/Greece/اليونان;Le Portugal/Portugal/البرتغال;La Norvège/Norway/النرويج
1;Sur quel continent est l’Égypte ?/Which continent is Egypt mostly on?/في أي قارة تقع معظم مصر؟;Afrique/Africa/أفريقيا;Europe/Europe/أوروبا;Océanie/Oceania/أوقيانوسيا;Amérique/America/أمريكا
1;Quel est le plus petit pays du monde ?/What is the smallest country?/ما أصغر دولة في العالم؟;Le Vatican/Vatican City/الفاتيكان;Monaco/Monaco/موناكو;Malte/Malta/مالطا;Andorre/Andorra/أندورا
1;Quel désert couvre le nord de l’Afrique ?/Which desert covers North Africa?/أي صحراء تغطي شمال أفريقيا؟;Le Sahara/The Sahara/الصحراء الكبرى;Le Gobi/The Gobi/غوبي;L’Atacama/The Atacama/أتاكاما;Le Namib/The Namib/ناميب
1;Quelle ville est traversée par la Seine ?/Which city does the Seine run through?/أي مدينة يعبرها نهر السين؟;Paris/Paris/باريس;Londres/London/لندن;Rome/Rome/روما;Madrid/Madrid/مدريد
2;Avec quoi fait-on le houmous ?/What is hummus made from?/مم يصنع الحمص المهروس؟;Des pois chiches/Chickpeas/الحمص;Des lentilles/Lentils/العدس;Des fèves/Broad beans/الفول;Du maïs/Corn/الذرة
2;De quel pays vient la pizza ?/Which country is pizza from?/من أي بلد جاءت البيتزا؟;Italie/Italy/إيطاليا;Espagne/Spain/إسبانيا;États-Unis/USA/الولايات المتحدة;Grèce/Greece/اليونان
2;Quel ingrédient fait lever le pain ?/What makes bread rise?/ما الذي يجعل الخبز ينتفخ؟;La levure/Yeast/الخميرة;Le sel/Salt/الملح;Le sucre glace/Icing sugar/السكر الناعم;L’huile/Oil/الزيت
2;Qu’y a-t-il dans un guacamole ?/What is guacamole made of?/مم تصنع الغواكامولي؟;De l’avocat/Avocado/الأفوكادو;Du concombre/Cucumber/الخيار;Des petits pois/Peas/البازلاء;Du kiwi/Kiwi/الكيوي
2;À quelle température bout l’eau au niveau de la mer ?/At what temperature does water boil at sea level?/عند أي درجة يغلي الماء على مستوى البحر؟;100 °C;90 °C;120 °C;80 °C
2;Quelle épice est la plus chère ?/Which spice is the most expensive?/ما أغلى التوابل؟;Le safran/Saffron/الزعفران;Le poivre/Pepper/الفلفل;Le cumin/Cumin/الكمون;Le paprika/Paprika/البابريكا
2;Avec quel lait fait-on la vraie feta ?/What milk is real feta mostly made from?/من أي حليب تصنع الفيتا الأصلية غالبا؟;Brebis/Sheep/النعجة;Vache/Cow/البقرة;Chamelle/Camel/الناقة;Soja/Soy/الصويا
2;Le sushi vient…/Sushi comes from…/السوشي أصله من…;du Japon/Japan/اليابان;de Chine/China/الصين;de Corée/Korea/كوريا;du Vietnam/Vietnam/فيتنام
2;Quel légume fait pleurer quand on le coupe ?/Which vegetable makes you cry when cut?/أي خضار يُبكي عند تقطيعه؟;L’oignon/The onion/البصل;La carotte/The carrot/الجزر;La courgette/The courgette/الكوسا;Le navet/The turnip/اللفت
3;Quelle est la plus grosse planète du système solaire ?/Which is the largest planet?/ما أكبر كوكب في المجموعة الشمسية؟;Jupiter/Jupiter/المشتري;Saturne/Saturn/زحل;Neptune/Neptune/نبتون;La Terre/Earth/الأرض
3;Quelle planète est surnommée la rouge ?/Which one is the red planet?/ما الكوكب الأحمر؟;Mars/Mars/المريخ;Vénus/Venus/الزهرة;Mercure/Mercury/عطارد;Uranus/Uranus/أورانوس
3;Qui a marché le premier sur la Lune ?/Who first walked on the Moon?/من أول من مشى على القمر؟;Neil Armstrong/Neil Armstrong/نيل أرمسترونغ;Youri Gagarine/Yuri Gagarin/يوري غاغارين;Buzz Aldrin/Buzz Aldrin/باز ألدرين;Thomas Pesquet/Thomas Pesquet/توما بيسكيه
3;Combien de planètes dans le système solaire ?/How many planets in the solar system?/كم كوكبا في المجموعة الشمسية؟;8;9;7;12
3;Qu’est-ce que le Soleil ?/What is the Sun?/ما هي الشمس؟;Une étoile/A star/نجم;Une planète/A planet/كوكب;Une comète/A comet/مذنب;Une lune/A moon/قمر
3;Quelle planète a les anneaux les plus visibles ?/Which planet has the most visible rings?/أي كوكب حلقاته الأوضح؟;Saturne/Saturn/زحل;Mars/Mars/المريخ;Mercure/Mercury/عطارد;La Terre/Earth/الأرض
3;En quelle année l’homme a-t-il marché sur la Lune ?/In what year did humans land on the Moon?/في أي سنة وصل الإنسان إلى القمر؟;1969;1959;1975;1981
3;Combien de temps met la lumière du Soleil pour nous atteindre ?/How long does sunlight take to reach us?/كم يستغرق ضوء الشمس ليصل إلينا؟;8 minutes/8 minutes/8 دقائق;1 seconde/1 second/ثانية;1 heure/1 hour/ساعة;1 jour/1 day/يوم
3;Comment s’appelle notre galaxie ?/What is our galaxy called?/ما اسم مجرتنا؟;La Voie lactée/The Milky Way/درب التبانة;Andromède/Andromeda/أندروميدا;Orion/Orion/الجبار;Le Sombrero/The Sombrero/السومبريرو
4;Combien d’os a un adulte ?/How many bones does an adult have?/كم عظمة في جسم البالغ؟;206;156;312;98
4;Quel est le plus grand organe du corps ?/What is the largest organ?/ما أكبر عضو في الجسم؟;La peau/The skin/الجلد;Le foie/The liver/الكبد;Le cerveau/The brain/الدماغ;Le cœur/The heart/القلب
4;Combien de dents a un adulte, sagesse comprise ?/How many teeth does an adult have, wisdom teeth included?/كم سنا للبالغ مع ضرس العقل؟;32;28;24;36
4;Où est le plus petit os ?/Where is the smallest bone?/أين توجد أصغر عظمة؟;Dans l’oreille/In the ear/في الأذن;Dans le nez/In the nose/في الأنف;Dans l’orteil/In the toe/في إصبع القدم;Dans la main/In the hand/في اليد
4;Que pompe le cœur ?/What does the heart pump?/ماذا يضخ القلب؟;Du sang/Blood/الدم;De l’air/Air/الهواء;De l’eau/Water/الماء;De la lymphe/Lymph/اللمف
4;Combien de sens classe-t-on d’habitude ?/How many senses do we usually count?/كم عدد الحواس المعروفة؟;5;4;7;3
4;Quel os est le plus long ?/Which bone is the longest?/ما أطول عظمة؟;Le fémur/The femur/عظم الفخذ;Le tibia/The shin bone/عظم الساق;L’humérus/The humerus/عظم العضد;La clavicule/The collarbone/الترقوة
4;Avec quoi respire-t-on ?/What do we breathe with?/بماذا نتنفس؟;Les poumons/Lungs/الرئتان;Les reins/Kidneys/الكليتان;Le foie/The liver/الكبد;L’estomac/The stomach/المعدة
5;Combien de joueurs par équipe au foot, sur le terrain ?/How many players per football team on the pitch?/كم لاعبا في فريق كرة القدم على الملعب؟;11;10;12;9
5;Tous les combien d’années ont lieu les Jeux d’été ?/How often are the Summer Olympics held?/كل كم سنة تقام الألعاب الصيفية؟;4 ans/4 years/4 سنوات;2 ans/2 years/سنتان;5 ans/5 years/5 سنوات;3 ans/3 years/3 سنوات
5;Combien de points vaut un tir à trois points ?/How many points is a three-pointer worth?/كم نقطة للرمية الثلاثية؟;3;2;1;4
5;Dans quel sport fait-on un smash et un ace ?/Which sport has aces and smashes?/في أي رياضة نجد الإرسال الساحق؟;Le tennis/Tennis/التنس;Le judo/Judo/الجودو;La natation/Swimming/السباحة;L’aviron/Rowing/التجديف
5;Quelle distance fait un marathon ?/How long is a marathon?/كم طول الماراثون؟;42,195 km;40 km;50 km;35,5 km
5;Combien d’anneaux sur le drapeau olympique ?/How many rings on the Olympic flag?/كم حلقة في العلم الأولمبي؟;5;4;6;7
5;Quelle couleur de ceinture est la plus haute pour débuter un dan au judo ?/Which judo belt comes with the first dan?/ما لون حزام الدان الأول في الجودو؟;Noire/Black/أسود;Marron/Brown/بني;Bleue/Blue/أزرق;Verte/Green/أخضر
5;Quel pays a gagné la Coupe du monde 2018 ?/Who won the 2018 World Cup?/من فاز بكأس العالم 2018؟;La France/France/فرنسا;La Croatie/Croatia/كرواتيا;Le Brésil/Brazil/البرازيل;L’Allemagne/Germany/ألمانيا
5;Quel pays a gagné la Coupe du monde 2022 ?/Who won the 2022 World Cup?/من فاز بكأس العالم 2022؟;L’Argentine/Argentina/الأرجنتين;La France/France/فرنسا;Le Maroc/Morocco/المغرب;L’Espagne/Spain/إسبانيا
6;Qui a breveté le téléphone en 1876 ?/Who patented the telephone in 1876?/من سجل براءة الهاتف عام 1876؟;Alexander Graham Bell/Alexander Graham Bell/ألكسندر غراهام بيل;Thomas Edison/Thomas Edison/توماس إديسون;Nikola Tesla/Nikola Tesla/نيكولا تسلا;Steve Jobs/Steve Jobs/ستيف جوبز
6;Où a-t-on inventé le papier ?/Where was paper invented?/أين اخترع الورق؟;En Chine/China/الصين;En Égypte/Egypt/مصر;En Grèce/Greece/اليونان;En Inde/India/الهند
6;Que mesure un baromètre ?/What does a barometer measure?/ماذا يقيس البارومتر؟;La pression de l’air/Air pressure/ضغط الهواء;La température/Temperature/الحرارة;Le vent/Wind/الريح;Le bruit/Noise/الضجيج
6;Qui a peint la Joconde ?/Who painted the Mona Lisa?/من رسم الموناليزا؟;Léonard de Vinci/Leonardo da Vinci/ليوناردو دا فينشي;Picasso/Picasso/بيكاسو;Van Gogh/Van Gogh/فان غوخ;Michel-Ange/Michelangelo/ميكيلانجيلو
6;Que veut dire Wi-Fi sur un téléphone ?/What does Wi-Fi give your phone?/ماذا يقدم الواي فاي لهاتفك؟;Une connexion sans fil/A wireless connection/اتصالا لاسلكيا;De la batterie/Battery/شحنا;Un écran plus clair/A brighter screen/شاشة أوضح;Plus de mémoire/More memory/ذاكرة أكبر
6;En quelle année est sorti le premier iPhone ?/What year did the first iPhone come out?/في أي سنة صدر أول آيفون؟;2007;2001;2010;2004
6;Quel objet indique le nord ?/Which object points north?/أي أداة تشير إلى الشمال؟;La boussole/A compass/البوصلة;Le sextant/A sextant/السدس;La loupe/A magnifying glass/العدسة;Le niveau/A spirit level/ميزان الماء
6;Qui a dirigé le premier vol motorisé en 1903 ?/Who made the first powered flight in 1903?/من قام بأول طيران بمحرك عام 1903؟;Les frères Wright/The Wright brothers/الأخوان رايت;Les frères Montgolfier/The Montgolfier brothers/الأخوان مونغولفييه;Louis Blériot/Louis Blériot/لوي بليريو;Léonard de Vinci/Leonardo da Vinci/دا فينشي
7;En quelle année l’Algérie est-elle devenue indépendante ?/In what year did Algeria become independent?/في أي سنة استقلت الجزائر؟;1962;1954;1958;1972
7;Combien de wilayas compte l’Algérie depuis 2019 et jusqu’en 2025 ?/How many wilayas did Algeria have from 2019 to 2025?/كم ولاية كانت في الجزائر بين 2019 و2025؟;58;48;52;69
7;Quelle ville est surnommée la ville des ponts ?/Which city is the city of bridges?/أي مدينة تلقب بمدينة الجسور المعلقة؟;Constantine/Constantine/قسنطينة;Oran/Oran/وهران;Annaba/Annaba/عنابة;Tlemcen/Tlemcen/تلمسان
7;Quel est le point culminant de l’Algérie ?/What is Algeria’s highest point?/ما أعلى قمة في الجزائر؟;Le mont Tahat/Mount Tahat/جبل تاهات;Le Djurdjura/Djurdjura/جرجرة;Le Chélia/Chelia/شيليا;L’Assekrem/Assekrem/الأسكرام
7;Quelle ville est surnommée El Bahia ?/Which city is called El Bahia?/أي مدينة تلقب بالباهية؟;Oran/Oran/وهران;Alger/Algiers/الجزائر;Béjaïa/Béjaïa/بجاية;Sétif/Sétif/سطيف
7;Quel parc saharien est célèbre pour ses peintures rupestres ?/Which Saharan park is famous for rock art?/أي حظيرة صحراوية تشتهر بالرسوم الصخرية؟;Le Tassili n’Ajjer/Tassili n’Ajjer/طاسيلي ناجر;Le Djurdjura/Djurdjura/جرجرة;Chréa/Chréa/الشريعة;Gouraya/Gouraya/قوراية
7;Quel animal est le symbole de l’équipe nationale de foot ?/Which animal gives the national team its nickname?/ما الحيوان الذي يلقب به المنتخب الوطني؟;Le fennec/The fennec fox/ثعلب الصحراء;L’aigle/The eagle/النسر;Le chameau/The camel/الجمل;Le lion/The lion/الأسد
7;Quelles ruines romaines sont près de Batna ?/Which Roman ruins are near Batna?/أي آثار رومانية تقع قرب باتنة؟;Timgad/Timgad/تيمقاد;Tipaza/Tipaza/تيبازة;Djémila/Djémila/جميلة;Hippone/Hippo/هيبون
7;Quelles couleurs a le drapeau algérien ?/What colours are on the Algerian flag?/ما ألوان العلم الجزائري؟;Vert, blanc, rouge/Green, white, red/أخضر وأبيض وأحمر;Vert, blanc, noir/Green, white, black/أخضر وأبيض وأسود;Bleu, blanc, rouge/Blue, white, red/أزرق وأبيض وأحمر;Vert, jaune, rouge/Green, yellow, red/أخضر وأصفر وأحمر
8;Quel métier fait Mario ?/What is Mario’s job?/ما مهنة ماريو؟;Plombier/Plumber/سباك;Pompier/Firefighter/إطفائي;Cuisinier/Cook/طباخ;Pilote/Pilot/طيار
8;De quoi se méfie Pac-Man ?/What does Pac-Man run from?/ممن يهرب باك مان؟;Des fantômes/Ghosts/الأشباح;Des robots/Robots/الروبوتات;Des dragons/Dragons/التنانين;Des zombies/Zombies/الزومبي
8;Combien de cases a un échiquier ?/How many squares on a chessboard?/كم مربعا في رقعة الشطرنج؟;64;81;100;49
8;Dans quel jeu empile-t-on des blocs qui tombent ?/In which game do you stack falling blocks?/في أي لعبة نرتب قطعا ساقطة؟;Tetris/Tetris/تتريس;Pong/Pong/بونغ;Snake/Snake/الثعبان;Pac-Man/Pac-Man/باك مان
8;De quelle couleur est Sonic ?/What colour is Sonic?/ما لون سونيك؟;Bleu/Blue/أزرق;Rouge/Red/أحمر;Vert/Green/أخضر;Jaune/Yellow/أصفر
8;Aux échecs, quelle pièce saute par-dessus les autres ?/Which chess piece jumps over others?/أي قطعة شطرنج تقفز فوق غيرها؟;Le cavalier/The knight/الحصان;La tour/The rook/القلعة;Le fou/The bishop/الفيل;La dame/The queen/الوزير
8;Combien de cartes dans un jeu classique sans joker ?/How many cards in a deck without jokers?/كم ورقة في اللعب الكلاسيكي بلا جوكر؟;52;54;48;40
8;Avec quoi construit-on dans Minecraft ?/What do you build with in Minecraft?/بماذا نبني في ماينكرافت؟;Des blocs/Blocks/المكعبات;Des billes/Marbles/الكريات;Des cartes/Cards/البطاقات;Des clous/Nails/المسامير
8;Combien de points totalisent les faces opposées d’un dé ?/What do opposite sides of a die add up to?/كم مجموع وجهين متقابلين في النرد؟;7;6;8;9
9;Combien de couleurs cite-t-on dans l’arc-en-ciel ?/How many colours do we name in a rainbow?/كم لونا في قوس قزح؟;7;6;8;5
9;Quel mois n’a parfois que 28 jours ?/Which month sometimes has only 28 days?/أي شهر يكون أحيانا 28 يوما؟;Février/February/فبراير;Avril/April/أبريل;Juin/June/يونيو;Novembre/November/نوفمبر
9;Combien de minutes dans une journée ?/How many minutes in a day?/كم دقيقة في اليوم؟;1440;1240;3600;2400
9;Quel métal est liquide à température ambiante ?/Which metal is liquid at room temperature?/أي معدن سائل في حرارة الغرفة؟;Le mercure/Mercury/الزئبق;Le fer/Iron/الحديد;Le cuivre/Copper/النحاس;L’or/Gold/الذهب
9;Quelle langue a le plus de locuteurs de naissance ?/Which language has the most native speakers?/أي لغة لها أكبر عدد من الناطقين الأصليين؟;Le mandarin/Mandarin/الماندرين;L’anglais/English/الإنجليزية;L’espagnol/Spanish/الإسبانية;Le français/French/الفرنسية
9;Combien font 7 fois 8 ?/What is 7 times 8?/كم 7 ضرب 8؟;56;54;63;48
9;Quel gaz respirons-nous le plus ?/What gas is most of the air?/ما الغاز الأكثر في الهواء؟;L’azote/Nitrogen/النيتروجين;L’oxygène/Oxygen/الأكسجين;L’hydrogène/Hydrogen/الهيدروجين;Le CO2/CO2/ثاني أكسيد الكربون
9;Combien de cordes a une guitare classique ?/How many strings on a classical guitar?/كم وترا في الغيتار الكلاسيكي؟;6;4;5;8
9;Quelle forme a six côtés ?/Which shape has six sides?/أي شكل له ستة أضلاع؟;L’hexagone/A hexagon/السداسي;Le pentagone/A pentagon/الخماسي;L’octogone/An octagon/الثماني;Le trapèze/A trapezium/شبه المنحرف
9;Le diamant est fait de…/Diamond is made of…/الألماس مصنوع من…;carbone/carbon/الكربون;verre/glass/الزجاج;fer/iron/الحديد;glace/ice/الجليد
`.trim().split('\n');
export const QUESTIONS: Question[] = Q.map(l => { const p = l.split(';'), t = (s: string) => { const x = s.split('/'); return (x.length === 3 ? x : [s, s, s]) as T3; }; return { th: +p[0], q: t(p[1]), r: p.slice(2, 6).map(t) }; });
