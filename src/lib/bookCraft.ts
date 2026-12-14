import type { Book, BookCategory, BookFormat, ShelfTheme, ShelfThemeId, SpinePalette } from '../types/book';

export const SPINE_PALETTES: SpinePalette[] = [
  { id: 'indigo', nameZh: '黛蓝', nameEn: 'Indigo', bg: '#2B3F56', ink: '#F3EFE6', accent: '#D8B884' },
  { id: 'vermilion', nameZh: '朱砂', nameEn: 'Vermilion', bg: '#9E4433', ink: '#F9F4EC', accent: '#EFE4D2' },
  { id: 'moss', nameZh: '苔绿', nameEn: 'Moss', bg: '#3E5746', ink: '#F2F0E8', accent: '#D9C9A5' },
  { id: 'rice', nameZh: '米宣', nameEn: 'Rice Paper', bg: '#ECE4D6', ink: '#26231F', accent: '#9E4433' },
  { id: 'ochre', nameZh: '赭石', nameEn: 'Ochre', bg: '#B27242', ink: '#FCF8F0', accent: '#F2E5CF' },
  { id: 'slate', nameZh: '鸦青', nameEn: 'Charcoal', bg: '#2C3137', ink: '#ECE8DF', accent: '#C8A878' },
  { id: 'plum', nameZh: '紫檀', nameEn: 'Plumwood', bg: '#5D3B46', ink: '#F6F0EA', accent: '#DFC5A7' },
  { id: 'celadon', nameZh: '霁青', nameEn: 'Celadon', bg: '#658085', ink: '#FAF8F3', accent: '#EAE3D2' },
  { id: 'tea', nameZh: '茶褐', nameEn: 'Roasted Tea', bg: '#6E5542', ink: '#F7F1E7', accent: '#DECAA8' },
  { id: 'ginkgo', nameZh: '藤黄', nameEn: 'Ginkgo', bg: '#C99E49', ink: '#262017', accent: '#F6EFE0' },
  { id: 'rose', nameZh: '枯玫', nameEn: 'Dried Rose', bg: '#A26E6F', ink: '#FCF7F3', accent: '#F1E6DB' },
  { id: 'ash', nameZh: '银鼠', nameEn: 'Warm Ash', bg: '#C7C2B7', ink: '#22201D', accent: '#485A6B' },
];

export const SHELF_THEMES: Record<ShelfThemeId, ShelfTheme> = {
  oak: {
    id: 'oak',
    nameZh: '松木书房',
    nameEn: 'Kyoto Oak',
    isDark: false,
    pageBg: '#F4EFE6',
    surfaceBg: '#FBF8F3',
    surfaceElevated: '#FFFFFF',
    border: '#E5DDD0',
    textPrimary: '#1F1C18',
    textSecondary: '#5A534A',
    textMuted: '#8D8478',
    accent: '#9E4433',
    accentSoft: '#F3E3DC',
    wallBg: '#EFE8DC',
    wallGradTop: '#F3EDE3',
    wallGradBottom: '#E7DECE',
    plankTop: '#DFC39B',
    plankFront: '#C6A377',
    plankBottom: '#9E7D54',
    plankGrain: 'rgba(116, 82, 42, 0.14)',
    plankShadow: 'rgba(54, 38, 20, 0.22)',
    plaqueBg: '#F6EFE2',
    plaqueText: '#6F583D',
  },
  gallery: {
    id: 'gallery',
    nameZh: '宣纸画廊',
    nameEn: 'Gallery Paper',
    isDark: false,
    pageBg: '#F7F7F4',
    surfaceBg: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#E6E4DE',
    textPrimary: '#171716',
    textSecondary: '#555450',
    textMuted: '#8B8983',
    accent: '#2B445E',
    accentSoft: '#E7EEF4',
    wallBg: '#F2F1ED',
    wallGradTop: '#F6F5F2',
    wallGradBottom: '#EAE8E2',
    plankTop: '#ECEAE4',
    plankFront: '#DFDDD6',
    plankBottom: '#C5C2B9',
    plankGrain: 'rgba(0, 0, 0, 0.03)',
    plankShadow: 'rgba(20, 20, 18, 0.13)',
    plaqueBg: '#FAF9F6',
    plaqueText: '#57554F',
  },
  walnut: {
    id: 'walnut',
    nameZh: '深夜书斋',
    nameEn: 'Dark Walnut',
    isDark: true,
    pageBg: '#141311',
    surfaceBg: '#1C1A17',
    surfaceElevated: '#24211D',
    border: '#312C26',
    textPrimary: '#F2EDE4',
    textSecondary: '#B8B0A3',
    textMuted: '#827A6E',
    accent: '#D59D58',
    accentSoft: '#2E251A',
    wallBg: '#191714',
    wallGradTop: '#1E1B17',
    wallGradBottom: '#13110F',
    plankTop: '#4A382B',
    plankFront: '#33261D',
    plankBottom: '#1E1610',
    plankGrain: 'rgba(255, 224, 184, 0.06)',
    plankShadow: 'rgba(0, 0, 0, 0.52)',
    plaqueBg: '#27201A',
    plaqueText: '#CFA97A',
  },
  matcha: {
    id: 'matcha',
    nameZh: '京都苔庭',
    nameEn: 'Kyoto Moss',
    isDark: false,
    pageBg: '#EDF0E9',
    surfaceBg: '#F8FAF5',
    surfaceElevated: '#FFFFFF',
    border: '#DAE0D3',
    textPrimary: '#1E241E',
    textSecondary: '#515B51',
    textMuted: '#818C81',
    accent: '#3F6248',
    accentSoft: '#E2ECE4',
    wallBg: '#E6EAE0',
    wallGradTop: '#ECEFE7',
    wallGradBottom: '#DCE2D4',
    plankTop: '#DDD5BE',
    plankFront: '#C8BE9F',
    plankBottom: '#A69B7B',
    plankGrain: 'rgba(72, 66, 45, 0.10)',
    plankShadow: 'rgba(32, 42, 30, 0.18)',
    plaqueBg: '#F4F3EA',
    plaqueText: '#4F5A4B',
  },
};

export const CATEGORY_META: Record<
  BookCategory,
  { zh: string; en: string; color: string }
> = {
  fiction: { zh: '文学小说', en: 'Fiction', color: '#9E4433' },
  humanities: { zh: '社科人文', en: 'Humanities', color: '#2B3F56' },
  psychology: { zh: '心理成长', en: 'Mind & Growth', color: '#3E5746' },
  business: { zh: '商业思考', en: 'Business', color: '#B27242' },
  design: { zh: '设计审美', en: 'Design & Art', color: '#658085' },
  scifi: { zh: '科幻悬疑', en: 'Sci-Fi', color: '#5D3B46' },
  biography: { zh: '传记随笔', en: 'Essays & Bio', color: '#6E5542' },
};

export const FORMAT_META: Record<
  BookFormat,
  { zh: string; en: string; heightRatio: number }
> = {
  pocket: { zh: '文库口袋本', en: 'Pocket', heightRatio: 0.80 },
  standard: { zh: '大32开平装', en: 'Standard', heightRatio: 0.90 },
  hardcover: { zh: '16开精装', en: 'Hardcover', heightRatio: 0.98 },
  tall: { zh: '典藏画册', en: 'Tall Edition', heightRatio: 1.05 },
};

/**
 * Compute authentic physical spine width in pixels from page count.
 * Scales smoothly from slim essays (~120p) to hefty hardcovers (~800p).
 */
export function computeSpineWidth(pages: number, compact = false): number {
  const safePages = Math.max(60, Math.min(1200, Math.round(pages || 260)));
  if (compact) {
    return Math.round(30 + ((safePages - 60) / 1140) * 24);
  }
  return Math.round(38 + ((safePages - 60) / 1140) * 32);
}

/**
 * Compute authentic physical spine height in pixels based on book format & subtle deterministic variance.
 */
export function computeSpineHeight(
  format: BookFormat,
  seedKey: string,
  baseHeight = 228
): number {
  const ratio = FORMAT_META[format]?.heightRatio ?? 0.9;
  const variance = (hashString(seedKey) % 11) - 5; // -5..+5px organic variation
  return Math.round(baseHeight * ratio + variance);
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Convert hex color to HSL for "Sort Bookshelf by Color" rainbow/Morandi arrangement.
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s, l };
}

/**
 * Sort books cleanly by selected mode, including Morandi chromatic spectrum order.
 */
export function sortBooks(books: Book[], mode: string): Book[] {
  const copy = [...books];
  switch (mode) {
    case 'color': {
      return copy.sort((a, b) => {
        const ha = hexToHsl(a.spineColor);
        const hb = hexToHsl(b.spineColor);
        // Group very low-saturation neutrals (rice paper / ash / charcoal) cleanly on the right
        const aNeutral = ha.s < 0.14 ? 1 : 0;
        const bNeutral = hb.s < 0.14 ? 1 : 0;
        if (aNeutral !== bNeutral) return aNeutral - bNeutral;
        if (aNeutral === 1) return hb.l - ha.l;
        // Order warm -> earthy -> sage -> ocean -> plum smoothly
        const hueA = (ha.h + 15) % 360;
        const hueB = (hb.h + 15) % 360;
        if (Math.abs(hueA - hueB) > 4) return hueA - hueB;
        return hb.l - ha.l;
      });
    }
    case 'date':
      return copy.sort((a, b) => {
        const da = a.finishedAt || '0000-00-00';
        const db = b.finishedAt || '0000-00-00';
        if (da !== db) return db.localeCompare(da);
        return b.createdAt - a.createdAt;
      });
    case 'rating':
      return copy.sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return Number(Boolean(b.favorite)) - Number(Boolean(a.favorite));
      });
    case 'pages':
      return copy.sort((a, b) => b.pages - a.pages);
    case 'height':
      return copy.sort(
        (a, b) =>
          (FORMAT_META[b.format]?.heightRatio ?? 0.9) -
            (FORMAT_META[a.format]?.heightRatio ?? 0.9) || b.pages - a.pages
      );
    default:
      return copy;
  }
}

/**
 * Compute readable text ink color (#F8F4EC or #22201D) for any custom hex spine color.
 */
export function pickReadableInk(hex: string): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 158 ? '#23201C' : '#F6F2EA';
}

/**
 * Pick a harmonious palette automatically from a book title so custom entry needs zero fuss.
 */
export function autoPaletteFromTitle(title: string): SpinePalette {
  const idx = hashString(title || 'book') % SPINE_PALETTES.length;
  return SPINE_PALETTES[idx];
}

/**
 * Physical reading statistics & tangible real-world analogies.
 */
export interface ReadingAlmanac {
  totalBooks: number;
  finishedCount: number;
  readingCount: number;
  wishlistCount: number;
  totalPages: number;
  finishedPages: number;
  stackHeightCm: number; // ~0.64 cm per 100 pages + 0.35cm covers per book
  estimatedHours: number; // ~1.7 minutes per page
  estimatedWordsTenK: number; // ~650 CJK chars/page -> 万字
  averageRating: number;
  monthlyCounts: { month: number; count: number; pages: number }[];
  categoryBreakdown: { category: BookCategory; count: number; pages: number; share: number }[];
  favorites: Book[];
  topQuotes: Book[];
}

export function computeReadingAlmanac(books: Book[]): ReadingAlmanac {
  const finished = books.filter((b) => b.status === 'finished');
  const reading = books.filter((b) => b.status === 'reading');
  const wishlist = books.filter((b) => b.status === 'wishlist');

  const totalPages = books.reduce((sum, b) => sum + (b.pages || 0), 0);
  const finishedPages = finished.reduce((sum, b) => sum + (b.pages || 0), 0);

  // Physical thickness: paper (~0.0064 cm/page) + front/back cover board (~0.32 cm per book)
  const stackHeightCm = Number(
    (finishedPages * 0.0064 + finished.length * 0.32).toFixed(1)
  );
  const estimatedHours = Math.round((finishedPages * 1.65) / 60);
  const estimatedWordsTenK = Number(((finishedPages * 620) / 10000).toFixed(1));

  const rated = books.filter((b) => b.rating > 0);
  const averageRating =
    rated.length > 0
      ? Number((rated.reduce((s, b) => s + b.rating, 0) / rated.length).toFixed(1))
      : 0;

  const monthlyCounts = Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    count: 0,
    pages: 0,
  }));

  for (const b of finished) {
    if (b.finishedAt && /^\d{4}-\d{2}/.test(b.finishedAt)) {
      const m = parseInt(b.finishedAt.slice(5, 7), 10);
      if (m >= 1 && m <= 12) {
        monthlyCounts[m - 1].count += 1;
        monthlyCounts[m - 1].pages += b.pages || 0;
      }
    }
  }

  const catMap = new Map<BookCategory, { count: number; pages: number }>();
  for (const b of books) {
    const prev = catMap.get(b.category) ?? { count: 0, pages: 0 };
    catMap.set(b.category, { count: prev.count + 1, pages: prev.pages + (b.pages || 0) });
  }

  const categoryBreakdown = Array.from(catMap.entries())
    .map(([category, v]) => ({
      category,
      count: v.count,
      pages: v.pages,
      share: books.length > 0 ? Math.round((v.count / books.length) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || b.pages - a.pages);

  const favorites = books
    .filter((b) => b.favorite || b.rating >= 5)
    .sort((a, b) => Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)) || b.rating - a.rating);

  const topQuotes = books.filter((b) => b.quote && b.quote.trim().length > 0);

  return {
    totalBooks: books.length,
    finishedCount: finished.length,
    readingCount: reading.length,
    wishlistCount: wishlist.length,
    totalPages,
    finishedPages,
    stackHeightCm,
    estimatedHours,
    estimatedWordsTenK,
    averageRating,
    monthlyCounts,
    categoryBreakdown,
    favorites,
    topQuotes,
  };
}

/**
 * Partition books cleanly into visually balanced multi-tier wooden shelves
 * (e.g. 14 books with capacity 11 -> 7 + 7 instead of lopsided 11 + 3).
 */
export function partitionIntoShelves(books: Book[], maxPerShelf: number): Book[][] {
  if (books.length === 0) return [];
  const cap = Math.max(3, maxPerShelf);
  const tierCount = Math.ceil(books.length / cap);
  const perTier = Math.ceil(books.length / tierCount);
  const rows: Book[][] = [];
  for (let i = 0; i < books.length; i += perTier) {
    rows.push(books.slice(i, i + perTier));
  }
  return rows;
}
