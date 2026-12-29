import React from 'react';
import { Circle, Defs, Ellipse, G, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import { buk, sacFn } from './sekil';
import { MODELLER } from './sac';

export const SAPKALAR = { yok: 'Yok', bere: 'Bere', hasir: 'Hasır şapka', kep: 'Kep', tac: 'Taç', cicek: 'Çiçek tacı' };
export const KUPELER = { yok: 'Yok', halka: 'Halka', inci: 'İnci', yildiz: 'Yıldız' };
export const KOLYELER = { yok: 'Yok', inci: 'İnci', kalp: 'Kalp', zincir: 'Zincir' };
export const FARLAR = { yok: ['Yok', '#ffffff'], pembe: ['Pembe', '#f06ba8'], mor: ['Mor', '#9a6be0'], kahve: ['Kahve', '#a8683f'], mavi: ['Mavi', '#4f9be0'], altin: ['Altın', '#e0a93a'] };
export const DESENLER = { cizgi: 'Çizgili', kalp: 'Kalpli', yildiz: 'Yıldızlı', cicek: 'Çiçekli', ekose: 'Ekose', gok: 'Gece göğü' };

const YILDIZ = 'M0 -10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0 -10Z';
const KALP = 'M0 6S-7 1.500 -7 -2.800A3.600 3.600 0 0 1 0 -4.200A3.600 3.600 0 0 1 7 -2.800C7 1.500 0 6 0 6Z';
const ALTIN = '#f2b632';
const ALTIN2 = '#b97d12';
export const sapkaVar = (m) => !!m.sapka && m.sapka !== 'yok' && !!SAPKALAR[m.sapka];

function Cicek({ x, y, r, renk }) {
  return (
    <G>
      {[0, 72, 144, 216, 288].map((a) => <Circle key={a} cx={x + Math.sin(a * Math.PI / 180) * r * 0.62} cy={y - Math.cos(a * Math.PI / 180) * r * 0.62} r={r * 0.5} fill={renk} stroke="#00000018" strokeWidth={0.4} />)}
      <Circle cx={x} cy={y} r={r * 0.36} fill="#ffd34d" />
    </G>
  );
}

// Kıyafetin üstünde duran kolye; uzun saç tutamlarının altında kalır
export function Kolye({ m }) {
  if (MODELLER[m.model]?.kapali || !m.kolye || m.kolye === 'yok') return null;
  const nokta = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [86 + 28 * t, 82 + 4 * t * (1 - t) * 17]; });
  if (m.kolye === 'inci') return <G>{nokta.map(([x, y]) => <Circle key={x} cx={x} cy={y} r={1.9} fill="#fffaf0" stroke="#c9b9a6" strokeWidth={0.5} />)}</G>;
  if (m.kolye === 'zincir') return <G><Path d="M85 82Q100 120 115 82" fill="none" stroke={ALTIN2} strokeWidth={3.2} strokeLinecap="round" /><Path d="M85 82Q100 120 115 82" fill="none" stroke={ALTIN} strokeWidth={2} strokeDasharray="3 1.4" strokeLinecap="round" /></G>;
  return <G><Path d="M87 82Q100 116 113 82" fill="none" stroke={ALTIN} strokeWidth={1} /><Path d={KALP} transform="translate(100 102) scale(0.75)" fill="#e8315b" stroke={ALTIN2} strokeWidth={0.8} /></G>;
}

// Küpe ve şapka; saçın üstünde durur, baş ölçülerine uyar
export function BasSusu({ m, ana, koyu }) {
  const kapali = MODELLER[m.model]?.kapali;
  const fn = sacFn(m, false);
  const d = (yol) => buk(yol, fn);
  const kx = 18 * m.yuz.en + 1.6;
  const kupe = (yon) => {
    const x = 100 + yon * kx;
    if (m.kupe === 'halka') return <Circle key={yon} cx={x} cy={56} r={3.6} fill="none" stroke={ALTIN} strokeWidth={1.4} />;
    if (m.kupe === 'inci') return <Circle key={yon} cx={x} cy={54} r={2.3} fill="#fffaf0" stroke="#c9b9a6" strokeWidth={0.6} />;
    return <Path key={yon} d={YILDIZ} transform={`translate(${x} 55) scale(0.42)`} fill={ALTIN} stroke={ALTIN2} strokeWidth={1.2} />;
  };
  const cizgi = { stroke: '#00000030', strokeWidth: 0.8, strokeLinejoin: 'round' };
  const ustY = fn(100, 6)[1];
  return (
    <G>
      {!kapali && KUPELER[m.kupe] && m.kupe !== 'yok' && [-1, 1].map(kupe)}
      {m.sapka === 'bere' && (
        <G>
          <Path d={d('M72 27C70 9 84 5 100 5C116 5 130 9 128 27Z')} fill={ana} {...cizgi} />
          <Path d={d('M84 8C80 13 79 19 79 24M100 6L100 24M116 8C120 13 121 19 121 24')} fill="none" stroke={koyu} strokeOpacity={0.35} strokeWidth={1.2} strokeLinecap="round" />
          <Path d={d('M70 22C80 18 120 18 130 22C132 25 132 29 130 32C120 28 80 28 70 32C68 29 68 25 70 22Z')} fill={koyu} {...cizgi} />
          <Circle cx={100} cy={ustY} r={5.4} fill="#fff" {...cizgi} />
        </G>
      )}
      {m.sapka === 'hasir' && (
        <G>
          <Path d={d('M54 26C54 19 76 16 100 16C124 16 146 19 146 26C146 32 124 30 100 28C76 30 54 32 54 26Z')} fill="#efcf8a" {...cizgi} />
          <Path d={d('M77 24C76 8 86 4 100 4C114 4 124 8 123 24C110 20 90 20 77 24Z')} fill="#f5dba0" {...cizgi} />
          <Path d={d('M77 24C76.500 21 76.600 19 77 17C90 13 110 13 123 17C123.400 19 123.500 21 123 24C110 20 90 20 77 24Z')} fill={ana} />
          <Path d={d('M60 25C70 21 80 20 88 19M140 25C130 21 120 20 112 19')} fill="none" stroke="#c99b4c" strokeWidth={0.8} strokeOpacity={0.7} />
        </G>
      )}
      {m.sapka === 'kep' && (
        <G>
          <Path d={d('M73 26C72 10 85 5 100 5C115 5 128 10 127 26Z')} fill={ana} {...cizgi} />
          <Path d={d('M100 5L100 21M86 8C82 13 81 18 81 23M114 8C118 13 119 18 119 23')} fill="none" stroke={koyu} strokeOpacity={0.4} strokeWidth={0.9} />
          <Path d={d('M73 24C85 18 115 18 127 24C134 28 134 33 130 34C116 26 84 26 70 34C66 33 66 28 73 24Z')} fill={koyu} {...cizgi} />
          <Circle cx={100} cy={ustY} r={1.8} fill={koyu} />
        </G>
      )}
      {m.sapka === 'tac' && (
        <G>
          <Path d={d('M80 21L76 7L88 13L100 2L112 13L124 7L120 21C108 17 92 17 80 21Z')} fill={ALTIN} stroke={ALTIN2} strokeWidth={0.9} strokeLinejoin="round" />
          {[[100, 13, '#e8315b', 2.4], [89, 15.5, '#4f9be0', 1.8], [111, 15.5, '#4f9be0', 1.8]].map(([x, y, c, r]) => { const [a, b] = fn(x, y); return <Circle key={x} cx={a} cy={b} r={r} fill={c} stroke="#fff" strokeWidth={0.5} />; })}
        </G>
      )}
      {m.sapka === 'cicek' && [[74, 30, 5, '#ff9cc7'], [79, 21, 5.6, '#fff'], [88, 14.5, 6, '#c79bff'], [100, 12, 6.6, '#ff7fae'], [112, 14.5, 6, '#fff'], [121, 21, 5.6, '#c79bff'], [126, 30, 5, '#ff9cc7']].map(([x, y, r, c]) => { const [a, b] = fn(x, y); return <Cicek key={x} x={a} y={b} r={r} renk={c} />; })}
    </G>
  );
}

// Dolabın içindeki duvar deseni; Svg içinde kullanılır
export function Duvar({ desen, a, b, vurgu }) {
  if (desen === 'gok') return (
    <>
      <Defs>
        <LinearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#1c1c52" /><Stop offset="0.65" stopColor="#5a3f94" /><Stop offset="1" stopColor="#d784b8" /></LinearGradient>
        <Pattern id="desen" width="86" height="98" patternUnits="userSpaceOnUse">
          {[[12, 14, 1.4], [40, 34, 0.9], [70, 10, 1.1], [22, 60, 1], [60, 72, 1.5], [78, 46, 0.8], [38, 88, 0.9]].map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill="#fff" />)}
          <Path d={YILDIZ} transform="translate(54 50) scale(0.4)" fill="#ffe9a8" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#gok)" /><Rect width="100%" height="100%" fill="url(#desen)" />
    </>
  );
  const ic = {
    kalp: <><Path d={KALP} transform="translate(11 12) scale(0.95)" fill={vurgu} /><Path d={KALP} transform="translate(33 34) scale(0.95)" fill={a} /></>,
    yildiz: <><Path d={YILDIZ} transform="translate(11 12) scale(0.75)" fill={vurgu} /><Path d={YILDIZ} transform="translate(33 34) scale(0.55)" fill={a} /></>,
    cicek: <><Cicek x={11} y={12} r={7} renk={vurgu} /><Cicek x={33} y={34} r={5.5} renk={a} /></>,
    ekose: <><Rect width="22" height="44" fill={a} opacity={0.75} /><Rect width="44" height="22" fill={a} opacity={0.75} /><Path d="M33 0V44M0 33H44" stroke={vurgu} strokeWidth={1.2} opacity={0.7} /></>,
  }[desen] || <><Rect width="11" height="44" fill={a} /><Rect x="22" width="11" height="44" fill={a} /></>;
  return (
    <>
      <Defs><Pattern id="desen" width="44" height="44" patternUnits="userSpaceOnUse"><Rect width="44" height="44" fill={b} />{ic}</Pattern></Defs>
      <Rect width="100%" height="100%" fill="url(#desen)" />
    </>
  );
}
