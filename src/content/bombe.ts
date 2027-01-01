import type { T3 } from '../shared/types.ts';
export const THEMES_BOMBE: T3[] = `
Des choses qui volent|Things that fly|أشياء تطير
Dans une cuisine|In a kitchen|في المطبخ
Des prénoms en A|First names starting with A|أسماء تبدأ بحرف الألف
Des excuses pour être en retard|Excuses for being late|أعذار للتأخر
Des animaux à quatre pattes|Four-legged animals|حيوانات بأربع أرجل
Ce qu’on trouve à la plage|Things at the beach|أشياء على الشاطئ
Des marques de voitures|Car brands|ماركات سيارات
Des capitales|Capital cities|عواصم
Ce qui fait du bruit|Noisy things|أشياء تصدر ضجيجا
Des métiers|Jobs|مهن
Des choses rouges|Red things|أشياء حمراء
Des desserts|Desserts|حلويات
Dans un sac à dos|In a backpack|في حقيبة الظهر
Des sports|Sports|رياضات
Des choses qui piquent|Things that sting|أشياء تلسع أو توخز
Ce qui se casse facilement|Things that break easily|أشياء تنكسر بسهولة
Des fruits|Fruits|فواكه
Des pays en A|Countries starting with A|بلدان تبدأ بحرف الألف
Des applications|Apps|تطبيقات
Ce qu’on perd tout le temps|Things we always lose|أشياء نضيعها دائما
Des super-pouvoirs|Superpowers|قدرات خارقة
Des instruments|Instruments|آلات موسيقية
Ce qui sent mauvais|Smelly things|أشياء رائحتها كريهة
Des personnages de dessins animés|Cartoon characters|شخصيات كرتونية
Des choses froides|Cold things|أشياء باردة
Ce qu’on fait le dimanche|Sunday activities|ما نفعله يوم العطلة
Des légumes|Vegetables|خضروات
Dans un cartable|In a school bag|في المحفظة المدرسية
Des choses rondes|Round things|أشياء مستديرة
Ce qui fait peur la nuit|Scary things at night|أشياء تخيف في الليل
Des films|Films|أفلام
Ce qu’on ne dit pas à un chef|Things you don’t tell your boss|أشياء لا تقال للمدير
Des vêtements|Clothes|ملابس
Des choses qui collent|Sticky things|أشياء لاصقة
Dans une salle de bain|In a bathroom|في الحمام
Des plats algériens|Algerian dishes|أطباق جزائرية
Des villes d’Algérie|Cities in Algeria|مدن جزائرية
Des animaux marins|Sea animals|حيوانات بحرية
Ce qu’on met dans une pizza|Pizza toppings|مكونات البيتزا
Des cadeaux ratés|Terrible presents|هدايا فاشلة
Des choses plus petites qu’un doigt|Things smaller than a finger|أشياء أصغر من الإصبع
Des mots doux|Sweet nicknames|كلمات لطيفة
Ce qu’on fait dans un bus|Things to do on a bus|ما نفعله في الحافلة
Des objets à roulettes|Things on wheels|أشياء بعجلات
Des boissons|Drinks|مشروبات
Ce qu’un chat renverse|Things cats knock over|أشياء تسقطها القطط
Des choses qui brillent|Shiny things|أشياء لامعة
Des bruits d’animaux|Animal noises|أصوات الحيوانات
Ce qu’on dit au téléphone|Things you say on the phone|ما نقوله في الهاتف
Des choses vertes|Green things|أشياء خضراء
Des inventions|Inventions|اختراعات
Ce qui coûte trop cher|Overpriced things|أشياء غالية جدا
Des jeux de société|Board games|ألعاب طاولة
Dans une valise|In a suitcase|في حقيبة السفر
Des raisons de ne pas faire de sport|Reasons to skip sport|أسباب لعدم ممارسة الرياضة
Des épices|Spices|توابل
Des moyens de transport|Means of transport|وسائل نقل
Ce qu’on trouve sous un canapé|Things under a sofa|أشياء تحت الأريكة
Des choses invisibles|Invisible things|أشياء لا تُرى
Des phrases de parents|Things parents say|جمل يقولها الآباء
`.trim().split('\n').map(l => l.split('|') as T3);
