import React, { useEffect, useMemo, useState } from 'react';
import { Check, ImagePlus, Search, Star, Trash2, X } from 'lucide-react';
import { CURATED_CATALOG } from '../data/catalog';
import {
  CATEGORY_META,
  FORMAT_META,
  SPINE_PALETTES,
  autoPaletteFromTitle,
  pickReadableInk,
} from '../lib/bookCraft';
import type { Translations } from '../lib/i18n';
import { compressCoverImage } from '../lib/storage';
import type {
  BindingStyle,
  Book,
  BookCategory,
  BookFormat,
  BookStatus,
  CatalogBook,
  Language,
  ShelfTheme,
} from '../types/book';
import { BookCoverCard } from './BookCoverCard';
import { BookSpine } from './BookSpine';

interface AddBookModalProps {
  open: boolean;
  editingBook: Book | null;
  existingTitles: Set<string>;
  theme: ShelfTheme;
  t: Translations;
  lang: Language;
  onClose: () => void;
  onAddMultiple: (books: Book[]) => void;
  onSaveBook: (book: Book, isEdit: boolean) => void;
}

const BINDING_LIST: BindingStyle[] = ['cloth', 'editorial', 'penguin', 'obi', 'foil', 'minimal'];
const FORMAT_LIST: BookFormat[] = ['pocket', 'standard', 'hardcover', 'tall'];
const CATEGORY_LIST: BookCategory[] = [
  'fiction',
  'humanities',
  'psychology',
  'business',
  'design',
  'scifi',
  'biography',
];

export const AddBookModal: React.FC<AddBookModalProps> = ({
  open,
  editingBook,
  existingTitles,
  theme,
  t,
  lang,
  onClose,
  onAddMultiple,
  onSaveBook,
}) => {
  const [mode, setMode] = useState<'catalog' | 'custom'>('catalog');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<BookCategory | 'all'>('all');
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<Set<string>>(new Set());

  // Custom book form state
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [pages, setPages] = useState(260);
  const [status, setStatus] = useState<BookStatus>('finished');
  const [category, setCategory] = useState<BookCategory>('fiction');
  const [rating, setRating] = useState(5);
  const [finishedAt, setFinishedAt] = useState(new Date().toISOString().slice(0, 10));
  const [format, setFormat] = useState<BookFormat>('standard');
  const [binding, setBinding] = useState<BindingStyle>('editorial');
  const [spineColor, setSpineColor] = useState(SPINE_PALETTES[0].bg);
  const [inkColor, setInkColor] = useState(SPINE_PALETTES[0].ink);
  const [accentColor, setAccentColor] = useState(SPINE_PALETTES[0].accent);
  const [obiText, setObiText] = useState('');
  const [quote, setQuote] = useState('');
  const [notes, setNotes] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [coverImage, setCoverImage] = useState<string | undefined>(undefined);
  const [colorTouched, setColorTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingBook) {
      setMode('custom');
      setTitle(editingBook.title);
      setAuthor(editingBook.author);
      setPublisher(editingBook.publisher || '');
      setPages(editingBook.pages);
      setStatus(editingBook.status);
      setCategory(editingBook.category);
      setRating(editingBook.rating);
      setFinishedAt(editingBook.finishedAt || '');
      setFormat(editingBook.format);
      setBinding(editingBook.binding);
      setSpineColor(editingBook.spineColor);
      setInkColor(editingBook.inkColor);
      setAccentColor(editingBook.accentColor || '#EFE4D2');
      setObiText(editingBook.obiText || '');
      setQuote(editingBook.quote || '');
      setNotes(editingBook.notes || '');
      setFavorite(Boolean(editingBook.favorite));
      setCoverImage(editingBook.coverImage);
      setColorTouched(true);
    } else {
      setMode('catalog');
      setSelectedCatalogIds(new Set());
      setCatalogSearch('');
      setCatalogCategory('all');
      setTitle('');
      setAuthor('');
      setPublisher('');
      setPages(260);
      setStatus('finished');
      setCategory('fiction');
      setRating(5);
      setFinishedAt(new Date().toISOString().slice(0, 10));
      setFormat('standard');
      setBinding('cloth');
      setSpineColor(SPINE_PALETTES[2].bg);
      setInkColor(SPINE_PALETTES[2].ink);
      setAccentColor(SPINE_PALETTES[2].accent);
      setObiText('');
      setQuote('');
      setNotes('');
      setFavorite(false);
      setCoverImage(undefined);
      setColorTouched(false);
    }
  }, [open, editingBook]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return CURATED_CATALOG.filter((item) => {
      if (catalogCategory !== 'all' && item.category !== catalogCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.publisher.toLowerCase().includes(q)
      );
    });
  }, [catalogSearch, catalogCategory]);

  if (!open) return null;

  const toggleCatalogItem = (id: string) => {
    setSelectedCatalogIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirmCatalog = () => {
    const picked = CURATED_CATALOG.filter((c) => selectedCatalogIds.has(c.catalogId));
    if (picked.length === 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const now = Date.now();
    const created: Book[] = picked.map((c: CatalogBook, idx: number) => ({
      id: `book-${now}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      title: c.title,
      author: c.author,
      publisher: c.publisher,
      pages: c.pages,
      status: 'finished',
      category: c.category,
      rating: c.recommendedRating ?? 5,
      finishedAt: today,
      spineColor: c.spineColor,
      inkColor: c.inkColor,
      accentColor: c.accentColor,
      binding: c.binding,
      format: c.format,
      obiText: c.obiText,
      quote: c.quote,
      notes: '',
      favorite: false,
      createdAt: now + idx,
    }));
    onAddMultiple(created);
    onClose();
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!colorTouched && val.trim()) {
      const pal = autoPaletteFromTitle(val.trim());
      setSpineColor(pal.bg);
      setInkColor(pal.ink);
      setAccentColor(pal.accent);
    }
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressCoverImage(file);
      setCoverImage(dataUrl);
    } catch {
      // Ignore corrupt image
    }
  };

  const previewBook: Book = {
    id: editingBook?.id || 'preview-book',
    title: title.trim() || (lang === 'en' ? 'Untitled Book' : '未命名之书'),
    author: author.trim() || (lang === 'en' ? 'Author' : '作者'),
    publisher: publisher.trim(),
    pages: Math.max(60, Math.min(1200, Number(pages) || 260)),
    status,
    category,
    rating,
    finishedAt,
    spineColor,
    inkColor,
    accentColor,
    binding,
    format,
    obiText: obiText.trim() || undefined,
    quote: quote.trim() || undefined,
    notes: notes.trim() || undefined,
    favorite,
    coverImage,
    createdAt: editingBook?.createdAt || Date.now(),
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const saved: Book = {
      ...previewBook,
      id: editingBook?.id || `book-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      author: author.trim() || (lang === 'en' ? 'Unknown' : '佚名'),
    };
    onSaveBook(saved, Boolean(editingBook));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[4px] sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editingBook ? t.addModal.titleEdit : t.addModal.titleAdd}
    >
      <div
        className="animate-shelf-in flex max-h-[92vh] w-full max-w-[860px] flex-col overflow-hidden rounded-t-[24px] border shadow-2xl sm:rounded-[24px]"
        style={{
          backgroundColor: theme.surfaceBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4 sm:px-6"
          style={{ borderColor: theme.border }}
        >
          <h2 className="font-serif-editorial text-lg font-bold sm:text-xl">
            {editingBook ? t.addModal.titleEdit : t.addModal.titleAdd}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="flex h-8 w-8 items-center justify-center rounded-full border transition hover:opacity-80"
            style={{ borderColor: theme.border, color: theme.textSecondary }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher Tabs (only when adding new books) */}
        {!editingBook && (
          <div className="flex gap-2 border-b px-5 py-3 sm:px-6" style={{ borderColor: theme.border }}>
            <button
              type="button"
              onClick={() => setMode('catalog')}
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition"
              style={{
                backgroundColor: mode === 'catalog' ? theme.accent : theme.pageBg,
                color: mode === 'catalog' ? '#FFFFFF' : theme.textSecondary,
              }}
            >
              {t.addModal.tabCatalog}
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition"
              style={{
                backgroundColor: mode === 'custom' ? theme.accent : theme.pageBg,
                color: mode === 'custom' ? '#FFFFFF' : theme.textSecondary,
              }}
            >
              {t.addModal.tabCustom}
            </button>
          </div>
        )}

        {/* Content Body */}
        {mode === 'catalog' && !editingBook ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="space-y-3 border-b px-5 py-3.5 sm:px-6" style={{ borderColor: theme.border }}>
              <p className="text-xs" style={{ color: theme.textSecondary }}>
                {t.addModal.catalogHint}
              </p>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: theme.textMuted }}
                />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder={t.addModal.catalogSearch}
                  className="w-full rounded-xl border py-2 pr-3 pl-9 text-sm outline-none focus:ring-2"
                  style={{
                    backgroundColor: theme.pageBg,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  }}
                />
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setCatalogCategory('all')}
                  className="shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition"
                  style={{
                    borderColor: catalogCategory === 'all' ? theme.accent : theme.border,
                    backgroundColor: catalogCategory === 'all' ? theme.accentSoft : 'transparent',
                    color: catalogCategory === 'all' ? theme.accent : theme.textSecondary,
                  }}
                >
                  {t.filters.all} ({CURATED_CATALOG.length})
                </button>
                {CATEGORY_LIST.map((cat) => {
                  const active = catalogCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatalogCategory(cat)}
                      className="shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition"
                      style={{
                        borderColor: active ? theme.accent : theme.border,
                        backgroundColor: active ? theme.accentSoft : 'transparent',
                        color: active ? theme.accent : theme.textSecondary,
                      }}
                    >
                      {lang === 'en' ? CATEGORY_META[cat].en : CATEGORY_META[cat].zh}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto px-5 py-4 sm:grid-cols-2 sm:px-6">
              {filteredCatalog.map((item) => {
                const selected = selectedCatalogIds.has(item.catalogId);
                const onShelf = existingTitles.has(item.title);
                return (
                  <button
                    key={item.catalogId}
                    type="button"
                    onClick={() => toggleCatalogItem(item.catalogId)}
                    className="flex items-center gap-3 rounded-2xl border p-3 text-left transition"
                    style={{
                      borderColor: selected ? theme.accent : theme.border,
                      backgroundColor: selected ? theme.accentSoft : theme.pageBg,
                    }}
                  >
                    {/* Mini authentic spine swatch */}
                    <span
                      className="h-12 w-4 shrink-0 rounded-[3px] shadow-xs"
                      style={{ backgroundColor: item.spineColor }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-serif-editorial truncate text-sm font-bold">
                          《{item.title}》
                        </span>
                        {onShelf && (
                          <span
                            className="shrink-0 rounded-full px-2 py-0.5 text-[10px]"
                            style={{
                              backgroundColor: theme.surfaceBg,
                              color: theme.textMuted,
                            }}
                          >
                            {t.addModal.alreadyOnShelf}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs" style={{ color: theme.textSecondary }}>
                        {item.author} · {item.pages}p
                      </p>
                    </div>
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition"
                      style={{
                        borderColor: selected ? theme.accent : theme.border,
                        backgroundColor: selected ? theme.accent : 'transparent',
                        color: '#FFFFFF',
                      }}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              className="flex items-center justify-between border-t px-5 py-3.5 sm:px-6"
              style={{ borderColor: theme.border }}
            >
              <button
                type="button"
                onClick={() => setMode('custom')}
                className="text-xs font-medium underline underline-offset-4"
                style={{ color: theme.textSecondary }}
              >
                {lang === 'en' ? 'Not listed? Add custom book →' : '没找到想加的书？自定义录入 →'}
              </button>
              <button
                type="button"
                disabled={selectedCatalogIds.size === 0}
                onClick={handleConfirmCatalog}
                className="rounded-full px-5 py-2 text-xs font-semibold text-white transition disabled:opacity-40"
                style={{ backgroundColor: theme.accent }}
              >
                {t.addModal.addSelected} ({selectedCatalogIds.size})
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitCustom} className="flex min-h-0 flex-1 flex-col">
            <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto px-5 py-5 sm:grid-cols-[1fr_220px] sm:px-6">
              {/* Form Inputs */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.bookTitle} *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder={t.addModal.bookTitlePh}
                      className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.author}
                    </label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder={t.addModal.authorPh}
                      className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.pages}
                    </label>
                    <input
                      type="number"
                      min={40}
                      max={1500}
                      value={pages}
                      onChange={(e) => setPages(Number(e.target.value) || 200)}
                      className="font-mono-tabular w-full rounded-xl border px-3 py-2 text-sm outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.category}
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as BookCategory)}
                      className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    >
                      {CATEGORY_LIST.map((cat) => (
                        <option key={cat} value={cat}>
                          {lang === 'en' ? CATEGORY_META[cat].en : CATEGORY_META[cat].zh}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.status}
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as BookStatus)}
                      className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    >
                      <option value="finished">{t.status.finished}</option>
                      <option value="reading">{t.status.reading}</option>
                      <option value="wishlist">{t.status.wishlist}</option>
                    </select>
                  </div>
                </div>

                {/* Spine Color Swatches */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                    {t.addModal.spineColor}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {SPINE_PALETTES.map((pal) => {
                      const active = spineColor.toLowerCase() === pal.bg.toLowerCase();
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          title={lang === 'en' ? pal.nameEn : pal.nameZh}
                          onClick={() => {
                            setColorTouched(true);
                            setSpineColor(pal.bg);
                            setInkColor(pal.ink);
                            setAccentColor(pal.accent);
                          }}
                          className="relative h-7 w-7 rounded-full border transition hover:scale-110"
                          style={{
                            backgroundColor: pal.bg,
                            borderColor: active ? theme.accent : 'rgba(0,0,0,0.16)',
                            boxShadow: active ? `0 0 0 2px ${theme.surfaceBg}, 0 0 0 4px ${theme.accent}` : 'none',
                          }}
                        />
                      );
                    })}
                    <label
                      className="flex h-7 cursor-pointer items-center rounded-full border px-2.5 text-[11px]"
                      style={{ borderColor: theme.border, color: theme.textSecondary }}
                    >
                      <span>{lang === 'en' ? 'Custom' : '自选色'}</span>
                      <input
                        type="color"
                        value={spineColor}
                        onChange={(e) => {
                          setColorTouched(true);
                          const hex = e.target.value;
                          setSpineColor(hex);
                          setInkColor(pickReadableInk(hex));
                        }}
                        className="ml-1.5 h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                  </div>
                </div>

                {/* Binding Craft & Format */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.binding}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {BINDING_LIST.map((b) => {
                        const active = binding === b;
                        return (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setBinding(b)}
                            className="rounded-lg border px-2.5 py-1 text-xs font-medium transition"
                            style={{
                              borderColor: active ? theme.accent : theme.border,
                              backgroundColor: active ? theme.accentSoft : theme.pageBg,
                              color: active ? theme.accent : theme.textSecondary,
                            }}
                          >
                            {t.binding[b]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.format}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {FORMAT_LIST.map((fmt) => {
                        const active = format === fmt;
                        return (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => setFormat(fmt)}
                            className="rounded-lg border px-2.5 py-1 text-xs font-medium transition"
                            style={{
                              borderColor: active ? theme.accent : theme.border,
                              backgroundColor: active ? theme.accentSoft : theme.pageBg,
                              color: active ? theme.accent : theme.textSecondary,
                            }}
                          >
                            {lang === 'en' ? FORMAT_META[fmt].en : FORMAT_META[fmt].zh}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Rating, Date & Publisher */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.rating}
                    </label>
                    <div className="flex items-center gap-1 py-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(rating === star ? 0 : star)}
                          className="p-0.5"
                        >
                          <Star
                            className="h-4 w-4"
                            fill={star <= rating ? theme.accent : 'none'}
                            style={{ color: star <= rating ? theme.accent : theme.textMuted }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.finishedAt}
                    </label>
                    <input
                      type="date"
                      value={finishedAt}
                      onChange={(e) => setFinishedAt(e.target.value)}
                      className="font-mono-tabular w-full rounded-xl border px-3 py-1.5 text-xs outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.publisher}
                    </label>
                    <input
                      type="text"
                      value={publisher}
                      onChange={(e) => setPublisher(e.target.value)}
                      placeholder={t.addModal.publisherPh}
                      className="w-full rounded-xl border px-3 py-1.5 text-xs outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    />
                  </div>
                </div>

                {binding === 'obi' && (
                  <div>
                    <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                      {t.addModal.obiText}
                    </label>
                    <input
                      type="text"
                      value={obiText}
                      onChange={(e) => setObiText(e.target.value)}
                      placeholder={t.addModal.obiTextPh}
                      className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                      style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                    {t.addModal.quote}
                  </label>
                  <textarea
                    rows={2}
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder={t.addModal.quotePh}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: theme.textSecondary }}>
                    {t.addModal.notes}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.addModal.notesPh}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{ backgroundColor: theme.pageBg, borderColor: theme.border }}
                  />
                </div>

                {/* Cover upload & favorite checkbox */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <label
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                      style={{ borderColor: theme.border, color: theme.textSecondary }}
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      {t.addModal.uploadCover}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadCover}
                        className="hidden"
                      />
                    </label>
                    {coverImage && (
                      <button
                        type="button"
                        onClick={() => setCoverImage(undefined)}
                        className="inline-flex items-center gap-1 text-xs"
                        style={{ color: theme.textMuted }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t.addModal.removeCover}
                      </button>
                    )}
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={favorite}
                      onChange={(e) => setFavorite(e.target.checked)}
                      className="h-4 w-4 rounded accent-current"
                      style={{ accentColor: theme.accent }}
                    />
                    {t.addModal.favorite}
                  </label>
                </div>
              </div>

              {/* Live Physical Spine & Cover Preview */}
              <div
                className="flex flex-col items-center justify-center rounded-2xl border p-4"
                style={{
                  borderColor: theme.border,
                  background: `linear-gradient(180deg, ${theme.wallGradTop} 0%, ${theme.wallGradBottom} 100%)`,
                }}
              >
                <span className="mb-4 text-[11px] font-medium" style={{ color: theme.textMuted }}>
                  {t.addModal.previewLabel}
                </span>
                <div className="flex items-end gap-4">
                  <BookSpine book={previewBook} baseHeight={190} interactive={false} />
                  <BookCoverCard book={previewBook} size="sm" />
                </div>
                <div
                  className="mt-0 h-[10px] w-full rounded-[3px]"
                  style={{
                    background: `linear-gradient(180deg, ${theme.plankTop} 0%, ${theme.plankBottom} 100%)`,
                  }}
                />
              </div>
            </div>

            <div
              className="flex items-center justify-end gap-2.5 border-t px-5 py-3.5 sm:px-6"
              style={{ borderColor: theme.border }}
            >
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border px-4 py-2 text-xs font-medium"
                style={{ borderColor: theme.border, color: theme.textSecondary }}
              >
                {t.actions.cancel}
              </button>
              <button
                type="submit"
                className="rounded-full px-5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: theme.accent }}
              >
                {t.actions.save}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
