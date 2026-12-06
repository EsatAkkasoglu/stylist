# AstroCom Stylist — tasarım sistemi ve UX mimarisi

AstroCom Stylist MCP'nin vitrini ve çalışma alanı. Gerçek `/mcp` uç noktasına (Streamable HTTP, stateless JSON-RPC) bağlanır;
7 aracın hepsini gösterir ve çalıştırır. Bağlantı yoksa aynı arayüz kayıtlı gerçek yanıtlarla (mock) çalışır.

## Konsept: "Açık stüdyo" (2026-11-29, "Gösterim odası"nın yerine)
Sıcak kâğıt zemin, beyaza yakın kartlar, koyu mürekkep yazı. Canlı renk iki yerden gelir, süsten değil:
Katalogdaki her stilin gerçek paleti ve her görünümün kendi tonu. 3D yönlendirici sahnesi ek ışıkla (additive) çizildiği için
açık sayfanın içinde koyu bir **sahne kartında** durur (`.stage`, token'ları koyuya çevirir).

Neden değişti (kullanıcı geri bildirimi): çok karanlıktı; üç yazı ailesi (Geist + italik Instrument Serif +
JetBrains Mono) eşit yüksek sesle konuşuyordu; her başlığın üstünde mono kicker, her kartta Türkçe + İngilizce
açıklama + şema vardı; hero her görünümde ilk ekranı kaplıyordu ve müfettiş sabit bir üçüncü sütundu. Ekranda neye
bakılacağı belli değildi.

## Odak kuralları
- Her görünümün **tek birincil eylemi** var (turuncu düğme): Genel bakış `build_brief` "Dene", Kurgu "Brif oluştur",
  stil sayfası "Bu stille brif oluştur", Kit "Kopyala", Bağlan "Adresi kopyala". Ses arama odaklıdır, birincil düğmesi yok.
- Hero yalnızca Genel bakış'ta; diğer görünümler kendi başlığıyla başlar.
- Araç çağrıları (eski "Müfettiş") her genişlikte çekmece: durum çubuğundaki düğme, sağ alttaki hap veya ⌘K ile açılır.
- Aynı bilgi bir kez: sunucu adı/sürüm/araç sayısı/uç nokta yalnızca Bağlan'da; durum çubuğu yalnızca bağlantı,
  gecikme, kip, komutlar, çağrılar, lisans.
- İkincil bilgi katlanır: araç şeması "Şema"da, brifin dil/müzik/duygu alanları "Ayrıntılar"da, stil filtreleri
  "Filtreler"de.

## Renk (`src/styles/tokens.css`)
Token adları rol olarak dark sürümden kaldı: `ink-*` yüzey, `bone-*` yazı.

| Token | Değer | Kullanım |
|---|---|---|
| `ink-0` | `#F4F1EA` | sayfa (sıcak kâğıt) |
| `ink-1` | `#FFFDF8` | kart |
| `ink-2` | `#EFEAE0` | input, çip, hover |
| `ink-3` | `#E3DCCF` | basılı, seçili hap |
| `bone` / `bone-2` / `bone-3` | `#1A1714` / `#4F4841` / `#645C53` | yazı: güçlü / gövde / sessiz (hepsi ink-0..2 üzerinde AA) |
| `signal` | `#FF5A1F` | dolgu, ikon, odak; üstünde koyu yazı (5.8:1) |
| `signal-ink` | `#A83509` | turuncu **yazı** |
| `live` / `think` / `alarm` | `#0F6E33` / `#924A05` / `#AD1A1A` | durum yazısı ve noktası (10–15% tint rozetlerde AA) |
| `hue-overview … hue-connect` | turuncu, pembe, mor, kobalt, camgöbeği, yeşil, hardal | görünüm tonu: ray ikonu, araç kartı ikon karosu, palet |

Kural: canlı tonlar ikon ve dolguda; yazı her zaman AA koyu tondadır. Her stilin paleti STYLE.md'nin 3. bölümündeki hex
kodlarından gelir (scripts/palettes.mjs); derlemenin görmediği bir stil nötr bir rampayla "palet yok" diye etiketlenir.

## Tipografi
- **Bricolage Grotesque Variable** (opsz + wght): tek aile, başlık ve gövde. Optik boyut ekseni büyük başlıkta
  karakterli, gövdede sakin; Türkçe (İ ı ğ ş) temiz. Aday karşılaştırması işlenmiş örnekle yapıldı (Fraunces+Figtree,
  Schibsted+Onest, Bricolage+Hanken, Instrument Sans).
- **Geist Mono Variable**: yalnızca gerçek tanımlayıcı ve kod (araç adı, parametre, JSON, dosya yolu, ms).
- Hero 800 / −0.04em; sayfa başlığı (SectionHeading) 700 / −0.025em, clamp(1.75–2.5rem); kart başlığı 18px 600–700;
  gövde 15–16px, satır 1.6–1.7, en fazla ~65ch. `.label` küçük sans büyük harf, panel başına en fazla bir.
- Yazı tipi dosyaları (latin + latin-ext) build'de preload edilir (`vite.config.ts` → `preloadHeroFonts`).

## Boşluk
Bölümler arası 40–48px, kart içi 20–24px, kartlar arası 16–20px. Kenarlık yerine boşluk; iç içe kutu yok.
Çalışma alanı en fazla 1320px, ray 196px.

## Hareket (`src/lib/motion.ts`)
Yaylar `snappy` / `soft` / `drift`; yalnızca transform ve opacity. `prefers-reduced-motion`: eğim, manyetik çekim ve
sahne animasyonu kapanır. Kart eğimi 1.5–2.5°, spot ışığı kapalı.

## 3D sahne
Merkezde yönlendirici prizma, 7 araç düğümü, katalogdaki her stil için bir nokta (kendi paletinin baskın rengi). Durumlar: idle ·
thinking · executing (düğümden merkeze darbe) · error · offline. Tembel yükleme, DPR ≤ 1.5, ekran dışında durur.

## Erişilebilirlik
Playwright + axe her görünümde WCAG 2.2 A/AA kapısı (masaüstü ve mobil). Görünür metin erişilebilir adın başında
(2.5.3); canvas/WebGL axe'ın göremediği yerler ekran görüntüsüyle kontrol edilir.

## Lisans
Stylist yalnızca ticari olmayan kullanım içindir: durum çubuğunda "Ticari değil" rozeti, Bağlan'da lisans kartı.
