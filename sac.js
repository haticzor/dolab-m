import React from 'react';
import { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { buk, sacFn } from './sekil';

// Mankenin saçları. 200x400 çizimde yüz ovali (100,41) merkezli, 18x23.
// Çoğu parça sol yarı olarak çizilir ve aynalanır.
export const SACLAR = { kahve: ['Kahve', '#7a4a35'], siyah: ['Siyah', '#2f2428'], koyu: ['Koyu kahve', '#4f2f24'], kumral: ['Kumral', '#a87446'], sari: ['Sarı', '#e3b75c'], platin: ['Platin', '#ecdcb8'], kizil: ['Kızıl', '#b3472a'], bordo: ['Bordo', '#7a2036'], gri: ['Gri', '#a9a3a8'], pembe: ['Pembe', '#ff7dbb'], mavi: ['Mavi', '#5b7fd6'] };
export const KAHKULLER = { yok: 'Kâkülsüz', yan: 'Yana taralı', perde: 'Perde', duz: 'Düz' };

const ayna = 'translate(200 0) scale(-1 1)';
const karistir = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

// d: dolgu, tel: ince tutam çizgileri, isik: parlama, tek: aynalanmaz
const ONLER = {
  // yanlardan çeneye inen saçlar
  uzun: {
    orta: { d: 'M100.5 9C81 7 71 22 71 42C71 55 74 62 75 71C80 69 84.500 63 84 54C81 43 85 28 100.500 17Z', tel: 'M97 12C83 16 76 28 76 44C76 54 78 60 78 66M99 14C86 20 80 32 80 46C80 53 81 57 81 61', isik: 'M77 32C79 25 84 19 90 16' },
    yan: { tek: true, d: 'M111 9C84 3 70 20 71 42C71 55 74 62 75 71C80 69 84.500 63 84 54C81.500 47 83 42 89 37C100 31 109 23 111 13ZM109 9C122 9 129 24 129 42C129 55 126 62 125 71C120 69 115.500 63 116 54C119 44 118 25 109 13Z', tel: 'M108 11C88 9 76 24 76 43C76 54 78 60 78 66M109 13C93 14 81 28 80 44M109 15C99 21 87 29 83 40M113 13C121 20 124 32 124 44C124 54 122 60 122 66', isik: 'M77 31C80 23 87 17 95 15' },
  },
  // kulak hizasında biten kısa saç
  kisa: {
    orta: { d: 'M100.5 9.500C82 8 74 21 74.500 38C75 46 77 51 80 55C83 53 83.500 50 83 46C82 36 87 26 100.500 17Z', tel: 'M97 12C84 16 78 27 78.500 40C78.500 45 79 48 80 50M99 14C88 20 82 30 81.500 42', isik: 'M79 31C81 25 86 20 91 17' },
    yan: { tek: true, d: 'M112 9C86 3 73 19 74.500 38C75 46 77 51 80 55C83 53 83.500 50 83 46C82 41 85 38 91 34C101 29 110 22 112 13ZM110 9C121 9 126 22 125.500 38C125 46 123 51 120 55C117 53 116.500 50 117 46C118 38 117 24 110 13Z', tel: 'M109 11C90 9 78 23 78.500 40M110 13C95 14 84 26 82 39M110 15C101 21 90 27 85 36M114 13C120 19 122 29 121.500 40', isik: 'M79 30C82 23 88 17 96 15' },
  },
  // geriye toplanmış saç
  toplu: {
    orta: { d: 'M100.5 10C83 9.500 77 23 78.500 41C79 45 80 48 82 50C82 45 81.500 41 82 37C84 28 90 23.500 100.500 22.500Z', tel: 'M100 12C89 13 82 22 81 36M100 15C92 16 86 21 83.500 30M100 18.500C95 19 91 21 88 24', isik: 'M83 26C85 20 90 16 95 15' },
  },
};
ONLER.toplu.yan = { tek: true, d: 'M113 11C88 5 76 21 78.500 41C79 45 80 48 82 50C82 45 82 42 84 38C94 34 108 26 113 15ZM111 11C119 13 122.500 25 121.500 41C121 45 120 48 118 50C118 40 118 27 111 15Z', tel: 'M110 13C92 11 82 22 81 37M111 15C97 17 87 26 84 36M114 15C118 21 119 29 119 38', isik: 'M83 25C86 19 92 15 99 14' };

const PERDE = { d: 'M100.5 13C95 11 87 15 83 24C80 32 79 40 77 47C84 45 90 38 94 30C96.500 25 99 21 100.500 18Z', tel: 'M99 15C92 18 87 26 82 41M99.500 17C95 22 91 31 85 40', isik: 'M85 27C87 22 90 19 94 17' };
const DUZ = { tek: true, d: 'M100 11C87 11 80 20 80 34C80 36 80.500 37 81.500 38L83.500 34.500L85.500 37L88 34.500L91 37L94 35L97 37.500L100 35.500L103.500 37.500L107 35L110 37L112.500 34.500L115 37L117 34.500L118.500 38C119.500 37 120 36 120 34C120 20 113 11 100 11Z', tel: 'M98 13C89 17 85 25 85 34M99 13C94 18 91 26 91 34M100 13C99 20 98 28 98 35M101 13C104 19 105 27 105 34M102 13C109 17 113 25 113 34', isik: 'M85 26Q100 21 115 26' };

const ARKALAR = {
  omuz: { d: 'M100.5 8C77 6 68 24 69 44C70 58 71 67 63 77C69 82 79 83 87 79C92 77 95 72 96 66L100.500 62Z', tel: 'M74 60C74 68 72 74 68 78M79 62C79 70 77 76 74 80M85 62C85 70 83 76 81 80' },
  kut: { d: 'M100.5 8C77 6 69 24 69.500 44L68 66C74 71 84 71.500 90 69L100.500 60Z', tel: 'M74 56L73 68M79 58L78.500 70' },
  kisa: { d: 'M100.5 9C80 8 73 22 74 40C75 50 79 57 86 60H100.500Z' },
  uzun: { d: 'M100.5 8C76 6 67 26 68 48C69 76 66 100 65 120H100.500Z' },
};
const TUTAMLAR = {
  uzun: { d: 'M72 40C70 64 67 88 65 112C64 123 68 131 73 136C75 133 76 132 77 130L79 133C85 124 87 110 85.500 94C84 78 86 66 84 52Z', tel: 'M75 56C74 80 70 100 70 122M79 60C78 84 75 104 74.500 126M82 64C81 84 81 104 78.500 122', isik: 'M72 84C71.500 92 70.500 100 70 106' },
  dalgali: { d: 'M72 38C64 50 74 60 67 72C60 84 69 93 63 105C58 118 64 128 72 135C74 131 76 130 78 127C80 130 81 129 82 127C90 119 85 111 89 101C93 90 84 83 88 73C91 64 85 58 84 50Z', tel: 'M74 54C74 64 78 68 73 78C68 88 76 96 70 108C67 116 69 122 73 128M79 58C79 66 83 72 79 80C75 90 82 98 77 108C75 116 76 120 78 123', isik: 'M68 76C65 83 68 88 68 94' },
};
const orguler = (u) => Array.from({ length: Math.max(3, Math.round(7 * u)) }, (_, i) => 54 + i * 9);

const BUKLE = [[77, 27, 9], [84, 17, 9], [94, 11, 9], [106, 11, 9], [116, 17, 9], [123, 27, 9], [70, 38, 9.5], [130, 38, 9.5], [67, 51, 10], [133, 51, 10], [69, 64, 10], [131, 64, 10], [76, 75, 8.5], [124, 75, 8.5], [78, 40, 7], [122, 40, 7], [78, 54, 7], [122, 54, 7]];
const ONBUKLE = [[82, 27, 6.5], [90, 20, 6.5], [100, 17.5, 6.5], [110, 20, 6.5], [118, 27, 6.5], [79, 37, 5.5], [121, 37, 5.5]];
const KIVKAHKUL = { yok: [], yan: [[86, 30, 6], [94, 27, 6], [103, 24, 5.5]], perde: [[85, 31, 5.5], [115, 31, 5.5], [92, 26, 5.5], [108, 26, 5.5]], duz: [[85, 31, 5.5], [92, 29, 5.5], [100, 28, 5.5], [108, 29, 5.5], [115, 31, 5.5]] };

export const MODELLER = {
  omuz: { ad: 'Omuz boyu', arka: 'omuz', on: 'uzun' },
  uzun: { ad: 'Uzun düz', arka: 'uzun', on: 'uzun', ustte: 'uzun' },
  dalgali: { ad: 'Uzun dalgalı', arka: 'uzun', on: 'uzun', ustte: 'dalgali' },
  kut: { ad: 'Küt', arka: 'kut', on: 'uzun' },
  kisa: { ad: 'Kısa', arka: 'kisa', on: 'kisa' },
  kivircik: { ad: 'Kıvırcık', bukle: true },
  topuz: { ad: 'Topuz', arka: 'kisa', on: 'toplu', topuz: true },
  atkuyrugu: { ad: 'At kuyruğu', arka: 'kisa', on: 'toplu', kuyruk: true },
  orgu: { ad: 'İki örgü', arka: 'kisa', on: 'toplu', orgu: true },
  basortusu: { ad: 'Başörtüsü', kapali: true },
};
export const model = (m) => MODELLER[m.model] || MODELLER.omuz;

export const sacRengi = (m) => m.sac === 'yuz' && m.sacYuz ? m.sacYuz : (SACLAR[m.sac] || SACLAR.kahve)[1];
// Kâkül dışında kaş için: saçtan biraz koyu
export const kasRengi = (m) => (model(m).kapali ? '#4a2c22' : karistir(sacRengi(m), '#2a1710', 0.42));
export const uzar = (m) => ['omuz', 'kut', 'uzun', 'dalgali', 'atkuyrugu', 'orgu'].includes(model(m) && m.model);
const tonlar = (m) => {
  const r = sacRengi(m);
  const fn = sacFn(m, uzar(m) && !model(m).orgu);
  return { fn, h: m.sacHacim, y: (d) => buk(d, fn), r, koyu: karistir(r, '#1a0a10', 0.38), acik: karistir(r, '#fff2dc', 0.32) };
};
const Tanim = ({ t }) => (
  <Defs>
    <LinearGradient id="sac" gradientUnits="userSpaceOnUse" x1="100" y1="8" x2="100" y2="130">
      <Stop offset="0" stopColor={karistir(t.r, t.acik, 0.35)} /><Stop offset="0.3" stopColor={t.r} /><Stop offset="1" stopColor={karistir(t.r, t.koyu, 0.45)} />
    </LinearGradient>
    <LinearGradient id="sacArka" gradientUnits="userSpaceOnUse" x1="100" y1="8" x2="100" y2="90">
      <Stop offset="0" stopColor={t.r} /><Stop offset="1" stopColor={karistir(t.r, t.koyu, 0.7)} />
    </LinearGradient>
    <RadialGradient id="bukle" cx="0.38" cy="0.32" r="0.75">
      <Stop offset="0" stopColor={karistir(t.r, t.acik, 0.5)} /><Stop offset="0.55" stopColor={t.r} /><Stop offset="1" stopColor={karistir(t.r, t.koyu, 0.6)} />
    </RadialGradient>
  </Defs>
);
function Parca({ p, t, dolgu = 'url(#sac)', cizgi = '0.55' }) {
  const yarim = (tr) => (
    <G key={tr || 'a'} transform={tr}>
      <Path d={t.y(p.d)} fill={dolgu} stroke={t.koyu} strokeOpacity={cizgi} strokeWidth="0.7" strokeLinejoin="round" />
      {p.tel && <Path d={t.y(p.tel)} fill="none" stroke={t.koyu} strokeOpacity="0.4" strokeWidth="0.7" strokeLinecap="round" />}
      {p.isik && <Path d={t.y(p.isik)} fill="none" stroke={t.acik} strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />}
    </G>
  );
  return p.tek ? yarim() : <>{yarim()}{yarim(ayna)}</>;
}
const Bukleler = ({ l, t }) => l.map(([a, b, c]) => { const [x, y] = t.fn(a, b).map((v) => Math.round(v * 100) / 100); return [x, y, c * (0.65 + 0.35 * t.h)]; }).map(([x, y, r]) => (
  <G key={x + '-' + y}>
    <Ellipse cx={x} cy={y} rx={r} ry={r} fill="url(#bukle)" stroke={t.koyu} strokeOpacity="0.35" strokeWidth="0.6" />
    <Path d={`M${x - r * 0.5} ${y + r * 0.2}a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.75} ${r * 0.3}`} fill="none" stroke={t.koyu} strokeOpacity="0.35" strokeWidth="0.8" strokeLinecap="round" />
  </G>
));

// Başın arkasında kalan saç
export function SacArka({ m }) {
  const mo = model(m);
  const t = tonlar(m);
  if (mo.kapali) return null;
  return (
    <>
      <Tanim t={t} />
      {mo.topuz && (
        <>
          <Ellipse cx="100" cy="9" rx={12 * (0.5 + 0.5 * t.h)} ry={8.8 * (0.7 + 0.3 * t.h)} fill="url(#bukle)" stroke={t.koyu} strokeOpacity="0.55" strokeWidth="0.7" />
          <Path d={t.y('M90 9Q99 1 109 6M92 12Q101 5 111 10')} fill="none" stroke={t.koyu} strokeOpacity="0.4" strokeWidth="0.8" strokeLinecap="round" />
        </>
      )}
      {mo.kuyruk && <Parca t={t} p={{ tek: true, d: 'M113 17C126 4 145 16 145 38C145 54 151 64 147 80C145 90 140 97 134 101C134 97 133 95 131 92C129 95 128 95 126 96C131 84 127 72 129 58C131 42 126 28 112 25Z', tel: 'M118 17C133 14 140 28 139 44C138 60 144 70 138 90M118 21C130 22 135 34 134 50C133 66 137 74 133 88', isik: 'M133 20C139 25 141 33 141 41' }} />}
      {mo.arka && <Parca t={t} p={ARKALAR[mo.arka]} dolgu="url(#sacArka)" />}
      {mo.bukle && <><Ellipse cx="100" cy="42" rx={18 * m.yuz.en + 12 * t.h} ry="33" fill={karistir(t.r, t.koyu, 0.6)} /><Bukleler t={t} l={BUKLE} /></>}
    </>
  );
}

// Yüzün üstüne gelen saç ve kâkül
export function SacOn({ m }) {
  const mo = model(m);
  const t = tonlar(m);
  const k = KAHKULLER[m.kahkul] ? m.kahkul : 'yok';
  if (mo.kapali) return null;
  if (mo.bukle) return <Bukleler t={t} l={[...KIVKAHKUL[k], ...ONBUKLE]} />;
  const on = ONLER[mo.on];
  return (
    <>
      {k === 'duz' && <Parca t={t} p={DUZ} />}
      <Parca t={t} p={on[k === 'yan' ? 'yan' : 'orta']} />
      {k === 'duz' && <Parca t={t} p={DUZ} />}
      {k === 'perde' && <Parca t={t} p={PERDE} />}
    </>
  );
}

// Kıyafetin de üstünde duran saç: uzun tutamlar, örgü, başörtüsü
export function SacUst({ m, sus = '#ff4fa3' }) {
  const mo = model(m);
  const t = tonlar(m);
  if (mo.ustte) return <><Tanim t={t} /><Parca t={t} p={TUTAMLAR[mo.ustte]} cizgi="0" /></>;
  if (mo.orgu) {
    const L = orguler(m.sacUz);
    const u = (L.length - 7) * 9;
    const kay = t.fn(76, 60)[0] - 76; // yüz ve hacim değişince örgü de kayar
    const yan = (tr) => (
      <G key={tr || 'a'} transform={`${tr || ''} translate(${kay} 0)`}>
        <Path d={`M74 ${114 + u}C71 ${121 + u} 72 ${126 + u} 76 ${130 + u}C80 ${126 + u} 82 ${121 + u} 80 ${114 + u}Z`} fill="url(#sac)" stroke={t.koyu} strokeOpacity="0.55" strokeWidth="0.7" />
        {[...L].reverse().map((y) => (
          <G key={y}>
            <Path d={`M77 ${y - 5}C70 ${y - 5} 68 ${y + 2} 71 ${y + 7}C74 ${y + 7} 77 ${y + 4} 78 ${y}Z`} fill="url(#sac)" stroke={t.koyu} strokeOpacity="0.55" strokeWidth="0.7" />
            <Path d={`M77 ${y - 5}C84 ${y - 5} 86 ${y + 2} 83 ${y + 7}C79 ${y + 7} 76 ${y + 4} 75 ${y}Z`} fill="url(#sac)" stroke={t.koyu} strokeOpacity="0.55" strokeWidth="0.7" />
          </G>
        ))}
        <Path d={`M73 ${113 + u}H81V${117 + u}H73Z`} fill={sus} />
      </G>
    );
    return <><Tanim t={t} />{yan('')}{yan(ayna)}</>;
  }
  if (mo.kapali) return (
    <>
      <Tanim t={t} />
      <Path d={t.y('M100 8C76 8 71 28 72 45C73 60 76 68 71 78C63 86 58 97 61 109Q79 124 100 124T139 109C142 97 137 86 129 78C124 68 127 60 128 45C129 28 124 8 100 8ZM100 20.500C111 20.500 116.500 30 116.500 41C116.500 54 109 63.500 100 63.500S83.500 54 83.500 41C83.500 30 89 20.500 100 20.500Z')} fill="url(#sac)" fillRule="evenodd" stroke={t.koyu} strokeOpacity="0.55" strokeWidth="0.8" />
      <Path d={t.y('M83.500 41C83.500 29 89 20.500 100 20.500S116.500 29 116.500 41')} fill="none" stroke={t.acik} strokeOpacity="0.8" strokeWidth="1.600" />
      <Path d={t.y('M81 60C88 74 106 78 125 70M75 75C90 92 116 92 131 82M67 88C84 108 114 110 137 98M78 30C76 38 76 48 79 56')} fill="none" stroke={t.koyu} strokeOpacity="0.4" strokeWidth="1.300" strokeLinecap="round" />
      <Path d={t.y('M80 26C84 18 90 14 97 13')} fill="none" stroke={t.acik} strokeOpacity="0.6" strokeWidth="2.400" strokeLinecap="round" />
    </>
  );
  return null;
}
