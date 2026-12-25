package expo.modules.arkaplan

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.nio.FloatBuffer
import java.util.concurrent.Executors

class ArkaPlanModule : Module() {
  private val sira = Executors.newSingleThreadExecutor()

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
