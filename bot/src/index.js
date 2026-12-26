// Gymfit yemek botu. API anahtarı burada gizli ayar olarak durur, uygulamaya hiç gitmez.
import { DurableObject } from 'cloudflare:workers';
import { cevapla } from './bot.js';

// Günlük soru sayacı. Tek nesne olduğu için aynı anda gelen istekler sınırı aşamaz.
export class Sayac extends DurableObject {
  async durum(gun) {
    const k = await this.ctx.storage.get('sayac');
    return k?.gun === gun ? k.n : 0;
  }
  async al(gun, sinir) {
    const n = await this.durum(gun);
    if (n >= sinir) return null;
    await this.ctx.storage.put('sayac', { gun, n: n + 1 });
    return n + 1;
  }
  async geriVer(gun) {
    const n = await this.durum(gun);
    if (n > 0) await this.ctx.storage.put('sayac', { gun, n: n - 1 });
  }
}

export default {
  fetch: (istek, env) => cevapla(istek, env, env.SAYAC.get(env.SAYAC.idFromName('tek'))),
};
