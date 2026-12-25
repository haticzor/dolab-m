package expo.modules.arkaplan;

/** Modelin maskesini fotoğrafa uygulayan saf hesap kısmı. Android'e bağlı değildir. */
public final class Kesici {
  public static final int N = 320;
  private Kesici() {}

  /** ARGB fotoğrafı modelin beklediği 3x320x320 girdiye çevirir (alan ortalamasıyla küçültür). */
  public static float[] girdi(int[] px, int w, int h) {
    float[] o = new float[3 * N * N];
    float enb = 1e-6f;
    for (int y = 0; y < N; y++) {
      int y0 = (int) ((long) y * h / N), y1 = Math.max(y0 + 1, (int) ((long) (y + 1) * h / N));
      for (int x = 0; x < N; x++) {
        int x0 = (int) ((long) x * w / N), x1 = Math.max(x0 + 1, (int) ((long) (x + 1) * w / N));
        long r = 0, g = 0, b = 0;
        for (int j = y0; j < y1; j++) for (int i = x0; i < x1; i++) {
          int c = px[j * w + i];
          r += (c >> 16) & 255; g += (c >> 8) & 255; b += c & 255;
        }
        float n = (y1 - y0) * (x1 - x0);
        int k = y * N + x;
        o[k] = r / n; o[N * N + k] = g / n; o[2 * N * N + k] = b / n;
        enb = Math.max(enb, Math.max(o[k], Math.max(o[N * N + k], o[2 * N * N + k])));
      }
    }
    float[] ort = {.485f, .456f, .406f}, sap = {.229f, .224f, .225f};
    for (int c = 0; c < 3; c++) for (int k = 0; k < N * N; k++) o[c * N * N + k] = (o[c * N * N + k] / enb - ort[c]) / sap[c];
    return o;
  }

  /** Maskeyi uygular; px'in saydamlığını yerinde değiştirir. Kıyafet yoksa false döner. */
  public static boolean kes(float[] ham, int[] px, int w, int h) {
    int nn = N * N;
    float mn = Float.MAX_VALUE, mx = -Float.MAX_VALUE;
    for (int i = 0; i < nn; i++) { mn = Math.min(mn, ham[i]); mx = Math.max(mx, ham[i]); }
    if (mx < .3f) return false;
    float[] m = new float[nn];
    for (int i = 0; i < nn; i++) m[i] = (ham[i] - mn) / Math.max(mx - mn, 1e-6f);

    boolean[] b = new boolean[nn];
    for (int i = 0; i < nn; i++) b[i] = m[i] > .3f;
    boolean[] kapali = kapat(b, 4);
    for (int i = 0; i < nn; i++) b[i] |= kapali[i] && m[i] > .04f;

    // En büyük parçanın %12'sinden küçük adaları at
    int[] et = new int[nn];
    int[][] st = etiketle(b, true, et);
    int enb = 0;
    for (int[] s : st) enb = Math.max(enb, s[0]);
    if (enb < nn / 200) return false;
    for (int i = 0; i < nn; i++) if (b[i] && st[et[i]][0] < enb * .12f) b[i] = false;

    // Kıyafetin içinde kalan yanlış delikleri doldur
    st = etiketle(b, false, et);
    float[] top = new float[st.length];
    for (int i = 0; i < nn; i++) if (!b[i]) top[et[i]] += m[i];
    boolean[] dolgu = new boolean[nn];
    for (int i = 0; i < nn; i++) if (!b[i]) {
      int[] s = st[et[i]];
      dolgu[i] = s[1] == 0 && (top[et[i]] / s[0] > .06f || s[0] < 60);
    }
    float[] kaba = new float[nn];
    for (int i = 0; i < nn; i++) kaba[i] = b[i] || dolgu[i] ? 1 : 0;
    kaba = bulanik(kaba, N, N, 1);

    // Tam boya büyüt, kenarı fotoğraftaki gerçek kenara oturt (guided filter)
    int n = w * h;
    float[] M = new float[n], g = new float[n];
    for (int y = 0; y < h; y++) {
      float fy = Math.max(0, Math.min(N - 1, (y + .5f) * N / h - .5f)); int y0 = (int) fy, y1 = Math.min(N - 1, y0 + 1); fy -= y0;
      for (int x = 0; x < w; x++) {
        float fx = Math.max(0, Math.min(N - 1, (x + .5f) * N / w - .5f)); int x0 = (int) fx, x1 = Math.min(N - 1, x0 + 1); fx -= x0;
        int i = y * w + x, c = px[i];
        M[i] = (kaba[y0 * N + x0] * (1 - fx) + kaba[y0 * N + x1] * fx) * (1 - fy) + (kaba[y1 * N + x0] * (1 - fx) + kaba[y1 * N + x1] * fx) * fy;
        g[i] = (.299f * ((c >> 16) & 255) + .587f * ((c >> 8) & 255) + .114f * (c & 255)) / 255f;
      }
    }
    int uz = Math.max(w, h), r = Math.max(2, uz / 80);
    float[] t = new float[n];
    for (int i = 0; i < n; i++) t[i] = g[i] * M[i];
    float[] mg = bulanik(g, w, h, r), mp = bulanik(M, w, h, r), gp = bulanik(t, w, h, r);
    for (int i = 0; i < n; i++) t[i] = g[i] * g[i];
    float[] gg = bulanik(t, w, h, r);
    for (int i = 0; i < n; i++) {
      float a = (gp[i] - mg[i] * mp[i]) / (gg[i] - mg[i] * mg[i] + 1e-3f);
      gp[i] = a; gg[i] = mp[i] - a * mg[i];
    }
    float[] A = bulanik(gp, w, h, r), B = bulanik(gg, w, h, r), serit = bulanik(M, w, h, Math.max(2, uz / 110));
    for (int i = 0; i < n; i++) {
      float a = serit[i] > .999f ? 1 : serit[i] < .001f ? 0 : Math.max(0, Math.min(1, (A[i] * g[i] + B[i] - .4f) / .35f));
      int al = Math.round(a * 255);
      px[i] = al == 0 ? 0 : (al << 24) | (px[i] & 0xFFFFFF);
    }
    return true;
  }

  /**
   * Kesilmiş kıyafetin 40 yükseklikte gövde genişliğini ölçer (resim genişliğine oran).
   * Kollar gövdeden ayrıksa sayılmaz.
   */
  public static double[] olc(int[] px, int w, int h) {
    double top = 0, n = 0;
    for (int i = 0; i < px.length; i++) if ((px[i] >>> 24) > 127) { top += i % w; n++; }
    double[] o = new double[40];
    if (n == 0) return o;
    int orta = (int) (top / n), bosluk = Math.max(1, w / 25);
    for (int k = 0; k < 40; k++) {
      int y = Math.min(h - 1, (int) ((k + .5) * h / 40)) * w, enIyi = 0, uzak = Integer.MAX_VALUE;
      int bas = -1, son = -1;
      for (int x = 0; x <= w; x++) {
        boolean dolu = x < w && (px[y + x] >>> 24) > 127;
        if (dolu) { if (bas < 0) bas = x; son = x; }
        else if (bas >= 0 && (x == w || x - son > bosluk)) {
          int d = orta < bas ? bas - orta : orta > son ? orta - son : 0;
          if (d < uzak) { uzak = d; enIyi = son - bas + 1; }
          bas = -1;
        }
      }
      o[k] = uzak < w / 4 ? (double) enIyi / w : 0;
    }
    return o;
  }

  // Genişletip daraltarak ince boşlukları kapatır
  private static boolean[] kapat(boolean[] b, int r) {
    int p = 12, s = N + 2 * p;
    float[] f = new float[s * s];
    for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) f[(y + p) * s + x + p] = b[y * N + x] ? 1 : 0;
    f = bulanik(f, s, s, r);
    for (int i = 0; i < f.length; i++) f[i] = f[i] > 1e-4f ? 0 : 1;
    f = bulanik(f, s, s, r);
    boolean[] o = new boolean[N * N];
    for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) o[y * N + x] = f[(y + p) * s + x + p] <= 1e-4f;
    return o;
  }

  // Bağlı parçalar: her biri için {alan, kenara değiyor mu}
  private static int[][] etiketle(boolean[] b, boolean deger, int[] et) {
    java.util.Arrays.fill(et, -1);
    java.util.ArrayList<int[]> st = new java.util.ArrayList<>();
    int[] q = new int[N * N];
    for (int i = 0; i < N * N; i++) {
      if (b[i] != deger || et[i] >= 0) continue;
      int id = st.size(), bas = 0, son = 0, kenar = 0;
      q[son++] = i; et[i] = id;
      while (bas < son) {
        int k = q[bas++], x = k % N, y = k / N;
        if (x == 0 || y == 0 || x == N - 1 || y == N - 1) kenar = 1;
        if (x > 0 && b[k - 1] == deger && et[k - 1] < 0) { et[k - 1] = id; q[son++] = k - 1; }
        if (x < N - 1 && b[k + 1] == deger && et[k + 1] < 0) { et[k + 1] = id; q[son++] = k + 1; }
        if (y > 0 && b[k - N] == deger && et[k - N] < 0) { et[k - N] = id; q[son++] = k - N; }
        if (y < N - 1 && b[k + N] == deger && et[k + N] < 0) { et[k + N] = id; q[son++] = k + N; }
      }
      st.add(new int[] {son, kenar});
    }
    return st.toArray(new int[0][]);
  }

  // Kutu bulanıklığı; fotoğraf kenarında yalnızca içerideki pikselleri sayar
  private static float[] bulanik(float[] a, int w, int h, int r) {
    float[] t = new float[w * h], o = new float[w * h];
    for (int y = 0; y < h; y++) {
      double s = 0; int n = 0, k = y * w;
      for (int x = 0; x < Math.min(r, w); x++) { s += a[k + x]; n++; }
      for (int x = 0; x < w; x++) {
        if (x + r < w) { s += a[k + x + r]; n++; }
        if (x - r - 1 >= 0) { s -= a[k + x - r - 1]; n--; }
        t[k + x] = (float) (s / n);
      }
    }
    double[] s = new double[w]; int n = 0;
    for (int y = 0; y < Math.min(r, h); y++) { for (int x = 0; x < w; x++) s[x] += t[y * w + x]; n++; }
    for (int y = 0; y < h; y++) {
      if (y + r < h) { for (int x = 0; x < w; x++) s[x] += t[(y + r) * w + x]; n++; }
      if (y - r - 1 >= 0) { for (int x = 0; x < w; x++) s[x] -= t[(y - r - 1) * w + x]; n--; }
      for (int x = 0; x < w; x++) o[y * w + x] = (float) (s[x] / n);
    }
    return o;
  }
}
