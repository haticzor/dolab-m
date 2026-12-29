// Kategoriler, renkler ve kombin önerme mantığı
export const CAT = { ust: 'Üst', alt: 'Alt', elbise: 'Elbise', dis: 'Dış giyim', ayakkabi: 'Ayakkabı', canta: 'Çanta', aksesuar: 'Aksesuar' };
export const SEA = { yaz: 'Yaz', bahar: 'Bahar', kis: 'Kış' };
export const STY = { gunluk: 'Günlük', is: 'İş', sik: 'Şık', spor: 'Spor' };
// [ad, renk kodu, renk tonu (derece)]; tonu null olanlar nötr sayılır
export const COL = {
  siyah: ['Siyah', '#26242a', null], beyaz: ['Beyaz', '#f6f4f0', null], gri: ['Gri', '#92949a', null],
  bej: ['Bej', '#d9c3a0', null], kahve: ['Kahverengi', '#75492d', null], lacivert: ['Lacivert', '#1f2b55', null],
  mavi: ['Mavi', '#3f7fd6', 215], yesil: ['Yeşil', '#3f8a55', 140], sari: ['Sarı', '#f0c93a', 48],
  turuncu: ['Turuncu', '#ea7d2c', 26], kirmizi: ['Kırmızı', '#cc2b35', 356], pembe: ['Pembe', '#ee8fb0', 338], mor: ['Mor', '#7d4fa8', 272],
};

export const renk = (i) => COL[i.renk] || COL.gri;
export const adi = (i) => i.ad || `${renk(i)[0]} ${CAT[i.kat].toLocaleLowerCase('tr')}`;
export const uygun = (i, alan, deger) => !deger || !i[alan]?.length || i[alan].includes(deger);
export const buMevsim = (ay = new Date().getMonth()) => (ay > 4 && ay < 9 ? 'yaz' : ay > 10 || ay < 2 ? 'kis' : 'bahar');

export function uyum(parcalar) {
  const t = [...new Set(parcalar.map((i) => i.renk))].map((r) => COL[r]?.[2]).filter((h) => h != null);
  if (!t.length) return [3, 'Hepsi nötr renkler, birbirini tamamlıyor.'];
  if (t.length === 1) return [4, 'Tek canlı renk var, geri kalanı onu öne çıkarıyor.'];
  if (t.length === 2) {
    const z = Math.abs(t[0] - t[1]);
    const fark = Math.min(z, 360 - z);
    if (fark <= 45) return [3, 'Birbirine yakın tonlar yan yana.'];
    if (fark >= 140) return [2.5, 'Zıt renkler, dikkat çeken bir kombin.'];
    return [1, 'Renkli ve cesur bir karışım.'];
  }
  return [0, 'Renkli ve cesur bir karışım.'];
}

// simdi: {kategori: parça}, sabit: [kategori]. Uygun parça yoksa null döner.
export function kombinOner(items, { mevsim, tarz, simdi = {}, sabit = [], dis, ceza }) {
  const tut = Object.fromEntries(sabit.filter((k) => simdi[k]).map((k) => [k, simdi[k]]));
  const P = Object.fromEntries(Object.keys(CAT).map((k) => [k, tut[k] ? [tut[k]]
    : items.filter((i) => i.kat === k && !i.kirli && uygun(i, 'mevsim', mevsim) && uygun(i, 'tarz', tarz))]));
  const elbiseli = P.elbise.length > 0 && !tut.ust && !tut.alt;
  const ikili = P.ust.length > 0 && P.alt.length > 0 && !tut.elbise;
  if (!elbiseli && !ikili) return null;
  const sec = (a) => a[Math.floor(Math.random() * a.length)];
  const anahtar = (o) => Object.values(o).map((i) => i.id).sort().join();
  const eski = anahtar(simdi);
  let iyi = null;
  let puan = -Infinity;
  for (let n = 0; n < 80; n++) {
    const o = {};
    if (elbiseli && (!ikili || Math.random() < 0.35)) o.elbise = sec(P.elbise);
    else { o.ust = sec(P.ust); o.alt = sec(P.alt); }
    if (P.dis.length && (tut.dis || (dis ?? mevsim !== 'yaz'))) o.dis = sec(P.dis);
    for (const k of ['ayakkabi', 'canta', 'aksesuar']) if (P[k].length) o[k] = sec(P[k]);
    const p = uyum(Object.values(o))[0] + Math.random() * 2 - (anahtar(o) === eski ? 5 : 0) - (ceza ? ceza(o) : 0);
    if (p > puan) { puan = p; iyi = o; }
  }
  return iyi;
}
