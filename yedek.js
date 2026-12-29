// Yedek dosyasının içeriği: hazırlama, doğrulama ve birleştirme
import { CAT, COL, SEA, STY } from './kombin';
import { MANKEN0 } from './sekil';
import { TEMALAR } from './tema';
import { DESENLER } from './susler';
import { HAVALAR } from './bavul';
import { ayarTemiz } from './oturt';

const FOTO = /^[A-Za-z0-9_]{1,80}\.(png|jpg)$/;
const GUN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const RENK = /^#[0-9a-f]{6}$/i;
const liste = (v) => (Array.isArray(v) ? v : []);
const yazi = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const sayi = (v, a, b, yok) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : yok);

export const yedekAdi = (t = new Date()) => `Hayri-yedek-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}.zip`;
export const fotolar = (veri) => veri.items.map((i) => i.foto).filter((f) => FOTO.test(f || ''));
export const yedekYaz = (veri, t = Date.now()) => JSON.stringify({ uygulama: 'hayri', surum: 1, tarih: t, veri });

// Bozuk ya da eksik alan uygulamayı çökertmesin diye mankeni şablona uydurur
function uydur(sablon, v) {
  const o = {};
  for (const [k, s] of Object.entries(sablon)) {
    const x = v?.[k];
    if (Array.isArray(s)) o[k] = Array.isArray(x) ? x.filter((y) => typeof y === 'string') : s;
    else if (typeof s === 'object') o[k] = uydur(s, x);
    else if (typeof s === 'number') o[k] = sayi(x, -20, 20, s);
    else if (['sacYuz', 'tenYuz', 'dudakRenk', 'kasRenk'].includes(k)) o[k] = RENK.test(x || '') ? x : '';
    else o[k] = typeof x === typeof s ? x : s;
  }
  return o;
}

// Yedek metnini okur: { tarih, veri }. Hayri yedeği değilse hata verir.
export function yedekOku(metin) {
  let y;
  try { y = JSON.parse(metin); } catch { throw new Error('Yedek dosyası bozuk'); }
  if (y?.uygulama !== 'hayri' || !Array.isArray(y.veri?.items)) throw new Error('Bu bir Hayri yedeği değil');
  if (y.surum > 1) throw new Error('Bu yedek Hayri\'nin daha yeni bir sürümünden. Önce uygulamayı güncelle');
  const gorulen = new Set();
  const items = y.veri.items.filter((i) => i && typeof i.id === 'string' && i.id && Object.hasOwn(CAT, i.kat) && !gorulen.has(i.id) && gorulen.add(i.id)).map((i) => ({
    id: i.id, ad: yazi(i.ad, 60), kat: i.kat, renk: Object.hasOwn(COL, i.renk) ? i.renk : 'gri', mevsim: liste(i.mevsim).filter((k) => Object.hasOwn(SEA, k)), tarz: liste(i.tarz).filter((k) => Object.hasOwn(STY, k)),
    foto: FOTO.test(i.foto || '') ? i.foto : '', ...ayarTemiz(i), ...(i.icte === true ? { icte: true } : {}), ...(i.kirli === true ? { kirli: true } : {}), ...(sayi(i.fiyat, 0, 1e7, 0) > 0 ? { fiyat: sayi(i.fiyat, 0, 1e7, 0) } : {}),
  }));
  const fits = liste(y.veri.fits).filter((f) => f && typeof f.id === 'string').map((f) => ({ id: f.id, items: liste(f.items).filter((x) => gorulen.has(x)) })).filter((f) => f.items.length);
  const gunluk = Object.fromEntries(Object.entries(y.veri.gunluk && typeof y.veri.gunluk === 'object' ? y.veri.gunluk : {})
    .filter(([g]) => GUN.test(g)).map(([g, l]) => [g, liste(l).filter((x) => gorulen.has(x))]).filter(([, l]) => l.length));
  const bv = y.veri.bavul;
  const bavul = bv && GUN.test(bv.basla || '') && Object.hasOwn(HAVALAR, bv.hava) && Array.isArray(bv.gunler) && bv.gunler.length
    ? { gun: Math.min(14, bv.gunler.length), basla: bv.basla, hava: bv.hava, gunler: bv.gunler.slice(0, 14).map((l) => liste(l).filter((x) => gorulen.has(x))), hazir: liste(bv.hazir).filter((x) => typeof x === 'string'), tekrar: bv.tekrar === true } : null;
  const sh = y.veri.sehir;
  const sehir = sh && typeof sh.ad === 'string' && Number.isFinite(sh.lat) && Number.isFinite(sh.lon) ? { ad: sh.ad.slice(0, 80), lat: sayi(sh.lat, -90, 90, 0), lon: sayi(sh.lon, -180, 180, 0), ...(sh.elle === true ? { elle: true } : {}) } : null;
  return {
    tarih: sayi(y.tarih, 0, 8e15, 0),
    veri: { items, fits, ...(Object.keys(gunluk).length ? { gunluk } : {}), ...(sehir ? { sehir } : {}), ...(bavul ? { bavul } : {}), ...(Object.hasOwn(DESENLER, y.veri.duvar) ? { duvar: y.veri.duvar } : {}), ...(y.veri.sessiz === true ? { sessiz: true } : {}), ...(y.veri.manken?.surum === 2 ? { manken: uydur(MANKEN0, y.veri.manken) } : {}), ...(Object.hasOwn(TEMALAR, y.veri.tema) ? { tema: y.veri.tema } : {}) },
  };
}

// Telefondakini korur, yalnızca eksik olanları ekler
export function birlestir(simdiki, yedek) {
  const var_ = new Set(simdiki.items.map((i) => i.id));
  const anahtar = (f) => [...f.items].sort().join();
  const kombin = new Set(simdiki.fits.map(anahtar));
  const items = [...simdiki.items, ...yedek.items.filter((i) => !var_.has(i.id))];
  const gunluk = { ...yedek.gunluk, ...simdiki.gunluk };
  return { ...yedek, ...simdiki, gunluk, items, fits: [...simdiki.fits, ...yedek.fits.filter((f) => !kombin.has(anahtar(f)))] };
}

// Dosyası bulunmayan fotoğrafı boşaltır; parça çizimiyle görünmeye devam eder
export const fotoAyikla = (veri, olan) => ({ ...veri, items: veri.items.map((i) => (i.foto && !olan.has(i.foto) ? { ...i, foto: '' } : i)) });
