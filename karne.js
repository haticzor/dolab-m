// Dolap karnesi: takvime ve fiyatlara göre dolabın özeti
import { CAT, COL, SEA, uygun, uyum } from './kombin';
import { gunAdi, gunFark } from './gunluk';

// "1.250,50", "1250.5", "₺ 300" gibi yazımları okur. Boşsa 0, anlaşılmazsa null.
export function fiyatOku(m) {
  let t = String(m ?? '').replace(/(₺|TL|\s)/gi, '');
  if (!t) return 0;
  if (!/^\d[\d.,]*$/.test(t)) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) && n <= 1e7 ? Math.round(n * 100) / 100 : null;
}
export function para(n) {
  const y = n >= 100 ? Math.round(n) : Math.round(n * 100) / 100;
  const [a, b] = String(y).split('.');
  return `${a.replace(/\B(?=(\d{3})+$)/g, '.')}${b ? ',' + b.padEnd(2, '0') : ''} TL`;
}

// id'nin başındaki zaman damgasından eklenme günü; okunamazsa null
export function eklenme(id) {
  const t = parseInt(String(id).slice(0, 8), 36);
  return t > 1.7e12 && t < 4e12 ? gunAdi(new Date(t)) : null;
}

export const DONEM = { ay: 'Son 30 gün', uc: 'Son 3 ay', hep: 'Hepsi' };
const GUN = { ay: 30, uc: 90, hep: Infinity };

export function karne(veri, donem = 'hep', bugun = gunAdi()) {
  const { items } = veri;
  const hep = {};
  const say = {};
  let gun = 0;
  let ilk = -1; // takvimdeki ilk kaydın üzerinden geçen gün
  for (const [g, ids] of Object.entries(veri.gunluk || {})) {
    const f = gunFark(g, bugun);
    if (f < 0) continue; // plan, henüz giyilmedi
    ilk = Math.max(ilk, f);
    const icinde = f < GUN[donem];
    if (icinde) gun++;
    for (const i of new Set(ids)) {
      const h = (hep[i] = hep[i] || { n: 0, once: Infinity });
      h.n++; h.once = Math.min(h.once, f);
      if (icinde) say[i] = (say[i] || 0) + 1;
    }
  }
  const giyilen = items.filter((i) => say[i.id]);
  const sirala = (l, f) => [...l].sort((a, b) => f(b) - f(a));
  const grup = (tablo, alan) => sirala(Object.entries(tablo).map(([k, v]) => ({ k, ad: Array.isArray(v) ? v[0] : v, renk: Array.isArray(v) ? v[1] : null, n: items.filter((i) => i[alan] === k).length })).filter((x) => x.n), (x) => x.n);

  // Unutulanlar: 60 gündür giyilmeyen ya da takvim ve kıyafet en az 14 günlükken hiç giyilmeyen
  const unutulan = items.map((p) => {
    const h = hep[p.id];
    const e = eklenme(p.id);
    const yas = Math.min(ilk, e ? gunFark(e, bugun) : Infinity);
    return h ? { p, gun: h.once, hic: false } : { p, gun: yas, hic: true };
  }).filter((x) => (x.hic ? x.gun >= 14 : x.gun >= 60)).sort((a, b) => b.hic - a.hic || b.gun - a.gun);

  const fiyatli = items.filter((i) => i.fiyat > 0);
  const maliyet = fiyatli.map((p) => ({ p, n: hep[p.id]?.n || 0, bir: p.fiyat / Math.max(1, hep[p.id]?.n || 0) }));
  return {
    gun, adet: items.length, giyilen: giyilen.length, oran: items.length ? Math.round((giyilen.length / items.length) * 100) : 0,
    enCok: sirala(giyilen, (i) => say[i.id]).slice(0, 5).map((p) => ({ p, n: say[p.id] })),
    unutulan, yeni: ilk < 14, renkler: grup(COL, 'renk'), kategoriler: grup(CAT, 'kat'),
    toplam: fiyatli.reduce((t, i) => t + i.fiyat, 0), fiyatli: fiyatli.length,
    karli: maliyet.filter((x) => x.n > 1).sort((a, b) => a.bir - b.bir).slice(0, 3),
    bekleyen: maliyet.filter((x) => x.n <= 1).sort((a, b) => b.bir - a.bir).slice(0, 3),
    eksik: eksikler(items), kombin: kombinSayisi(items),
  };
}
export const giyimSayisi = (veri, id, bugun = gunAdi()) => Object.entries(veri.gunluk || {}).filter(([g, l]) => gunFark(g, bugun) >= 0 && l.includes(id)).length;

const ortak = (a, b, alan) => !a[alan]?.length || !b[alan]?.length || a[alan].some((x) => b[alan].includes(x));
const yakisir = (a, b) => ortak(a, b, 'mevsim') && ortak(a, b, 'tarz') && uyum([a, b])[0] >= 3;
export function kombinSayisi(items) {
  const u = items.filter((i) => i.kat === 'ust');
  const a = items.filter((i) => i.kat === 'alt');
  return items.filter((i) => i.kat === 'elbise').length + u.reduce((t, x) => t + a.filter((y) => yakisir(x, y)).length, 0);
}

// Kolay eşleşen renkler önce gelir
const SIRA = ['siyah', 'lacivert', 'bej', 'beyaz', 'gri', 'kahve', 'mavi', 'pembe', 'yesil', 'kirmizi', 'mor', 'sari', 'turuncu'];
// En çok yeni kombin çıkaracak parçalar ve mevsim boşlukları
export function eksikler(items) {
  if (!items.length) return [];
  const l = [];
  const say = (k, m) => items.filter((i) => i.kat === k && uygun(i, 'mevsim', m)).length;
  for (const [m, ad] of Object.entries(SEA)) {
    if (say('elbise', m)) continue;
    const yok = ['ust', 'alt'].filter((k) => !say(k, m));
    if (yok.length) l.push({ tur: 'bosluk', metin: `${ad} için ${yok.map((k) => CAT[k].toLocaleLowerCase('tr')).join(' ve ')} giyimin yok.` });
  }
  if (!say('dis', 'kis')) l.push({ tur: 'bosluk', metin: 'Kışlık dış giyimin yok.' });
  if (!say('ayakkabi', '')) l.push({ tur: 'bosluk', metin: 'Dolabında ayakkabı yok.' });
  const aday = [];
  for (const kat of ['alt', 'ust']) {
    const esi = items.filter((i) => i.kat === (kat === 'alt' ? 'ust' : 'alt'));
    const en = SIRA.filter((r) => !items.some((i) => i.kat === kat && i.renk === r))
      .map((renk, n) => ({ tur: 'parca', kat, renk, n: esi.filter((e) => yakisir(e, { renk, mevsim: [], tarz: [] })).length, sira: n }))
      .sort((a, b) => b.n - a.n || a.sira - b.sira)[0];
    if (en?.n >= 2) aday.push({ ...en, metin: `${COL[en.renk][0]} bir ${CAT[kat].toLocaleLowerCase('tr')} eklersen ${en.n} yeni kombin çıkar.` });
  }
  return [...l, ...aday.sort((a, b) => b.n - a.n)];
}
