import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Fredoka_500Medium, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { File, Paths } from 'expo-file-system';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import { CAT, COL, SEA, STY, adi, buMevsim, kombinOner, renk, uyum } from './kombin';
import ArkaPlan from './modules/arka-plan';

SplashScreen.preventAutoHideAsync().catch(() => {});

const C = { bg: '#ffe3f1', pembe: '#ff4fa3', koyu: '#d6247f', ink: '#5b0f3f', soft: '#9c4a77', lila: '#c9b6ff', mor: '#7b5cff', altin: '#ffc94d', ahsap: '#ff8cc6', ahsapKoyu: '#e9619f', duvar: '#ffd0e8', duvar2: '#fff0f7', cizgi: '#f5a3cb' };
const F = { y: 'Fredoka_500Medium', k: 'Fredoka_700Bold' };
const ANAHTAR = 'hayri-v1'; // eski kayıtlar korunsun diye aynı kaldı
const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
// Yalnızca dosya adı saklanır: iOS güncellemede klasör yolunu değiştirebilir.
const dosya = (ad) => new File(Paths.document, ad);
const dosyaSil = async (ad) => { try { if (ad) await dosya(ad).delete(); } catch {} };
const hata = (e) => String(e?.message || e);

const SEKIL = {
  ust: 'M34 12 12 26 4 50l16 6 4-9v55h52V47l4 9 16-6-8-24-22-14c-6 9-26 9-32 0Z',
  alt: 'M26 8h48l8 94H57L50 42l-7 60H18Z',
  elbise: 'M34 8h5c3 12 19 12 22 0h5l5 26-8 14 19 54H18l19-54-8-14Z',
  dis: 'M35 8 14 20 4 74l14 4 6-30v56h24V30L35 8Zm30 0 21 12 10 54-14 4-6-30v56H52V30L65 8Z',
  ayakkabi: 'M10 40c10 8 24 6 30-4l22 22c8 7 30 5 30 20v8H8V52Z',
  canta: 'M14 44h16c0-46 40-46 40 0h16l6 56H8Zm23 0h26c0-34-26-34-26 0Z',
  aksesuar: 'M38 8h24l3 24H35ZM38 102h24l3-24H35ZM50 31a24 24 0 1 0 .1 0ZM50 40a15 15 0 1 1-.1 0Z',
};
const MANKEN = 'M92 60h16v24H92ZM64 86Q100 76 136 86Q146 90 144 104L134 150Q128 180 132 205H68Q72 180 66 150L56 104Q54 90 64 86ZM60 92Q48 96 46 120L42 196Q42 206 50 206Q56 206 56 196L60 126ZM140 92Q152 96 154 120L158 196Q158 206 150 206Q144 206 144 196L140 126ZM68 205H132L128 250L120 368Q120 376 112 376H106Q102 376 102 368L100 262L98 368Q98 376 94 376H88Q80 376 80 368L72 250Z';
// Mankenin üstünde her kategorinin yeri: [x, y, genişlik, yükseklik], 200x400 çizim üzerinde
const KUTU = { alt: [58, 188, 84, 180], ayakkabi: [56, 352, 88, 44], ust: [42, 76, 116, 124], elbise: [38, 76, 124, 214], dis: [30, 72, 140, 160], aksesuar: [74, 70, 52, 34], canta: [136, 188, 62, 76] };
const KAT_SIRA = ['alt', 'ayakkabi', 'elbise', 'ust', 'dis', 'aksesuar', 'canta'];
const ASILI = { ust: 1, alt: 1, elbise: 1, dis: 1 };
const KALP = 'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z';

const Yildiz = ({ boy = 14, renk: r = C.altin, style }) => (
  <Svg width={boy} height={boy} viewBox="0 0 20 20" style={style} pointerEvents="none">
    <Path d="M10 0C11 7 13 9 20 10C13 11 11 13 10 20C9 13 7 11 0 10C7 9 9 7 10 0Z" fill={r} />
  </Svg>
);

// Şeffaf fotoğrafların arkasında görünen puantiye
const Puantiye = ({ renk: r = '#ffe1ef', zemin = '#fff' }) => (
  <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
    <Defs>
      <Pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse">
        <Rect width="18" height="18" fill={zemin} />
        <Circle cx="4.5" cy="4.5" r="2.2" fill={r} /><Circle cx="13.5" cy="13.5" r="2.2" fill={r} />
      </Pattern>
    </Defs>
    <Rect width="100%" height="100%" fill="url(#p)" />
  </Svg>
);

const seffaf = (p) => p?.foto?.endsWith('.png');
function Gorsel({ parca, kat, uri, giy, style }) {
  const kaynak = uri || (parca?.foto && dosya(parca.foto).uri);
  if (kaynak) return <Image source={{ uri: kaynak }} style={[s.gorsel, style]} resizeMode={giy || uri || seffaf(parca) ? 'contain' : 'cover'} />;
  const r = parca && renk(parca)[1];
  return (
    <View style={[s.gorsel, style]}>
      <Svg width="100%" height="100%" viewBox="-4 0 108 112" preserveAspectRatio={giy ? 'none' : 'xMidYMid meet'}>
        <Path d={SEKIL[parca?.kat || kat]} fill={r || 'none'} fillRule="evenodd" stroke={r ? '#00000022' : C.cizgi} strokeWidth={r ? 1 : 2.5} strokeDasharray={r ? undefined : '6 5'} />
      </Svg>
    </View>
  );
}

const Dugme = ({ yazi, onPress, tur = 'dolu', disabled, style }) => (
  <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [s.dugme, s[tur], style, (pressed || disabled) && { opacity: 0.55 }]}>
    <Text style={[s.dugmeYazi, s[tur + 'Yazi']]}>{yazi}</Text>
  </Pressable>
);

const Secenekler = ({ liste, degerler, onSec, yatay }) => {
  const ic = Object.entries(liste).map(([k, v]) => {
    const secili = degerler.includes(k);
    return (
      <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: secili }} onPress={() => onSec(k)} style={[s.cip, secili && s.cipSecili]}>
        {Array.isArray(v) && <View style={[s.nokta, { backgroundColor: v[1] }]} />}
        <Text style={[s.cipYazi, secili && { color: '#fff' }]}>{Array.isArray(v) ? v[0] : v}</Text>
      </Pressable>
    );
  });
  return yatay
    ? <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }} contentContainerStyle={s.cipler}>{ic}</ScrollView>
    : <View style={[s.cipler, { flexWrap: 'wrap' }]}>{ic}</View>;
};

// Giydirme mankeni: kıyafetler katman katman üstüne oturur
function Manken({ simdi, sabit = [], onBas, genislik }) {
  const k = genislik / 200;
  return (
    <View style={{ width: genislik, height: genislik * 2 }}>
      <Svg width="100%" height="100%" viewBox="0 0 200 400">
        <Ellipse cx="100" cy="392" rx="44" ry="7" fill="#eaa0c7" />
        <Rect x="97" y="300" width="6" height="92" rx="3" fill="#eaa0c7" />
        <Path d={MANKEN} fill="#fff8fc" stroke={C.cizgi} strokeWidth="2.5" strokeLinejoin="round" />
        <Circle cx="100" cy="42" r="24" fill="#fff8fc" stroke={C.cizgi} strokeWidth="2.5" />
        <Path d="M100 22C88 10 76 18 84 26C90 30 96 26 100 22C104 26 110 30 116 26C124 18 112 10 100 22Z" fill={C.pembe} />
        <Circle cx="100" cy="22" r="5" fill={C.koyu} />
      </Svg>
      {KAT_SIRA.filter((c) => simdi[c]).map((c) => {
        const [x, y, w, h] = KUTU[c];
        const p = simdi[c];
        return (
          <Pressable key={c} disabled={!onBas} onPress={() => onBas?.(c)} accessibilityRole="button" accessibilityLabel={`${adi(p)}${sabit.includes(c) ? ', kalpli' : ''}`}
            style={{ position: 'absolute', left: x * k, top: y * k, width: w * k, height: h * k }}>
            <Gorsel parca={p} giy style={{ width: '100%', height: '100%', borderRadius: 0 }} />
            {sabit.includes(c) && (
              <Svg width={22} height={22} viewBox="0 0 24 24" style={{ position: 'absolute', right: -6, top: -6 }}>
                <Path d={KALP} fill={C.koyu} stroke="#fff" strokeWidth={2} />
              </Svg>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

// Kapakları açık pembe gardırop
function Gardrop({ genislik, children }) {
  const kapak = Math.round(genislik * 0.12);
  const Kapak = ({ sag }) => (
    <Svg width={kapak} height="100%" viewBox="0 0 40 400" preserveAspectRatio="none" style={sag && { transform: [{ scaleX: -1 }] }}>
      <Defs>
        <LinearGradient id="ayna" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#ffffff" /><Stop offset="1" stopColor={C.lila} />
        </LinearGradient>
      </Defs>
      <Path d="M0 0L40 14V386L0 400Z" fill={C.ahsap} />
      <Path d="M6 40Q20 22 34 46V354Q20 376 6 360Z" fill="url(#ayna)" />
      <Path d="M10 80L18 70M10 110L28 88" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <Path d={KALP} transform="translate(26 196) scale(0.55)" fill={C.koyu} />
    </Svg>
  );
  return (
    <View style={{ width: genislik, alignSelf: 'center' }}>
      <Svg width={genislik} height={genislik * 0.2} viewBox="0 0 400 80" preserveAspectRatio="none">
        <Path d="M0 80V56Q0 40 30 38Q90 34 130 20Q166 0 200 0Q234 0 270 20Q310 34 370 38Q400 40 400 56V80Z" fill={C.ahsapKoyu} />
        <Path d="M30 80Q30 50 200 26Q370 50 370 80Z" fill={C.ahsap} />
        {[50, 90, 130, 170, 210, 250, 290, 330].map((x) => <Circle key={x} cx={x + 10} cy={76} r={7} fill="#fff" opacity={0.85} />)}
      </Svg>
      <View style={{ position: 'absolute', top: genislik * 0.035, alignSelf: 'center' }} pointerEvents="none">
        <Svg width={34} height={34} viewBox="0 0 24 24"><Path d={KALP} fill={C.koyu} stroke="#fff" strokeWidth={1.5} /></Svg>
      </View>
      <View style={s.govde}>
        <Kapak />
        <View style={s.ic}>
          <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <Pattern id="cizgi" width="28" height="10" patternUnits="userSpaceOnUse">
                <Rect width="28" height="10" fill={C.duvar2} /><Rect width="14" height="10" fill={C.duvar} />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#cizgi)" />
          </Svg>
          <View style={s.raf} />
          {children}
          <Yildiz boy={18} style={{ position: 'absolute', left: 12, top: 30 }} />
          <Yildiz boy={12} renk="#fff" style={{ position: 'absolute', right: 18, top: 70 }} />
          <Yildiz boy={14} style={{ position: 'absolute', right: 14, bottom: 60 }} />
          <Yildiz boy={10} renk="#fff" style={{ position: 'absolute', left: 20, bottom: 110 }} />
        </View>
        <Kapak sag />
      </View>
      <View style={s.taban}>
        {[0, 1].map((i) => <View key={i} style={s.cekmece}><View style={s.kulp} /></View>)}
      </View>
    </View>
  );
}

function Form({ acik, parca, onKapat, onKaydet, onSil }) {
  const duzen = !!parca?.id;
  const bos = { ad: '', kat: 'ust', renk: 'siyah', mevsim: [], tarz: [], foto: '' };
  const [f, setF] = useState(bos);
  const [kaynak, setKaynak] = useState(null); // seçilen ya da mevcut fotoğraf
  const [temiz, setTemiz] = useState(null); // arka planı silinmiş hali
  const [orijinal, setOrijinal] = useState(false);
  const [durum, setDurum] = useState('');
  const [siliyor, setSiliyor] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  useEffect(() => {
    if (acik) { setF(parca ? { ...bos, ...parca } : bos); setKaynak(null); setTemiz(null); setOrijinal(false); setDurum(''); }
  }, [acik, parca]);
  const degis = (alan, v) => setF((x) => ({ ...x, [alan]: v }));
  const cevir = (alan, k) => degis(alan, f[alan].includes(k) ? f[alan].filter((x) => x !== k) : [...f[alan], k]);

  const arkaSil = async (uri) => {
    setTemiz(null); setOrijinal(false);
    if (!ArkaPlan) { setDurum('Bu telefonda arka plan silinemiyor, fotoğraf olduğu gibi kaydedilecek.'); return; }
    setSiliyor(true); setDurum('');
    try {
      const r = await ArkaPlan.sil(uri);
      setTemiz(typeof r === 'string' ? r : r.uri);
      if (r?.yontem === 'yedek') setDurum('Zemini kendi yöntemimle temizledim. Kenarlarda iz kalırsa kıyafeti düz, açık renkli bir zeminde çek. (Teknik not: ' + r.hata + ')');
    } catch (e) {
      const m = hata(e);
      setDurum((m.includes('bulunamadı')
        ? 'Fotoğrafta kıyafeti seçemedim. Düz bir zeminde, kıyafet tamamen görünecek şekilde çekmeyi dene.'
        : 'Arka plan silinemedi, fotoğraf olduğu gibi kaydedilecek.') + ' (Teknik not: ' + m + ')');
    } finally { setSiliyor(false); }
  };
  const fotoAl = async (kamera) => {
    try {
      if (kamera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        Alert.alert('Kamera izni gerekli', 'Telefon ayarlarından Hayri için kamera iznini açabilirsin.');
        return;
      }
      const ayar = { mediaTypes: ['images'], allowsEditing: true, quality: 0.7 };
      const r = kamera ? await ImagePicker.launchCameraAsync(ayar) : await ImagePicker.launchImageLibraryAsync(ayar);
      if (!r.canceled) { setKaynak(r.assets[0].uri); arkaSil(r.assets[0].uri); }
    } catch (e) { Alert.alert('Fotoğraf alınamadı', hata(e)); }
  };
  const mevcut = f.foto ? dosya(f.foto).uri : null;
  const gosterilen = temiz && !orijinal ? temiz : kaynak;
  const kaydet = async () => {
    if (mesgul || siliyor) return;
    setMesgul(true);
    const yeni = gosterilen && gosterilen !== mevcut ? gosterilen : null;
    let foto = '';
    try {
      if (yeni) {
        foto = yeniId() + (yeni === temiz ? '.png' : '.jpg');
        await new File(yeni).copy(dosya(foto));
      }
      await onKaydet({ ...f, ad: f.ad.trim(), id: f.id || yeniId(), foto: foto || f.foto });
      if (foto && f.foto) await dosyaSil(f.foto);
      onKapat();
    } catch (e) {
      await dosyaSil(foto);
      Alert.alert('Kaydedilemedi', hata(e));
    } finally { setMesgul(false); }
  };
  const sil = () => Alert.alert('Bu kıyafet silinsin mi?', 'Geri alınamaz.', [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: async () => { try { await onSil(f); onKapat(); } catch (e) { Alert.alert('Silinemedi', hata(e)); } } },
  ]);

  return (
    <Modal visible={acik} animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
              <Text style={s.baslik2}>{duzen ? 'Kıyafeti düzenle' : 'Kıyafet ekle'}</Text>
              <View style={s.onizleme}>
                <Puantiye />
                {gosterilen ? <Gorsel uri={gosterilen} style={{ flex: 1, backgroundColor: 'transparent' }} /> : <Gorsel parca={f} style={{ flex: 1 }} />}
                {siliyor && (
                  <View style={s.perde}>
                    <ActivityIndicator color={C.koyu} size="large" />
                    <Text style={s.perdeYazi}>Arka plan siliniyor…</Text>
                  </View>
                )}
              </View>
              {!!durum && <Text style={s.durum}>{durum}</Text>}
              {!siliyor && temiz && (
                <Dugme tur="cizgili" yazi={orijinal ? 'Arka planı silinmiş hali kullan' : 'Orijinal fotoğrafı kullan'} onPress={() => setOrijinal((x) => !x)} />
              )}
              {!siliyor && !temiz && (kaynak || (mevcut && !seffaf(f))) && (
                <Dugme tur="cizgili" yazi="Arka planı sil" onPress={() => { const u = kaynak || mevcut; setKaynak(u); arkaSil(u); }} />
              )}
              <View style={s.sira}>
                <Dugme yazi="Fotoğraf çek" tur="pembe" style={{ flex: 1 }} onPress={() => fotoAl(true)} />
                <Dugme yazi="Galeriden seç" tur="pembe" style={{ flex: 1 }} onPress={() => fotoAl(false)} />
              </View>
              <Text style={s.etiket}>Adı</Text>
              <TextInput style={s.girdi} value={f.ad} onChangeText={(v) => degis('ad', v)} maxLength={60} placeholder="Örneğin: pembe bluz" placeholderTextColor={C.soft} />
              <Text style={s.etiket}>Kategori</Text>
              <Secenekler liste={CAT} degerler={[f.kat]} onSec={(k) => degis('kat', k)} />
              <Text style={s.etiket}>Renk</Text>
              <Secenekler liste={COL} degerler={[f.renk]} onSec={(k) => degis('renk', k)} />
              <Text style={s.etiket}>Mevsim (boşsa hepsi)</Text>
              <Secenekler liste={SEA} degerler={f.mevsim} onSec={(k) => cevir('mevsim', k)} />
              <Text style={s.etiket}>Tarz (boşsa hepsi)</Text>
              <Secenekler liste={STY} degerler={f.tarz} onSec={(k) => cevir('tarz', k)} />
              <View style={s.sira}>
                <Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Kaydet'} disabled={mesgul || siliyor} style={{ flex: 1 }} onPress={kaydet} />
                {duzen && <Dugme yazi="Sil" tur="cizgili" disabled={mesgul} onPress={sil} />}
                <Dugme yazi="Vazgeç" tur="cizgili" disabled={mesgul} onPress={onKapat} />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

function Hayri({ hazir }) {
  const { width } = useWindowDimensions();
  const [veri, setVeri] = useState(null); // {items, fits}
  const [yukHata, setYukHata] = useState('');
  const son = useRef(null);
  const [sekme, setSekme] = useState('giydir');
  const [form, setForm] = useState({ acik: false, parca: null });
  const [mevsim, setMevsim] = useState(buMevsim());
  const [tarz, setTarz] = useState('');
  const [simdi, setSimdi] = useState({});
  const [sabit, setSabit] = useState([]);
  const [not, setNot] = useState('');
  const [rafKat, setRafKat] = useState('ust');
  const [ara, setAra] = useState('');
  const [kat, setKat] = useState('');
  const [rnk, setRnk] = useState('');

  const yukle = async () => {
    setYukHata('');
    try {
      const v = JSON.parse((await AsyncStorage.getItem(ANAHTAR)) || '{"items":[],"fits":[]}');
      son.current = v; setVeri(v); oner(v.items, buMevsim(), '', {}, []);
    } catch { setYukHata('Dolabın açılamadı. Kayıtların silinmedi.'); }
  };
  useEffect(() => { yukle(); }, []);
  useEffect(() => { if (hazir && (veri || yukHata)) SplashScreen.hideAsync().catch(() => {}); }, [hazir, veri, yukHata]);

  const yaz = async (v) => { await AsyncStorage.setItem(ANAHTAR, JSON.stringify(v)); son.current = v; setVeri(v); };

  function oner(items = son.current.items, m = mevsim, t = tarz, o = simdi, sb = sabit) {
    const y = kombinOner(items, { mevsim: m, tarz: t, simdi: o, sabit: sb });
    if (y) { setSimdi(y); setNot(uyum(Object.values(y))[1] + (sb.length ? '' : ' Beğendiğin parçaya dokun, kalp koyayım, değiştirmeyeyim.')); }
    else setNot(items.length ? 'Bu seçim için yeterli parça yok. Bir üst ve bir alt ya da bir elbise gerekiyor.' : 'Dolabın boş! "Kıyafet ekle"ye dokun, ilk parçanı mankene giydirelim.');
  }
  const esitle = (items) => {
    const o = {};
    for (const k in simdi) { const p = items.find((i) => i.id === simdi[k].id); if (p?.kat === k) o[k] = p; }
    setSimdi(o); setSabit(sabit.filter((k) => o[k]));
  };
  const giy = (p) => {
    const o = { ...simdi };
    if (o[p.kat]?.id === p.id) delete o[p.kat];
    else {
      o[p.kat] = p;
      if (p.kat === 'elbise') { delete o.ust; delete o.alt; }
      if (p.kat === 'ust' || p.kat === 'alt') delete o.elbise;
    }
    setSimdi(o); setSabit(sabit.filter((k) => o[k])); setNot('');
  };
  const parcaKaydet = async (p) => {
    const v = son.current;
    const items = v.items.some((i) => i.id === p.id) ? v.items.map((i) => (i.id === p.id ? p : i)) : [p, ...v.items];
    await yaz({ ...v, items }); esitle(items);
  };
  const parcaSil = async (p) => {
    const v = son.current;
    const items = v.items.filter((i) => i.id !== p.id);
    const fits = v.fits.map((f) => ({ ...f, items: f.items.filter((x) => x !== p.id) })).filter((f) => f.items.length);
    await yaz({ items, fits }); await dosyaSil(p.foto); esitle(items);
  };
  const kombinKaydet = async () => {
    const v = son.current;
    const ids = Object.values(simdi).map((i) => i.id).sort();
    if (v.fits.some((f) => [...f.items].sort().join() === ids.join())) { setNot('Bu kombin zaten kayıtlı.'); return; }
    try { await yaz({ ...v, fits: [{ id: yeniId(), items: ids }, ...v.fits] }); setNot('Kaydedildi! Kombinlerim sekmesinde seni bekliyor.'); } catch { setNot('Kombin kaydedilemedi, tekrar dene.'); }
  };
  const kombinSil = (f) => Alert.alert('Bu kombin silinsin mi?', 'Kıyafetlerin dolapta kalır.', [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: () => yaz({ ...son.current, fits: son.current.fits.filter((x) => x.id !== f.id) }).catch(() => Alert.alert('Silinemedi', 'Tekrar dene.')) },
  ]);
  const kalp = (k) => setSabit((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));

  if (!veri) return (
    <SafeAreaView style={[s.ekran, { justifyContent: 'center', padding: 24, gap: 16 }]}>
      <Text style={s.not}>{yukHata || 'Dolap açılıyor…'}</Text>
      {!!yukHata && <Dugme yazi="Tekrar dene" onPress={yukle} />}
    </SafeAreaView>
  );

  const { items, fits } = veri;
  const dolu = Object.keys(simdi).length > 0;
  const gw = Math.min(width - 24, 460);
  const mankenG = Math.min(gw * 0.76 * 0.62, 200);
  const raf = items.filter((i) => i.kat === rafKat);
  const q = ara.trim().toLocaleLowerCase('tr');
  const liste = items.filter((i) => (!kat || i.kat === kat) && (!rnk || i.renk === rnk) && adi(i).toLocaleLowerCase('tr').includes(q));

  return (
    <SafeAreaView style={s.ekran} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none"><Puantiye renk="#ffd3e8" zemin={C.bg} /></View>
      <View style={s.ust}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text accessibilityRole="header" style={s.baslik}>Hayri</Text>
          <Yildiz boy={20} style={{ marginTop: -14 }} />
        </View>
        <Dugme yazi="Kıyafet ekle" onPress={() => setForm({ acik: true, parca: null })} />
      </View>

      {sekme === 'giydir' && (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24, gap: 12 }}>
          <Gardrop genislik={gw}>
            <View style={{ alignItems: 'center', paddingTop: 18, paddingBottom: 10 }}>
              <Manken simdi={simdi} sabit={sabit} onBas={kalp} genislik={mankenG} />
            </View>
          </Gardrop>
          {!!not && <Text style={s.not}>{not}</Text>}
          <View style={s.sira}>
            <Dugme yazi="Kombin öner" style={{ flex: 2 }} onPress={() => oner()} />
            <Dugme yazi="Kaydet" tur="pembe" style={{ flex: 1 }} disabled={!dolu} onPress={kombinKaydet} />
            <Dugme yazi="Çıkar" tur="cizgili" disabled={!dolu} onPress={() => { setSimdi({}); setSabit([]); setNot('Manken soyundu. Raftan seç ya da kombin iste.'); }} />
          </View>

          <View style={s.rafKutu}>
            <Secenekler yatay liste={CAT} degerler={[rafKat]} onSec={setRafKat} />
            <View style={{ minHeight: 140 }}>
              {ASILI[rafKat] && <View style={s.boru} />}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 4, paddingTop: 4 }}>
                {raf.map((p) => {
                  const ustunde = simdi[p.kat]?.id === p.id;
                  return (
                    <Pressable key={p.id} onPress={() => giy(p)} accessibilityRole="button" accessibilityState={{ selected: ustunde }} accessibilityLabel={`${adi(p)}${ustunde ? ', giyili' : ''}`} style={{ width: 96, alignItems: 'center' }}>
                      {ASILI[rafKat] && (
                        <Svg width={40} height={22} viewBox="0 0 70 36"><Path d="M30 9a5 5 0 1 1 7 5c-2 1-2 3-2 6L6 34h58L35 20" fill="none" stroke={C.koyu} strokeWidth={4} strokeLinecap="round" /></Svg>
                      )}
                      <View style={[s.rafParca, ustunde && s.giyili]}>
                        <Puantiye />
                        <Gorsel parca={p} style={{ flex: 1, backgroundColor: 'transparent' }} />
                      </View>
                      <Text numberOfLines={1} style={s.rafYazi}>{adi(p)}</Text>
                    </Pressable>
                  );
                })}
                {!raf.length && (
                  <Pressable onPress={() => setForm({ acik: true, parca: { kat: rafKat } })} style={s.bosRaf}>
                    <Text style={s.bosRafYazi}>Bu rafta {CAT[rafKat].toLocaleLowerCase('tr')} yok. Eklemek için dokun.</Text>
                  </Pressable>
                )}
              </ScrollView>
            </View>
          </View>

          <Text style={s.etiketKoyu}>Kombin önerirken</Text>
          <Secenekler yatay liste={{ '': 'Her mevsim', ...SEA }} degerler={[mevsim]} onSec={(k) => { setMevsim(k); oner(items, k, tarz); }} />
          <Secenekler yatay liste={{ '': 'Her tarz', ...STY }} degerler={[tarz]} onSec={(k) => { setTarz(k); oner(items, mevsim, k); }} />
        </ScrollView>
      )}

      {sekme === 'dolap' && (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }} keyboardShouldPersistTaps="handled">
          <TextInput style={s.girdi} value={ara} onChangeText={setAra} placeholder="Kıyafet ara" placeholderTextColor={C.soft} accessibilityLabel="Kıyafet ara" />
          <Secenekler yatay liste={{ '': 'Hepsi', ...CAT }} degerler={[kat]} onSec={setKat} />
          <Secenekler yatay liste={{ '': 'Tüm renkler', ...COL }} degerler={[rnk]} onSec={setRnk} />
          <View style={s.izgara}>
            {liste.map((i) => (
              <Pressable key={i.id} accessibilityRole="button" style={s.kart} onPress={() => setForm({ acik: true, parca: i })}>
                <View style={{ height: 160 }}>
                  <Puantiye />
                  <Gorsel parca={i} style={{ flex: 1, borderRadius: 0, backgroundColor: 'transparent', margin: seffaf(i) ? 10 : 0 }} />
                </View>
                <Text style={s.kartAd}>{adi(i)}</Text>
                <Text style={s.kartAlt}>{CAT[i.kat]}, {renk(i)[0].toLocaleLowerCase('tr')}</Text>
              </Pressable>
            ))}
          </View>
          {!liste.length && <Text style={s.bos}>{items.length ? 'Eşleşen kıyafet yok. Filtreleri değiştirip tekrar bak.' : 'Dolabın boş. "Kıyafet ekle"ye dokunup ilk parçanı ekle.'}</Text>}
        </ScrollView>
      )}

      {sekme === 'kayitli' && (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}>
          <View style={s.izgara}>
            {fits.map((f) => {
              const a = Object.fromEntries(f.items.map((x) => items.find((i) => i.id === x)).filter(Boolean).map((i) => [i.kat, i]));
              const kw = (Math.min(width, 520) - 36) / 2;
              return (
                <View key={f.id} style={[s.kart, { width: kw, alignItems: 'center', paddingTop: 12 }]}>
                  <Manken simdi={a} genislik={kw * 0.55} />
                  <View style={{ flexDirection: 'row', gap: 6, padding: 10, alignSelf: 'stretch' }}>
                    <Dugme yazi="Giydir" style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => { setSimdi(a); setSabit([]); setNot('Kayıtlı kombinin mankende.'); setSekme('giydir'); }} />
                    <Dugme yazi="Sil" tur="cizgili" style={{ paddingHorizontal: 12 }} onPress={() => kombinSil(f)} />
                  </View>
                </View>
              );
            })}
          </View>
          {!fits.length && <Text style={s.bos}>Kayıtlı kombin yok. Mankeni giydir, beğenince "Kaydet"e dokun.</Text>}
        </ScrollView>
      )}

      <SafeAreaView edges={['bottom']} style={s.sekmeler}>
        {[['giydir', 'Giydir'], ['dolap', 'Kıyafetler'], ['kayitli', 'Kombinlerim']].map(([k, v]) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: sekme === k }} onPress={() => setSekme(k)} style={s.sekme}>
            <View style={[s.sekmeHap, sekme === k && { backgroundColor: '#fff' }]}>
              <Text style={{ color: sekme === k ? C.koyu : '#fff', fontFamily: F.k, fontSize: 15 }}>{v}</Text>
            </View>
          </Pressable>
        ))}
      </SafeAreaView>
      <Form acik={form.acik} parca={form.parca} onKapat={() => setForm((x) => ({ ...x, acik: false }))} onKaydet={parcaKaydet} onSil={parcaSil} />
    </SafeAreaView>
  );
}

export default function App() {
  const [yuklendi, yazHata] = useFonts({ Fredoka_500Medium, Fredoka_700Bold });
  return <SafeAreaProvider><Hayri hazir={yuklendi || !!yazHata} /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: C.bg },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  baslik: { color: C.koyu, fontSize: 40, fontFamily: F.k, textShadowColor: '#fff', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 1 },
  baslik2: { color: C.ink, fontSize: 28, fontFamily: F.k },
  dugme: { minHeight: 48, borderRadius: 24, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  dugmeYazi: { fontSize: 16, fontFamily: F.k },
  dolu: { backgroundColor: C.koyu, borderBottomWidth: 4, borderBottomColor: '#a3125c' }, doluYazi: { color: '#fff' },
  pembe: { backgroundColor: '#fff', borderWidth: 2, borderColor: C.pembe }, pembeYazi: { color: C.koyu },
  cizgili: { borderWidth: 2, borderColor: C.cizgi, backgroundColor: '#fff8fc' }, cizgiliYazi: { color: C.ink },
  sira: { flexDirection: 'row', gap: 8 },
  cipler: { flexDirection: 'row', gap: 8 },
  cip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 16, borderRadius: 99, borderWidth: 2, borderColor: C.cizgi, backgroundColor: '#fff' },
  cipSecili: { backgroundColor: C.koyu, borderColor: C.koyu },
  cipYazi: { fontSize: 15, fontFamily: F.y, color: C.ink },
  nokta: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: C.cizgi },
  govde: { flexDirection: 'row', backgroundColor: C.ahsapKoyu, paddingHorizontal: 0 },
  ic: { flex: 1, borderWidth: 6, borderColor: C.ahsapKoyu, borderTopWidth: 0, overflow: 'hidden' },
  raf: { position: 'absolute', left: 0, right: 0, bottom: 22, height: 10, backgroundColor: C.ahsap, borderTopWidth: 3, borderTopColor: '#ffb3d8' },
  taban: { flexDirection: 'row', gap: 6, backgroundColor: C.ahsapKoyu, padding: 6, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 },
  cekmece: { flex: 1, height: 40, borderRadius: 8, backgroundColor: C.ahsap, alignItems: 'center', justifyContent: 'center' },
  kulp: { width: 40, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  gorsel: { borderRadius: 10, overflow: 'hidden' },
  not: { color: C.ink, fontSize: 16, lineHeight: 23, fontFamily: F.y, textAlign: 'center' },
  rafKutu: { backgroundColor: '#fff8fc', borderRadius: 22, padding: 10, gap: 8, borderWidth: 3, borderColor: C.ahsap },
  boru: { position: 'absolute', left: 0, right: 0, top: 6, height: 6, borderRadius: 3, backgroundColor: C.lila },
  rafParca: { width: 92, height: 96, borderRadius: 14, overflow: 'hidden', borderWidth: 2, borderColor: C.cizgi, padding: 4 },
  giyili: { borderColor: C.koyu, borderWidth: 4 },
  rafYazi: { color: C.ink, fontSize: 13, fontFamily: F.y, marginTop: 4, maxWidth: 92 },
  bosRaf: { minHeight: 110, width: 260, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: C.pembe, alignItems: 'center', justifyContent: 'center', padding: 14, marginTop: 10 },
  bosRafYazi: { color: C.koyu, fontFamily: F.y, fontSize: 15, textAlign: 'center' },
  etiket: { color: C.ink, fontSize: 16, fontFamily: F.k },
  etiketKoyu: { color: C.koyu, fontSize: 18, fontFamily: F.k, marginTop: 4 },
  girdi: { minHeight: 48, borderWidth: 2, borderColor: C.cizgi, borderRadius: 24, paddingHorizontal: 16, fontSize: 16, color: C.ink, backgroundColor: '#fff', fontFamily: F.y },
  onizleme: { width: '100%', height: 260, borderRadius: 22, overflow: 'hidden', borderWidth: 3, borderColor: C.ahsap, padding: 10 },
  perde: { ...StyleSheet.absoluteFillObject, backgroundColor: '#ffffffcc', alignItems: 'center', justifyContent: 'center', gap: 10 },
  perdeYazi: { color: C.koyu, fontFamily: F.k, fontSize: 17 },
  durum: { color: C.ink, fontFamily: F.y, fontSize: 15, lineHeight: 21, backgroundColor: '#fff', padding: 12, borderRadius: 14 },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  kart: { width: '48%', backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', borderWidth: 2, borderColor: C.cizgi },
  kartAd: { color: C.ink, fontSize: 16, fontFamily: F.k, paddingHorizontal: 12, paddingTop: 10 },
  kartAlt: { color: C.soft, fontSize: 13, fontFamily: F.y, paddingHorizontal: 12, paddingBottom: 12 },
  bos: { color: C.ink, fontSize: 17, lineHeight: 25, paddingVertical: 20, fontFamily: F.y, textAlign: 'center' },
  sekmeler: { flexDirection: 'row', backgroundColor: C.pembe, paddingHorizontal: 6, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  sekme: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center' },
  sekmeHap: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99 },
});
