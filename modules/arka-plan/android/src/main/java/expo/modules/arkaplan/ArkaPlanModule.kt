package expo.modules.arkaplan

import android.graphics.Bitmap
import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Executors

class ArkaPlanModule : Module() {
  private val is_ = Executors.newSingleThreadExecutor()

  override fun definition() = ModuleDefinition {
    Name("ArkaPlan")

    // Fotoğrafın arka planını siler, kıyafeti kırpıp şeffaf PNG olarak kaydeder.
    AsyncFunction("sil") { uri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("ERR_CTX", "Uygulama hazır değil", null)
        return@AsyncFunction
      }
      try {
        val goruntu = InputImage.fromFilePath(ctx, Uri.parse(uri))
        val ayar = SubjectSegmenterOptions.Builder().enableForegroundBitmap().build()
        val ayirici = SubjectSegmentation.getClient(ayar)
        ayirici.process(goruntu)
          .addOnSuccessListener(is_) { sonuc ->
            try {
              val on = sonuc.foregroundBitmap
              val kirpik = if (on == null) null else kirp(on)
              if (kirpik == null) {
                promise.reject("ERR_BOS", "Fotoğrafta kıyafet bulunamadı", null)
              } else {
                val dosya = File(ctx.cacheDir, "arkaplan_" + System.currentTimeMillis() + ".png")
                FileOutputStream(dosya).use { kirpik.compress(Bitmap.CompressFormat.PNG, 100, it) }
                promise.resolve(Uri.fromFile(dosya).toString())
              }
            } catch (e: Exception) {
              promise.reject("ERR_KAYIT", e.message ?: "Fotoğraf kaydedilemedi", e)
            } finally {
              ayirici.close()
            }
          }
          .addOnFailureListener(is_) { e ->
            ayirici.close()
            promise.reject("ERR_AYIR", e.message ?: "Arka plan silinemedi", e)
          }
      } catch (e: Exception) {
        promise.reject("ERR_AC", e.message ?: "Fotoğraf açılamadı", e)
      }
    }
  }

  // Boş kenarları atar, en uzun kenarı 900 pikselle sınırlar. Hiç kıyafet yoksa null.
  private fun kirp(b: Bitmap): Bitmap? {
    val w = b.width
    val h = b.height
    val px = IntArray(w * h)
    b.getPixels(px, 0, w, 0, 0, w, h)
    var minX = w; var minY = h; var maxX = -1; var maxY = -1
    for (y in 0 until h) {
      val o = y * w
      for (x in 0 until w) {
        if ((px[o + x] ushr 24) > 24) {
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
    }
    if (maxX < 0 || (maxX - minX) < 8 || (maxY - minY) < 8) return null
    val c = Bitmap.createBitmap(b, minX, minY, maxX - minX + 1, maxY - minY + 1)
    val oran = 900f / maxOf(c.width, c.height)
    return if (oran >= 1f) c else Bitmap.createScaledBitmap(c, (c.width * oran).toInt().coerceAtLeast(1), (c.height * oran).toInt().coerceAtLeast(1), true)
  }
}
