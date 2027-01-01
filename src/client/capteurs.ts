// Inclinaison, mouvements, souffle. Chaque capteur a un plan de secours à l'écran.
export class Capteurs {
  actif = false; refuse = false; vu = 0; beta = 0; gamma = 0; alpha = 0; ax = 0; ay = 0; az = -9.8; secousse = 0; agit = 0; private g = { x: 0, y: 0, z: 0 }; onChoc: ((t: number, f: number) => void) | null = null; private tC = 0; private zero = { b: 0, g: 0 };
  get dispo() { return this.actif && performance.now() - this.vu < 1500; }
  /** Une seule demande, à l'entrée du salon. Un refus affiche des boutons. */
  async demande(): Promise<boolean> {
    const O = (globalThis as any).DeviceOrientationEvent, M = (globalThis as any).DeviceMotionEvent; if (!O && !M) return false; try { if (O?.requestPermission) { const r = await O.requestPermission(); if (r !== 'granted') { this.refuse = true; return false; } } if (M?.requestPermission) await M.requestPermission().catch(() => {}); } catch { this.refuse = true; return false; }
    if (this.actif) return true; this.actif = true;
    addEventListener('deviceorientation', (e: any) => { if (e.beta === null && e.gamma === null) return; this.vu = performance.now(); this.beta = e.beta ?? 0; this.gamma = e.gamma ?? 0; this.alpha = e.alpha ?? 0; });
    addEventListener('devicemotion', (e: any) => { const a = e.accelerationIncludingGravity, l = e.acceleration; if (!a || a.x === null) return; this.ax = a.x; this.ay = a.y; this.az = a.z; const k = 0.85; this.g.x = this.g.x * k + a.x * (1 - k); this.g.y = this.g.y * k + a.y * (1 - k); this.g.z = this.g.z * k + a.z * (1 - k); const f = l && l.x !== null ? Math.hypot(l.x, l.y, l.z) : Math.hypot(a.x - this.g.x, a.y - this.g.y, a.z - this.g.z); this.secousse = f; this.agit = Math.max(f, this.agit * 0.9); const t = performance.now(); if (f > 1.6 && t - this.tC > 250) { this.tC = t; this.onChoc?.(t, f); } });
    return true;
  }
  centre() { this.zero = { b: this.beta, g: this.gamma }; }
  /** Inclinaison entre -1 et 1, dans le sens de l'écran. */
  incl(): { x: number; y: number } { const land = typeof screen !== 'undefined' && (screen as any).orientation?.angle ? ((screen as any).orientation.angle as number) : 0; let x = this.gamma - this.zero.g, y = this.beta - this.zero.b; if (land === 90) [x, y] = [y, -x]; else if (land === 270 || land === -90) [x, y] = [-y, x]; const c = (v: number) => Math.max(-1, Math.min(1, v / 28)); return { x: c(x), y: c(y) }; }
  /** Écran contre la table. Le signe de z change selon l'appareil : on se fie à l'orientation d'abord. */
  get faceCachee() { return this.dispo && (Math.abs(this.beta) > 150 || (Math.abs(this.gamma) > 150)); }
}
