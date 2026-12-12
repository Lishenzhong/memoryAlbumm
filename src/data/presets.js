// 1. NEW: High-Craft Editorial Print Paper Palette (16 Curated Low-Saturation Print Tones)
export const EDITORIAL_PAPER_SWATCHES = [
  { hex: '#F7F5F0', name: '美术馆暖白' },
  { hex: '#F0F0EC', name: '建筑石膏白' },
  { hex: '#EFECE4', name: '生宣米白' },
  { hex: '#E6E0D4', name: '原色亚麻' },
  { hex: '#DCD6CA', name: '温润沙灰' },
  { hex: '#D6D7D4', name: '水泥浅灰' },
  { hex: '#B8BCB9', name: '工业岩灰' },
  { hex: '#C5CFD4', name: '冷雾灰蓝' },
  { hex: '#7D909E', name: '北欧钢蓝' },
  { hex: '#A8AF9B', name: '枯叶橄榄' },
  { hex: '#2E3B33', name: '森林墨绿' },
  { hex: '#5B4B3F', name: '胶片棕褐' },
  { hex: '#5C262E', name: '复古酒红' },
  { hex: '#1E2532', name: '午夜藏蓝' },
  { hex: '#1A1B1E', name: '深炭黑卡' },
  { hex: '#0E0F11', name: '纯黑暗房' }
];

// 2. DOPAMINE PALETTE (多巴胺配色 · 9 Groups x 27 Curated Colors from User Palette Card)
export const DOPAMINE_GROUPS = [
  { name: '樱草薄荷', colors: ['#FFDDDF', '#FFFADE', '#B4E1D8'] },
  { name: '雾蓝杏奶', colors: ['#A8CAD3', '#D0EEE7', '#FDE0B6'] },
  { name: '暖蜜水绿', colors: ['#FFD67A', '#EAC8A0', '#B9EAE6'] },
  { name: '薰衣草奶', colors: ['#ACACD5', '#F5E1E9', '#F9F6E0'] },
  { name: '冰蓝糖粉', colors: ['#DFF0E2', '#CFEEF5', '#FFCDE2'] },
  { name: '玫瑰燕麦', colors: ['#FDD3E0', '#EFE7CF', '#CEE7E4'] },
  { name: '青苹浅湖', colors: ['#BADDD3', '#ABD2E3', '#D4E694'] },
  { name: '莓粉云白', colors: ['#FC8EA7', '#FFFBF9', '#FFD6E7'] },
  { name: '柠檬蜜桃', colors: ['#FDF2B4', '#FFCB9C', '#F8E16B'] }
];

export const PASTEL_GROUPS = DOPAMINE_GROUPS;
export const DOPAMINE_SWATCHES = DOPAMINE_GROUPS.flatMap((g) => g.colors).filter((v, i, a) => a.indexOf(v) === i);
export const PASTEL_SWATCHES = DOPAMINE_SWATCHES;

// 8 Curated Global Browser Canvas Themes (Persisted in localStorage across sessions!)
export const CANVAS_THEMES = [
  {
    id: 'gallery-stone',
    name: '美术馆暖岩',
    desc: '静奢石膏微粒 · 展厅柔光',
    cls: 'canvas-gallery-stone',
    swatch: 'linear-gradient(135deg, #f3f2ed 0%, #e1dfd8 100%)',
    dark: false
  },
  {
    id: 'sunlit-blinds',
    name: '午后百叶窗影',
    desc: '暖阳斜光 · 窗格投影质感',
    cls: 'canvas-sunlit-blinds',
    swatch: 'linear-gradient(135deg, #f6eedc 0%, #d8cbb4 55%, #b9aa90 100%)',
    dark: false
  },
  {
    id: 'linen-table',
    name: '亚麻织物桌台',
    desc: '细编织亚麻 · 实体书桌氛围',
    cls: 'canvas-linen-table',
    swatch: 'linear-gradient(135deg, #ece8df 0%, #d8d1c3 100%)',
    dark: false
  },
  {
    id: 'concrete-loft',
    name: '清水混凝土',
    desc: '极简建筑冷灰 · 高窗漫射',
    cls: 'canvas-concrete-loft',
    swatch: 'linear-gradient(135deg, #e2e4e6 0%, #c4c8cc 100%)',
    dark: false
  },
  {
    id: 'dopamine-mist',
    name: '多巴胺晨雾',
    desc: '柔和清透柔光 · 轻盈氛围',
    cls: 'canvas-dopamine-mist',
    swatch: 'linear-gradient(135deg, #FFDDDF 0%, #FFFADE 48%, #B4E1D8 100%)',
    dark: false
  },
  {
    id: 'walnut-atelier',
    name: '胡桃木画室桌',
    desc: '温润原木纹理 · 咖啡馆灯光',
    cls: 'canvas-walnut-atelier',
    swatch: 'linear-gradient(135deg, #3a2d24 0%, #241b15 100%)',
    dark: true
  },
  {
    id: 'midnight-velvet',
    name: '午夜墨绿绒',
    desc: '买手店深绿展台 · 暖灯聚焦',
    cls: 'canvas-midnight-velvet',
    swatch: 'linear-gradient(135deg, #1d2b24 0%, #101914 100%)',
    dark: true
  },
  {
    id: 'darkroom-obsidian',
    name: '胶片暗房黑',
    desc: '哑光炭黑暗房 · 极衬大片',
    cls: 'canvas-darkroom-obsidian',
    swatch: 'linear-gradient(135deg, #1c1e24 0%, #0d0e11 100%)',
    dark: true
  }
];

// Combined unique swatches for cover / full color picker
export const SOLID_SWATCHES = [
  ...EDITORIAL_PAPER_SWATCHES.map((c) => c.hex),
  ...PASTEL_SWATCHES
].filter((v, i, a) => a.indexOf(v) === i);

export const AVATAR_SWATCHES = [
  '#1C1D20', '#5C262E', '#2E3B33', '#7D909E',
  '#B8BCB9', '#D6C7B2', '#A8CAD3', '#B4E1D8', '#E6B8B8'
];

export const GRADIENT_PRESETS = [
  { id: 'grad-plaster', name: '石膏微光', css: 'linear-gradient(155deg, #F7F5F0 0%, #ECEAE2 52%, #DFDCD3 100%)', dark: false },
  { id: 'grad-concrete', name: '冷岩雾面', css: 'linear-gradient(160deg, #ECEEEB 0%, #D4D9DC 56%, #BDC4C9 100%)', dark: false },
  { id: 'grad-noir', name: '暗房银蓝', css: 'linear-gradient(160deg, #13151B 0%, #1F2430 55%, #16181E 100%)', dark: true },
  { id: 'grad-mist', name: '晨雾粉蓝', css: 'linear-gradient(150deg, #FFDDDF 0%, #FFFBF9 52%, #CFEEF5 100%)', dark: false },
  { id: 'grad-lemon', name: '柠檬薄荷', css: 'linear-gradient(155deg, #FFFADE 0%, #DFF0E2 55%, #B4E1D8 100%)', dark: false },
  { id: 'grad-sunset', name: '落日蜜桃', css: 'linear-gradient(160deg, #FDF2B4 0%, #FFCB9C 52%, #FDD3E0 100%)', dark: false },
  { id: 'grad-lilac', name: '薰衣草雾', css: 'linear-gradient(145deg, #F5E1E9 0%, #E6E3F5 55%, #CFEEF5 100%)', dark: false },
  { id: 'grad-glacier', name: '冰川晴空', css: 'linear-gradient(170deg, #E8F4FA 0%, #ABD2E3 60%, #A8CAD3 100%)', dark: false }
];

export const TEXTURE_PRESETS = [
  { id: 'tex-cotton', name: '美术馆棉纸', cls: 'tex-cotton', dark: false },
  { id: 'tex-linen', name: '法式亚麻纸', cls: 'tex-linen', dark: false },
  { id: 'tex-kraft', name: '复古微粒纸', cls: 'tex-kraft', dark: false },
  { id: 'tex-grid', name: '极细方格纸', cls: 'tex-grid', dark: false },
  { id: 'tex-darkroom', name: '银盐暗房纸', cls: 'tex-darkroom', dark: true }
];

export const ACCENTS = [
  { id: 'none', label: '纯净无饰' },
  { id: 'hairline', label: '印刷裁切线' },
  { id: 'magazine-stickers', label: '潮刊底纹标' },
  { id: 'tape', label: '透明胶带组' },
  { id: 'lunar', label: '几何星轨' },
  { id: 'stars', label: '极简星芒' },
  { id: 'confetti', label: '微粒色块' }
];

// 78 Curated Templates: 50 Clean Whole-Book Theme Templates + 28 Preserved Classics
export const TEMPLATES = [
  // ---- Clean Zero-Copy Theme Templates (Swiss / Vivid Pop / Hand-Drawn Journal / Y2K / Couples / Analog Film) ----
  { id: 'lazy-swiss-hero', name: '瑞士 · 静奢独幅', min: 1, max: 1, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-bleed', name: '瑞士 · 满幅画版', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-offset', name: '瑞士 · 偏移展墙', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-duo', name: '瑞士 · 建筑双联', min: 2, max: 2, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-split', name: '瑞士 · 非对称双柱', min: 2, max: 2, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-column', name: '瑞士 · 纵列三联刊', min: 2, max: 3, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-trio', name: '瑞士 · 竖主双辅刊', min: 3, max: 3, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-grid', name: '瑞士 · 网格图鉴', min: 3, max: 4, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-mosaic', name: '瑞士 · 1+3 展墙', min: 4, max: 4, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },
  { id: 'lazy-swiss-quad', name: '瑞士 · 侧主三叠墙', min: 4, max: 4, usesBg: true, defaultAccent: 'none', badge: '瑞士大刊' },

  { id: 'lazy-vivid-block', name: '撞色 · 画报色块', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },
  { id: 'lazy-vivid-poster', name: '撞色 · 海报斜幅', min: 1, max: 1, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },
  { id: 'lazy-vivid-split', name: '撞色 · 色带错位刊', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },
  { id: 'lazy-vivid-diagonal', name: '撞色 · 对角画报', min: 2, max: 2, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },
  { id: 'lazy-vivid-collage', name: '撞色 · 活力拼贴', min: 2, max: 4, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },
  { id: 'lazy-vivid-trio-fan', name: '撞色 · 阶梯三联志', min: 3, max: 3, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },
  { id: 'lazy-vivid-strip', name: '撞色 · 节奏三连/四拼', min: 3, max: 4, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },
  { id: 'lazy-vivid-checker', name: '撞色 · 错格画报墙', min: 4, max: 4, usesBg: true, defaultAccent: 'none', badge: '高饱和风' },

  { id: 'lazy-journal-single', name: '手账 · 手绘波浪框', min: 1, max: 1, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-polaroid', name: '手账 · 胶带拍立得', min: 1, max: 1, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-postcard', name: '手账 · 邮票明信片', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-duo', name: '手账 · 胶带双拍立得', min: 2, max: 2, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-scrap', name: '手账 · 错落手账簇', min: 2, max: 3, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-cluster', name: '手账 · 胶带斜簇三图', min: 3, max: 3, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-collage', name: '手账 · 日常拼贴页', min: 3, max: 4, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-strip', name: '手账 · 竖条回忆录', min: 3, max: 4, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },
  { id: 'lazy-journal-mosaic', name: '手账 · 错落双列手账', min: 4, max: 4, usesBg: true, defaultAccent: 'none', badge: '日常手绘' },

  { id: 'lazy-y2k-window', name: '千禧 · 复古弹窗框', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '千禧复古' },
  { id: 'lazy-y2k-bleed', name: '千禧 · CCD 全屏取景', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '千禧复古' },
  { id: 'lazy-y2k-inset', name: '千禧 · 双窗画中画', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '千禧复古' },
  { id: 'lazy-y2k-cascade', name: '千禧 · 层叠多弹窗', min: 2, max: 3, usesBg: true, defaultAccent: 'none', badge: '千禧复古' },
  { id: 'lazy-y2k-strip', name: '千禧 · CCD 取景条', min: 2, max: 3, usesBg: true, defaultAccent: 'none', badge: '千禧复古' },
  { id: 'lazy-y2k-grid', name: '千禧 · CCD 银镜格', min: 2, max: 4, usesBg: true, defaultAccent: 'none', badge: '千禧复古' },
  { id: 'lazy-y2k-matrix', name: '千禧 · 主屏三联窗', min: 4, max: 4, usesBg: true, defaultAccent: 'none', badge: '千禧复古' },

  { id: 'lazy-couple-cinema', name: '私藏 · 电影宽银幕', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '情侣私藏' },
  { id: 'lazy-couple-bleed', name: '私藏 · 满幅电影帧', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '情侣私藏' },
  { id: 'lazy-couple-oval', name: '私藏 · 椭圆浮雕框', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '情侣私藏' },
  { id: 'lazy-couple-panoramic', name: '私藏 · 宽幅剧照联', min: 2, max: 3, usesBg: true, defaultAccent: 'none', badge: '情侣私藏' },
  { id: 'lazy-couple-triptych', name: '私藏 · 三连拱门廊', min: 3, max: 3, usesBg: true, defaultAccent: 'none', badge: '情侣私藏' },
  { id: 'lazy-couple-arch', name: '私藏 · 拱门椭圆联', min: 2, max: 4, usesBg: true, defaultAccent: 'none', badge: '情侣私藏' },
  { id: 'lazy-couple-gallery', name: '私藏 · 剧照画廊四联', min: 4, max: 4, usesBg: true, defaultAccent: 'none', badge: '情侣私藏' },

  { id: 'lazy-film-single', name: '胶片 · 35mm 单帧', min: 1, max: 1, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-bleed', name: '胶片 · 暗房满幅帧', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-panoramic', name: '胶片 · XPan 宽银幕', min: 1, max: 2, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-diptych', name: '胶片 · 竖幅双联帧', min: 2, max: 2, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-strip', name: '胶片 · 35mm 竖连条', min: 2, max: 3, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-horizontal', name: '胶片 · 横幅电影条', min: 3, max: 3, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-trio-stack', name: '胶片 · 竖主双横帧', min: 3, max: 3, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-contact', name: '胶片 · 暗房印样表', min: 3, max: 4, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },
  { id: 'lazy-film-sheet', name: '胶片 · 1+3 暗房样张', min: 4, max: 4, usesBg: true, defaultAccent: 'none', badge: '复古胶片' },

  // ---- High-Fashion / Kinfolk / Brutus / Popeye / Darkroom Templates (Preserved) ----
  { id: 'tokyo-issue', name: 'Brutus 城市特刊', min: 1, max: 2, usesBg: false, defaultAccent: 'none', badge: '潮刊新品' },
  { id: 'kinfolk-pause', name: 'Kinfolk 静奢留白', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '高奢留白' },
  { id: 'darkroom-poster', name: '暗房胶片海报', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '暗房潮刊' },
  { id: 'cereal-diptych', name: 'Cereal 建筑双联', min: 2, max: 2, usesBg: false, defaultAccent: 'none', badge: '建筑美学' },
  { id: 'popeye-catalog', name: 'Popeye 潮物图鉴', min: 3, max: 4, usesBg: false, defaultAccent: 'none', badge: '日系图鉴' },
  { id: 'editorial-grid-pro', name: '瑞士精装画报网', min: 4, max: 7, usesBg: false, defaultAccent: 'none', badge: '瑞士网格' },

  // ---- 4 Preserved Magazine Editorial Specials ----
  { id: 'mag-leap-summer', name: '杂志 · 夏日日历刊', min: 1, max: 2, usesBg: false, defaultAccent: 'none', badge: '杂志特刊' },
  { id: 'mag-romantic', name: '杂志 · 流光英文刊', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '杂志特刊' },
  { id: 'mag-freedom', name: '杂志 · 自由留白刊', min: 1, max: 2, usesBg: false, defaultAccent: 'none', badge: '杂志特刊' },
  { id: 'mag-finale', name: '杂志 · 终曲细线刊', min: 2, max: 3, usesBg: false, defaultAccent: 'none', badge: '杂志特刊' },

  // ---- 1 Photo Preserved & Refined ----
  { id: 'full-bleed', name: '全屏满幅画报', min: 1, max: 1, usesBg: false, defaultAccent: 'none', badge: '满幅无边' },
  { id: 'white-museum', name: '美术馆精装留白', min: 1, max: 1, usesBg: false, defaultAccent: 'hairline', badge: '画廊装裱' },
  { id: 'arch-window', name: '建筑拱门画窗', min: 1, max: 1, usesBg: true, defaultAccent: 'hairline', badge: '拱门·纸色' },
  { id: 'tilted-taped', name: '胶带手贴拍立得', min: 1, max: 1, usesBg: true, defaultAccent: 'none', badge: '胶带·倾斜' },
  { id: 'big-oval', name: '古典椭圆画框', min: 1, max: 1, usesBg: true, defaultAccent: 'lunar', badge: '椭圆·纸色' },

  // ---- 2 Photos Preserved & Refined ----
  { id: 'broken-overlap', name: '破格斜叠双拍立得', min: 2, max: 2, usesBg: true, defaultAccent: 'magazine-stickers', badge: '斜叠·潮刊' },
  { id: 'asymmetric-weight', name: '不对称杂志留白', min: 2, max: 2, usesBg: false, defaultAccent: 'hairline', badge: '极简·破格' },
  { id: 'arch-duo', name: '错落双拱门画廊', min: 2, max: 2, usesBg: true, defaultAccent: 'none', badge: '拱门·双联' },
  { id: 'dual-oval', name: '双椭圆裁切画页', min: 2, max: 2, usesBg: false, defaultAccent: 'none', badge: '极简椭圆' },

  // ---- 3 Photos Preserved & Refined ----
  { id: 'diagonal-cascade', name: '斜瀑错落三拍立得', min: 3, max: 3, usesBg: true, defaultAccent: 'tape', badge: '斜置·层次' },
  { id: 'right-strip', name: '右侧三连留白', min: 2, max: 3, usesBg: true, defaultAccent: 'none', badge: '经典留白' },
  { id: 'film-triptych', name: '35mm 胶片三联条', min: 3, max: 3, usesBg: false, defaultAccent: 'hairline', badge: '胶片三联' },
  { id: 'broken-trio', name: '纯白破格三图杂志', min: 3, max: 3, usesBg: false, defaultAccent: 'none', badge: '杂志三图' },

  // ---- 4~7 Photos Preserved & Refined ----
  { id: 'contact-sheet', name: '35mm 暗房联系表', min: 4, max: 7, usesBg: true, defaultAccent: 'hairline', badge: '暗房网格' },
  { id: 'swiss-mosaic', name: '瑞士潮刊马赛克', min: 4, max: 7, usesBg: false, defaultAccent: 'none', badge: '无边密拼' },
  { id: 'hero-scatter', name: '1大+多小不对称拼贴', min: 3, max: 7, usesBg: true, defaultAccent: 'none', badge: '主次拼贴' },
  { id: 'tilted-collage', name: '自由斜贴画报拼页', min: 4, max: 7, usesBg: true, defaultAccent: 'tape', badge: '斜贴·纸感' },
  { id: 'white-gallery-wall', name: '美术馆混搭展墙', min: 4, max: 7, usesBg: false, defaultAccent: 'none', badge: '异形展墙' }
];

export const FRAMES = [
  { id: 'default', label: '默认' },
  { id: 'clean', label: '无边' },
  { id: 'museum', label: '美术馆' },
  { id: 'polaroid', label: '拍立得' },
  { id: 'washi', label: '胶带贴' },
  { id: 'film', label: '35mm胶片' },
  { id: 'arch', label: '拱门' },
  { id: 'oval', label: '椭圆' },
  { id: 'double', label: '双细线' },
  { id: 'stamp', label: '虚线框' },
  { id: 'glass', label: '亚克力' },
  { id: 'color', label: '金属边' }
];

// 13 High-Craft Creative Caption Templates:
// - 3 Patterned / Shaped Memos (Grid Fold, Torn Paper + Tape, Paperclip Lined)
// - 4 Distinct Trendy Speech Bubbles (Popeye Offset, Cloud Wave, Retro Window, Frosted Glass)
// - 6 Editorial & Tactile Cards (Gallery Plaque, Vintage Ticket Stub, Stamp Frame, Swiss Index, Vertical Margin, Film Meta, Direct Ink)
export const CAPTION_THEMES = [
  { id: 'memo-grid', label: '方格折角便签', group: '便签' },
  { id: 'memo-torn', label: '撕纸胶带便签', group: '便签' },
  { id: 'memo-clip', label: '回形针横线便签', group: '便签' },
  { id: 'bubble-popeye', label: '潮刊粗框气泡', group: '气泡' },
  { id: 'bubble-cloud', label: '波浪手绘气泡', group: '气泡' },
  { id: 'bubble-retro', label: '复古弹窗气泡', group: '气泡' },
  { id: 'bubble-glass', label: '磨砂玻璃气泡', group: '气泡' },
  { id: 'plaque', label: '画廊展签', group: '刊物' },
  { id: 'ticket-stub', label: '复古票根卡片', group: '刊物' },
  { id: 'stamp-post', label: '邮票齿孔卡片', group: '刊物' },
  { id: 'swiss-index', label: '瑞士索引框', group: '刊物' },
  { id: 'vertical-margin', label: '杂志侧竖排', group: '刊物' },
  { id: 'direct-ink', label: '极简直书', group: '刊物' }
];

// Map legacy caption theme IDs cleanly onto the upgraded styles
export function normalizeCaptionTheme(id) {
  if (!id || id === 'gallery') return 'plaque';
  if (id === 'vertical') return 'vertical-margin';
  if (id === 'cinema' || id === 'film-meta') return 'ticket-stub';
  if (id === 'sticky') return 'memo-grid';
  if (id === 'bubble') return 'bubble-popeye';
  if (id === 'stamp-tag') return 'stamp-post';
  if (id === 'editorial-quote') return 'plaque';
  return CAPTION_THEMES.some((c) => c.id === id) ? id : 'plaque';
}

// 10 Curated Common + Distinctive Editorial / Artistic Fonts (Instant local/system rendering + 100% PNG export fidelity)
export const FONTS = [
  { id: 'serif', label: '刊物宋体' },
  { id: 'sans', label: '瑞士黑体' },
  { id: 'hand', label: '行楷书韵' },
  { id: 'fangsong', label: '清雅仿宋' },
  { id: 'bold', label: '潮流粗黑' },
  { id: 'mono', label: '打字等宽' },
  { id: 'italic', label: '复古斜诗' },
  { id: 'wide', label: '电影宽距' },
  { id: 'round', label: '轻柔圆体' },
  { id: 'wei', label: '碑刻新魏' }
];

// 14 Mainstream + Editorial Text Colors (plus native custom color picker in UI)
export const CAPTION_COLORS = [
  { val: 'auto', bg: 'linear-gradient(135deg,#18181b 50%,#fff 50%)', label: '自动对比' },
  { val: '#18181b', bg: '#18181b', label: '炭墨黑' },
  { val: '#ffffff', bg: '#ffffff', label: '纯白' },
  { val: '#52525b', bg: '#52525b', label: '高级灰' },
  { val: '#5c4033', bg: '#5c4033', label: '暖棕咖' },
  { val: '#881337', bg: '#881337', label: '复古酒红' },
  { val: '#dc2626', bg: '#dc2626', label: '朱砂正红' },
  { val: '#c2410c', bg: '#c2410c', label: '焦糖暖橘' },
  { val: '#a16207', bg: '#a16207', label: '琥珀姜黄' },
  { val: '#166534', bg: '#166534', label: '森林墨绿' },
  { val: '#0f766e', bg: '#0f766e', label: '青瓷湖绿' },
  { val: '#1d4ed8', bg: '#1d4ed8', label: '克莱因蓝' },
  { val: '#334155', bg: '#334155', label: '雾钢蓝灰' },
  { val: '#6d28d9', bg: '#6d28d9', label: '暗夜鸢紫' }
];

export function getTemplatesForCount(n) {
  return TEMPLATES.filter((t) => n >= t.min && n <= t.max);
}
