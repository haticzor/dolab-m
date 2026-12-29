import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Image, KeyboardAvoidingView, Modal, PermissionsAndroid, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import * as Speech from 'expo-speech';
import { captureRef } from 'react-native-view-shot';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Fredoka_500Medium, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { File, Paths } from 'expo-file-system';
import Svg, { Circle, Defs, G, Ellipse, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import { CAT, COL, SEA, STY, adi, buMevsim, kombinOner, renk, uyum } from './kombin';
import { AYAR0, AYAR_SINIR, ayarTemiz, ince, oturt } from './oturt';
import { KAHKULLER, MODELLER, SACLAR, SacArka, SacOn, SacUst, kasRengi, uzar } from './sac';
import { CizimYuz, DUDAKLAR, EKLER, GOZLER, tenDuzelt, yuzKur } from './yuz';
import { BEDEN0, BEDEN_AYAR, BEDEN_TIPLERI, MANKEN0, SAC_AYAR, YUZ0, YUZ_AYAR, YUZ_TIPLERI, bedenFn, buk, goc, sacFn, tipBul, yuzYolu } from './sekil';
import { TEMALAR } from './tema';
import { BasSusu, DESENLER, Duvar, FARLAR, KOLYELER, KUPELER, Kolye, SAPKALAR, sapkaVar } from './susler';
import { yorumla } from './yorum';
import { HAVALAR, bavulYap, gerekenler } from './bavul';
import { DONEM, fiyatOku, giyimSayisi, karne, para } from './karne';
import { havaAl, havaYorum, sehirAra } from './hava';
import { AYLAR, GUNLER, ayGunleri, gunAdi, gunFark, gunYaz, parcaCikar, tekrarCezasi } from './gunluk';
import { birlestir, fotoAyikla, fotolar, yedekAdi, yedekOku, yedekYaz } from './yedek';
import ArkaPlan from './modules/arka-plan';

SplashScreen.preventAutoHideAsync().catch(() => {});

let C = TEMALAR.pembe; // seçili tema; temaKur ile değişir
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
// Manken 200x400 çizim üzerinde
const MANKEN = 'M109,60C112 62 107.8 68.8 109 72C110.2 75.2 112.5 77 116 79C119.5 81 126.2 82 130 84C133.8 86 136.8 87.7 139 91C141.2 94.3 142 98.3 143 104C144 109.7 144.2 117.7 145 125C145.8 132.3 147 140.2 148 148C149 155.8 150 163.7 151 172C152 180.3 153 191.2 154 198C155 204.8 156.8 208.3 157 213C157.2 217.7 156.3 223.3 155 226C153.7 228.7 150.7 230 149 229C147.3 228 145.8 224.3 145 220C144.2 215.7 145 210.3 144 203C143 195.7 140.7 184.5 139 176C137.3 167.5 135.3 159.7 134 152C132.7 144.3 131.8 136.3 131 130C130.2 123.7 129.5 113.7 129 114C128.5 114.3 128.5 126.3 128 132C127.5 137.7 126.5 143.3 126 148C125.5 152.7 124.7 155.3 125 160C125.3 164.7 126.5 170.3 128 176C129.5 181.7 132.7 188 134 194C135.3 200 136 205 136 212C136 219 135 227.7 134 236C133 244.3 131.5 253.7 130 262C128.5 270.3 125.8 279 125 286C124.2 293 124.8 298 125 304C125.2 310 126.5 315.3 126 322C125.5 328.7 123.5 337 122 344C120.5 351 117.8 359 117 364C116.2 369 116.2 370.8 117 374C117.8 377.2 121.7 380.7 122 383C122.3 385.3 121.3 387.2 119 388C116.7 388.8 110.3 389.2 108 388C105.7 386.8 105.2 385 105 381C104.8 377 106.7 370.2 107 364C107.3 357.8 107.2 351 107 344C106.8 337 106 329 106 322C106 315 107 308.3 107 302C107 295.7 106.5 291.7 106 284C105.5 276.3 104.7 265 104 256C103.3 247 102.7 236.2 102 230C101.3 223.8 100.7 219 100 219C99.3 219 98.7 223.8 98 230C97.3 236.2 96.7 247 96 256C95.3 265 94.5 276.3 94 284C93.5 291.7 93 295.7 93 302C93 308.3 94 315 94 322C94 329 93.2 337 93 344C92.8 351 92.7 357.8 93 364C93.3 370.2 95.2 377 95 381C94.8 385 94.3 386.8 92 388C89.7 389.2 83.3 388.8 81 388C78.7 387.2 77.7 385.3 78 383C78.3 380.7 82.2 377.2 83 374C83.8 370.8 83.8 369 83 364C82.2 359 79.5 351 78 344C76.5 337 74.5 328.7 74 322C73.5 315.3 74.8 310 75 304C75.2 298 75.8 293 75 286C74.2 279 71.5 270.3 70 262C68.5 253.7 67 244.3 66 236C65 227.7 64 219 64 212C64 205 64.7 200 66 194C67.3 188 70.5 181.7 72 176C73.5 170.3 74.7 164.7 75 160C75.3 155.3 74.5 152.7 74 148C73.5 143.3 72.5 137.7 72 132C71.5 126.3 71.5 114.3 71 114C70.5 113.7 69.8 123.7 69 130C68.2 136.3 67.3 144.3 66 152C64.7 159.7 62.7 167.5 61 176C59.3 184.5 57 195.7 56 203C55 210.3 55.8 215.7 55 220C54.2 224.3 52.7 228 51 229C49.3 230 46.3 228.7 45 226C43.7 223.3 42.8 217.7 43 213C43.2 208.3 45 204.8 46 198C47 191.2 48 180.3 49 172C50 163.7 51 155.8 52 148C53 140.2 54.2 132.3 55 125C55.8 117.7 56 109.7 57 104C58 98.3 58.8 94.3 61 91C63.2 87.7 66.2 86 70 84C73.8 82 80.5 81 84 79C87.5 77 89.8 75.2 91 72C92.2 68.8 88 62 91 60C94 58 106 58 109 60Z';
const IC_TAKIM = 'M83 82L78 83Q76 104 71 116L74 150Q72 168 66 194Q63 212 66 236L69 262H96L98 230L100 220L102 230L104 262H131L134 236Q137 212 134 194Q128 168 126 150L129 116Q124 104 122 83L117 82Q115 102 100 103Q85 102 83 82Z';
// Fotoğrafsız parçalar için bedene göre kalıplar ve kapladıkları alan
const GIY = {
  ust: 'M84 80Q100 98 116 80L132 83Q144 88 147 104L152 138L132 143L129 126L129 160L137 204Q100 212 63 204L71 160L71 126L68 143L48 138L53 104Q56 88 68 83Z',
  alt: 'M71 166Q100 172 129 166Q136 186 139 212L134 290L130 366H105L101 232L99 232L95 366H70L66 290L61 212Q64 186 71 166Z',
  elbise: 'M80 81Q84 104 100 106Q116 104 120 81L130 84Q128 104 132 116L128 156Q146 214 152 292Q100 306 48 292Q54 214 72 156L68 116Q72 104 70 84Z',
  dis: 'M84 78L70 82Q54 88 50 106L40 208L58 212L68 140L62 236Q80 242 97 240L97 130ZM116 78L130 82Q146 88 150 106L160 208L142 212L132 140L138 236Q120 242 103 240L103 130Z',
  ayakkabi: 'M80 366Q88 372 95 366L98 384Q98 392 90 392H76Q69 390 73 382ZM120 366Q112 372 105 366L102 384Q102 392 110 392H124Q131 390 127 382Z',
  canta: 'M142 236C142 206 172 206 172 236H180L184 272H130L134 236ZM148 236H166C166 214 148 214 148 236Z',
  aksesuar: 'M82 78Q84 108 100 110Q116 108 118 78L115 78Q113 104 100 106Q87 104 85 78ZM100 105L106 112L100 121L94 112Z',
};
const GIY_KUTU = { ust: [44, 76, 112, 136], alt: [58, 162, 84, 208], elbise: [44, 76, 112, 230], dis: [36, 74, 128, 172], ayakkabi: [66, 362, 68, 34], canta: [126, 200, 60, 76], aksesuar: [78, 74, 44, 50] };
// Mankenin görünüşü: [ad, ten, kenar çizgisi]
const TENLER = { acik: ['Açık', '#ffe9dc', '#eab9a3'], bugday: ['Buğday', '#ffdcc8', '#e8a88e'], orta: ['Orta', '#efc09b', '#cf9468'], esmer: ['Esmer', '#d49c72', '#ad744b'], koyu: ['Koyu', '#9c6644', '#774a2f'], cokKoyu: ['Çok koyu', '#6b4230', '#4b2c1f'] };
const koyult = (h, t) => '#' + [1, 3, 5].map((i, n) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t) + [90, 32, 16][n] * t).toString(16).padStart(2, '0')).join('');
const tenRengi = (m) => (m.ten === 'yuz' && m.tenYuz ? [tenDuzelt(m.tenYuz), koyult(tenDuzelt(m.tenYuz), 0.3)] : (TENLER[m.ten] || TENLER.bugday).slice(1));
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
const KAT_SIRA = ['alt', 'ayakkabi', 'elbise', 'ust', 'dis', 'aksesuar', 'canta'];
const ASILI = { ust: 1, alt: 1, elbise: 1, dis: 1 };
const KALP = 'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z';

const Yildiz = ({ boy = 14, renk: r = C.altin, style }) => (
  <Svg width={boy} height={boy} viewBox="0 0 20 20" style={style} pointerEvents="none">
    <Path d="M10 0C11 7 13 9 20 10C13 11 11 13 10 20C9 13 7 11 0 10C7 9 9 7 10 0Z" fill={r} />
  </Svg>
);

// Şeffaf fotoğrafların arkasında görünen puantiye
const Puantiye = ({ renk: r = C.nokta, zemin = C.fon }) => (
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
function Gorsel({ parca, kat, uri, style }) {
  const kaynak = uri || (parca?.foto && dosya(parca.foto).uri);
  if (kaynak) return <Image source={{ uri: kaynak }} style={[s.gorsel, style]} resizeMode={uri || seffaf(parca) ? 'contain' : 'cover'} />;
  const r = parca && renk(parca)[1];
  return (
    <View style={[s.gorsel, style]}>
      <Svg width="100%" height="100%" viewBox="-4 0 108 112">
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

// Fotoğrafların gövde ölçüleri; bir kez ölçülür, uygulama açıkken saklanır
const olculer = {};
function useOlcu(uri) {
  const [, yenile] = useState(0);
  useEffect(() => {
    if (!uri || olculer[uri]) return undefined;
    let acik = true;
    (async () => {
      let o = null;
      try { if (ArkaPlan?.olc) o = await ArkaPlan.olc(uri); } catch {}
      if (!o) await new Promise((bitti) => Image.getSize(uri, (w, h) => { o = { oran: w / h }; bitti(); }, () => bitti()));
      if (o) olculer[uri] = o;
      if (acik) yenile((n) => n + 1);
    })();
    return () => { acik = false; };
  }, [uri]);
  return uri ? olculer[uri] : null;
}

// Mankenin üstündeki tek parça; fotoğraf gövde ölçüsüne göre bedene oturur.
// onTasi verilirse basılı tutup sürüklenebilir; onTut sürükleme sırasında sayfayı kilitler.
function Giyim({ parca: kayitli, beden, k, kalpli, secili, onBas, onTasi, onTut }) {
  // Kaydırma, başladığı kayda bağlıdır: yeni yer kaydedilince kendiliğinden geçersiz olur
  const [suruk, setSuruk] = useState(null);
  const [tutuldu, setTutuldu] = useState(false);
  const el = useRef({ x: 0, y: 0, tut: false, son: null });
  const ilk = ayarTemiz(kayitli);
  const gecerli = suruk && suruk.yan0 === ilk.yan && suruk.kay0 === ilk.kay;
  const parca = gecerli ? { ...kayitli, yan: suruk.yan, kay: suruk.kay } : kayitli;
  const yerAl = (e) => ({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY });
  const oynat = (e) => {
    const t = el.current;
    if (!t.tut) return;
    const n = yerAl(e);
    const y = ayarTemiz({ ...ilk, yan: ilk.yan + (n.x - t.x) / (k * beden.boy), kay: ilk.kay + (n.y - t.y) / (k * beden.boy) });
    t.son = { yan0: ilk.yan, kay0: ilk.kay, yan: y.yan, kay: y.kay };
    setSuruk(t.son);
  };
  const birak = async () => {
    const t = el.current;
    if (!t.tut) return;
    t.tut = false;
    setTutuldu(false); onTut?.(false);
    const y = t.son;
    t.son = null;
    if (y && !(await onTasi(kayitli, y.yan, y.kay))) setSuruk(null);
  };
  const tasima = onTasi ? {
    delayLongPress: 200,
    onLongPress: () => { el.current.tut = true; setTutuldu(true); onTut?.(true); },
    onTouchStart: (e) => { el.current = { ...yerAl(e), tut: false, son: null }; },
    onTouchMove: oynat, onTouchEnd: birak, onTouchCancel: birak,
  } : {};
  const uri = parca.uri || (parca.foto && dosya(parca.foto).uri);
  const olcu = useOlcu(uri);
  // Çizim kalıplar bedenle genişleyebilsin diye kutunun yanlarında pay var
  const [hx, gy, hw, gh] = GIY_KUTU[parca.kat];
  const gx = hx - 22;
  const gw = hw + 44;
  const b = parca.boyut || 1;
  const yer = uri ? oturt(parca.kat, olcu, parca, beden) : ince({ x: gx + gw / 2 - gw * b / 2, y: parca.kat === 'ayakkabi' ? gy + gh - gh * b : gy, w: gw * b, h: gh * b }, parca.kat, parca);
  return (
    <Pressable disabled={!onBas} onPress={onBas} {...tasima} accessibilityRole="button" accessibilityLabel={`${adi(parca)}${kalpli ? ', kalpli' : ''}`} accessibilityHint={onTasi ? 'Taşımak için basılı tutup sürükle' : undefined}
      style={{ position: 'absolute', left: yer.x * k, top: yer.y * k, width: yer.w * k, height: yer.h * k, transform: [{ rotate: `${yer.aci}deg` }] }}>
      {uri
        ? <Image source={{ uri }} resizeMode={olcu ? 'stretch' : 'contain'} style={{ width: '100%', height: '100%' }} />
        : (
          <Svg width="100%" height="100%" viewBox={`${gx} ${gy} ${gw} ${gh}`} preserveAspectRatio="none">
            <Path d={buk(GIY[parca.kat], bedenFn(beden))} fill={renk(parca)[1]} fillRule="evenodd" stroke="#00000026" strokeWidth={1.2} />
          </Svg>
        )}
      {(secili || tutuldu) && <View pointerEvents="none" style={[s.seciliKutu, !uri && { left: 22 * b * k, right: 22 * b * k }]} />}
      {kalpli && (
        <Svg width={22} height={22} viewBox="0 0 24 24" style={{ position: 'absolute', right: uri ? 4 : 26 * k, top: 4 }}>
          <Path d={KALP} fill={C.koyu} stroke="#fff" strokeWidth={2} />
        </Svg>
      )}
    </Pressable>
  );
}

// Mankenin çizimi: beden, yüz ve saç
function Beden({ manken: m }) {
  const [ten, cizgi] = tenRengi(m);
  const fn = bedenFn(m.beden);
  const [tx, ty] = sacFn(m, false)(121, 17);
  return (
    <>
      <Ellipse cx="100" cy="390" rx="42" ry="6" fill={C.ahsap} />
      <SacArka m={m} />
      <Path d={buk(MANKEN, fn)} fill={ten} stroke={cizgi} strokeWidth="1.6" strokeLinejoin="round" />
      <Path d={buk(IC_TAKIM, fn)} fill="#fff" stroke="#ffc3df" strokeWidth="1.4" />
      <Path d={yuzYolu(m.yuz)} fill={ten} stroke={cizgi} strokeWidth="1.6" />
      <CizimYuz y={m.yuz} cizgi={cizgi} kas={kasRengi(m)} far={m.far !== 'yok' && FARLAR[m.far]?.[1]} />
      <SacOn m={m} />
      {m.fiyonk && !sapkaVar(m) && !MODELLER[m.model]?.kapali && (
        <>
          <Path transform={`translate(${tx} ${ty}) rotate(24)`} d="M0 0C-7 -9 -15 -8 -14 0C-15 8 -7 9 0 0C7 -9 15 -8 14 0C15 8 7 9 0 0Z" fill={C.pembe} />
          <Circle cx={tx} cy={ty} r="3.2" fill={C.koyu} />
        </>
      )}
    </>
  );
}

// Üst, istenirse altın içine sokulur (önce çizilir)
const giyimSirasi = (simdi) => { const l = KAT_SIRA.filter((c) => simdi[c]); return simdi.ust?.icte ? ['ust', ...l.filter((c) => c !== 'ust')] : l; };

// Giydirme mankeni: kıyafetler katman katman üstüne oturur
function Manken({ simdi, manken, sabit = [], secili, onBas, onTasi, onTut, genislik }) {
  const k = genislik / 200;
  const { boy } = manken.beden;
  return (
    <View style={{ width: genislik, height: genislik * 2 }}>
      {/* Boy değişince ayaklar yerde kalsın */}
      <View style={[StyleSheet.absoluteFill, { transform: [{ translateY: 188 * k * (1 - boy) }, { scale: boy }] }]}>
        <Svg width="100%" height="100%" viewBox="0 0 200 400">
          <Beden manken={manken} />
        </Svg>
        {giyimSirasi(simdi).map((c) => {
          const p = simdi[c];
          return <Giyim key={c + p.id + p.foto} parca={p} beden={manken.beden} k={k} kalpli={sabit.includes(c)} secili={secili === c} onBas={onBas && (() => onBas(c))} onTasi={onTasi} onTut={onTut} />;
        })}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 200 400"><Kolye m={manken} /><SacUst m={manken} sus={C.pembe} /><BasSusu m={manken} ana={C.pembe} koyu={C.koyu} /></Svg>
        </View>
      </View>
    </View>
  );
}

// Kapakları açık pembe gardırop
function Gardrop({ genislik, desen, children }) {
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
            <Duvar desen={desen} a={C.duvar} b={C.duvar2} vurgu={C.ahsap} />
          </Svg>
          <View style={s.raf} />
          {children}
          <Yildiz boy={18} style={{ position: 'absolute', left: 12, top: 30 }} />
          <Yildiz boy={12} renk={C.yildiz} style={{ position: 'absolute', right: 18, top: 70 }} />
          <Yildiz boy={14} style={{ position: 'absolute', right: 14, bottom: 60 }} />
          <Yildiz boy={10} renk={C.yildiz} style={{ position: 'absolute', left: 20, bottom: 110 }} />
        </View>
        <Kapak sag />
      </View>
      <View style={s.taban}>
        {[0, 1].map((i) => <View key={i} style={s.cekmece}><View style={s.kulp} /></View>)}
      </View>
    </View>
  );
}

// Kaydırıcı: dokunulan yere gider, parmakla sürüklenir
function Kaydirici({ ad, v, min, max, onDegis, onTut }) {
  const [en, setEn] = useState(0);
  const sol = useRef(0);
  const o = sinirla((v - min) / (max - min), 0, 1);
  const TOP = 28;
  const ayarla = (x) => { if (en > TOP) onDegis(min + sinirla((x - TOP / 2) / (en - TOP), 0, 1) * (max - min)); };
  const adim = (max - min) / 20;
  return (
    <View>
      <Text style={s.kayAd}>{ad}</Text>
      <View
        style={s.kay}
        onLayout={(e) => setEn(e.nativeEvent.layout.width)}
        accessible accessibilityRole="adjustable" accessibilityLabel={ad} accessibilityValue={{ min: 0, max: 100, now: Math.round(o * 100) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onDegis(sinirla(v + (e.nativeEvent.actionName === 'increment' ? adim : -adim), min, max))}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => { sol.current = e.nativeEvent.pageX - e.nativeEvent.locationX; onTut(true); ayarla(e.nativeEvent.locationX); }}
        onResponderMove={(e) => ayarla(e.nativeEvent.pageX - sol.current)}
        onResponderRelease={() => onTut(false)}
        onResponderTerminate={() => onTut(false)}
      >
        <View pointerEvents="none" style={s.kayYol}><View style={[s.kayDolu, { width: `${o * 100}%` }]} /></View>
        <View pointerEvents="none" style={[s.kayTop, { left: o * Math.max(0, en - TOP) }]} />
      </View>
    </View>
  );
}

// Karakter oluşturma: yüz, saç ve beden
const BOLUM = { yuz: 'Yüz', sac: 'Saç', sus: 'Süs', beden: 'Beden' };
function MankenForm({ acik, manken, onKapat, onKaydet }) {
  const [m, setM] = useState(manken);
  const [bolum, setBolum] = useState('yuz');
  const [suruk, setSuruk] = useState(false);
  const [hazirla, setHazirla] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  const [durum, setDurum] = useState('');
  useEffect(() => { if (acik) { setM(manken); setSuruk(false); setDurum(''); } }, [acik]);
  const degis = (d) => setM((x) => ({ ...x, ...d }));
  const yuz = (d) => setM((x) => ({ ...x, yuz: { ...x.yuz, ...d } }));
  const beden = (d) => setM((x) => ({ ...x, beden: { ...x.beden, ...d } }));
  const tipler = (t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.ad]));
  const tipAyar = (t) => { const { ad, ...r } = t; return r; };
  const kapali = !!MODELLER[m.model]?.kapali;

  // Selfie'den göz, kaş, dudak, ten ve saç rengini ölçer; fotoğraf saklanmaz
  const benzet = async (kamera) => {
    try {
      if (kamera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        Alert.alert('Kamera izni gerekli', 'Telefon ayarlarından Hayri için kamera iznini açabilirsin.');
        return;
      }
      const ayar = { mediaTypes: ['images'], quality: 0.9 };
      const r = kamera
        ? await ImagePicker.launchCameraAsync({ ...ayar, cameraType: ImagePicker.CameraType.front })
        : await ImagePicker.launchImageLibraryAsync(ayar);
      if (r.canceled) return;
      setHazirla(true); setDurum('');
      const gecici = [r.assets[0].uri];
      try {
        const h = await ArkaPlan.yuz(r.assets[0].uri);
        gecici.push(h.uri);
        const o = yuzKur(await ArkaPlan.ozellik(h.uri));
        setM((x) => ({
          ...x,
          // Elle verilen yüz şekli ve ekler korunur
          yuz: { ...x.yuz, ...o.yuz, en: x.yuz.en, boy: x.yuz.boy, cene: x.yuz.cene, burun: x.yuz.burun, dudakDol: x.yuz.dudakDol, gozAra: x.yuz.gozAra, gozEgim: x.yuz.gozEgim, ekler: x.yuz.ekler },
          ...(h.ten ? { tenYuz: h.ten, ten: 'yuz' } : {}),
          ...(o.sacYuz ? { sacYuz: o.sacYuz, ...(MODELLER[x.model]?.kapali ? {} : { sac: 'yuz' }) } : {}),
        }));
        setDurum('Göz, kaş, dudak, ten ve saç rengini fotoğrafından aldım. Gerisini kaydırıcılarla kendine benzet.');
      } catch (e) {
        setDurum(hata(e).includes('bulunamadı')
          ? 'Fotoğrafta yüzünü bulamadım. Karşıya bakan, aydınlık bir fotoğraf dene.'
          : 'Yüzünü ölçemedim, kaydırıcılarla ayarlayabilirsin. (Teknik not: ' + hata(e) + ')');
      }
      for (const u of gecici) { try { await new File(u).delete(); } catch {} }
    } catch (e) { Alert.alert('Fotoğraf alınamadı', hata(e)); } finally { setHazirla(false); }
  };
  const sifirla = () => {
    if (bolum === 'yuz') yuz(Object.fromEntries(YUZ_AYAR.map(([k]) => [k, YUZ0[k]])));
    if (bolum === 'sac') degis({ sacUz: 1, sacHacim: 1 });
    if (bolum === 'beden') degis({ beden: BEDEN0 });
  };
  const kaydet = async () => {
    if (mesgul) return;
    setMesgul(true);
    try { await onKaydet(m); onKapat(); } catch (e) { Alert.alert('Kaydedilemedi', hata(e)); } finally { setMesgul(false); }
  };
  const kaydiricilar = (l, deger, yaz) => l.map(([k, ad, min, max]) => <Kaydirici key={k} ad={ad} min={min} max={max} v={deger[k]} onTut={setSuruk} onDegis={(v) => yaz({ [k]: v })} />);
  const kutu = bolum === 'yuz' ? '58 0 84 84' : '20 -12 160 160';

  return (
    <Modal visible={acik} animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 10 }}>
            <Text style={s.baslik2}>Karakterini oluştur</Text>
            <View style={s.sahne}>
              <Puantiye />
              {bolum === 'beden'
                ? <Manken simdi={{}} manken={m} genislik={132} />
                : <Svg width={264} height={264} viewBox={kutu}><Beden manken={m} /><Kolye m={m} /><SacUst m={m} sus={C.pembe} /><BasSusu m={m} ana={C.pembe} koyu={C.koyu} /></Svg>}
              {hazirla && (
                <View style={s.perde}>
                  <ActivityIndicator color={C.koyu} size="large" />
                  <Text style={s.perdeYazi}>Yüzün ölçülüyor…</Text>
                </View>
              )}
            </View>
            <View style={s.bolumler}>
              {Object.entries(BOLUM).map(([k, v]) => (
                <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: bolum === k }} onPress={() => setBolum(k)} style={[s.bolum, bolum === k && { backgroundColor: C.koyu }]}>
                  <Text style={{ fontFamily: F.k, fontSize: 16, color: bolum === k ? '#fff' : C.yazi }}>{v}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <ScrollView key={bolum} scrollEnabled={!suruk} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
            {bolum === 'yuz' && (
              <>
                {!!ArkaPlan?.yuz && (
                  <View style={s.sira}>
                    <Dugme yazi="Selfie'den benzet" tur="pembe" style={{ flex: 1, paddingHorizontal: 8 }} disabled={hazirla} onPress={() => benzet(true)} />
                    <Dugme yazi="Galeriden benzet" tur="pembe" style={{ flex: 1, paddingHorizontal: 8 }} disabled={hazirla} onPress={() => benzet(false)} />
                  </View>
                )}
                {!!durum && <Text style={s.durum}>{durum}</Text>}
                <Text style={s.etiket}>Yüz şekli</Text>
                <Secenekler liste={tipler(YUZ_TIPLERI)} degerler={[tipBul(YUZ_TIPLERI, m.yuz, { en: 1, boy: 1, cene: 0.45 })]} onSec={(k) => yuz(tipAyar(YUZ_TIPLERI[k]))} />
                {kaydiricilar(YUZ_AYAR.slice(0, 3), m.yuz, yuz)}
                <Text style={s.etiket}>Ten rengi</Text>
                <Secenekler liste={{ ...(m.tenYuz ? { yuz: ['Yüzümün rengi', tenDuzelt(m.tenYuz)] } : {}), ...TENLER }} degerler={[m.ten]} onSec={(k) => degis({ ten: k })} />
                <Text style={s.etiket}>Gözler ve kaşlar</Text>
                <Secenekler liste={GOZLER} degerler={[m.yuz.goz]} onSec={(k) => yuz({ goz: k })} />
                {kaydiricilar(YUZ_AYAR.slice(3, 9), m.yuz, yuz)}
                <Text style={s.etiket}>Burun ve ağız</Text>
                {kaydiricilar(YUZ_AYAR.slice(9), m.yuz, yuz)}
                <Secenekler liste={{ kapali: 'Kapalı gülüş', dis: 'Dişli gülüş' }} degerler={[m.yuz.dis ? 'dis' : 'kapali']} onSec={(k) => yuz({ dis: k === 'dis' })} />
                <Text style={s.etiket}>Dudak rengi</Text>
                <Secenekler liste={{ ...(m.yuz.dudakRenk ? { kendi: ['Kendi rengim', m.yuz.dudakRenk] } : {}), ...DUDAKLAR }} degerler={[m.yuz.dudak]} onSec={(k) => yuz({ dudak: k })} />
                <Text style={s.etiket}>Ekler</Text>
                <Secenekler liste={EKLER} degerler={m.yuz.ekler} onSec={(k) => yuz({ ekler: m.yuz.ekler.includes(k) ? m.yuz.ekler.filter((x) => x !== k) : [...m.yuz.ekler, k] })} />
              </>
            )}
            {bolum === 'sac' && (
              <>
                <Text style={s.etiket}>Saç modeli</Text>
                <Secenekler liste={tipler(MODELLER)} degerler={[m.model]} onSec={(k) => degis({ model: k })} />
                {!kapali && (
                  <>
                    <Text style={s.etiket}>Kâkül</Text>
                    <Secenekler liste={KAHKULLER} degerler={[m.kahkul]} onSec={(k) => degis({ kahkul: k })} />
                  </>
                )}
                {kaydiricilar(SAC_AYAR.filter(([k]) => k !== 'sacUz' || uzar(m)), m, degis)}
                <Text style={s.etiket}>{kapali ? 'Başörtüsü rengi' : 'Saç rengi'}</Text>
                <Secenekler liste={{ ...(m.sacYuz ? { yuz: ['Kendi saç rengim', m.sacYuz] } : {}), ...SACLAR }} degerler={[m.sac]} onSec={(k) => degis({ sac: k })} />
              </>
            )}
            {bolum === 'sus' && (
              <>
                <Text style={s.etiket}>Şapka</Text>
                <Secenekler liste={SAPKALAR} degerler={[m.sapka]} onSec={(k) => degis({ sapka: k })} />
                {!kapali && !sapkaVar(m) && <Secenekler liste={{ fiyonk: 'Fiyonk' }} degerler={m.fiyonk ? ['fiyonk'] : []} onSec={() => degis({ fiyonk: !m.fiyonk })} />}
                {!kapali && (
                  <>
                    <Text style={s.etiket}>Küpe</Text>
                    <Secenekler liste={KUPELER} degerler={[m.kupe]} onSec={(k) => degis({ kupe: k })} />
                    <Text style={s.etiket}>Kolye</Text>
                    <Secenekler liste={KOLYELER} degerler={[m.kolye]} onSec={(k) => degis({ kolye: k })} />
                  </>
                )}
                <Text style={s.etiket}>Göz farı</Text>
                <Secenekler liste={FARLAR} degerler={[m.far]} onSec={(k) => degis({ far: k })} />
                <Text style={s.acikla}>Ruj, allık, kirpik ve gözlük Yüz bölümünde.</Text>
              </>
            )}
            {bolum === 'beden' && (
              <>
                <Text style={s.etiket}>Vücut tipi</Text>
                <Secenekler liste={tipler(BEDEN_TIPLERI)} degerler={[tipBul(BEDEN_TIPLERI, m.beden, BEDEN0)]} onSec={(k) => degis({ beden: { ...BEDEN0, boy: m.beden.boy, ...tipAyar(BEDEN_TIPLERI[k]) } })} />
                {kaydiricilar(BEDEN_AYAR, m.beden, beden)}
              </>
            )}
            {bolum !== 'sus' && <Dugme yazi="Bu bölümün şeklini sıfırla" tur="cizgili" onPress={sifirla} />}
          </ScrollView>
          <View style={[s.sira, { padding: 12 }]}>
            <Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Kaydet'} disabled={mesgul || hazirla} style={{ flex: 1 }} onPress={kaydet} />
            <Dugme yazi="Vazgeç" tur="cizgili" disabled={mesgul} onPress={onKapat} />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

function Form({ acik, parca, manken, giyim, onKapat, onKaydet, onSil }) {
  const duzen = !!parca?.id;
  const bos = { ad: '', kat: 'ust', renk: 'siyah', mevsim: [], tarz: [], foto: '', boyut: 1, kay: 0, fiyatY: '' };
  const [f, setF] = useState(bos);
  const [kaynak, setKaynak] = useState(null); // seçilen ya da mevcut fotoğraf
  const [temiz, setTemiz] = useState(null); // arka planı silinmiş hali
  const [orijinal, setOrijinal] = useState(false);
  const [durum, setDurum] = useState('');
  const [siliyor, setSiliyor] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  useEffect(() => {
    if (acik) { setF(parca ? { ...bos, ...parca, fiyatY: parca.fiyat ? String(parca.fiyat).replace('.', ',') : '' } : bos); setKaynak(null); setTemiz(null); setOrijinal(false); setDurum(''); }
  }, [acik, parca]);
  const degis = (alan, v) => setF((x) => ({ ...x, [alan]: v }));
  const cevir = (alan, k) => degis(alan, f[alan].includes(k) ? f[alan].filter((x) => x !== k) : [...f[alan], k]);

  const arkaSil = async (uri) => {
    setTemiz(null); setOrijinal(false);
    if (!ArkaPlan) { setDurum('Bu telefonda arka plan silinemiyor, fotoğraf olduğu gibi kaydedilecek.'); return; }
    setSiliyor(true); setDurum('');
    try {
      setTemiz(await ArkaPlan.sil(uri));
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
    const fiyat = fiyatOku(f.fiyatY);
    if (fiyat === null) { Alert.alert('Fiyatı okuyamadım', 'Yalnızca sayı yaz, örneğin 450 ya da 1.250.'); return; }
    setMesgul(true);
    const yeni = gosterilen && gosterilen !== mevcut ? gosterilen : null;
    let foto = '';
    try {
      if (yeni) {
        foto = yeniId() + (yeni === temiz ? '.png' : '.jpg');
        await new File(yeni).copy(dosya(foto));
      }
      const { fiyatY, fiyat: _, ...g } = f;
      await onKaydet({ ...g, ...(fiyat ? { fiyat } : {}), ad: f.ad.trim(), id: f.id || yeniId(), foto: foto || f.foto });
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
              <Text style={s.etiket}>Fiyatı, TL (isteğe bağlı)</Text>
              <TextInput style={s.girdi} value={f.fiyatY} onChangeText={(v) => degis('fiyatY', v)} keyboardType="decimal-pad" maxLength={12} placeholder="Örneğin: 450" placeholderTextColor={C.soft} accessibilityLabel="Fiyatı, TL" />
              {duzen && <Text style={s.acikla}>{giyim ? `Takvime göre ${giyim} kez giydin.${fiyatOku(f.fiyatY) ? ` Her giyiş ${para(fiyatOku(f.fiyatY) / giyim)}.` : ''}` : 'Takvimde henüz giyilmemiş görünüyor.'}</Text>}
              <Text style={s.etiket}>Mankende duruşu</Text>
              <View style={[s.sira, { alignItems: 'center' }]}>
                <View style={s.durus}>
                  <Puantiye />
                  <Manken simdi={{ [f.kat]: { ...f, id: f.id || 'yeni', uri: gosterilen || undefined } }} manken={manken} genislik={130} />
                </View>
                <View style={{ flex: 1, gap: 8 }}>
                  <Dugme yazi="Büyüt" tur="cizgili" disabled={f.boyut >= 1.8} onPress={() => degis('boyut', Math.min(1.8, f.boyut + 0.06))} />
                  <Dugme yazi="Küçült" tur="cizgili" disabled={f.boyut <= 0.5} onPress={() => degis('boyut', Math.max(0.5, f.boyut - 0.06))} />
                  <Dugme yazi="Yukarı" tur="cizgili" disabled={f.kay <= -60} onPress={() => degis('kay', f.kay - 4)} />
                  <Dugme yazi="Aşağı" tur="cizgili" disabled={f.kay >= 60} onPress={() => degis('kay', f.kay + 4)} />
                </View>
              </View>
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

// Ayarlar: tema rengi ve yedekleme
const TemaTop = ({ t }) => (
  <Svg width="100%" height="100%" viewBox="0 0 40 40" pointerEvents="none">
    <Rect width="40" height="40" fill={t.bg} />
    <Path d="M0 40L40 0V40Z" fill={t.pembe} />
    <Path d="M20 40L40 20V40Z" fill={t.koyu} />
  </Svg>
);
const tarihYaz = (t) => { const d = new Date(t); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; };
function Ayarlar({ acik, secili, veri, onAyar, onSec, onKapat, onYedeklendi, onGeriYukle }) {
  const [is_, setIs] = useState(''); // süren iş
  const [mesaj, setMesaj] = useState('');
  useEffect(() => { if (acik) setMesaj(''); }, [acik]);
  const yap = async (ad, f) => {
    if (is_) return;
    setIs(ad); setMesaj('');
    try { await f(); } catch (e) { setMesaj(hata(e)); } finally { setIs(''); }
  };
  const hazirla = async () => {
    const { sonYedek, ...v } = veri;
    const ad = yedekAdi();
    const l = fotolar(v);
    const y = await ArkaPlan.yedekHazirla(ad, yedekYaz(v), l, l.map((x) => dosya(x).uri));
    return { ...y, ad, eksik: l.length - y.foto };
  };
  const ozet = (y) => `${veri.items.length} kıyafet, ${y.foto} fotoğraf, ${Math.max(0.1, y.boyut / 1e6).toFixed(1).replace('.', ',')} MB.${y.eksik ? ` ${y.eksik} fotoğraf bulunamadığı için yedeğe girmedi.` : ''}`;
  const telefona = () => yap('Yedek hazırlanıyor…', async () => {
    const y = await hazirla();
    if (!(await ArkaPlan.indirilenlere(y.uri, y.ad))) {
      await Sharing.shareAsync(y.uri, { mimeType: 'application/zip', dialogTitle: 'Yedeği kaydet' });
      setMesaj('Bu telefonda yedeği paylaşma ekranından kaydetmen gerekiyor. ' + ozet(y));
      return;
    }
    await onYedeklendi();
    setMesaj('Kaydedildi: İndirilenler, Hayri klasörü. ' + ozet(y));
  });
  const gonder = () => yap('Yedek hazırlanıyor…', async () => {
    const y = await hazirla();
    await Sharing.shareAsync(y.uri, { mimeType: 'application/zip', dialogTitle: 'Hayri yedeğini gönder' });
    setMesaj('Yedek hazırlandı. Gönderdiğin yere ulaştığını kontrol et. ' + ozet(y));
  });
  const yukle = () => yap('Yedek okunuyor…', async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
    if (r.canceled) return;
    const { uri } = r.assets[0];
    let metin = '';
    try { metin = await ArkaPlan.yedekOku(uri); } catch {}
    if (!metin) throw new Error('Bu bir Hayri yedeği değil. Adı "Hayri-yedek" ile başlayan zip dosyasını seç.');
    const y = yedekOku(metin);
    const bilgi = `${y.tarih ? tarihYaz(y.tarih) + ' tarihli yedek: ' : ''}${y.veri.items.length} kıyafet, ${y.veri.fits.length} kombin.`;
    const secim = await new Promise((bitti) => {
      if (!veri.items.length) {
        Alert.alert('Yedek geri yüklensin mi?', bilgi, [{ text: 'Vazgeç', style: 'cancel', onPress: () => bitti('') }, { text: 'Geri yükle', onPress: () => bitti('degistir') }], { cancelable: true, onDismiss: () => bitti('') });
        return;
      }
      Alert.alert('Yedek nasıl yüklensin?', bilgi + '\n\nEkle: şimdiki dolabın kalır, eksik kıyafetler eklenir.\nYerine koy: şimdiki dolabın silinir, yedekteki gelir.', [
        { text: 'Vazgeç', style: 'cancel', onPress: () => bitti('') },
        { text: 'Yerine koy', style: 'destructive', onPress: () => bitti('degistir') },
        { text: 'Ekle', onPress: () => bitti('ekle') },
      ], { cancelable: true, onDismiss: () => bitti('') });
    });
    if (!secim) return;
    setIs('Kıyafetler geri yükleniyor…');
    const once = veri.items.length;
    const s2 = await onGeriYukle(uri, y.veri, secim === 'ekle');
    setMesaj((secim === 'ekle' ? `${s2.adet - once} yeni kıyafet eklendi.` : `${s2.adet} kıyafet geri yüklendi.`) + (s2.eksik ? ` ${s2.eksik} fotoğraf yedekte bulunamadı.` : ''));
  });
  const yedekVar = !!ArkaPlan?.yedekHazirla;
  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={() => { if (!is_) onKapat(); }}>
      <SafeAreaProvider>
        <View style={s.temaArka}>
          <Pressable style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel="Kapat" disabled={!!is_} onPress={onKapat} />
          <SafeAreaView edges={['bottom']} style={s.temaKutu}>
            <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 14 }}>
            <Text style={s.baslik2}>Ayarlar</Text>
            <Text style={s.etiket}>Tema rengi</Text>
            <View style={s.temalar}>
              {Object.entries(TEMALAR).map(([k, t]) => (
                <Pressable key={k} accessibilityRole="button" accessibilityLabel={t.ad} accessibilityState={{ selected: k === secili }} onPress={() => onSec(k)} style={s.temaSec}>
                  <View style={[s.temaRenk, k === secili && { borderColor: C.yazi, borderWidth: 5 }]}><TemaTop t={t} /></View>
                  <Text style={[s.temaAd, k === secili && { fontFamily: F.k, color: C.yazi }]}>{t.ad}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.etiket}>Dolabın duvarı</Text>
            <Secenekler liste={DESENLER} degerler={[DESENLER[veri.duvar] ? veri.duvar : 'cizgi']} onSec={(k) => onAyar({ duvar: k })} />
            <Text style={s.etiket}>Hayri</Text>
            <Secenekler liste={{ yorum: 'Kombinlerime yorum yapsın' }} degerler={veri.sessiz ? [] : ['yorum']} onSec={() => onAyar({ sessiz: !veri.sessiz })} />
            {yedekVar && (
              <>
                <Text style={s.etiket}>Yedekleme</Text>
                <Text style={s.acikla}>{veri.sonYedek ? `Telefona son kaydettiğin yedek: ${tarihYaz(veri.sonYedek)}.` : 'Telefona kaydedilmiş yedeğin yok.'} Telefonun kaybolursa diye yedeği Drive'a ya da başka bir yere de gönder.</Text>
                <View style={s.sira}>
                  <Dugme yazi="Telefona kaydet" tur="pembe" style={{ flex: 1, paddingHorizontal: 8 }} disabled={!!is_ || !veri.items.length} onPress={telefona} />
                  <Dugme yazi="Drive'a gönder" tur="pembe" style={{ flex: 1, paddingHorizontal: 8 }} disabled={!!is_ || !veri.items.length} onPress={gonder} />
                </View>
                <Dugme yazi="Yedekten geri yükle" tur="cizgili" disabled={!!is_} onPress={yukle} />
              </>
            )}
            </ScrollView>
            {!!(is_ || mesaj) && <Text accessibilityLiveRegion="polite" style={s.durum}>{is_ || mesaj}</Text>}
            <Dugme yazi="Tamam" disabled={!!is_} onPress={onKapat} />
          </SafeAreaView>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

// Hava simgesi
const BULUT = 'M9 25a6 6 0 0 1 .8-11.900A8.500 8.500 0 0 1 26 11.500A6.800 6.800 0 0 1 25.500 25Z';
const HavaSimge = ({ tur }) => (
  <Svg width={44} height={44} viewBox="0 0 34 34">
    {(tur === 'gunes' || tur === 'bulut') && (
      <>
        <Circle cx={tur === 'gunes' ? 17 : 23} cy={tur === 'gunes' ? 17 : 11} r={tur === 'gunes' ? 7 : 5.5} fill={C.altin} />
        {tur === 'gunes' && <Path d="M17 3V7M17 27V31M3 17H7M27 17H31M7.100 7.100L9.900 9.900M24.100 24.100L26.900 26.900M26.900 7.100L24.100 9.900M9.900 24.100L7.100 26.900" stroke={C.altin} strokeWidth={2.6} strokeLinecap="round" />}
      </>
    )}
    {tur !== 'gunes' && <Path d={BULUT} fill={tur === 'bulut' ? '#c9d6e6' : '#9fb0c6'} />}
    {tur === 'yagmur' && <Path d="M12 27L10.500 31M18 27L16.500 31M24 27L22.500 31" stroke="#3f8fe0" strokeWidth={2.4} strokeLinecap="round" />}
    {tur === 'kar' && [11, 17, 23].map((x) => <Circle key={x} cx={x} cy={x === 17 ? 31 : 29} r={1.7} fill="#7fb6ea" />)}
    {tur === 'firtina' && <Path d="M18 19L12.500 27H17L15 33L22 24.500H17.500L20 19Z" fill={C.altin} />}
    {tur === 'sis' && <Path d="M7 28.500H27M10 32H24" stroke="#9fb0c6" strokeWidth={2.2} strokeLinecap="round" />}
  </Svg>
);

// Telefonun yaklaşık konumu. sor: izin yoksa istesin mi
const konumVar = Platform.OS === 'android' && !!ArkaPlan?.konum;
const izinYok = (m) => Object.assign(new Error(m), { izin: true });
async function konumAl(sor) {
  const P = 'android.permission.ACCESS_COARSE_LOCATION';
  if (!(await PermissionsAndroid.check(P))) {
    if (!sor) throw izinYok('Konum izni yok');
    const r = await PermissionsAndroid.request(P);
    if (r === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) throw izinYok('Konum izni kapalı. Telefon ayarlarında Hayri için açabilirsin');
    if (r !== PermissionsAndroid.RESULTS.GRANTED) throw izinYok('Konum izni verilmedi');
  }
  const k = await ArkaPlan.konum();
  const yuv = (n) => Math.round(n * 100) / 100;
  return { ad: k.ad || 'Bulunduğun yer', lat: yuv(k.lat), lon: yuv(k.lon), oto: true };
}

function SehirSec({ acik, sehir, onSec, onKonum, onKapat }) {
  const [ad, setAd] = useState('');
  const [liste, setListe] = useState(null);
  const [araniyor, setAraniyor] = useState(false);
  const [mesaj, setMesaj] = useState('');
  useEffect(() => { if (acik) { setAd(''); setListe(null); setMesaj(''); } }, [acik]);
  const konumdan = async () => {
    setAraniyor('konum'); setMesaj('');
    try { await onKonum(); } catch (e) { setMesaj(hata(e) + '.'); } finally { setAraniyor(false); }
  };
  const ara = async () => {
    if (ad.trim().length < 2 || araniyor) return;
    setAraniyor(true); setMesaj('');
    try {
      const l = await sehirAra(ad);
      setListe(l);
      if (!l.length) setMesaj('Böyle bir yer bulamadım. Yazımını kontrol et ya da yakındaki bir şehri dene.');
    } catch (e) { setListe(null); setMesaj(hata(e)); } finally { setAraniyor(false); }
  };
  return (
    <Modal visible={acik} animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
            <Text style={s.baslik2}>Hangi şehirdesin?</Text>
            <Text style={s.acikla}>Kombinleri oradaki havaya göre öneririm. Hava servisine yalnızca yaklaşık yerin gönderilir, başka bir bilgin gitmez.</Text>
            {konumVar && <Dugme yazi={araniyor === 'konum' ? 'Konumun bulunuyor…' : sehir?.oto ? 'Konumumu yenile' : 'Konumumu otomatik algıla'} disabled={!!araniyor} onPress={konumdan} />}
            {konumVar && <Text style={s.etiket}>Ya da kendin seç</Text>}
            <TextInput style={s.girdi} value={ad} onChangeText={setAd} onSubmitEditing={ara} returnKeyType="search" placeholder="Şehir ya da ilçe adı" placeholderTextColor={C.soft} accessibilityLabel="Şehir ya da ilçe adı" />
            <Dugme yazi={araniyor === true ? 'Aranıyor…' : 'Ara'} tur={konumVar ? 'pembe' : 'dolu'} disabled={!!araniyor || ad.trim().length < 2} onPress={ara} />
            {!!mesaj && <Text style={s.durum}>{mesaj}</Text>}
            {(liste || []).map((x) => (
              <Pressable key={x.lat + ',' + x.lon} accessibilityRole="button" style={s.sehir} onPress={() => onSec({ ad: x.ad, lat: x.lat, lon: x.lon, elle: true })}>
                <Text style={s.etiket}>{x.ad}</Text>
                {!!x.yer && <Text style={s.acikla}>{x.yer}</Text>}
              </Pressable>
            ))}
            {!!sehir && <Dugme yazi="Hava durumunu kapat" tur="cizgili" onPress={() => onSec(null)} />}
            <Dugme yazi="Vazgeç" tur="cizgili" onPress={onKapat} />
            <Text style={s.kaynak}>Hava verisi: Open-Meteo.com (CC BY 4.0)</Text>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

// Kombin takvimi: geçmişte giyilenler ve ileriye planlar
function Takvim({ veri, manken, dolu, genislik, onBavul, onGiydir, onYaz, onSil }) {
  const bugun = gunAdi();
  const [y0, a0] = bugun.split('-').map(Number);
  const [kay, setKay] = useState(0);
  const [secili, setSecili] = useState(bugun);
  const ay = new Date(y0, a0 - 1 + kay, 1);
  const gunluk = veri.gunluk || {};
  const parcalar = (g) => (gunluk[g] || []).map((id) => veri.items.find((i) => i.id === id)).filter(Boolean);
  const sec = parcalar(secili);
  const fark = gunFark(bugun, secili);
  const hucre = Math.floor((genislik - 16) / 7);
  return (
    <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}>
      <Dugme yazi={veri.bavul ? 'Bavuluma bak' : 'Bavul hazırla'} onPress={onBavul} />
      <View style={s.takvim}>
        <View style={s.ayUst}>
          <Pressable accessibilityRole="button" accessibilityLabel="Önceki ay" style={s.ayOk} onPress={() => setKay(kay - 1)}><Svg width={20} height={20} viewBox="0 0 20 20"><Path d="M13 3L6 10L13 17" fill="none" stroke={C.yazi} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg></Pressable>
          <Text style={s.ayAd}>{AYLAR[ay.getMonth()]} {ay.getFullYear()}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Sonraki ay" style={s.ayOk} onPress={() => setKay(kay + 1)}><Svg width={20} height={20} viewBox="0 0 20 20"><Path d="M7 3L14 10L7 17" fill="none" stroke={C.yazi} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg></Pressable>
        </View>
        <View style={{ flexDirection: 'row' }}>{GUNLER.map((g) => <Text key={g} style={[s.gunBas, { width: hucre }]}>{g}</Text>)}</View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {ayGunleri(ay.getFullYear(), ay.getMonth()).map((g, n) => {
            if (!g) return <View key={'b' + n} style={{ width: hucre, height: 50 }} />;
            const p = parcalar(g).filter((i) => ['ust', 'alt', 'elbise'].includes(i.kat));
            const s1 = g === secili;
            return (
              <Pressable key={g} accessibilityRole="button" accessibilityState={{ selected: s1 }} accessibilityLabel={`${gunYaz(g)}${gunluk[g] ? ', kombin var' : ''}`} onPress={() => setSecili(g)}
                style={[s.gun, { width: hucre }, g === bugun && s.gunBugun, s1 && s.gunSecili]}>
                <Text style={[s.gunSayi, s1 && { color: '#fff' }]}>{+g.slice(8)}</Text>
                <View style={{ flexDirection: 'row', height: 12 }}>{p.map((i) => <View key={i.id} style={[s.gunRenk, { backgroundColor: renk(i)[1] }]} />)}</View>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={[s.kart, { width: '100%', padding: 14, gap: 12 }]}>
        <Text style={s.etiketKoyu}>{gunYaz(secili)}{fark === 0 ? ' (bugün)' : ''}</Text>
        {sec.length ? (
          <>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <Manken simdi={Object.fromEntries(sec.map((i) => [i.kat, i]))} manken={manken} genislik={110} />
              <View style={{ flex: 1, gap: 6 }}>{sec.map((i) => <Text key={i.id} style={s.acikla}>{adi(i)}{i.kirli ? ' (kirli sepetinde)' : ''}</Text>)}</View>
            </View>
            <View style={s.sira}>
              <Dugme yazi="Mankene giydir" style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => onGiydir(sec)} />
              <Dugme yazi="Sil" tur="cizgili" onPress={() => onSil(secili)} />
            </View>
          </>
        ) : <Text style={s.acikla}>{fark > 0 ? 'Bu gün için plan yok.' : 'Bu gün için kayıt yok.'}</Text>}
        <Dugme tur="pembe" disabled={!dolu} yazi={fark > 0 ? 'Mankendeki kombini planla' : 'Mankendeki kombini bu güne yaz'} onPress={() => onYaz(secili)} />
        {!dolu && <Text style={s.acikla}>Önce Giydir sekmesinde mankeni giydir.</Text>}
      </View>
    </ScrollView>
  );
}

// Dolap karnesi
const sureYaz = (g) => (g >= 60 ? `${Math.floor(g / 30)} aydır` : `${g} gündür`);
function KarneSatir({ p, alt, son, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${adi(p)}, ${alt}`} onPress={onPress} style={s.karneSatir}>
      <View style={s.karneResim}><Puantiye /><Gorsel parca={p} style={{ flex: 1, backgroundColor: 'transparent' }} /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.etiket}>{adi(p)}</Text>
        <Text style={s.havaAlt}>{alt}</Text>
      </View>
      {!!son && <Text style={s.karneSon}>{son}</Text>}
    </Pressable>
  );
}
const Cubuklar = ({ l, toplam }) => l.map((x) => (
  <View key={x.k} style={{ gap: 4 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={s.acikla}>{x.ad}</Text>
      <Text style={s.acikla}>{x.n}</Text>
    </View>
    <View style={s.cubuk}><View style={[s.cubukDolu, { width: `${(x.n / toplam) * 100}%` }, x.renk && { backgroundColor: x.renk }]} /></View>
  </View>
));
const KarneKutu = ({ baslik, children }) => <View style={s.karneKutu}><Text style={s.etiketKoyu}>{baslik}</Text>{children}</View>;

function Karne({ acik, veri, onKapat, onParca, onKombin }) {
  const [donem, setDonem] = useState('hep');
  const [hepsi, setHepsi] = useState(false);
  useEffect(() => { if (acik) setHepsi(false); }, [acik]);
  if (!acik) return null;
  const k = karne(veri, donem);
  const unut = hepsi ? k.unutulan : k.unutulan.slice(0, 3);
  const enCok = k.enCok[0]?.n || 1;
  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
            <Text style={s.baslik2}>Dolap karnem</Text>
            <View style={s.sira}>
              {[[k.adet, 'kıyafet'], [k.kombin, 'uyumlu kombin'], [k.gun, 'gün kayıtlı']].map(([n, ad]) => (
                <View key={ad} style={s.karneSayi}><Text style={s.karneRakam}>{n}</Text><Text style={s.karneAd}>{ad}</Text></View>
              ))}
            </View>
            <Secenekler yatay liste={DONEM} degerler={[donem]} onSec={setDonem} />
            <KarneKutu baslik={k.gun ? `Dolabının %${k.oran} kadarını giydin` : 'Henüz giyim kaydın yok'}>
              {k.gun ? (
                <>
                  <View style={s.cubuk}><View style={[s.cubukDolu, { width: `${k.oran}%` }]} /></View>
                  <Text style={s.acikla}>{k.adet} kıyafetten {k.giyilen} tanesi giyilmiş.</Text>
                </>
              ) : <Text style={s.acikla}>Her gün "Bugün bunu giydim"e dokunursan en çok giydiklerini ve unuttuklarını burada görürsün.</Text>}
            </KarneKutu>

            {k.enCok.length > 0 && (
              <KarneKutu baslik="En çok giydiklerin">
                {k.enCok.map(({ p, n }) => (
                  <View key={p.id} style={{ gap: 6 }}>
                    <KarneSatir p={p} alt={`${CAT[p.kat]}, ${renk(p)[0].toLocaleLowerCase('tr')}`} son={`${n} kez`} onPress={() => onParca(p)} />
                    <View style={s.cubuk}><View style={[s.cubukDolu, { width: `${(n / enCok) * 100}%` }]} /></View>
                  </View>
                ))}
              </KarneKutu>
            )}

            {k.gun > 0 && k.yeni && <KarneKutu baslik="Dolapta unuttukların"><Text style={s.acikla}>Takvimin iki haftayı doldurunca, giymeyi unuttuğun kıyafetleri burada gösteririm.</Text></KarneKutu>}
            {k.unutulan.length > 0 && (
              <KarneKutu baslik="Dolapta unuttukların">
                {unut.map(({ p, gun, hic }) => (
                  <View key={p.id} style={{ gap: 8 }}>
                    <KarneSatir p={p} alt={hic ? 'Takvimde hiç giyilmemiş' : `${sureYaz(gun)} giymedin`} onPress={() => onParca(p)} />
                    <Dugme yazi={p.kirli ? 'Kirli sepetinde' : 'Bununla kombin yap'} tur="cizgili" disabled={p.kirli} onPress={() => onKombin(p)} />
                  </View>
                ))}
                {k.unutulan.length > 3 && <Dugme yazi={hepsi ? 'Daha az göster' : `${k.unutulan.length - 3} tane daha göster`} tur="pembe" onPress={() => setHepsi(!hepsi)} />}
              </KarneKutu>
            )}

            {k.eksik.length > 0 && (
              <KarneKutu baslik="Dolabında eksik olanlar">
                {k.eksik.map((e) => (
                  <View key={e.metin} style={s.eksik}>
                    {e.tur === 'parca' ? <View style={s.karneResim}><Puantiye /><Gorsel parca={{ kat: e.kat, renk: e.renk }} style={{ flex: 1, backgroundColor: 'transparent' }} /></View> : <Yildiz boy={22} />}
                    <Text style={[s.acikla, { flex: 1 }]}>{e.metin}</Text>
                  </View>
                ))}
              </KarneKutu>
            )}

            <KarneKutu baslik="Giyim başı maliyet">
              {k.fiyatli ? (
                <>
                  <Text style={s.acikla}>Fiyatını yazdığın {k.fiyatli} kıyafetin toplamı {para(k.toplam)}.</Text>
                  {k.karli.length > 0 && <Text style={s.etiket}>Parasını çıkaranlar</Text>}
                  {k.karli.map(({ p, n, bir }) => <KarneSatir key={p.id} p={p} alt={`${para(p.fiyat)}, ${n} kez giyildi`} son={`${para(bir)} / giyiş`} onPress={() => onParca(p)} />)}
                  {k.bekleyen.length > 0 && <Text style={s.etiket}>Daha çok giyilmeyi bekleyenler</Text>}
                  {k.bekleyen.map(({ p, n }) => <KarneSatir key={p.id} p={p} alt={n ? 'Yalnızca 1 kez giyildi' : 'Henüz giyilmedi'} son={para(p.fiyat)} onPress={() => onParca(p)} />)}
                </>
              ) : <Text style={s.acikla}>Kıyafetini düzenlerken fiyatını yazarsan, her giyişinin kaça geldiğini gösteririm.</Text>}
            </KarneKutu>

            {k.adet > 0 && <KarneKutu baslik="Renklerin"><Cubuklar l={k.renkler} toplam={k.adet} /></KarneKutu>}
            {k.adet > 0 && <KarneKutu baslik="Dolabında neler var"><Cubuklar l={k.kategoriler} toplam={k.adet} /></KarneKutu>}
          </ScrollView>
          <View style={{ padding: 12 }}><Dugme yazi="Kapat" onPress={onKapat} /></View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

// Hayri'nin konuşma balonu: dokununca yeni yorum, hoparlöre dokununca sesli okur
function Balon({ metin, onYeni }) {
  const oku = () => { Speech.stop(); Speech.speak(metin, { language: 'tr-TR', pitch: 1.08, rate: 0.98 }); };
  return (
    <View style={{ paddingTop: 8 }}>
      <View style={s.balonUc} />
      <View style={s.balon}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Hayri diyor ki: ${metin} Başka yorum için dokun.`} onPress={onYeni} style={{ flex: 1 }}>
          <Text style={s.balonYazi}>{metin}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Sesli oku" onPress={oku} style={s.balonSes}>
          <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M4 9.500H8L13 5V19L8 14.500H4Z" fill="#fff" /><Path d="M16 9Q18 12 16 15M18.500 6.500Q22 12 18.500 17.500" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" /></Svg>
        </Pressable>
      </View>
    </View>
  );
}

// Paylaşılabilir kombin kartı (4:5 resim)
function KombinKart({ acik, simdi, manken, desen, onKapat }) {
  const { width } = useWindowDimensions();
  const [baslik, setBaslik] = useState('');
  const [zemin, setZemin] = useState('cizgi');
  const [adlar, setAdlar] = useState(true);
  const [mesgul, setMesgul] = useState(false);
  const [mesaj, setMesaj] = useState('');
  const kart = useRef(null);
  useEffect(() => { if (acik) { setBaslik('Bugünkü kombinim'); setZemin(DESENLER[desen] ? desen : 'cizgi'); setMesaj(''); } }, [acik]);
  if (!acik) return null;
  const w = Math.min(width - 32, 360);
  const h = w * 1.25;
  const l = KAT_SIRA.map((k) => simdi[k]).filter(Boolean);
  const gece = zemin === 'gok';
  const paylas = async () => {
    if (mesgul) return;
    setMesgul(true); setMesaj('');
    try {
      const uri = await captureRef(kart, { format: 'png', quality: 1, result: 'tmpfile', width: 1080, height: 1350, fileName: 'hayri-kombin-' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Kombin kartını paylaş' });
    } catch (e) { setMesaj('Kart paylaşılamadı. (Teknik not: ' + hata(e) + ')'); } finally { setMesgul(false); }
  };
  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
            <Text style={s.baslik2}>Kombin kartı</Text>
            <View ref={kart} collapsable={false} style={{ width: w, height: h, alignSelf: 'center', backgroundColor: C.duvar2, overflow: 'hidden' }}>
              <Svg style={StyleSheet.absoluteFill} pointerEvents="none"><Duvar desen={zemin} a={C.duvar} b={C.duvar2} vurgu={C.ahsap} /></Svg>
              <View style={{ alignItems: 'center', paddingTop: h * 0.035 }}>
                {!!baslik.trim() && <Text numberOfLines={1} adjustsFontSizeToFit style={[s.kartBaslik, { fontSize: w * 0.068, maxWidth: w * 0.9 }, gece && s.kartGece]}>{baslik.trim()}</Text>}
              </View>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: w * 0.03 }}>
                <Manken simdi={simdi} manken={manken} genislik={w * 0.49} />
                {adlar && l.length > 0 && (
                  <View style={{ width: w * 0.36, gap: h * 0.014 }}>
                    {l.map((p) => (
                      <View key={p.id} style={[s.kartEtiket, { paddingVertical: h * 0.011 }]}>
                        <View style={[s.nokta, { width: w * 0.036, height: w * 0.036, backgroundColor: renk(p)[1] }]} />
                        <Text numberOfLines={2} style={[s.kartEtiketYazi, { fontSize: w * 0.037 }]}>{adi(p)}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              <View style={{ alignItems: 'center', paddingBottom: h * 0.022 }}>
                <Text style={[s.kartImza, { fontSize: w * 0.036 }, gece && s.kartGece]}>Hayri ile hazırlandı</Text>
              </View>
            </View>
            {!!mesaj && <Text style={s.durum}>{mesaj}</Text>}
            <Dugme yazi={mesgul ? 'Kart hazırlanıyor…' : 'Paylaş'} disabled={mesgul} onPress={paylas} />
            <Text style={s.etiket}>Başlık</Text>
            <TextInput style={s.girdi} value={baslik} onChangeText={setBaslik} maxLength={32} accessibilityLabel="Kart başlığı" />
            <Text style={s.etiket}>Zemin</Text>
            <Secenekler liste={DESENLER} degerler={[zemin]} onSec={setZemin} />
            <Secenekler liste={{ ad: 'Kıyafet adları görünsün' }} degerler={adlar ? ['ad'] : []} onSec={() => setAdlar(!adlar)} />
            <Dugme yazi="Kapat" tur="cizgili" disabled={mesgul} onPress={onKapat} />
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

// Kıyafeti mankenin üstünde ayarlama: tek parmak taşır, iki parmak büyütür ve döndürür
const INCE = [['boyut', 'Büyüklük', 0.5, 1.8], ['enO', 'Genişlik', 0.6, 1.6], ['boyO', 'Uzunluk', 0.5, 1.6], ['aci', 'Eğim', -30, 30]];
function KiyafetAyar({ acik, simdi, manken, onKaydet, onKapat }) {
  const { width, height } = useWindowDimensions();
  const [taslak, setTaslak] = useState({});
  const [kat, setKat] = useState('');
  const [tut, setTut] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  const el = useRef(null);
  useEffect(() => {
    if (!acik) return;
    setTaslak(Object.fromEntries(Object.entries(simdi).map(([k, p]) => [k, { ...p, ...ayarTemiz(p) }])));
    setKat(['elbise', 'ust', 'alt', 'dis', 'ayakkabi', 'canta', 'aksesuar'].find((k) => simdi[k]) || '');
  }, [acik]);
  if (!acik) return null;
  const p = taslak[kat];
  const g = Math.round(sinirla(Math.min(height * 0.235, width * 0.55), 130, 240));
  const birim = 1 / ((g / 200) * manken.beden.boy); // ekran pikselinden çizim birimine
  // f: önceki parçadan değişecek alanlar
  const degis = (f) => setTaslak((t) => (t[kat] ? { ...t, [kat]: { ...t[kat], ...ayarTemiz({ ...t[kat], ...f(t[kat]) }) } } : t));
  const oku = (e) => {
    const t = e.nativeEvent.touches || [];
    if (t.length < 2) return { n: 1, x: t[0]?.pageX ?? e.nativeEvent.pageX, y: t[0]?.pageY ?? e.nativeEvent.pageY };
    const dx = t[1].pageX - t[0].pageX;
    const dy = t[1].pageY - t[0].pageY;
    return { n: 2, x: (t[0].pageX + t[1].pageX) / 2, y: (t[0].pageY + t[1].pageY) / 2, d: Math.max(30, Math.hypot(dx, dy)), a: Math.atan2(dy, dx) * 180 / Math.PI };
  };
  const oynat = (e) => {
    const o = el.current;
    const y = oku(e);
    el.current = y;
    if (!o || o.n !== y.n) return; // parmak sayısı değişti
    const don = y.n === 2 ? ((y.a - o.a + 540) % 360) - 180 : 0;
    degis((q) => ({ yan: q.yan + (y.x - o.x) * birim, kay: q.kay + (y.y - o.y) * birim, boyut: y.n === 2 ? q.boyut * y.d / o.d : q.boyut, aci: q.aci + don }));
  };
  const birak = () => { el.current = null; };
  const kaydet = async () => {
    if (mesgul) return;
    setMesgul(true);
    try { await onKaydet(taslak); onKapat(); } catch (e) { Alert.alert('Kaydedilemedi', hata(e)); } finally { setMesgul(false); }
  };
  const ok = (ad, dx, dy, yol) => (
    <Pressable key={ad} accessibilityRole="button" accessibilityLabel={ad} onPress={() => degis((q) => ({ yan: q.yan + dx, kay: q.kay + dy }))} style={s.okDug}>
      <Svg width={22} height={22} viewBox="0 0 20 20"><Path d={yol} fill="none" stroke={C.yazi} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <View style={{ paddingHorizontal: 14, paddingTop: 8, gap: 8 }}>
            <Text style={s.baslik2}>Kıyafetleri ayarla</Text>
            <View style={[s.sahne, { height: g * 2 + 14 }]}>
              <Puantiye />
              <Manken simdi={taslak} manken={manken} secili={kat} genislik={g} />
              <View
                style={StyleSheet.absoluteFill} accessible={false}
                onStartShouldSetResponder={() => !!p} onMoveShouldSetResponder={() => !!p} onResponderTerminationRequest={() => false}
                onResponderGrant={(e) => { el.current = oku(e); }} onResponderMove={oynat} onResponderRelease={birak} onResponderTerminate={birak}
              />
            </View>
            <Secenekler yatay liste={Object.fromEntries(Object.keys(CAT).filter((k) => taslak[k]).map((k) => [k, CAT[k]]))} degerler={[kat]} onSec={setKat} />
          </View>
          <ScrollView scrollEnabled={!tut} style={{ flex: 1 }} contentContainerStyle={{ padding: 14, gap: 10 }}>
            {p && (
              <>
                <Text style={s.acikla}>Tek parmakla taşı, iki parmakla büyüt ve döndür.</Text>
                <View style={[s.sira, { justifyContent: 'center' }]}>
                  {ok('Sola', -2, 0, 'M13 3L6 10L13 17')}{ok('Yukarı', 0, -2, 'M3 13L10 6L17 13')}{ok('Aşağı', 0, 2, 'M3 7L10 14L17 7')}{ok('Sağa', 2, 0, 'M7 3L14 10L7 17')}
                </View>
                {INCE.map(([k, ad, min, max]) => <Kaydirici key={kat + k} ad={ad} min={min} max={max} v={p[k]} onTut={setTut} onDegis={(v) => degis(() => ({ [k]: v }))} />)}
                {kat === 'ust' && !!taslak.alt && <Secenekler liste={{ ic: 'Altın içine sok' }} degerler={p.icte ? ['ic'] : []} onSec={() => setTaslak((t) => ({ ...t, ust: { ...t.ust, icte: !t.ust.icte } }))} />}
                <Dugme yazi="Bunu otomatik haline getir" tur="cizgili" onPress={() => setTaslak((t) => ({ ...t, [kat]: { ...t[kat], ...AYAR0, icte: false } }))} />
              </>
            )}
          </ScrollView>
          <View style={[s.sira, { padding: 12 }]}>
            <Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Kaydet'} disabled={mesgul} style={{ flex: 1 }} onPress={kaydet} />
            <Dugme yazi="Vazgeç" tur="cizgili" disabled={mesgul} onPress={onKapat} />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

// Bavul hazırlama
const gunEkle = (n) => { const d = new Date(); return gunAdi(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
function Sayac({ ad, deger, yazi, min, max, onDegis }) {
  const dug = (y, d) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${ad}: ${d > 0 ? 'artır' : 'azalt'}`} disabled={deger + d < min || deger + d > max} onPress={() => onDegis(deger + d)} style={[s.sayacDug, (deger + d < min || deger + d > max) && { opacity: 0.4 }]}>
      <Text style={s.sayacIsaret}>{y}</Text>
    </Pressable>
  );
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.etiket}>{ad}</Text>
      <View style={s.sayac}>{dug('−', -1)}<Text style={s.sayacYazi}>{yazi}</Text>{dug('+', 1)}</View>
    </View>
  );
}
const Tik = ({ secili, yazi, onPress, children }) => (
  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: secili }} accessibilityLabel={yazi} onPress={onPress} style={s.tikSatir}>
    <View style={[s.tik, secili && { backgroundColor: C.koyu, borderColor: C.koyu }]}>{secili && <Svg width={16} height={16} viewBox="0 0 16 16"><Path d="M3 8.500L6.500 12L13 4.500" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>}</View>
    {children}
    <Text style={[s.acikla, { flex: 1 }, secili && { textDecorationLine: 'line-through', opacity: 0.6 }]}>{yazi}</Text>
  </Pressable>
);
function Bavul({ acik, veri, manken, oncekiHava, onKaydet, onPlanla, onKapat }) {
  const [gun, setGun] = useState(3);
  const [basla, setBasla] = useState(1);
  const [havaS, setHavaS] = useState('bahar');
  const [tarz, setTarz] = useState('');
  const [mesaj, setMesaj] = useState('');
  useEffect(() => { if (acik) { setMesaj(''); if (!veri.bavul) setHavaS(oncekiHava); } }, [acik]);
  if (!acik) return null;
  const b = veri.bavul;
  const bul = (ids) => ids.map((id) => veri.items.find((i) => i.id === id)).filter(Boolean);
  const hazirla = async () => {
    setMesaj('');
    const r = bavulYap(veri.items, { gun, mevsim: havaS, tarz });
    if (!r) { setMesaj('Bu hava ve tarz için yeterli temiz kıyafet yok. Bir üst ve bir alt ya da bir elbise gerekiyor.'); return; }
    await onKaydet({ gun, basla: gunEkle(basla), hava: havaS, gunler: r.gunler, hazir: [], tekrar: r.tekrar });
  };
  const tikla = (k) => onKaydet({ ...b, hazir: b.hazir.includes(k) ? b.hazir.filter((x) => x !== k) : [...b.hazir, k] });
  const planla = async () => { const n = await onPlanla(b); if (n !== null) setMesaj(n ? `${n} gün takvime yazıldı.` : 'Bu günlerin hepsinde zaten kombin var, dokunmadım.'); };
  const parca = b ? bul([...new Set(b.gunler.flat())]) : [];
  const diger = b ? gerekenler(b.gun, b.hava) : [];
  const toplam = parca.length + diger.length;
  const biten = b ? parca.filter((p) => b.hazir.includes(p.id)).length + diger.filter((x) => b.hazir.includes(x)).length : 0;
  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
            <Text style={s.baslik2}>Bavul hazırla</Text>
            {!b && (
              <>
                <Text style={s.acikla}>Az parçayla çok kombin çıkarırım, bavulun hafif kalır.</Text>
                <Sayac ad="Kaç gün?" deger={gun} yazi={`${gun} gün`} min={1} max={14} onDegis={setGun} />
                <Sayac ad="Ne zaman başlıyor?" deger={basla} yazi={basla === 0 ? 'Bugün' : basla === 1 ? 'Yarın' : gunYaz(gunEkle(basla))} min={0} max={90} onDegis={setBasla} />
                <Text style={s.etiket}>Gideceğin yerde hava</Text>
                <Secenekler liste={HAVALAR} degerler={[havaS]} onSec={setHavaS} />
                <Text style={s.etiket}>Tarz</Text>
                <Secenekler liste={{ '': 'Karışık', ...STY }} degerler={[tarz]} onSec={setTarz} />
                {!!mesaj && <Text style={s.durum}>{mesaj}</Text>}
                <Dugme yazi="Bavulumu hazırla" onPress={hazirla} />
              </>
            )}
            {b && (
              <>
                <KarneKutu baslik={`${b.gun} gün, ${parca.length} parça`}>
                  <Text style={s.acikla}>{gunYaz(b.basla)} günü başlıyor, hava {HAVALAR[b.hava].toLocaleLowerCase('tr')}.{b.tekrar ? ' Uygun parça az olduğu için bazı kombinler tekrar ediyor.' : ''}</Text>
                  <View style={s.cubuk}><View style={[s.cubukDolu, { width: `${toplam ? (biten / toplam) * 100 : 0}%` }]} /></View>
                  <Text style={s.acikla}>{biten === toplam ? 'Bavul tamam, iyi yolculuklar!' : `${toplam} şeyden ${biten} tanesi bavulda.`}</Text>
                </KarneKutu>
                <KarneKutu baslik="Gün gün kombinlerin">
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                    {b.gunler.map((ids, n) => (
                      <View key={n} style={{ alignItems: 'center', gap: 4 }}>
                        <Manken simdi={Object.fromEntries(bul(ids).map((i) => [i.kat, i]))} manken={manken} genislik={92} />
                        <Text style={s.acikla}>{n + 1}. gün</Text>
                      </View>
                    ))}
                  </ScrollView>
                  <Dugme yazi="Takvime yaz" tur="pembe" onPress={planla} />
                  {!!mesaj && <Text style={s.acikla}>{mesaj}</Text>}
                </KarneKutu>
                <KarneKutu baslik="Kıyafetler">
                  {parca.map((p) => <Tik key={p.id} secili={b.hazir.includes(p.id)} yazi={adi(p) + (p.kirli ? ' (kirli sepetinde)' : '')} onPress={() => tikla(p.id)}><View style={s.karneResim}><Puantiye /><Gorsel parca={p} style={{ flex: 1, backgroundColor: 'transparent' }} /></View></Tik>)}
                </KarneKutu>
                <KarneKutu baslik="Bunları da unutma">
                  {diger.map((x) => <Tik key={x} secili={b.hazir.includes(x)} yazi={x} onPress={() => tikla(x)} />)}
                </KarneKutu>
                <Dugme yazi="Yeni bavul hazırla" tur="cizgili" onPress={() => Alert.alert('Bu bavul listesi silinsin mi?', 'Kıyafetlerin ve takvimin değişmez.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => onKaydet(null) }])} />
              </>
            )}
          </ScrollView>
          <View style={{ padding: 12 }}><Dugme yazi="Kapat" tur={b ? 'dolu' : 'cizgili'} onPress={onKapat} /></View>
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
  const [mankenAcik, setMankenAcik] = useState(false);
  const [temaAcik, setTemaAcik] = useState(false);
  const [rafKat, setRafKat] = useState('ust');
  const [ara, setAra] = useState('');
  const [kat, setKat] = useState('');
  const [rnk, setRnk] = useState('');
  const [kirliler, setKirliler] = useState(false);
  const [karneAcik, setKarneAcik] = useState(false);
  const [kartAcik, setKartAcik] = useState(false);
  const [bavulAcik, setBavulAcik] = useState(false);
  const [ayarAcik, setAyarAcik] = useState(false);
  const [kilit, setKilit] = useState(false); // kıyafet sürüklenirken sayfa kaymasın
  const [yorumNo, setYorumNo] = useState(0);
  const yorumRef = useRef({ anahtar: null, metin: '' });
  const [sehirAcik, setSehirAcik] = useState(false);
  const [hava, setHava] = useState(null);
  const [havaHata, setHavaHata] = useState('');
  const havaRef = useRef(null);
  const elle = useRef(false); // kullanıcı mankene dokundu; hava gelince kombin değişmesin

  // Şehrin havasını alır. yeniden: gelince kombini tazele
  const havaYukle = async (sehir, yeniden) => {
    if (!sehir) { havaRef.current = null; setHava(null); setHavaHata(''); return; }
    setHavaHata('');
    try {
      const h = await havaAl(sehir);
      if (son.current?.sehir?.lat !== sehir.lat || son.current.sehir.lon !== sehir.lon) return; // bu arada şehir değişti
      havaRef.current = h; setHava(h);
      if (yeniden && !elle.current) oner(son.current.items, 'hava', '', {}, []);
    } catch (e) { setHavaHata(hata(e)); }
  };
  useEffect(() => {
    const d = AppState.addEventListener('change', (a) => {
      const v = son.current;
      if (a === 'active' && v && !konumda.current && !(Date.now() - (havaRef.current?.zaman || 0) < 36e5)) havaBaslat(false);
    });
    return () => d.remove();
  }, []);
  // Kayıtlı yerin havasını hemen getirir; kullanıcı şehri kendi seçmediyse konumu da tazeler
  const konumda = useRef(false);
  const [konumDurum, setKonumDurum] = useState('');
  const havaBaslat = async (ilk) => {
    const v = son.current;
    if (v.sehir) havaYukle(v.sehir, ilk);
    if (!konumVar || konumda.current || v.sehir?.elle || v.konumKapali) return;
    konumda.current = true;
    if (!v.sehir) setKonumDurum('Konumuna bakıyorum…');
    try {
      const k = await konumAl(ilk);
      const e = son.current.sehir;
      setKonumDurum('');
      if (e?.elle) return;
      if (e?.oto && e.ad === k.ad && Math.abs(e.lat - k.lat) < 0.05 && Math.abs(e.lon - k.lon) < 0.05) return;
      await yaz({ ...son.current, sehir: k });
      if (!elle.current) setMevsim('hava');
      havaYukle(k, ilk);
    } catch (x) {
      setKonumDurum(v.sehir ? '' : hata(x));
      // İzin verilmediyse her açılışta yeniden sorma
      if (x?.izin && ilk) yaz({ ...son.current, konumKapali: true }).catch(() => {});
    } finally { konumda.current = false; }
  };
  const sehirKaydet = async (sehir) => {
    setSehirAcik(false); setKonumDurum('');
    const { sehir: eski, konumKapali, ...v } = son.current;
    try { await yaz(sehir ? { ...v, sehir } : { ...v, konumKapali: true }); } catch { Alert.alert('Kaydedilemedi', 'Tekrar dene.'); return; }
    havaRef.current = null; setHava(null);
    setMevsim(sehir ? 'hava' : buMevsim());
    elle.current = false;
    havaYukle(sehir, true);
  };
  const konumSec = async () => {
    if (konumda.current) throw new Error('Konumuna zaten bakıyorum, birkaç saniye bekle');
    konumda.current = true;
    try { await sehirKaydet(await konumAl(true)); } finally { konumda.current = false; }
  };

  // Önceki sürümün mankeni: yüz fotoğrafından özellikleri bir kez ölçer, sonra fotoğrafı siler
  const mankenGoc = async (eski) => {
    let ek = {};
    if (eski.foto && eski.hizali && !eski.yuzCiz && ArkaPlan?.ozellik) {
      try { const o = yuzKur(await ArkaPlan.ozellik(dosya(eski.foto).uri)); ek = { yuz: o.yuz, sacYuz: o.sacYuz }; } catch {}
    }
    try {
      await yaz({ ...son.current, manken: { ...son.current.manken, ...ek } });
      await dosyaSil(eski.foto); await dosyaSil(eski.cizim);
    } catch {}
  };
  const yukle = async () => {
    setYukHata('');
    try {
      const v = JSON.parse((await AsyncStorage.getItem(ANAHTAR)) || '{"items":[],"fits":[]}');
      const eski = v.manken && !v.manken.surum ? v.manken : null;
      if (eski) v.manken = goc(eski);
      son.current = v; setVeri(v);
      if (v.sehir) setMevsim('hava');
      // Bugün için takvimde kombin varsa onunla başla
      const plan = (v.gunluk?.[gunAdi()] || []).map((id) => v.items.find((i) => i.id === id)).filter(Boolean);
      if (plan.length) { elle.current = true; setSimdi(Object.fromEntries(plan.map((i) => [i.kat, i]))); setNot('Bugün için takvimindeki kombin mankende.'); }
      else oner(v.items, v.sehir ? 'hava' : buMevsim(), '', {}, []);
      havaBaslat(true);
      if (eski) mankenGoc(eski);
    } catch { setYukHata('Dolabın açılamadı. Kayıtların silinmedi.'); }
  };
  useEffect(() => { yukle(); }, []);
  useEffect(() => { if (hazir && (veri || yukHata)) SplashScreen.hideAsync().catch(() => {}); }, [hazir, veri, yukHata]);

  const yaz = async (v) => { await AsyncStorage.setItem(ANAHTAR, JSON.stringify(v)); son.current = v; setVeri(v); };

  function oner(items = son.current.items, m = mevsim, t = tarz, o = simdi, sb = sabit) {
    const h = m === 'hava' ? (havaRef.current ? havaYorum(havaRef.current) : { mevsim: buMevsim() }) : { mevsim: m };
    const ayar = { tarz: t, simdi: o, sabit: sb, dis: h.dis, ceza: tekrarCezasi(son.current?.gunluk) };
    let y = kombinOner(items, { ...ayar, mevsim: h.mevsim });
    let ek = '';
    if (!y && m === 'hava') { y = kombinOner(items, { ...ayar, mevsim: '' }); ek = 'Bu havaya uygun yeterli parça yok, bütün mevsimlerden seçtim. '; }
    if (y) { setSimdi(y); setNot(ek + uyum(Object.values(y))[1] + (sb.length ? '' : ' Beğendiğin parçaya dokun, kalp koyayım, değiştirmeyeyim.')); return; }
    const kirli = items.filter((i) => i.kirli).length;
    setNot(!items.length ? 'Dolabın boş! "Kıyafet ekle"ye dokun, ilk parçanı mankene giydirelim.'
      : `Bu seçim için yeterli temiz parça yok. Bir üst ve bir alt ya da bir elbise gerekiyor.${kirli ? ` Kirli sepetinde ${kirli} parça var.` : ''}`);
  }
  const esitle = (items) => {
    const o = {};
    for (const k in simdi) { const p = items.find((i) => i.id === simdi[k].id); if (p?.kat === k) o[k] = p; }
    setSimdi(o); setSabit(sabit.filter((k) => o[k]));
  };
  const giy = (p) => {
    elle.current = true;
    const o = { ...simdi };
    if (o[p.kat]?.id === p.id) delete o[p.kat];
    else {
      o[p.kat] = p;
      if (p.kat === 'elbise') { delete o.ust; delete o.alt; }
      if (p.kat === 'ust' || p.kat === 'alt') delete o.elbise;
    }
    setSimdi(o); setSabit(sabit.filter((k) => o[k])); setNot(p.kirli && o[p.kat]?.id === p.id ? `${adi(p)} kirli sepetinde görünüyor.` : '');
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
    await yaz({ ...v, items, fits, gunluk: parcaCikar(v.gunluk, p.id) }); await dosyaSil(p.foto); esitle(items);
  };
  // Önce fotoğraflar çıkarılır, sonra kayıt değişir; yarıda kalırsa eski dolap durur
  const geriYukle = async (uri, yedek, ekle) => {
    const v = son.current;
    const hedef = ekle ? birlestir(v, yedek) : { ...yedek, ...(v.sonYedek ? { sonYedek: v.sonYedek } : {}) };
    const istenen = fotolar(hedef);
    const cikan = new Set(await ArkaPlan.yedekCikar(uri, Paths.document.uri, istenen));
    const olan = new Set(istenen.filter((f) => cikan.has(f) || dosya(f).exists));
    await yaz(fotoAyikla(hedef, olan));
    if (!ekle) {
      const kalan = new Set(istenen);
      for (const f of fotolar(v)) if (!kalan.has(f)) await dosyaSil(f);
      const m = hedef.sehir ? 'hava' : buMevsim();
      havaRef.current = null; setHava(null); setMevsim(m);
      setSimdi({}); setSabit([]); oner(hedef.items, m, tarz, {}, []);
      havaYukle(hedef.sehir, false);
    } else {
      esitle(son.current.items);
      if (!v.sehir && hedef.sehir) havaYukle(hedef.sehir, false);
    }
    return { adet: hedef.items.length, eksik: istenen.length - olan.size };
  };
  // Mankende sürüklenen kıyafetin yeni yerini kaydeder
  const parcaTasi = async (p, yan, kay) => {
    elle.current = true;
    const v = son.current;
    const items = v.items.map((i) => (i.id === p.id ? { ...i, yan, kay } : i));
    try { await yaz({ ...v, items }); esitle(items); return true; } catch { Alert.alert('Yeri kaydedilemedi', 'Tekrar dene.'); return false; }
  };
  // Kirli işaretini değiştirir; ids: kıyafet id'leri
  const kirliYap = async (ids, kirli) => {
    const v = son.current;
    const items = v.items.map((i) => { if (!ids.includes(i.id)) return i; const { kirli: _, ...t } = i; return kirli ? { ...t, kirli: true } : t; });
    try { await yaz({ ...v, items }); esitle(items); } catch { Alert.alert('Kaydedilemedi', 'Tekrar dene.'); }
  };
  const gunYazdir = async (gun) => {
    const p = Object.values(simdi);
    if (!p.length) return;
    const v = son.current;
    try { await yaz({ ...v, gunluk: { ...v.gunluk, [gun]: p.map((i) => i.id) } }); } catch { Alert.alert('Kaydedilemedi', 'Tekrar dene.'); return; }
    elle.current = true;
    if (gunFark(gunAdi(), gun) !== 0) return;
    setNot('Takvime yazdım. Bu kombini bir süre tekrar önermem.');
    const yikanacak = p.filter((i) => ['ust', 'alt', 'elbise'].includes(i.kat) && !i.kirli);
    if (yikanacak.length) {
      Alert.alert('Bugünün kombini takvimde', `${yikanacak.map(adi).join(', ')} kirli sepetine gitsin mi? Yıkanana kadar önermem.`, [
        { text: 'Hayır, temiz' }, { text: 'Kirliye at', onPress: () => kirliYap(yikanacak.map((i) => i.id), true) },
      ]);
    }
  };
  const gunSil = (gun) => Alert.alert('Bu günün kombini silinsin mi?', gunYaz(gun), [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: () => { const { [gun]: _, ...g } = son.current.gunluk || {}; yaz({ ...son.current, gunluk: g }).catch(() => Alert.alert('Silinemedi', 'Tekrar dene.')); } },
  ]);
  const kombinKaydet = async () => {
    const v = son.current;
    const ids = Object.values(simdi).map((i) => i.id).sort();
    if (v.fits.some((f) => [...f.items].sort().join() === ids.join())) { setNot('Bu kombin zaten kayıtlı.'); return; }
    try { await yaz({ ...v, fits: [{ id: yeniId(), items: ids }, ...v.fits] }); setNot('Kaydedildi! Kombinler sekmesinde seni bekliyor.'); } catch { setNot('Kombin kaydedilemedi, tekrar dene.'); }
  };
  const kombinSil = (f) => Alert.alert('Bu kombin silinsin mi?', 'Kıyafetlerin dolapta kalır.', [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: () => yaz({ ...son.current, fits: son.current.fits.filter((x) => x.id !== f.id) }).catch(() => Alert.alert('Silinemedi', 'Tekrar dene.')) },
  ]);
  const kalp = (k) => { elle.current = true; kalpSec(k); };
  const kalpSec = (k) => setSabit((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));

  temaKur(veri?.tema);
  if (!veri) return (
    <SafeAreaView style={[s.ekran, { justifyContent: 'center', padding: 24, gap: 16 }]}>
      <Text style={s.not}>{yukHata || 'Dolap açılıyor…'}</Text>
      {!!yukHata && <Dugme yazi="Tekrar dene" onPress={yukle} />}
    </SafeAreaView>
  );

  const { items, fits } = veri;
  const kayitliM = veri.manken?.surum ? veri.manken : MANKEN0;
  const manken = { ...MANKEN0, ...kayitliM, yuz: { ...YUZ0, ...kayitliM.yuz }, beden: { ...BEDEN0, ...kayitliM.beden } };
  const dolu = Object.keys(simdi).length > 0;
  const gw = Math.min(width - 24, 460);
  const mankenG = Math.min(gw * 0.76 * 0.62, 200);
  const raf = items.filter((i) => i.kat === rafKat).sort((a, b) => !!a.kirli - !!b.kirli);
  const kirliSayi = items.filter((i) => i.kirli).length;
  const yalnizKirli = kirliler && kirliSayi > 0;
  const hy = hava && havaYorum(hava);
  const bugunVar = !!veri.gunluk?.[gunAdi()];
  // Yorum yalnızca kombin ya da hava değişince (veya dokununca) yenilenir
  const yAnahtar = [Object.values(simdi).map((p) => p.id).sort().join(), hy?.simge, hy?.dis, yorumNo].join('|');
  if (!veri.sessiz && yorumRef.current.anahtar !== yAnahtar) {
    const ana = simdi.elbise || simdi.ust;
    yorumRef.current = { anahtar: yAnahtar, metin: yorumla({ simdi, hy, giyildi: ana ? giyimSayisi(veri, ana.id) : 0 }, yorumRef.current.metin) };
  }
  const q = ara.trim().toLocaleLowerCase('tr');
  const liste = items.filter((i) => (!yalnizKirli || i.kirli) && (!kat || i.kat === kat) && (!rnk || i.renk === rnk) && adi(i).toLocaleLowerCase('tr').includes(q));

  return (
    <SafeAreaView style={s.ekran} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={C.koyuTema ? 'light-content' : 'dark-content'} backgroundColor={C.bg} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none"><Puantiye renk={C.zemin} zemin={C.bg} /></View>
      <View style={s.ust}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text accessibilityRole="header" style={s.baslik}>Hayri</Text>
          <Yildiz boy={20} style={{ marginTop: -14 }} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Ayarlar: tema ve yedekleme" onPress={() => setTemaAcik(true)} style={s.temaDugme}><TemaTop t={C} /></Pressable>
          <Dugme yazi="Kıyafet ekle" onPress={() => setForm({ acik: true, parca: null })} />
        </View>
      </View>

      {sekme === 'giydir' && (
        <ScrollView scrollEnabled={!kilit} contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24, gap: 12 }}>
          <Pressable accessibilityRole="button" onPress={() => (veri.sehir && havaHata ? havaYukle(veri.sehir, false) : setSehirAcik(true))} style={s.hava}>
            <HavaSimge tur={hy?.simge || 'bulut'} />
            <View style={{ flex: 1 }}>
              <Text style={s.etiket}>{hy ? `${veri.sehir.ad} ${Math.round(hava.simdi)}°, ${hy.durum}` : veri.sehir ? veri.sehir.ad : 'Havaya göre kombin'}</Text>
              <Text style={s.havaAlt}>{hy ? `${Math.round(hava.his) !== Math.round(hava.simdi) ? `Hissedilen ${Math.round(hava.his)}°. ` : ''}${hy.tavsiye}` : havaHata ? `${havaHata}. Yenilemek için dokun.` : veri.sehir ? 'Hava durumuna bakıyorum…' : konumDurum ? `${konumDurum}${konumDurum.endsWith('…') ? '' : '. Şehrini seçmek için dokun.'}` : 'Dokun, konumunu bulayım ya da şehrini seç.'}</Text>
            </View>
          </Pressable>
          <Gardrop genislik={gw} desen={veri.duvar}>
            <View style={{ alignItems: 'center', paddingTop: 18, paddingBottom: 10 }}>
              <Manken simdi={simdi} manken={manken} sabit={sabit} onBas={kalp} onTasi={parcaTasi} onTut={setKilit} genislik={mankenG} />
            </View>
          </Gardrop>
          {dolu && <Text style={s.ipucu}>Kıyafeti yerleştirmek için üstüne basılı tut, sonra sürükle.</Text>}
          {!veri.sessiz && items.length > 0 && <Balon metin={yorumRef.current.metin} onYeni={() => setYorumNo(yorumNo + 1)} />}
          {!!not && <Text style={s.not}>{not}</Text>}
          <View style={s.sira}>
            <Dugme yazi="Kombin öner" style={{ flex: 2 }} onPress={() => { elle.current = true; oner(); }} />
            <Dugme yazi="Kaydet" tur="pembe" style={{ flex: 1 }} disabled={!dolu} onPress={kombinKaydet} />
            <Dugme yazi="Çıkar" tur="cizgili" disabled={!dolu} onPress={() => { setSimdi({}); setSabit([]); setNot('Manken soyundu. Raftan seç ya da kombin iste.'); elle.current = true; }} />
          </View>
          <View style={s.sira}>
            <Dugme yazi={bugunVar ? 'Bugünü güncelle' : 'Bugün bunu giydim'} tur="pembe" style={{ flex: 1.35, paddingHorizontal: 6 }} disabled={!dolu} onPress={() => gunYazdir(gunAdi())} />
            <Dugme yazi="Kartını paylaş" tur="cizgili" style={{ flex: 1, paddingHorizontal: 6 }} disabled={!dolu} onPress={() => setKartAcik(true)} />
          </View>
          <View style={s.sira}>
            <Dugme yazi="Kıyafetleri ayarla" tur="cizgili" style={{ flex: 1.35, paddingHorizontal: 6 }} disabled={!dolu} onPress={() => setAyarAcik(true)} />
            <Dugme yazi="Karakterin" tur="cizgili" style={{ flex: 1, paddingHorizontal: 6 }} onPress={() => setMankenAcik(true)} />
          </View>

          <View style={s.rafKutu}>
            <Secenekler yatay liste={CAT} degerler={[rafKat]} onSec={setRafKat} />
            <View style={{ minHeight: 140 }}>
              {ASILI[rafKat] && <View style={s.boru} />}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 4, paddingTop: 4 }}>
                {raf.map((p) => {
                  const ustunde = simdi[p.kat]?.id === p.id;
                  return (
                    <Pressable key={p.id} onPress={() => giy(p)} accessibilityRole="button" accessibilityState={{ selected: ustunde }} accessibilityLabel={`${adi(p)}${ustunde ? ', giyili' : ''}${p.kirli ? ', kirli' : ''}`} style={{ width: 96, alignItems: 'center', opacity: p.kirli && !ustunde ? 0.5 : 1 }}>
                      {ASILI[rafKat] && (
                        <Svg width={40} height={22} viewBox="0 0 70 36"><Path d="M30 9a5 5 0 1 1 7 5c-2 1-2 3-2 6L6 34h58L35 20" fill="none" stroke={C.koyu} strokeWidth={4} strokeLinecap="round" /></Svg>
                      )}
                      <View style={[s.rafParca, ustunde && s.giyili]}>
                        <Puantiye />
                        <Gorsel parca={p} style={{ flex: 1, backgroundColor: 'transparent' }} />
                      </View>
                      <Text numberOfLines={1} style={s.rafYazi}>{p.kirli ? 'Kirli: ' : ''}{adi(p)}</Text>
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
          <Secenekler yatay liste={{ ...(veri.sehir ? { hava: 'Bugünkü havaya göre' } : {}), '': 'Her mevsim', ...SEA }} degerler={[mevsim]} onSec={(k) => { elle.current = true; setMevsim(k); oner(items, k, tarz); }} />
          <Secenekler yatay liste={{ '': 'Her tarz', ...STY }} degerler={[tarz]} onSec={(k) => { elle.current = true; setTarz(k); oner(items, mevsim, k); }} />
        </ScrollView>
      )}

      {sekme === 'dolap' && (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }} keyboardShouldPersistTaps="handled">
          {items.length > 0 && <Dugme yazi="Dolap karnem" onPress={() => setKarneAcik(true)} />}
          <TextInput style={s.girdi} value={ara} onChangeText={setAra} placeholder="Kıyafet ara" placeholderTextColor={C.soft} accessibilityLabel="Kıyafet ara" />
          <Secenekler yatay liste={{ '': 'Hepsi', ...CAT }} degerler={[kat]} onSec={setKat} />
          <Secenekler yatay liste={{ '': 'Tüm renkler', ...COL }} degerler={[rnk]} onSec={setRnk} />
          {kirliSayi > 0 && (
            <View style={s.sira}>
              <Dugme yazi={yalnizKirli ? 'Bütün dolabı göster' : `Kirli sepeti (${kirliSayi})`} tur="pembe" style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => setKirliler(!yalnizKirli)} />
              {yalnizKirli && <Dugme yazi="Hepsi yıkandı" style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => { setKirliler(false); kirliYap(items.filter((i) => i.kirli).map((i) => i.id), false); }} />}
            </View>
          )}
          <View style={s.izgara}>
            {liste.map((i) => (
              <View key={i.id} style={s.kart}>
              <Pressable accessibilityRole="button" accessibilityLabel={`${adi(i)}, düzenle`} style={{ flex: 1, opacity: i.kirli ? 0.55 : 1 }} onPress={() => setForm({ acik: true, parca: i })}>
                <View style={{ height: 160 }}>
                  <Puantiye />
                  <Gorsel parca={i} style={{ flex: 1, borderRadius: 0, backgroundColor: 'transparent', margin: seffaf(i) ? 10 : 0 }} />
                </View>
                <Text style={s.kartAd}>{adi(i)}</Text>
                <Text style={s.kartAlt}>{CAT[i.kat]}, {renk(i)[0].toLocaleLowerCase('tr')}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`${adi(i)}: ${i.kirli ? 'yıkandı' : 'kirliye at'}`} style={[s.kirli, i.kirli && { backgroundColor: C.koyu }]} onPress={() => kirliYap([i.id], !i.kirli)}>
                <Text style={[s.kirliYazi, i.kirli && { color: '#fff' }]}>{i.kirli ? 'Yıkandı' : 'Kirliye at'}</Text>
              </Pressable>
              </View>
            ))}
          </View>
          {!!ArkaPlan?.yedekHazirla && <Dugme yazi={items.length ? 'Dolabını yedekle' : 'Yedekten geri yükle'} tur="cizgili" onPress={() => setTemaAcik(true)} />}
          {!liste.length && <Text style={s.bos}>{items.length ? 'Eşleşen kıyafet yok. Filtreleri değiştirip tekrar bak.' : 'Dolabın boş. "Kıyafet ekle"ye dokunup ilk parçanı ekle.'}</Text>}
        </ScrollView>
      )}

      {sekme === 'takvim' && (
        <Takvim veri={veri} manken={manken} dolu={dolu} genislik={width - 24} onBavul={() => setBavulAcik(true)} onYaz={gunYazdir} onSil={gunSil}
          onGiydir={(l) => { elle.current = true; setSimdi(Object.fromEntries(l.map((i) => [i.kat, i]))); setSabit([]); setNot('Takvimdeki kombinin mankende.'); setSekme('giydir'); }} />
      )}

      {sekme === 'kayitli' && (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }}>
          <View style={s.izgara}>
            {fits.map((f) => {
              const a = Object.fromEntries(f.items.map((x) => items.find((i) => i.id === x)).filter(Boolean).map((i) => [i.kat, i]));
              const kw = (Math.min(width, 520) - 36) / 2;
              return (
                <View key={f.id} style={[s.kart, { width: kw, alignItems: 'center', paddingTop: 12 }]}>
                  <Manken simdi={a} manken={manken} genislik={kw * 0.55} />
                  <View style={{ flexDirection: 'row', gap: 6, padding: 10, alignSelf: 'stretch' }}>
                    <Dugme yazi="Giydir" style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => { elle.current = true; setSimdi(a); setSabit([]); setNot('Kayıtlı kombinin mankende.'); setSekme('giydir'); }} />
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
        {[['giydir', 'Giydir'], ['dolap', 'Dolap'], ['takvim', 'Takvim'], ['kayitli', 'Kombinler']].map(([k, v]) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: sekme === k }} onPress={() => setSekme(k)} style={s.sekme}>
            <View style={[s.sekmeHap, sekme === k && { backgroundColor: '#fff' }]}>
              <Text style={{ color: sekme === k ? C.koyu : '#fff', fontFamily: F.k, fontSize: 15 }}>{v}</Text>
            </View>
          </Pressable>
        ))}
      </SafeAreaView>
      <Ayarlar acik={temaAcik} veri={veri} onAyar={(d) => yaz({ ...son.current, ...d }).catch(() => Alert.alert('Kaydedilemedi', 'Tekrar dene.'))} onYedeklendi={() => yaz({ ...son.current, sonYedek: Date.now() })} onGeriYukle={geriYukle} secili={TEMALAR[veri.tema] ? veri.tema : 'pembe'} onKapat={() => setTemaAcik(false)}
        onSec={(k) => yaz({ ...son.current, tema: k }).catch(() => Alert.alert('Tema kaydedilemedi', 'Tekrar dene.'))} />
      <KiyafetAyar acik={ayarAcik} simdi={simdi} manken={manken} onKapat={() => setAyarAcik(false)}
        onKaydet={async (t) => {
          const v = son.current;
          const items = v.items.map((i) => {
            const y = t[i.kat]?.id === i.id ? t[i.kat] : null;
            if (!y) return i;
            const { icte: _, ...k } = i;
            return { ...k, ...ayarTemiz(y), ...(y.icte ? { icte: true } : {}) };
          });
          await yaz({ ...v, items }); esitle(items);
        }} />
      <KombinKart acik={kartAcik} simdi={simdi} manken={manken} desen={veri.duvar} onKapat={() => setKartAcik(false)} />
      <Bavul acik={bavulAcik} veri={veri} manken={manken} oncekiHava={hy?.mevsim || buMevsim()} onKapat={() => setBavulAcik(false)}
        onKaydet={async (b) => { const { bavul: _, ...v } = son.current; try { await yaz(b ? { ...v, bavul: b } : v); } catch { Alert.alert('Kaydedilemedi', 'Tekrar dene.'); } }}
        onPlanla={async (b) => {
          // Dolu günlere dokunmaz; kaç gün yazıldığını döndürür
          const v = son.current;
          const [y, a, g] = b.basla.split('-').map(Number);
          const yeni = {};
          b.gunler.forEach((ids, n) => { const d = gunAdi(new Date(y, a - 1, g + n)); const l = ids.filter((id) => v.items.some((i) => i.id === id)); if (!v.gunluk?.[d] && l.length) yeni[d] = l; });
          try { await yaz({ ...v, gunluk: { ...v.gunluk, ...yeni } }); return Object.keys(yeni).length; } catch { Alert.alert('Kaydedilemedi', 'Tekrar dene.'); return null; }
        }} />
      <Karne acik={karneAcik} veri={veri} onKapat={() => setKarneAcik(false)}
        onParca={(p) => { setKarneAcik(false); setForm({ acik: true, parca: p }); }}
        onKombin={(p) => {
          // Parçayı sabitleyip etrafına kombin kurar; mevsimi uymuyorsa bütün mevsimlere bakar
          elle.current = true; setKarneAcik(false); setSekme('giydir');
          const m = p.mevsim?.length ? '' : mevsim;
          setMevsim(m); setTarz(''); setSabit([p.kat]); setSimdi({ [p.kat]: p });
          oner(items, m, '', { [p.kat]: p }, [p.kat]);
        }} />
      <SehirSec acik={sehirAcik} sehir={veri.sehir} onSec={sehirKaydet} onKonum={konumSec} onKapat={() => setSehirAcik(false)} />
      <MankenForm acik={mankenAcik} manken={manken} onKapat={() => setMankenAcik(false)} onKaydet={(m) => yaz({ ...son.current, manken: m })} />
      <Form acik={form.acik} parca={form.parca} manken={manken} giyim={form.parca?.id ? giyimSayisi(veri, form.parca.id) : 0} onKapat={() => setForm((x) => ({ ...x, acik: false }))} onKaydet={parcaKaydet} onSil={parcaSil} />
    </SafeAreaView>
  );
}

export default function App() {
  const [yuklendi, yazHata] = useFonts({ Fredoka_500Medium, Fredoka_700Bold });
  return <SafeAreaProvider><Hayri hazir={yuklendi || !!yazHata} /></SafeAreaProvider>;
}

const stil = () => StyleSheet.create({
  ekran: { flex: 1, backgroundColor: C.bg },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  baslik: { color: C.yazi, fontSize: 40, fontFamily: F.k, textShadowColor: C.kart, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 1 },
  baslik2: { color: C.ink, fontSize: 28, fontFamily: F.k },
  dugme: { minHeight: 48, borderRadius: 24, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  dugmeYazi: { fontSize: 16, fontFamily: F.k },
  dolu: { backgroundColor: C.koyu, borderBottomWidth: 4, borderBottomColor: C.koyuAlt }, doluYazi: { color: '#fff' },
  pembe: { backgroundColor: C.kart, borderWidth: 2, borderColor: C.pembe }, pembeYazi: { color: C.yazi },
  cizgili: { borderWidth: 2, borderColor: C.cizgi, backgroundColor: C.kart2 }, cizgiliYazi: { color: C.ink },
  sira: { flexDirection: 'row', gap: 8 },
  cipler: { flexDirection: 'row', gap: 8 },
  cip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 16, borderRadius: 99, borderWidth: 2, borderColor: C.cizgi, backgroundColor: C.kart },
  cipSecili: { backgroundColor: C.koyu, borderColor: C.koyu },
  cipYazi: { fontSize: 15, fontFamily: F.y, color: C.ink },
  nokta: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: C.cizgi },
  govde: { flexDirection: 'row', backgroundColor: C.ahsapKoyu, paddingHorizontal: 0 },
  ic: { flex: 1, borderWidth: 6, borderColor: C.ahsapKoyu, borderTopWidth: 0, overflow: 'hidden' },
  raf: { position: 'absolute', left: 0, right: 0, bottom: 22, height: 10, backgroundColor: C.ahsap, borderTopWidth: 3, borderTopColor: C.ahsapAcik },
  taban: { flexDirection: 'row', gap: 6, backgroundColor: C.ahsapKoyu, padding: 6, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 },
  cekmece: { flex: 1, height: 40, borderRadius: 8, backgroundColor: C.ahsap, alignItems: 'center', justifyContent: 'center' },
  kulp: { width: 40, height: 8, borderRadius: 4, backgroundColor: C.yildiz },
  gorsel: { borderRadius: 10, overflow: 'hidden' },
  not: { color: C.ink, fontSize: 16, lineHeight: 23, fontFamily: F.y, textAlign: 'center' },
  rafKutu: { backgroundColor: C.kart2, borderRadius: 22, padding: 10, gap: 8, borderWidth: 3, borderColor: C.ahsap },
  boru: { position: 'absolute', left: 0, right: 0, top: 6, height: 6, borderRadius: 3, backgroundColor: C.lila },
  rafParca: { width: 92, height: 96, borderRadius: 14, overflow: 'hidden', borderWidth: 2, borderColor: C.cizgi, padding: 4 },
  giyili: { borderColor: C.koyu, borderWidth: 4 },
  rafYazi: { color: C.ink, fontSize: 13, fontFamily: F.y, marginTop: 4, maxWidth: 92 },
  bosRaf: { minHeight: 110, width: 260, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: C.pembe, alignItems: 'center', justifyContent: 'center', padding: 14, marginTop: 10 },
  bosRafYazi: { color: C.yazi, fontFamily: F.y, fontSize: 15, textAlign: 'center' },
  etiket: { color: C.ink, fontSize: 16, fontFamily: F.k },
  etiketKoyu: { color: C.yazi, fontSize: 18, fontFamily: F.k, marginTop: 4 },
  girdi: { minHeight: 48, borderWidth: 2, borderColor: C.cizgi, borderRadius: 24, paddingHorizontal: 16, fontSize: 16, color: C.ink, backgroundColor: C.kart, fontFamily: F.y },
  onizleme: { width: '100%', height: 260, borderRadius: 22, overflow: 'hidden', borderWidth: 3, borderColor: C.ahsap, padding: 10 },
  acikla: { color: C.ink, fontSize: 15, lineHeight: 21, fontFamily: F.y },
  hava: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.kart, borderRadius: 22, borderWidth: 2, borderColor: C.cizgi, paddingHorizontal: 14, paddingVertical: 10 },
  havaAlt: { color: C.ink, fontSize: 14, lineHeight: 19, fontFamily: F.y },
  sehir: { backgroundColor: C.kart, borderRadius: 16, borderWidth: 2, borderColor: C.cizgi, padding: 14, gap: 2 },
  kaynak: { color: C.soft, fontSize: 13, fontFamily: F.y, textAlign: 'center' },
  takvim: { backgroundColor: C.kart, borderRadius: 22, borderWidth: 2, borderColor: C.cizgi, paddingVertical: 10, paddingHorizontal: 6, gap: 6 },
  ayUst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ayAd: { color: C.yazi, fontSize: 20, fontFamily: F.k },
  ayOk: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  gunBas: { color: C.soft, fontSize: 13, fontFamily: F.y, textAlign: 'center' },
  gun: { height: 50, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  gunBugun: { borderColor: C.pembe },
  gunSecili: { backgroundColor: C.koyu, borderColor: C.koyu },
  gunSayi: { color: C.ink, fontSize: 16, fontFamily: F.y },
  gunRenk: { width: 12, height: 12, borderRadius: 6, marginHorizontal: -1.5, borderWidth: 1.5, borderColor: C.cizgi },
  kirli: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderTopWidth: 2, borderTopColor: C.cizgi },
  kirliYazi: { color: C.yazi, fontSize: 14, fontFamily: F.k },
  karneKutu: { backgroundColor: C.kart, borderRadius: 22, borderWidth: 2, borderColor: C.cizgi, padding: 14, gap: 12 },
  karneSayi: { flex: 1, backgroundColor: C.kart, borderRadius: 18, borderWidth: 2, borderColor: C.cizgi, paddingVertical: 10, paddingHorizontal: 4, alignItems: 'center' },
  karneRakam: { color: C.yazi, fontSize: 28, fontFamily: F.k },
  karneAd: { color: C.ink, fontSize: 13, fontFamily: F.y, textAlign: 'center' },
  karneSatir: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  karneResim: { width: 54, height: 58, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: C.cizgi, padding: 3 },
  karneSon: { color: C.yazi, fontSize: 15, fontFamily: F.k },
  cubuk: { height: 12, borderRadius: 6, backgroundColor: C.bg, borderWidth: 1, borderColor: C.cizgi, overflow: 'hidden' },
  cubukDolu: { height: '100%', borderRadius: 6, backgroundColor: C.pembe },
  eksik: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  balonUc: { position: 'absolute', top: 1, alignSelf: 'center', width: 18, height: 18, borderRadius: 4, backgroundColor: C.kart, borderWidth: 2, borderColor: C.cizgi, transform: [{ rotate: '45deg' }] },
  balon: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.kart, borderRadius: 24, borderWidth: 2, borderColor: C.cizgi, paddingVertical: 8, paddingLeft: 18, paddingRight: 8 },
  balonYazi: { color: C.ink, fontSize: 16, lineHeight: 22, fontFamily: F.y, paddingVertical: 6 },
  balonSes: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.koyu, alignItems: 'center', justifyContent: 'center' },
  kartBaslik: { color: C.yazi, fontFamily: F.k, backgroundColor: C.duvar2 + 'e6', borderRadius: 16, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 3 },
  kartGece: { color: '#fff', backgroundColor: 'transparent' },
  kartEtiket: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#fffffff0', borderRadius: 12, paddingHorizontal: 9 },
  kartEtiketYazi: { flex: 1, color: '#3a1030', fontFamily: F.y },
  kartImza: { color: C.yazi, fontFamily: F.k, backgroundColor: C.duvar2 + 'e6', borderRadius: 10, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 1 },
  sayac: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.kart, borderRadius: 26, borderWidth: 2, borderColor: C.cizgi, padding: 4 },
  sayacDug: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.koyu, alignItems: 'center', justifyContent: 'center' },
  sayacIsaret: { color: '#fff', fontSize: 26, lineHeight: 32, fontFamily: F.k },
  sayacYazi: { color: C.ink, fontSize: 18, fontFamily: F.k },
  tikSatir: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  tik: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, borderColor: C.pembe, alignItems: 'center', justifyContent: 'center' },
  seciliKutu: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderWidth: 2, borderStyle: 'dashed', borderColor: C.koyu, borderRadius: 8 },
  okDug: { width: 56, height: 46, borderRadius: 16, backgroundColor: C.kart, borderWidth: 2, borderColor: C.cizgi, alignItems: 'center', justifyContent: 'center' },
  ipucu: { color: C.ink, fontSize: 14, fontFamily: F.y, textAlign: 'center' },
  temaDugme: { width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: C.kart, backgroundColor: C.pembe, overflow: 'hidden', elevation: 2 },
  temaArka: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#14060f99' },
  temaKutu: { maxHeight: '88%', backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18, gap: 14 },
  temalar: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  temaSec: { width: '33.33%', alignItems: 'center', gap: 6 },
  temaRenk: { width: 60, height: 60, borderRadius: 30, borderWidth: 3, borderColor: C.cizgi, overflow: 'hidden' },
  temaAd: { color: C.ink, fontSize: 15, fontFamily: F.y },
  sahne: { height: 274, borderRadius: 22, overflow: 'hidden', borderWidth: 3, borderColor: C.ahsap, alignItems: 'center', justifyContent: 'center' },
  bolumler: { flexDirection: 'row', gap: 6, backgroundColor: C.kart, borderRadius: 24, padding: 4 },
  bolum: { flex: 1, minHeight: 44, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  kayAd: { color: C.ink, fontSize: 15, fontFamily: F.y },
  kay: { height: 44, justifyContent: 'center' },
  kayYol: { height: 10, borderRadius: 5, backgroundColor: C.kart, borderWidth: 1, borderColor: C.cizgi, overflow: 'hidden' },
  kayDolu: { height: '100%', backgroundColor: C.pembe },
  kayTop: { position: 'absolute', width: 28, height: 28, borderRadius: 14, backgroundColor: C.koyu, borderWidth: 3, borderColor: '#fff', elevation: 3 },
  durus: { width: 160, alignItems: 'center', paddingVertical: 8, borderRadius: 22, overflow: 'hidden', borderWidth: 3, borderColor: C.ahsap },
  perde: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: C.kart + 'e0', alignItems: 'center', justifyContent: 'center', gap: 10 },
  perdeYazi: { color: C.yazi, fontFamily: F.k, fontSize: 17 },
  durum: { color: C.ink, fontFamily: F.y, fontSize: 15, lineHeight: 21, backgroundColor: C.kart, padding: 12, borderRadius: 14 },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  kart: { width: '48%', backgroundColor: C.kart, borderRadius: 20, overflow: 'hidden', borderWidth: 2, borderColor: C.cizgi },
  kartAd: { color: C.ink, fontSize: 16, fontFamily: F.k, paddingHorizontal: 12, paddingTop: 10 },
  kartAlt: { color: C.soft, fontSize: 13, fontFamily: F.y, paddingHorizontal: 12, paddingBottom: 12 },
  bos: { color: C.ink, fontSize: 17, lineHeight: 25, paddingVertical: 20, fontFamily: F.y, textAlign: 'center' },
  sekmeler: { flexDirection: 'row', backgroundColor: C.bar, paddingHorizontal: 6, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  sekme: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center' },
  sekmeHap: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 99 },
});

let s = stil();
let kurulu = 'pembe';
// Renkleri ve stilleri değiştirir; ekran yeniden çizilirken çağrılır
function temaKur(ad) {
  const yeni = TEMALAR[ad] ? ad : 'pembe';
  if (yeni === kurulu) return;
  kurulu = yeni;
  C = TEMALAR[yeni];
  s = stil();
}
