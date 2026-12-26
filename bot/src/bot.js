import Anthropic from '@anthropic-ai/sdk';

const EN_AZ_SIFRE = 16; // uygulama 20 karakterlik rastgele şifre üretir, kısa ve tahmin edilebilir olanı kabul etme
const EN_UZUN = 500;

const SISTEM = `Gymfit adlı spor uygulamasının kalori yardımcısısın. Kullanıcı ne yediğini Türkçe ve günlük dille yazar, sen yediklerini satırlara ayırıp besin değerlerini tahmin edersin.

- Her yiyecek ve içecek için ayrı bir satır yaz. Değerler 100 gram için değil, yenen toplam miktar içindir.
- Miktar yazılmamışsa Türkiye'deki tipik porsiyonu kullan ve neyi varsaydığını nota kısaca yaz.
- Ev ve lokanta yemeklerinde pişirme yağını hesaba kat. Bilinen bir zincirin ürünüyse onun yayımladığı değere yakın kal.
- ad: yalnızca yiyeceğin adı. miktar: "2 adet", "1 bardak", "1 porsiyon" gibi. gram: toplam ağırlık, içeceklerde ml.
- kcal, protein, karbonhidrat ve yağ birbiriyle tutarlı olsun.
- "onceki_tahmin" verilmişse kullanıcı onu düzeltiyordur: düzeltmeyi uygula, değişmeyen satırları aynen koru ve listenin tamamını döndür.
- not: en çok iki kısa cümle, sade Türkçe, kullanıcıya "sen" diye hitap et. Söyleyecek bir şey yoksa boş bırak.
- Mesajda yenen bir şey yoksa yiyecekler listesini boş bırak ve notta ne yediğini yazmasını iste. Başka konularda yardım etme.`;

const sayi = { type: 'number' }, yazi = { type: 'string' };
const nesne = p => ({ type: 'object', properties: p, required: Object.keys(p), additionalProperties: false });
const SEMA = nesne({
  yiyecekler: { type: 'array', items: nesne({ ad: yazi, miktar: yazi, gram: sayi, kcal: sayi, protein: sayi, karbonhidrat: sayi, yag: sayi }) },
  not: yazi,
});

const arasi = (v, ust) => Number.isFinite(v) ? Math.min(ust, Math.max(0, v)) : 0;
const bir = v => Math.round(v * 10) / 10;
export function duzelt(c) { // model çıktısı da dışarıdan gelen "onceki" de buradan geçer
  const y = Array.isArray(c?.yiyecekler) ? c.yiyecekler : [];
  return {
    yiyecekler: y.slice(0, 20).filter(x => x && String(x.ad ?? '').trim()).map(x => ({
      ad: String(x.ad).trim().slice(0, 60), miktar: String(x.miktar ?? '').trim().slice(0, 30), gram: Math.round(arasi(x.gram, 5000)),
      kcal: Math.round(arasi(x.kcal, 10000)), protein: bir(arasi(x.protein, 1000)), karbonhidrat: bir(arasi(x.karbonhidrat, 2000)), yag: bir(arasi(x.yag, 1000)),
    })),
    not: String(c?.not ?? '').trim().slice(0, 400),
  };
}

async function ayni(a, b) { // süre farkından şifre sızmasın diye özetler karşılaştırılır
  const oz = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([oz(a), oz(b)]);
  let f = 0;
  for (let i = 0; i < x.length; i++) f |= x[i] ^ y[i];
  return f === 0;
}

export const gunu = (d = new Date()) => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });

export async function sor(client, model, metin, onceki) {
  const cevap = await client.beta.messages.create({
    model,
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SEMA } },
    system: SISTEM,
    messages: [{ role: 'user', content: JSON.stringify(onceki ? { onceki_tahmin: onceki, mesaj: metin } : { mesaj: metin }) }],
  });
  if (cevap.stop_reason !== 'end_turn') return null;
  try { return duzelt(JSON.parse(cevap.content.filter(b => b.type === 'text').at(-1).text)); } catch { return null; }
}

export async function cevapla(istek, env, sayac, client) {
  const adres = env.IZINLI_ADRES;
  const basliklar = {
    'Access-Control-Allow-Origin': adres, 'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store',
  };
  const don = (kod, veri) => Response.json(veri, { status: kod, headers: basliklar });
  const hata = (kod, h) => don(kod, { hata: h });

  if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: basliklar });
  if (istek.method === 'GET') return new Response('Gymfit botu çalışıyor. Bu sayfanın adresini kopyalayıp Gymfit’e yapıştır.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (istek.method !== 'POST') return hata(405, 'yontem');

  const sifre = (env.BOT_SIFRE || '').trim(), anahtar = (env.ANTHROPIC_API_KEY || '').trim();
  if (sifre.length < EN_AZ_SIFRE || !anahtar) return hata(500, 'ayar');
  const gelen = (istek.headers.get('Authorization') || '').replace(/^Bearer /, '');
  if (!await ayni(gelen, sifre)) return hata(401, 'sifre');

  if (Number(istek.headers.get('Content-Length')) > 20000) return hata(413, 'uzun');
  let g;
  try { g = await istek.json(); } catch { return hata(400, 'istek'); }

  const gun = gunu(), s = parseInt(env.GUNLUK_SINIR, 10), sinir = s >= 0 ? s : 30;
  if (g?.dene === true) return don(200, { kalan: Math.max(0, sinir - await sayac.durum(gun)), sinir });

  const metin = typeof g?.metin === 'string' ? g.metin.trim() : '';
  if (!metin) return hata(400, 'istek');
  if (metin.length > EN_UZUN) return hata(413, 'uzun');

  const n = await sayac.al(gun, sinir);
  if (n == null) return hata(429, 'sinir');
  try {
    const onceki = g.onceki ? duzelt(g.onceki).yiyecekler : null;
    const c = await sor(client || new Anthropic({ apiKey: anahtar, timeout: 60000, maxRetries: 1 }), env.MODEL || 'claude-opus-5-6', metin, onceki?.length ? onceki : null);
    if (!c) return hata(502, 'anlasilmadi');
    return don(200, { ...c, kalan: sinir - n });
  } catch (e) {
    console.error('API hatası', e?.status, e?.message);
    // reddedilen istek para harcamaz, hak geri verilir. Zaman aşımında harcanmış olabilir, verilmez
    if (e?.status) await sayac.geriVer(gun);
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return hata(502, 'anahtar');
    if (e?.status === 402 || /credit balance/i.test(e?.message || '')) return hata(502, 'kredi');
    if (e instanceof Anthropic.RateLimitError || e?.status === 529) return hata(503, 'yogun');
    return hata(502, 'api');
  }
}
