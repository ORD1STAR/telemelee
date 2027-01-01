import type { T3 } from '../shared/types.ts';
const Q = `
Qui a déjà fait semblant de dormir pour éviter de débarrasser ?|Who has pretended to be asleep to avoid clearing the table?|من تظاهر بالنوم كي لا ينظف الطاولة؟
Qui répond « j’arrive » sans avoir quitté son lit ?|Who says “on my way” while still in bed?|من يقول «أنا قادم» وهو ما زال في السرير؟
Qui a mangé la dernière part sans rien dire ?|Who ate the last slice and kept quiet?|من أكل القطعة الأخيرة ولم يخبر أحدا؟
Qui triche le mieux à ce jeu ?|Who is the best cheater tonight?|من أفضل غشاش الليلة؟
Qui survivrait le moins longtemps sans téléphone ?|Who would last the shortest without a phone?|من لن يصمد طويلا بلا هاتف؟
Qui a déjà ri tout seul dans la rue ?|Who has laughed alone in the street?|من ضحك وحده في الشارع؟
Qui garde des sacs plastiques dans un sac plastique ?|Who keeps plastic bags inside a plastic bag?|من يحتفظ بأكياس داخل كيس؟
Qui lit les avis pendant une heure pour acheter une éponge ?|Who reads reviews for an hour to buy a sponge?|من يقرأ التقييمات ساعة كاملة ليشتري إسفنجة؟
Qui a déjà parlé à un animal comme à un collègue ?|Who talks to animals like coworkers?|من يتحدث إلى الحيوانات كأنها زملاء عمل؟
Qui chanterait le plus faux au karaoké ?|Who would sing the worst at karaoke?|من أسوأ صوت في الكاريوكي؟
Qui se perdrait même avec le GPS ?|Who would get lost even with GPS?|من يضيع حتى مع الخريطة؟
Qui a envoyé un message à la mauvaise personne ?|Who has texted the wrong person?|من أرسل رسالة إلى الشخص الخطأ؟
Qui fait le plus de bruit en mangeant des chips ?|Who eats crisps the loudest?|من يصدر أعلى صوت وهو يأكل الشيبس؟
Qui relance toujours la partie « une dernière » ?|Who always says “one last round”?|من يقول دائما «آخر جولة»؟
Qui a déjà caché un objet cassé ?|Who has hidden something they broke?|من أخفى شيئا كسره؟
Qui mettrait le feu à une cuisine en faisant des pâtes ?|Who could burn a kitchen making pasta?|من قد يحرق المطبخ وهو يعد المعكرونة؟
Qui laisse 342 messages non lus ?|Who has 342 unread messages?|من لديه 342 رسالة غير مقروءة؟
Qui raconte toujours la même histoire ?|Who always tells the same story?|من يروي القصة نفسها دائما؟
Qui arriverait en retard à son propre anniversaire ?|Who would be late to their own birthday?|من سيتأخر عن عيد ميلاده؟
Qui pleure devant les dessins animés ?|Who cries at cartoons?|من يبكي أمام الرسوم المتحركة؟
Qui adopterait un pigeon ?|Who would adopt a pigeon?|من قد يتبنى حمامة؟
Qui ferait le pire espion ?|Who would be the worst spy?|من أسوأ جاسوس؟
Qui dit « cinq minutes » et revient une heure après ?|Who says “five minutes” and comes back an hour later?|من يقول «خمس دقائق» ويعود بعد ساعة؟
Qui a déjà applaudi à l’atterrissage ?|Who has clapped when the plane landed?|من صفق عند هبوط الطائرة؟
Qui se battrait avec une imprimante ?|Who would fight a printer?|من قد يتشاجر مع طابعة؟
Qui vole les stylos des autres ?|Who steals other people’s pens?|من يسرق أقلام الآخرين؟
Qui met du sel sans goûter ?|Who adds salt without tasting?|من يضيف الملح قبل أن يتذوق؟
Qui parle pendant les films ?|Who talks during films?|من يتكلم أثناء الفيلم؟
Qui a peur d’un tout petit insecte ?|Who is scared of a tiny bug?|من يخاف من حشرة صغيرة؟
Qui négocierait le prix d’un bonbon ?|Who would haggle over a sweet?|من يفاوض على سعر حبة حلوى؟
Qui a déjà dansé devant un miroir ?|Who has danced in front of a mirror?|من رقص أمام المرآة؟
Qui se vanterait d’avoir gagné au loto des kermesses ?|Who would brag about winning a raffle?|من يتفاخر بربح لعبة يانصيب المدرسة؟
Qui mangerait le même plat toute sa vie ?|Who could eat the same dish forever?|من يأكل الطبق نفسه طوال حياته؟
Qui a un tiroir rempli de câbles inutiles ?|Who has a drawer of useless cables?|من عنده درج مليء بأسلاك بلا فائدة؟
Qui répond à une question par une question ?|Who answers a question with a question?|من يجيب عن السؤال بسؤال؟
Qui oublierait les clés à l’intérieur ?|Who would lock the keys inside?|من ينسى المفاتيح في الداخل؟
Qui a le rire le plus contagieux ?|Who has the most contagious laugh?|من ضحكته الأكثر عدوى؟
Qui saboterait une équipe pour rigoler ?|Who would sabotage the team for a laugh?|من يخرّب الفريق من أجل الضحك؟
Qui a déjà fait croire qu’il savait nager ?|Who has pretended they could swim?|من ادعى أنه يجيد السباحة؟
Qui passerait la frontière avec un fromage caché ?|Who would smuggle a cheese?|من قد يهرّب جبنا في حقيبته؟
Qui regarde la fin avant le début ?|Who reads the ending first?|من يقرأ النهاية قبل البداية؟
Qui fait tomber son téléphone le plus souvent ?|Who drops their phone the most?|من يسقط هاتفه أكثر من غيره؟
Qui prendrait un selfie pendant un tremblement de terre ?|Who would take a selfie in an earthquake?|من قد يلتقط سيلفي أثناء زلزال؟
Qui garde un secret moins de dix minutes ?|Who can’t keep a secret for ten minutes?|من لا يحفظ سرا عشر دقائق؟
Qui danse comme un aspirateur ?|Who dances like a vacuum cleaner?|من يرقص مثل مكنسة كهربائية؟
Qui a déjà dit bonjour à un inconnu par erreur ?|Who has waved at a stranger by mistake?|من حيّا غريبا بالخطأ؟
Qui finirait chef d’un village perdu ?|Who would end up ruling a lost village?|من سينتهي زعيما لقرية مفقودة؟
Qui achèterait n’importe quoi en promotion ?|Who would buy anything on sale?|من يشتري أي شيء في التخفيضات؟
Qui sursaute le plus facilement ?|Who jumps the easiest?|من يفزع بأقل صوت؟
Qui a déjà mangé un truc tombé par terre ?|Who has eaten something off the floor?|من أكل شيئا سقط على الأرض؟
Qui gagnerait un concours de mauvaise foi ?|Who would win a bad-faith contest?|من يفوز بمسابقة العناد؟
Qui donnerait un prénom à sa voiture ?|Who would name their car?|من يعطي سيارته اسما؟
Qui se coucherait à 20 h sans honte ?|Who would go to bed at 8 pm, no shame?|من ينام الثامنة مساء بلا خجل؟
Qui a déjà bloqué un ascenseur ?|Who has jammed a lift?|من عطّل مصعدا؟
Qui prend toujours la plus grosse part ?|Who always takes the biggest share?|من يأخذ دائما أكبر حصة؟
Qui survivrait à une invasion de zombies ?|Who would survive a zombie invasion?|من ينجو من غزو الزومبي؟
Qui ferait le meilleur méchant de film ?|Who would make the best film villain?|من أفضل شرير في فيلم؟
Qui a le plus mauvais goût musical ?|Who has the worst taste in music?|من ذوقه الموسيقي الأسوأ؟
Qui accuserait le chat ?|Who would blame the cat?|من يتهم القطة؟
Qui vient de mentir ce soir ?|Who has already lied tonight?|من كذب هذه الليلة؟
`.trim().split('\n').map(l => l.split('|') as T3);
export const ACCUSATIONS: T3[] = Q;
