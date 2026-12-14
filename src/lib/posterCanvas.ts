import {
  CATEGORY_META,
  FORMAT_META,
  SHELF_THEMES,
  computeReadingAlmanac,
  hashString,
} from './bookCraft';
import type { Book, Language, PosterOptions, PosterRatio, ShelfTheme } from '../types/book';

export interface PosterDimensions {
  width: number;
  height: number;
}

export function getPosterDimensions(ratio: PosterRatio): PosterDimensions {
  switch (ratio) {
    case '9:16':
      return { width: 1080, height: 1920 };
    case '1:1':
      return { width: 1200, height: 1200 };
    case '3:4':
    default:
      return { width: 1200, height: 1600 };
  }
}

const SERIF_FONT = '"Songti SC", "Noto Serif SC", "Source Han Serif SC", "STSong", Georgia, serif';
const SANS_FONT = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, sans-serif';
const MONO_FONT = '"SF Mono", "JetBrains Mono", Consolas, ui-monospace, monospace';

export interface VerticalGlyphToken {
  text: string;
  rotate90: boolean;
}

/**
 * Tokenizes mixed CJK/ASCII titles for vertical spine typesetting.
 * Keeps CJK glyphs upright and rotates ASCII/number runs & CJK directional punctuation 90deg.
 */
export function tokenizeVerticalTitle(title: string): VerticalGlyphToken[] {
  const clean = title.trim();
  if (!clean) return [];

  const tokens: VerticalGlyphToken[] = [];
  let asciiBuf = '';

  const flushAscii = () => {
    if (asciiBuf.trim()) {
      tokens.push({ text: asciiBuf.trim(), rotate90: true });
    }
    asciiBuf = '';
  };

  for (const ch of Array.from(clean)) {
    const code = ch.charCodeAt(0);
    const isAscii = code >= 32 && code <= 126;
    if (isAscii) {
      asciiBuf += ch;
      continue;
    }
    flushAscii();
    const rotatePunct = '：:《》〈〉（）()「」『』—–·'.includes(ch);
    tokens.push({ text: ch, rotate90: rotatePunct });
  }
  flushAscii();
  return tokens;
}

/**
 * Wraps CJK + Latin text cleanly inside a pixel width budget for Canvas 2D.
 */
export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 8
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines.length < maxLines) lines.push('');
      continue;
    }

    let current = '';
    const chars = Array.from(trimmed);
    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      const next = current + ch;
      if (ctx.measureText(next).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
        if (lines.length >= maxLines) break;
      } else {
        current = next;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    if (lines.length >= maxLines) break;
  }

  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (last.length > 2 && text.length > lines.join('').length + 2) {
      lines[maxLines - 1] = `${last.slice(0, -1)}…`;
    }
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawVerticalSpineTitle(
  ctx: CanvasRenderingContext2D,
  title: string,
  centerX: number,
  topY: number,
  availHeight: number,
  spineWidth: number,
  inkColor: string,
  bold = true
): void {
  const tokens = tokenizeVerticalTitle(title);
  if (tokens.length === 0 || availHeight < 30) return;

  // Compute total height units (CJK char = 1.08, rotated ASCII run = proportional to length)
  const units = tokens.reduce((acc, tok) => {
    if (tok.rotate90 && tok.text.length > 1) {
      return acc + Math.max(1.2, tok.text.length * 0.62);
    }
    return acc + 1.12;
  }, 0);

  const maxFontFromWidth = Math.max(11, Math.min(26, spineWidth * 0.52));
  const maxFontFromHeight = Math.max(11, (availHeight - 10) / Math.max(1, units));
  const fontSize = Math.floor(Math.min(maxFontFromWidth, maxFontFromHeight));

  ctx.save();
  ctx.fillStyle = inkColor;
  ctx.font = `${bold ? '600' : '500'} ${fontSize}px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Calculate exact drawn height to center cleanly inside available spine region
  const stepHeights = tokens.map((tok) => {
    if (tok.rotate90 && tok.text.length > 1) {
      return Math.max(fontSize * 1.15, ctx.measureText(tok.text).width + fontSize * 0.25);
    }
    return fontSize * 1.12;
  });
  const totalHeight = stepHeights.reduce((a, b) => a + b, 0);
  let cursorY = topY + Math.max(4, (availHeight - totalHeight) * 0.34);

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    const step = stepHeights[i];
    const midY = cursorY + step / 2;
    if (midY > topY + availHeight - 4) break;

    if (tok.rotate90) {
      ctx.save();
      ctx.translate(centerX, midY);
      ctx.rotate(Math.PI / 2);
      ctx.fillText(tok.text, 0, 0);
      ctx.restore();
    } else {
      ctx.fillText(tok.text, centerX, midY);
    }
    cursorY += step;
  }

  ctx.restore();
}

function drawPhysicalBookSpineCanvas(
  ctx: CanvasRenderingContext2D,
  book: Book,
  x: number,
  y: number,
  w: number,
  h: number,
  leanDeg = 0
): void {
  ctx.save();
  if (leanDeg !== 0) {
    ctx.translate(x, y + h);
    ctx.rotate((leanDeg * Math.PI) / 180);
    ctx.translate(-x, -(y + h));
  }

  // Soft cast shadow behind spine
  ctx.save();
  ctx.shadowColor = 'rgba(20, 14, 8, 0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 4;
  drawRoundedRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = book.spineColor;
  ctx.fill();
  ctx.restore();

  // Clip inside spine body
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 4);
  ctx.clip();

  // Base paper/cloth fill
  ctx.fillStyle = book.spineColor;
  ctx.fillRect(x, y, w, h);

  // Subtle cloth weave pattern for 'cloth' or 'foil'
  if (book.binding === 'cloth') {
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let gy = y + 4; gy < y + h; gy += 6) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
  }

  // Binding craft accents
  let titleTop = y + 22;
  let titleBottom = y + h - 30;
  let titleInk = book.inkColor;

  if (book.binding === 'penguin') {
    const bandTop = y + h * 0.16;
    const bandH = h * 0.62;
    ctx.fillStyle = '#F6F1E7';
    ctx.fillRect(x, bandTop, w, bandH);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, bandTop, w, 1.5);
    ctx.fillRect(x, bandTop + bandH - 1.5, w, 1.5);
    titleTop = bandTop + 12;
    titleBottom = bandTop + bandH - 12;
    titleInk = '#22201C';
  } else if (book.binding === 'obi') {
    const obiH = Math.max(44, h * 0.24);
    const obiY = y + h - obiH - 14;
    ctx.fillStyle = book.accentColor || '#F4ECE0';
    ctx.fillRect(x, obiY, w, obiH);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(x, obiY, w, 1.5);
    ctx.fillRect(x, obiY + obiH, w, 1.5);
    titleBottom = obiY - 10;
    // Tiny accent mark on obi
    ctx.fillStyle = book.spineColor;
    ctx.fillRect(x + w * 0.28, obiY + obiH * 0.45, w * 0.44, 2);
  } else if (book.binding === 'foil') {
    const gold = book.accentColor || '#D9B982';
    ctx.strokeStyle = gold;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 5, y + 10, w - 10, h - 20);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 22);
    ctx.lineTo(x + w - 2, y + 22);
    ctx.moveTo(x + 2, y + h - 26);
    ctx.lineTo(x + w - 2, y + h - 26);
    ctx.stroke();
    ctx.globalAlpha = 1;
    titleTop = y + 30;
    titleBottom = y + h - 34;
    titleInk = gold;
  } else if (book.binding === 'editorial') {
    ctx.strokeStyle = book.inkColor;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 18);
    ctx.lineTo(x + w - 6, y + 18);
    ctx.moveTo(x + 6, y + h - 26);
    ctx.lineTo(x + w - 6, y + h - 26);
    ctx.stroke();
    ctx.globalAlpha = 1;
    titleTop = y + 26;
    titleBottom = y + h - 34;
  } else if (book.binding === 'cloth') {
    ctx.fillStyle = book.accentColor || 'rgba(255,255,255,0.35)';
    ctx.globalAlpha = 0.48;
    ctx.fillRect(x, y + 12, w, 3);
    ctx.fillRect(x, y + h - 18, w, 3);
    ctx.globalAlpha = 1;
  } else if (book.binding === 'minimal') {
    ctx.fillStyle = book.accentColor || book.inkColor;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(x + w * 0.36, y + 14, w * 0.28, 3);
    ctx.globalAlpha = 1;
  }

  // Draw vertical title
  drawVerticalSpineTitle(
    ctx,
    book.title,
    x + w / 2,
    titleTop,
    Math.max(40, titleBottom - titleTop),
    w,
    titleInk,
    book.binding !== 'minimal'
  );

  // Subtle bottom colophon mark or favorite dot
  if (book.favorite) {
    ctx.fillStyle = book.binding === 'foil' ? book.accentColor || '#D9B982' : book.inkColor;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h - 11, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Cylindrical book spine lighting (highlight on left edge + smooth curvature shadow on right)
  const curveGrad = ctx.createLinearGradient(x, 0, x + w, 0);
  curveGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
  curveGrad.addColorStop(0.11, 'rgba(255, 255, 255, 0.08)');
  curveGrad.addColorStop(0.24, 'rgba(0, 0, 0, 0.04)');
  curveGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
  curveGrad.addColorStop(0.84, 'rgba(0, 0, 0, 0.10)');
  curveGrad.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = curveGrad;
  ctx.fillRect(x, y, w, h);

  // Spine vertical hinge crease line near left edge
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(x + 4, y, 1, h);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x + 5, y, 1, h);

  // Top & bottom subtle rim
  const vertGrad = ctx.createLinearGradient(0, y, 0, y + h);
  vertGrad.addColorStop(0, 'rgba(255,255,255,0.15)');
  vertGrad.addColorStop(0.05, 'rgba(255,255,255,0)');
  vertGrad.addColorStop(0.95, 'rgba(0,0,0,0)');
  vertGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = vertGrad;
  ctx.fillRect(x, y, w, h);

  ctx.restore();
  ctx.restore();
}

function drawShelfPlankCanvas(
  ctx: CanvasRenderingContext2D,
  theme: ShelfTheme,
  x: number,
  y: number,
  w: number,
  tierNumber: number
): void {
  const plankTopH = 8;
  const plankFrontH = 22;

  // Cast shadow beneath wooden plank
  ctx.save();
  const shadowGrad = ctx.createLinearGradient(0, y + plankTopH + plankFrontH, 0, y + plankTopH + plankFrontH + 30);
  shadowGrad.addColorStop(0, theme.plankShadow);
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(x + 6, y + plankTopH + plankFrontH, w - 12, 30);

  // Top surface bevel
  ctx.fillStyle = theme.plankTop;
  drawRoundedRect(ctx, x, y, w, plankTopH + 4, 3);
  ctx.fill();

  // Front wooden edge
  const frontGrad = ctx.createLinearGradient(0, y + plankTopH, 0, y + plankTopH + plankFrontH);
  frontGrad.addColorStop(0, theme.plankFront);
  frontGrad.addColorStop(1, theme.plankBottom);
  ctx.fillStyle = frontGrad;
  drawRoundedRect(ctx, x, y + plankTopH, w, plankFrontH, 3);
  ctx.fill();

  // Delicate horizontal wood grain lines
  ctx.strokeStyle = theme.plankGrain;
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i += 1) {
    const gy = y + plankTopH + i * 5.2;
    ctx.beginPath();
    ctx.moveTo(x + 12, gy);
    ctx.lineTo(x + w - 12, gy);
    ctx.stroke();
  }

  // Minimal brass/archival shelf tier badge centered on right edge
  const tagW = 86;
  const tagH = 14;
  const tagX = x + w - tagW - 18;
  const tagY = y + plankTopH + 4;
  ctx.fillStyle = theme.plaqueBg;
  drawRoundedRect(ctx, tagX, tagY, tagW, tagH, 2);
  ctx.fill();
  ctx.fillStyle = theme.plaqueText;
  ctx.font = `600 9px ${MONO_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SHELF 0${tierNumber}`, tagX + tagW / 2, tagY + tagH / 2 + 0.5);

  ctx.restore();
}

function drawWallBackdrop(
  ctx: CanvasRenderingContext2D,
  theme: ShelfTheme,
  width: number,
  height: number
): void {
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, theme.wallGradTop);
  bgGrad.addColorStop(1, theme.wallGradBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural gallery lighting from top center
  const spot = ctx.createRadialGradient(
    width * 0.5,
    height * 0.08,
    40,
    width * 0.5,
    height * 0.25,
    width * 0.85
  );
  spot.addColorStop(0, theme.isDark ? 'rgba(218, 174, 114, 0.09)' : 'rgba(255, 255, 255, 0.42)');
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, width, height);

  // Outer fine museum matting border
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, width - 64, height - 64);
}

function renderBookshelfWallPoster(
  ctx: CanvasRenderingContext2D,
  books: Book[],
  options: PosterOptions,
  lang: Language,
  width: number,
  height: number
): void {
  const theme = SHELF_THEMES[options.themeId] || SHELF_THEMES.oak;
  drawWallBackdrop(ctx, theme, width, height);

  const visibleBooks = options.onlyFinished
    ? books.filter((b) => b.status === 'finished')
    : books;
  const almanac = computeReadingAlmanac(visibleBooks);

  const padX = 76;
  const contentW = width - padX * 2;

  // Header
  ctx.fillStyle = theme.accent;
  ctx.font = `600 17px ${MONO_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('SHELFSPINE ARCHIVE · EDITORIAL BOOKCASE', padX, 74);

  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${width <= 1100 ? 48 : 54}px ${SERIF_FONT}`;
  ctx.fillText(options.title || (lang === 'en' ? 'My 2026 Bookshelf' : '2026 我的年度书架'), padX, 108);

  const subDefault =
    lang === 'en'
      ? `${visibleBooks.length} Books · ${almanac.totalPages.toLocaleString()} Pages · ${almanac.stackHeightCm} cm Stack`
      : `共藏 ${visibleBooks.length} 本 · ${almanac.totalPages.toLocaleString()} 页 · 纸本叠高 ${almanac.stackHeightCm} cm`;
  ctx.fillStyle = theme.textSecondary;
  ctx.font = `400 22px ${SANS_FONT}`;
  ctx.fillText(options.subtitle || subDefault, padX, 178);

  // Subtle divider line
  ctx.fillStyle = theme.border;
  ctx.fillRect(padX, 224, contentW, 1.5);

  // Shelf area geometry
  const footerReserve = options.showQuoteFooter ? 210 : 120;
  const shelfAreaTop = 258;
  const shelfAreaBottom = height - footerReserve;
  const shelfAreaH = shelfAreaBottom - shelfAreaTop;

  // Determine ideal shelf tiers (2 or 3 tiers depending on ratio & book count)
  const targetTiers =
    options.ratio === '9:16'
      ? Math.min(4, Math.max(2, Math.ceil(visibleBooks.length / 7)))
      : options.ratio === '1:1'
        ? Math.min(2, Math.max(1, Math.ceil(visibleBooks.length / 10)))
        : visibleBooks.length > 16
          ? 3
          : 2;

  const perTier = Math.max(1, Math.ceil(visibleBooks.length / targetTiers));
  const tiers: Book[][] = [];
  for (let i = 0; i < targetTiers; i += 1) {
    const slice = visibleBooks.slice(i * perTier, (i + 1) * perTier);
    if (slice.length > 0 || i === 0) tiers.push(slice);
  }

  const tierSpacing = shelfAreaH / tiers.length;
  const maxBookH = Math.min(350, tierSpacing - 72);

  tiers.forEach((tierBooks, tierIdx) => {
    const plankY = Math.round(shelfAreaTop + (tierIdx + 1) * tierSpacing - 48);
    drawShelfPlankCanvas(ctx, theme, padX - 8, plankY, contentW + 16, tierIdx + 1);

    if (tierBooks.length === 0) return;

    // Compute proportional book widths fitting cleanly inside contentW - 40
    const rawWidths = tierBooks.map((b) => {
      const p = Math.max(80, Math.min(900, b.pages || 260));
      return 54 + ((p - 80) / 820) * 44;
    });
    const gap = 7;
    const totalRaw = rawWidths.reduce((a, b) => a + b, 0) + gap * Math.max(0, tierBooks.length - 1);
    const maxRowW = contentW - 44;
    const scale = totalRaw > maxRowW ? maxRowW / totalRaw : 1;
    const scaledWidths = rawWidths.map((rw) => Math.max(34, Math.round(rw * scale)));
    const finalRowW =
      scaledWidths.reduce((a, b) => a + b, 0) + gap * Math.max(0, tierBooks.length - 1);

    const hasRoomToLean = finalRowW < maxRowW - 55 && tierBooks.length >= 3;
    let cursorX = padX + Math.round((contentW - finalRowW) / 2);

    tierBooks.forEach((book, idx) => {
      const bw = scaledWidths[idx];
      const fmtRatio = FORMAT_META[book.format]?.heightRatio ?? 0.9;
      const organicVar = ((hashString(book.id) % 13) - 6) * 2;
      const bh = Math.round(Math.min(maxBookH, maxBookH * 0.94 * fmtRatio + organicVar));
      const isLeaning = hasRoomToLean && idx === tierBooks.length - 1;
      const drawX = isLeaning ? cursorX + 12 : cursorX;
      const drawY = plankY - bh + 2;

      drawPhysicalBookSpineCanvas(ctx, book, drawX, drawY, bw, bh, isLeaning ? -6.5 : 0);
      cursorX += bw + gap;
    });
  });

  // Optional favorite quote strip
  const quoteBook =
    visibleBooks.find((b) => b.favorite && b.quote?.trim()) ||
    visibleBooks.find((b) => b.quote?.trim());

  if (options.showQuoteFooter && quoteBook?.quote) {
    const qY = height - 188;
    ctx.fillStyle = theme.border;
    ctx.fillRect(padX, qY - 16, contentW, 1);

    ctx.fillStyle = theme.textPrimary;
    ctx.font = `500 23px ${SERIF_FONT}`;
    ctx.textAlign = 'left';
    const lines = wrapTextLines(ctx, `“${quoteBook.quote.trim()}”`, contentW - 40, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, padX, qY + 8 + idx * 34);
    });

    ctx.fillStyle = theme.textMuted;
    ctx.font = `400 17px ${SANS_FONT}`;
    ctx.fillText(`—— 《${quoteBook.title}》 · ${quoteBook.author}`, padX, qY + 12 + lines.length * 34);
  }

  // Bottom colophon
  ctx.fillStyle = theme.textMuted;
  ctx.font = `500 16px ${MONO_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(options.signature || 'ShelfSpine · 纸脊书房', padX, height - 74);

  ctx.textAlign = 'right';
  ctx.fillText(
    `${new Date().toISOString().slice(0, 10)} · ZERO WATERMARK`,
    width - padX,
    height - 74
  );
}

async function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderQuoteCardPoster(
  ctx: CanvasRenderingContext2D,
  book: Book,
  options: PosterOptions,
  lang: Language,
  width: number,
  height: number
): Promise<void> {
  const theme = SHELF_THEMES[options.themeId] || SHELF_THEMES.oak;
  drawWallBackdrop(ctx, theme, width, height);

  const padX = 96;
  const contentW = width - padX * 2;

  // Eyebrow
  ctx.fillStyle = theme.accent;
  ctx.font = `600 16px ${MONO_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `${CATEGORY_META[book.category]?.en.toUpperCase() || 'READING'} · EXCERPT CARD`,
    padX,
    82
  );

  // Tactile Front Book Cover Showcase
  const coverH = options.ratio === '1:1' ? 370 : options.ratio === '9:16' ? 560 : 470;
  const coverW = Math.round(coverH * 0.71);
  const coverX = Math.round((width - coverW) / 2);
  const coverY = options.ratio === '9:16' ? 170 : 138;

  // Page edges on right side of cover
  ctx.save();
  ctx.shadowColor = 'rgba(20, 14, 8, 0.28)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, coverX, coverY, coverW + 12, coverH, 8);
  ctx.fillStyle = '#EFE9DD';
  ctx.fill();
  ctx.restore();

  // Fine page ridges
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1;
  for (let px = coverX + coverW + 3; px < coverX + coverW + 11; px += 3) {
    ctx.beginPath();
    ctx.moveTo(px, coverY + 6);
    ctx.lineTo(px, coverY + coverH - 6);
    ctx.stroke();
  }

  // Front cover surface
  ctx.save();
  drawRoundedRect(ctx, coverX, coverY, coverW, coverH, 6);
  ctx.clip();

  if (book.coverImage) {
    const img = await loadImageSafe(book.coverImage);
    if (img) {
      const scale = Math.max(coverW / img.width, coverH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, coverX + (coverW - dw) / 2, coverY + (coverH - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = book.spineColor;
      ctx.fillRect(coverX, coverY, coverW, coverH);
    }
  } else {
    ctx.fillStyle = book.spineColor;
    ctx.fillRect(coverX, coverY, coverW, coverH);

    // Subtle inset editorial frame
    ctx.strokeStyle = book.accentColor || book.inkColor;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(coverX + 24, coverY + 24, coverW - 48, coverH - 48);
    ctx.globalAlpha = 1;

    // Cover Title & Author
    ctx.fillStyle = book.inkColor;
    ctx.font = `700 ${coverW > 300 ? 40 : 34}px ${SERIF_FONT}`;
    ctx.textAlign = 'left';
    const titleLines = wrapTextLines(ctx, book.title, coverW - 84, 3);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, coverX + 46, coverY + 76 + i * 50);
    });

    ctx.fillStyle = book.inkColor;
    ctx.globalAlpha = 0.78;
    ctx.font = `400 20px ${SANS_FONT}`;
    ctx.fillText(book.author, coverX + 46, coverY + 90 + titleLines.length * 50);
    ctx.globalAlpha = 1;

    // Optional Obi waist band on front cover
    if (book.binding === 'obi' || book.obiText) {
      const obiH = Math.round(coverH * 0.22);
      const obiY = coverY + coverH - obiH - 26;
      ctx.fillStyle = book.accentColor || '#F4ECE0';
      ctx.fillRect(coverX, obiY, coverW, obiH);
      ctx.fillStyle = book.spineColor;
      ctx.font = `500 17px ${SERIF_FONT}`;
      const obiLines = wrapTextLines(
        ctx,
        book.obiText || (lang === 'en' ? 'CURATED EDITION' : '年度典藏书单推荐'),
        coverW - 72,
        2
      );
      obiLines.forEach((line, idx) => {
        ctx.fillText(line, coverX + 38, obiY + 22 + idx * 26);
      });
    } else if (book.publisher) {
      ctx.fillStyle = book.inkColor;
      ctx.globalAlpha = 0.6;
      ctx.font = `400 15px ${MONO_FONT}`;
      ctx.fillText(book.publisher, coverX + 46, coverY + coverH - 54);
      ctx.globalAlpha = 1;
    }
  }

  // Spine hinge crease on left edge of front cover
  const hingeGrad = ctx.createLinearGradient(coverX, 0, coverX + 26, 0);
  hingeGrad.addColorStop(0, 'rgba(0,0,0,0.28)');
  hingeGrad.addColorStop(0.35, 'rgba(255,255,255,0.16)');
  hingeGrad.addColorStop(0.55, 'rgba(0,0,0,0.14)');
  hingeGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hingeGrad;
  ctx.fillRect(coverX, coverY, 26, coverH);
  ctx.restore();

  // Pull Quote section
  const quoteStartY = coverY + coverH + (options.ratio === '1:1' ? 54 : 76);

  ctx.fillStyle = theme.accent;
  ctx.font = `700 84px ${SERIF_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('“', padX - 8, quoteStartY - 30);

  const quoteBody =
    book.quote?.trim() ||
    (lang === 'en'
      ? 'A book worth keeping on the shelf stays alive long after the final page.'
      : '好书像一位安静的朋友，合上最后一页之后，它依然在书架上发着光。');

  ctx.fillStyle = theme.textPrimary;
  const qFontSize = options.ratio === '1:1' ? 30 : 34;
  ctx.font = `600 ${qFontSize}px ${SERIF_FONT}`;
  const quoteLines = wrapTextLines(ctx, quoteBody, contentW - 24, 5);
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, padX + 14, quoteStartY + 34 + idx * (qFontSize + 18));
  });

  // Personal note excerpt
  const afterQuoteY = quoteStartY + 52 + quoteLines.length * (qFontSize + 18);
  if (book.notes?.trim() && options.ratio !== '1:1') {
    ctx.fillStyle = theme.textSecondary;
    ctx.font = `400 22px ${SANS_FONT}`;
    const noteLines = wrapTextLines(ctx, book.notes.trim(), contentW - 24, 3);
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, padX + 14, afterQuoteY + idx * 34);
    });
  }

  // Book Metadata Bar near bottom
  const metaY = height - 178;
  ctx.fillStyle = theme.border;
  ctx.fillRect(padX, metaY - 22, contentW, 1.5);

  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 26px ${SERIF_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`《${book.title}》`, padX, metaY);

  ctx.fillStyle = theme.textSecondary;
  ctx.font = `400 20px ${SANS_FONT}`;
  const detailText = [book.author, `${book.pages}p`, book.finishedAt].filter(Boolean).join(' · ');
  ctx.fillText(detailText, padX, metaY + 40);

  // Star rating on right
  if (book.rating > 0) {
    ctx.fillStyle = theme.accent;
    ctx.font = `600 26px ${SANS_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('★'.repeat(book.rating) + '☆'.repeat(5 - book.rating), width - padX, metaY + 4);
  }

  // Footer colophon
  ctx.fillStyle = theme.textMuted;
  ctx.font = `500 16px ${MONO_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(options.signature || 'ShelfSpine · 纸脊书房', padX, height - 74);

  ctx.textAlign = 'right';
  ctx.fillText('SHELFSPINE EXCERPT', width - padX, height - 74);
}

function drawScallopedReceiptPaper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const tooth = 18;
  const count = Math.floor(w / tooth);
  const actualTooth = w / count;

  ctx.beginPath();
  ctx.moveTo(x, y + 10);
  // Top serrated edge
  for (let i = 0; i < count; i += 1) {
    ctx.lineTo(x + i * actualTooth + actualTooth / 2, y);
    ctx.lineTo(x + (i + 1) * actualTooth, y + 10);
  }
  ctx.lineTo(x + w, y + h - 10);
  // Bottom serrated edge
  for (let i = count; i > 0; i -= 1) {
    ctx.lineTo(x + i * actualTooth - actualTooth / 2, y + h);
    ctx.lineTo(x + (i - 1) * actualTooth, y + h - 10);
  }
  ctx.closePath();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  seed: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  let cursor = x;
  let state = hashString(seed) || 12345;
  ctx.fillStyle = color;
  while (cursor < x + w - 4) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const barW = (state % 4) + 1.5;
    const gapW = ((state >>> 4) % 3) + 2;
    if (cursor + barW <= x + w) {
      ctx.fillRect(cursor, y, barW, h);
    }
    cursor += barW + gapW;
  }
}

function renderBookshopReceiptPoster(
  ctx: CanvasRenderingContext2D,
  books: Book[],
  options: PosterOptions,
  lang: Language,
  width: number,
  height: number
): void {
  const theme = SHELF_THEMES[options.themeId] || SHELF_THEMES.oak;
  drawWallBackdrop(ctx, theme, width, height);

  const visibleBooks = options.onlyFinished
    ? books.filter((b) => b.status === 'finished')
    : books;
  const almanac = computeReadingAlmanac(visibleBooks);

  const paperW = Math.min(840, width - 160);
  const paperH = height - 150;
  const paperX = Math.round((width - paperW) / 2);
  const paperY = 75;

  // Paper shadow & thermal stock
  ctx.save();
  ctx.shadowColor = 'rgba(20, 14, 8, 0.25)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 18;
  drawScallopedReceiptPaper(ctx, paperX, paperY, paperW, paperH);
  ctx.fillStyle = '#FBF8F1';
  ctx.fill();
  ctx.restore();

  const innerX = paperX + 64;
  const innerW = paperW - 128;
  let cy = paperY + 62;

  const ink = '#211F1C';
  const muted = '#7A7368';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = ink;
  ctx.font = `700 32px ${SERIF_FONT}`;
  ctx.fillText(options.title || (lang === 'en' ? 'SHELFSPINE BOOKSHOP' : '纸脊独立书店 · 阅读小票'), width / 2, cy);
  cy += 48;

  ctx.fillStyle = muted;
  ctx.font = `500 17px ${MONO_FONT}`;
  ctx.fillText(
    `${options.signature || 'PRIVATE LIBRARY'} · NO.${String(hashString(options.title) % 9000 + 1000)}`,
    width / 2,
    cy
  );
  cy += 42;

  // Dashed rule
  const drawDashedRule = (ry: number) => {
    ctx.save();
    ctx.strokeStyle = '#C9C0B0';
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(innerX, ry);
    ctx.lineTo(innerX + innerW, ry);
    ctx.stroke();
    ctx.restore();
  };

  drawDashedRule(cy);
  cy += 24;

  // Column headings
  ctx.font = `600 15px ${MONO_FONT}`;
  ctx.fillStyle = muted;
  ctx.textAlign = 'left';
  ctx.fillText(lang === 'en' ? 'QTY  TITLE' : '序号  书名 / 作者', innerX, cy);
  ctx.textAlign = 'right';
  ctx.fillText(lang === 'en' ? 'PAGES / RATE' : '页数 / 评分', innerX + innerW, cy);
  cy += 34;

  // Book list rows (cap dynamically so receipt never overflows)
  const reservedBottom = 350;
  const maxItems = Math.max(4, Math.floor((paperY + paperH - reservedBottom - cy) / 42));
  const listed = visibleBooks.slice(0, maxItems);

  listed.forEach((book, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    ctx.textAlign = 'left';
    ctx.fillStyle = muted;
    ctx.font = `500 17px ${MONO_FONT}`;
    ctx.fillText(num, innerX, cy + 2);

    ctx.fillStyle = ink;
    ctx.font = `600 20px ${SERIF_FONT}`;
    const rawLabel = `${book.title}`;
    const trimmedTitle = rawLabel.length > 14 ? `${rawLabel.slice(0, 14)}…` : rawLabel;
    ctx.fillText(trimmedTitle, innerX + 42, cy);

    ctx.textAlign = 'right';
    ctx.fillStyle = ink;
    ctx.font = `500 17px ${MONO_FONT}`;
    const starStr = options.includeRatings && book.rating > 0 ? `  ${'★'.repeat(book.rating)}` : '';
    ctx.fillText(`${book.pages}p${starStr}`, innerX + innerW, cy + 2);
    cy += 42;
  });

  if (visibleBooks.length > listed.length) {
    ctx.textAlign = 'center';
    ctx.fillStyle = muted;
    ctx.font = `500 16px ${MONO_FONT}`;
    ctx.fillText(
      lang === 'en'
        ? `... AND ${visibleBooks.length - listed.length} MORE BOOKS ON SHELF`
        : `…… 以及书架上其余 ${visibleBooks.length - listed.length} 本好书`,
      width / 2,
      cy + 4
    );
    cy += 36;
  }

  // Summary block anchored cleanly above barcode
  const summaryY = Math.max(cy + 16, paperY + paperH - 332);
  drawDashedRule(summaryY);

  const stats: [string, string][] = [
    [lang === 'en' ? 'BOOKS TOTAL' : '总计书目', `${visibleBooks.length} ${lang === 'en' ? 'VOLS' : '本'}`],
    [lang === 'en' ? 'PAGES TURNED' : '累计翻页', `${almanac.totalPages.toLocaleString()} P`],
    [lang === 'en' ? 'PHYSICAL STACK' : '实体书叠高', `${almanac.stackHeightCm} CM`],
    [
      lang === 'en' ? 'READING HOURS' : '估算沉浸时长',
      `~${Math.max(1, Math.round((almanac.totalPages * 1.65) / 60))} HRS`,
    ],
  ];

  let sy = summaryY + 26;
  stats.forEach(([label, val]) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = muted;
    ctx.font = `500 17px ${MONO_FONT}`;
    ctx.fillText(label, innerX, sy);

    ctx.textAlign = 'right';
    ctx.fillStyle = ink;
    ctx.font = `700 20px ${MONO_FONT}`;
    ctx.fillText(val, innerX + innerW, sy - 1);
    sy += 34;
  });

  drawDashedRule(sy + 10);

  // Barcode
  const barY = sy + 32;
  drawBarcode(ctx, `${options.title}-${visibleBooks.length}-${almanac.totalPages}`, innerX + 40, barY, innerW - 80, 56, ink);

  ctx.textAlign = 'center';
  ctx.fillStyle = muted;
  ctx.font = `500 14px ${MONO_FONT}`;
  ctx.fillText('THANK YOU FOR READING SLOWLY · SHELFSPINE', width / 2, barY + 68);
}

/**
 * Master entry point: renders crisp HD ShelfSpine posters to any HTMLCanvasElement.
 */
export async function renderPosterToCanvas(
  canvas: HTMLCanvasElement,
  books: Book[],
  options: PosterOptions,
  lang: Language
): Promise<void> {
  const { width, height } = getPosterDimensions(options.ratio);
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);

  if (options.kind === 'quote') {
    const selected =
      books.find((b) => b.id === options.selectedBookId) ||
      books[0] || {
        id: 'empty',
        title: lang === 'en' ? 'Quiet Reading' : '慢读之书',
        author: 'ShelfSpine',
        pages: 240,
        status: 'finished',
        category: 'fiction',
        rating: 5,
        spineColor: '#2B3F56',
        inkColor: '#F3EFE6',
        binding: 'editorial',
        format: 'standard',
        quote:
          lang === 'en'
            ? 'Every shelf is a quiet portrait of a year well lived.'
            : '每一面书架，都是一个人静静走过一整年的自画像。',
        createdAt: Date.now(),
      };
    await renderQuoteCardPoster(ctx, selected, options, lang, width, height);
    return;
  }

  if (options.kind === 'receipt') {
    renderBookshopReceiptPoster(ctx, books, options, lang, width, height);
    return;
  }

  renderBookshelfWallPoster(ctx, books, options, lang, width, height);
}
