import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  Palette,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AddBookModal } from './components/AddBookModal';
import { AlmanacView } from './components/AlmanacView';
import { BookDetailModal } from './components/BookDetailModal';
import { BookshelfWall } from './components/BookshelfWall';
import { CoverGalleryView } from './components/CoverGalleryView';
import { PosterStudioModal } from './components/PosterStudioModal';
import { SettingsModal } from './components/SettingsModal';
import { DEFAULT_SHOWCASE_BOOKS } from './data/catalog';
import {
  SHELF_THEMES,
  computeReadingAlmanac,
  sortBooks,
} from './lib/bookCraft';
import { getTranslations } from './lib/i18n';
import { playBookPullSound, playWoodSettleSound } from './lib/sound';
import {
  buildReadingCsv,
  loadBooks,
  loadSettings,
  parseBackupJson,
  saveBooks,
  saveSettings,
  serializeBackup,
  triggerDownloadBlob,
} from './lib/storage';
import type {
  ActiveTab,
  Book,
  BookStatus,
  PosterKind,
  ShelfSettings,
  ShelfThemeId,
  SortMode,
} from './types/book';

const THEME_ORDER: ShelfThemeId[] = ['oak', 'gallery', 'walnut', 'matcha'];

export function App() {
  const [books, setBooks] = useState<Book[]>(() => loadBooks());
  const [settings, setSettings] = useState<ShelfSettings>(() => loadSettings());

  const [activeTab, setActiveTab] = useState<ActiveTab>('shelf');
  const [statusFilter, setStatusFilter] = useState<BookStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('manual');

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [posterState, setPosterState] = useState<{
    open: boolean;
    kind: PosterKind;
    bookId: string;
  }>({ open: false, kind: 'shelf', bookId: '' });

  const [toast, setToast] = useState<string | null>(null);

  const theme = SHELF_THEMES[settings.theme] || SHELF_THEMES.oak;
  const t = getTranslations(settings.language);

  useEffect(() => {
    saveBooks(books);
  }, [books]);

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.lang = settings.language === 'en' ? 'en' : 'zh-CN';
    document.body.style.backgroundColor = theme.pageBg;
    document.body.style.color = theme.textPrimary;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme.pageBg);
  }, [settings, theme.pageBg, theme.textPrimary]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const almanac = useMemo(() => computeReadingAlmanac(books), [books]);

  const existingTitles = useMemo(() => new Set(books.map((b) => b.title)), [books]);

  const visibleBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = books.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.quote || '').toLowerCase().includes(q) ||
        (b.notes || '').toLowerCase().includes(q)
      );
    });
    return sortBooks(filtered, sortMode);
  }, [books, statusFilter, searchQuery, sortMode]);

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? null,
    [books, selectedBookId]
  );

  const updateSettings = (patch: Partial<ShelfSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectBook = (book: Book) => {
    playBookPullSound(settings.soundEnabled);
    setSelectedBookId(book.id);
  };

  const handleAddMultiple = (newBooks: Book[]) => {
    playWoodSettleSound(settings.soundEnabled);
    setBooks((prev) => [...newBooks, ...prev]);
    showToast(t.toast.addedBooks(newBooks.length));
  };

  const handleSaveBook = (book: Book, isEdit: boolean) => {
    playWoodSettleSound(settings.soundEnabled);
    if (isEdit) {
      setBooks((prev) => prev.map((b) => (b.id === book.id ? book : b)));
    } else {
      setBooks((prev) => [book, ...prev]);
    }
    setEditingBook(null);
    showToast(t.toast.savedBook);
  };

  const handleUpdateBook = (updated: Book) => {
    setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  };

  const handleDeleteBook = (id: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
    setSelectedBookId(null);
    showToast(t.toast.deletedBook);
  };

  const handleColorSort = () => {
    playWoodSettleSound(settings.soundEnabled);
    setSortMode((prev) => (prev === 'color' ? 'manual' : 'color'));
    if (sortMode !== 'color') {
      showToast(t.toast.sortedByColor);
    }
  };

  const handleOpenQuoteCard = (book: Book) => {
    setSelectedBookId(null);
    setPosterState({ open: true, kind: 'quote', bookId: book.id });
  };

  const handleExportJson = () => {
    const json = serializeBackup(books, settings);
    triggerDownloadBlob(
      json,
      `shelfspine-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    showToast(t.toast.exportedJson);
  };

  const handleImportJson = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = parseBackupJson(raw);
      if (!parsed) {
        showToast(t.toast.importFailed);
        return;
      }
      setBooks(parsed.books);
      if (parsed.settings) {
        updateSettings(parsed.settings);
      }
      showToast(t.toast.importedJson(parsed.books.length));
    } catch {
      showToast(t.toast.importFailed);
    }
  };

  const handleExportCsv = () => {
    const csv = buildReadingCsv(books);
    triggerDownloadBlob(
      csv,
      `shelfspine-books-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8'
    );
    showToast(t.toast.exportedCsv);
  };

  const handleClearShelf = () => {
    setBooks([]);
    setSelectedBookId(null);
    showToast(t.toast.clearedShelf);
  };

  const handleRestoreDemo = () => {
    setBooks(DEFAULT_SHOWCASE_BOOKS);
    setStatusFilter('all');
    setSearchQuery('');
    showToast(t.toast.restoredDemo);
  };

  return (
    <div
      className="min-h-screen transition-colors duration-150"
      style={{
        backgroundColor: theme.pageBg,
        color: theme.textPrimary,
      }}
    >
      {/* Top Minimal Architectural Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-150"
        style={{
          backgroundColor: theme.isDark
            ? 'rgba(20, 19, 17, 0.9)'
            : 'rgba(247, 244, 238, 0.88)',
          borderColor: theme.border,
        }}
      >
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
          {/* Brand */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border shadow-xs sm:h-9 sm:w-9"
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: theme.border,
              }}
            >
              <div className="flex items-end gap-[2.5px]">
                <span className="h-[16px] w-[4px] rounded-[1px] sm:h-[18px] sm:w-[4.5px]" style={{ backgroundColor: '#2B3F56' }} />
                <span className="h-[13px] w-[4px] rounded-[1px] sm:h-[15px] sm:w-[4.5px]" style={{ backgroundColor: '#9E4433' }} />
                <span className="h-[18px] w-[4px] rounded-[1px] sm:h-[20px] sm:w-[4.5px]" style={{ backgroundColor: '#3E5746' }} />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif-editorial whitespace-nowrap text-base leading-none font-bold tracking-tight sm:text-lg">
                  {t.appName}
                </span>
                <span
                  className="font-mono-tabular hidden text-[10px] font-medium tracking-wider uppercase sm:inline"
                  style={{ color: theme.textMuted }}
                >
                  ShelfSpine
                </span>
              </div>
              <p
                className="mt-0.5 hidden truncate text-[11px] md:block"
                style={{ color: theme.textMuted }}
              >
                {t.appTagline}
              </p>
            </div>
          </div>

          {/* Utility + Primary Actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* 4 Tactile Theme Dots */}
            <div
              className="hidden items-center gap-1 rounded-full border px-2 py-1 sm:flex"
              style={{ borderColor: theme.border, backgroundColor: theme.surfaceBg }}
            >
              {THEME_ORDER.map((tid) => {
                const th = SHELF_THEMES[tid];
                const active = settings.theme === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    aria-label={settings.language === 'en' ? th.nameEn : th.nameZh}
                    title={settings.language === 'en' ? th.nameEn : th.nameZh}
                    onClick={() => updateSettings({ theme: tid })}
                    className="h-4 w-4 rounded-full border transition hover:scale-110"
                    style={{
                      backgroundColor: th.plankFront,
                      borderColor: active ? theme.accent : 'rgba(0,0,0,0.18)',
                      boxShadow: active ? `0 0 0 1.5px ${theme.surfaceBg}, 0 0 0 3px ${theme.accent}` : 'none',
                    }}
                  />
                );
              })}
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-label={settings.soundEnabled ? t.actions.mute : t.actions.unmute}
              title={settings.soundEnabled ? t.actions.mute : t.actions.unmute}
              className="hidden h-8 w-8 items-center justify-center rounded-full border transition hover:opacity-80 md:flex"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceBg,
                color: theme.textSecondary,
              }}
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Language Switch */}
            <button
              type="button"
              onClick={() =>
                updateSettings({ language: settings.language === 'zh' ? 'en' : 'zh' })
              }
              aria-label="Switch Language"
              className="flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-[11px] font-medium transition hover:opacity-80 sm:px-2.5"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceBg,
                color: theme.textSecondary,
              }}
            >
              <Languages className="hidden h-3.5 w-3.5 sm:inline" />
              <span className="font-mono-tabular">{settings.language === 'zh' ? 'EN' : '中'}</span>
            </button>

            {/* Settings / Backup */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t.actions.backup}
              title={t.actions.backup}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition hover:opacity-80"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceBg,
                color: theme.textSecondary,
              }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>

            {/* Add Book CTA */}
            <button
              type="button"
              onClick={() => {
                setEditingBook(null);
                setAddModalOpen(true);
              }}
              className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold transition hover:opacity-85 sm:h-9 sm:gap-1.5 sm:px-3.5"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceBg,
                color: theme.textPrimary,
              }}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>{t.actions.addBook}</span>
            </button>

            {/* Poster Studio Primary CTA */}
            <button
              type="button"
              onClick={() =>
                setPosterState({ open: true, kind: 'shelf', bookId: books[0]?.id || '' })
              }
              className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 sm:h-9 sm:gap-1.5 sm:px-4"
              style={{ backgroundColor: theme.accent }}
            >
              <ImageIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{t.actions.posterStudio}</span>
              <span className="sm:hidden">{settings.language === 'en' ? 'Poster' : '海报'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1160px] px-4 pt-6 pb-16 sm:px-6 sm:pt-8">
        {/* Editorial Masthead + Tab Switcher */}
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="w-full sm:w-auto">
            <div className="flex items-center justify-between gap-3 sm:justify-start">
              <h1 className="font-serif-editorial text-[22px] font-bold tracking-tight sm:text-[30px]">
                {settings.shelfTitle}
              </h1>
              {/* Mobile Theme Swatches */}
              <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
                {THEME_ORDER.map((tid) => {
                  const th = SHELF_THEMES[tid];
                  const active = settings.theme === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      aria-label={settings.language === 'en' ? th.nameEn : th.nameZh}
                      onClick={() => updateSettings({ theme: tid })}
                      className="h-4 w-4 rounded-full border"
                      style={{
                        backgroundColor: th.plankFront,
                        borderColor: active ? theme.accent : 'rgba(0,0,0,0.18)',
                        boxShadow: active ? `0 0 0 1.5px ${theme.pageBg}, 0 0 0 3px ${theme.accent}` : 'none',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div
              className="font-mono-tabular mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
              style={{ color: theme.textSecondary }}
            >
              <span>
                {almanac.finishedCount} {t.status.finished} / {almanac.totalBooks} {t.shelf.booksUnit}
              </span>
              <span style={{ color: theme.border }}>·</span>
              <span>
                {almanac.totalPages.toLocaleString()} {t.shelf.pagesUnit}
              </span>
              <span style={{ color: theme.border }}>·</span>
              <span>
                {t.shelf.stackHeight} {almanac.stackHeightCm} cm
              </span>
            </div>
          </div>

          {/* 3-Tab Pill Segmented Control */}
          <nav
            aria-label="View Tabs"
            className="inline-flex self-start rounded-full border p-1 sm:self-auto"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
          >
            {(
              [
                { id: 'shelf', label: t.tabs.shelf, icon: BookMarked },
                { id: 'gallery', label: t.tabs.gallery, icon: LayoutGrid },
                { id: 'almanac', label: t.tabs.almanac, icon: BarChart3 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
                  style={{
                    backgroundColor: active ? theme.accent : 'transparent',
                    color: active ? '#FFFFFF' : theme.textSecondary,
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Filter, Search & Chromatic Sort Bar (Shelf & Gallery views) */}
        {activeTab !== 'almanac' && (
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Status Filter Pills */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: `${t.filters.all} (${books.length})` },
                  { id: 'finished', label: `${t.status.finished} (${almanac.finishedCount})` },
                  { id: 'reading', label: `${t.status.reading} (${almanac.readingCount})` },
                  { id: 'wishlist', label: `${t.status.wishlist} (${almanac.wishlistCount})` },
                ] as const
              ).map((chip) => {
                const active = statusFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setStatusFilter(chip.id)}
                    className="shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition"
                    style={{
                      borderColor: active ? theme.accent : theme.border,
                      backgroundColor: active ? theme.accentSoft : theme.surfaceBg,
                      color: active ? theme.accent : theme.textSecondary,
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Search + Color-Sort Magic + Sort Select */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[160px] flex-1 sm:w-[200px] sm:flex-none">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: theme.textMuted }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.filters.searchPlaceholder}
                  className="w-full rounded-full border py-1.5 pr-3 pl-8 text-xs outline-none"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  }}
                />
              </div>

              <button
                type="button"
                onClick={handleColorSort}
                title={t.shelf.sortColorTip}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:opacity-85"
                style={{
                  borderColor: sortMode === 'color' ? theme.accent : theme.border,
                  backgroundColor: sortMode === 'color' ? theme.accentSoft : theme.surfaceBg,
                  color: sortMode === 'color' ? theme.accent : theme.textSecondary,
                }}
              >
                <Palette className="h-3.5 w-3.5" />
                {t.sort.color}
              </button>

              <select
                aria-label="Sort Books"
                value={sortMode}
                onChange={(e) => {
                  playWoodSettleSound(settings.soundEnabled);
                  setSortMode(e.target.value as SortMode);
                }}
                className="rounded-full border px-3 py-1.5 text-xs font-medium outline-none"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.border,
                  color: theme.textSecondary,
                }}
              >
                <option value="manual">{t.sort.manual}</option>
                <option value="color">{t.sort.color}</option>
                <option value="date">{t.sort.date}</option>
                <option value="rating">{t.sort.rating}</option>
                <option value="pages">{t.sort.pages}</option>
                <option value="height">{t.sort.height}</option>
              </select>
            </div>
          </div>
        )}

        {/* Active View Stage */}
        {activeTab === 'almanac' ? (
          <AlmanacView
            books={books}
            readingGoal={settings.readingGoal}
            theme={theme}
            t={t}
            lang={settings.language}
            onSelectBook={handleSelectBook}
            onMakeQuoteCard={handleOpenQuoteCard}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : visibleBooks.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-[22px] border px-6 py-16 text-center"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
          >
            <Sparkles className="h-8 w-8" style={{ color: theme.accent }} />
            <h2 className="font-serif-editorial mt-3 text-xl font-bold">{t.filters.emptyTitle}</h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
              {t.filters.emptyDesc}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEditingBook(null);
                  setAddModalOpen(true);
                }}
                className="rounded-full px-5 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: theme.accent }}
              >
                {t.filters.emptyCtaCatalog}
              </button>
              <button
                type="button"
                onClick={handleRestoreDemo}
                className="rounded-full border px-5 py-2 text-xs font-semibold"
                style={{ borderColor: theme.border, color: theme.textSecondary }}
              >
                {t.filters.emptyCtaDemo}
              </button>
            </div>
          </div>
        ) : activeTab === 'shelf' ? (
          <BookshelfWall
            books={visibleBooks}
            theme={theme}
            showLabels={settings.showShelfLabels}
            tierLabelPrefix={t.shelf.tierLabel}
            booksUnit={t.shelf.booksUnit}
            pagesUnit={t.shelf.pagesUnit}
            clickTip={t.shelf.clickTip}
            onSelectBook={handleSelectBook}
          />
        ) : (
          <CoverGalleryView
            books={visibleBooks}
            theme={theme}
            t={t}
            lang={settings.language}
            onSelectBook={handleSelectBook}
          />
        )}

        {/* Quiet Footer */}
        <footer
          className="mt-12 flex flex-col items-center justify-between gap-2 border-t pt-6 text-[11px] sm:flex-row"
          style={{ borderColor: theme.border, color: theme.textMuted }}
        >
          <span>
            {settings.language === 'en'
              ? 'ShelfSpine · 100% Local-First Privacy · Zero Login · Free & MIT Open Source'
              : '纸脊 ShelfSpine · 100% 浏览器本地隐私存储 · 零登录免费开源（MIT）· 导图零水印'}
          </span>
          <a
            href="https://github.com/maile456/shelfspine"
            target="_blank"
            rel="noreferrer"
            className="font-mono-tabular hover:underline"
            style={{ color: theme.textSecondary }}
          >
            github.com/maile456/shelfspine
          </a>
        </footer>
      </main>

      {/* Modals */}
      <BookDetailModal
        book={selectedBook}
        theme={theme}
        t={t}
        lang={settings.language}
        onClose={() => setSelectedBookId(null)}
        onEdit={(b) => {
          setSelectedBookId(null);
          setEditingBook(b);
          setAddModalOpen(true);
        }}
        onDelete={handleDeleteBook}
        onUpdateBook={handleUpdateBook}
        onMakeQuoteCard={handleOpenQuoteCard}
      />

      <AddBookModal
        open={addModalOpen}
        editingBook={editingBook}
        existingTitles={existingTitles}
        theme={theme}
        t={t}
        lang={settings.language}
        onClose={() => {
          setAddModalOpen(false);
          setEditingBook(null);
        }}
        onAddMultiple={handleAddMultiple}
        onSaveBook={handleSaveBook}
      />

      <PosterStudioModal
        open={posterState.open}
        books={visibleBooks.length > 0 ? visibleBooks : books}
        initialKind={posterState.kind}
        initialBookId={posterState.bookId}
        defaultTitle={settings.shelfTitle}
        defaultSignature={settings.ownerSignature}
        theme={theme}
        t={t}
        lang={settings.language}
        onClose={() => setPosterState((prev) => ({ ...prev, open: false }))}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        theme={theme}
        t={t}
        lang={settings.language}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onExportCsv={handleExportCsv}
        onClearShelf={handleClearShelf}
        onRestoreDemo={handleRestoreDemo}
      />

      {/* Subtle Floating Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-shelf-in fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium shadow-xl"
          style={{
            backgroundColor: theme.isDark ? '#EFECE5' : '#1F1C18',
            color: theme.isDark ? '#1A1815' : '#FAF6EE',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
