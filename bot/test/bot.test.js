import test from 'node:test';
import assert from 'node:assert/strict';
import Anthropic from '@anthropic-ai/sdk';
import { cevapla, duzelt, gunu } from '../src/bot.js';

const SIFRE = 'abcd-efgh-jkmn-pqrs-tuvw';
const env = { IZINLI_ADRES: 'https://ornek.github.io', GUNLUK_SINIR: '2', MODEL: 'claude-opus-5-6', BOT_SIFRE: SIFRE, ANTHROPIC_API_KEY: 'x' };
const sayac = () => { let n = 0; return { durum: async () => n, al: async (_, s) => n >= s ? null : ++n, geriVer: async () => { n--; } }; };
const iste = (govde, sifre = SIFRE) => new Request('https://bot/', { method: 'POST', headers: { Authorization: 'Bearer ' + sifre }, body: JSON.stringify(govde) });
const LAHMACUN = { ad: 'Lahmacun', miktar: '2 adet', gram: 260, kcal: 560, protein: 24, karbonhidrat: 72, yag: 19 };
const sahte = (durum, veri) => { // gerçek SDK, sahte ağ
  const istekler = [];
  const client = new Anthropic({ apiKey: 'x', maxRetries: 0, fetch: async (_, o) => { istekler.push(JSON.parse(o.body)); return Response.json(veri, { status: durum }); } });
  return { client, istekler };
};
const mesaj = (icerik, stop_reason = 'end_turn') => ({ id: 'm', type: 'message', role: 'assistant', model: 'x', content: [{ type: 'text', text: JSON.stringify(icerik) }], stop_reason, usage: { input_tokens: 1, output_tokens: 1 } });

test('yanlış ya da boş şifre API’ye ve sayaca ulaşmaz', async () => {
  const s = { al() { throw 0; }, durum() { throw 0; } };
  for (const p of ['', 'yanlis', SIFRE + 'x']) assert.equal((await cevapla(iste({ metin: 'ayran' }, p), env, s)).status, 401);
});
test('kısa şifre ve eksik anahtar ayar hatasıdır', async () => {
  assert.equal((await cevapla(iste({}, '1234'), { ...env, BOT_SIFRE: '1234' }, sayac())).status, 500);
  assert.equal((await cevapla(iste({}), { ...env, ANTHROPIC_API_KEY: '' }, sayac())).status, 500);
});
test('bağlantı denemesi hak harcamaz', async () => {
  const s = sayac(), r = await cevapla(iste({ dene: true }), env, s);
  assert.deepEqual(await r.json(), { kalan: 2, sinir: 2 });
  assert.equal(await s.durum(), 0);
});
test('tahmin döner, günlük sınırda durur', async () => {
  const { client, istekler } = sahte(200, mesaj({ yiyecekler: [LAHMACUN], not: '' })), s = sayac();
  const r = await cevapla(iste({ metin: '2 lahmacun' }), env, s, client);
  assert.deepEqual(await r.json(), { yiyecekler: [LAHMACUN], not: '', kalan: 1 });
  await cevapla(iste({ metin: 'büyüktü', onceki: { yiyecekler: [LAHMACUN] } }), env, s, client);
  assert.deepEqual(JSON.parse(istekler[1].messages[0].content), { onceki_tahmin: [LAHMACUN], mesaj: 'büyüktü' });
  assert.equal((await cevapla(iste({ metin: 'ayran' }), env, s, client)).status, 429);
  assert.equal(istekler.length, 2);
});
test('biten kredi ve geçersiz anahtar ayrı söylenir, hak geri verilir', async () => {
  for (const [kod, m, h] of [[400, 'Your credit balance is too low to access the Anthropic API.', 'kredi'], [401, 'invalid x-api-key', 'anahtar'], [529, 'Overloaded', 'yogun']]) {
    const s = sayac(), r = await cevapla(iste({ metin: 'ayran' }), env, s, sahte(kod, { type: 'error', error: { type: 'x', message: m } }).client);
    assert.equal((await r.json()).hata, h);
    assert.equal(await s.durum(), 0);
  }
});
test('yarım kalan cevap kullanılmaz', async () => {
  for (const d of ['refusal', 'max_tokens', 'schema_enforcement_failed']) {
    const r = await cevapla(iste({ metin: 'ayran' }), env, sayac(), sahte(200, mesaj({ yiyecekler: [LAHMACUN], not: '' }, d)).client);
    assert.equal((await r.json()).hata, 'anlasilmadi');
  }
});
test('uzun metin reddedilir, bozuk değerler sınırlanır', async () => {
  assert.equal((await cevapla(iste({ metin: 'a'.repeat(501) }), env, sayac())).status, 413);
  assert.deepEqual(duzelt({ yiyecekler: [{ ad: 'x', kcal: -5, gram: 1e9, protein: 'a' }, { ad: ' ' }, null] }).yiyecekler, [{ ad: 'x', miktar: '', gram: 5000, kcal: 0, protein: 0, karbonhidrat: 0, yag: 0 }]);
});
test('gün Türkiye saatine göre döner', () => assert.equal(gunu(new Date('2026-12-26T21:30:00Z')), '2026-12-27'));
