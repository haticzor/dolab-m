import { elKay, kiyafetEni } from './sekil';

// Fotoğraflı kıyafeti 200x400 çizimdeki mankenin bedenine göre boyutlandırır

// [orta x, üst y, genişlik, yükseklik]: ölçü yoksa kullanılan kutu
const KUTU = { alt: [100, 163, 100, 220], ayakkabi: [100, 334, 76, 58], ust: [100, 74, 146, 142], elbise: [100, 74, 152, 270], dis: [100, 71, 164, 180], aksesuar: [100, 68, 52, 38], canta: [164, 204, 60, 74] };
// govde: ölçülen satırlar (0-39) ve mankende olması gereken genişlik; boy: en az ve en çok yükseklik
const BEDEN = {
  ust: { satir: [18, 30], govde: 86, omuz: 112, boy: [132, 175], en: 200 },
  dis: { satir: [18, 30], govde: 96, omuz: 116, boy: [145, 280], en: 200 },
  elbise: { satir: [12, 18], govde: 84, omuz: 108, boy: [215, 305], en: 200 },
  alt: { satir: [1, 4], govde: 76, boy: [85, 222], en: 176 },
};
const orta = (a) => { const s = a.filter((x) => x > 0).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

// olcu: { oran: en/boy, satir: [40 genişlik] }. Sonuç: { x, y, w, h }
export function oturt(kat, olcu, ayar = {}, beden = null) {
  const [cx, ust, kw, kh] = KUTU[kat];
  const oran = olcu?.oran || kw / kh;
  let w = Math.min(kw, kh * oran);
  const b = BEDEN[kat];
  // Her satır doluysa arka plan silinmemiştir, ölçü anlamsız
  const olculu = olcu?.satir?.some((x) => x < 0.95);
  const g = b && olculu ? orta(olcu.satir.slice(b.satir[0], b.satir[1] + 1)) : 0;
  if (g) {
    w = b.govde / g;
    const o = b.omuz ? orta(olcu.satir.slice(4, 8)) : 0;
    if (o) w = Math.max(w, Math.min(b.omuz / o, w * 1.35));
    w = Math.min(Math.max(w, b.boy[0] * oran), b.boy[1] * oran, b.en);
  }
  w *= ayar.boyut || 1;
  const h = w / oran;
  // Yükseklik aynı kalır, kumaş bedene göre yana esner
  const en = beden ? w * kiyafetEni(kat, beden) : w;
  const mx = cx + (beden && kat === 'canta' ? elKay(beden) : 0);
  return ince({ x: mx - en / 2, y: kat === 'ayakkabi' ? ust + kh - h : ust, w: en, h }, kat, ayar);
}

// Elle ince ayar: en ve boy çarpanı, kaydırma, eğim. Kıyafet yukarıdan, ayakkabı yerden ölçeklenir.
export function ince(k, kat, a) {
  const w = k.w * (a.enO || 1);
  const h = k.h * (a.boyO || 1);
  return { x: k.x + (k.w - w) / 2 + (a.yan || 0), y: (kat === 'ayakkabi' ? k.y + k.h - h : k.y) + (a.kay || 0), w, h, aci: a.aci || 0 };
}
export const AYAR0 = { boyut: 1, kay: 0, yan: 0, enO: 1, boyO: 1, aci: 0 };
export const AYAR_SINIR = { boyut: [0.4, 2.2], enO: [0.5, 1.8], boyO: [0.4, 1.8], aci: [-45, 45], yan: [-90, 90], kay: [-140, 140] };
// Eksik alanları doldurur, sınırların dışını kırpar
export const ayarTemiz = (a) => Object.fromEntries(Object.entries(AYAR0).map(([k, v]) => [k, Number.isFinite(a?.[k]) ? Math.max(AYAR_SINIR[k][0], Math.min(AYAR_SINIR[k][1], a[k])) : v]));
