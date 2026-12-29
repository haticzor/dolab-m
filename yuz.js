import React from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';
import { YUZ0, cene, kasAgiz } from './sekil';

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

// Olcum.olc dizisinden yüz: { yuz, sacYuz }
export function yuzKur(o) {
  return {
    yuz: {
      ...YUZ0, goz: gozSec(o[0]), dis: o[10] > 0, dudak: 'kendi', dudakRenk: o[11] < 0 ? '#c9736b' : karistir(hex(o[11]), '#d2526a', 0.35),
      kasRenk: o[6] < 0 ? '' : karistir(hex(o[6]), '#2a1710', 0.35), gozBoy: Math.max(0.88, Math.min(1.15, 1 + (o[1] - 3.6) * 0.12)),
      ...kasAgiz([Math.max(o[2], o[3] - 0.7), o[3], Math.max(o[4], o[3] - 1.5)], o[5], o[7], o[9]),
    },
    sacYuz: o[13] < 0 ? '' : sacDuzelt(hex(o[13])),
  };
}

const f = (n) => Math.round(n * 100) / 100;

// y: YUZ0 düzeninde yüz; kas: kaş rengi yoksa saça uyan renk
export function CizimYuz({ y, cizgi, kas, far }) {
  const iris = (GOZLER[y.goz] || GOZLER.kahve)[1];
  const dudak = y.dudak === 'kendi' && y.dudakRenk ? y.dudakRenk : (DUDAKLAR[y.dudak] || DUDAKLAR.dogal)[1];
  const var_ = (k) => y.ekler.includes(k);
  const h = 2.6;
  const gy = 42.5;
  const koyu = '#2a1218';
  const gx = 8 * (0.45 + 0.55 * y.en) + y.gozAra;
  const c = cene(y);
  const aci = y.gozEgim * Math.PI / 180;
  const goz = (yon) => {
    // Göz merkezine göre nokta: d içten dışa, e aşağı; k ölçek
    const N = (d, e, k = y.gozBoy, eg = aci) => [100 + yon * (gx + (d * Math.cos(eg) + e * Math.sin(eg)) * k), gy + (e * Math.cos(eg) - d * Math.sin(eg)) * k];
    const P = (...a) => N(...a).map(f).join(' ');
    const ak = `M${P(-4, 0.7)}C${P(-2.4, -h * 1.15)} ${P(1.8, -h * 1.35)} ${P(4.1, -0.5)}C${P(2.4, h * 1.05)} ${P(-1.8, h * 1.1)} ${P(-4, 0.7)}Z`;
    const [ix, iy] = N(0.1, -0.2);
    // Kaş gözün üstünde ayrı ölçekte durur
    const K = (d, e) => P(d, e, 1, aci * 0.6);
    const orta = -(5.9 + y.kasYuk + (y.gozBoy - 1) * 3);
    const uc = orta + y.kasKavis;
    const t = y.kasKalin * 0.8;
    const kv = y.kasKavis * 0.8;
    const kasD = `M${K(-5, uc - t * 0.45)}Q${K(1.2, orta - t * 0.6 - kv * 0.4)} ${K(6, uc + 0.3)}Q${K(1.2, orta + t * 0.5 - kv * 0.3)} ${K(-4.8, uc + t * 0.55)}Q${K(-5.4, uc)} ${K(-5, uc - t * 0.45)}Z`;
    const id = yon < 0 ? 'gozSol' : 'gozSag';
    const r = y.gozBoy;
    return (
      <G key={id}>
        <Defs><ClipPath id={id}><Path d={ak} /></ClipPath></Defs>
        {!!far && <Path d={`M${P(-4.3, 0.2)}C${P(-3, -h * 1.7)} ${P(2, -h * 2.1)} ${P(6.2, -2.4)}C${P(4.6, -1)} ${P(-1, -h * 1.3)} ${P(-4.3, 0.2)}Z`} fill={far} opacity="0.62" />}
        <Path d={ak} fill="#fffdfb" />
        <G clipPath={`url(#${id})`}>
          <Circle cx={f(ix)} cy={f(iy)} r={f(2.5 * r)} fill={iris} />
          <Circle cx={f(ix)} cy={f(iy)} r={f(2.5 * r)} fill="none" stroke={karistir(iris, koyu, 0.55)} strokeWidth="0.5" />
          <Circle cx={f(ix)} cy={f(iy)} r={f(1.25 * r)} fill={koyu} />
        </G>
        <Circle cx={f(ix + 0.9 * r)} cy={f(iy - 0.9 * r)} r={f(0.75 * r)} fill="#fff" />
        <Path d={`M${P(-4.1, 0.8)}C${P(-2.4, -h * 1.15)} ${P(1.8, -h * 1.4)} ${P(4.6, -0.9)}`} fill="none" stroke={koyu} strokeWidth="1.1" strokeLinecap="round" />
        {var_('kirpik') && <Path d={`M${P(4.3, -0.7)}L${P(6, -2.3)}M${P(3.1, -h * 0.72)}L${P(4.6, -h * 0.72 - 2)}M${P(1.6, -h * 0.98)}L${P(2.5, -h * 0.98 - 1.6)}`} fill="none" stroke={koyu} strokeWidth="0.75" strokeLinecap="round" />}
        <Path d={kasD} fill={y.kasRenk || kas} />
      </G>
    );
  };
  const w = 6 * y.agiz * (0.6 + 0.4 * y.en);
  const my = 55.3 + c * 0.62;
  const by = 50 + c * 0.25;
  const g = y.gul;
  const dd = y.dudakDol;
  const kose = f(my - g * 1.3);
  const ustD = `M${f(100 - w)} ${kose}Q${f(100 - w * 0.5)} ${f(my - 1.5 * dd - g * 0.2)} ${f(100 - w * 0.2)} ${f(my - 1.6 * dd)}Q100 ${f(my - 0.9 * dd)} ${f(100 + w * 0.2)} ${f(my - 1.6 * dd)}Q${f(100 + w * 0.5)} ${f(my - 1.5 * dd - g * 0.2)} ${f(100 + w)} ${kose}`;
  const orta = my + g * 1.5;
  const koyuDudak = karistir(dudak, '#4a0f1c', 0.45);
  const yanak = 11.5 * y.en;
  return (
    <G>
      {var_('allik') && <G opacity="0.28"><Ellipse cx={f(100 - yanak)} cy="50" rx="3.6" ry="2.3" fill="#ff5f7e" /><Ellipse cx={f(100 + yanak)} cy="50" rx="3.6" ry="2.3" fill="#ff5f7e" /></G>}
      {var_('cil') && [[12, 48], [9.5, 49.6], [7.2, 47.9], [13.4, 50.2], [10.4, 51.6]].map(([a, b]) => [-1, 1].map((q) => <Circle key={q + '-' + a} cx={f(100 + q * a * y.en)} cy={b} r="0.45" fill={karistir(cizgi, '#6b3018', 0.4)} opacity="0.8" />))}
      {goz(-1)}{goz(1)}
      <Path d={`M${f(100 - 1.8 * y.burun)} ${f(by - 0.3 * y.burun)}Q100 ${f(by + 1.5 * y.burun)} ${f(100 + 1.8 * y.burun)} ${f(by - 0.3 * y.burun)}`} fill="none" stroke={karistir(cizgi, '#6b2f1c', 0.25)} strokeWidth="0.95" strokeLinecap="round" />
      {y.burun > 1.25 && <Path d={`M${f(100 - 2.3 * y.burun)} ${f(by - 1.3 * y.burun)}Q${f(100 - 2.7 * y.burun)} ${f(by)} ${f(100 - 1.9 * y.burun)} ${f(by + 0.1)}M${f(100 + 2.3 * y.burun)} ${f(by - 1.3 * y.burun)}Q${f(100 + 2.7 * y.burun)} ${f(by)} ${f(100 + 1.9 * y.burun)} ${f(by + 0.1)}`} fill="none" stroke={karistir(cizgi, '#6b2f1c', 0.1)} strokeWidth="0.75" strokeLinecap="round" />}
      {y.dis ? (
        <>
          <Path d={`${ustD}Q100 ${f(my + 5 + g + 1.3 * dd)} ${f(100 - w)} ${kose}Z`} fill={dudak} />
          <Path d={`M${f(100 - w * 0.84)} ${f(kose + 0.35)}Q100 ${f(my + 1)} ${f(100 + w * 0.84)} ${f(kose + 0.35)}Q100 ${f(my + 3.9 + g)} ${f(100 - w * 0.84)} ${f(kose + 0.35)}Z`} fill="#fff" stroke={koyuDudak} strokeWidth="0.35" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <Path d={`${ustD}Q100 ${f(orta + 0.6 + 3.2 * dd)} ${f(100 - w)} ${kose}Z`} fill={dudak} />
          <Path d={`M${f(100 - w)} ${kose}Q100 ${f(orta + 0.6)} ${f(100 + w)} ${kose}`} fill="none" stroke={koyuDudak} strokeWidth="0.7" strokeLinecap="round" />
        </>
      )}
      {var_('ben') && <Circle cx={f(100 + 8.5 * y.en)} cy={f(53.2 + c * 0.5)} r="0.6" fill="#4a2418" />}
      {var_('gozluk') && (
        <G fill="none" stroke="#3a2030" strokeWidth="1">
          <Ellipse cx={f(100 - gx)} cy={gy} rx={f(6 * y.gozBoy + 0.4)} ry={f(5.2 * y.gozBoy + 0.4)} fill="none" stroke="#3a2030" strokeWidth="1" /><Ellipse cx={f(100 + gx)} cy={gy} rx={f(6 * y.gozBoy + 0.4)} ry={f(5.2 * y.gozBoy + 0.4)} fill="none" stroke="#3a2030" strokeWidth="1" />
          <Path d={`M${f(100 - gx + 6 * y.gozBoy + 0.4)} 41.8Q100 40.8 ${f(100 + gx - 6 * y.gozBoy - 0.4)} 41.8M${f(100 - gx - 6 * y.gozBoy - 0.4)} 41.5L${f(100 - 18 * y.en)} 40M${f(100 + gx + 6 * y.gozBoy + 0.4)} 41.5L${f(100 + 18 * y.en)} 40`} fill="none" stroke="#3a2030" strokeWidth="1" strokeLinecap="round" />
        </G>
      )}
    </G>
  );
}
