import { createPhotoItem } from '../utils/colorAnalyzer.js';

// =============================================================================
// 1. LIFE-SCENARIO DECORATION MODES & RICHNESS CONTROLS
// =============================================================================
export const DECOR_MODES = [
  {
    id: 'theme',
    label: '主题专属',
    note: '主题专属点缀',
    desc: '紧扣所选 6 套主题各自的专属手写字与图形'
  },
  {
    id: 'birthday',
    label: '生日派对',
    note: '生日派对点缀',
    desc: '蛋糕、气球、彩旗、皇冠、手写 Happy Birthday / Make a Wish'
  },
  {
    id: 'daily',
    label: '日常手账',
    note: '日常手账点缀',
    desc: '咖啡、可颂、郁金香、四叶草、云朵、萌宠、手写 Sweet Days'
  },
  {
    id: 'travel',
    label: '旅行漫游',
    note: '旅行漫游点缀',
    desc: '登机牌、纸飞机、相机、邮戳、地球仪、海浪、手写 Bon Voyage'
  },
  {
    id: 'couple',
    label: '情侣纪念',
    note: '情侣纪念点缀',
    desc: '红玫瑰、火漆情书、指环、双心、电影票、花体 Always Love'
  },
  {
    id: 'cute-y2k',
    label: '萌趣千禧',
    note: '萌趣千禧点缀',
    desc: '小表情、小猫小熊、液态银星、镭射 CD、幻彩蝶、气泡字 Dreamy'
  },
  {
    id: 'none',
    label: '纯净留白',
    note: '纯净留白成书',
    desc: '不自动加贴纸，保留纯图静谧画册质感'
  }
];

export const DECOR_RICHNESS_OPTIONS = [
  { id: 'standard', label: '精选平衡', desc: '每跨页 4~5 枚留白点缀' },
  { id: 'abundant', label: '丰富满缀', desc: '每跨页 5~6 枚多层点缀' }
];

// Helper to declare a sticker descriptor concisely
const st = (id, role = 'motif', baseScale = 72, baseOpacity = 95, maxTilt = 10) => ({
  id,
  role, // 'word' | 'tape' | 'motif'
  baseScale,
  baseOpacity,
  maxTilt
});

// =============================================================================
// 2. THEME-EXCLUSIVE STICKER POOLS (6 DISJOINT POOLS, 18~21 UNIQUE ITEMS EACH)
//    Zero sticker ID overlap across any of the 6 themes OR birthday mode!
// =============================================================================
const SWISS_STICKER_POOL = [
  // 5 Word-Art
  st('art-swiss-issue', 'word', 74, 92, 0),
  st('art-collected', 'word', 74, 90, 0),
  st('art-swiss-monograph', 'word', 74, 92, 0),
  st('art-swiss-quiet', 'word', 74, 90, 0),
  st('art-swiss-volume', 'word', 74, 90, 0),
  // 3 Tapes / Strips
  st('swiss-tape-vellum', 'tape', 72, 84, 10),
  st('swiss-ruler-tick', 'tape', 74, 86, 0),
  st('swiss-color-bar', 'tape', 72, 88, 0),
  // 10 Architectural / Editorial Motifs
  st('crosshair', 'motif', 60, 68, 0),
  st('star-minimal', 'motif', 58, 76, 8),
  st('swiss-bracket', 'motif', 78, 86, 0),
  st('chrome-seal', 'motif', 66, 88, 10),
  st('swiss-grid-cube', 'motif', 68, 88, 4),
  st('swiss-compass-arc', 'motif', 68, 86, 4),
  st('swiss-crop-corner', 'motif', 64, 82, 0),
  st('swiss-column-icon', 'motif', 66, 86, 3),
  st('swiss-index-dot', 'motif', 66, 88, 6),
  st('swiss-balance-orb', 'motif', 64, 86, 6)
];

const VIVID_POP_STICKER_POOL = [
  // 5 Word-Art
  st('art-vivid-yay', 'word', 78, 98, 6),
  st('art-vivid-boom', 'word', 78, 98, 6),
  st('art-vivid-vibe', 'word', 76, 98, 5),
  st('art-vivid-sunny', 'word', 74, 98, 4),
  st('art-vivid-groovy', 'word', 76, 98, 5),
  // 13 Bold Pop Graphic Motifs
  st('emo-happy', 'motif', 72, 96, 12),
  st('emo-wink', 'motif', 72, 96, 12),
  st('emo-cool', 'motif', 72, 96, 10),
  st('emo-heart-eyes', 'motif', 70, 96, 12),
  st('pop-lightning', 'motif', 70, 96, 14),
  st('pop-rainbow-arc', 'motif', 72, 96, 8),
  st('pop-megaphone', 'motif', 72, 96, 12),
  st('pop-checker-heart', 'motif', 70, 96, 12),
  st('pop-boom-burst', 'motif', 72, 96, 10),
  st('pop-roller-skate', 'motif', 70, 96, 10),
  st('pop-sunglasses', 'motif', 72, 96, 10),
  st('pop-soda-can', 'motif', 68, 96, 12),
  st('pop-peace-badge', 'motif', 70, 96, 10)
];

const JOURNAL_STICKER_POOL = [
  // 5 Word-Art
  st('art-daily-sweet', 'word', 78, 96, 4),
  st('art-daily-mood', 'word', 76, 96, 4),
  st('art-hello-sun', 'word', 76, 96, 4),
  st('art-journal-slow', 'word', 76, 96, 4),
  st('art-journal-cozy', 'word', 76, 96, 4),
  // 2 Tapes / Ribbons
  st('tape-check', 'tape', 70, 88, 14),
  st('daily-doodle-ribbon', 'tape', 72, 92, 8),
  // 14 Hand-Drawn Cozy Motifs
  st('daily-coffee', 'motif', 72, 96, 8),
  st('daily-tulip', 'motif', 72, 95, 10),
  st('daily-clover', 'motif', 70, 95, 12),
  st('daily-cloud-sun', 'motif', 72, 96, 8),
  st('daily-plane', 'motif', 70, 94, 12),
  st('daily-croissant', 'motif', 70, 95, 10),
  st('daily-paw', 'motif', 66, 92, 14),
  st('daily-clip', 'motif', 68, 94, 16),
  st('daily-daisy', 'motif', 68, 95, 12),
  st('daily-pushpin', 'motif', 66, 94, 14),
  st('emo-blush', 'motif', 68, 95, 10),
  st('emo-cat', 'motif', 68, 95, 10),
  st('emo-bear', 'motif', 68, 95, 10),
  st('emo-sleepy', 'motif', 70, 95, 8)
];

const Y2K_STICKER_POOL = [
  // 5 Word-Art
  st('art-y2k-dream', 'word', 78, 98, 5),
  st('art-digital-luv', 'word', 74, 98, 4),
  st('art-y2k-cyber', 'word', 76, 98, 4),
  st('art-y2k-angel', 'word', 76, 98, 5),
  st('art-y2k-glitch', 'word', 74, 98, 3),
  // 2 Badges / Strips
  st('y2k-holo-badge', 'tape', 78, 96, 5),
  st('y2k-battery-bar', 'tape', 72, 95, 6),
  // 11 Liquid Chrome & Cyber Motifs
  st('y2k-chrome-star', 'motif', 72, 96, 12),
  st('y2k-pixel-heart', 'motif', 70, 96, 10),
  st('y2k-cd', 'motif', 72, 96, 14),
  st('y2k-butterfly', 'motif', 72, 96, 12),
  st('y2k-window', 'motif', 72, 96, 6),
  st('y2k-sparkle', 'motif', 72, 96, 10),
  st('y2k-chrome-heart', 'motif', 70, 96, 10),
  st('y2k-flip-phone', 'motif', 68, 96, 12),
  st('y2k-planet-orbit', 'motif', 72, 96, 10),
  st('y2k-cursor-arrow', 'motif', 66, 96, 10),
  st('y2k-headphones', 'motif', 70, 96, 10)
];

const COUPLES_STICKER_POOL = [
  // 5 Word-Art
  st('art-couple-love', 'word', 76, 96, 3),
  st('art-couple-forever', 'word', 76, 96, 3),
  st('art-my-favorite', 'word', 76, 96, 3),
  st('art-couple-destiny', 'word', 76, 96, 3),
  st('art-couple-beloved', 'word', 76, 96, 3),
  // 2 Strips / Sprigs
  st('couple-ticket-cinema', 'tape', 74, 94, 6),
  st('couple-sprig', 'tape', 70, 90, 12),
  // 11 Romantic Keepsake Motifs
  st('couple-hearts', 'motif', 68, 95, 10),
  st('couple-letter', 'motif', 70, 95, 10),
  st('couple-rose', 'motif', 68, 95, 10),
  st('couple-rings', 'motif', 70, 95, 8),
  st('couple-calendar', 'motif', 68, 95, 8),
  st('couple-ribbon', 'motif', 72, 95, 8),
  st('couple-wax-seal', 'motif', 64, 94, 12),
  st('couple-wine-glasses', 'motif', 70, 95, 8),
  st('couple-swan-pair', 'motif', 70, 94, 6),
  st('couple-locket', 'motif', 68, 95, 10),
  st('couple-pearl-bow', 'motif', 70, 95, 8)
];

const ANALOG_FILM_STICKER_POOL = [
  // 5 Word-Art
  st('art-film-memories', 'word', 76, 95, 3),
  st('art-film-grain', 'word', 76, 95, 3),
  st('art-film-still', 'word', 74, 94, 2),
  st('art-film-wander', 'word', 76, 95, 3),
  st('art-film-archive', 'word', 74, 94, 0),
  // 4 Tapes / Film Strips
  st('tape-cream', 'tape', 70, 84, 14),
  st('tape-smoke', 'tape', 70, 80, 12),
  st('film-strip-mini', 'tape', 76, 92, 6),
  st('film-loupe-tag', 'tape', 76, 92, 4),
  // 9 Documentary 35mm Motifs
  st('daily-camera', 'motif', 72, 95, 8),
  st('daily-vinyl', 'motif', 68, 94, 10),
  st('film-date-stamp', 'motif', 78, 92, 0),
  st('film-canister', 'motif', 68, 95, 10),
  st('film-exposure-dial', 'motif', 68, 94, 8),
  st('film-viewfinder', 'motif', 68, 86, 0),
  st('film-cassette', 'motif', 70, 94, 8),
  st('film-postmark', 'motif', 70, 90, 12),
  st('film-compass-rose', 'motif', 68, 92, 10)
];

// =============================================================================
// 3. LIFE-SCENARIO OVERLAY STICKER POOLS (birthday / daily / travel / couple / cute-y2k)
// =============================================================================
export const SCENARIO_STICKER_POOLS = {
  birthday: [
    // 5 Word-Art (100% exclusive to birthday!)
    st('art-happy-birthday', 'word', 80, 98, 5),
    st('art-make-a-wish', 'word', 78, 98, 4),
    st('art-celebrate', 'word', 78, 98, 4),
    st('art-best-day', 'word', 76, 98, 4),
    st('art-bday-cheers', 'word', 78, 98, 4),
    // 1 Garland Strip
    st('bday-garland', 'tape', 76, 96, 5),
    // 12 Festive Party Motifs
    st('bday-cake', 'motif', 74, 98, 8),
    st('bday-candle', 'motif', 68, 96, 8),
    st('bday-balloon', 'motif', 72, 98, 10),
    st('bday-gift', 'motif', 72, 96, 8),
    st('bday-crown', 'motif', 70, 96, 12),
    st('bday-bow', 'motif', 74, 96, 10),
    st('bday-confetti', 'motif', 72, 96, 12),
    st('bday-stamp', 'motif', 72, 94, 12),
    st('bday-champagne', 'motif', 72, 96, 8),
    st('bday-starburst', 'motif', 66, 96, 12),
    st('bday-party-hat', 'motif', 70, 96, 12),
    st('bday-cupcake', 'motif', 70, 96, 8)
  ],
  daily: JOURNAL_STICKER_POOL,
  travel: [
    // 6 Travel Word-Art
    st('art-travel-voyage', 'word', 78, 96, 4),
    st('art-travel-wander', 'word', 78, 96, 4),
    st('art-travel-postcard', 'word', 74, 96, 3),
    st('art-travel-journey', 'word', 74, 96, 3),
    st('art-film-wander', 'word', 76, 96, 4),
    st('art-film-memories', 'word', 76, 96, 3),
    // 2 Tickets / Strips
    st('travel-boarding-pass', 'tape', 74, 96, 8),
    st('travel-train-ticket', 'tape', 74, 96, 8),
    // 11 Travel & Scenic Motifs
    st('travel-luggage', 'motif', 72, 96, 10),
    st('travel-globe', 'motif', 70, 96, 8),
    st('travel-wave-sun', 'motif', 72, 96, 8),
    st('travel-passport', 'motif', 68, 96, 10),
    st('travel-pin-map', 'motif', 72, 96, 8),
    st('travel-lighthouse', 'motif', 68, 96, 8),
    st('daily-plane', 'motif', 72, 96, 12),
    st('daily-camera', 'motif', 72, 96, 8),
    st('daily-cloud-sun', 'motif', 72, 96, 8),
    st('film-postmark', 'motif', 72, 92, 12),
    st('film-compass-rose', 'motif', 70, 94, 10)
  ],
  couple: COUPLES_STICKER_POOL,
  'cute-y2k': [
    // 5 Word-Art
    st('art-y2k-dream', 'word', 78, 98, 5),
    st('art-digital-luv', 'word', 74, 98, 4),
    st('art-y2k-angel', 'word', 76, 98, 5),
    st('art-y2k-cyber', 'word', 76, 98, 4),
    st('art-y2k-glitch', 'word', 74, 98, 3),
    // 2 Holo Strips
    st('y2k-holo-badge', 'tape', 78, 96, 5),
    st('y2k-battery-bar', 'tape', 70, 95, 6),
    // 13 Cute Emoji + Cyber Y2K Motifs
    st('emo-happy', 'motif', 70, 96, 12),
    st('emo-wink', 'motif', 70, 96, 12),
    st('emo-blush', 'motif', 68, 96, 10),
    st('emo-heart-eyes', 'motif', 68, 96, 12),
    st('emo-cat', 'motif', 70, 96, 10),
    st('emo-bear', 'motif', 70, 96, 10),
    st('emo-sleepy', 'motif', 70, 96, 8),
    st('y2k-chrome-star', 'motif', 72, 96, 12),
    st('y2k-pixel-heart', 'motif', 70, 96, 10),
    st('y2k-cd', 'motif', 72, 96, 14),
    st('y2k-butterfly', 'motif', 72, 96, 12),
    st('y2k-window', 'motif', 72, 96, 6),
    st('y2k-sparkle', 'motif', 72, 96, 10)
  ]
};

// =============================================================================
// 4. SIX DISTINCT WHOLE-BOOK THEMES (Expanded Layouts + Varied Rhythms + Disjoint Pools)
// =============================================================================
export const BOOK_THEMES = [
  {
    id: 'swiss-editorial',
    name: '瑞士大刊',
    en: 'SWISS EDITORIAL',
    tagline: '克制建筑网格 · 涂布纸白与细线秩序',
    bestFor: '旅行建筑 · 艺术展 · 极简人像',
    swatches: ['#FFFFFF', '#F7F5F0', '#DCD6CA', '#18181B'],
    cover: {
      coverBg: '#F0F0EC',
      coverDepth: 0,
      coverLayout: 'corner'
    },
    pages: [
      { bgType: 'white', bgHex: '#FFFFFF', bgValue: '#FFFFFF', accent: 'hairline' },
      { bgType: 'solid', bgHex: '#F7F5F0', bgValue: '#F7F5F0', accent: 'none' },
      { bgType: 'texture', bgHex: '#F7F5F0', bgValue: 'tex-cotton', accent: 'hairline' },
      { bgType: 'solid', bgHex: '#EFECE4', bgValue: '#EFECE4', accent: 'none' },
      { bgType: 'solid', bgHex: '#F0F0EC', bgValue: '#F0F0EC', accent: 'lunar' }
    ],
    templatesByCount: {
      1: ['lazy-swiss-hero', 'lazy-swiss-bleed', 'lazy-swiss-offset', 'white-museum'],
      2: ['lazy-swiss-duo', 'lazy-swiss-split', 'lazy-swiss-offset', 'lazy-swiss-column', 'asymmetric-weight'],
      3: ['lazy-swiss-trio', 'lazy-swiss-column', 'lazy-swiss-grid', 'broken-trio'],
      4: ['lazy-swiss-mosaic', 'lazy-swiss-quad', 'lazy-swiss-grid']
    },
    rhythm: [1, 2, 3, 1, 2, 4, 2, 3],
    rhythms: [
      [1, 2, 3, 1, 2, 4, 2, 3],
      [2, 1, 3, 2, 4, 1, 3, 2],
      [1, 3, 2, 2, 1, 4, 3, 2]
    ],
    stickerPool: SWISS_STICKER_POOL
  },
  {
    id: 'vivid-pop',
    name: '高饱和杂志撞色',
    en: 'VIVID POP ISSUE',
    tagline: '高饱和色块撞色 · 鲜活画报张力',
    bestFor: '出游街拍 · 聚会生日 · 青春活力',
    swatches: ['#2563EB', '#E63946', '#FACC15', '#10B981'],
    cover: {
      coverBg: '#2563EB',
      coverDepth: 0,
      coverLayout: 'full'
    },
    pages: [
      { bgType: 'solid', bgHex: '#FFF6CC', bgValue: '#FFF6CC', accent: 'confetti' },
      { bgType: 'solid', bgHex: '#1D4ED8', bgValue: '#1D4ED8', accent: 'stars' },
      { bgType: 'solid', bgHex: '#FFE4E6', bgValue: '#FFE4E6', accent: 'none' },
      { bgType: 'solid', bgHex: '#D1FAE5', bgValue: '#D1FAE5', accent: 'confetti' },
      { bgType: 'solid', bgHex: '#E63946', bgValue: '#E63946', accent: 'none' },
      { bgType: 'white', bgHex: '#FFFFFF', bgValue: '#FFFFFF', accent: 'confetti' }
    ],
    templatesByCount: {
      1: ['lazy-vivid-poster', 'lazy-vivid-block', 'lazy-vivid-split'],
      2: ['lazy-vivid-diagonal', 'lazy-vivid-split', 'lazy-vivid-block', 'lazy-vivid-collage'],
      3: ['lazy-vivid-trio-fan', 'lazy-vivid-strip', 'lazy-vivid-collage'],
      4: ['lazy-vivid-checker', 'lazy-vivid-collage', 'lazy-vivid-strip']
    },
    rhythm: [1, 2, 3, 2, 1, 4, 2, 3],
    rhythms: [
      [1, 2, 3, 2, 1, 4, 2, 3],
      [2, 3, 1, 2, 4, 2, 1, 3],
      [1, 3, 2, 4, 1, 2, 3, 2]
    ],
    stickerPool: VIVID_POP_STICKER_POOL
  },
  {
    id: 'handdrawn-journal',
    name: '日常手绘手账',
    en: 'DAILY JOURNAL',
    tagline: '温润棉麻手账纸 · 手绘波浪边框与胶带拍立得',
    bestFor: '日常生活 · 探店美食 · 萌宠周末',
    swatches: ['#FAF6EE', '#EFECE4', '#E6D6C3', '#D97B66'],
    cover: {
      coverBg: '#EFECE4',
      coverDepth: 0,
      coverLayout: 'center'
    },
    pages: [
      { bgType: 'texture', bgHex: '#F9F7F2', bgValue: 'tex-cotton', accent: 'none' },
      { bgType: 'texture', bgHex: '#F1EEE7', bgValue: 'tex-linen', accent: 'tape' },
      { bgType: 'solid', bgHex: '#FFFADE', bgValue: '#FFFADE', accent: 'none' },
      { bgType: 'texture', bgHex: '#F9FAF9', bgValue: 'tex-grid', accent: 'none' },
      { bgType: 'solid', bgHex: '#F7EFE4', bgValue: '#F7EFE4', accent: 'tape' }
    ],
    templatesByCount: {
      1: ['lazy-journal-single', 'lazy-journal-polaroid', 'lazy-journal-postcard', 'tilted-taped'],
      2: ['lazy-journal-duo', 'lazy-journal-postcard', 'lazy-journal-scrap', 'broken-overlap'],
      3: ['lazy-journal-cluster', 'lazy-journal-scrap', 'lazy-journal-strip', 'lazy-journal-collage', 'diagonal-cascade'],
      4: ['lazy-journal-mosaic', 'lazy-journal-collage', 'lazy-journal-strip']
    },
    rhythm: [1, 2, 3, 2, 1, 4, 3, 2],
    rhythms: [
      [1, 2, 3, 2, 1, 4, 3, 2],
      [2, 1, 3, 4, 2, 1, 3, 2],
      [1, 3, 2, 1, 4, 2, 3, 2]
    ],
    stickerPool: JOURNAL_STICKER_POOL
  },
  {
    id: 'y2k-millennium',
    name: '千禧复古风',
    en: 'Y2K MILLENNIUM',
    tagline: '液态银镜与复古弹窗 · CCD 数码星芒质感',
    bestFor: '好友合照 · 生日派对 · 音乐节日常',
    swatches: ['#E2E8F0', '#93C5FD', '#DDD6FE', '#1E2433'],
    cover: {
      coverBg: '#C5CFD4',
      coverDepth: 0,
      coverLayout: 'full'
    },
    pages: [
      { bgType: 'gradient', bgHex: '#E8F4FA', bgValue: 'grad-glacier', accent: 'stars' },
      { bgType: 'gradient', bgHex: '#F5E1E9', bgValue: 'grad-lilac', accent: 'none' },
      { bgType: 'solid', bgHex: '#1E2532', bgValue: '#1E2532', accent: 'stars' },
      { bgType: 'solid', bgHex: '#ECEFF5', bgValue: '#ECEFF5', accent: 'lunar' },
      { bgType: 'gradient', bgHex: '#FFDDDF', bgValue: 'grad-mist', accent: 'stars' }
    ],
    templatesByCount: {
      1: ['lazy-y2k-window', 'lazy-y2k-bleed', 'lazy-y2k-inset'],
      2: ['lazy-y2k-inset', 'lazy-y2k-cascade', 'lazy-y2k-window', 'lazy-y2k-strip', 'lazy-y2k-grid'],
      3: ['lazy-y2k-cascade', 'lazy-y2k-strip', 'lazy-y2k-grid'],
      4: ['lazy-y2k-matrix', 'lazy-y2k-grid']
    },
    rhythm: [1, 2, 3, 2, 1, 4, 2, 3],
    rhythms: [
      [1, 2, 3, 2, 1, 4, 2, 3],
      [2, 1, 3, 2, 4, 1, 3, 2],
      [1, 3, 2, 1, 2, 4, 2, 3]
    ],
    stickerPool: Y2K_STICKER_POOL
  },
  {
    id: 'couples-keepsake',
    name: '情侣私藏纪念',
    en: 'COUPLES KEEPSAKE',
    tagline: '电影感宽银幕 · 香槟丝绸与酒红拱门装裱',
    bestFor: '纪念日 · 情侣旅行 · 恋爱私藏',
    swatches: ['#5C262E', '#F6EFE7', '#E6DCD2', '#C5A47E'],
    cover: {
      coverBg: '#5C262E',
      coverDepth: 0,
      coverLayout: 'center'
    },
    pages: [
      { bgType: 'solid', bgHex: '#F6EFE7', bgValue: '#F6EFE7', accent: 'none' },
      { bgType: 'solid', bgHex: '#5C262E', bgValue: '#5C262E', accent: 'lunar' },
      { bgType: 'solid', bgHex: '#F5E9E6', bgValue: '#F5E9E6', accent: 'none' },
      { bgType: 'texture', bgHex: '#F1EEE7', bgValue: 'tex-linen', accent: 'hairline' },
      { bgType: 'solid', bgHex: '#EFE6DC', bgValue: '#EFE6DC', accent: 'none' }
    ],
    templatesByCount: {
      1: ['lazy-couple-cinema', 'lazy-couple-bleed', 'lazy-couple-oval', 'arch-window'],
      2: ['lazy-couple-arch', 'lazy-couple-oval', 'lazy-couple-cinema', 'lazy-couple-panoramic'],
      3: ['lazy-couple-triptych', 'lazy-couple-panoramic', 'lazy-couple-arch'],
      4: ['lazy-couple-gallery', 'lazy-couple-arch']
    },
    rhythm: [1, 2, 3, 1, 2, 2, 3, 1],
    rhythms: [
      [1, 2, 3, 1, 2, 4, 2, 3],
      [2, 1, 3, 2, 1, 3, 4, 2],
      [1, 2, 2, 3, 1, 4, 2, 1]
    ],
    stickerPool: COUPLES_STICKER_POOL
  },
  {
    id: 'analog-film',
    name: '复古胶片纪实',
    en: 'ANALOG 35MM FILM',
    tagline: '温润档案纸与 35mm 齿孔 · 动态底片帧号',
    bestFor: '旅拍扫街 · 胶片摄影 · 纪实故事',
    swatches: ['#2B2520', '#5B4B3F', '#E6DDD0', '#D9B982'],
    cover: {
      coverBg: '#5B4B3F',
      coverDepth: 8,
      coverLayout: 'corner'
    },
    pages: [
      { bgType: 'texture', bgHex: '#E6DDD0', bgValue: 'tex-kraft', accent: 'none' },
      { bgType: 'texture', bgHex: '#151619', bgValue: 'tex-darkroom', accent: 'none' },
      { bgType: 'solid', bgHex: '#EFECE4', bgValue: '#EFECE4', accent: 'hairline' },
      { bgType: 'solid', bgHex: '#1A1B1E', bgValue: '#1A1B1E', accent: 'none' },
      { bgType: 'texture', bgHex: '#F1EEE7', bgValue: 'tex-linen', accent: 'hairline' }
    ],
    templatesByCount: {
      1: ['lazy-film-single', 'lazy-film-bleed', 'lazy-film-panoramic'],
      2: ['lazy-film-diptych', 'lazy-film-panoramic', 'lazy-film-strip'],
      3: ['lazy-film-trio-stack', 'lazy-film-horizontal', 'lazy-film-strip', 'lazy-film-contact'],
      4: ['lazy-film-sheet', 'lazy-film-contact']
    },
    rhythm: [1, 2, 3, 1, 4, 2, 3, 1],
    rhythms: [
      [1, 2, 3, 1, 4, 2, 3, 1],
      [2, 1, 3, 4, 1, 2, 3, 2],
      [1, 3, 2, 2, 4, 1, 3, 2]
    ],
    stickerPool: ANALOG_FILM_STICKER_POOL
  }
];

// =============================================================================
// 5. TEMPLATE-AWARE SAFE WHITESPACE ANCHOR COMPOSITIONS
//    Every slot sits in genuine negative space / perimeter margins for that exact
//    template, avoiding photo faces & bottom corner page numbers.
// =============================================================================
const ANCHOR_PROFILES = {
  // Airy centered single-photo frames (huge top & bottom margins + 4 corners)
  'airy-center': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 30, y: 9 },
          { role: 'motif', x: 86, y: 89 },
          { role: 'tape', x: 82, y: 9 }
        ]
      },
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 70, y: 9 },
          { role: 'motif', x: 14, y: 89 },
          { role: 'motif', x: 14, y: 11 }
        ]
      },
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 70, y: 90 },
          { role: 'motif', x: 15, y: 10 },
          { role: 'tape', x: 82, y: 10 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 30, y: 90 },
          { role: 'motif', x: 86, y: 11 },
          { role: 'motif', x: 86, y: 89 }
        ]
      }
    ]
  },

  // Wide vertical breathing room (white-museum, tilted-taped, couple-cinema, film-panoramic)
  'wide-vertical': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 32, y: 12 },
          { role: 'motif', x: 84, y: 86 },
          { role: 'motif', x: 84, y: 13 }
        ]
      },
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 68, y: 87 },
          { role: 'motif', x: 16, y: 13 },
          { role: 'tape', x: 78, y: 11 }
        ]
      },
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 68, y: 12 },
          { role: 'motif', x: 16, y: 86 },
          { role: 'motif', x: 18, y: 13 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 34, y: 87 },
          { role: 'tape', x: 22, y: 11 },
          { role: 'motif', x: 84, y: 14 }
        ]
      }
    ]
  },

  // Full-bleed dramatic pages (restraint: max 2 outer corner/margin stickers, never center!)
  'bleed-frame': {
    maxStickers: 2,
    compositions: [
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 72, y: 9 },
          { role: 'motif', x: 16, y: 89 }
        ]
      },
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 72, y: 90 },
          { role: 'motif', x: 85, y: 11 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 30, y: 90 },
          { role: 'tape', x: 80, y: 9 }
        ]
      },
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 30, y: 9 },
          { role: 'motif', x: 84, y: 89 }
        ]
      }
    ]
  },

  // Diagonal Top-Left + Bottom-Right photo layouts (huge free pockets at TOP-RIGHT & BOTTOM-LEFT!)
  'diag-tl-br': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 72, y: 11 },
          { role: 'motif', x: 15, y: 82 },
          { role: 'motif', x: 86, y: 24 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 28, y: 89 },
          { role: 'motif', x: 85, y: 19 },
          { role: 'tape', x: 20, y: 8 }
        ]
      },
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 30, y: 90 },
          { role: 'motif', x: 85, y: 20 },
          { role: 'motif', x: 16, y: 74 }
        ]
      },
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 70, y: 9 },
          { role: 'motif', x: 15, y: 84 },
          { role: 'tape', x: 22, y: 8 }
        ]
      }
    ]
  },

  // Reverse Diagonal Top-Right + Bottom-Left photo layouts (huge pockets at TOP-LEFT & BOTTOM-RIGHT!)
  'diag-tr-bl': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 28, y: 11 },
          { role: 'motif', x: 85, y: 82 },
          { role: 'motif', x: 14, y: 24 }
        ]
      },
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 72, y: 89 },
          { role: 'motif', x: 15, y: 19 },
          { role: 'tape', x: 80, y: 8 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 70, y: 90 },
          { role: 'motif', x: 15, y: 20 },
          { role: 'motif', x: 84, y: 74 }
        ]
      },
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 30, y: 9 },
          { role: 'motif', x: 85, y: 84 },
          { role: 'tape', x: 78, y: 8 }
        ]
      }
    ]
  },

  // Left-heavy column / arch-window / asymmetric-weight (open negative space on RIGHT side!)
  'pocket-right': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 70, y: 10 },
          { role: 'motif', x: 84, y: 74 },
          { role: 'motif', x: 16, y: 90 }
        ]
      },
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 70, y: 90 },
          { role: 'motif', x: 84, y: 22 },
          { role: 'tape', x: 24, y: 8 }
        ]
      },
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 30, y: 9 },
          { role: 'motif', x: 84, y: 24 },
          { role: 'motif', x: 85, y: 86 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 30, y: 90 },
          { role: 'motif', x: 84, y: 18 },
          { role: 'motif', x: 84, y: 76 }
        ]
      }
    ]
  },

  // Top oval + wide bottom (free upper-left & upper-right shoulders + top/bottom bands)
  'oval-shoulders': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 72, y: 90 },
          { role: 'motif', x: 14, y: 22 },
          { role: 'motif', x: 86, y: 22 }
        ]
      },
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 70, y: 8 },
          { role: 'motif', x: 14, y: 24 },
          { role: 'motif', x: 15, y: 90 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 30, y: 90 },
          { role: 'motif', x: 86, y: 22 },
          { role: 'tape', x: 22, y: 8 }
        ]
      },
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 30, y: 8 },
          { role: 'motif', x: 86, y: 24 },
          { role: 'tape', x: 78, y: 91 }
        ]
      }
    ]
  },

  // Diagonal cascade 3-photo (explicit empty 5-col pockets on right-top, left-mid, right-bottom!)
  'cascade-pockets': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 72, y: 88 },
          { role: 'motif', x: 80, y: 20 },
          { role: 'motif', x: 19, y: 50 }
        ]
      },
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 72, y: 14 },
          { role: 'motif', x: 19, y: 50 },
          { role: 'motif', x: 82, y: 82 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 30, y: 91 },
          { role: 'motif', x: 82, y: 18 },
          { role: 'tape', x: 20, y: 50 }
        ]
      },
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 30, y: 9 },
          { role: 'motif', x: 81, y: 22 },
          { role: 'motif', x: 18, y: 48 }
        ]
      }
    ]
  },

  // Multi-frame / denser 3~4 photo grids (keep strictly on perimeter top/bottom strips & outer edges!)
  'perimeter-grid': {
    maxStickers: 3,
    compositions: [
      {
        primaryCorner: 'tl',
        slots: [
          { role: 'word', x: 30, y: 8 },
          { role: 'motif', x: 86, y: 90 },
          { role: 'tape', x: 82, y: 8 }
        ]
      },
      {
        primaryCorner: 'br',
        slots: [
          { role: 'word', x: 70, y: 91 },
          { role: 'motif', x: 14, y: 9 },
          { role: 'motif', x: 86, y: 9 }
        ]
      },
      {
        primaryCorner: 'tr',
        slots: [
          { role: 'word', x: 70, y: 8 },
          { role: 'motif', x: 14, y: 90 },
          { role: 'tape', x: 18, y: 8 }
        ]
      },
      {
        primaryCorner: 'bl',
        slots: [
          { role: 'word', x: 30, y: 91 },
          { role: 'motif', x: 86, y: 9 },
          { role: 'motif', x: 14, y: 9 }
        ]
      }
    ]
  }
};

const TEMPLATE_PROFILE_MAP = {
  // Swiss Editorial
  'lazy-swiss-hero': 'airy-center',
  'lazy-swiss-bleed': 'bleed-frame',
  'lazy-swiss-offset': 'diag-tr-bl',
  'white-museum': 'wide-vertical',
  'lazy-swiss-duo': 'pocket-right',
  'lazy-swiss-split': 'diag-tl-br',
  'lazy-swiss-column': 'perimeter-grid',
  'asymmetric-weight': 'pocket-right',
  'lazy-swiss-trio': 'perimeter-grid',
  'lazy-swiss-grid': 'perimeter-grid',
  'broken-trio': 'perimeter-grid',
  'lazy-swiss-mosaic': 'perimeter-grid',
  'lazy-swiss-quad': 'perimeter-grid',

  // Vivid Pop
  'lazy-vivid-poster': 'airy-center',
  'lazy-vivid-block': 'diag-tl-br',
  'lazy-vivid-split': 'diag-tr-bl',
  'lazy-vivid-diagonal': 'diag-tl-br',
  'lazy-vivid-collage': 'perimeter-grid',
  'lazy-vivid-trio-fan': 'diag-tl-br',
  'lazy-vivid-strip': 'perimeter-grid',
  'lazy-vivid-checker': 'perimeter-grid',

  // Handdrawn Journal
  'lazy-journal-single': 'airy-center',
  'lazy-journal-polaroid': 'airy-center',
  'lazy-journal-postcard': 'wide-vertical',
  'tilted-taped': 'wide-vertical',
  'lazy-journal-duo': 'diag-tl-br',
  'lazy-journal-scrap': 'diag-tl-br',
  'broken-overlap': 'diag-tl-br',
  'lazy-journal-cluster': 'perimeter-grid',
  'lazy-journal-collage': 'perimeter-grid',
  'lazy-journal-strip': 'perimeter-grid',
  'lazy-journal-mosaic': 'perimeter-grid',
  'diagonal-cascade': 'cascade-pockets',

  // Y2K Millennium
  'lazy-y2k-window': 'airy-center',
  'lazy-y2k-bleed': 'bleed-frame',
  'lazy-y2k-inset': 'diag-tl-br',
  'lazy-y2k-cascade': 'diag-tl-br',
  'lazy-y2k-strip': 'perimeter-grid',
  'lazy-y2k-grid': 'perimeter-grid',
  'lazy-y2k-matrix': 'perimeter-grid',

  // Couples Keepsake
  'lazy-couple-cinema': 'wide-vertical',
  'lazy-couple-bleed': 'bleed-frame',
  'lazy-couple-oval': 'oval-shoulders',
  'arch-window': 'pocket-right',
  'lazy-couple-arch': 'perimeter-grid',
  'lazy-couple-panoramic': 'wide-vertical',
  'lazy-couple-triptych': 'perimeter-grid',
  'lazy-couple-gallery': 'perimeter-grid',

  // Analog Film
  'lazy-film-single': 'airy-center',
  'lazy-film-bleed': 'bleed-frame',
  'lazy-film-panoramic': 'wide-vertical',
  'lazy-film-diptych': 'diag-tl-br',
  'lazy-film-strip': 'perimeter-grid',
  'lazy-film-horizontal': 'perimeter-grid',
  'lazy-film-trio-stack': 'perimeter-grid',
  'lazy-film-contact': 'perimeter-grid',
  'lazy-film-sheet': 'perimeter-grid'
};

// =============================================================================
// 6. DETERMINISTIC SEEDED PRNG & NON-REPEATING BOOK-WIDE ALLOCATORS
// =============================================================================
function createRng(seedValue) {
  let a = (Number(seedValue) >>> 0) || 0x9e3779b9;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng(list, rng) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Book-wide non-repeating sticker pool allocator.
 * Guarantees:
 *  1) Every item in the pool is used at least once before ANY item can repeat in the book.
 *  2) Strictly ZERO duplicate sticker IDs within the same page, facing spread (left vs right),
 *     OR consecutive spreads (spread N vs spread N-1), even on long 36-photo books.
 *  3) At most 1 word-art sticker per page so margins stay clean and balanced.
 */
function createStickerAllocator(pool, rng) {
  const uniquePool = [];
  const seen = new Set();
  for (const item of pool) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      uniquePool.push(item);
    }
  }

  let shuffledOrder = shuffleWithRng(uniquePool, rng);
  const bookUsedCounts = new Map();
  const spreadUsed = new Map(); // spreadIdx -> Set<stickerId>

  const getSpreadSet = (spreadIdx) => {
    if (!spreadUsed.has(spreadIdx)) spreadUsed.set(spreadIdx, new Set());
    return spreadUsed.get(spreadIdx);
  };

  const pick = (preferredRole, spreadIdx, pageUsed, pageHasWord) => {
    const curSpread = getSpreadSet(spreadIdx);
    const prevSpread = spreadIdx > 0 ? getSpreadSet(spreadIdx - 1) : null;
    const isForbidden = (id) =>
      pageUsed.has(id) || curSpread.has(id) || (prevSpread ? prevSpread.has(id) : false);

    // Build role-priority search predicates
    const wantWord = preferredRole === 'word' && !pageHasWord;
    const wantTape = preferredRole === 'tape';

    const matchPrimary = (item) => {
      if (wantWord) return item.role === 'word';
      if (wantTape) return item.role === 'tape';
      return item.role === 'motif';
    };

    const matchSecondary = (item) => {
      if (pageHasWord && item.role === 'word') return false;
      if (wantTape) return item.role === 'motif';
      if (wantWord) return item.role === 'motif' || item.role === 'tape';
      return item.role === 'tape';
    };

    const matchAnySafe = (item) => !(pageHasWord && item.role === 'word');

    // Phase 1: Book-wide fresh items (never used anywhere in the book yet!)
    let chosen =
      shuffledOrder.find((it) => !bookUsedCounts.has(it.id) && !isForbidden(it.id) && matchPrimary(it)) ||
      shuffledOrder.find((it) => !bookUsedCounts.has(it.id) && !isForbidden(it.id) && matchSecondary(it)) ||
      shuffledOrder.find((it) => !bookUsedCounts.has(it.id) && !isForbidden(it.id) && matchAnySafe(it));

    // Phase 2: Entire pool exhausted once -> reshuffle and pick strictly non-recent item
    if (!chosen) {
      shuffledOrder = shuffleWithRng(uniquePool, rng);
      chosen =
        shuffledOrder.find((it) => !isForbidden(it.id) && matchPrimary(it)) ||
        shuffledOrder.find((it) => !isForbidden(it.id) && matchSecondary(it)) ||
        shuffledOrder.find((it) => !isForbidden(it.id) && matchAnySafe(it)) ||
        shuffledOrder.find((it) => !isForbidden(it.id));
    }

    if (!chosen) return null;

    bookUsedCounts.set(chosen.id, (bookUsedCounts.get(chosen.id) || 0) + 1);
    pageUsed.add(chosen.id);
    curSpread.add(chosen.id);
    return chosen;
  };

  const release = (id, spreadIdx, pageUsed) => {
    pageUsed.delete(id);
    getSpreadSet(spreadIdx).delete(id);
    const cnt = (bookUsedCounts.get(id) || 0) - 1;
    if (cnt <= 0) bookUsedCounts.delete(id);
    else bookUsedCounts.set(id, cnt);
  };

  return { pick, release };
}

/**
 * Non-repeating template picker per photo-count bucket.
 * Ensures no two consecutive pages or facing spread pages pick the same template
 * whenever alternatives exist.
 */
const WIDE_RIBBON_TEMPLATES = new Set([
  'lazy-film-strip',
  'lazy-film-horizontal',
  'lazy-couple-cinema',
  'lazy-couple-panoramic',
  'lazy-journal-strip',
  'lazy-vivid-strip',
  'lazy-y2k-strip',
  'film-triptych'
]);

function createTemplatePicker(templatesByCount, rng) {
  const decks = {};
  const cursors = {};
  const usedInBook = new Set();

  const ensureDeck = (count) => {
    const candidates = templatesByCount[count] || templatesByCount[1] || [];
    if (!decks[count] || cursors[count] >= decks[count].length) {
      decks[count] = shuffleWithRng(candidates, rng);
      cursors[count] = 0;
    }
    return decks[count];
  };

  return (count, prevPageTpl, facingPageTpl, preferPortraitSafe = false) => {
    const candidates = templatesByCount[count] || templatesByCount[1] || [];
    if (candidates.length <= 1) return candidates[0];

    const deck = ensureDeck(count);
    const avoid = new Set([prevPageTpl, facingPageTpl].filter(Boolean));
    const hasPortraitSafeOption =
      preferPortraitSafe && candidates.some((t) => !WIDE_RIBBON_TEMPLATES.has(t));
    const isAllowed = (tpl) => !hasPortraitSafeOption || !WIDE_RIBBON_TEMPLATES.has(tpl);

    // Prefer an unused-in-book, portrait-safe template that also avoids adjacent/facing repeat
    for (let i = cursors[count]; i < deck.length; i += 1) {
      const tpl = deck[i];
      if (!avoid.has(tpl) && !usedInBook.has(tpl) && isAllowed(tpl)) {
        [deck[cursors[count]], deck[i]] = [deck[i], deck[cursors[count]]];
        cursors[count] += 1;
        usedInBook.add(tpl);
        return tpl;
      }
    }

    // Next, any portrait-safe template in current shuffled deck that avoids adjacent/facing repeat
    for (let i = cursors[count]; i < deck.length; i += 1) {
      const tpl = deck[i];
      if (!avoid.has(tpl) && isAllowed(tpl)) {
        [deck[cursors[count]], deck[i]] = [deck[i], deck[cursors[count]]];
        cursors[count] += 1;
        usedInBook.add(tpl);
        return tpl;
      }
    }

    // Reshuffle full candidate pool preferring portrait-safe + excluding adjacent/facing
    const fresh = shuffleWithRng(candidates, rng);
    const picked =
      fresh.find((t) => !avoid.has(t) && isAllowed(t)) ||
      fresh.find((t) => isAllowed(t)) ||
      fresh.find((t) => !avoid.has(t)) ||
      fresh[0];
    usedInBook.add(picked);
    return picked;
  };
}

/**
 * Resolves the active sticker pool for a theme + decorMode.
 */
export function resolveStickerPool(theme, decorMode = 'theme') {
  if (decorMode === 'none') return [];
  if (decorMode === 'theme') return theme?.stickerPool || [];
  return SCENARIO_STICKER_POOLS[decorMode] || theme?.stickerPool || [];
}

/**
 * Smartly partitions an array of photo URLs into balanced page buckets (1..4 photos per page)
 * tailored to the theme's visual rhythm, ensuring clean spread pairing without awkward orphans.
 */
function paginatePhotosForTheme(photoUrls, rhythm = [1, 2, 3, 1, 2, 4]) {
  const n = photoUrls.length;
  if (n === 0) return [];
  if (n === 1) return [[photoUrls[0]]];
  if (n === 2) return [[photoUrls[0]], [photoUrls[1]]];
  if (n === 3) return [[photoUrls[0]], [photoUrls[1], photoUrls[2]]];
  if (n === 4) return [[photoUrls[0], photoUrls[1]], [photoUrls[2], photoUrls[3]]];

  const pages = [];
  let cursor = 0;
  let step = 0;

  while (cursor < n) {
    const remaining = n - cursor;
    let take = rhythm[step % rhythm.length];

    // Smooth ending: avoid leaving a weird 1-photo orphan on an odd spread unless natural
    if (remaining <= 4) {
      if (remaining === 4 && pages.length % 2 === 0) {
        pages.push(photoUrls.slice(cursor, cursor + 2));
        pages.push(photoUrls.slice(cursor + 2, cursor + 4));
        break;
      }
      if (remaining === 3 && pages.length % 2 === 0) {
        pages.push(photoUrls.slice(cursor, cursor + 1));
        pages.push(photoUrls.slice(cursor + 1, cursor + 3));
        break;
      }
      if (remaining === 2 && pages.length % 2 === 0) {
        pages.push(photoUrls.slice(cursor, cursor + 1));
        pages.push(photoUrls.slice(cursor + 1, cursor + 2));
        break;
      }
      pages.push(photoUrls.slice(cursor));
      break;
    }

    if (remaining - take === 1 && take > 1) {
      take = Math.max(1, take - 1);
    }

    take = Math.min(take, remaining);
    pages.push(photoUrls.slice(cursor, cursor + take));
    cursor += take;
    step += 1;
  }

  return pages;
}

/**
 * Generates a complete memoryAlbumm book payload from uploaded photo URLs + chosen theme.
 * STRICT CONSTRAINT: ZERO auto-inserted photo captions (caption: '' on every photo).
 * Uses a book-wide non-repeating sticker pool allocator + template-aware safe anchor slots
 * + non-repeating template selection so every spread feels hand-curated and fresh.
 */
export function generateLazyBookPayload({
  themeId,
  photoUrls,
  photoMetaMap = {},
  coverImg,
  title,
  sub,
  decorMode = 'theme',
  decorRichness = 'standard',
  seed
}) {
  const theme = BOOK_THEMES.find((t) => t.id === themeId) || BOOK_THEMES[0];
  const urls = (photoUrls || []).filter(Boolean);
  const seedBase =
    seed !== undefined && seed !== null
      ? Number(seed) >>> 0
      : ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  const rng = createRng(seedBase);

  // Pick a fresh pagination rhythm variant from the theme's curated rhythms
  const rhythmOptions = theme.rhythms?.length ? theme.rhythms : [theme.rhythm];
  const chosenRhythm = rhythmOptions[Math.floor(rng() * rhythmOptions.length)];
  const buckets = paginatePhotosForTheme(urls, chosenRhythm);

  // Surface rotation starting at a seeded offset for visual freshness
  const surfaceOffset = Math.floor(rng() * theme.pages.length);
  const pickTemplate = createTemplatePicker(theme.templatesByCount, rng);

  // Book-wide non-repeating sticker pool allocator
  const activePool = resolveStickerPool(theme, decorMode);
  const stickerAllocator = decorMode !== 'none' && activePool.length ? createStickerAllocator(activePool, rng) : null;
  const decorMeta = DECOR_MODES.find((m) => m.id === decorMode) || DECOR_MODES[0];

  let prevPageTemplate = null;
  let lastLeftCorner = null;
  let lastLeftCompIdx = -1;
  let lastRightCompIdx = -1;
  const builtTemplates = [];

  const builtPages = buckets.map((groupUrls, pageIdx) => {
    const count = Math.min(4, Math.max(1, groupUrls.length));
    const spreadIdx = Math.floor(pageIdx / 2);
    const isRightPage = pageIdx % 2 === 1;
    const facingTemplate = isRightPage ? builtTemplates[pageIdx - 1] : null;

    const preferPortraitSafe = groupUrls.some((url) => {
      const m = photoMetaMap?.[url];
      return m ? m.orientation === 'portrait' || m.hasFace : false;
    });

    const templateId = pickTemplate(count, prevPageTemplate, facingTemplate, preferPortraitSafe);
    prevPageTemplate = templateId;
    builtTemplates.push(templateId);

    const surface = theme.pages[(pageIdx + surfaceOffset) % theme.pages.length];

    // Strict constraint: photo caption is ALWAYS empty string ''; apply face-safe focal coordinates
    const photos = groupUrls.map((url) => {
      const m = photoMetaMap?.[url];
      return createPhotoItem(url, '', {
        border: 'default',
        tilt: null,
        cardScale: 100,
        focalX: m?.focalX ?? 50,
        focalY: m?.focalY ?? 28
      });
    });

    // Build non-repeating, template-aware margin-safe decorative stickers
    const stickers = [];
    if (stickerAllocator) {
      const profileKey = TEMPLATE_PROFILE_MAP[templateId] || 'perimeter-grid';
      const profile = ANCHOR_PROFILES[profileKey] || ANCHOR_PROFILES['perimeter-grid'];

      // Choose a composition that contrasts with facing page & previous same-side page
      const compIndices = profile.compositions.map((_, i) => i);
      const preferredIndices = compIndices.filter((i) => {
        const comp = profile.compositions[i];
        if (isRightPage && lastLeftCorner && comp.primaryCorner === lastLeftCorner) return false;
        if (!isRightPage && i === lastLeftCompIdx) return false;
        if (isRightPage && i === lastRightCompIdx) return false;
        return true;
      });
      const candidatePool = preferredIndices.length ? preferredIndices : compIndices;
      const chosenCompIdx = candidatePool[Math.floor(rng() * candidatePool.length)];
      const composition = profile.compositions[chosenCompIdx];

      if (!isRightPage) {
        lastLeftCorner = composition.primaryCorner;
        lastLeftCompIdx = chosenCompIdx;
      } else {
        lastRightCompIdx = chosenCompIdx;
      }

      // Target sticker count per page (4~5 per spread in 'standard', 5~6 in 'abundant')
      let targetCount = profile.maxStickers;
      if (profileKey === 'bleed-frame') {
        targetCount = 2;
      } else if (decorRichness === 'abundant') {
        targetCount = Math.min(3, composition.slots.length);
      } else {
        // 'standard': alternate 3 / 2 per spread (4~5 per spread) and keep dense 4-photo grids airy
        if (count === 4) {
          targetCount = 2;
        } else {
          targetCount = (pageIdx + spreadIdx) % 2 === 0 ? 3 : 2;
        }
      }
      targetCount = Math.min(targetCount, composition.slots.length);

      const pageUsed = new Set();
      let pageHasWord = false;
      const placedCoords = [];

      // Slightly shuffle non-primary slots so repeated compositions on long books still vary rhythm
      const selectedSlots = composition.slots.slice(0, targetCount);

      selectedSlots.forEach((slot, sIdx) => {
        const item = stickerAllocator.pick(slot.role, spreadIdx, pageUsed, pageHasWord);
        if (!item) return;

        // Organic seeded jitter within strict role-safe bounds (no edge clipping, no page-number overlap)
        const jitterX = (rng() * 2 - 1) * (item.role === 'word' ? 2.4 : 2.6);
        const jitterY = (rng() * 2 - 1) * 1.4;
        const xBounds = item.role === 'word' ? [24, 76] : item.role === 'tape' ? [15, 85] : [12, 88];
        const yBounds = item.role === 'word' ? [8, 91] : [7, 91];

        let x = Number(clamp(slot.x + jitterX, xBounds[0], xBounds[1]).toFixed(1));
        let y = Number(clamp(slot.y + jitterY, yBounds[0], yBounds[1]).toFixed(1));

        // Guard against crowding the bottom corner page number badge
        if (!isRightPage && x < 14 && y > 90) y = 88.5;
        if (isRightPage && x > 86 && y > 90) y = 88.5;

        // Guard against two stickers on the same page landing too close together
        const tooClose = placedCoords.some((pt) => Math.hypot(pt.x - x, pt.y - y) < 20);
        if (tooClose) {
          stickerAllocator.release(item.id, spreadIdx, pageUsed);
          return;
        }
        if (item.role === 'word') pageHasWord = true;
        placedCoords.push({ x, y });

        const scaleJitter = Math.round((rng() * 2 - 1) * 5);
        const scale = clamp(item.baseScale + scaleJitter, 56, 86);
        const tiltRange = item.maxTilt ?? 8;
        const rotate = tiltRange > 0 ? Math.round((rng() * 2 - 1) * tiltRange) : 0;
        const opacity = clamp(item.baseOpacity + Math.round((rng() * 2 - 1) * 3), 65, 99);

        stickers.push({
          uid: `st_auto_${seedBase}_${pageIdx}_${sIdx}`,
          stickerId: item.id,
          x,
          y,
          scale,
          rotate,
          opacity,
          layer: 'front'
        });
      });
    }

    return {
      empty: false,
      themeId: theme.id,
      decorMode,
      decorRichness,
      templateId,
      bgType: surface.bgType,
      bgHex: surface.bgHex,
      bgValue: surface.bgValue,
      bgDepth: 0,
      accent: surface.accent || 'none',
      analysisNote: `${theme.name} · ${decorMeta.note}`,
      photos,
      stickers
    };
  });

  // Pair pages into spreads; if odd page count, pair last page with a clean empty breathing page
  const spreads = [];
  for (let i = 0; i < builtPages.length; i += 2) {
    const left = builtPages[i];
    const right = builtPages[i + 1] || {
      empty: true,
      themeId: theme.id,
      decorMode,
      decorRichness,
      photos: [],
      stickers: []
    };
    spreads.push({ left, right });
  }

  if (!spreads.length) {
    spreads.push({
      left: { empty: true, themeId: theme.id, decorMode, decorRichness, photos: [], stickers: [] },
      right: { empty: true, themeId: theme.id, decorMode, decorRichness, photos: [], stickers: [] }
    });
  }

  const now = new Date();
  const ym = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`;

  return {
    title: (title || '').trim() || theme.name,
    sub: (sub || '').trim() || `${ym} · ${urls.length} PHOTOS`,
    coverBg: theme.cover.coverBg,
    coverDepth: theme.cover.coverDepth || 0,
    coverLayout: theme.cover.coverLayout,
    coverImg: coverImg || urls[0] || 'sample:sea',
    spreads
  };
}

// =============================================================================
// 5. POST-GENERATION STYLE CONTINUITY (NEW PAGES & ONE-CLICK COHESIVE RESTYLE)
// =============================================================================
const HIGH_COUNT_TEMPLATES_BY_THEME = {
  'swiss-editorial': ['editorial-grid-pro', 'swiss-mosaic', 'white-gallery-wall'],
  'vivid-pop': ['swiss-mosaic', 'hero-scatter', 'white-gallery-wall'],
  'handdrawn-journal': ['tilted-collage', 'hero-scatter', 'white-gallery-wall'],
  'y2k-millennium': ['swiss-mosaic', 'contact-sheet', 'hero-scatter'],
  'couples-keepsake': ['white-gallery-wall', 'hero-scatter', 'editorial-grid-pro'],
  'analog-film': ['contact-sheet', 'editorial-grid-pro', 'tilted-collage']
};

const TEMPLATE_PREFIX_TO_THEME = [
  ['lazy-swiss-', 'swiss-editorial'],
  ['lazy-vivid-', 'vivid-pop'],
  ['lazy-journal-', 'handdrawn-journal'],
  ['lazy-y2k-', 'y2k-millennium'],
  ['lazy-couple-', 'couples-keepsake'],
  ['lazy-film-', 'analog-film']
];

/**
 * Detects a book's whole-book theme & decoration style from explicit page metadata
 * or by inferring from existing lazy-generated pages (backward-compatible with older books).
 */
export function detectBookStyle(book) {
  if (!book?.spreads?.length) return null;

  let explicitThemeId = null;
  let explicitDecorMode = null;
  let explicitRichness = null;
  const themeVotes = new Map();
  let inferredDecorMode = null;

  for (const sp of book.spreads) {
    for (const side of ['left', 'right']) {
      const p = sp?.[side];
      if (!p) continue;
      if (!explicitThemeId && p.themeId && BOOK_THEMES.some((t) => t.id === p.themeId)) {
        explicitThemeId = p.themeId;
      }
      if (!explicitDecorMode && p.decorMode && DECOR_MODES.some((m) => m.id === p.decorMode)) {
        explicitDecorMode = p.decorMode;
      }
      if (!explicitRichness && (p.decorRichness === 'standard' || p.decorRichness === 'abundant')) {
        explicitRichness = p.decorRichness;
      }
      if (p.templateId) {
        for (const [prefix, tid] of TEMPLATE_PREFIX_TO_THEME) {
          if (p.templateId.startsWith(prefix)) {
            themeVotes.set(tid, (themeVotes.get(tid) || 0) + 1);
          }
        }
      }
      if (!inferredDecorMode && p.analysisNote) {
        for (const mode of DECOR_MODES) {
          if (p.analysisNote.includes(mode.note) || p.analysisNote.includes(mode.label)) {
            inferredDecorMode = mode.id;
            break;
          }
        }
      }
    }
  }

  let themeId = explicitThemeId;
  if (!themeId && themeVotes.size > 0) {
    let bestCount = 0;
    for (const [tid, cnt] of themeVotes.entries()) {
      if (cnt > bestCount) {
        bestCount = cnt;
        themeId = tid;
      }
    }
  }

  if (!themeId) return null;
  const theme = BOOK_THEMES.find((t) => t.id === themeId);
  if (!theme) return null;

  return {
    theme,
    themeId: theme.id,
    decorMode: explicitDecorMode || inferredDecorMode || 'theme',
    decorRichness: explicitRichness || 'standard'
  };
}

/**
 * Creates a newly appended empty spread that carries the book's theme metadata
 * so subsequent uploads naturally inherit the whole-book aesthetic.
 */
export function buildThemedEmptySpread(book) {
  const style = detectBookStyle(book);
  if (!style) {
    return {
      left: { empty: true, photos: [], stickers: [] },
      right: { empty: true, photos: [], stickers: [] }
    };
  }
  const meta = {
    themeId: style.themeId,
    decorMode: style.decorMode,
    decorRichness: style.decorRichness
  };
  return {
    left: { empty: true, ...meta, photos: [], stickers: [] },
    right: { empty: true, ...meta, photos: [], stickers: [] }
  };
}

/**
 * Generates a single cohesive, non-mechanical page for an existing themed book when
 * the user uploads 1..7 photos onto a new/empty page or clicks "同风格智能换版".
 * Adapts layout to exact photo count, avoids repeating adjacent/facing templates and
 * already-used stickers across the book, and applies organic margin-safe placement.
 */
export function generateCohesivePageForBook({
  book,
  spreadIdx = 0,
  side = 'left',
  photos = [],
  currentPage = null,
  forceRestyle = false
}) {
  const style = detectBookStyle(book);
  if (!style || !photos.length) return null;

  const { theme, themeId, decorMode, decorRichness } = style;
  const seedBase = ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  const rng = createRng(seedBase);
  const count = photos.length;
  const isRightPage = side === 'right';

  const curSpread = book.spreads?.[spreadIdx] || {};
  const facingPage = curSpread[isRightPage ? 'left' : 'right'] || null;
  const prevSpread = book.spreads?.[spreadIdx - 1] || null;
  const nextSpread = book.spreads?.[spreadIdx + 1] || null;

  // 1. Choose a photo-count-adaptive template avoiding facing/adjacent/current duplicates
  const rawCandidates =
    count <= 4
      ? theme.templatesByCount[Math.max(1, count)] || theme.templatesByCount[1]
      : HIGH_COUNT_TEMPLATES_BY_THEME[themeId] || ['editorial-grid-pro', 'hero-scatter', 'white-gallery-wall'];

  const avoidTemplates = new Set();
  if (facingPage?.templateId) avoidTemplates.add(facingPage.templateId);
  if (forceRestyle && currentPage?.templateId) avoidTemplates.add(currentPage.templateId);
  if (prevSpread?.left?.templateId) avoidTemplates.add(prevSpread.left.templateId);
  if (prevSpread?.right?.templateId) avoidTemplates.add(prevSpread.right.templateId);
  if (nextSpread?.left?.templateId) avoidTemplates.add(nextSpread.left.templateId);
  if (nextSpread?.right?.templateId) avoidTemplates.add(nextSpread.right.templateId);

  const shuffledTemplates = shuffleWithRng(rawCandidates, rng);
  const preferPortraitSafe = photos.some((ph) => (ph?.focalY ?? 50) <= 36);
  const portraitSafePool = preferPortraitSafe
    ? shuffledTemplates.filter((t) => !WIDE_RIBBON_TEMPLATES.has(t))
    : shuffledTemplates;
  const activePoolTemplates = portraitSafePool.length ? portraitSafePool : shuffledTemplates;
  const templateId =
    activePoolTemplates.find((t) => !avoidTemplates.has(t)) ||
    activePoolTemplates.find((t) => t !== facingPage?.templateId && (!forceRestyle || t !== currentPage?.templateId)) ||
    activePoolTemplates[0];

  // 2. Choose a cohesive paper surface that contrasts naturally with the facing page
  const shuffledSurfaces = shuffleWithRng(theme.pages, rng);
  const surface =
    shuffledSurfaces.find(
      (s) =>
        s.bgValue !== facingPage?.bgValue &&
        (!forceRestyle || theme.pages.length <= 1 || s.bgValue !== currentPage?.bgValue)
    ) ||
    shuffledSurfaces.find((s) => s.bgValue !== facingPage?.bgValue) ||
    shuffledSurfaces[0];

  // 3. Collect stickers already used in the book (especially facing & adjacent spreads)
  const bookUsedIds = new Set();
  const adjacentUsedIds = new Set();
  (book.spreads || []).forEach((sp, idx) => {
    for (const sKey of ['left', 'right']) {
      if (idx === spreadIdx && sKey === side) continue;
      const p = sp?.[sKey];
      for (const stItem of p?.stickers || []) {
        if (!stItem?.stickerId) continue;
        bookUsedIds.add(stItem.stickerId);
        if (Math.abs(idx - spreadIdx) <= 1) {
          adjacentUsedIds.add(stItem.stickerId);
        }
      }
    }
  });

  // Determine which corner the facing page already emphasizes so we balance visual weight
  const facingStickers = facingPage?.stickers || [];
  let facingPrimaryCorner = null;
  if (facingStickers.length) {
    const first = facingStickers[0];
    if (first.y < 50 && first.x < 50) facingPrimaryCorner = 'tl';
    else if (first.y < 50 && first.x >= 50) facingPrimaryCorner = 'tr';
    else if (first.y >= 50 && first.x < 50) facingPrimaryCorner = 'bl';
    else facingPrimaryCorner = 'br';
  }

  // 4. Generate organic, non-repeating margin-safe stickers (or keep existing manual stickers if not restyling)
  let stickers = [];
  const shouldAutoDecorate = decorMode !== 'none' && (forceRestyle || !(currentPage?.stickers?.length > 0));
  if (!shouldAutoDecorate) {
    stickers = currentPage?.stickers || [];
  } else {
    const activePool = resolveStickerPool(theme, decorMode);
    if (activePool.length) {
      // Prioritize stickers never used anywhere in the book, then those not in adjacent spreads
      const freshItems = activePool.filter((it) => !bookUsedIds.has(it.id));
      const nonAdjItems = activePool.filter((it) => bookUsedIds.has(it.id) && !adjacentUsedIds.has(it.id));
      const fallbackItems = activePool.filter((it) => adjacentUsedIds.has(it.id));
      const orderedPool = [
        ...shuffleWithRng(freshItems, rng),
        ...shuffleWithRng(nonAdjItems, rng),
        ...shuffleWithRng(fallbackItems, rng)
      ];

      const profileKey = TEMPLATE_PROFILE_MAP[templateId] || 'perimeter-grid';
      const profile = ANCHOR_PROFILES[profileKey] || ANCHOR_PROFILES['perimeter-grid'];
      const preferredComps = profile.compositions.filter(
        (c) => !facingPrimaryCorner || c.primaryCorner !== facingPrimaryCorner
      );
      const compPool = preferredComps.length ? preferredComps : profile.compositions;
      const composition = compPool[Math.floor(rng() * compPool.length)];

      // Adapt sticker density naturally to photo count (lighter on dense 5-7 photo collages)
      let targetCount = profile.maxStickers;
      if (count >= 5) {
        targetCount = decorRichness === 'abundant' ? 2 : 1;
      } else if (profileKey === 'bleed-frame' || count === 4) {
        targetCount = 2;
      } else if (decorRichness === 'abundant') {
        targetCount = Math.min(3, composition.slots.length);
      } else {
        targetCount = rng() < 0.55 ? 3 : 2;
      }
      targetCount = Math.min(targetCount, composition.slots.length);

      const pageUsed = new Set();
      let pageHasWord = false;
      const placedCoords = [];

      const pickFromOrdered = (preferredRole) => {
        const allowWord = !pageHasWord;
        const roleOrder =
          preferredRole === 'word'
            ? allowWord ? ['word', 'motif', 'tape'] : ['motif', 'tape']
            : preferredRole === 'tape'
            ? ['tape', 'motif', ...(allowWord ? ['word'] : [])]
            : ['motif', ...(allowWord ? ['word'] : []), 'tape'];

        for (const role of roleOrder) {
          const hit = orderedPool.find((it) => it.role === role && !pageUsed.has(it.id));
          if (hit) {
            pageUsed.add(hit.id);
            return hit;
          }
        }
        return null;
      };

      composition.slots.slice(0, targetCount).forEach((slot, sIdx) => {
        const item = pickFromOrdered(slot.role);
        if (!item) return;

        const jitterX = (rng() * 2 - 1) * (item.role === 'word' ? 2.4 : 2.8);
        const jitterY = (rng() * 2 - 1) * 1.5;
        const xBounds = item.role === 'word' ? [24, 76] : item.role === 'tape' ? [15, 85] : [12, 88];
        const yBounds = item.role === 'word' ? [8, 91] : [7, 91];

        let x = Number(clamp(slot.x + jitterX, xBounds[0], xBounds[1]).toFixed(1));
        let y = Number(clamp(slot.y + jitterY, yBounds[0], yBounds[1]).toFixed(1));
        if (!isRightPage && x < 14 && y > 90) y = 88.5;
        if (isRightPage && x > 86 && y > 90) y = 88.5;

        if (placedCoords.some((pt) => Math.hypot(pt.x - x, pt.y - y) < 20)) return;
        if (item.role === 'word') pageHasWord = true;
        placedCoords.push({ x, y });

        const scale = clamp(item.baseScale + Math.round((rng() * 2 - 1) * 5), 56, 86);
        const tiltRange = item.maxTilt ?? 8;
        const rotate = tiltRange > 0 ? Math.round((rng() * 2 - 1) * tiltRange) : 0;
        const opacity = clamp(item.baseOpacity + Math.round((rng() * 2 - 1) * 3), 65, 99);

        stickers.push({
          uid: `st_auto_${seedBase}_${spreadIdx}_${side}_${sIdx}`,
          stickerId: item.id,
          x,
          y,
          scale,
          rotate,
          opacity,
          layer: 'front'
        });
      });
    }
  }

  const decorMeta = DECOR_MODES.find((m) => m.id === decorMode) || DECOR_MODES[0];
  const normalizedPhotos = photos.map((ph) => ({
    ...ph,
    tilt: null,
    cardScale: 100,
    border: 'default',
    cx: ph.cx || 0,
    cy: ph.cy || 0
  }));

  return {
    empty: false,
    themeId,
    decorMode,
    decorRichness,
    templateId,
    bgType: surface.bgType,
    bgHex: surface.bgHex,
    bgValue: surface.bgValue,
    bgDepth: 0,
    accent: surface.accent || 'none',
    analysisNote: `${theme.name} · ${decorMeta.note}`,
    photos: normalizedPhotos,
    stickers
  };
}
