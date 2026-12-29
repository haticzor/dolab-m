// Az parçayla çok kombin: seyahat bavulu
import { uygun, uyum } from './kombin';

export const HAVALAR = { yaz: 'Sıcak', bahar: 'Ilık', kis: 'Soğuk' };

// Sonuç: { gunler: [[id]], parca: [id], tekrar } ; uygun üst ve alt ya da elbise yoksa null
export function bavulYap(items, { gun, mevsim, tarz = '' }) {
  const v = items.filter((i) => !i.kirli && uygun(i, 'mevsim', mevsim) && uygun(i, 'tarz', tarz));
  const k = (ad) => v.filter((i) => i.kat === ad);
  const aday = [];
  for (const u of k('ust')) for (const a of k('alt')) aday.push([u, a]);
  for (const e of k('elbise')) aday.push([e]);
  if (!aday.length) return null;
  const puan = aday.map((c) => uyum(c)[0] * 1.3);
  const giyim = {};
  const kombin = {};
  const gunler = [];
  let once = [];
  let tekrar = false;
  for (let g = 0; g < gun; g++) {
    let iyi = 0;
    let enAz = Infinity;
    aday.forEach((c, n) => {
      let m = -puan[n] + (kombin[n] || 0) * 9;
      for (const p of c) {
        const s = giyim[p.id] || 0;
        const sinir = p.kat === 'alt' ? 4 : 2; // alt giyim daha çok gün giyilir
        m += s ? (s >= sinir ? 3 * (s - sinir + 1) : 0) : (p.kat === 'ust' ? 2.2 : 3.4);
        if (once.includes(p.id)) m += p.kat === 'alt' ? 0.6 : 2.4;
      }
      if (m < enAz) { enAz = m; iyi = n; }
    });
    if (kombin[iyi]) tekrar = true;
    kombin[iyi] = (kombin[iyi] || 0) + 1;
    once = aday[iyi].map((p) => p.id);
    for (const i of once) giyim[i] = (giyim[i] || 0) + 1;
    gunler.push([...aday[iyi]]);
  }
  // Bütün günlerle en uyumlu ek parçalar
  const enUyumlu = (kat, n) => k(kat).map((p) => [p, gunler.reduce((t, c) => t + uyum([...c, p])[0], 0)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(([p]) => p);
  const dis = mevsim === 'yaz' ? [] : enUyumlu('dis', 1);
  const ayak = enUyumlu('ayakkabi', gun > 3 ? 2 : 1);
  const canta = enUyumlu('canta', 1);
  const aks = enUyumlu('aksesuar', gun > 3 ? 2 : 1);
  gunler.forEach((c, n) => { for (const l of [dis, ayak, canta, aks]) if (l.length) c.push(l[n % l.length]); });
  const ids = gunler.map((c) => c.map((p) => p.id));
  return { gunler: ids, parca: [...new Set(ids.flat())], tekrar };
}

export const gerekenler = (gun, mevsim) => [
  `${gun + 1} takım iç çamaşırı`, `${mevsim === 'yaz' ? Math.ceil(gun / 2) + 1 : gun + 1} çift çorap`, 'Pijama', 'Diş fırçası ve macunu', 'Şarj aleti', 'Kimlik ve cüzdan',
  ...(mevsim === 'yaz' ? ['Güneş kremi', 'Mayo'] : mevsim === 'kis' ? ['Atkı, bere, eldiven'] : ['Şemsiye']),
];
