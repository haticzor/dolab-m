// Uygulama temaları. Her tema bir ana ve bir koyu renkten türetilir.
const kanal = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const kat = (a, b, t) => { const x = kanal(a); const y = kanal(b); return '#' + x.map((v, i) => Math.round(v * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join(''); };
const W = '#ffffff';
const K = '#14060f';

const tema = (ad, ana, koyu, ek = {}) => ({
  ad, pembe: ana, koyu, yazi: koyu, koyuAlt: kat(koyu, K, 0.28), bar: kat(ana, koyu, 0.45), bg: kat(ana, W, 0.83), zemin: kat(ana, W, 0.75), ink: kat(koyu, K, 0.6), soft: kat(koyu, K, 0.25),
  lila: kat(ana, W, 0.45), altin: '#ffc94d', ahsap: kat(ana, W, 0.32), ahsapAcik: kat(ana, W, 0.58), ahsapKoyu: kat(ana, koyu, 0.35), duvar: kat(ana, W, 0.74), duvar2: kat(ana, W, 0.92), cizgi: kat(ana, W, 0.45),
  kart: W, kart2: kat(ana, W, 0.95), fon: W, nokta: kat(ana, W, 0.82), yildiz: W, golge: '#eaa0c7', koyuTema: false, ...ek, 
});

export const TEMALAR = {
  pembe: tema('Pembe', '#ff4fa3', '#d6247f', { bar: '#ff4fa3', bg: '#ffe3f1', zemin: '#ffd3e8', ink: '#5b0f3f', soft: '#9c4a77', lila: '#c9b6ff', ahsap: '#ff8cc6', ahsapKoyu: '#e9619f', ahsapAcik: '#ffb3d8', duvar: '#ffd0e8', duvar2: '#fff0f7', cizgi: '#f5a3cb', koyuAlt: '#a3125c', kart2: '#fff8fc', nokta: '#ffe1ef' }),
  lila: tema('Lila', '#a77bf3', '#7440cf'),
  mavi: tema('Mavi', '#4aa3f0', '#1b67b8'),
  turkuaz: tema('Turkuaz', '#2fbdb9', '#0b7775'),
  yesil: tema('Yeşil', '#6cbf6a', '#2f7a38'),
  seftali: tema('Şeftali', '#ff9466', '#c04a1c'),
  kirmizi: tema('Kırmızı', '#f0525f', '#b81f35'),
  kahve: tema('Kahve', '#b98a63', '#7d4e2b'),
  gece: tema('Gece', '#c86bd8', '#b43fa6', {
    yazi: '#ff9ddb', koyuAlt: '#7c2473', bar: '#4a2560', bg: '#221230', zemin: '#2b183b', ink: '#fbe9ff', soft: '#cfaedb', lila: '#8f78c9', ahsap: '#7a4596', ahsapAcik: '#9a63b6', ahsapKoyu: '#582d72', duvar: '#5d3b75', duvar2: '#694684',
    cizgi: '#7d559a', kart: '#382049', kart2: '#301b40', fon: '#f1e6f6', nokta: '#e2d0ea', yildiz: '#ffe9a8', koyuTema: true,
  }),
};
