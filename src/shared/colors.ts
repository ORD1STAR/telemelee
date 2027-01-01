// Les huit joueurs : une couleur et un motif chacun, pour ne jamais dépendre de la couleur seule.
export interface Couleur { id: string; light: string; mid: string; dark: string; motif: Motif; fr: string; en: string; ar: string }
export type Motif = 'rayures' | 'points' | 'carreaux' | 'vagues' | 'coeurs' | 'etoiles' | 'triangles' | 'croix';

export const COULEURS: Couleur[] = [
  { id: 'turbo', light: '#8ff0d4', mid: '#1fa59a', dark: '#0e5a62', motif: 'rayures', fr: 'Turbo', en: 'Turbo', ar: 'توربو' },
  { id: 'cerise', light: '#ff9a8a', mid: '#e5484d', dark: '#8e1f2c', motif: 'points', fr: 'Cerise', en: 'Cherry', ar: 'كرزة' },
  { id: 'moutarde', light: '#ffe89a', mid: '#f5b83d', dark: '#a8701a', motif: 'carreaux', fr: 'Moutarde', en: 'Mustard', ar: 'خردل' },
  { id: 'gazon', light: '#c4f58a', mid: '#5fbf45', dark: '#2a6a2c', motif: 'vagues', fr: 'Gazon', en: 'Grass', ar: 'عشبة' },
  { id: 'bonbon', light: '#ffb8dc', mid: '#ef5fa7', dark: '#98286a', motif: 'coeurs', fr: 'Bonbon', en: 'Candy', ar: 'حلوى' },
  { id: 'minuit', light: '#8aa4f4', mid: '#3b50b8', dark: '#1a2460', motif: 'etoiles', fr: 'Minuit', en: 'Midnight', ar: 'ليل' },
  { id: 'clementine', light: '#ffc890', mid: '#f5843d', dark: '#a8481a', motif: 'triangles', fr: 'Clémentine', en: 'Clementine', ar: 'كليمنتين' },
  { id: 'prune', light: '#c49cf0', mid: '#8a4ad0', dark: '#4a2078', motif: 'croix', fr: 'Prune', en: 'Plum', ar: 'برقوق' },
];

export const PAL = {
  rideau: '#e5484d', rideauF: '#8e1f2c', moutarde: '#f5b83d', clementine: '#f5843d', sarcelle: '#1fa59a',
  plateau: '#2b3a8c', plateauC: '#3f55c0', bonbon: '#ef5fa7', gazon: '#5fbf45', creme: '#fff1d6', encre: '#1b1030',
  ecran: '#1b1a3a', or: '#ffd24a', blanc: '#ffffff', gris: '#8a86a8', nuit: '#17103a',
};
