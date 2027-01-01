export type Lang = 'fr' | 'en' | 'ar';
/** Un texte dans les trois langues : français, anglais, arabe. Le téléphone affiche la sienne. */
export type T3 = [string, string, string];
export type Mode = 'table' | 'ecran' | 'main';
export type Genre = 'rapidite' | 'cooperation' | 'adresse' | 'intelligence' | 'trahison' | 'memoire' | 'attention' | 'rythme' | 'revanche';
export type Geste = 'toucher' | 'maintenir' | 'lancer' | 'deplacer' | 'tourner' | 'retourner' | 'taper' | 'incliner' | 'boutons' | 'dessiner' | 'choisir' | 'secret' | 'passer' | 'front' | 'immobile' | 'cacher' | 'viser' | 'ecrire';

export interface Meta {
  n: number; id: string; mode: Mode; genre: Genre; lot: number; min: number; max: number; secs: number;
  nom: T3; regle: T3; tordu: T3; geste: Geste;
  son?: boolean;      // le jeu dépend du son : on vérifie le volume avant
  rapide?: boolean;   // jeu à gestes rapides, retirable du vote
  bouge?: boolean;    // les téléphones changent de place : on repose la table après
  debout?: boolean;   // se joue debout
  solo?: 'record' | 'robots';   // jouable seul
  unSeul?: boolean;   // jouable avec un seul téléphone
  capteur?: boolean;
  decor?: 'riviere' | 'tunnel' | 'mur' | 'precipice';
}

export interface Joueur { i: number; id: string; nom: string; c: number; robot?: boolean; co: boolean; chapeau?: number; coque?: number; danse?: number }

/** Manettes : six familles, décrites par le serveur, dessinées par le téléphone. */
export interface Opt { id: string; t?: T3 | string; c?: number; ic?: string; off?: boolean; sub?: T3 | string }
export type Bloc =
  | { k: 'boutons'; a: { t: T3; ic?: string; c?: number; off?: boolean }; b?: { t: T3; ic?: string; c?: number; off?: boolean } }
  | { k: 'manche'; action?: T3; croix?: boolean }
  | { k: 'fronde'; vue?: any }
  | { k: 'incliner'; a?: T3; b?: T3; axe?: 'x' | 'xy' }
  | { k: 'dessiner'; fin?: boolean }
  | { k: 'choisir'; id: string; opts: Opt[]; sel?: string | null; cols?: number; multi?: boolean }
  | { k: 'secret'; t: T3; ic?: string; gros?: T3 | string; c?: string; lu?: boolean }
  | { k: 'ecrire'; id: string; max: number; num?: boolean; envoye?: string | null; ph?: T3 }
  | { k: 'texte'; t: T3 | string; gros?: boolean; c?: string; ic?: string }
  | { k: 'murs'; w: number; h: number; segs: number[]; x0: number; x1: number };
export interface Pad { titre?: T3; sous?: T3; fin?: number; blocs: Bloc[]; fond?: string }

/** Effet passager : son, éclat, texte qui s'envole. */
export interface Fx {
  s?: string; pop?: { x: number; y: number; t: T3 | string; c?: string }; eclat?: { x: number; y: number; c?: string; n?: number };
  flash?: string; secousse?: number; vib?: number; note?: [number, number, string?]; /** Un message en haut de l'écran. */ dis?: T3;
}
export interface Evt { e: 'd' | 'u'; id: string; p: number; x: number; y: number; vx?: number; vy?: number; t: number }
/** Le rythme des chronos : le Mode lent double le temps, le Mode Famille l'allonge de moitié. */
export const temporise = (o: { lent?: boolean; famille?: boolean }) => (o?.lent ? 2 : o?.famille ? 1.5 : 1);
export const V = (s: string): T3 => [s, s, s];
