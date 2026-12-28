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
  const y = (kat === 'ayakkabi' ? ust + kh - h : ust) + (ayar.kay || 0);
  // Yükseklik aynı kalır, kumaş bedene göre yana esner
  const en = beden ? w * kiyafetEni(kat, beden) : w;
  const mx = cx + (beden && kat === 'canta' ? elKay(beden) : 0);
  return { x: mx - en / 2, y, w: en, h };
}
