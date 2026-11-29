// Turkish copy and placement for the router's tools. The live tools/list stays the source of truth for names,
// schemas and descriptions; this only adds how the studio presents each one.
import type { ViewId } from "../state/store";

export interface ToolMeta {
  tr: string;          // short Turkish title
  blurb: string;       // one Turkish sentence: what it gives you
  view: ViewId;        // where the studio lets you run it
  order: number;       // pipeline order (build_brief first)
}

export const TOOL_META: Record<string, ToolMeta> = {
  build_brief: { tr: "Üretim brifi", blurb: "İsteği ve seçilen stili, kullanıcının Claude'unun izleyeceği tek bir üretim brifinde birleştirir.", view: "plan", order: 1 },
  list_styles: { tr: "Stil kataloğu", blurb: "100 film stilini Türkçe ve İngilizce adları, kategorisi ve kullanım alanlarıyla listeler.", view: "styles", order: 2 },
  get_style: { tr: "Stil kuralları", blurb: "Bir stilin sabit kuralları: renk, tipografi, kamera, ses paleti, tuzaklar ve Stylist katmanı.", view: "styles", order: 3 },
  plan_edit: { tr: "Kurgu planı", blurb: "İçerik adımlarını bu stilin kendi kamera ve geçiş diliyle çekim çekim kurguya çevirir.", view: "plan", order: 4 },
  get_guide: { tr: "Üretim rehberi", blurb: "Yaratıcı, müzik, ses, hareket, 3D, Blender, operatör ve çizgi film rehberleri.", view: "guides", order: 5 },
  search_sfx: { tr: "Ses efekti arama", blurb: "CC0 ses kütüphanesini rol, parlaklık, atak ve süreye göre akustik olarak arar.", view: "sound", order: 6 },
  get_kit: { tr: "Üretim kiti", blurb: "Kullanıcının projesinde çalışan test edilmiş kod: miks, kapılar, kamera rig'i, Blender, çizgi film motoru.", view: "kit", order: 7 },
};

export const toolMeta = (name: string): ToolMeta =>
  TOOL_META[name] ?? { tr: name, blurb: "", view: "overview", order: 99 };

/** the view's accent (tokens.css --color-hue-*), for inline style props */
export const hue = (id: ViewId) => `var(--color-hue-${id})`;

export const VIEWS: { id: ViewId; tr: string; hint: string }[] = [
  { id: "overview", tr: "Genel bakış", hint: "7 araç ve akış" },
  { id: "styles", tr: "Stiller", hint: "100 film stili" },
  { id: "plan", tr: "Kurgu", hint: "Brif ve kurgu planı" },
  { id: "sound", tr: "Ses", hint: "CC0 ses efektleri" },
  { id: "guides", tr: "Rehberler", hint: "Üretim kuralları" },
  { id: "kit", tr: "Kit", hint: "Projeye kopyalanan dosyalar" },
  { id: "connect", tr: "Bağlan", hint: "Claude'a ekle" },
];
