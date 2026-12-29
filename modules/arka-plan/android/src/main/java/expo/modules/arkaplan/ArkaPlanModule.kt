package expo.modules.arkaplan

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import android.content.ContentValues
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.location.Geocoder
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.nio.FloatBuffer
import java.util.Locale
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

class ArkaPlanModule : Module() {
  private val sira = Executors.newSingleThreadExecutor()
  private val konumSira = Executors.newSingleThreadExecutor()

  override fun definition() = ModuleDefinition {
    Name("ArkaPlan")

    // Kıyafeti uygulamanın içindeki modelle ayırır; internet gerekmez.
    // Kırpılmış, arka planı şeffaf bir PNG'nin adresini döndürür.
    AsyncFunction("sil") { uri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("ERR_CTX", "Uygulama hazır değil", null)
        return@AsyncFunction
      }
      sira.execute {
        try {
          val b = yukle(ctx, uri)
          val w = b.width
          val h = b.height
          val px = IntArray(w * h)
          b.getPixels(px, 0, w, 0, 0, w, h)
          val maske = maskele(ctx, Kesici.girdi(px, w, h))
          val sonuc = if (Kesici.kes(maske, px, w, h)) {
            val o = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            o.setPixels(px, 0, w, 0, 0, w, h)
            kirp(o)
          } else null
          if (sonuc == null) promise.reject("ERR_BOS", "Fotoğrafta kıyafet bulunamadı", null)
          else promise.resolve(kaydet(ctx, sonuc))
        } catch (e: Throwable) {
          promise.reject("ERR_SIL", "${e.javaClass.simpleName}: ${e.message}", e)
        }
      }
    }

    // Yüzü bulur, arka planı siler ve mankenin yüzüne hizalar.
    // Sonuç: { uri, ten: "#rrggbb" ya da "" }. Yüz yoksa ERR_YUZ ile reddeder.
    AsyncFunction("yuz") { uri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("ERR_CTX", "Uygulama hazır değil", null)
        return@AsyncFunction
      }
      sira.execute {
        try {
          val b = yukle(ctx, uri)
          val w = b.width
          val h = b.height
          val px = IntArray(w * h)
          b.getPixels(px, 0, w, 0, 0, w, h)
          val y = Yuz.bul(yuzAra(ctx, Yuz.girdi(px, w, h)), w, h)
          if (y == null) {
            promise.reject("ERR_YUZ", "Yüz bulunamadı", null)
          } else {
            val ten = Yuz.ten(px, w, h, y)
            // Arka planı önceden silinmiş fotoğrafta saydamlık zaten var
            if (px.none { (it ushr 24) == 0 }) {
              val yedek = px.copyOf()
              if (!Kesici.kes(maskele(ctx, Kesici.girdi(px, w, h)), px, w, h)) yedek.copyInto(px)
            }
            val o = Bitmap.createBitmap(Yuz.S, Yuz.S, Bitmap.Config.ARGB_8888)
            o.setPixels(Yuz.hizala(px, w, h, y), 0, Yuz.S, 0, 0, Yuz.S, Yuz.S)
            promise.resolve(mapOf("uri" to kaydet(ctx, o), "ten" to if (ten < 0) "" else String.format("#%06x", ten)))
          }
        } catch (e: Throwable) {
          promise.reject("ERR_HIZA", "${e.javaClass.simpleName}: ${e.message}", e)
        }
      }
    }

    // Hizalanmış yüzden çizim için özellikleri ölçer (Olcum.olc dizisi).
    AsyncFunction("ozellik") { uri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("ERR_CTX", "Uygulama hazır değil", null)
        return@AsyncFunction
      }
      sira.execute {
        try {
          val s = Yuz.S
          val b = ctx.contentResolver.openInputStream(Uri.parse(uri)).use {
            BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inPreferredConfig = Bitmap.Config.ARGB_8888; inScaled = false })
          } ?: throw IllegalStateException("Fotoğraf okunamadı")
          if (b.width != s || b.height != s) throw IllegalStateException("Yüz hizalı değil")
          val px = IntArray(s * s)
          b.getPixels(px, 0, s, 0, 0, s, s)
          val y = Yuz.bul(yuzAra(ctx, Yuz.girdi(px, s, s)), s, s)
          val ten = if (y == null) -1 else Yuz.ten(px, s, s, y)
          if (y == null || ten < 0) promise.reject("ERR_YUZ", "Yüz bulunamadı", null)
          else promise.resolve(Olcum.olc(px, y, ten).toList())
        } catch (e: Throwable) {
          promise.reject("ERR_OZELLIK", "${e.javaClass.simpleName}: ${e.message}", e)
        }
      }
    }

    // Yedek zip'ini hazırlar. Sonuç: { uri, foto: yazılan fotoğraf sayısı, boyut: bayt }
    AsyncFunction("yedekHazirla") { dosyaAdi: String, json: String, adlar: List<String>, uriler: List<String>, promise: Promise ->
      yedekIsi(promise) { ctx ->
        val klasor = File(ctx.cacheDir, "yedek")
        klasor.deleteRecursively()
        klasor.mkdirs()
        val f = File(klasor, File(dosyaAdi).name)
        val fotolar = LinkedHashMap<String, Yedek.Kaynak>()
        adlar.zip(uriler).forEach { (ad, u) -> fotolar[ad] = Yedek.Kaynak { ctx.contentResolver.openInputStream(Uri.parse(u)) } }
        val n = Yedek.yaz(FileOutputStream(f), json, fotolar)
        mapOf("uri" to Uri.fromFile(f).toString(), "foto" to n, "boyut" to f.length().toDouble())
      }
    }

    // Hazır yedeği İndirilenler/Hayri klasörüne koyar. Android 10'dan eskide false döner.
    AsyncFunction("indirilenlere") { uri: String, dosyaAdi: String, promise: Promise ->
      yedekIsi(promise) { ctx ->
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) false
        else {
          val r = ctx.contentResolver
          val v = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, dosyaAdi)
            put(MediaStore.MediaColumns.MIME_TYPE, "application/zip")
            put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Hayri")
            put(MediaStore.MediaColumns.IS_PENDING, 1)
          }
          val hedef = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v) ?: throw IllegalStateException("Dosya oluşturulamadı")
          try {
            val o = r.openOutputStream(hedef) ?: throw IllegalStateException("Dosya açılamadı")
            o.use { c -> r.openInputStream(Uri.parse(uri))!!.use { it.copyTo(c) } }
            r.update(hedef, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null)
          } catch (e: Throwable) {
            r.delete(hedef, null, null)
            throw e
          }
          true
        }
      }
    }

    // Yedeğin içindeki bilgileri okur; Hayri yedeği değilse boş metin.
    AsyncFunction("yedekOku") { uri: String, promise: Promise ->
      yedekIsi(promise) { ctx -> Yedek.oku(ctx.contentResolver.openInputStream(Uri.parse(uri))!!) ?: "" }
    }

    // İstenen fotoğrafları uygulamanın klasörüne çıkarır, bulunanların adlarını döndürür.
    AsyncFunction("yedekCikar") { uri: String, klasor: String, adlar: List<String>, promise: Promise ->
      yedekIsi(promise) { ctx ->
        Yedek.cikar(ctx.contentResolver.openInputStream(Uri.parse(uri))!!, File(Uri.parse(klasor).path!!), adlar.toSet())
      }
    }

    // Yaklaşık konum: { lat, lon, ad }. İzni JS ister. Fotoğraf işlerini bekletmesin diye ayrı sırada çalışır.
    AsyncFunction("konum") { promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("ERR_CTX", "Uygulama hazır değil", null)
        return@AsyncFunction
      }
      konumSira.execute {
        try {
          val k = konumBul(ctx)
          promise.resolve(mapOf("lat" to k.latitude, "lon" to k.longitude, "ad" to yerAdi(ctx, k)))
        } catch (e: Throwable) {
          promise.reject("ERR_KONUM", e.message ?: "Konum bulunamadı", e)
        }
      }
    }

    // Kesilmiş kıyafetin gövde ölçüsü: { oran: en/boy, satir: 40 yükseklikte genişlik }
    AsyncFunction("olc") { uri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("ERR_CTX", "Uygulama hazır değil", null)
        return@AsyncFunction
      }
      sira.execute {
        try {
          val b = ctx.contentResolver.openInputStream(Uri.parse(uri)).use {
            BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = 2 })
          } ?: throw IllegalStateException("Fotoğraf okunamadı")
          val px = IntArray(b.width * b.height)
          b.getPixels(px, 0, b.width, 0, 0, b.width, b.height)
          promise.resolve(mapOf("oran" to b.width.toDouble() / b.height, "satir" to Kesici.olc(px, b.width, b.height).toList()))
        } catch (e: Throwable) {
          promise.reject("ERR_OLC", "${e.javaClass.simpleName}: ${e.message}", e)
        }
      }
    }
  }

  private fun maskele(ctx: Context, girdi: FloatArray): FloatArray {
    val env = OrtEnvironment.getEnvironment()
    val n = Kesici.N.toLong()
    // Oturum her seferinde kapatılır: model bellekte 100 MB'tan fazla yer tutabilir
    OrtSession.SessionOptions().use { ayar ->
      ayar.setIntraOpNumThreads(Runtime.getRuntime().availableProcessors().coerceIn(1, 4))
      env.createSession(modelDosyasi(ctx).absolutePath, ayar).use { oturum ->
        OnnxTensor.createTensor(env, FloatBuffer.wrap(girdi), longArrayOf(1, 3, n, n)).use { t ->
          oturum.run(mapOf(oturum.inputNames.first() to t)).use { r ->
            val o = FloatArray(Kesici.N * Kesici.N)
            (r.get(0) as OnnxTensor).floatBuffer.get(o)
            return o
          }
        }
      }
    }
  }

  @SuppressLint("MissingPermission")
  private fun konumBul(ctx: Context): Location {
    val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
    val kaynaklar = lm.getProviders(true).filter { it != LocationManager.GPS_PROVIDER } // GPS tam konum izni ister
    val simdi = System.currentTimeMillis()
    val son = kaynaklar.mapNotNull { try { lm.getLastKnownLocation(it) } catch (e: SecurityException) { null } }.maxByOrNull { it.time }
    if (son != null && simdi - son.time < 30 * 60_000L) return son
    val etkin = kaynaklar.filter { it != LocationManager.PASSIVE_PROVIDER }
    if (etkin.isEmpty()) return son?.takeIf { simdi - it.time < 24 * 3600_000L } ?: throw IllegalStateException("Telefonunun konumu kapalı")

    val bulunan = AtomicReference<Location?>(null)
    val bekle = CountDownLatch(1)
    val dinle = object : LocationListener {
      override fun onLocationChanged(l: Location) { if (bulunan.compareAndSet(null, l)) bekle.countDown() }
      // Eski Android sürümleri bu yöntemleri çağırır
      override fun onProviderEnabled(provider: String) {}
      override fun onProviderDisabled(provider: String) {}
      @Deprecated("Eski Android için")
      override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
    }
    val ana = Handler(Looper.getMainLooper())
    val hata = AtomicReference<Throwable?>(null)
    ana.post {
      for (k in etkin) try { lm.requestLocationUpdates(k, 0L, 0f, dinle, Looper.getMainLooper()) } catch (e: Throwable) { hata.set(e) }
    }
    try { bekle.await(15, TimeUnit.SECONDS) } finally { ana.post { lm.removeUpdates(dinle) } }
    return bulunan.get() ?: son?.takeIf { simdi - it.time < 24 * 3600_000L } ?: throw IllegalStateException("Konum bulunamadı", hata.get())
  }

  // İlçe ya da şehir adı; telefon bulamazsa boş
  @Suppress("DEPRECATION")
  private fun yerAdi(ctx: Context, k: Location): String = try {
    val a = if (Geocoder.isPresent()) Geocoder(ctx, Locale("tr", "TR")).getFromLocation(k.latitude, k.longitude, 1)?.firstOrNull() else null
    a?.subAdminArea ?: a?.locality ?: a?.adminArea ?: ""
  } catch (e: Throwable) { "" }

  private fun yedekIsi(promise: Promise, is2: (Context) -> Any) {
    val ctx = appContext.reactContext
    if (ctx == null) {
      promise.reject("ERR_CTX", "Uygulama hazır değil", null)
      return
    }
    sira.execute {
      try {
        promise.resolve(is2(ctx))
      } catch (e: Throwable) {
        promise.reject("ERR_YEDEK", e.message ?: e.javaClass.simpleName, e)
      }
    }
  }

  private fun yuzAra(ctx: Context, girdi: FloatArray): Map<String, FloatArray> {
    val env = OrtEnvironment.getEnvironment()
    val model = ctx.assets.open("yunet.onnx").use { it.readBytes() }
    val n = Yuz.N.toLong()
    val sonuc = HashMap<String, FloatArray>()
    env.createSession(model).use { oturum ->
      OnnxTensor.createTensor(env, FloatBuffer.wrap(girdi), longArrayOf(1, 3, n, n)).use { t ->
        oturum.run(mapOf(oturum.inputNames.first() to t)).use { r ->
          for (e in r) {
            val f = (e.value as OnnxTensor).floatBuffer
            sonuc[e.key] = FloatArray(f.remaining()).also { f.get(it) }
          }
        }
      }
    }
    return sonuc
  }

  // Modeli ilk kullanımda uygulamanın kendi klasörüne açar.
  private fun modelDosyasi(ctx: Context): File {
    val f = File(ctx.noBackupFilesDir, "silueta-v1.onnx")
    if (!f.exists()) {
      val gecici = File(f.path + ".tmp")
      ctx.assets.open("silueta.onnx").use { i -> FileOutputStream(gecici).use { i.copyTo(it) } }
      if (!gecici.renameTo(f)) throw IllegalStateException("Model kaydedilemedi")
    }
    return f
  }

  // Fotoğrafı en uzun kenarı ~1000 piksel olacak şekilde, doğru yönde açar.
  private fun yukle(ctx: Context, uri: String): Bitmap {
    val u = Uri.parse(uri)
    val r = ctx.contentResolver
    val sinir = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    r.openInputStream(u).use { BitmapFactory.decodeStream(it, null, sinir) }
    var ornek = 1
    while (maxOf(sinir.outWidth, sinir.outHeight) / (ornek * 2) >= 1000) ornek *= 2
    val b = r.openInputStream(u).use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = ornek; inPreferredConfig = Bitmap.Config.ARGB_8888 }) }
      ?: throw IllegalStateException("Fotoğraf okunamadı")
    val yon = try {
      r.openInputStream(u).use { ExifInterface(it!!).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL) }
    } catch (e: Throwable) { ExifInterface.ORIENTATION_NORMAL }
    val aci = when (yon) { ExifInterface.ORIENTATION_ROTATE_90 -> 90f; ExifInterface.ORIENTATION_ROTATE_180 -> 180f; ExifInterface.ORIENTATION_ROTATE_270 -> 270f; else -> 0f }
    var c = if (aci == 0f) b else Bitmap.createBitmap(b, 0, 0, b.width, b.height, Matrix().apply { postRotate(aci) }, true)
    val oran = 1000f / maxOf(c.width, c.height)
    if (oran < 1f) c = Bitmap.createScaledBitmap(c, (c.width * oran).toInt().coerceAtLeast(1), (c.height * oran).toInt().coerceAtLeast(1), true)
    return if (c.config == Bitmap.Config.ARGB_8888 && c.isMutable) c else c.copy(Bitmap.Config.ARGB_8888, true)
  }

  private fun kaydet(ctx: Context, b: Bitmap): String {
    val f = File(ctx.cacheDir, "arkaplan_" + System.currentTimeMillis() + ".png")
    FileOutputStream(f).use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
    return Uri.fromFile(f).toString()
  }

  // Boş kenarları atar. Kıyafet çok küçükse ya da yoksa null.
  private fun kirp(b: Bitmap): Bitmap? {
    val w = b.width; val h = b.height
    val px = IntArray(w * h); b.getPixels(px, 0, w, 0, 0, w, h)
    var minX = w; var minY = h; var maxX = -1; var maxY = -1; var dolu = 0
    for (y in 0 until h) {
      val o = y * w
      for (x in 0 until w) {
        if ((px[o + x] ushr 24) > 24) {
          dolu++
          if (x < minX) minX = x; if (x > maxX) maxX = x
          if (y < minY) minY = y; if (y > maxY) maxY = y
        }
      }
    }
    if (maxX < 0 || dolu < w * h / 50 || (maxX - minX) < 16 || (maxY - minY) < 16) return null
    return Bitmap.createBitmap(b, minX, minY, maxX - minX + 1, maxY - minY + 1)
  }
}
