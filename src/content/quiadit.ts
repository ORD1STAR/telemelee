import type { T3 } from '../shared/types.ts';
export const DROLES: T3[] = `
La pire excuse pour arriver en retard|The worst excuse for being late|أسوأ عذر للتأخر
Ce que pense un pigeon en te regardant|What a pigeon thinks when it looks at you|بماذا تفكر الحمامة عندما تنظر إليك
Le nom de ton futur restaurant raté|The name of your future failed restaurant|اسم مطعمك الفاشل في المستقبل
Un super-pouvoir totalement inutile|A completely useless superpower|قدرة خارقة بلا أي فائدة
La première chose à faire si on devient invisible|The first thing to do if you become invisible|أول ما تفعله إذا أصبحت غير مرئي
Le titre de ton autobiographie|The title of your autobiography|عنوان سيرتك الذاتية
Ce qu’il ne faut jamais dire à un dentiste|What you should never say to a dentist|ما لا يجب قوله لطبيب الأسنان أبدا
Une nouvelle loi absurde|A silly new law|قانون جديد سخيف
Ton dernier mot avant l’invasion des poules|Your last words before the chicken invasion|كلماتك الأخيرة قبل غزو الدجاج
Le parfum de glace que personne ne veut|The ice cream flavour nobody wants|نكهة المثلجات التي لا يريدها أحد
Ce qu’il y a vraiment sous ton lit|What is really under your bed|ما يوجد حقا تحت سريرك
Une raison de réveiller quelqu’un à 4 h du matin|A reason to wake someone at 4 am|سبب لإيقاظ أحد في الرابعة فجرا
Le pire cadeau d’anniversaire|The worst birthday present|أسوأ هدية عيد ميلاد
Ce que dit ton frigo quand tu dors|What your fridge says while you sleep|ماذا تقول ثلاجتك وأنت نائم
Un sport olympique à inventer|An Olympic sport to invent|رياضة أولمبية جديدة
Le nom d’un chat très sérieux|The name of a very serious cat|اسم قطة جادة جدا
Ce que tu ferais avec cent chèvres|What you would do with a hundred goats|ماذا تفعل بمئة عنزة
La phrase à crier en entrant dans un ascenseur|What to shout when entering a lift|ماذا تصرخ عند دخول المصعد
Le métier le plus inutile|The most useless job|أكثر مهنة بلا فائدة
Ce qu’un extraterrestre demanderait en premier|The first thing an alien would ask|أول سؤال يطرحه كائن فضائي
Le mot de passe d’un roi|A king’s password|كلمة سر الملك
La pire chanson pour un mariage|The worst song for a wedding|أسوأ أغنية لحفل زفاف
Ce qu’il faut emporter sur une île avec Tonton Télé|What to bring on an island with Uncle Telly|ماذا تأخذ إلى جزيرة مع العم تلفاز
Une règle pour mieux vivre avec sa famille|A rule for living with your family|قاعدة للعيش مع العائلة
Ce que tu dirais à ton téléphone s’il avait des sentiments|What you’d say to your phone if it had feelings|ماذا تقول لهاتفك لو كانت له مشاعر
`.trim().split('\n').map(l => l.split('|') as T3);
export const REP_ROBOT = ['Un grille-pain', 'Bip bip', 'Demande à ma batterie', 'Trois chèvres et un tapis', 'Erreur 404', 'Je préfère les vis', 'Du beurre, beaucoup', 'Ma tante Radiateur', 'Un lundi', '0110 1001'];
