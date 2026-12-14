import type { BindingStyle, BookStatus, Language, SortMode } from '../types/book';

export interface Translations {
  appName: string;
  appTagline: string;
  tabs: {
    shelf: string;
    gallery: string;
    almanac: string;
  };
  actions: {
    addBook: string;
    posterStudio: string;
    backup: string;
    exportJson: string;
    importJson: string;
    exportCsv: string;
    clearDemo: string;
    restoreDemo: string;
    close: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    makeQuoteCard: string;
    downloadPng: string;
    mute: string;
    unmute: string;
  };
  status: Record<BookStatus, string>;
  sort: Record<SortMode, string>;
  binding: Record<BindingStyle, string>;
  filters: {
    all: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCtaCatalog: string;
    emptyCtaDemo: string;
  };
  shelf: {
    tierLabel: string;
    booksUnit: string;
    pagesUnit: string;
    goalLabel: string;
    stackHeight: string;
    sortColorTip: string;
    clickTip: string;
    favoriteBadge: string;
  };
  detail: {
    pages: string;
    finishedAt: string;
    category: string;
    bindingCraft: string;
    rating: string;
    quote: string;
    notes: string;
    favoriteToggle: string;
    noQuote: string;
    noNotes: string;
    confirmDelete: string;
  };
  addModal: {
    titleAdd: string;
    titleEdit: string;
    tabCatalog: string;
    tabCustom: string;
    catalogHint: string;
    catalogSearch: string;
    addSelected: string;
    alreadyOnShelf: string;
    bookTitle: string;
    bookTitlePh: string;
    author: string;
    authorPh: string;
    publisher: string;
    publisherPh: string;
    pages: string;
    status: string;
    category: string;
    rating: string;
    finishedAt: string;
    format: string;
    binding: string;
    spineColor: string;
    obiText: string;
    obiTextPh: string;
    quote: string;
    quotePh: string;
    notes: string;
    notesPh: string;
    coverPhoto: string;
    uploadCover: string;
    removeCover: string;
    favorite: string;
    previewLabel: string;
  };
  almanac: {
    booksFinished: string;
    totalPages: string;
    stackHeight: string;
    readingHours: string;
    approxWords: string;
    macbookAnalogy: string;
    monthlyTitle: string;
    categoryTitle: string;
    favoritesTitle: string;
    quotesTitle: string;
    goalProgress: string;
    editGoal: string;
  };
  poster: {
    studioTitle: string;
    studioSub: string;
    modeShelf: string;
    modeQuote: string;
    modeReceipt: string;
    ratioLabel: string;
    ratio34: string;
    ratio916: string;
    ratio11: string;
    themeLabel: string;
    titleLabel: string;
    subtitleLabel: string;
    signatureLabel: string;
    selectBook: string;
    onlyFinished: string;
    showQuoteFooter: string;
    includeRatings: string;
    watermarkFree: string;
    downloading: string;
    downloaded: string;
  };
  toast: {
    addedBooks: (n: number) => string;
    savedBook: string;
    deletedBook: string;
    exportedJson: string;
    importedJson: (n: number) => string;
    importFailed: string;
    exportedCsv: string;
    clearedShelf: string;
    restoredDemo: string;
    sortedByColor: string;
  };
}

const ZH: Translations = {
  appName: '纸脊',
  appTagline: '实体质感竖排书脊书架 · 读书手账 & 3:4 海报工坊',
  tabs: {
    shelf: '书脊书架',
    gallery: '封面展台',
    almanac: '阅读年鉴',
  },
  actions: {
    addBook: '添新书',
    posterStudio: '生成 3:4 海报',
    backup: '数据与设置',
    exportJson: '导出 JSON 备份',
    importJson: '导入 JSON 恢复',
    exportCsv: '导出 Excel / CSV 书单',
    clearDemo: '清空书架，从零开始',
    restoreDemo: '恢复 14 本示范书架',
    close: '关闭',
    save: '收入书架',
    cancel: '取消',
    delete: '移出书架',
    edit: '编辑装帧',
    makeQuoteCard: '生成书摘卡',
    downloadPng: '导出超清无水印 PNG',
    mute: '静音',
    unmute: '翻书音效',
  },
  status: {
    finished: '已读完',
    reading: '在读中',
    wishlist: '想读',
  },
  sort: {
    manual: '入架顺序',
    color: '按色系整理',
    date: '读完时间',
    rating: '评分高低',
    pages: '书本厚薄',
    height: '书本高低',
  },
  binding: {
    cloth: '棉麻布面',
    editorial: '精装双框',
    penguin: '三段色块',
    obi: '腰封书腰',
    foil: '烫金典藏',
    minimal: '极简宣纸',
  },
  filters: {
    all: '全部',
    searchPlaceholder: '搜书名、作者或书摘…',
    emptyTitle: '书架还空着呢',
    emptyDesc: '从 48 本热门精选书库 1 秒批量上架，或恢复示范书架先逛逛。',
    emptyCtaCatalog: '去热门书库选书',
    emptyCtaDemo: '载入 14 本示范书架',
  },
  shelf: {
    tierLabel: 'SHELF',
    booksUnit: '本',
    pagesUnit: '页',
    goalLabel: '年度目标',
    stackHeight: '纸本叠高',
    sortColorTip: '一键按莫兰迪色系整理书架',
    clickTip: '轻点任意书脊，抽出展开读书手账',
    favoriteBadge: '年度私藏',
  },
  detail: {
    pages: '全书页数',
    finishedAt: '读完日期',
    category: '分类架区',
    bindingCraft: '装帧工艺',
    rating: '我的评分',
    quote: '高光书摘',
    notes: '读后笔记',
    favoriteToggle: '加盖「年度私藏」印章',
    noQuote: '还没有摘录句子，点右上角「编辑装帧」写下最打动你的一句话。',
    noNotes: '留下一段读后记忆吧，多年后翻开会很珍贵。',
    confirmDelete: '确定把这本书移出书架吗？',
  },
  addModal: {
    titleAdd: '新书上架',
    titleEdit: '编辑书籍与装帧',
    tabCatalog: '热门书库 · 1 秒多选上架',
    tabCustom: '自定义录书与装帧',
    catalogHint: '勾选你读过的书，点击右下角即可一键排上书架（可随时修改评星与书摘）。',
    catalogSearch: '搜索书名或作者（如：悉达多、马伯庸、原研哉…）',
    addSelected: '一键上架所选',
    alreadyOnShelf: '已在架上',
    bookTitle: '书名',
    bookTitlePh: '例如：长安的荔枝',
    author: '作者',
    authorPh: '例如：马伯庸',
    publisher: '出版社（选填）',
    publisherPh: '例如：湖南文艺出版社',
    pages: '页数（决定书脊厚度）',
    status: '阅读状态',
    category: '分类',
    rating: '评分',
    finishedAt: '读完日期',
    format: '开本高低',
    binding: '装帧工艺',
    spineColor: '书脊特种纸色',
    obiText: '腰封推荐语（选填，选腰封工艺显示）',
    obiTextPh: '例如：2026 年度私藏好书',
    quote: '高光书摘（选填）',
    quotePh: '摘一句最触动你的原文…',
    notes: '读后笔记（选填）',
    notesPh: '记录合上书那一刻的感受…',
    coverPhoto: '实拍封面图（选填，纯本地压缩不上传）',
    uploadCover: '上传封面图片',
    removeCover: '移除图片',
    favorite: '标记为「年度私藏」',
    previewLabel: '实体书脊实时预览',
  },
  almanac: {
    booksFinished: '本年已读完',
    totalPages: '累计翻过页数',
    stackHeight: '实体书叠起高度',
    readingHours: '估算沉浸时长',
    approxWords: '约合阅读字数',
    macbookAnalogy: '约等于',
    monthlyTitle: '2026 月度阅读节律',
    categoryTitle: '书架主题光谱',
    favoritesTitle: '年度私藏红榜',
    quotesTitle: '书页高光金句墙',
    goalProgress: '年度阅读进度',
    editGoal: '调整目标',
  },
  poster: {
    studioTitle: '3:4 超清无水印海报工坊',
    studioSub: '纯原生 Canvas 2D 矢量渲染 · 零模糊、零水印、直出小红书封面与手机壁纸',
    modeShelf: '实体书脊墙',
    modeQuote: '精装书摘卡',
    modeReceipt: '独立书店小票',
    ratioLabel: '画幅比例',
    ratio34: '3:4 小红书',
    ratio916: '9:16 锁屏壁纸',
    ratio11: '1:1 复古方图',
    themeLabel: '海报材质',
    titleLabel: '主标题',
    subtitleLabel: '副标题',
    signatureLabel: '底部署名 / 书房印记',
    selectBook: '选择要制成书摘卡的书籍',
    onlyFinished: '仅展示「已读完」书籍',
    showQuoteFooter: '底部附一条私藏书摘',
    includeRatings: '小票显示星级评分',
    watermarkFree: '100% 免费开源 · 零水印超清输出',
    downloading: '正在渲染超清 PNG…',
    downloaded: '超清 PNG 已保存！',
  },
  toast: {
    addedBooks: (n) => `已将 ${n} 本新书排上书架`,
    savedBook: '书籍与装帧已保存',
    deletedBook: '已从书架移出',
    exportedJson: 'JSON 备份文件已下载',
    importedJson: (n) => `成功导入 ${n} 本书籍`,
    importFailed: '文件格式无效，请选择 ShelfSpine JSON 备份',
    exportedCsv: 'CSV 书单已导出（Excel 可直接打开）',
    clearedShelf: '已清空书架，现在可以开始摆放你的专属书单',
    restoredDemo: '已恢复 14 本示范书架',
    sortedByColor: '已按莫兰迪色系为你重排书架',
  },
};

const EN: Translations = {
  appName: 'ShelfSpine',
  appTagline: 'Tactile CJK Bookshelf Spine Wall · Reading Journal & 3:4 Poster Studio',
  tabs: {
    shelf: 'Spine Shelf',
    gallery: 'Cover Gallery',
    almanac: 'Almanac',
  },
  actions: {
    addBook: 'Add Book',
    posterStudio: 'Export Poster',
    backup: 'Data & Settings',
    exportJson: 'Export JSON Backup',
    importJson: 'Import JSON Backup',
    exportCsv: 'Export Excel / CSV',
    clearDemo: 'Clear Shelf & Start Fresh',
    restoreDemo: 'Restore 14 Curated Books',
    close: 'Close',
    save: 'Place on Shelf',
    cancel: 'Cancel',
    delete: 'Remove',
    edit: 'Edit Craft',
    makeQuoteCard: 'Quote Card',
    downloadPng: 'Download Watermark-Free HD PNG',
    mute: 'Mute',
    unmute: 'Page SFX',
  },
  status: {
    finished: 'Finished',
    reading: 'Reading',
    wishlist: 'Wishlist',
  },
  sort: {
    manual: 'Shelf Order',
    color: 'Sort by Color',
    date: 'Finish Date',
    rating: 'Rating',
    pages: 'Thickness',
    height: 'Height',
  },
  binding: {
    cloth: 'Linen Cloth',
    editorial: 'Framed Press',
    penguin: 'Tri-Band',
    obi: 'Paper Obi',
    foil: 'Gilded Foil',
    minimal: 'Archival Paper',
  },
  filters: {
    all: 'All',
    searchPlaceholder: 'Search title, author or quote…',
    emptyTitle: 'Your shelf awaits its first book',
    emptyDesc: 'Pick from 48 curated classics in one tap or load the 14-book demo shelf.',
    emptyCtaCatalog: 'Browse Quick Catalog',
    emptyCtaDemo: 'Load 14 Demo Books',
  },
  shelf: {
    tierLabel: 'SHELF',
    booksUnit: 'books',
    pagesUnit: 'p',
    goalLabel: 'Yearly Goal',
    stackHeight: 'Stack Height',
    sortColorTip: 'Arrange spines into a soothing chromatic spectrum',
    clickTip: 'Click any spine to pull it off the shelf & open your reading notes',
    favoriteBadge: 'Top Pick',
  },
  detail: {
    pages: 'Pages',
    finishedAt: 'Finished',
    category: 'Section',
    bindingCraft: 'Binding',
    rating: 'Rating',
    quote: 'Highlight Quote',
    notes: 'Reading Notes',
    favoriteToggle: 'Stamp as Annual Favorite',
    noQuote: 'No highlight yet — click Edit Craft to record a line worth keeping.',
    noNotes: 'Write down a memory from finishing this book.',
    confirmDelete: 'Remove this book from your shelf?',
  },
  addModal: {
    titleAdd: 'Shelve New Books',
    titleEdit: 'Edit Book & Binding',
    tabCatalog: 'Quick Catalog (1-Tap)',
    tabCustom: 'Custom Book & Craft',
    catalogHint: 'Check books you have read and place them on your shelf in one click.',
    catalogSearch: 'Filter by title or author…',
    addSelected: 'Shelve Selected',
    alreadyOnShelf: 'On Shelf',
    bookTitle: 'Title',
    bookTitlePh: 'e.g. Siddhartha',
    author: 'Author',
    authorPh: 'e.g. Hermann Hesse',
    publisher: 'Publisher (optional)',
    publisherPh: 'e.g. Penguin Classics',
    pages: 'Pages (sets spine thickness)',
    status: 'Reading Status',
    category: 'Category',
    rating: 'Rating',
    finishedAt: 'Finished Date',
    format: 'Book Height / Format',
    binding: 'Binding Style',
    spineColor: 'Archival Spine Stock',
    obiText: 'Obi Waist-band Tagline (optional)',
    obiTextPh: 'e.g. Favorite Read of 2026',
    quote: 'Highlight Quote (optional)',
    quotePh: 'A memorable line from the book…',
    notes: 'Reading Notes (optional)',
    notesPh: 'Your reflection upon finishing…',
    coverPhoto: 'Custom Cover Photo (local only)',
    uploadCover: 'Upload Cover Image',
    removeCover: 'Remove Image',
    favorite: 'Mark as Annual Favorite',
    previewLabel: 'Live Spine Preview',
  },
  almanac: {
    booksFinished: 'Finished Books',
    totalPages: 'Pages Turned',
    stackHeight: 'Physical Stack',
    readingHours: 'Est. Reading Time',
    approxWords: 'Est. Word Volume',
    macbookAnalogy: 'approx.',
    monthlyTitle: '2026 Monthly Cadence',
    categoryTitle: 'Shelf Genre Spectrum',
    favoritesTitle: 'Annual Favorites',
    quotesTitle: 'Highlight Quote Wall',
    goalProgress: 'Annual Goal Progress',
    editGoal: 'Set Goal',
  },
  poster: {
    studioTitle: 'HD Watermark-Free Poster Studio',
    studioSub: 'Native Canvas 2D vector engine — razor-sharp 3:4 covers, 9:16 wallpapers & receipts',
    modeShelf: 'Spine Wall',
    modeQuote: 'Book & Quote',
    modeReceipt: 'Bookshop Receipt',
    ratioLabel: 'Aspect Ratio',
    ratio34: '3:4 Editorial',
    ratio916: '9:16 Wallpaper',
    ratio11: '1:1 Square',
    themeLabel: 'Paper / Wood Finish',
    titleLabel: 'Headline',
    subtitleLabel: 'Subtitle',
    signatureLabel: 'Colophon Signature',
    selectBook: 'Select Book for Quote Card',
    onlyFinished: 'Finished books only',
    showQuoteFooter: 'Include favorite quote footer',
    includeRatings: 'Show star ratings on receipt',
    watermarkFree: '100% Free & Open Source · Zero Watermark',
    downloading: 'Rendering HD PNG…',
    downloaded: 'HD PNG Saved!',
  },
  toast: {
    addedBooks: (n) => `Shelved ${n} new book${n > 1 ? 's' : ''}`,
    savedBook: 'Book & binding saved',
    deletedBook: 'Removed from shelf',
    exportedJson: 'JSON backup downloaded',
    importedJson: (n) => `Imported ${n} books`,
    importFailed: 'Invalid JSON backup file',
    exportedCsv: 'CSV reading list exported',
    clearedShelf: 'Shelf cleared — ready for your books',
    restoredDemo: 'Restored 14 curated showcase books',
    sortedByColor: 'Shelf arranged by chromatic harmony',
  },
};

export function getTranslations(lang: Language): Translations {
  return lang === 'en' ? EN : ZH;
}
