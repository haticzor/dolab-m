package expo.modules.arkaplan;

import java.util.Map;

/** Yüzü bulup mankenin yüzüne göre hizalayan saf hesap kısmı. Android'e bağlı değildir. */
public final class Yuz {
  public static final int N = 640;
  /** Çıktı karesi: 100 çizim birimi. Gözlerin ortası (50, 42) birimde durur. */
  public static final int S = 900;
  private Yuz() {}

  /** Fotoğrafı sol üste yaslayıp YuNet girdisine çevirir (BGR, 0-255). */
  public static float[] girdi(int[] px, int w, int h) {
    float[] o = new float[3 * N * N];
    float k = Math.max(w, h) / (float) N;
    for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) {
      int c = ornek(px, w, h, (x + .5f) * k - .5f, (y + .5f) * k - .5f);
      int i = y * N + x;
      o[i] = c & 255; o[N * N + i] = (c >> 8) & 255; o[2 * N * N + i] = (c >> 16) & 255;
    }
    return o;
  }

  /**
   * Model çıktısından en belirgin yüzü seçer. Sonuç fotoğraf pikselinde:
   * {sol göz x,y, sağ göz x,y (fotoğrafta soldan sağa), burun x,y, ağız sol x,y, ağız sağ x,y, puan}; yoksa null.
   */
  public static float[] bul(Map<String, float[]> c, int w, int h) {
    float k = Math.max(w, h) / (float) N, enIyi = 0;
    float[] o = null;
    for (int st : new int[] {8, 16, 32}) {
      int n = N / st;
      float[] cls = c.get("cls_" + st), obj = c.get("obj_" + st), box = c.get("bbox_" + st), kps = c.get("kps_" + st);
      for (int i = 0; i < n * n; i++) {
        float p = (float) Math.sqrt(Math.max(0, Math.min(1, cls[i])) * Math.max(0, Math.min(1, obj[i])));
        if (p < .6f) continue;
        float en = (float) Math.exp(box[i * 4 + 2]) * st, puan = p * (float) Math.sqrt(en); // büyük yüz öncelikli
        if (puan <= enIyi) continue;
        enIyi = puan;
        o = new float[11];
        for (int j = 0; j < 5; j++) {
          o[j * 2] = (kps[i * 10 + j * 2] + i % n) * st * k;
          o[j * 2 + 1] = (kps[i * 10 + j * 2 + 1] + i / n) * st * k;
        }
        o[10] = p;
      }
    }
    return o;
  }

  /** Gözler yatay, yüz mankenin yüzü boyunda olacak şekilde S x S kareye yerleştirir. */
  public static int[] hizala(int[] px, int w, int h, float[] y) {
    float gx = (y[0] + y[2]) / 2, gy = (y[1] + y[3]) / 2, ax = (y[6] + y[8]) / 2, ay = (y[7] + y[9]) / 2;
    float goz = (float) Math.hypot(y[2] - y[0], y[3] - y[1]), agiz = (float) Math.hypot(ax - gx, ay - gy);
    // Mankende göz arası ~15.5, göz-ağız ~14 birim
    float birim = (goz / 15.5f + agiz / 14f) / 2;
    double aci = Math.atan2(y[3] - y[1], y[2] - y[0]);
    float cos = (float) Math.cos(aci), sin = (float) Math.sin(aci), adim = birim * 100f / S;
    // Yatayda göz ile ağzın ortasını merkeze al
    float yan = ((ax - gx) * cos + (ay - gy) * sin) / 2;
    int[] o = new int[S * S];
    for (int j = 0; j < S; j++) for (int i = 0; i < S; i++) {
      float dx = (i + .5f - S * .5f) * adim + yan, dy = (j + .5f - S * .42f) * adim;
      o[j * S + i] = ornek(px, w, h, gx + dx * cos - dy * sin, gy + dx * sin + dy * cos);
    }
    return o;
  }

  /** Yanaklardan ortanca ten rengi (0xRRGGBB). */
  public static int ten(int[] px, int w, int h, float[] y) {
    int[][] sayi = new int[3][256];
    int n = 0;
    float r = Math.max(2, (float) Math.hypot(y[2] - y[0], y[3] - y[1]) * .13f);
    for (int t = 0; t < 2; t++) {
      float cx = y[t * 2] * .45f + y[6 + t * 2] * .55f, cy = y[t * 2 + 1] * .45f + y[7 + t * 2] * .55f;
      cx += (cx - y[4]) * .15f;
      for (int b = (int) (cy - r); b <= cy + r; b++) for (int a = (int) (cx - r); a <= cx + r; a++) {
        if (a < 0 || b < 0 || a >= w || b >= h) continue;
        int c = px[b * w + a];
        if ((c >>> 24) < 200) continue;
        sayi[0][(c >> 16) & 255]++; sayi[1][(c >> 8) & 255]++; sayi[2][c & 255]++; n++;
      }
    }
    if (n == 0) return -1;
    int o = 0;
    for (int c = 0; c < 3; c++) { int t = 0, v = 0; while ((t += sayi[c][v]) * 2 < n) v++; o = (o << 8) | v; }
    return o;
  }

  // Çift doğrusal örnek; fotoğraf dışı saydam
  private static int ornek(int[] px, int w, int h, float x, float y) {
    int x0 = (int) Math.floor(x), y0 = (int) Math.floor(y);
    float fx = x - x0, fy = y - y0, a = 0, r = 0, g = 0, b = 0;
    for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
      int X = x0 + i, Y = y0 + j;
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      int c = px[Y * w + X];
      float p = (i == 0 ? 1 - fx : fx) * (j == 0 ? 1 - fy : fy) * (c >>> 24);
      a += p; r += p * ((c >> 16) & 255); g += p * ((c >> 8) & 255); b += p * (c & 255);
    }
    if (a < 1) return 0;
    return (Math.round(a) << 24) | (Math.round(r / a) << 16) | (Math.round(g / a) << 8) | Math.round(b / a);
  }
}
