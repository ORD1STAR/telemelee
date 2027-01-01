// Un certificat fait maison, pour donner les capteurs aux téléphones sans nom de domaine.
import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const der = (t: number, ...c: Buffer[]) => { const b = Buffer.concat(c), n = b.length; return Buffer.concat([Buffer.from(n < 128 ? [t, n] : n < 256 ? [t, 0x81, n] : [t, 0x82, n >> 8, n & 255]), b]); };
const seq = (...c: Buffer[]) => der(0x30, ...c), oid = (h: string) => der(6, Buffer.from(h, 'hex')), vrai = der(1, Buffer.from([255]));
const date = (d: Date) => der(0x17, Buffer.from(d.toISOString().replace(/[-:T]/g, '').slice(2, 14) + 'Z'));
const ext = (o: string, critique: boolean, v: Buffer) => seq(oid(o), ...(critique ? [vrai] : []), der(4, v));
const pem = (b: Buffer) => `-----BEGIN CERTIFICATE-----\n${b.toString('base64').match(/.{1,64}/g)!.join('\n')}\n-----END CERTIFICATE-----\n`;

/** Certificat autosigné (ECDSA P-256) pour localhost et l'adresse donnée, valable deux ans. */
export function fabrique(ip: string) {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' }), cle = publicKey.export({ type: 'spki', format: 'der' });
  const algo = seq(oid('2a8648ce3d040302')), nom = seq(der(0x31, seq(oid('550403'), der(0x0c, Buffer.from('Telemelee maison'))))), serie = randomBytes(12); serie[0] = (serie[0] & 0x7f) | 1;
  const ips = ['127.0.0.1', ...(ip && ip !== '127.0.0.1' ? [ip] : [])].map(a => der(0x87, Buffer.from(a.split('.').map(Number)))), id = createHash('sha1').update(cle).digest(), avant = new Date(Date.now() - 864e5), apres = new Date(Date.now() + 700 * 864e5);
  const exts = der(0xa3, seq(ext('551d13', true, seq(vrai)), ext('551d0f', true, der(3, Buffer.from([2, 0x84]))), ext('551d25', false, seq(oid('2b06010505070301'))), ext('551d0e', false, der(4, id)), ext('551d11', false, seq(der(0x82, Buffer.from('localhost')), ...ips))));
  const tbs = seq(der(0xa0, der(2, Buffer.from([2]))), der(2, serie), algo, nom, seq(date(avant), date(apres)), nom, cle, exts);
  return { ip, fin: apres.getTime(), cert: pem(seq(tbs, algo, der(3, Buffer.from([0]), sign('sha256', tbs, privateKey)))), key: privateKey.export({ type: 'pkcs8', format: 'pem' }) as string };
}
/** Relit le certificat gardé dans le dossier, ou en refait un si l'adresse a changé. */
export function certificat(dossier: string, ip: string) {
  const f = join(dossier, 'certificat.json'); try { if (existsSync(f)) { const c = JSON.parse(readFileSync(f, 'utf8')); if (c.ip === ip && c.fin > Date.now() + 30 * 864e5) return c as ReturnType<typeof fabrique>; } } catch { /* abîmé : on refait */ }
  const c = fabrique(ip); mkdirSync(dossier, { recursive: true }); writeFileSync(f, JSON.stringify(c), { mode: 0o600 }); return c;
}
