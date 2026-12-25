package expo.modules.arkaplan

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Matrix
import android.media.ExifInterface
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

    // Önce Google ML Kit'i dener; olmazsa düz zeminler için kendi yöntemini kullanır.
    // Sonuç: { uri, yontem: "mlkit" | "yedek", hata }
    AsyncFunction("sil") { uri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("ERR_CTX", "Uygulama hazır değil", null)
        return@AsyncFunction
      }
      val yedekle = { mlHata: String ->
        is_.execute {
          try {
            val b = yukle(ctx, uri)
            val sonuc = kirp(zeminSil(b))
            if (sonuc == null) promise.reject("ERR_BOS", "Fotoğrafta kıyafet bulunamadı ($mlHata)", null)
            else promise.resolve(mapOf("uri" to kaydet(ctx, sonuc), "yontem" to "yedek", "hata" to mlHata))
          } catch (e: Throwable) {
            promise.reject("ERR_YEDEK", "$mlHata / ${e.javaClass.simpleName}: ${e.message}", e)
          }
        }
      }
      try {
        val goruntu = InputImage.fromBitmap(yukle(ctx, uri), 0)
        val ayirici = SubjectSegmentation.getClient(SubjectSegmenterOptions.Builder().enableForegroundBitmap().build())
        ayirici.process(goruntu)
          .addOnSuccessListener(is_) { s ->
            ayirici.close()
            val k = s.foregroundBitmap?.let { kirp(it) }
            if (k == null) yedekle("ML Kit kıyafet bulamadı")
            else try {
              promise.resolve(mapOf("uri" to kaydet(ctx, k), "yontem" to "mlkit", "hata" to ""))
            } catch (e: Throwable) { yedekle("${e.javaClass.simpleName}: ${e.message}") }
          }
          .addOnFailureListener(is_) { e ->
            ayirici.close()
            yedekle("${e.javaClass.simpleName}: ${e.message}")
          }
      } catch (e: Throwable) {
        yedekle("${e.javaClass.simpleName}: ${e.message}")
      }
    }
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

  // Kenarlardan başlayıp zemine benzeyen ve kenara bağlı pikselleri şeffaf yapar.
  private fun zeminSil(b: Bitmap): Bitmap {
    val w = b.width; val h = b.height; val n = w * h
    val px = IntArray(n); b.getPixels(px, 0, w, 0, 0, w, h)
    val kenar = ArrayList<Int>()
    for (x in 0 until w) { kenar.add(x); kenar.add((h - 1) * w + x) }
    for (y in 1 until h - 1) { kenar.add(y * w); kenar.add(y * w + w - 1) }
    fun kanal(s: Int) = kenar.map { (px[it] shr s) and 255 }.sorted()[kenar.size / 2]
    val zr = kanal(16); val zg = kanal(8); val zb = kanal(0)
    fun fark(c: Int, r: Int, g: Int, bl: Int): Int {
      val dr = ((c shr 16) and 255) - r; val dg = ((c shr 8) and 255) - g; val db = (c and 255) - bl
      return dr * dr + dg * dg + db * db
    }
    val sapma = kenar.map { fark(px[it], zr, zg, zb) }.sorted()[(kenar.size * 0.7).toInt()]
    val esik = maxOf(40 * 40, minOf(90 * 90, sapma * 3))
    val adim = 14 * 14
    val zemin = BooleanArray(n)
    val kuyruk = IntArray(n); var bas = 0; var son = 0
    for (i in kenar) if (!zemin[i] && fark(px[i], zr, zg, zb) < esik) { zemin[i] = true; kuyruk[son++] = i }
    while (bas < son) {
      val i = kuyruk[bas++]; val x = i % w; val y = i / w; val c = px[i]
      for (j in intArrayOf(if (x > 0) i - 1 else -1, if (x < w - 1) i + 1 else -1, if (y > 0) i - w else -1, if (y < h - 1) i + w else -1)) {
        if (j < 0 || zemin[j]) continue
        val d = px[j]
        if (fark(d, zr, zg, zb) < esik || fark(d, (c shr 16) and 255, (c shr 8) and 255, c and 255) < adim) { zemin[j] = true; kuyruk[son++] = j }
      }
    }
    // Kenarlarda bir piksellik yumuşatma
    for (i in 0 until n) {
      if (zemin[i]) px[i] = Color.TRANSPARENT
      else {
        val x = i % w; val y = i / w
        val komsu = (x > 0 && zemin[i - 1]) || (x < w - 1 && zemin[i + 1]) || (y > 0 && zemin[i - w]) || (y < h - 1 && zemin[i + w])
        if (komsu) px[i] = (px[i] and 0x00FFFFFF) or (0x99 shl 24)
      }
    }
    val o = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
    o.setPixels(px, 0, w, 0, 0, w, h)
    return o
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
