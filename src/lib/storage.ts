import { DEFAULT_SHOWCASE_BOOKS } from '../data/catalog';
import type { Book, ShelfSettings } from '../types/book';

export const BOOKS_STORAGE_KEY = 'shelfspine_books_v1';
export const SETTINGS_STORAGE_KEY = 'shelfspine_settings_v1';

export const DEFAULT_SETTINGS: ShelfSettings = {
  shelfTitle: '2026 我的纸脊书房',
  ownerSignature: 'ShelfSpine · 私人阅览室',
  theme: 'oak',
  language: 'zh',
  soundEnabled: true,
  showShelfLabels: true,
  readingGoal: 24,
};

export function loadBooks(): Book[] {
  try {
    const raw = localStorage.getItem(BOOKS_STORAGE_KEY);
    if (!raw) return DEFAULT_SHOWCASE_BOOKS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_SHOWCASE_BOOKS;
    return parsed.filter(isValidBook);
  } catch {
    return DEFAULT_SHOWCASE_BOOKS;
  }
}

export function saveBooks(books: Book[]): void {
  try {
    localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): ShelfSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ShelfSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function isValidBook(item: unknown): item is Book {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    obj.title.trim().length > 0 &&
    typeof obj.pages === 'number' &&
    Number.isFinite(obj.pages)
  );
}

export interface BackupPayload {
  app: 'shelfspine';
  version: 1;
  exportedAt: string;
  settings: ShelfSettings;
  books: Book[];
}

export function serializeBackup(books: Book[], settings: ShelfSettings): string {
  const payload: BackupPayload = {
    app: 'shelfspine',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    books,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): { books: Book[]; settings?: Partial<ShelfSettings> } | null {
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) {
      const valid = data.filter(isValidBook);
      return valid.length > 0 ? { books: valid } : null;
    }
    if (data && typeof data === 'object' && Array.isArray(data.books)) {
      const valid = data.books.filter(isValidBook);
      if (valid.length === 0 && data.books.length > 0) return null;
      return {
        books: valid,
        settings: data.settings && typeof data.settings === 'object' ? data.settings : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const text = String(value ?? '');
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Generates UTF-8 BOM CSV so Microsoft Excel displays Chinese characters cleanly.
 */
export function buildReadingCsv(books: Book[]): string {
  const headers = [
    '书名',
    '作者',
    '出版社',
    '页数',
    '状态',
    '分类',
    '评分',
    '读完日期',
    '年度私藏',
    '高光书摘',
    '读后笔记',
  ];
  const rows = books.map((b) =>
    [
      b.title,
      b.author,
      b.publisher || '',
      b.pages,
      b.status,
      b.category,
      b.rating,
      b.finishedAt || '',
      b.favorite ? '是' : '否',
      b.quote || '',
      b.notes || '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return `\uFEFF${headers.join(',')}\r\n${rows.join('\r\n')}`;
}

export function triggerDownloadBlob(content: Blob | string, filename: string, mime = 'text/plain'): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Compresses an uploaded cover image purely in-browser to a crisp lightweight JPEG data URL.
 */
export function compressCoverImage(file: File, maxDimension = 520, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
