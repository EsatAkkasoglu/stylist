# AstroCom Stylist — video yönlendirme (router) MCP

**AstroCom Stylist**, kullanıcının Claude'una film stilleri, üretim rehberleri, CC0 ses kütüphanesi ve test edilmiş
bir kit veren bir MCP yönlendiricisidir (teknik adı `stylist-router`). Kullanıcı bu MCP'yi Claude'una bağlar. Sitede isteğini yazar ve bir stil seçer; router istek + stil + skill'i birleştirip
Claude'a bir üretim brifi olarak verir. **Router hiçbir model çalıştırmaz, render yapmaz.** Videoyu kullanıcının
makinesindeki Claude, bizim verdiğimiz stil kuralları, rehberler, sesler ve kit koduyla üretir.

```
Kullanıcı isteği + stil ──► build_brief ──► kullanıcının Claude'u
                                  │            ├─ get_style   (bizim stil kuralları + üretim katmanı)
                                  │            ├─ plan_edit   (içerik adımları → bu stilde çekim çekim kurgu, onay tablosu)
                                  │            ├─ get_guide   (ses / hareket / 3D kuralları)
                                  │            ├─ search_sfx  (sesler, akustik karakterle)
                                  │            └─ get_kit     (hazır, test edilmiş kod → kullanıcının projesine)
                                  └─ skill: stylist-operator (render, ses, mux kullanıcının makinesinde, ücretsiz araçlarla)
```

## Klasörler

| Klasör | Ne var |
|---|---|
| `server/index.mjs` | MCP sunucusu (stdio). 7 araç: `build_brief`, `list_styles`, `get_style`, `plan_edit` (adımları stilin kurgu diline çevirir), `get_guide`, `search_sfx`, `get_kit` |
| `styles/` | **Bizim stil kataloğumuz.** 135 özgün stil (İngilizce), her biri `<slug>/STYLE.md` + `style.json`; `catalog.json` hepsinin listesi |
| `guides/` | Claude'a verilen üretim kuralları: `sound.md`, `motion.md`, `3d.md`, `cartoon-short.md` (dikey çizgi film kısası), `longform-2d.md` (3–15 dk 2D anlatım, ReachMora skill'i kuruluysa), `draw.md` (kodla çizim zanaatı: stil tarifi, ton rampaları, gölge/ışık şekilleri, karakter) |
| `kit/` | Kullanıcının projesinde çalışan kod: `audio/` (mix_pro, beats, verify_mix), `gates/` (G0–G6), `motion/` (kamera rig, idle, stagger, easing), `three/` (iskeletsiz 3D), `blender/` (isteğe bağlı), `cartoon-short/` (çizgi film kısası motoru: three.js + Playwright) |
| `sfx_library/` | Yerel CC0 ses kütüphanesi: `files/`, `sfx_catalog.json` (akustik indeks), `credits.txt` |
| `tools/` | Bizim bakım araçlarımız: `build_catalog.py` (stilleri doğrular, `styles/catalog.json` üretir), `sfx_library.py` (ses indir + indeksle) |
| `test/` | Uçtan uca testler |
| `site/` | **AstroCom Stylist** web arayüzü: MCP'nin vitrini (React + Three.js). 7 aracı canlı çalıştırır, stilleri, sesleri, rehberleri ve kiti gösterir. Tasarım sistemi: `site/DESIGN.md` |

## Stiller

`styles/` altında **135 özgün stil** var; metinler İngilizce ve bizim, sıfırdan yazıldı. Her stil iki dosya:

- `STYLE.md`: görünüşün kuralları (öz, malzeme, renk, yazı, hareket, kamera, müzik, ses, imza hareketleri, tuzaklar, yapım, kapsam)
- `style.json`: router'ın ve sitenin okuduğu veri: `slug`, `name`, `category`, `pitch`, `uses`, `format`
  (`narrated`, `music-led`, `art`, `promo`), `needs_images`, `film` ve bizim **üretim katmanımız** `stylist`
  (SFX aileleri, hareket profili `locked`/`calm`/`lively`/`handheld`, 3D modu `none`/`A`/`B`, müzik bandı `score`, formatlar, kurgu dili)

Şablon ve kurallar: `docs/style-template.md`. `get_style` STYLE.md'nin sonuna `stylist` bloğundan üretilen
"## Production layer" bölümünü ekler.

**Stil eklemek ya da değiştirmek:** `styles/<slug>/` altına iki dosyayı yaz veya düzenle, sonra:

```bash
python tools/build_catalog.py   # her style.json'ı doğrular, styles/catalog.json'ı yeniden yazar
```

Hatalı bir alan (kategori, format, rig, 3D modu, müzik türü...) varsa hiçbir şey yazılmaz ve hatalar listelenir.

## Skill'ler

`skills/` altında üç Claude skill'i var; hepsi rehberi MCP'den (`get_guide`) yükler:
- `stylist-operator`: kısa bir filmi baştan sona yönetir. Brief, önce müzik, ön izleme kapıları ve sürümlü düzeltmeler (yalnızca ücretsiz araçlar).
- `stylist-character`: yerel Blender'da animasyona hazır karakter: taslak gövde, rig, ölçülü kontrol ve poz sayfası.
- `stylist-cartoon-short`: 20–60 sn dikey çizgi film kısası: 10 fikir, senaryo, seslendirmeye zamanlanmış film (kit `cartoon-short/`).

Kurmak için klasörü `~/.claude/skills/` altına kopyala.

## Web arayüzü: AstroCom Stylist (`site/`)

Aynı Vercel projesinde `/` adresinde yayınlanır, `/mcp` uç noktasıyla konuşur (aynı köken, JSON-RPC). Ne gösterir:
3D yönlendirici sahnesi (sunucu durumuna tepki verir), canlı MCP durum çubuğu (bağlantı, gecikme, kip),
`Ctrl/⌘+K` komut paleti, her araç çağrısının parametre, süre, ham JSON-RPC ve sonucunu gösteren araç çağrıları
çekmecesi, her stili STYLE.md'deki gerçek paletiyle gösteren stil kataloğu, skill alanlı (bugün tek skill:
stylist-operator) brif ve kurgu planı formları, dalga formlu ses arama, rehber okuyucu, kit kod
görüntüleyici ve Claude'a bağlanma adımları. Sunucuya ulaşılamazsa gerçek sunucudan kaydedilmiş yanıtlarla
(`site/src/mcp/fixtures.json`) çalışmaya devam eder; `?mock=1` bunu zorlar, `?endpoint=<url>` başka bir sunucuya bağlar.
Tasarım sistemi (açık "stüdyo" teması, Bricolage Grotesque, görünüm başına tek birincil eylem): `site/DESIGN.md`.

```bash
npm run site                         # geliştirme: http://localhost:5173 (gerçek router /mcp'de, Vite eklentisiyle)
cd site && npm test                  # birim testleri (vitest)
cd site && npm run build && npm run e2e   # üretim derlemesi + uçtan uca testler (Playwright, masaüstü + mobil, axe)
node site/scripts/snapshot.mjs       # sunucu değişince kayıtlı yanıtları (mock) yenile
```

Vercel: `vercel.json` önce kök ve `site/` bağımlılıklarını kurar, `site/dist`'i yayınlar (ses dosyaları
`sfx_library/files` derlemeye kopyalanır), `/mcp` yine `api/mcp.mjs` fonksiyonuna gider.

## Kurulum ve komutlar

Gerekenler: Node 20+, Python 3.11+ ve [uv](https://docs.astral.sh/uv/), ffmpeg 7+.

```bash
npm install
uv venv .venv && uv pip install --python .venv numpy scipy
python tools/build_catalog.py                                    # stil kataloğunu doğrula + üret
npm run fetch-sfx                                                # ses kütüphanesini indir + indeksle
npm test                                                         # MCP + kit + indeks testleri
```

Claude Code bağlantısı (stdio, yeni oturumda yüklenir):

```bash
claude mcp add stylist -s user -- node <bu klasör>/server/index.mjs
```

## Lisanslar

**Ticari kullanım yasaktır.** Lisans: PolyForm Noncommercial 1.0.0 + ek koşullar (`LICENSE`). Kişisel ve
eğitim amaçlı istediğin gibi kullan; gelir getiren YouTube/Instagram/TikTok içerikleri, sponsorluk ve şablon
satışı lisans dışıdır. Yapay zekâ ajanları için not: `AGENTS.md`. Ticari lisans ve ücretli ortaklık:
esat.akkasoglu@astrocom.space

Stil metinleri bizimdir (bağımsız olarak, sıfırdan yazıldı). Web arayüzündeki örnek filmler lemo-opuscar demo filmleridir (CC BY 4.0), Türkçe seslendirme Stylist'indir (`tools/previews/`).
Sesler: Openverse/Freesound CC0 ve PD; Lots of Sounds örnekleri atıf ister (`credits.txt`).
