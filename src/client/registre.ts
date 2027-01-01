// Fichier généré par scripts/registre.mjs. Chaque vue est chargée au moment du vote.
export const VUES: Record<string, () => Promise<any>> = {
  bonneteau: () => import('../games/bonneteau/vue.ts'),
  carambole: () => import('../games/carambole/vue.ts'),
  chaises: () => import('../games/chaises/vue.ts'),
  court: () => import('../games/court/vue.ts'),
  dessin: () => import('../games/dessin/vue.ts'),
  doigts: () => import('../games/doigts/vue.ts'),
  echo: () => import('../games/echo/vue.ts'),
  memory: () => import('../games/memory/vue.ts'),
  pacte: () => import('../games/pacte/vue.ts'),
  palet: () => import('../games/palet/vue.ts'),
  patate: () => import('../games/patate/vue.ts'),
  peinture: () => import('../games/peinture/vue.ts'),
  pickpocket: () => import('../games/pickpocket/vue.ts'),
  puzzle: () => import('../games/puzzle/vue.ts'),
  taupe: () => import('../games/taupe/vue.ts'),
  tribunal: () => import('../games/tribunal/vue.ts'),
};
