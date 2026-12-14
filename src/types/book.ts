export type Language = 'zh' | 'en';

export type ShelfThemeId = 'oak' | 'gallery' | 'walnut' | 'matcha';

export type BookStatus = 'finished' | 'reading' | 'wishlist';

export type BookCategory =
  | 'fiction'
  | 'humanities'
  | 'psychology'
  | 'business'
  | 'design'
  | 'scifi'
  | 'biography';

export type BindingStyle =
  | 'cloth'
  | 'editorial'
  | 'penguin'
  | 'obi'
  | 'foil'
  | 'minimal';

export type BookFormat = 'pocket' | 'standard' | 'hardcover' | 'tall';

export type SortMode = 'manual' | 'color' | 'date' | 'rating' | 'pages' | 'height';

export type ActiveTab = 'shelf' | 'gallery' | 'almanac';

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  pages: number;
  status: BookStatus;
  category: BookCategory;
  rating: number; // 0 to 5
  finishedAt?: string; // YYYY-MM-DD
  spineColor: string; // hex
  inkColor: string; // hex
  accentColor?: string; // optional obi / foil tint
  binding: BindingStyle;
  format: BookFormat;
  obiText?: string;
  quote?: string;
  notes?: string;
  favorite?: boolean;
  coverImage?: string; // local data URL
  createdAt: number;
}

export interface CatalogBook {
  catalogId: string;
  title: string;
  author: string;
  publisher: string;
  pages: number;
  category: BookCategory;
  spineColor: string;
  inkColor: string;
  accentColor?: string;
  binding: BindingStyle;
  format: BookFormat;
  obiText?: string;
  quote: string;
  recommendedRating?: number;
}

export interface ShelfSettings {
  shelfTitle: string;
  ownerSignature: string;
  theme: ShelfThemeId;
  language: Language;
  soundEnabled: boolean;
  showShelfLabels: boolean;
  readingGoal: number;
}

export interface SpinePalette {
  id: string;
  nameZh: string;
  nameEn: string;
  bg: string;
  ink: string;
  accent: string;
}

export interface ShelfTheme {
  id: ShelfThemeId;
  nameZh: string;
  nameEn: string;
  isDark: boolean;
  pageBg: string;
  surfaceBg: string;
  surfaceElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  wallBg: string;
  wallGradTop: string;
  wallGradBottom: string;
  plankTop: string;
  plankFront: string;
  plankBottom: string;
  plankGrain: string;
  plankShadow: string;
  plaqueBg: string;
  plaqueText: string;
}

export type PosterKind = 'shelf' | 'quote' | 'receipt';
export type PosterRatio = '3:4' | '9:16' | '1:1';

export interface PosterOptions {
  kind: PosterKind;
  ratio: PosterRatio;
  themeId: ShelfThemeId;
  title: string;
  subtitle: string;
  signature: string;
  showQuoteFooter: boolean;
  selectedBookId: string;
  onlyFinished: boolean;
  includeRatings: boolean;
}
