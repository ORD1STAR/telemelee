import type { T3 } from '../shared/types.ts';
/** Images du jeu Photo floue : un sprite du jeu, et son nom. */
export const PHOTOS: [string, T3][] = `tr_sardine|Une sardine|A sardine|سردينة
te_theiere|Une théière|A teapot|إبريق شاي
tr_pigeon|Un pigeon|A pigeon|حمامة
tr_savate|Une savate|A slipper|شبشب
tr_basilic|Un pot de basilic|A basil plant|أصيص حبق
tr_bassine|Une bassine|A basin|حوض ماء
tr_parabole|Une parabole|A satellite dish|صحن هوائي
tr_ressort|Un ressort|A spring|نابض
tr_grill|Un barbecue|A barbecue|مشواة
tr_minou|Un chat en porcelaine|A china cat|قط خزفي
tr_linge|Du linge qui sèche|Drying laundry|غسيل يجف
cup|Une tasse de thé|A cup of tea|فنجان شاي
run_roux|Un chat qui court|A running cat|قط يركض
cat_kahla|Un chat noir|A black cat|قط أسود
pn_miel|Un pion de miel|A honey pawn|قرص عسل
h_mamie|Mamie Cadran|Granny Dial|الجدة كادران
h_fax|L’Inspecteur Fax|Inspector Fax|المفتش فاكس
h_bip|Cousin Bip|Cousin Beep|ابن العم بيب
h_tonton|Tonton Télé|Uncle Telly|العم تلفاز
ic_moutons|Un mouton|A sheep|خروف
ic_reveil|Un réveil|An alarm clock|منبّه
ic_bombe|Une bombe|A bomb|قنبلة
ic_patate|Une patate chaude|A hot potato|بطاطا ساخنة
ic_taupe|Une taupe|A mole|خلد
ic_serpent|Un serpent|A snake|ثعبان
ic_crepes|Une crêpe|A pancake|فطيرة
ic_chaises|Une chaise|A chair|كرسي
ic_coffre|Un coffre|A safe|خزنة
ic_tunnel|Un train|A train|قطار
ic_photo|Un appareil photo|A camera|آلة تصوير
ic_tribunal|Un marteau de juge|A judge’s gavel|مطرقة قاض
ic_statues|Une statue|A statue|تمثال
ic_corde|Une corde|A rope|حبل
ic_oeil|Un œil|An eye|عين
ic_puzzle|Une pièce de puzzle|A puzzle piece|قطعة أحجية
ic_peinture|Un pot de peinture|A paint bucket|سطل دهان
ic_chariots|Un chariot|A shopping cart|عربة
ic_orchestre|Une note de musique|A music note|نوتة موسيقية`.split('\n').map(l => { const p = l.split('|'); return [p[0], [p[1], p[2], p[3]]]; });
