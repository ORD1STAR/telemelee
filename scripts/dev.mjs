// Reconstruit le client à chaque changement et relance le serveur : une seule adresse, http://localhost:2567
import { spawn } from 'node:child_process';
const go = (c, a) => spawn('npx', [c, ...a], { stdio: 'inherit', shell: process.platform === 'win32' });
const p = [go('vite', ['build', '--watch']), go('tsx', ['watch', 'src/server/index.ts'])];
const fin = () => { p.forEach(x => x.kill()); process.exit(); }; process.on('SIGINT', fin); process.on('SIGTERM', fin);
