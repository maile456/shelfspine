import { describe, expect, it } from 'vitest';
import { DEFAULT_SHOWCASE_BOOKS } from '../data/catalog';
import {
  autoPaletteFromTitle,
  computeReadingAlmanac,
  computeSpineHeight,
  computeSpineWidth,
  hexToHsl,
  partitionIntoShelves,
  pickReadableInk,
  sortBooks,
} from './bookCraft';
import { buildReadingCsv, parseBackupJson, serializeBackup, DEFAULT_SETTINGS } from './storage';

describe('bookCraft domain engine', () => {
  it('scales physical spine width proportionally with page count', () => {
    const slim = computeSpineWidth(120);
    const medium = computeSpineWidth(320);
    const thick = computeSpineWidth(720);
    expect(slim).toBeLessThan(medium);
    expect(medium).toBeLessThan(thick);
    expect(computeSpineWidth(20)).toBeGreaterThanOrEqual(38);
  });

  it('computes distinct heights across pocket, standard, hardcover, and tall formats', () => {
    const pocket = computeSpineHeight('pocket', 'same-seed', 220);
    const standard = computeSpineHeight('standard', 'same-seed', 220);
    const hardcover = computeSpineHeight('hardcover', 'same-seed', 220);
    const tall = computeSpineHeight('tall', 'same-seed', 220);
    expect(pocket).toBeLessThan(standard);
    expect(standard).toBeLessThan(hardcover);
    expect(hardcover).toBeLessThan(tall);
  });

  it('sorts books by chromatic harmony, rating, date, and pages without mutating input', () => {
    const originalIds = DEFAULT_SHOWCASE_BOOKS.map((b) => b.id);
    const byColor = sortBooks(DEFAULT_SHOWCASE_BOOKS, 'color');
    const byPages = sortBooks(DEFAULT_SHOWCASE_BOOKS, 'pages');
    const byDate = sortBooks(DEFAULT_SHOWCASE_BOOKS, 'date');

    expect(DEFAULT_SHOWCASE_BOOKS.map((b) => b.id)).toEqual(originalIds);
    expect(byColor).toHaveLength(DEFAULT_SHOWCASE_BOOKS.length);
    expect(byPages[0].pages).toBeGreaterThanOrEqual(byPages[byPages.length - 1].pages);
    expect(byDate[0].finishedAt).toBe('2026-12-03');
  });

  it('picks high-contrast ink automatically for light and dark custom colors', () => {
    expect(pickReadableInk('#F5F0E6')).toBe('#23201C');
    expect(pickReadableInk('#1D2838')).toBe('#F6F2EA');
    expect(hexToHsl('#9E4433').s).toBeGreaterThan(0.3);
    expect(autoPaletteFromTitle('长安的荔枝').bg).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it('computes accurate physical reading almanac metrics', () => {
    const almanac = computeReadingAlmanac(DEFAULT_SHOWCASE_BOOKS);
    expect(almanac.totalBooks).toBe(14);
    expect(almanac.finishedCount).toBe(13);
    expect(almanac.readingCount).toBe(1);
    expect(almanac.stackHeightCm).toBeGreaterThan(20);
    expect(almanac.estimatedHours).toBeGreaterThan(80);
    expect(almanac.monthlyCounts).toHaveLength(12);
    expect(almanac.categoryBreakdown.length).toBeGreaterThanOrEqual(5);
    expect(almanac.favorites.length).toBeGreaterThan(0);
  });

  it('partitions books cleanly into visually balanced shelf rows', () => {
    const rows = partitionIntoShelves(DEFAULT_SHOWCASE_BOOKS, 6);
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => r.length)).toEqual([5, 5, 4]);
    const desktopRows = partitionIntoShelves(DEFAULT_SHOWCASE_BOOKS, 11);
    expect(desktopRows.map((r) => r.length)).toEqual([7, 7]);
    expect(partitionIntoShelves([], 6)).toEqual([]);
  });

  it('round-trips JSON backups and emits UTF-8 BOM CSV safely', () => {
    const json = serializeBackup(DEFAULT_SHOWCASE_BOOKS, DEFAULT_SETTINGS);
    const restored = parseBackupJson(json);
    expect(restored).not.toBeNull();
    expect(restored?.books).toHaveLength(DEFAULT_SHOWCASE_BOOKS.length);
    expect(restored?.settings?.shelfTitle).toBe(DEFAULT_SETTINGS.shelfTitle);
    expect(parseBackupJson('{invalid-json')).toBeNull();

    const csv = buildReadingCsv(DEFAULT_SHOWCASE_BOOKS);
    expect(csv.startsWith('\uFEFF书名,作者')).toBe(true);
    expect(csv).toContain('长安的荔枝');
  });
});
