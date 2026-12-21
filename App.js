import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
import Svg, { Path } from 'react-native-svg';
import { CAT, COL, SEA, STY, adi, buMevsim, kombinOner, renk, uygun, uyum } from './kombin';

const C = { bordo: '#5a1226', ic: '#3a0816', cerceve: '#7d2239', acik: '#ffe9ed', pembe: '#ffc3cf', bg: '#fbdde2', ink: '#3a0a18', soft: '#7a3f50', cizgi: '#d98fa0', mavi: '#2340d9' };
const ANAHTAR = 'hayri-v1';
const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
// Yalnızca dosya adı saklanır: iOS güncellemede klasör yolunu değiştirebilir.
const dosya = (ad) => new File(Paths.document, ad);
const dosyaSil = async (ad) => { try { if (ad) await dosya(ad).delete(); } catch {} };

const SEKIL = {
  ust: 'M34 12 12 26 4 50l16 6 4-9v55h52V47l4 9 16-6-8-24-22-14c-6 9-26 9-32 0Z',
  alt: 'M26 8h48l8 94H57L50 42l-7 60H18Z',
  elbise: 'M34 8h5c3 12 19 12 22 0h5l5 26-8 14 19 54H18l19-54-8-14Z',
  dis: 'M35 8 14 20 4 74l14 4 6-30v56h24V30L35 8Zm30 0 21 12 10 54-14 4-6-30v56H52V30L65 8Z',
  ayakkabi: 'M10 40c10 8 24 6 30-4l22 22c8 7 30 5 30 20v8H8V52Z',
  canta: 'M14 44h16c0-46 40-46 40 0h16l6 56H8Zm23 0h26c0-34-26-34-26 0Z',
  aksesuar: 'M38 8h24l3 24H35ZM38 102h24l3-24H35ZM50 31a24 24 0 1 0 .1 0ZM50 40a15 15 0 1 1-.1 0Z',
};

function Gorsel({ parca, kat, style }) {
  if (parca?.foto) return <Image source={{ uri: dosya(parca.foto).uri }} style={[s.gorsel, style]} resizeMode="cover" />;
  const r = parca && renk(parca)[1];
  return (
    <View style={[s.gorsel, style]}>
      <Svg width="100%" height="100%" viewBox="-4 0 108 112">
        <Path d={SEKIL[parca?.kat || kat]} fill={r || 'none'} fillRule="evenodd" stroke={r ? C.cizgi : '#d98fa0'} strokeWidth={r ? 1 : 2} strokeDasharray={r ? undefined : '5 5'} />
      </Svg>
    </View>
  );
}

const Dugme = ({ yazi, onPress, tur = 'dolu', disabled, style }) => (
  <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [s.dugme, s[tur], style, (pressed || disabled) && { opacity: 0.55 }]}>
    <Text style={[s.dugmeYazi, s[tur + 'Yazi']]}>{yazi}</Text>
  </Pressable>
);

// degerler: seçili anahtarlar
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

function Yuva({ k, simdi, sabit, onBas, asili }) {
  const p = simdi[k];
  return (
    <Pressable disabled={!p} onPress={() => onBas(k)} style={s.yuva} accessibilityRole="button" accessibilityLabel={p ? `${adi(p)}${sabit.includes(k) ? ', sabit' : ''}` : CAT[k]}>
      {asili && (
        <Svg width={64} height={34} viewBox="0 0 70 36" style={{ alignSelf: 'center' }}>
          <Path d="M30 9a5 5 0 1 1 7 5c-2 1-2 3-2 6L6 34h58L35 20" fill="none" stroke="#f3cdd5" strokeWidth={3} strokeLinecap="round" />
        </Svg>
      )}
      <Gorsel parca={p} kat={k} style={[{ height: asili ? 150 : 76 }, sabit.includes(k) && s.sabit]} />
      <Text numberOfLines={1} style={s.yuvaYazi}>{sabit.includes(k) ? 'Sabit: ' : ''}{p ? adi(p) : CAT[k]}</Text>
    </Pressable>
  );
}

function Form({ acik, parca, onKapat, onKaydet, onSil }) {
  const bos = { ad: '', kat: 'ust', renk: 'siyah', mevsim: [], tarz: [], foto: '' };
  const [f, setF] = useState(bos);
  const [yeniFoto, setYeniFoto] = useState(null);
  const [mesgul, setMesgul] = useState(false);
  useEffect(() => { if (acik) { setF(parca || bos); setYeniFoto(null); } }, [acik, parca]);
  const degis = (alan, v) => setF((x) => ({ ...x, [alan]: v }));
  const cevir = (alan, k) => degis(alan, f[alan].includes(k) ? f[alan].filter((x) => x !== k) : [...f[alan], k]);

  const fotoAl = async (kamera) => {
    try {
      if (kamera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        Alert.alert('Kamera izni gerekli', 'Telefon ayarlarından Hayri için kamera iznini açabilirsin.');
        return;
      }
      const ayar = { mediaTypes: ['images'], allowsEditing: true, quality: 0.5 };
      const r = kamera ? await ImagePicker.launchCameraAsync(ayar) : await ImagePicker.launchImageLibraryAsync(ayar);
      if (!r.canceled) setYeniFoto(r.assets[0].uri);
    } catch (e) { Alert.alert('Fotoğraf alınamadı', String(e?.message || e)); }
  };
  const kaydet = async () => {
    if (mesgul) return;
    setMesgul(true);
    let foto = '';
    try {
      if (yeniFoto) {
        foto = yeniId() + '.jpg';
        await new File(yeniFoto).copy(dosya(foto));
      }
      await onKaydet({ ...f, ad: f.ad.trim(), id: f.id || yeniId(), foto: foto || f.foto });
      if (foto && f.foto) await dosyaSil(f.foto);
      onKapat();
    } catch (e) {
      await dosyaSil(foto);
      Alert.alert('Kaydedilemedi', String(e?.message || e));
    } finally { setMesgul(false); }
  };
  const sil = () => Alert.alert('Bu kıyafet silinsin mi?', 'Geri alınamaz.', [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: async () => { try { await onSil(f); onKapat(); } catch (e) { Alert.alert('Silinemedi', String(e?.message || e)); } } },
  ]);

  return (
    <Modal visible={acik} animationType="slide" onRequestClose={onKapat}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
              <Text style={s.baslik2}>{parca ? 'Kıyafeti düzenle' : 'Kıyafet ekle'}</Text>
              {yeniFoto
                ? <Image source={{ uri: yeniFoto }} style={s.onizleme} resizeMode="contain" />
                : <Gorsel parca={f} style={s.onizleme} />}
              <View style={s.sira}>
                <Dugme yazi="Fotoğraf çek" tur="cizgili" style={{ flex: 1 }} onPress={() => fotoAl(true)} />
                <Dugme yazi="Galeriden seç" tur="cizgili" style={{ flex: 1 }} onPress={() => fotoAl(false)} />
              </View>
              <Text style={s.etiket}>Adı</Text>
              <TextInput style={s.girdi} value={f.ad} onChangeText={(v) => degis('ad', v)} maxLength={60} placeholder="Örneğin: mavi gömlek" placeholderTextColor={C.soft} />
              <Text style={s.etiket}>Kategori</Text>
              <Secenekler liste={CAT} degerler={[f.kat]} onSec={(k) => degis('kat', k)} />
              <Text style={s.etiket}>Renk</Text>
              <Secenekler liste={COL} degerler={[f.renk]} onSec={(k) => degis('renk', k)} />
              <Text style={s.etiket}>Mevsim (boşsa hepsi)</Text>
              <Secenekler liste={SEA} degerler={f.mevsim} onSec={(k) => cevir('mevsim', k)} />
              <Text style={s.etiket}>Tarz (boşsa hepsi)</Text>
              <Secenekler liste={STY} degerler={f.tarz} onSec={(k) => cevir('tarz', k)} />
              <View style={s.sira}>
                <Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Kaydet'} disabled={mesgul} style={{ flex: 1 }} onPress={kaydet} />
                {parca && <Dugme yazi="Sil" tur="cizgili" disabled={mesgul} onPress={sil} />}
                <Dugme yazi="Vazgeç" tur="cizgili" disabled={mesgul} onPress={onKapat} />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

function Dolap() {
  const [veri, setVeri] = useState(null); // {items, fits}
  const [hata, setHata] = useState('');
  const son = useRef(null);
  const [sekme, setSekme] = useState('kombin');
  const [form, setForm] = useState({ acik: false, parca: null });
  const [mevsim, setMevsim] = useState(buMevsim());
  const [tarz, setTarz] = useState('');
  const [simdi, setSimdi] = useState({});
  const [sabit, setSabit] = useState([]);
  const [not, setNot] = useState('');
  const [ara, setAra] = useState('');
  const [kat, setKat] = useState('');
  const [rnk, setRnk] = useState('');

  const yukle = async () => {
    setHata('');
    try {
      const v = JSON.parse((await AsyncStorage.getItem(ANAHTAR)) || '{"items":[],"fits":[]}');
      son.current = v; setVeri(v); oner(v.items, buMevsim(), '', {}, []);
    } catch { setHata('Dolabın açılamadı. Kayıtların silinmedi.'); }
  };
  useEffect(() => { yukle(); }, []);

  const yaz = async (v) => { await AsyncStorage.setItem(ANAHTAR, JSON.stringify(v)); son.current = v; setVeri(v); };

  function oner(items = son.current.items, m = mevsim, t = tarz, o = simdi, sb = sabit) {
    const y = kombinOner(items, { mevsim: m, tarz: t, simdi: o, sabit: sb });
    if (y) { setSimdi(y); setNot(uyum(Object.values(y))[1] + (sb.length ? '' : ' Bir parçaya dokunursan sabitlenir.')); }
    else setNot(items.length ? 'Bu seçim için yeterli parça yok. Bir üst ve bir alt ya da bir elbise gerekiyor.' : 'Dolabın boş. Bir üst ve bir alt ekleyince kombin önermeye başlarım.');
  }
  const esitle = (items) => {
    const o = {};
    for (const k in simdi) { const p = items.find((i) => i.id === simdi[k].id); if (p?.kat === k) o[k] = p; }
    const sb = sabit.filter((k) => o[k]);
    setSimdi(o); setSabit(sb);
    if (!Object.keys(o).length) oner(items, mevsim, tarz, {}, []);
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
    try { await yaz({ ...v, fits: [{ id: yeniId(), items: ids }, ...v.fits] }); setNot('Kaydedildi, Kayıtlı sekmesinde.'); } catch { setNot('Kombin kaydedilemedi, tekrar dene.'); }
  };
  const kombinSil = (f) => Alert.alert('Bu kombin silinsin mi?', 'Kıyafetlerin dolapta kalır.', [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: () => yaz({ ...son.current, fits: son.current.fits.filter((x) => x.id !== f.id) }).catch(() => Alert.alert('Silinemedi', 'Tekrar dene.')) },
  ]);
  const bas = (k) => setSabit((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));

  if (!veri) return (
    <SafeAreaView style={[s.ekran, { justifyContent: 'center', padding: 24, gap: 16 }]}>
      <Text style={{ color: C.acik, fontSize: 18 }}>{hata || 'Dolap açılıyor…'}</Text>
      {!!hata && <Dugme yazi="Tekrar dene" tur="pembe" onPress={yukle} />}
    </SafeAreaView>
  );

  const { items, fits } = veri;
  const dolu = Object.keys(simdi).length > 0;
  const goster = (k) => !dolu || simdi[k];
  const q = ara.trim().toLocaleLowerCase('tr');
  const liste = items.filter((i) => (!kat || i.kat === kat) && (!rnk || i.renk === rnk) && adi(i).toLocaleLowerCase('tr').includes(q));
  const ortak = { simdi, sabit, onBas: bas };

  return (
    <SafeAreaView style={s.ekran} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />
      <View style={s.ust}>
        <Text accessibilityRole="header" style={s.baslik}>Hayri</Text>
        <Dugme yazi="Kıyafet ekle" tur="pembe" onPress={() => setForm({ acik: true, parca: null })} />
      </View>

      {sekme === 'kombin' && (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <View style={s.dolap}>
            <View style={s.aski}>
              <View style={s.boru} />
              {(simdi.elbise ? ['dis', 'elbise'] : ['dis', 'ust', 'alt']).filter((k) => k !== 'dis' || goster(k)).map((k) => <Yuva key={k} k={k} asili {...ortak} />)}
            </View>
            <View style={s.raf}>{['ayakkabi', 'canta', 'aksesuar'].filter(goster).map((k) => <Yuva key={k} k={k} {...ortak} />)}</View>
          </View>
          <Text style={s.not}>{not}</Text>
          <View style={s.sira}>
            <Dugme yazi="Kombin öner" tur="pembe" style={{ flex: 1 }} onPress={() => oner()} />
            <Dugme yazi="Kombini kaydet" tur="koyu" style={{ flex: 1 }} disabled={!dolu} onPress={kombinKaydet} />
          </View>
          <Secenekler yatay liste={{ '': 'Her mevsim', ...SEA }} degerler={[mevsim]} onSec={(k) => { setMevsim(k); oner(items, k, tarz); }} />
          <Secenekler yatay liste={{ '': 'Her tarz', ...STY }} degerler={[tarz]} onSec={(k) => { setTarz(k); oner(items, mevsim, k); }} />
        </ScrollView>
      )}

      {sekme === 'dolap' && (
        <ScrollView style={s.acikAlan} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
          <TextInput style={s.girdi} value={ara} onChangeText={setAra} placeholder="Kıyafet ara" placeholderTextColor={C.soft} accessibilityLabel="Kıyafet ara" />
          <Secenekler yatay liste={{ '': 'Hepsi', ...CAT }} degerler={[kat]} onSec={setKat} />
          <Secenekler yatay liste={{ '': 'Tüm renkler', ...COL }} degerler={[rnk]} onSec={setRnk} />
          <View style={s.izgara}>
            {liste.map((i) => (
              <Pressable key={i.id} accessibilityRole="button" style={s.kart} onPress={() => setForm({ acik: true, parca: i })}>
                <Gorsel parca={i} style={{ height: 170, borderRadius: 0, backgroundColor: '#fff1f3' }} />
                <Text style={s.kartAd}>{adi(i)}</Text>
                <Text style={s.kartAlt}>{CAT[i.kat]}, {renk(i)[0].toLocaleLowerCase('tr')}</Text>
              </Pressable>
            ))}
          </View>
          {!liste.length && <Text style={s.bos}>{items.length ? 'Eşleşen kıyafet yok. Filtreleri değiştirip tekrar bak.' : 'Dolabın boş. "Kıyafet ekle"ye dokunup ilk parçanı ekle.'}</Text>}
        </ScrollView>
      )}

      {sekme === 'kayitli' && (
        <ScrollView style={s.acikAlan} contentContainerStyle={{ padding: 16, gap: 12 }}>
          {fits.map((f) => {
            const a = f.items.map((x) => items.find((i) => i.id === x)).filter(Boolean);
            return (
              <View key={f.id} style={[s.kart, { width: '100%', padding: 12, gap: 10 }]}>
                <View style={s.sira}>{a.map((i) => <Gorsel key={i.id} parca={i} style={{ flex: 1, height: 100 }} />)}</View>
                <View style={s.sira}>
                  <Dugme yazi="Dolapta göster" style={{ flex: 1 }} onPress={() => { setSimdi(Object.fromEntries(a.map((i) => [i.kat, i]))); setSabit([]); setNot('Kayıtlı kombinin dolapta.'); setSekme('kombin'); }} />
                  <Dugme yazi="Sil" tur="cizgili" onPress={() => kombinSil(f)} />
                </View>
              </View>
            );
          })}
          {!fits.length && <Text style={s.bos}>Kayıtlı kombin yok. Beğendiğin öneride "Kombini kaydet"e dokun.</Text>}
        </ScrollView>
      )}

      <SafeAreaView edges={['bottom']} style={s.sekmeler}>
        {[['kombin', 'Kombin'], ['dolap', 'Kıyafetler'], ['kayitli', 'Kayıtlı']].map(([k, v]) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: sekme === k }} onPress={() => setSekme(k)} style={[s.sekme, sekme === k && { borderTopColor: C.pembe }]}>
            <Text style={{ color: sekme === k ? '#fff' : '#e3aab6', fontWeight: '600', fontSize: 15 }}>{v}</Text>
          </Pressable>
        ))}
      </SafeAreaView>
      <Form acik={form.acik} parca={form.parca} onKapat={() => setForm((x) => ({ ...x, acik: false }))} onKaydet={parcaKaydet} onSil={parcaSil} />
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Dolap /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: C.bordo },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  baslik: { color: C.acik, fontSize: 34, fontWeight: '700' },
  baslik2: { color: C.ink, fontSize: 26, fontWeight: '700' },
  acikAlan: { flex: 1, backgroundColor: C.bg },
  dugme: { minHeight: 48, borderRadius: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  dugmeYazi: { fontSize: 16, fontWeight: '600' },
  dolu: { backgroundColor: C.mavi }, doluYazi: { color: '#fff' },
  pembe: { backgroundColor: C.pembe }, pembeYazi: { color: '#4a0c1d' },
  koyu: { borderWidth: 2, borderColor: C.pembe }, koyuYazi: { color: C.acik },
  cizgili: { borderWidth: 2, borderColor: C.cizgi }, cizgiliYazi: { color: C.ink },
  sira: { flexDirection: 'row', gap: 10 },
  cipler: { flexDirection: 'row', gap: 8 },
  cip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 16, borderRadius: 99, borderWidth: 2, borderColor: C.cizgi, backgroundColor: '#fff' },
  cipSecili: { backgroundColor: C.ink, borderColor: C.pembe },
  cipYazi: { fontSize: 15, fontWeight: '600', color: C.ink },
  nokta: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: C.cizgi },
  dolap: { borderWidth: 10, borderBottomWidth: 16, borderColor: C.cerceve, borderRadius: 14, backgroundColor: C.ic, overflow: 'hidden' },
  aski: { flexDirection: 'row', justifyContent: 'center', gap: 10, padding: 12 },
  boru: { position: 'absolute', left: 0, right: 0, top: 16, height: 7, backgroundColor: '#e2bcc5' },
  raf: { flexDirection: 'row', justifyContent: 'center', gap: 10, padding: 10, borderTopWidth: 8, borderColor: C.cerceve, minHeight: 116 },
  yuva: { flex: 1, maxWidth: 190 },
  yuvaYazi: { color: C.acik, fontSize: 13, textAlign: 'center', marginTop: 6 },
  gorsel: { borderRadius: 8, overflow: 'hidden' },
  sabit: { borderWidth: 4, borderColor: C.pembe },
  not: { color: C.acik, fontSize: 16, lineHeight: 23 },
  etiket: { color: C.ink, fontSize: 16, fontWeight: '600' },
  girdi: { minHeight: 48, borderWidth: 2, borderColor: C.cizgi, borderRadius: 12, paddingHorizontal: 12, fontSize: 16, color: C.ink, backgroundColor: '#fff' },
  onizleme: { width: '100%', height: 220, backgroundColor: '#fff', borderRadius: 14 },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  kart: { width: '48%', backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden' },
  kartAd: { color: C.ink, fontSize: 16, fontWeight: '700', paddingHorizontal: 12, paddingTop: 10 },
  kartAlt: { color: C.soft, fontSize: 13, paddingHorizontal: 12, paddingBottom: 12 },
  bos: { color: C.ink, fontSize: 17, lineHeight: 25, paddingVertical: 20 },
  sekmeler: { flexDirection: 'row', backgroundColor: C.bordo },
  sekme: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', borderTopWidth: 4, borderTopColor: 'transparent' },
});
