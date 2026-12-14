import React, { useEffect, useRef, useState } from 'react';
import { partitionIntoShelves } from '../lib/bookCraft';
import type { Book, ShelfTheme } from '../types/book';
import { BookSpine } from './BookSpine';

interface BookshelfWallProps {
  books: Book[];
  theme: ShelfTheme;
  showLabels: boolean;
  tierLabelPrefix: string;
  booksUnit: string;
  pagesUnit: string;
  clickTip: string;
  onSelectBook: (book: Book) => void;
}

export const BookshelfWall: React.FC<BookshelfWallProps> = ({
  books,
  theme,
  showLabels,
  tierLabelPrefix,
  booksUnit,
  pagesUnit,
  clickTip,
  onSelectBook,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(960);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };
    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const isCompact = containerWidth < 540;
  // Dynamically pack shelves so books never overflow horizontally on 390px or 1280px
  const usableWidth = Math.max(260, containerWidth - (isCompact ? 36 : 96));
  const avgBookWidth = isCompact ? 46 : 58;
  const maxPerShelf = Math.max(4, Math.min(11, Math.floor(usableWidth / avgBookWidth)));
  const tiers = partitionIntoShelves(books, maxPerShelf);
  const baseHeight = isCompact ? 186 : 228;

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-[22px] border transition-colors duration-300"
      style={{
        background: `linear-gradient(180deg, ${theme.wallGradTop} 0%, ${theme.wallGradBottom} 100%)`,
        borderColor: theme.border,
        boxShadow: theme.isDark
          ? '0 22px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255,255,255,0.05)'
          : '0 16px 40px rgba(45, 34, 20, 0.08), inset 0 1px 0 rgba(255,255,255,0.75)',
      }}
    >
      {/* Subtle overhead museum spotlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56"
        style={{
          background: theme.isDark
            ? 'radial-gradient(ellipse at 50% 0%, rgba(218, 174, 114, 0.12) 0%, transparent 72%)'
            : 'radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.55) 0%, transparent 72%)',
        }}
      />

      <div className="relative px-3.5 pt-7 pb-6 sm:px-8 sm:pt-10 sm:pb-8">
        {tiers.map((tierBooks, tierIdx) => {
          const tierPages = tierBooks.reduce((s, b) => s + (b.pages || 0), 0);
          const canLeanLast =
            tierBooks.length >= 3 && tierBooks.length <= maxPerShelf - 1;

          return (
            <section
              key={`tier-${tierIdx}`}
              className={tierIdx === 0 ? '' : 'mt-9 sm:mt-11'}
              aria-label={`${tierLabelPrefix} 0${tierIdx + 1}`}
            >
              {/* Books resting directly onto the plank */}
              <div
                className="relative z-10 flex items-end justify-center gap-[5px] px-2 sm:gap-[7px] sm:px-5"
                style={{ minHeight: baseHeight + 14 }}
              >
                {tierBooks.map((book, idx) => (
                  <BookSpine
                    key={book.id}
                    book={book}
                    compact={isCompact}
                    baseHeight={baseHeight}
                    leaning={canLeanLast && idx === tierBooks.length - 1}
                    onSelect={onSelectBook}
                  />
                ))}
              </div>

              {/* Architectural Wooden / Gallery Shelf Plank */}
              <div className="relative z-0 -mt-[2px]">
                {/* Top sunlit rim of wooden board */}
                <div
                  className="h-[6px] w-full rounded-t-[4px]"
                  style={{ backgroundColor: theme.plankTop }}
                />
                {/* Front wood plank face with grain & brass tier tag */}
                <div
                  className="plank-wood-grain relative flex h-[22px] w-full items-center justify-between rounded-b-[4px] px-3 sm:px-5"
                  style={
                    {
                      background: `linear-gradient(180deg, ${theme.plankFront} 0%, ${theme.plankBottom} 100%)`,
                      '--plank-grain-color': theme.plankGrain,
                    } as React.CSSProperties
                  }
                >
                  {showLabels ? (
                    <>
                      <span
                        className="font-mono-tabular rounded-[3px] px-1.5 py-[1px] text-[9px] font-semibold tracking-widest uppercase shadow-xs"
                        style={{
                          backgroundColor: theme.plaqueBg,
                          color: theme.plaqueText,
                        }}
                      >
                        {tierLabelPrefix} 0{tierIdx + 1}
                      </span>
                      <span
                        className="font-mono-tabular rounded-[3px] px-1.5 py-[1px] text-[9px] font-semibold tracking-wide shadow-xs"
                        style={{
                          backgroundColor: theme.plaqueBg,
                          color: theme.plaqueText,
                        }}
                      >
                        {tierBooks.length} {booksUnit} · {tierPages.toLocaleString()} {pagesUnit}
                      </span>
                    </>
                  ) : (
                    <span />
                  )}
                </div>
                {/* Soft ambient drop shadow cast onto back wall */}
                <div
                  className="mx-2 h-[18px]"
                  style={{
                    background: `linear-gradient(180deg, ${theme.plankShadow} 0%, transparent 100%)`,
                  }}
                />
              </div>
            </section>
          );
        })}

        {/* Quiet usage hint at base of bookcase */}
        <p
          className="mt-2 text-center text-[11px] tracking-wide"
          style={{ color: theme.textMuted }}
        >
          {clickTip}
        </p>
      </div>
    </div>
  );
};
