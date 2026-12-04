export const OCCASIONS = ["work", "school", "everyday"] as const;

export type Occasion = (typeof OCCASIONS)[number];

export type Outfit = {
  id: string;
  name: string;
  occasion: Occasion;
  tags: string[];
  pieces: string[];
  note: string;
  image: string;
};

export const OCCASION_COPY: Record<Occasion, { label: string; line: string }> = {
  work: {
    label: "Work",
    line: "Offices, meetings, and looking settled.",
  },
  school: {
    label: "School",
    line: "Campus days that still feel like you.",
  },
  everyday: {
    label: "Everyday",
    line: "Coffee, errands, and nothing fussy.",
  },
};

export const DEFAULT_ACCENT = "#c4536a";

export const COLOR_CHOICES = [
  { name: "Rose", value: "#c4536a" },
  { name: "Plum", value: "#7d4e7a" },
  { name: "Sage", value: "#5d7a62" },
  { name: "Sea", value: "#3c6e84" },
  { name: "Amber", value: "#c4843a" },
  { name: "Ink", value: "#3a3340" },
] as const;

export const outfits: Outfit[] = [
  {
    id: "ivory-set",
    name: "Ivory set",
    occasion: "work",
    tags: ["tailored", "neutral", "layers"],
    pieces: ["Cream double-breasted blazer", "Matching trousers", "White top"],
    note: "A matching blazer and trouser. The morning already feels decided.",
    image: "/looks/ivory-blazer.jpg",
  },
  {
    id: "blush-tailoring",
    name: "Blush tailoring",
    occasion: "work",
    tags: ["tailored", "color", "layers"],
    pieces: ["Black blazer", "Blush wide trousers", "White shirt"],
    note: "Black tailoring with blush trousers. Sharp, and a little soft.",
    image: "/looks/blush-tailoring.jpg",
  },
  {
    id: "crisp-shirt",
    name: "Crisp shirt",
    occasion: "work",
    tags: ["tailored", "neutral", "shirt"],
    pieces: ["White button-down", "Black trousers", "Black heels"],
    note: "A white shirt and black trousers. Reliable, and still considered.",
    image: "/looks/crisp-shirt.jpg",
  },
  {
    id: "campus-denim",
    name: "Campus denim",
    occasion: "school",
    tags: ["casual", "denim", "neutral"],
    pieces: ["White tee", "Light wide jeans", "Black belt"],
    note: "A white tee and wide jeans. Easy to sit in, easy to walk in.",
    image: "/looks/campus-denim.jpg",
  },
  {
    id: "powder-coat",
    name: "Powder coat",
    occasion: "school",
    tags: ["coat", "color", "layers"],
    pieces: ["Powder blue coat", "White tee", "Jeans", "White sneakers"],
    note: "A light coat over jeans and sneakers, for the walk between classes.",
    image: "/looks/powder-coat.jpg",
  },
  {
    id: "butter-jacket",
    name: "Butter jacket",
    occasion: "school",
    tags: ["color", "casual", "layers"],
    pieces: ["Butter yellow jacket", "White top", "Blue jeans"],
    note: "A yellow jacket you can throw on. Bright without trying too hard.",
    image: "/looks/butter-jacket.jpg",
  },
  {
    id: "garden-dress",
    name: "Garden dress",
    occasion: "everyday",
    tags: ["dress", "light", "color"],
    pieces: ["White floral midi dress"],
    note: "A white dress with small flowers, for a day that is mostly yours.",
    image: "/looks/garden-dress.jpg",
  },
  {
    id: "cloud-shirt",
    name: "Cloud shirt",
    occasion: "everyday",
    tags: ["shirt", "casual", "light"],
    pieces: ["Oversized white shirt", "Black shorts", "Black heels"],
    note: "An oversized white shirt. Cool, simple, and done.",
    image: "/looks/cloud-shirt.jpg",
  },
  {
    id: "burgundy-column",
    name: "Burgundy column",
    occasion: "everyday",
    tags: ["dress", "color", "tailored"],
    pieces: ["Burgundy column dress", "Black heels"],
    note: "A short burgundy dress. One piece, and the day is dressed.",
    image: "/looks/burgundy-dress.jpg",
  },
];

export function isOccasion(value: string): value is Occasion {
  return (OCCASIONS as readonly string[]).includes(value);
}

export function outfitById(id: string): Outfit | undefined {
  return outfits.find((outfit) => outfit.id === id);
}

export function isAccent(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function similarLooks(id: string): Outfit[] {
  const outfit = outfitById(id);
  if (!outfit) return [];
  return outfits
    .filter((other) => other.id !== outfit.id && other.tags.some((tag) => outfit.tags.includes(tag)))
    .map((other) => ({
      other,
      score:
        other.tags.filter((tag) => outfit.tags.includes(tag)).length +
        (other.occasion === outfit.occasion ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.other);
}

export function suggestionFor(occasion: Occasion, day: string) {
  const pool = outfits.filter((outfit) => outfit.occasion === occasion);
  const start = hash(`${day}:${occasion}`) % pool.length;
  const looks = [...pool.slice(start), ...pool.slice(0, start)];
  const similar = Object.fromEntries(looks.map((outfit) => [outfit.id, similarLooks(outfit.id)]));
  return {
    day,
    occasion,
    featuredId: looks[0]?.id ?? "",
    looks,
    similar,
  };
}

export function dayInTimeZone(timeZone: string, now = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) return formatted;
  } catch {
    // Invalid time zone names throw. Fall through to UTC.
  }
  return now.toISOString().slice(0, 10);
}

export function inkFor(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72 ? "#2a2224" : "#fffdfb";
}
