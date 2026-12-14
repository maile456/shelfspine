import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SHOWCASE_BOOKS } from '../data/catalog';
import {
  getPosterDimensions,
  renderPosterToCanvas,
  tokenizeVerticalTitle,
} from './posterCanvas';
import type { PosterOptions } from '../types/book';

function createMockCanvasContext() {
  const gradient = { addColorStop: vi.fn() };
  return {
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    arcTo: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    setLineDash: vi.fn(),
    drawImage: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    measureText: vi.fn((text: string) => ({ width: text.length * 16 })),
  };
}

describe('posterCanvas native 2D rendering engine', () => {
  it('returns exact HD canvas dimensions for 3:4, 9:16, and 1:1 ratios', () => {
    expect(getPosterDimensions('3:4')).toEqual({ width: 1200, height: 1600 });
    expect(getPosterDimensions('9:16')).toEqual({ width: 1080, height: 1920 });
    expect(getPosterDimensions('1:1')).toEqual({ width: 1200, height: 1200 });
  });

  it('tokenizes mixed CJK, punctuation, and ASCII runs for vertical spines', () => {
    const tokens = tokenizeVerticalTitle('嫌疑人 X 的献身');
    expect(tokens.find((t) => t.text === 'X')?.rotate90).toBe(true);
    expect(tokens.find((t) => t.text === '嫌')?.rotate90).toBe(false);

    const colonTokens = tokenizeVerticalTitle('三体：黑暗森林');
    expect(colonTokens.find((t) => t.text === '：')?.rotate90).toBe(true);
  });

  it('renders bookshelf wall, quote card, and bookshop receipt cleanly without runtime errors', async () => {
    const mockCtx = createMockCanvasContext();
    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;

    const baseOpts: PosterOptions = {
      kind: 'shelf',
      ratio: '3:4',
      themeId: 'oak',
      title: '2026 我的年度书架',
      subtitle: '',
      signature: 'ShelfSpine',
      showQuoteFooter: true,
      selectedBookId: DEFAULT_SHOWCASE_BOOKS[0].id,
      onlyFinished: false,
      includeRatings: true,
    };

    await renderPosterToCanvas(fakeCanvas, DEFAULT_SHOWCASE_BOOKS, baseOpts, 'zh');
    expect(fakeCanvas.width).toBe(1200);
    expect(fakeCanvas.height).toBe(1600);
    expect(mockCtx.fillText).toHaveBeenCalled();

    await renderPosterToCanvas(
      fakeCanvas,
      DEFAULT_SHOWCASE_BOOKS,
      { ...baseOpts, kind: 'quote', ratio: '9:16', themeId: 'walnut' },
      'zh'
    );
    expect(fakeCanvas.width).toBe(1080);
    expect(fakeCanvas.height).toBe(1920);

    await renderPosterToCanvas(
      fakeCanvas,
      DEFAULT_SHOWCASE_BOOKS,
      { ...baseOpts, kind: 'receipt', ratio: '1:1', themeId: 'matcha' },
      'en'
    );
    expect(fakeCanvas.width).toBe(1200);
    expect(fakeCanvas.height).toBe(1200);
  });
});
