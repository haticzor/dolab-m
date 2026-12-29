# Hayri: kurulum

## 0. En kolay yol: APK'yı GitHub'da derlet (bilgisayara kurulum gerekmez)

1. https://github.com adresinde ücretsiz hesap aç ve `hayri` adında **özel (private)** bir depo oluştur.
2. Bu paketteki dosyaları depoya yükle: `App.js`, `kombin.js`, `oturt.js`, `sac.js`, `yuz.js`, `sekil.js`, `tema.js`, `yedek.js`, `hava.js`, `gunluk.js`, `karne.js`, `susler.js`, `yorum.js`, `bavul.js`, `app.json` ile `assets` ve `modules` klasörleri.
3. **Add file > Create new file** de, dosya adına `.github/workflows/apk.yml` yaz, paketteki aynı dosyanın içeriğini yapıştırıp kaydet.
4. **Actions** sekmesinde derleme başlar. Bitince **Releases** bölümünde `Hayri.apk` görünür. Android telefonunda indirip aç.

## 1. Bilgisayarla dene (ücretsiz)

1. Bilgisayarına Node.js'in LTS sürümünü kur: https://nodejs.org
2. Telefonuna mağazadan **Expo Go** uygulamasını kur.
3. Terminalde (Windows'ta PowerShell) sırayla çalıştır:

   ```
   npx create-expo-app@latest hayri --template blank
   cd hayri
   npx expo install expo-image-picker expo-file-system @react-native-async-storage/async-storage react-native-safe-area-context react-native-svg expo-splash-screen expo-document-picker expo-sharing expo-speech react-native-view-shot expo-font @expo-google-fonts/fredoka
   ```

4. Bu paketteki `App.js`, `kombin.js`, `oturt.js`, `sac.js`, `yuz.js`, `sekil.js`, `tema.js`, `yedek.js`, `hava.js`, `gunluk.js`, `karne.js`, `susler.js`, `yorum.js`, `bavul.js`, `app.json` dosyalarını, `assets` ve `modules` klasörlerini `hayri` klasörüne kopyala. Aynı adlı dosyaların üzerine yaz.
5. `npx expo start` yaz. Çıkan QR kodu iPhone'da Kamera, Android'de Expo Go ile okut. Telefon ve bilgisayar aynı Wi-Fi ağında olmalı.

Expo Go'da arka plan silme çalışmaz, o özellik yalnızca APK'da var. Bu aşamada bilgisayarın açık kalmalı. Expo Go'da eklediğin kıyafetler 2. adımdaki uygulamaya geçmez, bu yüzden denemeyi birkaç parçayla yap.

## 2. Telefonuna kalıcı kur

Mağazada yayınlayacaksan `app.json` içindeki iki `com.hayri.dolap` değerini kendine özgü bir adla değiştir. https://expo.dev adresinde ücretsiz hesap aç.

**Android** (mağaza hesabı gerekmez):

```
npx eas-cli@latest login
npx eas-cli@latest build:configure
```

Oluşan `eas.json` dosyasında `preview` bölümüne `"android": { "buildType": "apk" }` ekle, sonra:

```
npx eas-cli@latest build -p android --profile preview
```

Verdiği linki telefonda açıp uygulamayı kur.

**iPhone**: Ücretli Apple Developer hesabı gerekir. Hesabın varsa:

```
npx eas-cli@latest build -p ios --profile production
npx eas-cli@latest submit -p ios
```

Uygulama TestFlight'a gider, oradan telefonuna kurarsın.

## Bilmen gerekenler

- Kıyafetler ve fotoğraflar yalnızca telefonunda durur. Uygulamayı silersen onlar da silinir.
- Web'deki dolabına eklediğin kıyafetler buraya kendiliğinden gelmez.
- Hata görürsen kırmızı ekranın görüntüsünü Claude'a gönder.
