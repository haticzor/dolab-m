package expo.modules.arkaplan;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

/** Dolap yedeği: içinde hayri.json ve fotoğraflar olan bir zip. Android'e bağlı değildir. */
public final class Yedek {
  public interface Kaynak { InputStream ac() throws IOException; }
  private static final String JSON = "hayri.json", KLASOR = "foto/";
  private static final int EN_COK_JSON = 20_000_000;
  private static final long EN_COK_FOTO = 40_000_000;
  private Yedek() {}

  /** Yalnızca uygulamanın kendi verdiği türden adlar; klasör dışına yazmayı engeller. */
  public static boolean adUygun(String ad) { return ad != null && ad.matches("[A-Za-z0-9_]{1,80}\\.(png|jpg)"); }

  /** Bulunamayan fotoğrafları atlar, yazılan fotoğraf sayısını döndürür. */
  public static int yaz(OutputStream cikti, String json, Map<String, Kaynak> fotolar) throws IOException {
    int n = 0;
    try (ZipOutputStream z = new ZipOutputStream(new BufferedOutputStream(cikti))) {
      z.setLevel(Deflater.BEST_SPEED);
      z.putNextEntry(new ZipEntry(JSON));
      z.write(json.getBytes(StandardCharsets.UTF_8));
      z.closeEntry();
      for (Map.Entry<String, Kaynak> e : fotolar.entrySet()) {
        if (!adUygun(e.getKey())) continue;
        InputStream g;
        try { g = e.getValue().ac(); } catch (IOException x) { continue; }
        if (g == null) continue;
        try (InputStream i = g) {
          z.putNextEntry(new ZipEntry(KLASOR + e.getKey()));
          kopyala(i, z, Long.MAX_VALUE);
          z.closeEntry();
          n++;
        }
      }
    }
    return n;
  }

  /** Yedeğin içindeki json; Hayri yedeği değilse null. */
  public static String oku(InputStream girdi) throws IOException {
    try (ZipInputStream z = new ZipInputStream(new BufferedInputStream(girdi))) {
      for (ZipEntry e; (e = z.getNextEntry()) != null;) {
        if (!e.getName().equals(JSON)) continue;
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        kopyala(z, o, EN_COK_JSON);
        return new String(o.toByteArray(), StandardCharsets.UTF_8);
      }
    }
    return null;
  }

  /** İstenen fotoğrafları klasöre çıkarır. Zaten var olana dokunmaz. Klasörde bulunan adları döndürür. */
  public static List<String> cikar(InputStream girdi, File klasor, Set<String> istenen) throws IOException {
    List<String> var = new ArrayList<>();
    try (ZipInputStream z = new ZipInputStream(new BufferedInputStream(girdi))) {
      for (ZipEntry e; (e = z.getNextEntry()) != null;) {
        if (!e.getName().startsWith(KLASOR)) continue;
        String ad = e.getName().substring(KLASOR.length());
        if (!adUygun(ad) || !istenen.contains(ad)) continue;
        File hedef = new File(klasor, ad);
        if (!hedef.exists()) {
          File gecici = new File(klasor, ad + ".tmp");
          try {
            try (OutputStream o = new FileOutputStream(gecici)) { kopyala(z, o, EN_COK_FOTO); }
            if (!gecici.renameTo(hedef)) throw new IOException("Fotoğraf yazılamadı");
          } finally { gecici.delete(); }
        }
        var.add(ad);
      }
    }
    return var;
  }

  private static void kopyala(InputStream i, OutputStream o, long sinir) throws IOException {
    byte[] b = new byte[65536];
    long t = 0;
    for (int n; (n = i.read(b)) > 0;) {
      if ((t += n) > sinir) throw new IOException("Yedek dosyası beklenenden büyük");
      o.write(b, 0, n);
    }
  }
}
