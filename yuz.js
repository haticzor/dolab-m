import React from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';

// Mankenin çizim yüzü. Yüzden ölçülen özelliklerle (Olcum.java) mankenin kendi tarzında çizilir.
export const GOZLER = { koyu: ['Koyu kahve', '#4a2b1c'], kahve: ['Kahve', '#7b4b28'], ela: ['Ela', '#9a7434'], yesil: ['Yeşil', '#5f8f56'], mavi: ['Mavi', '#4f8fc4'], gri: ['Gri', '#7f909c'] };
export const DUDAKLAR = { dogal: ['Doğal', '#c9736b'], pembe: ['Pembe', '#e0568f'], kirmizi: ['Kırmızı', '#c8283c'], mercan: ['Mercan', '#ea6a55'], bordo: ['Bordo', '#8a2340'] };
export const EKLER = { kirpik: 'Kirpik', allik: 'Allık', cil: 'Çil', gozluk: 'Gözlük', ben: 'Ben' };

const hex = (n) => '#' + Math.round(n).toString(16).padStart(6, '0');
const kanal = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const karistir = (a, b, t) => { const x = kanal(a); const y = kanal(b); return '#' + x.map((v, i) => Math.round(v * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join(''); };

// Fotoğrafta iris küçük ve gölgelidir; tek tek renk yerine en yakın göz rengi seçilir
function gozSec(n) {
  if (n < 0) return 'kahve';
  const [r, g, b] = kanal(hex(n));
  const p = (r + g + b) / 3 || 1;
  if (b > r * 1.06) return 'mavi';
  if (g > r * 1.04) return 'yesil';
  if (r - b < p * 0.1) return p > 85 ? 'gri' : 'koyu';
  if (p < 62) return 'koyu';
  return p > 105 && g > r * 0.8 ? 'ela' : 'kahve';
}

// Loş ya da soğuk ışıkta grileşen teni canlandırır
export function tenDuzelt(h) {
  const [r, g, b] = kanal(h);
  const p = 0.3 * r + 0.59 * g + 0.11 * b;
  if (r > g * 1.16 && r > b * 1.32) return h;
  const hedef = [p * 1.21, p * 0.945, p * 0.73];
  const t = Math.min(1, Math.max((1.16 - r / g) / 0.16, (1.32 - r / b) / 0.32) + 0.6);
  return '#' + [r, g, b].map((v, i) => Math.min(255, Math.round(v * (1 - t) + hedef[i] * t)).toString(16).padStart(2, '0')).join('');
}

// Kumral ve sarı saç fotoğrafta yeşile kaçabilir; gri saça dokunma
function sacDuzelt(h) {
  const [r, g, b] = kanal(h);
  if (Math.max(r, g, b) - Math.min(r, g, b) < 25 || g <= r * 0.78) return h;
  return '#' + [r, r * 0.78, Math.min(b, r * 0.56)].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

// Olcum.olc dizisinden kaydedilecek yüz
export function yuzKur(o) {
  return {
    goz: gozSec(o[0]), acik: o[1], kas: [Math.max(o[2], o[3] - 0.7), o[3], Math.max(o[4], o[3] - 1.5)], kalin: o[5], kasRenk: o[6] < 0 ? '#4a2c22' : karistir(hex(o[6]), '#2a1710', 0.35),
    agizW: o[7], agizY: o[8], gul: o[9], dis: o[10] > 0, dudak: 'kendi', dudakRenk: o[11] < 0 ? '#c9736b' : karistir(hex(o[11]), '#d2526a', 0.35),
    burunY: o[12], sacRenk: o[13] < 0 ? '' : sacDuzelt(hex(o[13])), ekler: ['kirpik', 'allik'],
  };
}

const f = (n) => Math.round(n * 100) / 100;

export function CizimYuz({ y, cizgi }) {
  const iris = (GOZLER[y.goz] || GOZLER.kahve)[1];
  const dudak = y.dudak === 'kendi' ? y.dudakRenk : (DUDAKLAR[y.dudak] || DUDAKLAR.dogal)[1];
  const var_ = (k) => y.ekler.includes(k);
  const h = 1.9 + (y.acik - 1.8) * 0.42; // göz yarı yüksekliği
  const gy = 42.5;
  const koyu = '#2a1218';
  const goz = (yon) => {
    const X = (d) => f(100 + yon * (8 + d)); // d: içten dışa
    const ak = `M${X(-4)} ${f(gy + 0.7)}C${X(-2.4)} ${f(gy - h * 1.15)} ${X(1.8)} ${f(gy - h * 1.35)} ${X(4.1)} ${f(gy - 0.5)}C${X(2.4)} ${f(gy + h * 1.05)} ${X(-1.8)} ${f(gy + h * 1.1)} ${X(-4)} ${f(gy + 0.7)}Z`;
    const kapak = `M${X(-4.1)} ${f(gy + 0.8)}C${X(-2.4)} ${f(gy - h * 1.15)} ${X(1.8)} ${f(gy - h * 1.4)} ${X(4.6)} ${f(gy - 0.9)}`;
    const [ic, orta, dis] = y.kas.map((k) => gy - k * 1.02 - 0.7 - (h - 2) * 0.6);
    const t = y.kalin * 0.8;
    const kas = `M${X(-5)} ${f(ic - t * 0.45)}Q${X(1.2)} ${f(orta - t * 0.6 - (orta < (ic + dis) / 2 ? 0.5 : 0))} ${X(6)} ${f(dis)}Q${X(1.2)} ${f(orta + t * 0.5 - (orta < (ic + dis) / 2 ? 0.4 : 0))} ${X(-4.8)} ${f(ic + t * 0.55)}Q${X(-5.4)} ${f(ic)} ${X(-5)} ${f(ic - t * 0.45)}Z`;
    const id = yon < 0 ? 'gozSol' : 'gozSag';
    return (
      <G key={id}>
        <Defs><ClipPath id={id}><Path d={ak} /></ClipPath></Defs>
        <Path d={ak} fill="#fffdfb" />
        <G clipPath={`url(#${id})`}>
          <Circle cx={X(0.1)} cy={f(gy - 0.2)} r="2.5" fill={iris} />
          <Circle cx={X(0.1)} cy={f(gy - 0.2)} r="2.5" fill="none" stroke={karistir(iris, koyu, 0.55)} strokeWidth="0.5" />
          <Circle cx={X(0.1)} cy={f(gy - 0.2)} r="1.25" fill={koyu} />
        </G>
        <Circle cx={f(100 + yon * 8.1 + 0.9)} cy={f(gy - 1.1)} r="0.75" fill="#fff" />
        <Path d={kapak} fill="none" stroke={koyu} strokeWidth="1.1" strokeLinecap="round" />
        {var_('kirpik') && <Path d={`M${X(4.3)} ${f(gy - 0.7)}L${X(6)} ${f(gy - 2.3)}M${X(3.1)} ${f(gy - h * 0.72)}L${X(4.6)} ${f(gy - h * 0.72 - 2)}M${X(1.6)} ${f(gy - h * 0.98)}L${X(2.5)} ${f(gy - h * 0.98 - 1.6)}`} fill="none" stroke={koyu} strokeWidth="0.75" strokeLinecap="round" />}
        <Path d={kas} fill={y.kasRenk} />
      </G>
    );
  };
  const w = Math.max(4.6, Math.min(8, y.agizW * 0.46));
  const my = Math.max(54, Math.min(57, y.agizY - 0.4));
  const g = y.gul;
  const kose = f(my - g * 1.3);
  const ustD = `M${f(100 - w)} ${kose}Q${f(100 - w * 0.5)} ${f(my - 1.5 - g * 0.2)} ${f(100 - w * 0.2)} ${f(my - 1.6)}Q100 ${f(my - 0.9)} ${f(100 + w * 0.2)} ${f(my - 1.6)}Q${f(100 + w * 0.5)} ${f(my - 1.5 - g * 0.2)} ${f(100 + w)} ${kose}`;
  const orta = f(my + g * 1.5);
  const koyuDudak = karistir(dudak, '#4a0f1c', 0.45);
  return (
    <G>
      {var_('allik') && <G opacity="0.28"><Ellipse cx="88.5" cy="50" rx="3.6" ry="2.3" fill="#ff5f7e" /><Ellipse cx="111.5" cy="50" rx="3.6" ry="2.3" fill="#ff5f7e" /></G>}
      {var_('cil') && [[88, 48], [90.5, 49.6], [92.8, 47.9], [86.6, 50.2], [89.6, 51.6]].map(([a, b]) => [a, 200 - a].map((x) => <Circle key={x + '-' + b} cx={x} cy={b} r="0.45" fill={karistir(cizgi, '#6b3018', 0.4)} opacity="0.8" />))}
      {goz(-1)}{goz(1)}
      <Path d={`M98.300 ${f(y.burunY - 0.2)}Q100 ${f(y.burunY + 1.4)} 101.700 ${f(y.burunY - 0.2)}`} fill="none" stroke={karistir(cizgi, '#6b2f1c', 0.25)} strokeWidth="0.95" strokeLinecap="round" />
      {y.dis ? (
        <>
          <Path d={`${ustD}Q100 ${f(my + 7.2)} ${f(100 - w)} ${kose}Z`} fill={dudak} />
          <Path d={`M${f(100 - w * 0.84)} ${f(+kose + 0.35)}Q100 ${f(my + 1)} ${f(100 + w * 0.84)} ${f(+kose + 0.35)}Q100 ${f(my + 5)} ${f(100 - w * 0.84)} ${f(+kose + 0.35)}Z`} fill="#fff" stroke={koyuDudak} strokeWidth="0.35" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <Path d={`${ustD}Q100 ${f(+orta + 3.8)} ${f(100 - w)} ${kose}Z`} fill={dudak} />
          <Path d={`M${f(100 - w)} ${kose}Q100 ${f(+orta + 0.6)} ${f(100 + w)} ${kose}`} fill="none" stroke={koyuDudak} strokeWidth="0.7" strokeLinecap="round" />
        </>
      )}
      {var_('ben') && <Circle cx="108.5" cy="53.2" r="0.6" fill="#4a2418" />}
      {var_('gozluk') && <Path d="M85.500 42.500a6.500 5.600 0 1 0 13 0a6.500 5.600 0 1 0 -13 0ZM101.500 42.500a6.500 5.600 0 1 0 13 0a6.500 5.600 0 1 0 -13 0ZM98.500 41.800Q100 40.800 101.500 41.800M85.500 41.500L82.500 40.300M114.500 41.500L117.500 40.300" fill="none" stroke="#3a2030" strokeWidth="1" strokeLinecap="round" />}
    </G>
  );
}
