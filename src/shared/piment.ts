import type { T3 } from './types.ts';
// Les douze cartes piment. Une carte vaut pour les deux jeux qui suivent l'entracte.
export interface Carte { id: string; nom: T3; txt: T3; ic: string; denonce?: boolean; exclut: string[] }
const COOP = ['serpent', 'fil', 'puzzle', 'echo', 'fuite', 'orchestre', 'corde', 'laby', 'crepes', 'portrait'];
export const PIMENTS: Carte[] = [
  { id: 'faible', ic: 'ic_doigts', nom: ['Main faible', 'Weak hand', 'اليد الضعيفة'], txt: ['Tout se joue avec l’autre main.', 'Play everything with your other hand.', 'العبوا كل شيء باليد الأخرى.'], exclut: [] },
  { id: 'silence', ic: 'ic_quiadit', denonce: true, nom: ['Silence', 'Silence', 'صمت'], txt: ['Le premier qui parle perd un point.', 'The first to speak loses a point.', 'أول من يتكلم يخسر نقطة.'], exclut: ['laby', 'bombe', 'front', 'portrait', 'corde', 'fil', 'coffre', 'dessin', 'tribunal', 'the', 'pacte'] },
  { id: 'bras', ic: 'ic_bonneteau', nom: ['Bras croisés', 'Crossed arms', 'أذرع متشابكة'], txt: ['On joue les bras croisés avec ceux du voisin.', 'Play with your arms linked with your neighbour’s.', 'العبوا وأذرعكم متشابكة مع الجار.'], exclut: ['puzzle', 'bonneteau', 'serveur', 'statues', 'cache', 'front', 'bombe', 'portrait', 'dessin'] },
  { id: 'chaise', ic: 'ic_chaises', nom: ['Chaise tournante', 'Swivel chair', 'الكرسي الدوّار'], txt: ['Chacun joue la couleur de son voisin de droite.', 'Everyone plays the colour of the neighbour on their right.', 'كل واحد يلعب بلون جاره على اليمين.'], exclut: ['bonneteau', 'portrait', 'cache', 'front', 'bombe', 'reveil', 'tribunal', 'coffre', 'fil', 'puzzle', 'serveur', 'statues', 'quiadit', ...COOP] },
  { id: 'tete', ic: 'ic_balltrap', nom: ['Tête mise à prix', 'Bounty', 'مكافأة على الرأس'], txt: ['Battre le meneur rapporte 3 points de plus.', 'Beating the leader earns 3 extra points.', 'هزيمة المتصدر تمنح 3 نقاط إضافية.'], exclut: COOP },
  { id: 'brouillard', ic: 'ic_photo', nom: ['Brouillard', 'Fog', 'ضباب'], txt: ['Les écrans s’assombrissent toutes les dix secondes.', 'Screens go dark every ten seconds.', 'تظلم الشاشات كل عشر ثوان.'], exclut: ['taupe', 'photo', 'laby', 'memory', 'reveil', 'chaises'] },
  { id: 'binomes', ic: 'ic_sumo', nom: ['Binômes', 'Pairs', 'ثنائيات'], txt: ['On joue par deux, une main chacun. Les points se partagent.', 'Play in pairs, one hand each. Points are shared.', 'نلعب اثنين اثنين، بيد واحدة لكل منا. النقاط مشتركة.'], exclut: ['doigts', 'pacte', 'tribunal', 'coffre', 'quiadit', 'dessin', 'the', 'front', 'bombe', 'cache', 'statues', 'serveur', ...COOP] },
  { id: 'opera', ic: 'ic_orchestre', denonce: true, nom: ['Opéra', 'Opera', 'أوبرا'], txt: ['Il est permis de parler, mais seulement en chantant.', 'You may talk, but only by singing.', 'الكلام مسموح، لكن بالغناء فقط.'], exclut: [] },
  { id: 'accelere', ic: 'ic_court', nom: ['Accéléré', 'Fast forward', 'تسريع'], txt: ['Tout va une fois et demie plus vite.', 'Everything runs one and a half times faster.', 'كل شيء أسرع بمرة ونصف.'], exclut: ['serveur', 'quiadit', 'cache', 'bombe', 'front', 'portrait', 'the'] },
  { id: 'envers', ic: 'pw_inversion', nom: ['Monde à l’envers', 'Upside down', 'العالم بالمقلوب'], txt: ['Le dernier marque les points du premier.', 'Last place scores the points of first place.', 'الأخير يأخذ نقاط الأول.'], exclut: COOP },
  { id: 'roi', ic: 'gu_roi', nom: ['Le roi dort', 'The king sleeps', 'الملك نائم'], txt: ['Le meneur joue les yeux fermés pendant dix secondes.', 'The leader plays with eyes closed for ten seconds.', 'المتصدر يلعب مغمض العينين عشر ثوان.'], exclut: ['statues', 'serveur', 'cache', 'front', 'bombe'] },
  { id: 'blanche', ic: 'ic_dessin', nom: ['Carte blanche', 'Blank card', 'ورقة بيضاء'], txt: ['Le dernier invente une règle. Le groupe valide.', 'Last place invents a rule. The group approves.', 'الأخير يخترع قاعدة. والمجموعة توافق.'], exclut: [] },
];
export const PIM: Record<string, Carte> = Object.fromEntries(PIMENTS.map(c => [c.id, c]));

export const MISSIONS: { t: T3; manuel?: boolean }[] = [
  { t: ['Fais perdre deux fois la même personne.', 'Make the same person finish last twice.', 'اجعل الشخص نفسه يخسر مرتين.'] },
  { t: ['Touche le téléphone du même joueur dans trois jeux d’affilée.', 'Touch the same player’s phone in three games in a row.', 'المس هاتف اللاعب نفسه في ثلاث ألعاب متتالية.'], manuel: true },
  { t: ['Fais gagner le dernier du classement, une fois.', 'Help the player in last place win a game.', 'اجعل صاحب المركز الأخير يربح لعبة.'] },
  { t: ['Finis dernier exprès, sans que personne ne t’accuse.', 'Finish last on purpose, without anyone accusing you.', 'كن الأخير عمدا دون أن يتهمك أحد.'] },
  { t: ['Obtiens deux votes contre un innocent au procès.', 'Get two votes against an innocent at the trial.', 'اجمع صوتين ضد بريء في المحاكمة.'] },
  { t: ['Propose un pacte, et trahis-le dans la même partie.', 'Offer a pact, then betray it in the same game.', 'اعرض ميثاقا ثم اخنه في اللعبة نفسها.'], manuel: true },
  { t: ['Choisis un jeu en secret au vote. Le groupe doit voter pour lui.', 'Pick a game in secret at the vote. The group must choose it.', 'اختر لعبة سرا عند التصويت. يجب أن تختارها المجموعة.'] },
  { t: ['Fais utiliser son joker à quelqu’un avant la finale.', 'Get someone to use their joker before the final.', 'اجعل أحدهم يستعمل الجوكر قبل النهائي.'] },
];

export const TITRES: { nom: T3; txt: T3; ic: string }[] = [
  { ic: 'ic_pickpocket', nom: ['Doigts de fée', 'Magic fingers', 'أصابع سحرية'], txt: ['20 pièces volées sans alarme', '20 coins stolen with no alarm', '20 قطعة مسروقة دون إنذار'] },
  { ic: 'ic_doigts', nom: ['Pot de colle', 'Super glue', 'غراء قوي'], txt: ['Dernier à lâcher, trois fois', 'Last to let go, three times', 'آخر من يرفع إصبعه ثلاث مرات'] },
  { ic: 'hand', nom: ['Main baladeuse', 'Wandering hand', 'اليد المتجولة'], txt: ['Le plus souvent chez les autres', 'Most often on other people’s phones', 'الأكثر وجودا على هواتف الآخرين'] },
  { ic: 'ic_pacte', nom: ['Faux frère', 'False friend', 'الأخ المزيف'], txt: ['Cinq pactes trahis', 'Five pacts betrayed', 'خمسة مواثيق مخونة'] },
  { ic: 'ic_patate', nom: ['Paratonnerre', 'Lightning rod', 'مانعة الصواعق'], txt: ['Cinq bombes reçues dans la soirée', 'Five bombs in one evening', 'خمس قنابل في سهرة واحدة'] },
  { ic: 'ic_dessin', nom: ['Picasso', 'Picasso', 'بيكاسو'], txt: ['Jamais reconnu au Dessin menteur', 'Never recognised in Lying Drawing', 'لم يُكشف أبدا في الرسم الكاذب'] },
  { ic: 'ic_tribunal', nom: ['Avocat du diable', 'Devil’s advocate', 'محامي الشيطان'], txt: ['Trois innocents condamnés', 'Three innocents convicted', 'ثلاثة أبرياء مدانين'] },
  { ic: 'ic_reveil', nom: ['Sieste', 'Nap time', 'قيلولة'], txt: ['Dix secondes sans toucher l’écran', 'Ten seconds without touching the screen', 'عشر ثوان دون لمس الشاشة'] },
  { ic: 'pw_fantome', nom: ['Revenant', 'Back from the dead', 'العائد من الموت'], txt: ['Dernier à l’entracte, vainqueur à la fin', 'Last at the interval, winner at the end', 'الأخير في الاستراحة والفائز في النهاية'] },
  { ic: 'ic_crepes', nom: ['Crêpier', 'Pancake chef', 'خبير الفطائر'], txt: ['Dix crêpes retournées d’affilée', 'Ten pancakes flipped in a row', 'عشر فطائر مقلوبة على التوالي'] },
];
