// Écrit src/server/registre.ts et src/client/registre.ts d'après les dossiers de src/games.
import { readdirSync, existsSync, writeFileSync } from 'node:fs';
const ids = readdirSync('src/games').filter(d => existsSync(`src/games/${d}/jeu.ts`)).sort(), cap = s => s[0].toUpperCase() + s.slice(1);
writeFileSync('src/server/registre.ts', `// Fichier généré par scripts/registre.mjs : un dossier de src/games, un mini-jeu.
import type { Env, Jeu } from './jeu.ts';
${ids.map(i => `import { ${cap(i)}Jeu } from '../games/${i}/jeu.ts';`).join('\n')}
export const REGISTRE: Record<string, new (e: Env) => Jeu> = { ${ids.map(i => `${i}: ${cap(i)}Jeu`).join(', ')} };
export const cree = (id: string, e: Env): Jeu => new REGISTRE[id](e);
`);
writeFileSync('src/client/registre.ts', `// Fichier généré par scripts/registre.mjs. Chaque vue est chargée au moment du vote.
export const VUES: Record<string, () => Promise<any>> = {
${ids.filter(i => existsSync(`src/games/${i}/vue.ts`)).map(i => `  ${i}: () => import('../games/${i}/vue.ts'),`).join('\n')}
};
`);
console.log(ids.length + ' mini-jeux');
