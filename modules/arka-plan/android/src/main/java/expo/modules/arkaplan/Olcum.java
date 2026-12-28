package expo.modules.arkaplan;

import java.util.Arrays;

/**
 * Hizalanmış yüzden (Yuz.S x Yuz.S) çizim için özellikleri ölçer. Uzunluklar çizim birimi (S/100 piksel).
 * Android'e bağlı değildir.
 */
public final class Olcum {
  private static final int S = Yuz.S;
  private static final float B = S / 100f;
  private Olcum() {}

  private static int ren(int[] px, float x, float y) {
    int i = Math.max(0, Math.min(S - 1, Math.round(x * B))), j = Math.max(0, Math.min(S - 1, Math.round(y * B)));
    return px[j * S + i];
  }
  private static float isik(int c) { return .3f * ((c >> 16) & 255) + .59f * ((c >> 8) & 255) + .11f * (c & 255); }
  // Küçük karenin ortalama parlaklığı
  private static float isik(int[] px, float x, float y) {
    float t = 0;
    for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) t += isik(ren(px, x + i / B, y + j / B));
    return t / 25;
  }
  private static float sinir(float v, float a, float b) { return Math.max(a, Math.min(b, v)); }
  // l'deki renklerin parlaklığa göre sıralı a-b dilimindeki ortalaması
  private static int ortalama(int[] l, int n, float a, float b) {
    Integer[] s = new Integer[n];
    for (int i = 0; i < n; i++) s[i] = l[i];
    Arrays.sort(s, (p, q) -> Float.compare(isik(p), isik(q)));
    long r = 0, g = 0, m = 0;
    int k = 0;
    for (int i = (int) (n * a); i < Math.max(n * a + 1, n * b) && i < n; i++) { r += (s[i] >> 16) & 255; g += (s[i] >> 8) & 255; m += s[i] & 255; k++; }
    return k == 0 ? -1 : (int) (r / k) << 16 | (int) (g / k) << 8 | (int) (m / k);
  }

  /**
   * lm: Yuz.bul sonucu (hizalı karede piksel). Dönen dizi:
   * 0 göz rengi, 1 göz açıklığı, 2-4 kaşın göze göre yüksekliği (iç, orta, dış), 5 kaş kalınlığı, 6 kaş rengi,
   * 7 ağız genişliği, 8 ağız y, 9 gülümseme (0-1), 10 diş görünüyor mu, 11 dudak rengi, 12 burun y, 13 saç rengi (-1: yok)
   */
  public static double[] olc(int[] px, float[] lm, int ten) {
    float[] p = new float[10];
    for (int i = 0; i < 10; i++) p[i] = lm[i] / B;
    float tenIsik = isik(ten);
    double[] o = new double[14];

    // Göz: göz bebeği çevresindeki, tenden koyu piksellerin orta dilimi
    int[] l = new int[8000];
    int n = 0;
    float acik = 0;
    for (int e = 0; e < 2; e++) {
      float gx = p[e * 2], gy = p[e * 2 + 1];
      for (float y = -1.5f; y <= 1.5f; y += 1 / B) for (float x = -1.5f; x <= 1.5f; x += 1 / B)
        if (x * x + y * y < 2.25f) { int c = ren(px, gx + x, gy + y); if (isik(c) < tenIsik * .75f) l[n++] = c; }
      float yuk = 0, alt = 0;
      while (yuk < 3 && isik(px, gx, gy - yuk) < tenIsik * .8f) yuk += .1f;
      while (alt < 3 && isik(px, gx, gy + alt) < tenIsik * .8f) alt += .1f;
      acik += (yuk + alt) / 2;
    }
    o[0] = n < 40 ? -1 : ortalama(l, n, .45f, .85f);
    o[1] = sinir(acik, 1.8f, 4.5f);

    // Kaş: gözden yukarı çık, açık bir boşluktan sonraki ilk koyu şerit
    double[] sx = new double[5], sy = new double[3];
    int[] kr = new int[4000];
    int kn = 0, bulunan = 0;
    float[] kal = new float[40];
    for (int e = 0; e < 2; e++) {
      float yon = e == 0 ? -1 : 1;
      for (float d = -4.5f; d <= 5.5f; d += 1) {
        float x = p[e * 2] + yon * d, gy = p[e * 2 + 1], enk = 0;
        for (float y = 3; y < 8; y += .1f) enk = Math.max(enk, tenIsik - isik(px, x, gy - y));
        float esik = Math.max(tenIsik * .1f, enk * .4f), bas = -1, son = -1;
        boolean bosluk = false;
        for (float y = 1.8f; y < 8; y += .1f) {
          boolean koyu = tenIsik - isik(px, x, gy - y) > esik;
          if (!koyu && bas < 0) bosluk = true;
          if (koyu && bosluk && bas < 0) bas = y;
          if (!koyu && bas > 0) { son = y; break; }
        }
        if (bas < 2.8f || son < 0 || son - bas > 2.8f || son - bas < .2f) continue;
        double m = (bas + son) / 2, g = 1;
        for (int k = 0; k < 5; k++) { sx[k] += g; if (k < 3) sy[k] += m * g; g *= d; }
        kal[bulunan++] = son - bas;
        for (float y = bas; y < son && kn < kr.length; y += 1 / B) kr[kn++] = ren(px, x, gy - y);
      }
    }
    double ic = 4.6, orta = 5.6, dis = 4.8;
    if (bulunan >= 7) {
      // İkinci derece eğri uydur: a + b d + c d²
      double D = det(sx[0], sx[1], sx[2], sx[1], sx[2], sx[3], sx[2], sx[3], sx[4]);
      if (Math.abs(D) > 1e-6) {
        double a = det(sy[0], sx[1], sx[2], sy[1], sx[2], sx[3], sy[2], sx[3], sx[4]) / D;
        double b = det(sx[0], sy[0], sx[2], sx[1], sy[1], sx[3], sx[2], sy[2], sx[4]) / D;
        double c = det(sx[0], sx[1], sy[0], sx[1], sx[2], sy[1], sx[2], sx[3], sy[2]) / D;
        ic = a - 4.5 * b + 20.25 * c; orta = a + 1.5 * b + 2.25 * c; dis = a + 5.5 * b + 30.25 * c;
      }
    }
    o[3] = sinir((float) orta, 4.4f, 7);
    o[2] = sinir((float) ic, (float) o[3] - 2, (float) o[3] + .3f);
    o[4] = sinir((float) dis, (float) o[3] - 2.4f, (float) o[3] + .2f);
    Arrays.sort(kal, 0, bulunan);
    o[5] = bulunan < 4 ? 1 : sinir(kal[bulunan / 2], .6f, 1.9f);
    o[6] = kn < 40 ? -1 : ortalama(kr, kn, .1f, .6f);

    // Ağız
    float ax = (p[6] + p[8]) / 2, ay = (p[7] + p[9]) / 2;
    float gen = (float) Math.hypot(p[8] - p[6], p[9] - p[7]);
    o[7] = sinir(gen, 9, 18);
    int[] du = new int[30000];
    int dn = 0, beyaz = 0, top = 0;
    int tr = (ten >> 16) & 255, tg = (ten >> 8) & 255, tb = ten & 255;
    float tenKir = tr / Math.max(1f, (tg + tb) / 2f);
    double agirlik = 0, dy = 0;
    for (float y = -3.5f; y <= 4.5f; y += 1 / B) for (float x = -gen * .42f; x <= gen * .42f; x += 1 / B) {
      int c = ren(px, ax + x, ay + y), r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
      float kir = r / Math.max(1f, (g + b) / 2f);
      top++;
      if (isik(c) > tenIsik * .92f && kir < 1 + (tenKir - 1) * .55f) beyaz++;
      if (kir > tenKir * 1.08f && isik(c) > tenIsik * .3f && dn < du.length) { du[dn++] = c; }
      if (Math.abs(x) < gen * .12f && kir > tenKir * 1.05f) { agirlik++; dy += y; }
    }
    o[10] = beyaz > top * .07f ? 1 : 0;
    double egri = agirlik < 20 ? .5 : dy / agirlik;
    o[9] = o[10] > 0 ? 1 : sinir((float) (.35 + egri * .3), .15f, .9f);
    o[8] = sinir(ay, 53.5f, 58);
    o[11] = dn < 60 ? -1 : ortalama(du, dn, .3f, .8f);
    o[12] = sinir(p[5], 47.5f, 52);

    // Saç: alnın üstündeki piksellerin ortası
    int[] sa = new int[20000];
    int sn = 0;
    for (float y = 15; y < 23; y += .3f) for (float x = 36; x < 64; x += .3f) {
      int c = ren(px, x, y);
      if ((c >>> 24) > 220 && fark(c, ten) > 40 && sn < sa.length) sa[sn++] = c;
    }
    o[13] = sn < 300 ? -1 : ortalama(sa, sn, .3f, .7f);
    return o;
  }

  private static int fark(int a, int b) {
    return Math.max(Math.abs(((a >> 16) & 255) - ((b >> 16) & 255)), Math.max(Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)), Math.abs((a & 255) - (b & 255))));
  }
  private static double det(double a, double b, double c, double d, double e, double f, double g, double h, double i) {
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  }
}
