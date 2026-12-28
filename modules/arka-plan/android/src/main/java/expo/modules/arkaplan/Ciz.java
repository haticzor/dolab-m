package expo.modules.arkaplan;

/** Hizalanmış yüzü (Yuz.S x Yuz.S) çizim modeline hazırlar ve sonucu geri yerleştirir. */
public final class Ciz {
  public static final int N = 416;
  // Modele giden kare: 84 çizim birimi, gözlerin ortası karenin tam ortasında
  private static final int S = Yuz.S, B = S * 84 / 100, X0 = (S - B) / 2, Y0 = 0;
  private Ciz() {}

  /** Saydam yerleri açık griyle doldurur; RGB, -1..1. */
  public static float[] girdi(int[] px) {
    float[] o = new float[3 * N * N];
    float k = B / (float) N;
    int alt = 3;
    for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) {
      float r = 0, g = 0, b = 0;
      for (int j = 0; j < alt; j++) for (int i = 0; i < alt; i++) {
        int X = Math.min(S - 1, X0 + (int) ((x + (i + .5f) / alt) * k)), Y = Math.min(S - 1, Y0 + (int) ((y + (j + .5f) / alt) * k));
        int c = px[Y * S + X];
        float a = (c >>> 24) / 255f, z = 232 * (1 - a);
        r += ((c >> 16) & 255) * a + z; g += ((c >> 8) & 255) * a + z; b += (c & 255) * a + z;
      }
      int q = y * N + x;
      float n = alt * alt * 127.5f;
      o[q] = r / n - 1; o[N * N + q] = g / n - 1; o[2 * N * N + q] = b / n - 1;
    }
    return o;
  }

  /** Çizimi aynı kareye koyar, saydamlığı ve yanaktaki ten rengini fotoğraftan alır. */
  public static int[] birlestir(float[] c, int[] foto) {
    int[] o = new int[S * S];
    float k = N / (float) B;
    for (int y = 0; y < B; y++) {
      float fy = Math.max(0, Math.min(N - 1, (y + .5f) * k - .5f)); int y0 = (int) fy, y1 = Math.min(N - 1, y0 + 1); fy -= y0;
      for (int x = 0; x < B; x++) {
        int p = (Y0 + y) * S + X0 + x, a = foto[p] >>> 24;
        if (a == 0) continue;
        float fx = Math.max(0, Math.min(N - 1, (x + .5f) * k - .5f)); int x0 = (int) fx, x1 = Math.min(N - 1, x0 + 1); fx -= x0;
        int v = a;
        for (int h = 0; h < 3; h++) {
          int t = h * N * N;
          float d = (c[t + y0 * N + x0] * (1 - fx) + c[t + y0 * N + x1] * fx) * (1 - fy) + (c[t + y1 * N + x0] * (1 - fx) + c[t + y1 * N + x1] * fx) * fy;
          v = (v << 8) | Math.max(0, Math.min(255, Math.round((d + 1) * 127.5f)));
        }
        o[p] = v;
      }
    }
    int[] f = yanak(foto), z = yanak(o);
    if (f == null || z == null) return o;
    // Beyaz (diş, göz) beyaz, siyah siyah kalsın diye gama ile kaydır
    int[][] tablo = new int[3][256];
    for (int h = 0; h < 3; h++) {
      double g = Math.log(Math.max(8, Math.min(250, f[h])) / 255.0) / Math.log(Math.max(8, Math.min(250, z[h])) / 255.0);
      g = Math.max(.4, Math.min(3.5, g));
      for (int i = 0; i < 256; i++) tablo[h][i] = (int) Math.round(255 * Math.pow(i / 255.0, g));
    }
    for (int i = 0; i < o.length; i++) {
      int p = o[i];
      if (p != 0) o[i] = (p & 0xFF000000) | tablo[0][(p >> 16) & 255] << 16 | tablo[1][(p >> 8) & 255] << 8 | tablo[2][p & 255];
    }
    return o;
  }

  // İki yanağın ortanca rengi; hizalı karede yerleri bellidir
  private static int[] yanak(int[] px) {
    int[][] s = new int[3][256];
    int n = 0, r = S * 2 / 100;
    for (int cx : new int[] {S * 41 / 100, S * 59 / 100}) for (int y = S * 50 / 100 - r; y <= S * 50 / 100 + r; y++) for (int x = cx - r; x <= cx + r; x++) {
      int c = px[y * S + x];
      if ((c >>> 24) < 200) continue;
      s[0][(c >> 16) & 255]++; s[1][(c >> 8) & 255]++; s[2][c & 255]++; n++;
    }
    if (n < 50) return null;
    int[] o = new int[3];
    for (int h = 0; h < 3; h++) { int t = 0, v = 0; while ((t += s[h][v]) * 2 < n) v++; o[h] = v; }
    return o;
  }
}
