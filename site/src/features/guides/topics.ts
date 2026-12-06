// Turkish copy per get_guide topic (written from guides/*.md), Turkish-safe slugs and the "#guides/<topic>/<section>" hash.

import { hashParam } from "../../state/store";

export const DEFAULT_TOPIC = "creative";

export const TOPIC_META: Record<string, { tr: string; blurb: string }> = {
  creative: { tr: "Yaratıcı çıta", blurb: "Bir filmi \"basit\" olmaktan çıkaran ölçüt: önce netlik, işlemeden önce konsept, temas tabakasında koşulan C1–C11 kontrolleri." },
  music: { tr: "Müzik", blurb: "Stilin bandında, konunun ruhunda özgün müzik: notalarla yazılır, enerji eğrisi önceden planlanır, seviyesi sese göre ölçülür." },
  sound: { tr: "Ses", blurb: "Ses efektini karakterine göre seçmek, kareye kilitli yerleştirmek, müziği sesin altına çekmek (ducking) ve loudness kontrolü." },
  motion: { tr: "Hareket", blurb: "Sinematik standart: kamera rig'i, hareket bulanıklığı, boşta yaşam, derinlik katmanları, kademeli giriş, kinetik yazı ve G0–G6 kapıları." },
  "3d": { tr: "3D", blurb: "Dış servis olmadan 3D: SVG'den ekstrüzyon, iskeletsiz karakterler ve isteğe bağlı olarak Blender ile gerçek deforme model." },
  blender: { tr: "Blender", blurb: "Karakter ve dekor: ölçü planı, proxy gövde, quad örgü, ayna, IK'li .L/.R rig, ağırlıklar ve ölçerek yapılan kontroller." },
  operator: { tr: "Operatör", blurb: "Bir kısa filmi brif'ten finale ücretsiz araçlarla yönetmek: önce ölçülen müzik, inceleme kapıları, görevlere dönüşen notlar." },
  "cartoon-short": { tr: "Çizgi film kısası", blurb: "20–60 sn dikey çizgi film: 10 fikir, senaryo, seslendirmeye zamanlanmış karakter kartları ve mürekkep çizgili bir three.js dünyası." },
  "longform-2d": { tr: "Uzun 2D anlatım", blurb: "3–15 dakikalık 2D açıklayıcı videolar: kuruluysa üçüncü taraf reachmora-2d-longform skill'i ile, Stylist kurallarıyla." },
  draw: { tr: "Kodla çizim", blurb: "SVG/CSS/canvas ile illüstrasyon zanaatı: stilden çıkarılan çizim tarifi, değer planı, ton rampaları, ayrı gölge ve ışık şekilleri, incelen çizgi, karakter ve saç, animasyona hazır gruplar, öz eleştiri döngüsü." },
};

export const topicMeta = (topic: string) => TOPIC_META[topic] ?? { tr: topic, blurb: "" };

/** Turkish-safe anchor slug: "4.2 Shot plan (`work/PLAN.md`)" -> "4-2-shot-plan-work-plan-md", "Çekim Ölçüsü" -> "cekim-olcusu" */
export function slugify(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFKD") // ç ğ ö ş ü -> base letter + combining mark, stripped next
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "#guides/sound/levels" -> { topic: "sound", section: "levels" }; anything else -> null. Never throws (hashParam decodes safely). */
export function parseGuideHash(hash: string): { topic: string; section: string | null } | null {
  const p = hashParam("guides", hash);
  if (!p) return null;
  const [topic, ...rest] = p.split("/");   // ponytail: topics and section slugs never contain "/"
  return topic ? { topic, section: rest.join("/") || null } : null;
}

export const guideHash = (topic: string, section?: string) => `#guides/${encodeURIComponent(topic)}${section ? `/${encodeURIComponent(section)}` : ""}`;

/** words / 200, at least one minute */
export function readingStats(md: string): { words: number; minutes: number } {
  const words = md.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  return { words, minutes: Math.max(1, Math.round(words / 200)) };
}
