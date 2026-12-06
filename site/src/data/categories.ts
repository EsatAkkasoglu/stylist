// Turkish UI labels for the style catalogue's English categories and formats (docs/style-template.md).
// The data stays English; only the site translates. An unknown value shows as it is.
const CATEGORY_TR: Record<string, string> = {
  "Cartoons": "Çizgi Film",
  "Painting & Illustration": "Resim ve İllüstrasyon",
  "Print & Printmaking": "Baskı ve Baskıresim",
  "Traditional Crafts": "Geleneksel Zanaatlar",
  "Graphic & Type": "Grafik ve Tipografi",
  "Line Diagrams": "Çizgi Diyagramlar",
  "Sketch & Board": "Eskiz ve Tahta",
  "3D & Miniature": "3D ve Minyatür",
  "Screens & Interfaces": "Ekranlar ve Arayüzler",
  "Instruments & Evidence": "Cihazlar ve Kanıtlar",
  "Data & Maps": "Veri ve Haritalar",
  "Edit & Documentary": "Kurgu ve Belgesel",
  "Film & Tape": "Film ve Bant",
  "Light & Lines": "Işık ve Çizgiler",
  "Games": "Oyunlar",
};
const FORMAT_TR: Record<string, string> = { narrated: "anlatımlı", "music-led": "müzik", art: "sanat", promo: "tanıtım" };

export const CATEGORIES = Object.keys(CATEGORY_TR);
export const categoryLabel = (c: string) => CATEGORY_TR[c] ?? c;
export const formatLabel = (f: string) => FORMAT_TR[f] ?? f;
