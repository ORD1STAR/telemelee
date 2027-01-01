// Dessin menteur. Chaque paire : le mot du groupe, puis le mot presque pareil de l'intrus.
const B = `
chat|cat|قطة/tigre|tiger|نمر
soleil|sun|شمس/lune|moon|قمر
maison|house|بيت/château|castle|قلعة
voiture|car|سيارة/camion|truck|شاحنة
bateau|boat|قارب/sous-marin|submarine|غواصة
poisson|fish|سمكة/requin|shark|قرش
arbre|tree|شجرة/cactus|cactus|صبار
fleur|flower|زهرة/champignon|mushroom|فطر
pizza|pizza|بيتزا/tarte|pie|فطيرة محلاة
banane|banana|موزة/concombre|cucumber|خيارة
pomme|apple|تفاحة/cerise|cherry|كرزة
chapeau|hat|قبعة/casque|helmet|خوذة
lunettes|glasses|نظارات/jumelles|binoculars|منظار
montre|watch|ساعة يد/horloge|clock|ساعة حائط
parapluie|umbrella|مظلة/parachute|parachute|مظلة هبوط
avion|plane|طائرة/fusée|rocket|صاروخ
vélo|bicycle|دراجة/moto|motorbike|دراجة نارية
chien|dog|كلب/loup|wolf|ذئب
lapin|rabbit|أرنب/kangourou|kangaroo|كنغر
éléphant|elephant|فيل/mammouth|mammoth|ماموث
serpent|snake|ثعبان/ver de terre|earthworm|دودة
escargot|snail|حلزون/tortue|turtle|سلحفاة
papillon|butterfly|فراشة/oiseau|bird|عصفور
araignée|spider|عنكبوت/crabe|crab|سلطعون
abeille|bee|نحلة/mouche|fly|ذبابة
chameau|camel|جمل/cheval|horse|حصان
vache|cow|بقرة/chèvre|goat|عنزة
mouton|sheep|خروف/nuage|cloud|غيمة
canard|duck|بطة/cygne|swan|بجعة
pingouin|penguin|بطريق/hibou|owl|بومة
grenouille|frog|ضفدع/crocodile|crocodile|تمساح
dinosaure|dinosaur|ديناصور/dragon|dragon|تنين
fantôme|ghost|شبح/drap|bed sheet|ملاءة
robot|robot|روبوت/grille-pain|toaster|محمصة
pirate|pirate|قرصان/capitaine|captain|قبطان
roi|king|ملك/clown|clown|مهرج
sirène|mermaid|حورية البحر/dauphin|dolphin|دلفين
bonhomme de neige|snowman|رجل الثلج/fantôme|ghost|شبح
montagne|mountain|جبل/volcan|volcano|بركان
plage|beach|شاطئ/désert|desert|صحراء
île|island|جزيرة/oasis|oasis|واحة
pont|bridge|جسر/arc-en-ciel|rainbow|قوس قزح
phare|lighthouse|منارة/bougie|candle|شمعة
tour Eiffel|Eiffel Tower|برج إيفل/grue|crane|رافعة
pyramide|pyramid|هرم/tente|tent|خيمة
échelle|ladder|سلم/rails|train tracks|سكة
clé|key|مفتاح/cadenas|padlock|قفل
marteau|hammer|مطرقة/hache|axe|فأس
ciseaux|scissors|مقص/pince|pliers|كماشة
épée|sword|سيف/couteau|knife|سكين
fourchette|fork|شوكة/râteau|rake|مشط الحديقة
cuillère|spoon|ملعقة/loupe|magnifying glass|عدسة مكبرة
tasse|cup|فنجان/seau|bucket|دلو
théière|teapot|إبريق شاي/arrosoir|watering can|مرشة
bouteille|bottle|زجاجة/vase|vase|مزهرية
glace|ice cream|مثلجات/torche|torch|شعلة
gâteau|cake|كعكة/tambour|drum|طبل
croissant|croissant|كرواسون/lune|moon|قمر
œuf|egg|بيضة/ballon de rugby|rugby ball|كرة الرغبي
fromage|cheese|جبن/éponge|sponge|إسفنجة
pain|bread|خبز/bûche|log|جذع شجرة
couscous|couscous|كسكس/tajine|tajine|طاجين
hamburger|hamburger|هامبرغر/sandwich|sandwich|شطيرة
frites|chips|بطاطا مقلية/crayons|pencils|أقلام
sucette|lollipop|مصاصة/ballon|balloon|بالون
carotte|carrot|جزرة/piment|chilli|فلفل حار
pastèque|watermelon|بطيخ/orange|orange|برتقالة
ananas|pineapple|أناناس/grenade|pomegranate|رمانة
raisin|grapes|عنب/ballons|balloons|بالونات
citron|lemon|ليمونة/kiwi|kiwi|كيوي
téléphone|phone|هاتف/télécommande|remote control|جهاز تحكم
télévision|television|تلفاز/micro-ondes|microwave|ميكروويف
ordinateur|computer|حاسوب/livre|book|كتاب
lampe|lamp|مصباح/champignon|mushroom|فطر
chaise|chair|كرسي/table|table|طاولة
lit|bed|سرير/canapé|sofa|أريكة
porte|door|باب/fenêtre|window|نافذة
baignoire|bathtub|حوض استحمام/barque|rowing boat|زورق
brosse à dents|toothbrush|فرشاة أسنان/peigne|comb|مشط
savon|soap|صابون/brique|brick|طوبة
chaussure|shoe|حذاء/botte|boot|جزمة
chaussette|sock|جورب/gant|glove|قفاز
pantalon|trousers|سروال/short|shorts|سروال قصير
robe|dress|فستان/cloche|bell|جرس
cravate|tie|ربطة عنق/écharpe|scarf|وشاح
bague|ring|خاتم/donut|doughnut|دونات
couronne|crown|تاج/clôture|fence|سياج
guitare|guitar|غيتار/violon|violin|كمان
piano|piano|بيانو/zèbre|zebra|حمار وحشي
trompette|trumpet|بوق/entonnoir|funnel|قمع
ballon de foot|football|كرة قدم/globe terrestre|globe|مجسم الأرض
raquette|racket|مضرب/poêle|frying pan|مقلاة
skateboard|skateboard|لوح تزلج/planche de surf|surfboard|لوح ركوب الأمواج
cerf-volant|kite|طائرة ورقية/raie|stingray|سمكة الراي
toboggan|slide|زحليقة/escalier|stairs|درج
balançoire|swing|أرجوحة/trapèze|trapeze|أرجوحة السيرك
train|train|قطار/bus|bus|حافلة
ambulance|ambulance|سيارة إسعاف/camion de pompiers|fire engine|شاحنة إطفاء
tracteur|tractor|جرار/tank|tank|دبابة
hélicoptère|helicopter|مروحية/libellule|dragonfly|يعسوب
montgolfière|hot-air balloon|منطاد/ampoule|light bulb|مصباح كهربائي
feu de camp|campfire|نار مخيم/bougie|candle|شمعة
étoile|star|نجمة/étoile de mer|starfish|نجم البحر
éclair|lightning|برق/serpent|snake|ثعبان
pluie|rain|مطر/douche|shower|دش
flocon|snowflake|ندفة ثلج/toile d'araignée|spider web|شبكة عنكبوت
cœur|heart|قلب/fraise|strawberry|فراولة
œil|eye|عين/planète|planet|كوكب
main|hand|يد/gant|glove|قفاز
pied|foot|قدم/chaussette|sock|جورب
dent|tooth|سن/fantôme|ghost|شبح
moustache|moustache|شارب/banane|banana|موزة
squelette|skeleton|هيكل عظمي/arête|fishbone|حسك السمك
cerveau|brain|دماغ/noix|walnut|جوزة
bébé|baby|رضيع/vieux monsieur|old man|رجل مسن
policier|police officer|شرطي/soldat|soldier|جندي
cuisinier|cook|طباخ/magicien|magician|ساحر
astronaute|astronaut|رائد فضاء/plongeur|diver|غواص
pêcheur|fisherman|صياد سمك/golfeur|golfer|لاعب غولف
danseuse|dancer|راقصة/patineuse|ice skater|متزلجة
footballeur|footballer|لاعب كرة قدم/gardien de but|goalkeeper|حارس مرمى
cow-boy|cowboy|راعي بقر/chevalier|knight|فارس
momie|mummy|مومياء/rouleau de papier|toilet roll|لفة ورق
sorcière|witch|ساحرة/balai|broom|مكنسة
vampire|vampire|مصاص دماء/chauve-souris|bat|خفاش
tapis volant|flying carpet|بساط طائر/serviette|towel|منشفة
lampe d'Aladin|Aladdin's lamp|مصباح علاء الدين/théière|teapot|إبريق شاي
coffre au trésor|treasure chest|صندوق كنز/valise|suitcase|حقيبة سفر
carte au trésor|treasure map|خريطة كنز/lettre|letter|رسالة
drapeau|flag|علم/serviette de plage|beach towel|منشفة شاطئ
panneau stop|stop sign|إشارة قف/feu rouge|traffic light|إشارة ضوئية
poubelle|bin|سلة مهملات/panier de basket|basketball hoop|سلة كرة السلة
cage|cage|قفص/prison|prison|سجن
nid|nest|عش/chapeau de paille|straw hat|قبعة قش
niche|kennel|بيت الكلب/boîte aux lettres|letterbox|صندوق بريد
aquarium|aquarium|حوض أسماك/machine à laver|washing machine|غسالة
ventilateur|fan|مروحة/hélice|propeller|مروحة دافعة
aspirateur|vacuum cleaner|مكنسة كهربائية/éléphant|elephant|فيل
bouilloire|kettle|غلاية/arrosoir|watering can|مرشة
fer à repasser|iron|مكواة/bateau|boat|قارب
sèche-cheveux|hairdryer|مجفف شعر/pistolet|toy gun|مسدس لعبة
appareil photo|camera|كاميرا/radio|radio|مذياع
casque audio|headphones|سماعات/serre-tête|hairband|طوق شعر
microphone|microphone|ميكروفون/glace|ice cream|مثلجات
ballon|balloon|بالون/montgolfière|hot-air balloon|منطاد
cadeau|present|هدية/dé|dice|نرد
sapin|fir tree|شجرة تنوب/flèche|arrow|سهم
palmier|palm tree|نخلة/parasol|beach umbrella|مظلة شاطئ
feuille|leaf|ورقة شجر/plume|feather|ريشة
rose|rose|وردة/tournesol|sunflower|عباد الشمس
fourmi|ant|نملة/araignée|spider|عنكبوت
coccinelle|ladybird|دعسوقة/tortue|turtle|سلحفاة
pieuvre|octopus|أخطبوط/méduse|jellyfish|قنديل البحر
baleine|whale|حوت/sous-marin|submarine|غواصة
hérisson|hedgehog|قنفذ/cactus|cactus|صبار
souris|mouse|فأر/rat|rat|جرذ
ours|bear|دب/panda|panda|باندا
lion|lion|أسد/tournesol|sunflower|عباد الشمس
girafe|giraffe|زرافة/autruche|ostrich|نعامة
singe|monkey|قرد/gorille|gorilla|غوريلا
cochon|pig|خنزير/hippopotame|hippopotamus|فرس النهر
cheval|horse|حصان/licorne|unicorn|وحيد القرن
coq|rooster|ديك/paon|peacock|طاووس
chauve-souris|bat|خفاش/papillon|butterfly|فراشة
crevette|prawn|جمبري/scorpion|scorpion|عقرب
sardine|sardine|سردينة/baleine|whale|حوت
ruche|beehive|خلية نحل/ananas|pineapple|أناناس
igloo|igloo|كوخ ثلجي/casque de chantier|hard hat|خوذة بناء
moulin|windmill|طاحونة هواء/ventilateur|fan|مروحة
puits|well|بئر/cheminée|chimney|مدخنة
usine|factory|مصنع/paquebot|liner|باخرة
mosquée|mosque|مسجد/phare|lighthouse|منارة
stade|stadium|ملعب/piscine|swimming pool|مسبح
école|school|مدرسة/gare|train station|محطة قطار
cirque|circus|سيرك/tente|tent|خيمة
labyrinthe|maze|متاهة/empreinte digitale|fingerprint|بصمة
échiquier|chessboard|رقعة شطرنج/gaufre|waffle|وافل
domino|domino|دومينو/brique|brick|طوبة
dé|dice|نرد/glaçon|ice cube|مكعب ثلج
puzzle|jigsaw|أحجية/nuage|cloud|غيمة
fléchettes|darts|سهام/cible|target|هدف
trampoline|trampoline|ترامبولين/tambour|drum|طبل
haltère|dumbbell|أثقال/os|bone|عظمة
roue|wheel|عجلة/pizza|pizza|بيتزا
ressort|spring|نابض/tire-bouchon|corkscrew|مفتاح لولبي
aimant|magnet|مغناطيس/fer à cheval|horseshoe|حدوة حصان
ancre|anchor|مرساة/hameçon|fish hook|صنارة
balance|scales|ميزان/balançoire|seesaw|أرجوحة
télescope|telescope|تلسكوب/canon|cannon|مدفع
parachutiste|parachutist|مظلي/méduse|jellyfish|قنديل البحر
accordéon|accordion|أكورديون/radiateur|radiator|مدفأة
harpe|harp|قيثارة/toile d'araignée|spider web|شبكة عنكبوت
tapis|rug|سجادة/drapeau|flag|علم
oreiller|pillow|وسادة/nuage|cloud|غيمة
réveil|alarm clock|منبه/souris|mouse|فأر
enveloppe|envelope|ظرف/sac à main|handbag|حقيبة يد
stylo|pen|قلم/fusée|rocket|صاروخ
livre|book|كتاب/porte|door|باب
trombone|paper clip|مشبك ورق/escargot|snail|حلزون
bouton|button|زر/pizza|pizza|بيتزا
tornade|tornado|إعصار/glace|ice cream|مثلجات
vague|wave|موجة/colline|hill|تل
cascade|waterfall|شلال/rideau|curtain|ستارة
soucoupe volante|flying saucer|طبق طائر/chapeau|hat|قبعة
extraterrestre|alien|كائن فضائي/mante religieuse|praying mantis|فرس النبي
comète|comet|مذنب/têtard|tadpole|شرغوف
`.trim().split('\n').map(l => l.split('/').map(m => m.split('|') as [string, string, string]) as [[string, string, string], [string, string, string]]);
export const PAIRES = B;
