// Kombin takvimi: { 'YYYY-AA-GG': [kıyafet id] }
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUNLER = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const iki = (n) => String(n).padStart(2, '0');
export const gunAdi = (d = new Date()) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
const sayi = (g) => { const [y, a, d] = g.split('-').map(Number); return Math.round(Date.UTC(y, a - 1, d) / 864e5); };
export const gunFark = (a, b) => sayi(b) - sayi(a);
export const gunYaz = (g) => { const [y, a, d] = g.split('-').map(Number); return `${d} ${AYLAR[a - 1]} ${GUN_UZUN[(sayi(g) + 3) % 7]}`; };
const GUN_UZUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

// Ayın hücreleri, pazartesiden başlar; boş günler null
export function ayGunleri(y, a) {
  const bos = (new Date(y, a, 1).getDay() + 6) % 7;
  const n = new Date(y, a + 1, 0).getDate();
  const l = [...Array(bos).fill(null), ...Array.from({ length: n }, (_, i) => `${y}-${iki(a + 1)}-${iki(i + 1)}`)];
  while (l.length % 7) l.push(null);
  return l;
}

// Yakında giyilenleri öneride geriye atan puan
export function tekrarCezasi(gunluk, bugun = gunAdi()) {
  const giyim = {};
  const cift = {};
  for (const [g, ids] of Object.entries(gunluk || {})) {
    const f = gunFark(g, bugun);
    if (f < 0 || f > 10) continue;
    for (const i of ids) giyim[i] = Math.min(giyim[i] ?? 99, f);
    cift[f] = new Set(ids);
  }
  return (o) => {
    const ana = [o.elbise, o.ust, o.alt].filter(Boolean).map((p) => p.id);
    let c = 0;
    for (const i of ana) if (giyim[i] <= 3) c += 1.3;
    if (Object.values(cift).some((s) => ana.every((i) => s.has(i)))) c += 3;
    return c;
  };
}

export const parcaCikar = (gunluk, id) => Object.fromEntries(Object.entries(gunluk || {}).map(([g, l]) => [g, l.filter((x) => x !== id)]).filter(([, l]) => l.length));
