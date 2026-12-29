// Mankenin şekillendirilebilen yüzü, saçı ve bedeni. Hesaplar 200x400 çizim üzerindedir, orta çizgi x=100.

const ara = (v, a, b) => Math.max(a, Math.min(b, v));
const yum = (y, a, b) => { const t = ara((y - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const f = (n) => Math.round(n * 100) / 100;

// Kaydırıcılar: [alan, ad, en az, en çok]
export const YUZ_AYAR = [
  ['en', 'Yüz genişliği', 0.86, 1.16], ['boy', 'Çene uzunluğu', 0.85, 1.18], ['cene', 'Çene (sivri, köşeli)', 0.12, 1],
  ['gozBoy', 'Göz büyüklüğü', 0.75, 1.35], ['gozAra', 'Göz aralığı', -1.6, 1.8], ['gozEgim', 'Göz çekikliği', -8, 14],
  ['kasKalin', 'Kaş kalınlığı', 0.4, 2.2], ['kasYuk', 'Kaş yüksekliği', -1.2, 2.2], ['kasKavis', 'Kaş kavisi', 0, 2.4],
  ['burun', 'Burun büyüklüğü', 0.6, 1.9], ['agiz', 'Ağız genişliği', 0.7, 1.4], ['dudakDol', 'Dudak dolgunluğu', 0.6, 1.9], ['gul', 'Gülümseme', 0, 1],
];
export const SAC_AYAR = [['sacUz', 'Saç uzunluğu', 0.5, 2], ['sacHacim', 'Saç hacmi', 0.75, 1.6]];
export const BEDEN_AYAR = [
  ['boy', 'Boy', 0.84, 1.04], ['omuz', 'Omuz', 0.86, 1.24], ['gogus', 'Göğüs', 0.86, 1.4], ['bel', 'Bel', 0.86, 1.6],
  ['kalca', 'Kalça', 0.86, 1.45], ['kol', 'Kol', 0.85, 1.5], ['bacak', 'Bacak', 0.85, 1.4],
];

export const YUZ0 = { goz: 'kahve', dudak: 'dogal', dudakRenk: '', kasRenk: '', dis: false, ekler: ['kirpik', 'allik'], en: 1, boy: 1, cene: 0.45, gozBoy: 1, gozAra: 0, gozEgim: 0, kasKalin: 1, kasYuk: 0, kasKavis: 0.8, burun: 1, agiz: 1, dudakDol: 1, gul: 0.6 };
export const BEDEN0 = { boy: 1, omuz: 1, gogus: 1, bel: 1, kalca: 1, kol: 1, bacak: 1 };
export const MANKEN0 = { surum: 2, sac: 'kahve', model: 'omuz', kahkul: 'yok', sacUz: 1, sacHacim: 1, fiyonk: true, sapka: 'yok', kupe: 'yok', kolye: 'yok', far: 'yok', sacYuz: '', ten: 'bugday', tenYuz: '', yuz: YUZ0, beden: BEDEN0 };

export const YUZ_TIPLERI = {
  oval: { ad: 'Oval', en: 1, boy: 1, cene: 0.45 }, yuvarlak: { ad: 'Yuvarlak', en: 1.1, boy: 0.9, cene: 0.72 }, kalp: { ad: 'Kalp', en: 1.05, boy: 1.03, cene: 0.2 },
  kare: { ad: 'Köşeli', en: 1.05, boy: 0.97, cene: 1 }, uzun: { ad: 'Uzun', en: 0.93, boy: 1.14, cene: 0.5 },
};
export const BEDEN_TIPLERI = {
  normal: { ad: 'Normal' }, ince: { ad: 'İnce', omuz: 0.94, gogus: 0.92, bel: 0.9, kalca: 0.92, kol: 0.9, bacak: 0.9 },
  dolgun: { ad: 'Dolgun', omuz: 1.1, gogus: 1.24, bel: 1.38, kalca: 1.27, kol: 1.3, bacak: 1.24 }, kum: { ad: 'Kum saati', omuz: 1.05, gogus: 1.14, bel: 0.95, kalca: 1.17, kol: 1.05, bacak: 1.1 },
  armut: { ad: 'Armut', omuz: 0.95, gogus: 0.98, bel: 1.06, kalca: 1.27, bacak: 1.22 }, elma: { ad: 'Elma', omuz: 1.08, gogus: 1.22, bel: 1.42, kalca: 1.08, kol: 1.14, bacak: 1 },
  sporcu: { ad: 'Sporcu', omuz: 1.16, gogus: 1.1, bel: 1.02, kalca: 1.02, kol: 1.2, bacak: 1.14 },
};
export const tipBul = (tipler, v, sifir) => Object.keys(tipler).find((k) => Object.keys(sifir).every((a) => a === 'boy' && sifir === BEDEN0 ? true : Math.abs((tipler[k][a] ?? sifir[a]) - v[a]) < 0.005));

// Çizim yolundaki bütün noktaları fn(x, y) ile taşır (yalnızca büyük harfli komutlar)
export function buk(d, fn) {
  const t = d.match(/[A-Za-z]|-?\d*\.?\d+/g) || [];
  let o = '';
  let k = '';
  let x = 0;
  let y = 0;
  for (let i = 0; i < t.length;) {
    if (/[A-Za-z]/.test(t[i])) { k = t[i++]; if (k === 'Z') { o += 'Z'; continue; } if (k !== 'H' && k !== 'V') o += k; }
    if (k === 'H') { x = +t[i++]; o += 'L'; } else if (k === 'V') { y = +t[i++]; o += 'L'; } else { x = +t[i++]; y = +t[i++]; }
    const [a, b] = fn(x, y);
    o += `${f(a)} ${f(b)} `;
  }
  return o;
}

// --- Yüz
const YUZ_UST = 18;
export const cene = (y) => 46 * y.boy + YUZ_UST - (46 + YUZ_UST); // çenenin normale göre kayması
export function yuzYolu(y) {
  const e = 18 * y.en;
  const b = 64 + cene(y);
  const c = y.cene;
  const yan = 41 + c * 9;
  const alt = 3.5 + c * 11.5;
  return `M100 18C${f(100 + e * 0.58)} 18 ${f(100 + e)} 27 ${f(100 + e)} 39C${f(100 + e)} ${f(yan + 5)} ${f(100 + alt * y.en)} ${f(b - (1 - c) * 1.5)} 100 ${f(b)}C${f(100 - alt * y.en)} ${f(b - (1 - c) * 1.5)} ${f(100 - e)} ${f(yan + 5)} ${f(100 - e)} 39C${f(100 - e)} 27 ${f(100 - e * 0.58)} 18 100 18Z`;
}

// --- Saç: yüz genişliğine uyar, dışa doğru hacim, aşağı doğru uzunluk alır
export function sacFn(m, uzar) {
  const { en } = m.yuz;
  const c = cene(m.yuz);
  const h = m.sacHacim;
  const u = uzar ? m.sacUz : 1;
  return (x, y) => {
    const d = Math.abs(x - 100);
    const nx = d <= 18 ? d * en : 18 * en + (d - 18) * h;
    let ny = y < 18 ? 18 - (18 - y) * (0.55 + 0.45 * h) : y;
    if (y > 64) ny = 64 + (y - 64) * u;
    if (d < 21) ny += c * yum(y, 46, 62) * (1 - yum(d, 14, 21));
    return [100 + Math.sign(x - 100) * nx, ny];
  };
}

// --- Beden
const egri = (l, y) => {
  if (y <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++) if (y <= l[i][0]) { const [a, p] = l[i - 1]; const [b, q] = l[i]; return p + (q - p) * yum(y, a, b); }
  return l[l.length - 1][1];
};
const GOVDE = [[84, 36], [112, 31], [132, 29], [148, 27], [160, 26.5], [176, 30], [194, 36], [212, 38], [236, 37]]; // gövdenin yarı genişliği
const KOL = [[104, 36], [125, 37], [150, 41], [174, 45], [200, 49], [229, 51]]; // kolun ekseni
const BACAK = [[230, 16], [286, 15.5], [322, 16], [344, 14.5], [364, 12], [388, 13.5]]; // bacağın ekseni
const dogru = (l, y) => {
  if (y <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++) if (y <= l[i][0]) return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * (y - l[i - 1][0]) / (l[i][0] - l[i - 1][0]);
  return l[l.length - 1][1];
};
export function bedenFn(b) {
  const K = [[74, 1], [90, b.omuz], [104, b.omuz * 0.6 + b.gogus * 0.4], [120, b.gogus], [156, b.bel], [178, b.bel * 0.45 + b.kalca * 0.55], [206, b.kalca], [238, b.kalca * 0.7 + b.bacak * 0.3]];
  const omuzKay = (b.omuz - 1) * 38;
  return (x, y) => {
    const s = Math.sign(x - 100);
    const d = Math.abs(x - 100);
    const T = dogru(GOVDE, y);
    const kT = egri(K, y);
    // Kol gövdeye girmesin: gövde genişledikçe dışa kayar
    const tasma = Math.max(omuzKay, (T * kT - T) * yum(y, 100, 135));
    const kolX = () => { const c = dogru(KOL, y); return c + (d - c) * (y > 200 ? 1 + (b.kol - 1) * (1 - yum(y, 196, 214)) : b.kol) + tasma + (b.kol - 1) * 3; };
    let n = d * kT;
    if (y > 100 && y < 236) {
      const kolda = yum(d, T + 0.5, T + 3) * yum(y, 100, 122);
      n = n * (1 - kolda) + kolX() * kolda;
    }
    if (y > 222) {
      const w = yum(y, 222, 262);
      const c = dogru(BACAK, y);
      const incel = y > 350 ? 1 + (b.bacak - 1) * 0.35 : b.bacak;
      const kay = (b.kalca - 1) * 7 + (b.bacak - 1) * 9;
      const bacak = d < 1 ? d : Math.max(0.9, c + (d - c) * incel + kay);
      n = n * (1 - w) + bacak * w;
    }
    return [100 + s * n, y];
  };
}
// Fotoğraflı kıyafetin yana esnemesi
export const kiyafetEni = (kat, b) => ({
  ust: Math.max(b.omuz, b.gogus * 0.6 + b.bel * 0.4), dis: Math.max(b.omuz, b.gogus * 0.6 + b.bel * 0.4), elbise: Math.max(b.omuz * 0.5 + b.gogus * 0.5, b.gogus * 0.4 + b.bel * 0.2 + b.kalca * 0.4),
  alt: b.kalca * 0.75 + b.bacak * 0.25, ayakkabi: 1 + ((b.kalca - 1) * 7 + (b.bacak - 1) * 9) / 22,
}[kat] || 1);
export const elKay = (b) => bedenFn(b)(150, 212)[0] - 150;

// Eski sürümün mankenini yeni düzene çevirir
export function goc(m) {
  const y = m.yuzCiz;
  return {
    ...MANKEN0, sac: m.sac || 'kahve', model: m.model || 'omuz', kahkul: m.kahkul || 'yok', sacYuz: m.sacYuz || '', ten: m.ten || 'bugday', tenYuz: m.tenYuz || '',
    yuz: y ? { ...YUZ0, goz: y.goz, dudak: y.dudak, dudakRenk: y.dudakRenk, kasRenk: y.kasRenk, dis: y.dis, ekler: y.ekler, ...kasAgiz(y.kas, y.kalin, y.agizW, y.gul) } : YUZ0,
  };
}
export const kasAgiz = (kas, kalin, agizW, gul) => ({ kasKalin: ara(kalin, 0.5, 2), kasYuk: ara(kas[1] - 5.3, -1.2, 1.6), kasKavis: ara(kas[1] - (kas[0] + kas[2]) / 2, 0.2, 2), agiz: ara(agizW / 13, 0.75, 1.3), gul: ara(gul, 0, 1) });
