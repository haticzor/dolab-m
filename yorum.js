// Hayri'nin kombin yorumları. Bedenle ilgili hiçbir şey söylemez.
import { adi, uyum } from './kombin';

const RENK = {
  siyah: ['Siyah hiç şaşmaz, sen de şaşmamışsın.', 'Siyahın asaleti üstünde.'], beyaz: ['Beyazlar içinde ışıldıyorsun. Domates soslu makarnadan uzak dur!', 'Tertemiz bir seçim.'],
  kirmizi: ['Kırmızı mı? Bugün sahne senin!', 'Bu kırmızıyla trafik bile durur.'], pembe: ['Pembenin en güzel hali bu.', 'Pamuk şeker gibi olmuşsun.'], mavi: ['Gökyüzü seni kıskandı.', 'Bu mavi sana deniz havası katmış.'],
  yesil: ['Bahar gelmiş, haberim yok.', 'Yeşil iyi hissettirir, sana da yakışmış.'], sari: ['Güneşi giymişsin resmen!', 'Bu sarıyla somurtmak yasak.'], mor: ['Mor cesaret ister, sende de var.', 'Kraliyet rengi, hakkını vermişsin.'],
  turuncu: ['Turuncu enerji yüklendi.', 'Mandalina kadar neşeli.'], lacivert: ['Lacivert demek, ciddi ama tatlı demek.'], bej: ['Sakin, şık, zahmetsiz.', 'Latte gibi kombin.'], kahve: ['Kahve tonları içimi ısıttı.'], gri: ['Gri sıkıcı diyen bu kombini görsün.'],
};
const GENEL = ['Ben olsam ben de bunu giyerdim. Ama ben askıdayım.', 'Aynaya bir daha bak, değer.', 'Kapıdan çıkarken yavaş yürü, herkes görsün.', 'Bıyığımı burdum, onaylıyorum.', 'Bu kombine bir de gülümseme ekle, tamamdır.', 'Dolabın gururla sunar!', 'Tam not. Pekiyi. Yıldızlı.', 'Bunu giyene kahve ısmarlanır.'];

export function yorumAdaylari({ simdi, hy, tarih = new Date(), giyildi = 0 }) {
  const p = Object.values(simdi);
  if (!p.length) return [[1, 'Manken üşüdü, bir şeyler giydirelim mi?'], [1, 'Boş dolaba bakar gibi bakma, raftan seç!']];
  const l = GENEL.map((m) => [1, m]);
  const ay = tarih.getMonth();
  const gun = tarih.getDate();
  const hafta = tarih.getDay();
  if (ay === 11 && gun >= 29) l.push([6, 'Yılın son günlerine yakışır bir kombin!'], [4, 'Yeni yıla böyle girersen bütün yıl şık geçer.']);
  if (ay === 0 && gun <= 2) l.push([7, 'Yeni yıl, yeni kombin. Mutlu yıllar!']);
  if (ay === 1 && gun === 14) l.push([6, 'Bugün kalpler senin için atıyor.']);
  if (hafta === 1) l.push([3, 'Pazartesiye böyle başlayınca hafta korkar.']);
  if (hafta === 5) l.push([3, 'Cuma kombini hazır, gerisi kolay.']);
  if (hafta === 0 || hafta === 6) l.push([2, 'Hafta sonu havası var bu kombinde.']);
  if (hy) {
    if (hy.dis && !simdi.dis) l.push([9, 'Dışarısı serin, üstüne bir şey almadan bırakmam!']);
    if (hy.dis && simdi.dis) l.push([3, `${adi(simdi.dis)} tam bugünün havasına göre.`]);
    if (!hy.dis && simdi.dis) l.push([5, `Hava ılık, ${adi(simdi.dis).toLocaleLowerCase('tr')} koluna yakışır belki.`]);
    if (hy.simge === 'yagmur') l.push([3, 'Şemsiyeni de al, bu kombin ıslanmasın.']);
    if (hy.simge === 'kar') l.push([4, 'Kar yağıyor! Kardan adama fark at.']);
  }
  const ana = simdi.elbise || simdi.ust || simdi.dis || p[0];
  for (const m of RENK[ana.renk] || []) l.push([3, m]);
  if (simdi.elbise) l.push([3, 'Tek parça, tam puan.']);
  if (simdi.canta) l.push([1.5, `${adi(simdi.canta)} son noktayı koymuş.`]);
  if (simdi.ust && simdi.alt && !simdi.ayakkabi) l.push([4, 'Çok güzel de, yalın ayak mı çıkıyoruz?']);
  if (giyildi >= 5) l.push([4, `${adi(ana)} ile aranızda özel bir bağ var, ${giyildi} kez giymişsin.`]);
  const [u] = uyum(p);
  if (p.length > 1 && u >= 4) l.push([2, 'Renkler el ele tutuşmuş.']);
  if (p.length > 2 && u === 0) l.push([4, 'Gökkuşağı aradı, renklerini geri istiyor. Bence verme.']);
  return l;
}
// onceki: art arda aynı yorum gelmesin
export function yorumla(d, onceki = '', rnd = Math.random) {
  const l = yorumAdaylari(d).filter(([, m]) => m !== onceki);
  let r = rnd() * l.reduce((t, [a]) => t + a, 0);
  for (const [a, m] of l) if ((r -= a) <= 0) return m;
  return l[l.length - 1][1];
}
