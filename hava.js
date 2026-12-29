// Hava durumu: Open-Meteo (open-meteo.com, CC BY 4.0). Yalnızca seçilen şehrin konumu gönderilir.
const iste = async (adres, sure = 12000) => {
  const k = new AbortController();
  const t = setTimeout(() => k.abort(), sure);
  try {
    const r = await fetch(adres, { signal: k.signal });
    if (!r.ok) throw new Error('Hava servisi yanıt vermedi (' + r.status + ')');
    return await r.json();
  } catch (e) {
    throw new Error(/servisi/.test(e?.message) ? e.message : 'Hava durumuna ulaşılamadı, internetini kontrol et');
  } finally { clearTimeout(t); }
};

export async function sehirAra(ad) {
  const j = await iste(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ad.trim())}&count=8&language=tr&format=json`);
  return (Array.isArray(j?.results) ? j.results : []).filter((r) => typeof r.name === 'string' && Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
    .map((r) => ({ ad: r.name, yer: [r.admin1, r.country].filter((x) => x && x !== r.name).join(', '), lat: Math.round(r.latitude * 100) / 100, lon: Math.round(r.longitude * 100) / 100 }));
}

export async function havaAl(s) {
  return havaOku(await iste(`https://api.open-meteo.com/v1/forecast?latitude=${s.lat}&longitude=${s.lon}&current=temperature_2m,apparent_temperature,weather_code&daily=apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=1`));
}

export function havaOku(j) {
  const s = (v) => (Number.isFinite(v) ? v : null);
  const simdi = s(j?.current?.temperature_2m);
  const his = s(j?.current?.apparent_temperature) ?? simdi;
  if (simdi === null) throw new Error('Hava durumu okunamadı');
  return {
    simdi, his, enY: s(j.daily?.apparent_temperature_max?.[0]) ?? his, enD: s(j.daily?.apparent_temperature_min?.[0]) ?? his,
    yagis: s(j.daily?.precipitation_probability_max?.[0]) ?? 0, kod: s(j.daily?.weather_code?.[0]) ?? s(j.current?.weather_code) ?? 0, kodSimdi: s(j.current?.weather_code) ?? 0, zaman: Date.now(),
  };
}

const tur = (k) => (k >= 95 ? 'firtina' : (k >= 71 && k <= 77) || k === 85 || k === 86 ? 'kar' : k >= 51 ? 'yagmur' : k === 45 || k === 48 ? 'sis' : k >= 2 ? 'bulut' : 'gunes');
const TUR = { gunes: 'açık', bulut: 'bulutlu', sis: 'sisli', yagmur: 'yağışlı', kar: 'karlı', firtina: 'fırtınalı' };

// Gün içinde hissedilene göre: hangi mevsimin kıyafeti, dış giyim gerekli mi, ne tavsiye edilir
export function havaYorum(h) {
  const r = (h.enY * 2 + h.enD) / 3;
  const mevsim = r >= 22 ? 'yaz' : r >= 10 ? 'bahar' : 'kis';
  const dis = r < 17;
  const gun = tur(h.kod);
  const islak = h.yagis >= 50 || ['yagmur', 'firtina'].includes(gun);
  const l = [];
  if (r < 3) l.push('Çok soğuk, kalın giyin ve montunu al.');
  else if (r < 10) l.push('Soğuk, montunu al.');
  else if (dis) l.push('Serin, üstüne bir şey al.');
  else if (r >= 28) l.push('Sıcak, ince giyin.');
  else if (h.enD < 14) l.push('Akşam serinler, yanına ince bir üst al.');
  else l.push('Hava güzel, rahat giyin.');
  if (gun === 'kar') l.push('Kar bekleniyor, kaymayan ayakkabı giy.');
  else if (islak) l.push('Yağış bekleniyor, şemsiyeni unutma.');
  return { mevsim, dis, simge: tur(h.kodSimdi), durum: TUR[tur(h.kodSimdi)], tavsiye: l.join(' ') };
}
