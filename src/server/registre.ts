// Fichier généré par scripts/registre.mjs : un dossier de src/games, un mini-jeu.
import type { Env, Jeu } from './jeu.ts';
import { TaupeJeu } from '../games/taupe/jeu.ts';
export const REGISTRE: Record<string, new (e: Env) => Jeu> = { taupe: TaupeJeu };
export const cree = (id: string, e: Env): Jeu => new REGISTRE[id](e);
