// Avant d'entrer dans un salon : accueil, code, solo, album, atelier, réglages.
import type { T3 } from '../shared/types.ts';
import { CATALOGUE, META } from '../shared/catalog.ts';
import { COULEURS, PAL } from '../shared/colors.ts';
import { MISSIONS, TITRES } from '../shared/piment.ts';
import type { App } from './app.ts';
import { dessineur } from './dessin.ts';

const LANGUES = [['fr', 'Français'], ['en', 'English'], ['ar', 'العربية']] as const;
export function pages(a: App, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = a.g, large = w > h * 1.15; if (large) g.cadre(ctx, 0, 0, w, h, 960, 540); else g.cadre(ctx, 0, 0, w, h, 360, 600, true);
  a.son.musique('theme'); const P: Record<string, () => void> = { accueil: () => (large ? accueilLarge(a) : accueil(a)), entrer: () => colonne(a, large, () => entrer(a)), solo: () => colonne(a, large, () => solo(a)), jeux: () => colonne(a, large, () => entrainement(a)), un: () => colonne(a, large, () => unSeul(a)), album: () => colonne(a, large, () => album(a)) };
  (P[a.page] ?? P.accueil)();
}
/** Sur un écran large, les pages de téléphone tiennent dans une colonne au centre. */
function colonne(a: App, large: boolean, f: () => void) {
  const g = a.g; if (!large) return f(); const k = 540 / 640, c = g.ctx; g.rayons(PAL.moutarde, '#f5a93d'); c.save(); c.translate((960 - 360 * k) / 2, 0); c.scale(k, k); const s = [g.W, g.H, g.X0, g.Y0, g.XW, g.YH, g.ech] as const; g.W = 360; g.H = 640; g.ech = k; const X = s[2], XW = s[4]; g.X0 = 0; g.XW = 360; g.Y0 = s[3] / k; g.YH = s[5] / k; f(); [g.W, g.H, g.X0, g.Y0, g.XW, g.YH, g.ech] = s; void X; void XW; c.restore();
}
const fondChaud = (a: App) => { a.g.rayons(PAL.moutarde, PAL.clementine, 0.5, 0.42); a.g.rideau(); };
export const retour = (a: App, f: () => void) => { const g = a.g, x = g.rtl ? g.W - 58 : 14; g.bouton('retour', x, g.Y0 + 28, 44, 38, g.rtl ? '›' : '‹', { c: PAL.encre, s: 30 }, f); };
export function choixLangue(a: App, x: number, y: number, w: number) { const g = a.g, l = (w - 12) / 3; LANGUES.forEach(([k, n], i) => g.bouton('l-' + k, x + i * (l + 6), y, l, 34, n, { c: a.prefs.lang === k ? PAL.sarcelle : PAL.encre, s: 18, sel: a.prefs.lang === k }, () => a.langue(k))); }

function accueil(a: App) {
  const g = a.g, H = g.H; fondChaud(a); const y = Math.max(0, (H - 640) / 2);
  g.logo('TÉLÉMÊLÉE', 180, 64 + y * 0.5, 32, { m: 340 }); g.titre(['Posez les téléphones. Trahisez.', 'Put the phones down. Betray.', 'ضعوا الهواتف. واخدعوا.'], 180, 102 + y * 0.5, 20, { m: 330, l: 1 });
  g.hote('tonton', 180, 262 + y, { s: 1.9, parle: (g.t - a.pageT) % 6000 < 1600 }); COULEURS.slice(0, 4).forEach((_, i) => g.perso([0, 1, 3, 4][i], 48 + i * 88, 322 + y, { s: 1.15, danse: true, da: i, face: ['content', 'joie', 'malin', 'content'][i] }));
  const b = 338 + y * 1.3; g.bouton('creer', 24, b, 312, 60, ['Ouvrir un salon', 'Open a room', 'افتح صالونا'], { c: PAL.rideau, s: 30 }, () => a.cree(false));
  g.bouton('rejoindre', 24, b + 72, 312, 50, ['Entrer avec un code', 'Join with a code', 'ادخل برمز'], { c: PAL.sarcelle, s: 24 }, () => a.va('entrer'));
  g.bouton('solo', 24, b + 133, 152, 46, ['Jouer seul', 'Play solo', 'العب وحدك'], { c: PAL.plateauC, s: 22 }, () => a.va('solo')); g.bouton('un', 184, b + 133, 152, 46, ['Un seul téléphone', 'Just one phone', 'هاتف واحد'], { c: PAL.bonbon, s: 22 }, () => a.va('un'));
  choixLangue(a, 24, b + 192, 312); g.txt(['Aucun compte, rien à installer.', 'No account, nothing to install.', 'بلا حساب ولا تثبيت.'], 180, b + 244, { s: 12, c: PAL.encre }); if (a.local.attend) attente(a);
}
function accueilLarge(a: App) {
  const g = a.g; g.rayons(PAL.moutarde, '#f5a93d', 0.5, 0.6, '#3f55c0,#2b3a8c'); g.rideau(); g.logo('TÉLÉMÊLÉE', 480, 84, 60, { m: 900 }); g.titre(['45 mini-jeux, une table, vos téléphones', '45 mini-games, one table, your phones', '45 لعبة صغيرة، طاولة واحدة، هواتفكم'], 480, 144, 28);
  g.hote('tonton', 480, 418, { s: 2.9, parle: (g.t - a.pageT) % 6000 < 1600 }); [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => g.perso(i, [70, 170, 265, 352, 608, 695, 790, 890][i], 500 - Math.abs(i - 3.5) * -2, { s: 1.8, danse: true, da: i % 5 }));
  g.bouton('grand', 40, 196, 290, 84, ['Grand écran', 'Big screen', 'شاشة كبيرة'], { c: PAL.rideau, s: 38, sub: ['Affiche le QR code ici', 'Shows the QR code here', 'يعرض الرمز هنا'] }, () => a.cree(true)); g.bouton('rejoindre', 40, 296, 290, 52, ['Entrer avec un code', 'Join with a code', 'ادخل برمز'], { c: PAL.sarcelle, s: 26 }, () => a.va('entrer'));
  g.bouton('solo', 630, 196, 290, 52, ['Jouer seul', 'Play solo', 'العب وحدك'], { c: PAL.plateauC, s: 26 }, () => a.va('solo')); g.bouton('creer', 630, 260, 290, 52, ['Jouer sur cet appareil', 'Play on this device', 'العب على هذا الجهاز'], { c: PAL.bonbon, s: 26 }, () => a.cree(false)); choixLangue(a, 630, 326, 290); if (a.local.attend) attente(a);
}
function attente(a: App) { const g = a.g; g.plein(PAL.encre, 0.6); g.zone('attente', g.X0, g.Y0, g.XW, g.YH); g.titre(['Un instant…', 'One moment…', 'لحظة…'], g.W / 2, g.H / 2, 34); }

function entrer(a: App) {
  const g = a.g, L = a.local; fondChaud(a); retour(a, () => a.sort()); L.code ??= a.code0; L.nom ??= a.prefs.nom; const y0 = Math.max(0, (g.H - 620) / 2);
  g.titre(['Entre dans le salon', 'Join the room', 'ادخل الصالون'], 190, g.Y0 + 46, 30, { m: 250, l: 1 });
  let y = 92 + y0 * 0.6; if (!a.code0) { g.txt(['Le code à quatre lettres', 'The four-letter code', 'الرمز من أربعة أحرف'], 180, y, { s: 14 }); a.champ('code', 80, y + 14, 200, 52, L.code, { max: 4, code: true, s: 28, ph: ['KEMI', 'KEMI', 'KEMI'], cb: v => { L.code = v; }, ok: () => a.focus('nom') }); y += 86; } else { g.logo(a.code0, 180, y + 16, 34); y += 60; }
  g.txt(['Ton pseudo', 'Your name', 'اسمك'], 180, y, { s: 14 }); a.champ('nom', 50, y + 14, 260, 50, L.nom, { max: 12, s: 22, ph: ['Pseudo', 'Name', 'الاسم'], cb: v => { L.nom = v; a.prefs.nom = v.trim(); a.garde(); } }); y += 84;
  g.txt(['Ta couleur', 'Your colour', 'لونك'], 180, y, { s: 14 }); COULEURS.forEach((c, i) => { const x = 62 + (i % 4) * 79, yy = y + 42 + Math.floor(i / 4) * 64; const s = a.prefs.c === i; g.zone('c' + i, x - 36, yy - 30, 72, 60, () => { a.prefs.c = i; a.garde(); a.son.bruitage('arrivee' + i); }); if (s) { g.rond(x, yy, 29, '#ffffff', PAL.encre); } g.pastille(x, yy, 23, i); }); y += 148;
  const ok = /^[A-Z]{4}$/.test(L.code); const go = async () => { a.cap.demande(); if (await a.rejoins(L.code)) a.code0 = ''; };
  g.bouton('go', 24, y, 312, 60, ['Jouer', 'Play', 'العب'], { c: PAL.rideau, s: 32, off: !ok || L.attend }, go); g.bouton('goecran', 60, y + 74, 240, 38, ['Cet appareil sera l’écran', 'Use this device as the screen', 'هذا الجهاز هو الشاشة'], { c: PAL.encre, s: 18, off: !ok }, () => a.rejoins(L.code, true)); choixLangue(a, 24, y + 128, 312);
}
function solo(a: App) {
  const g = a.g; fondChaud(a); retour(a, () => a.va('accueil')); g.titre(['Jouer seul', 'Play solo', 'العب وحدك'], 190, g.Y0 + 46, 32); const go = async (o: any) => { a.cap.demande(); if (await a.cree(false)) a.act('solo', { o }); };
  const jour = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10); let y = 92; const fait = a.local.defi ??= lit('tm-defi-' + jour);
  carte(a, 'defi', y, PAL.rideau, 'ic_reveil', ['Le défi du jour', 'Daily challenge', 'تحدي اليوم'], fait ? [`Ton meilleur score : ${fait}`, `Your best score: ${fait}`, `أفضل نتيجة لك: ${fait}`] : ['Trois jeux, les mêmes pour tout le monde', 'Three games, the same for everyone', 'ثلاث ألعاب، نفسها للجميع'], () => go({ type: 'defi', jour })); y += 98;
  carte(a, 'records', y, PAL.sarcelle, 'ic_taupe', ['L’entraînement', 'Training', 'التدريب'], ['Bats tes records avant la prochaine soirée', 'Beat your records before the next party', 'حطّم أرقامك قبل السهرة القادمة'], () => a.va('jeux')); y += 104;
  g.titre(['Contre les robots', 'Against the robots', 'ضد الروبوتات'], 180, y + 8, 24); y += 28; const R = ['carambole', 'chat', 'the', 'quiz']; R.forEach((id, i) => g.bouton('rob' + id, 24 + (i % 2) * 160, y + Math.floor(i / 2) * 78, 152, 66, META[id].nom, { c: PAL.plateauC, s: 21, ic: 'ic_' + id, is: 1.3 }, () => go({ type: 'robots', jeu: id, niveau: a.local.niv ?? 1 }))); y += 164;
  ([['Facile', 'Easy', 'سهل'], ['Normal', 'Normal', 'عادي'], ['Expert', 'Expert', 'خبير']] as T3[]).forEach((t, i) => g.bouton('niv' + i, 24 + i * 106, y, 100, 38, t, { c: (a.local.niv ?? 1) === i ? PAL.bonbon : PAL.encre, s: 20, sel: (a.local.niv ?? 1) === i }, () => { a.local.niv = i; })); if (a.local.attend) attente(a);
}
function carte(a: App, id: string, y: number, c: string, ic: string, t: T3, s: T3, cb: () => void) { const g = a.g; g.bouton(id, 24, y, 312, 84, '', { c }, cb); const x = g.rtl ? 292 : 68, tx = g.rtl ? 250 : 110; g.sp(ic, x, y + 44, { s: 1.9 }); g.txt(t, tx, y + 28, { f: 'titre', s: 28, c: '#ffffff', o: PAL.encre, al: g.rtl ? 'r' : 'l', m: 210, l: 1 }); g.txt(s, g.rtl ? 250 : 110, y + 58, { s: 13, c: '#ffffff', al: g.rtl ? 'r' : 'l', m: 214, l: 2, lh: 1.15 }); }
const lit = (k: string) => { try { return +(localStorage.getItem(k) ?? 0); } catch { return 0; } };
function entrainement(a: App) {
  const g = a.g; fondChaud(a); const L = CATALOGUE.filter(m => m.solo === 'record'), d = a.defile; a.defileMax = Math.max(0, 90 + L.length * 62 - g.H + 20); g.zone('fond', g.X0, 76, g.XW, g.H); L.forEach((m, i) => { const y = 88 + i * 62 - d; if (y < 40 || y > g.H) return; const r = a.local['r' + m.id] ??= lit('tm-rec-' + m.id) || -1; g.bouton('e' + m.id, 24, y, 312, 52, '', { c: m.mode === 'table' ? PAL.sarcelle : m.mode === 'ecran' ? PAL.plateauC : PAL.rideau }, async () => { a.cap.demande(); if (await a.cree(false)) a.act('solo', { o: { type: 'record', jeu: m.id } }); }); g.sp('ic_' + m.id, g.rtl ? 300 : 60, y + 27, { s: 1.3 }); g.txt(m.nom, g.rtl ? 270 : 92, y + 27, { f: 'titre', s: 24, c: '#ffffff', o: PAL.encre, al: g.rtl ? 'r' : 'l', m: 160, l: 1 }); g.txt(r > 0 ? '★ ' + r : '', g.rtl ? 40 : 322, y + 27, { f: 'titre', s: 24, c: PAL.or, o: PAL.encre, al: g.rtl ? 'l' : 'r' }); });
  g.rect(g.X0, g.Y0, g.XW, 78 - g.Y0, PAL.clementine); g.rideau(); retour(a, () => a.va('solo')); g.titre(['L’entraînement', 'Training', 'التدريب'], 190, g.Y0 + 46, 30); if (a.local.attend) attente(a);
}
function unSeul(a: App) {
  const g = a.g, L = a.local; fondChaud(a); retour(a, () => a.va('accueil')); L.n ??= 4; g.titre(['Un seul téléphone', 'Just one phone', 'هاتف واحد فقط'], 190, g.Y0 + 46, 28, { m: 240, l: 1 });
  g.txt(['Parfait pour lancer la soirée. On se passe le téléphone.', 'Perfect to start the evening. Pass the phone around.', 'مثالي لبدء السهرة. مرروا الهاتف بينكم.'], 180, 104, { s: 15, m: 310 }); g.titre(['Combien de joueurs ?', 'How many players?', 'كم عدد اللاعبين؟'], 180, 150, 22);
  [3, 4, 5, 6, 7, 8].forEach((n, i) => g.bouton('n' + n, 24 + i * 53, 172, 46, 46, String(n), { c: L.n === n ? PAL.bonbon : PAL.encre, sel: L.n === n, s: 26 }, () => { L.n = n; })); const go = async (jeu: string) => { a.cap.demande(); if (await a.cree(false)) a.act('solo', { o: { type: 'un', jeu, n: L.n } }); };
  (['bombe', 'front'] as const).forEach((id, i) => carte(a, 'un' + id, 244 + i * 100, PAL.rideau, 'ic_' + id, META[id].nom, META[id].regle, () => go(id))); g.hote('tonton', 180, g.H - 20, { s: 1.4 }); if (a.local.attend) attente(a);
}
export function album(a: App) {
  const g = a.g, L = a.local; g.rayons('#fff1d6', '#fbe6c0', 0.5, 0.3); const code = a.S.code ?? a.code0; if (!L.alb) { L.alb = { soirees: [] }; fetch(`${a.url}/api/album/${code}`).then(r => r.json()).then(d => { if (d) L.alb = d; }).catch(() => {}); } const S = (L.alb.soirees ?? []).slice().reverse(), d = a.defile; g.zone('fond', g.X0, 76, g.XW, g.H);
  let y = 96 - d; const T = Object.entries(L.alb.titres ?? {}).filter(([, v]: any) => v.length) as [string, number[]][]; if (T.length) { g.titre(['Les titres', 'Titles', 'الألقاب'], 180, y, 26); y += 26; for (const [n, l] of T) for (const t of l) { if (y > -40 && y < g.H) { g.boite(24, y, 312, 42, '#ffffff', { ombre: '#e4d8c4' }); g.sp(TITRES[t].ic, g.rtl ? 312 : 48, y + 21, { s: 1 }); g.txt(TITRES[t].nom, g.rtl ? 290 : 74, y + 14, { f: 'titre', s: 20, c: PAL.rideau, al: g.rtl ? 'r' : 'l', m: 170, l: 1 }); g.txt(TITRES[t].txt, g.rtl ? 290 : 74, y + 31, { s: 10.5, c: '#6a5a78', al: g.rtl ? 'r' : 'l', m: 190, l: 1 }); g.txt(n, g.rtl ? 36 : 326, y + 21, { f: 'titre', s: 20, al: g.rtl ? 'l' : 'r', m: 90, l: 1 }); } y += 50; } y += 16; }
  if (!S.length) { g.hote('tonton', 180, 330, { s: 1.8 }); g.txt(['Aucune soirée pour l’instant. La première page vous attend.', 'No evenings yet. The first page is waiting for you.', 'لا توجد سهرات بعد. الصفحة الأولى بانتظاركم.'], 180, 370, { s: 15, m: 280 }); }
  for (const s of S) { const hh = 118 + (s.dessin ? 128 : 0) + (s.trahison || s.traitre ? 34 : 0); if (y > -hh && y < g.H + 20) { g.boite(24, y, 312, hh - 12, '#ffffff', { ombre: '#e4d8c4' }); g.perso(s.c, g.rtl ? 300 : 62, y + 90, { s: 1.4, danse: true }); const tx = g.rtl ? 262 : 100, al = g.rtl ? 'r' : 'l'; g.txt(new Date(s.date).toLocaleDateString(a.prefs.lang === 'ar' ? 'ar' : a.prefs.lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), tx, y + 16, { s: 11, c: '#8a7a88', al }); g.txt(s.vainqueur, tx, y + 36, { f: 'titre', s: 26, c: PAL.rideau, al, m: 210, l: 1 }); g.txt(s.scores.map((q: any) => `${q.nom} ${q.pts}`).join(' · '), tx, y + 60, { s: 12, al, m: 214, l: 2, lh: 1.15 }); let yy = y + 92; if (s.traitre || s.trahison) { let m: T3; if (s.trahison) { const q = JSON.parse(s.trahison); m = q.k === 'pacte' ? [`${q.a} a trahi son pacte avec ${q.b}.`, `${q.a} betrayed a pact with ${q.b}.`, `${q.a} خان ميثاقه مع ${q.b}.`] : q.k === 'joker' ? [`${q.a} a volé ${q.b} avec son joker.`, `${q.a} robbed ${q.b} with a joker.`, `${q.a} سرق ${q.b} بالجوكر.`] : [`${q.a} a réussi sa mission de traître.`, `${q.a} pulled off the traitor’s mission.`, `${q.a} نجح في مهمة الخائن.`]; } else m = [`Traître : ${s.traitre.nom}`, `Traitor: ${s.traitre.nom}`, `الخائن: ${s.traitre.nom}`]; g.txt(m, 180, yy + 8, { s: 12.5, c: '#8a4ad0', m: 290, l: 2, lh: 1.15 }); yy += 34; } if (s.dessin) { g.boite(118, yy - 2, 124, 116, '#fff1d6', { n: 2 }); dessineur(g, s.dessin.traits, 122, yy, 116, 112); g.txt([`Le plus raté : ${s.dessin.nom}`, `Worst drawing: ${s.dessin.nom}`, `أسوأ رسم: ${s.dessin.nom}`], 62, yy + 56, { s: 10.5, m: 80, c: '#8a7a88' }); } } y += hh; }
  a.defileMax = Math.max(0, y + d - g.H + 30); g.rect(g.X0, g.Y0, g.XW, 76 - g.Y0, '#fff1d6'); g.rideau(); g.titre(['L’album', 'The album', 'الألبوم'], 180, g.Y0 + 46, 32); void MISSIONS;
}
