import React, { useId } from 'react';

export const STICKER_CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'lettering', label: '艺术手写字' },
  { id: 'pop', label: '撞色波普' },
  { id: 'daily', label: '日常手账' },
  { id: 'travel', label: '旅行漫游' },
  { id: 'emoji', label: '小表情' },
  { id: 'birthday', label: '生日派对' },
  { id: 'couple', label: '情侣纪念' },
  { id: 'y2k', label: '千禧复古' },
  { id: 'film', label: '复古胶片' },
  { id: 'editorial', label: '瑞士大刊' }
];

// Curated Categorized SVG Sticker Library (141 crisp, self-contained inline SVG / CSS stickers)
export const STICKER_CATALOG = [
  // ---- 0. 艺术手写字 (34 Calligraphic / Hand-Lettered Word-Art Stickers) ----
  { id: 'art-happy-birthday', cat: 'lettering', altCats: ['birthday'], label: '手写 Happy Birthday', defaultWidth: 118 },
  { id: 'art-make-a-wish', cat: 'lettering', altCats: ['birthday'], label: '手写 Make a Wish', defaultWidth: 108 },
  { id: 'art-celebrate', cat: 'lettering', altCats: ['birthday'], label: '派对彩带 Let\'s Celebrate', defaultWidth: 120 },
  { id: 'art-best-day', cat: 'lettering', altCats: ['birthday'], label: '手写 Best Day Ever', defaultWidth: 112 },
  { id: 'art-bday-cheers', cat: 'lettering', altCats: ['birthday'], label: '花体 Cheers to You!', defaultWidth: 114 },

  { id: 'art-vivid-yay', cat: 'lettering', altCats: ['pop'], label: '涂鸦艺术字 Oh Yay!', defaultWidth: 102 },
  { id: 'art-vivid-boom', cat: 'lettering', altCats: ['pop'], label: '撞色波普 POP! POP!', defaultWidth: 108 },
  { id: 'art-vivid-vibe', cat: 'lettering', altCats: ['pop'], label: '画报粗体 SO GOOD!', defaultWidth: 108 },
  { id: 'art-vivid-sunny', cat: 'lettering', altCats: ['pop'], label: '街头标语 WILD & FREE', defaultWidth: 116 },
  { id: 'art-vivid-groovy', cat: 'lettering', altCats: ['pop'], label: '活力手写 HEY THERE!', defaultWidth: 112 },

  { id: 'art-hello-sun', cat: 'lettering', altCats: ['daily'], label: '手写 Hello Sunshine', defaultWidth: 114 },
  { id: 'art-daily-sweet', cat: 'lettering', altCats: ['daily'], label: '手写 Sweet Days', defaultWidth: 108 },
  { id: 'art-daily-mood', cat: 'lettering', altCats: ['daily'], label: '手写 Good Vibes', defaultWidth: 104 },
  { id: 'art-journal-slow', cat: 'lettering', altCats: ['daily'], label: '手账笔刷 Slow Morning', defaultWidth: 114 },
  { id: 'art-journal-cozy', cat: 'lettering', altCats: ['daily'], label: '暖意手写 Little Joys', defaultWidth: 106 },

  { id: 'art-couple-love', cat: 'lettering', altCats: ['couple'], label: '花体 Always Love', defaultWidth: 112 },
  { id: 'art-couple-forever', cat: 'lettering', altCats: ['couple'], label: '手写 You & Me', defaultWidth: 100 },
  { id: 'art-my-favorite', cat: 'lettering', altCats: ['couple'], label: '花体 My Favorite', defaultWidth: 108 },
  { id: 'art-couple-destiny', cat: 'lettering', altCats: ['couple'], label: '烫金花体 Forever Us', defaultWidth: 110 },
  { id: 'art-couple-beloved', cat: 'lettering', altCats: ['couple'], label: '情书手写 My Dearest', defaultWidth: 112 },

  { id: 'art-y2k-dream', cat: 'lettering', altCats: ['y2k'], label: '千禧气泡字 Dreamy', defaultWidth: 110 },
  { id: 'art-digital-luv', cat: 'lettering', altCats: ['y2k'], label: '千禧电光 DIGITAL ♥', defaultWidth: 108 },
  { id: 'art-y2k-cyber', cat: 'lettering', altCats: ['y2k'], label: '液态银字 CYBER POP', defaultWidth: 114 },
  { id: 'art-y2k-angel', cat: 'lettering', altCats: ['y2k'], label: '幻彩手写 2000s Vibe', defaultWidth: 112 },
  { id: 'art-y2k-glitch', cat: 'lettering', altCats: ['y2k'], label: '电光星标 SUPERSTAR ✦', defaultWidth: 116 },

  { id: 'art-film-memories', cat: 'lettering', altCats: ['film', 'editorial'], label: '手写体 Memories', defaultWidth: 106 },
  { id: 'art-film-grain', cat: 'lettering', altCats: ['film'], label: '钢笔手写 Analog Days', defaultWidth: 112 },
  { id: 'art-film-still', cat: 'lettering', altCats: ['film'], label: '纪实斜体 Still Frame', defaultWidth: 108 },
  { id: 'art-film-wander', cat: 'lettering', altCats: ['film'], label: '旅拍手写 On The Road', defaultWidth: 112 },
  { id: 'art-film-archive', cat: 'lettering', altCats: ['film'], label: '胶片印记 Film Roll 35', defaultWidth: 110 },

  { id: 'art-collected', cat: 'lettering', altCats: ['editorial'], label: '斜体花字 Collected', defaultWidth: 104 },
  { id: 'art-swiss-issue', cat: 'lettering', altCats: ['editorial'], label: '斜体花字 Atelier', defaultWidth: 96 },
  { id: 'art-swiss-monograph', cat: 'lettering', altCats: ['editorial'], label: '大刊标题 Monograph', defaultWidth: 112 },
  { id: 'art-swiss-quiet', cat: 'lettering', altCats: ['editorial'], label: '画册衬线 Quiet Study', defaultWidth: 110 },
  { id: 'art-swiss-volume', cat: 'lettering', altCats: ['editorial'], label: '刊物卷号 Volume IV', defaultWidth: 104 },

  { id: 'art-travel-voyage', cat: 'lettering', altCats: ['travel'], label: '花体 Bon Voyage', defaultWidth: 114 },
  { id: 'art-travel-wander', cat: 'lettering', altCats: ['travel'], label: '手写 Wanderlust', defaultWidth: 112 },
  { id: 'art-travel-postcard', cat: 'lettering', altCats: ['travel'], label: '明信片字 Wish You Were Here', defaultWidth: 120 },
  { id: 'art-travel-journey', cat: 'lettering', altCats: ['travel'], label: '旅途路标 Next Stop', defaultWidth: 106 },

  // ---- 0.5 旅行漫游 (8 Dedicated Travel Motifs) ----
  { id: 'travel-boarding-pass', cat: 'travel', label: '复古登机牌票根', defaultWidth: 84 },
  { id: 'travel-luggage', cat: 'travel', label: '贴纸旅行箱', defaultWidth: 56 },
  { id: 'travel-globe', cat: 'travel', label: '黄铜地球仪', defaultWidth: 54 },
  { id: 'travel-wave-sun', cat: 'travel', label: '落日海浪徽章', defaultWidth: 64 },
  { id: 'travel-passport', cat: 'travel', label: '烫金护照本', defaultWidth: 52 },
  { id: 'travel-pin-map', cat: 'travel', label: '折纸航线地图', defaultWidth: 64 },
  { id: 'travel-train-ticket', cat: 'travel', label: '铁路纪念车票', defaultWidth: 80 },
  { id: 'travel-lighthouse', cat: 'travel', label: '海岸灯塔剪影', defaultWidth: 52 },

  // ---- 1. 撞色波普 (9 + 4 emojis via altCats) ----
  { id: 'pop-lightning', cat: 'pop', label: '撞色电光闪电', defaultWidth: 52 },
  { id: 'pop-rainbow-arc', cat: 'pop', label: '高饱和彩虹弧', defaultWidth: 68 },
  { id: 'pop-megaphone', cat: 'pop', label: '波普涂鸦喇叭', defaultWidth: 62 },
  { id: 'pop-checker-heart', cat: 'pop', label: '棋盘格涂鸦心', defaultWidth: 56 },
  { id: 'pop-boom-burst', cat: 'pop', label: '漫画爆炸贴纸 POW!', defaultWidth: 68 },
  { id: 'pop-roller-skate', cat: 'pop', label: '复古波普滑轮鞋', defaultWidth: 62 },
  { id: 'pop-sunglasses', cat: 'pop', label: '撞色猫眼墨镜', defaultWidth: 68 },
  { id: 'pop-soda-can', cat: 'pop', label: '气泡汽水罐', defaultWidth: 50 },
  { id: 'pop-peace-badge', cat: 'pop', label: '波普微笑徽章', defaultWidth: 56 },

  // ---- 2. 小表情 (8) ----
  { id: 'emo-happy', cat: 'emoji', altCats: ['pop'], label: '暖阳微笑', defaultWidth: 52 },
  { id: 'emo-wink', cat: 'emoji', altCats: ['pop'], label: '俏皮眨眼', defaultWidth: 52 },
  { id: 'emo-blush', cat: 'emoji', altCats: ['daily'], label: '害羞腮红', defaultWidth: 52 },
  { id: 'emo-heart-eyes', cat: 'emoji', altCats: ['pop'], label: '心动表情', defaultWidth: 52 },
  { id: 'emo-cool', cat: 'emoji', altCats: ['pop'], label: '墨镜酷脸', defaultWidth: 54 },
  { id: 'emo-sleepy', cat: 'emoji', altCats: ['daily'], label: '慵懒晚安', defaultWidth: 56 },
  { id: 'emo-cat', cat: 'emoji', altCats: ['daily'], label: '开心小猫', defaultWidth: 54 },
  { id: 'emo-bear', cat: 'emoji', altCats: ['daily'], label: '手账小熊', defaultWidth: 54 },

  // ---- 3. 日常手账 (13) ----
  { id: 'daily-coffee', cat: 'daily', label: '手冲拿铁', defaultWidth: 56 },
  { id: 'daily-camera', cat: 'film', altCats: ['daily'], label: '胶片小相机', defaultWidth: 64 },
  { id: 'daily-tulip', cat: 'daily', label: '手绘郁金香', defaultWidth: 52 },
  { id: 'daily-clover', cat: 'daily', label: '四叶幸运草', defaultWidth: 52 },
  { id: 'daily-cloud-sun', cat: 'daily', label: '晴日暖云', defaultWidth: 66 },
  { id: 'daily-plane', cat: 'daily', label: '折纸小飞机', defaultWidth: 66 },
  { id: 'daily-vinyl', cat: 'film', altCats: ['daily'], label: '黑胶唱片', defaultWidth: 56 },
  { id: 'daily-croissant', cat: 'daily', label: '烘焙可颂', defaultWidth: 62 },
  { id: 'daily-paw', cat: 'daily', label: '萌宠爪印', defaultWidth: 50 },
  { id: 'daily-clip', cat: 'daily', label: '黄铜回形针', defaultWidth: 46 },
  { id: 'daily-daisy', cat: 'daily', label: '手绘小雏菊', defaultWidth: 56 },
  { id: 'daily-doodle-ribbon', cat: 'daily', label: '手绘波浪丝带', defaultWidth: 74 },
  { id: 'daily-pushpin', cat: 'daily', label: '复古红图钉', defaultWidth: 46 },

  // ---- 4. 生日派对 (13) ----
  { id: 'bday-cake', cat: 'birthday', label: '草莓生日蛋糕', defaultWidth: 64 },
  { id: 'bday-candle', cat: 'birthday', label: '许愿蜡烛', defaultWidth: 48 },
  { id: 'bday-balloon', cat: 'birthday', label: '派对气球束', defaultWidth: 62 },
  { id: 'bday-gift', cat: 'birthday', label: '丝带礼物盒', defaultWidth: 58 },
  { id: 'bday-crown', cat: 'birthday', label: '烫金小皇冠', defaultWidth: 56 },
  { id: 'bday-bow', cat: 'birthday', label: '绸缎蝴蝶结', defaultWidth: 64 },
  { id: 'bday-confetti', cat: 'birthday', label: '礼花彩带', defaultWidth: 60 },
  { id: 'bday-stamp', cat: 'birthday', label: '生日纪念邮戳', defaultWidth: 68 },
  { id: 'bday-garland', cat: 'birthday', label: '派对三角彩旗', defaultWidth: 112 },
  { id: 'bday-champagne', cat: 'birthday', label: '香槟碰杯时刻', defaultWidth: 62 },
  { id: 'bday-starburst', cat: 'birthday', label: '派对礼花星芒', defaultWidth: 60 },
  { id: 'bday-party-hat', cat: 'birthday', label: '波点派对尖帽', defaultWidth: 54 },
  { id: 'bday-cupcake', cat: 'birthday', label: '星光纸杯蛋糕', defaultWidth: 54 },

  // ---- 5. 情侣纪念 (13) ----
  { id: 'couple-hearts', cat: 'couple', label: '双心手绘', defaultWidth: 58 },
  { id: 'couple-letter', cat: 'couple', label: '火漆情书', defaultWidth: 64 },
  { id: 'couple-rose', cat: 'couple', label: '手绘红玫瑰', defaultWidth: 52 },
  { id: 'couple-rings', cat: 'couple', label: '相扣指环', defaultWidth: 62 },
  { id: 'couple-calendar', cat: 'couple', label: '纪念日红圈', defaultWidth: 58 },
  { id: 'couple-ribbon', cat: 'couple', label: '香槟丝带结', defaultWidth: 66 },
  { id: 'couple-wax-seal', cat: 'couple', label: '酒红玫瑰火漆', defaultWidth: 56 },
  { id: 'couple-sprig', cat: 'couple', label: '香槟干花枝', defaultWidth: 66 },
  { id: 'couple-wine-glasses', cat: 'couple', label: '微醺红酒碰杯', defaultWidth: 60 },
  { id: 'couple-ticket-cinema', cat: 'couple', label: '双人电影纪念票', defaultWidth: 82 },
  { id: 'couple-swan-pair', cat: 'couple', label: '金线双天鹅', defaultWidth: 64 },
  { id: 'couple-locket', cat: 'couple', label: '复古心形吊坠', defaultWidth: 54 },
  { id: 'couple-pearl-bow', cat: 'couple', label: '珍珠丝带结', defaultWidth: 66 },

  // ---- 6. 千禧复古 (13) ----
  { id: 'y2k-chrome-star', cat: 'y2k', label: '液态银星芒', defaultWidth: 56 },
  { id: 'y2k-pixel-heart', cat: 'y2k', label: '像素红心', defaultWidth: 52 },
  { id: 'y2k-cd', cat: 'y2k', label: '镭射迷你光盘', defaultWidth: 58 },
  { id: 'y2k-butterfly', cat: 'y2k', label: '千禧幻彩蝶', defaultWidth: 62 },
  { id: 'y2k-window', cat: 'y2k', label: '复古小弹窗', defaultWidth: 74 },
  { id: 'y2k-sparkle', cat: 'y2k', label: '电光蓝星群', defaultWidth: 60 },
  { id: 'y2k-chrome-heart', cat: 'y2k', label: '液态银立体心', defaultWidth: 56 },
  { id: 'y2k-holo-badge', cat: 'y2k', label: '镭射全息贴标', defaultWidth: 78 },
  { id: 'y2k-flip-phone', cat: 'y2k', label: '千禧银色翻盖机', defaultWidth: 52 },
  { id: 'y2k-planet-orbit', cat: 'y2k', label: '液态银星环轨道', defaultWidth: 66 },
  { id: 'y2k-cursor-arrow', cat: 'y2k', label: '复古像素光标', defaultWidth: 52 },
  { id: 'y2k-headphones', cat: 'y2k', label: '金属千禧耳机', defaultWidth: 58 },
  { id: 'y2k-battery-bar', cat: 'y2k', label: 'CCD 电量图标', defaultWidth: 64 },

  // ---- 7. 复古胶片 (11 + 2 shared catalog view with daily) ----
  { id: 'tape-cream', cat: 'film', altCats: ['editorial'], label: '米白和纸胶带', defaultWidth: 96 },
  { id: 'tape-smoke', cat: 'film', altCats: ['editorial'], label: '雾黑工程胶带', defaultWidth: 96 },
  { id: 'film-date-stamp', cat: 'film', altCats: ['editorial'], label: '35mm 胶片时间码', defaultWidth: 82 },
  { id: 'film-canister', cat: 'film', label: '35mm 胶卷暗盒', defaultWidth: 52 },
  { id: 'film-strip-mini', cat: 'film', label: '迷你底片齿孔条', defaultWidth: 84 },
  { id: 'film-exposure-dial', cat: 'film', label: '机械快门拨盘', defaultWidth: 56 },
  { id: 'film-viewfinder', cat: 'film', label: '裂像取景对焦框', defaultWidth: 62 },
  { id: 'film-cassette', cat: 'film', label: '复古琥珀磁带', defaultWidth: 68 },
  { id: 'film-postmark', cat: 'film', label: '旅拍航空邮戳', defaultWidth: 66 },
  { id: 'film-loupe-tag', cat: 'film', label: '暗房接触印相签', defaultWidth: 80 },
  { id: 'film-compass-rose', cat: 'film', label: '纪实旅途指南针', defaultWidth: 58 },

  // ---- 8. 瑞士大刊 (14) ----
  { id: 'tape-check', cat: 'daily', altCats: ['editorial'], label: '格纹手账胶带', defaultWidth: 96 },
  { id: 'chrome-seal', cat: 'editorial', label: '银箔限量圆章', defaultWidth: 62 },
  { id: 'crosshair', cat: 'editorial', label: '印刷对位准星', defaultWidth: 46 },
  { id: 'star-minimal', cat: 'editorial', label: '极简细线星芒', defaultWidth: 44 },
  { id: 'swiss-bracket', cat: 'editorial', label: '建筑编号角标', defaultWidth: 74 },
  { id: 'swiss-grid-cube', cat: 'editorial', label: '等轴网格立方', defaultWidth: 54 },
  { id: 'swiss-compass-arc', cat: 'editorial', label: '建筑量角弧线', defaultWidth: 62 },
  { id: 'swiss-crop-corner', cat: 'editorial', label: '印刷裁切角标', defaultWidth: 54 },
  { id: 'swiss-color-bar', cat: 'editorial', label: '刊物灰阶色标', defaultWidth: 78 },
  { id: 'swiss-column-icon', cat: 'editorial', label: '极简建筑拱柱', defaultWidth: 50 },
  { id: 'swiss-index-dot', cat: 'editorial', label: '画廊图版圆标', defaultWidth: 54 },
  { id: 'swiss-ruler-tick', cat: 'editorial', label: '毫米刻度标尺', defaultWidth: 88 },
  { id: 'swiss-tape-vellum', cat: 'editorial', label: '硫酸纸半透胶带', defaultWidth: 92 },
  { id: 'swiss-balance-orb', cat: 'editorial', label: '包豪斯平衡几何', defaultWidth: 56 }
];

export function renderStickerGraphic(stickerId, idSuffix = '') {
  const safeId = idSuffix ? String(idSuffix).replace(/[^a-zA-Z0-9_-]/g, '') : '';
  const gid = (base) => (safeId ? `${base}_${safeId}` : base);

  switch (stickerId) {
    // =========================================================================
    // 0. 艺术手写字 (HAND-LETTERED & CALLIGRAPHIC ART WORD STICKERS)
    // =========================================================================
    case 'art-happy-birthday':
      return (
        <svg viewBox="0 0 228 92" overflow="visible" className="w-[144px] h-[58px] block select-none drop-shadow-sm">
          <path d="M26 74 Q114 60 204 72" fill="none" stroke="#F4A261" strokeWidth="2.6" strokeLinecap="round" opacity="0.82" />
          <path d="M48 82 Q116 73 184 80" fill="none" stroke="#E63946" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 4" opacity="0.68" />
          <path d="M24 18 L26.5 11 L29 18 L36 20.5 L29 23 L26.5 30 L24 23 L17 20.5 Z" fill="#F6C952" />
          <path d="M202 22 L204 16 L206 22 L212 24 L206 26 L204 32 L202 26 L196 24 Z" fill="#FF8FA3" />
          <circle cx="190" cy="14" r="2.6" fill="#60A5FA" />
          <text
            x="114"
            y="36"
            textAnchor="middle"
            transform="rotate(-4 114 36)"
            fontSize="28"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', 'Apple Chancery', 'Gabriola', cursive"
            fill="#E63946"
            stroke="#FFFDF8"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Happy
          </text>
          <text
            x="116"
            y="65"
            textAnchor="middle"
            transform="rotate(-3 116 65)"
            fontSize="28"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', 'Apple Chancery', 'Gabriola', cursive"
            fill="#C83E4D"
            stroke="#FFFDF8"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Birthday!
          </text>
        </svg>
      );

    case 'art-make-a-wish':
      return (
        <svg viewBox="0 0 226 70" overflow="visible" className="w-[138px] h-[44px] block select-none drop-shadow-sm">
          <path d="M26 54 Q113 44 200 53" fill="none" stroke="#E9A825" strokeWidth="2.2" strokeLinecap="round" opacity="0.78" />
          <path d="M202 18 L204.5 11 L207 18 L214 20.5 L207 23 L204.5 30 L202 23 L195 20.5 Z" fill="#F6C952" />
          <circle cx="24" cy="22" r="2.8" fill="#FF8FA3" />
          <text
            x="113"
            y="43"
            textAnchor="middle"
            transform="rotate(-3 113 43)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', 'Gabriola', cursive"
            fill="#8F3A47"
            stroke="#FFFDF8"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Make a Wish
          </text>
        </svg>
      );

    case 'art-daily-sweet':
      return (
        <svg viewBox="0 0 220 72" overflow="visible" className="w-[134px] h-[44px] block select-none drop-shadow-sm">
          <path d="M28 55 Q72 48 112 54 T192 52" fill="none" stroke="#C98A63" strokeWidth="2.2" strokeLinecap="round" opacity="0.78" />
          <path d="M192 19 C198 13 206 15 204 23 C197 26 191 22 192 19 Z" fill="#7BB686" stroke="#3B4D3E" strokeWidth="1.3" />
          <text
            x="108"
            y="44"
            textAnchor="middle"
            transform="rotate(-3 108 44)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', 'Segoe Print', cursive"
            fill="#4A392C"
            stroke="#FAF6EE"
            strokeWidth="4.8"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Sweet Days
          </text>
        </svg>
      );

    case 'art-daily-mood':
      return (
        <svg viewBox="0 0 218 70" overflow="visible" className="w-[132px] h-[44px] block select-none drop-shadow-sm">
          <path d="M24 52 C68 59 148 56 194 47" fill="none" stroke="#6B9E78" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
          <circle cx="28" cy="20" r="4.5" fill="#FFD166" />
          <text
            x="110"
            y="42"
            textAnchor="middle"
            transform="rotate(-2.5 110 42)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', 'Segoe Print', cursive"
            fill="#2E4C3E"
            stroke="#FFFDF8"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Good Vibes
          </text>
        </svg>
      );

    case 'art-vivid-yay':
      return (
        <svg viewBox="0 0 206 74" overflow="visible" className="w-[126px] h-[46px] block select-none drop-shadow-sm">
          <path d="M20 17 L23.5 9 L27 17 L35 20.5 L27 24 L23.5 32 L20 24 L12 20.5 Z" fill="#FACC15" stroke="#18181B" strokeWidth="1.3" />
          <circle cx="184" cy="54" r="4.5" fill="#10B981" stroke="#18181B" strokeWidth="1.3" />
          <text
            x="105"
            y="48"
            textAnchor="middle"
            transform="rotate(-5 105 48)"
            fontSize="30"
            fontStyle="italic"
            fontWeight="800"
            fontFamily="'Brush Script MT', 'Segoe Script', 'Bradley Hand', 'Apple Chancery', cursive"
            fill="#1D4ED8"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Oh, Yay!
          </text>
        </svg>
      );

    case 'art-couple-love':
      return (
        <svg viewBox="0 0 230 74" overflow="visible" className="w-[140px] h-[46px] block select-none drop-shadow-sm">
          <path d="M26 55 Q114 44 186 54" fill="none" stroke="#C5A47E" strokeWidth="1.8" strokeLinecap="round" opacity="0.88" />
          <path d="M194 53 C190 50 189 47 191 45.8 C192.4 45 194 46.4 194 46.4 C194 46.4 195.6 45 197 45.8 C199 47 198 50 194 53 Z" fill="#B52B3F" />
          <text
            x="112"
            y="43"
            textAnchor="middle"
            transform="rotate(-2 112 43)"
            fontSize="27"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'French Script MT', 'Segoe Script', Georgia, serif"
            fill="#7D2432"
            stroke="#FAF4EB"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Always Love
          </text>
        </svg>
      );

    case 'art-couple-forever':
      return (
        <svg viewBox="0 0 206 70" overflow="visible" className="w-[126px] h-[44px] block select-none drop-shadow-sm">
          <path d="M32 53 Q103 61 174 52" fill="none" stroke="#D4B28C" strokeWidth="1.8" strokeLinecap="round" />
          <text
            x="103"
            y="43"
            textAnchor="middle"
            transform="rotate(-2 103 43)"
            fontSize="28"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'French Script MT', 'Segoe Script', Georgia, serif"
            fill="#5C262E"
            stroke="#F8F1E7"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            You &amp; Me
          </text>
        </svg>
      );

    case 'art-y2k-dream':
      return (
        <svg viewBox="0 0 214 74" overflow="visible" className="w-[132px] h-[46px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kWordGrad')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
          <path d="M184 15 Q184 26 173 26 Q184 26 184 37 Q184 26 195 26 Q184 26 184 15 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
          <text
            x="102"
            y="49"
            textAnchor="middle"
            transform="rotate(-4 102 49)"
            fontSize="31"
            fontStyle="italic"
            fontWeight="800"
            fontFamily="'Brush Script MT', 'Segoe Script', 'Apple Chancery', Georgia, cursive"
            fill={`url(#${gid('y2kWordGrad')})`}
            stroke="#FFFFFF"
            strokeWidth="5.5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Dreamy
          </text>
          <text
            x="102"
            y="49"
            textAnchor="middle"
            transform="rotate(-4 102 49)"
            fontSize="31"
            fontStyle="italic"
            fontWeight="800"
            fontFamily="'Brush Script MT', 'Segoe Script', 'Apple Chancery', Georgia, cursive"
            fill={`url(#${gid('y2kWordGrad')})`}
            stroke="#1E293B"
            strokeWidth="2.2"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Dreamy
          </text>
        </svg>
      );

    case 'art-film-memories':
      return (
        <svg viewBox="0 0 212 68" overflow="visible" className="w-[130px] h-[42px] block select-none drop-shadow-sm">
          <path d="M28 50 Q106 43 184 49" fill="none" stroke="#C59B52" strokeWidth="1.7" strokeLinecap="round" opacity="0.86" />
          <text
            x="106"
            y="42"
            textAnchor="middle"
            transform="rotate(-2 106 42)"
            fontSize="28"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'Segoe Script', Georgia, serif"
            fill="#5B4433"
            stroke="#F5EFE4"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Memories
          </text>
        </svg>
      );

    case 'art-swiss-issue':
      return (
        <svg viewBox="0 0 186 64" overflow="visible" className="w-[114px] h-[40px] block select-none">
          <path d="M24 48 H162" stroke="#2B2621" strokeWidth="1" opacity="0.45" />
          <text
            x="93"
            y="40"
            textAnchor="middle"
            fontSize="26"
            fontStyle="italic"
            fontWeight="500"
            fontFamily="Georgia, 'Palatino Linotype', 'Snell Roundhand', serif"
            letterSpacing="2.2"
            fill="#2B2621"
            stroke="#FAF8F4"
            strokeWidth="3.8"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Atelier
          </text>
        </svg>
      );

    // =========================================================================
    // 1. 小表情 (EMOJI)
    // =========================================================================
    case 'emo-happy':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="27" fill="#FFE48F" stroke="#2B241D" strokeWidth="2.4" />
          <circle cx="22.5" cy="27" r="2.7" fill="#2B241D" />
          <circle cx="41.5" cy="27" r="2.7" fill="#2B241D" />
          <ellipse cx="17.5" cy="33.5" rx="4" ry="2.2" fill="#F99A8E" opacity="0.7" />
          <ellipse cx="46.5" cy="33.5" rx="4" ry="2.2" fill="#F99A8E" opacity="0.7" />
          <path d="M22 36.5 Q32 45 42 36.5" fill="none" stroke="#2B241D" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'emo-wink':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="27" fill="#FFD9A0" stroke="#2B241D" strokeWidth="2.4" />
          <circle cx="22.5" cy="27.5" r="2.7" fill="#2B241D" />
          <path d="M37.5 27.5 Q42 23.5 46.5 27.5" fill="none" stroke="#2B241D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M23 36.5 Q32 44.5 41 36.5" fill="none" stroke="#2B241D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M51 11 L53 16 L58 18 L53 20 L51 25 L49 20 L44 18 L49 16 Z" fill="#FF6B6B" stroke="#2B241D" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    case 'emo-blush':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="27" fill="#FFF3E0" stroke="#2B241D" strokeWidth="2.4" />
          <path d="M18.5 28 Q22.5 23.5 26.5 28" fill="none" stroke="#2B241D" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M37.5 28 Q41.5 23.5 45.5 28" fill="none" stroke="#2B241D" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="17.5" cy="34.5" r="4.5" fill="#F8A1AD" opacity="0.72" />
          <circle cx="46.5" cy="34.5" r="4.5" fill="#F8A1AD" opacity="0.72" />
          <path d="M28 37 Q32 40.5 36 37" fill="none" stroke="#2B241D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'emo-heart-eyes':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="27" fill="#FFE6B8" stroke="#2B241D" strokeWidth="2.4" />
          <path d="M22 30.5 C17.5 27 16 23 18.8 21.3 C20.6 20.2 22 22 22 22 C22 22 23.4 20.2 25.2 21.3 C28 23 26.5 27 22 30.5 Z" fill="#E63946" />
          <path d="M42 30.5 C37.5 27 36 23 38.8 21.3 C40.6 20.2 42 22 42 22 C42 22 43.4 20.2 45.2 21.3 C48 23 46.5 27 42 30.5 Z" fill="#E63946" />
          <path d="M23 38 Q32 45.5 41 38" fill="none" stroke="#2B241D" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'emo-cool':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="27" fill="#F9E076" stroke="#231F1C" strokeWidth="2.4" />
          <rect x="11.5" y="21.5" width="18.5" height="11.5" rx="3.5" fill="#1F242D" />
          <rect x="34" y="21.5" width="18.5" height="11.5" rx="3.5" fill="#1F242D" />
          <line x1="29.5" y1="26" x2="34.5" y2="26" stroke="#1F242D" strokeWidth="2.8" />
          <line x1="15" y1="24.5" x2="20" y2="24.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          <line x1="37.5" y1="24.5" x2="42.5" y2="24.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          <path d="M24.5 41 Q33 44.5 41 39.5" fill="none" stroke="#231F1C" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'emo-sleepy':
      return (
        <svg viewBox="0 0 68 64" className="w-14 h-12 block select-none drop-shadow-sm">
          <path d="M18 48 H48 C54 48 58 43.5 58 38 C58 33 54 29 49 28.5 C47.5 21.5 41.5 16.5 34 16.5 C26.5 16.5 20.5 21.8 19.5 29 C14.5 29.5 10.5 33.8 10.5 39 C10.5 44 14 48 18 48 Z" fill="#F5F1E8" stroke="#2E2925" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 34 Q27 37 30 34" fill="none" stroke="#2E2925" strokeWidth="2" strokeLinecap="round" />
          <path d="M38 34 Q41 37 44 34" fill="none" stroke="#2E2925" strokeWidth="2" strokeLinecap="round" />
          <circle cx="34" cy="39.5" r="1.8" fill="#2E2925" />
          <text x="48" y="16" fontSize="10" fontWeight="700" fontFamily="monospace" fill="#5D6D8E">Z</text>
          <text x="55" y="10" fontSize="7.5" fontWeight="700" fontFamily="monospace" fill="#8B9BB9">z</text>
        </svg>
      );

    case 'emo-cat':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <path d="M14 27 L16 11 L27 20 Q32 18.5 37 20 L48 11 L50 27 C53 31 54 36 53 41 C51 49.5 42 54 32 54 C22 54 13 49.5 11 41 C10 36 11 31 14 27 Z" fill="#FFFDF8" stroke="#2B241D" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M17.5 22 L18.5 15.5 L24 20 Z" fill="#F6B8C1" />
          <path d="M46.5 22 L45.5 15.5 L40 20 Z" fill="#F6B8C1" />
          <circle cx="24" cy="34" r="2.4" fill="#2B241D" />
          <circle cx="40" cy="34" r="2.4" fill="#2B241D" />
          <path d="M29 39.5 Q32 42 32 38.5 Q32 42 35 39.5" fill="none" stroke="#2B241D" strokeWidth="2" strokeLinecap="round" />
          <line x1="8" y1="36" x2="15" y2="37" stroke="#2B241D" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="8" y1="41" x2="15" y2="40.5" stroke="#2B241D" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="56" y1="36" x2="49" y2="37" stroke="#2B241D" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="56" y1="41" x2="49" y2="40.5" stroke="#2B241D" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'emo-bear':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <circle cx="17" cy="18" r="8.5" fill="#C99B6B" stroke="#2B241D" strokeWidth="2.2" />
          <circle cx="47" cy="18" r="8.5" fill="#C99B6B" stroke="#2B241D" strokeWidth="2.2" />
          <circle cx="17" cy="18" r="4" fill="#E8C7A2" />
          <circle cx="47" cy="18" r="4" fill="#E8C7A2" />
          <circle cx="32" cy="35" r="21.5" fill="#D4A676" stroke="#2B241D" strokeWidth="2.3" />
          <ellipse cx="32" cy="40" rx="8.5" ry="6.5" fill="#F5E3CB" />
          <circle cx="24" cy="32" r="2.3" fill="#2B241D" />
          <circle cx="40" cy="32" r="2.3" fill="#2B241D" />
          <ellipse cx="32" cy="37.5" rx="3" ry="2" fill="#2B241D" />
          <path d="M28.5 41.5 Q32 44.5 35.5 41.5" fill="none" stroke="#2B241D" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    // =========================================================================
    // 2. 日常记录 (DAILY LIFE)
    // =========================================================================
    case 'daily-coffee':
      return (
        <svg viewBox="0 0 68 68" className="w-14 h-14 block select-none drop-shadow-sm">
          <path d="M22 14 Q20 9 23 6" fill="none" stroke="#9C846B" strokeWidth="2" strokeLinecap="round" />
          <path d="M31 13 Q29 8 32 5" fill="none" stroke="#9C846B" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 14 Q38 9 41 6" fill="none" stroke="#9C846B" strokeWidth="2" strokeLinecap="round" />
          <path d="M48 27 H53 C57.5 27 60 30.2 60 34.5 C60 38.8 57.5 42 53 42 H47" fill="none" stroke="#2C251F" strokeWidth="2.4" />
          <path d="M14 22 H49 L45.5 48 C45 52 41.5 55 37.5 55 H25.5 C21.5 55 18 52 17.5 48 Z" fill="#FAF6EE" stroke="#2C251F" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="16.5" y="30" width="30" height="14" rx="2" fill="#D9B791" opacity="0.85" />
          <circle cx="31.5" cy="37" r="3.5" fill="#6F4E37" />
          <ellipse cx="31.5" cy="57.5" rx="20" ry="3.2" fill="#E6DEC8" stroke="#2C251F" strokeWidth="1.8" />
        </svg>
      );

    case 'daily-camera':
      return (
        <svg viewBox="0 0 76 60" className="w-16 h-12 block select-none drop-shadow-sm">
          <rect x="14" y="8" width="14" height="7" rx="2" fill="#D5D2CA" stroke="#232220" strokeWidth="2" />
          <rect x="6" y="14" width="64" height="39" rx="7" fill="#32353B" stroke="#1E1F22" strokeWidth="2.2" />
          <rect x="6" y="14" width="64" height="12" rx="6" fill="#E5E1D8" stroke="#1E1F22" strokeWidth="2" />
          <circle cx="58" cy="20" r="2.6" fill="#E05A47" />
          <circle cx="38" cy="35.5" r="12.5" fill="#D7D9DD" stroke="#1E1F22" strokeWidth="2.2" />
          <circle cx="38" cy="35.5" r="8" fill="#1F2937" />
          <circle cx="35" cy="32.5" r="2.4" fill="#93C5FD" opacity="0.75" />
          <rect x="13" y="29" width="7" height="4" rx="1" fill="#F8FAFC" opacity="0.7" />
        </svg>
      );

    case 'daily-tulip':
      return (
        <svg viewBox="0 0 56 72" className="w-11 h-14 block select-none drop-shadow-sm">
          <path d="M28 36 V65" stroke="#4D7C5B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M28 56 C18 55 13 48 15 41 C21 43 26 48 28 56 Z" fill="#74A57F" stroke="#2B3A2E" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M28 52 C37 51 42 45 40 38 C34 40 30 45 28 52 Z" fill="#63966F" stroke="#2B3A2E" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M16 20 C15 11 22 10 28 18 C34 10 41 11 40 20 C41 30 35 37 28 37 C21 37 15 30 16 20 Z" fill="#F07178" stroke="#2E2523" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M22 18 C24 9 32 9 34 18 C34 28 31 35 28 36 C25 35 22 28 22 18 Z" fill="#F58D93" stroke="#2E2523" strokeWidth="1.8" />
        </svg>
      );

    case 'daily-clover':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 block select-none drop-shadow-sm">
          <path d="M32 34 C33 44 37 53 43 58" fill="none" stroke="#3D6B4A" strokeWidth="2.5" strokeLinecap="round" />
          <g fill="#7BB686" stroke="#27402E" strokeWidth="2" strokeLinejoin="round">
            <path d="M32 32 C22 25 22 11 32 14 C42 11 42 25 32 32 Z" />
            <path d="M32 32 C39 22 53 22 50 32 C53 42 39 42 32 32 Z" />
            <path d="M32 32 C42 39 42 53 32 50 C22 53 22 39 32 32 Z" />
            <path d="M32 32 C25 42 11 42 14 32 C11 22 25 22 32 32 Z" />
          </g>
          <circle cx="32" cy="32" r="2.6" fill="#EAF5EC" />
        </svg>
      );

    case 'daily-cloud-sun':
      return (
        <svg viewBox="0 0 76 58" className="w-16 h-12 block select-none drop-shadow-sm">
          <circle cx="48" cy="22" r="11" fill="#FFD166" stroke="#2B241D" strokeWidth="2" />
          <g stroke="#E9A825" strokeWidth="2" strokeLinecap="round">
            <line x1="48" y1="5" x2="48" y2="8" />
            <line x1="60" y1="10" x2="58" y2="12" />
            <line x1="65" y1="22" x2="62" y2="22" />
            <line x1="36" y1="10" x2="38" y2="12" />
          </g>
          <path d="M18 48 H52 C57.5 48 61.5 44 61.5 39 C61.5 34.2 58 30.5 53.5 30 C52 23.5 46 19 39 19 C32.5 19 27 23.5 25.8 29.8 C21 30.2 17 34 17 39 C17 44 21 48 18 48 Z" fill="#FFFDF8" stroke="#2B241D" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );

    case 'daily-plane':
      return (
        <svg viewBox="0 0 80 56" className="w-16 h-11 block select-none drop-shadow-sm">
          <path d="M8 46 Q20 35 30 39" fill="none" stroke="#7A7267" strokeWidth="1.8" strokeDasharray="3 4" strokeLinecap="round" />
          <path d="M22 27 L69 10 L51 46 L39 34 L22 27 Z" fill="#FAF7F0" stroke="#26231F" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M69 10 L39 34 L38 45 L45 38" fill="#E6DFD1" stroke="#26231F" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'daily-vinyl':
      return (
        <svg viewBox="0 0 64 64" className="w-[52px] h-[52px] block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="27" fill="#1C1D21" stroke="#111214" strokeWidth="2" />
          <circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.22" />
          <circle cx="32" cy="32" r="16" fill="none" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.22" />
          <circle cx="32" cy="32" r="10.5" fill="#D96B52" stroke="#111214" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="2.8" fill="#FAF8F4" />
        </svg>
      );

    case 'daily-croissant':
      return (
        <svg viewBox="0 0 74 52" className="w-16 h-11 block select-none drop-shadow-sm">
          <path d="M12 36 C11 24 22 12 37 12 C52 12 63 24 62 36 C56 41 48 39 45 34 C41 37 33 37 29 34 C26 39 18 41 12 36 Z" fill="#E6A95C" stroke="#3B2718" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M26 15 C24 22 25 29 29 34" fill="none" stroke="#3B2718" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M48 15 C50 22 49 29 45 34" fill="none" stroke="#3B2718" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M34 17 Q37 20 40 17" fill="none" stroke="#FFF4DC" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'daily-paw':
      return (
        <svg viewBox="0 0 60 60" className="w-12 h-12 block select-none drop-shadow-sm">
          <g fill="#7A5B47" stroke="#2D221B" strokeWidth="1.8">
            <ellipse cx="16" cy="24" rx="5.2" ry="6.8" transform="rotate(-18 16 24)" />
            <ellipse cx="26" cy="16" rx="5" ry="6.8" transform="rotate(-6 26 16)" />
            <ellipse cx="37" cy="16" rx="5" ry="6.8" transform="rotate(6 37 16)" />
            <ellipse cx="46" cy="25" rx="5.2" ry="6.8" transform="rotate(20 46 25)" />
            <path d="M19 39 C19 32 25 28 31 28 C37 28 43 32 43 39 C43 45 38 48 34 47 C32 46.5 30 46.5 28 47 C24 48 19 45 19 39 Z" />
          </g>
        </svg>
      );

    case 'daily-clip':
      return (
        <svg viewBox="0 0 42 74" className="w-[34px] h-[60px] block select-none drop-shadow-sm">
          <path
            d="M15 20 V52 C15 58.5 27 58.5 27 52 V16 C27 8.5 11 8.5 11 16 V54 C11 64 31 64 31 54 V24"
            fill="none"
            stroke="#B48A4E"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 20 V52 C15 58.5 27 58.5 27 52 V16 C27 8.5 11 8.5 11 16 V54 C11 64 31 64 31 54 V24"
            fill="none"
            stroke="#EAD1A1"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );

    // =========================================================================
    // 3. 生日派对 (BIRTHDAY PARTY)
    // =========================================================================
    case 'bday-cake':
      return (
        <svg viewBox="0 0 72 72" className="w-[60px] h-[60px] block select-none drop-shadow-sm">
          <path d="M36 9 C38.5 13 38.5 17 36 18.5 C33.5 17 33.5 13 36 9 Z" fill="#FF9F1C" stroke="#2D231C" strokeWidth="1.5" />
          <rect x="33.5" y="19" width="5" height="12" rx="1.5" fill="#FDE68A" stroke="#2D231C" strokeWidth="1.8" />
          <rect x="14" y="31" width="44" height="27" rx="5" fill="#FFF7E8" stroke="#2D231C" strokeWidth="2.2" />
          <path d="M14 37 Q21 43 27 37 Q33 43 39 37 Q45 43 51 37 Q55 41 58 37 V33 C58 31.8 57 31 55.5 31 H16.5 C15 31 14 31.8 14 33 Z" fill="#FF9EAA" stroke="#2D231C" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="24" cy="30" r="3.5" fill="#E63946" stroke="#2D231C" strokeWidth="1.5" />
          <circle cx="48" cy="30" r="3.5" fill="#E63946" stroke="#2D231C" strokeWidth="1.5" />
          <line x1="15" y1="48" x2="57" y2="48" stroke="#F4A261" strokeWidth="2.4" strokeDasharray="4 4" />
          <ellipse cx="36" cy="60.5" rx="26" ry="3.6" fill="#E5DEC9" stroke="#2D231C" strokeWidth="1.8" />
        </svg>
      );

    case 'bday-candle':
      return (
        <svg viewBox="0 0 56 72" className="w-11 h-14 block select-none drop-shadow-sm">
          <path d="M21 10 C24 14.5 24 19 21 21 C18 19 18 14.5 21 10 Z" fill="#FF9F1C" stroke="#2B231D" strokeWidth="1.5" />
          <rect x="17" y="22" width="8" height="38" rx="3" fill="#FFCCD5" stroke="#2B231D" strokeWidth="2" />
          <path d="M17.5 31 L24.5 26 M17.5 41 L24.5 36 M17.5 51 L24.5 46" stroke="#E63946" strokeWidth="2" />
          <path d="M36 16 C38.5 20 38.5 24 36 25.5 C33.5 24 33.5 20 36 16 Z" fill="#FFB703" stroke="#2B231D" strokeWidth="1.5" />
          <rect x="32.5" y="27" width="7.5" height="33" rx="3" fill="#BDE0FE" stroke="#2B231D" strokeWidth="2" />
          <path d="M33 36 L39.5 31 M33 46 L39.5 41 M33 55 L39.5 50" stroke="#3B82F6" strokeWidth="2" />
        </svg>
      );

    case 'bday-balloon':
      return (
        <svg viewBox="0 0 72 78" className="w-[58px] h-[64px] block select-none drop-shadow-sm">
          <path d="M25 46 Q28 60 35 72" fill="none" stroke="#6E655A" strokeWidth="1.5" />
          <path d="M47 44 Q43 58 35 72" fill="none" stroke="#6E655A" strokeWidth="1.5" />
          <path d="M36 42 V72" fill="none" stroke="#6E655A" strokeWidth="1.5" />
          <ellipse cx="23" cy="28" rx="13" ry="16" fill="#FF8FA3" stroke="#2B241D" strokeWidth="2" />
          <ellipse cx="48" cy="27" rx="13" ry="16" fill="#8ECAE6" stroke="#2B241D" strokeWidth="2" />
          <ellipse cx="36" cy="23" rx="13.5" ry="16.5" fill="#FFE066" stroke="#2B241D" strokeWidth="2" />
          <path d="M31 15 Q33 12 36 13" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'bday-gift':
      return (
        <svg viewBox="0 0 68 68" className="w-14 h-14 block select-none drop-shadow-sm">
          <path d="M34 21 C24 10 15 15 21 22 C24 25 31 23 34 21 Z" fill="#E63946" stroke="#2B241D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 21 C44 10 53 15 47 22 C44 25 37 23 34 21 Z" fill="#E63946" stroke="#2B241D" strokeWidth="2" strokeLinejoin="round" />
          <rect x="11" y="21" width="46" height="11" rx="3" fill="#FFF7E6" stroke="#2B241D" strokeWidth="2.1" />
          <rect x="15" y="32" width="38" height="27" rx="3" fill="#FAF0DC" stroke="#2B241D" strokeWidth="2.1" />
          <rect x="30" y="21" width="8" height="38" fill="#E63946" stroke="#2B241D" strokeWidth="1.8" />
        </svg>
      );

    case 'bday-crown':
      return (
        <svg viewBox="0 0 68 50" className="w-14 h-10 block select-none drop-shadow-sm">
          <path d="M10 39 L8 16 L22 26 L34 11 L46 26 L60 16 L58 39 Z" fill="#F6C952" stroke="#2C2318" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="10" y="39" width="48" height="6" rx="2" fill="#E5AE32" stroke="#2C2318" strokeWidth="2" />
          <circle cx="8" cy="14" r="2.6" fill="#FFE699" stroke="#2C2318" strokeWidth="1.5" />
          <circle cx="34" cy="9" r="3" fill="#FFE699" stroke="#2C2318" strokeWidth="1.5" />
          <circle cx="60" cy="14" r="2.6" fill="#FFE699" stroke="#2C2318" strokeWidth="1.5" />
          <circle cx="34" cy="31" r="2.8" fill="#E63946" />
        </svg>
      );

    case 'bday-bow':
      return (
        <svg viewBox="0 0 76 54" className="w-16 h-11 block select-none drop-shadow-sm">
          <path d="M35 28 L20 48 L28 45 L37 31 Z" fill="#E86A82" stroke="#2B2123" strokeWidth="2" strokeLinejoin="round" />
          <path d="M41 28 L56 48 L48 45 L39 31 Z" fill="#E86A82" stroke="#2B2123" strokeWidth="2" strokeLinejoin="round" />
          <path d="M36 25 C24 10 8 15 11 27 C13 36 27 33 36 27 Z" fill="#F28499" stroke="#2B2123" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M40 25 C52 10 68 15 65 27 C63 36 49 33 40 27 Z" fill="#F28499" stroke="#2B2123" strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="38" cy="26" r="5" fill="#E86A82" stroke="#2B2123" strokeWidth="2" />
        </svg>
      );

    case 'bday-confetti':
      return (
        <svg viewBox="0 0 68 68" className="w-14 h-14 block select-none drop-shadow-sm">
          <path d="M12 56 L26 24 L44 42 Z" fill="#F8D25C" stroke="#2B241D" strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="18" y1="43" x2="34" y2="35" stroke="#E63946" strokeWidth="2.5" />
          <path d="M36 22 Q45 14 55 18" fill="none" stroke="#E63946" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 30 Q54 27 59 34" fill="none" stroke="#3B82F6" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="41" cy="11" r="2.8" fill="#10B981" />
          <circle cx="57" cy="25" r="2.5" fill="#F59E0B" />
          <rect x="49" y="10" width="5" height="5" rx="1" transform="rotate(24 51 12)" fill="#EC4899" />
          <path d="M30 14 L32 10 L34 14 L38 16 L34 18 L32 22 L30 18 L26 16 Z" fill="#F59E0B" />
        </svg>
      );

    case 'bday-stamp':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 block select-none opacity-90">
          <circle cx="40" cy="40" r="35" fill="#FFFDF8" fillOpacity="0.88" stroke="#C84648" strokeWidth="2" />
          <circle cx="40" cy="40" r="29" fill="none" stroke="#C84648" strokeWidth="1" strokeDasharray="3 2.5" />
          <text x="40" y="31" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="monospace" fill="#C84648" letterSpacing="1.6">
            HAPPY
          </text>
          <text x="40" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="Georgia, serif" fill="#C84648" letterSpacing="1.2">
            B-DAY
          </text>
          <text x="40" y="57" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#C84648" letterSpacing="2">
            ★ WISH ★
          </text>
        </svg>
      );

    // =========================================================================
    // 4. 情侣纪念 (COUPLE KEEPSAKE)
    // =========================================================================
    case 'couple-hearts':
      return (
        <svg viewBox="0 0 72 64" className="w-[58px] h-[52px] block select-none drop-shadow-sm">
          <path d="M30 50 C14 38 10 27 16 19 C21 13 28 16 30 22 C32 16 39 13 44 19 C50 27 46 38 30 50 Z" fill="#C94A5A" stroke="#3B1A20" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M47 44 C37 36 35 28 39 23 C42 19 46.5 21 47 25 C48.5 21 53 19 56 23 C60 28 57 36 47 44 Z" fill="#F4A8B4" stroke="#3B1A20" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'couple-letter':
      return (
        <svg viewBox="0 0 76 58" className="w-16 h-12 block select-none drop-shadow-sm">
          <rect x="6" y="10" width="64" height="40" rx="4" fill="#FAF4EA" stroke="#3A2B26" strokeWidth="2.1" />
          <path d="M7 12 L38 34 L69 12" fill="none" stroke="#3A2B26" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="38" cy="33" r="7.5" fill="#9E2A3B" stroke="#4A121B" strokeWidth="1.6" />
          <path d="M38 36.2 C35.2 34 34.4 31.8 35.8 30.8 C36.8 30.1 38 31.2 38 31.2 C38 31.2 39.2 30.1 40.2 30.8 C41.6 31.8 40.8 34 38 36.2 Z" fill="#FCE7EA" />
        </svg>
      );

    case 'couple-rose':
      return (
        <svg viewBox="0 0 56 76" className="w-[44px] h-[60px] block select-none drop-shadow-sm">
          <path d="M28 34 C27 48 29 58 27 70" fill="none" stroke="#3F6B4B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M27 52 C19 50 15 44 17 39 C22 41 26 46 27 52 Z" fill="#5D8F69" stroke="#243B2A" strokeWidth="1.7" />
          <path d="M28 56 C36 54 40 49 38 43 C33 45 29 50 28 56 Z" fill="#5D8F69" stroke="#243B2A" strokeWidth="1.7" />
          <circle cx="28" cy="23" r="12.5" fill="#B52B3F" stroke="#3B1218" strokeWidth="2" />
          <path d="M23 23 C23 18 33 18 33 23 C33 28 24 29 22 24 C20 19 28 14 35 19" fill="none" stroke="#FAD2D8" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'couple-rings':
      return (
        <svg viewBox="0 0 76 54" className="w-16 h-11 block select-none drop-shadow-sm">
          <circle cx="29" cy="29" r="15" fill="none" stroke="#D4AF6A" strokeWidth="4.2" />
          <circle cx="29" cy="29" r="15" fill="none" stroke="#FFF4D6" strokeWidth="1.1" />
          <circle cx="47" cy="27" r="15" fill="none" stroke="#C59B52" strokeWidth="4.2" />
          <circle cx="47" cy="27" r="15" fill="none" stroke="#FFF4D6" strokeWidth="1.1" />
          <polygon points="47,7 51,12 47,16 43,12" fill="#E0F2FE" stroke="#5B6E82" strokeWidth="1.4" />
        </svg>
      );

    case 'couple-calendar':
      return (
        <svg viewBox="0 0 66 66" className="w-[52px] h-[52px] block select-none drop-shadow-sm">
          <rect x="8" y="13" width="50" height="45" rx="5" fill="#FFFDF9" stroke="#2F2622" strokeWidth="2.1" />
          <path d="M8 25 H58 V18 C58 15.2 55.8 13 53 13 H13 C10.2 13 8 15.2 8 18 Z" fill="#7D2E3B" stroke="#2F2622" strokeWidth="2" />
          <line x1="21" y1="8" x2="21" y2="17" stroke="#2F2622" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="45" y1="8" x2="45" y2="17" stroke="#2F2622" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="33" cy="41" r="10.5" fill="none" stroke="#C83E4D" strokeWidth="2" strokeDasharray="48 8" />
          <path d="M33 46 C28.5 42.5 27.5 39 29.8 37.4 C31.4 36.3 33 38 33 38 C33 38 34.6 36.3 36.2 37.4 C38.5 39 37.5 42.5 33 46 Z" fill="#C83E4D" />
        </svg>
      );

    case 'couple-ribbon':
      return (
        <svg viewBox="0 0 80 54" className="w-16 h-11 block select-none drop-shadow-sm">
          <path d="M38 25 C28 11 10 14 14 25 C17 33 30 30 38 26 Z" fill="#E8D8C3" stroke="#4D3D2F" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M42 25 C52 11 70 14 66 25 C63 33 50 30 42 26 Z" fill="#E8D8C3" stroke="#4D3D2F" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M37 28 C33 36 27 42 20 46" fill="none" stroke="#4D3D2F" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M43 28 C47 36 53 42 60 46" fill="none" stroke="#4D3D2F" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="40" cy="25.5" rx="4.5" ry="3.8" fill="#D4BE9E" stroke="#4D3D2F" strokeWidth="1.8" />
        </svg>
      );

    // =========================================================================
    // 5. 千禧复古 (Y2K MILLENNIUM)
    // =========================================================================
    case 'y2k-chrome-star':
      return (
        <svg viewBox="0 0 64 64" className="w-[52px] h-[52px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kChromeGrad')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="32%" stopColor="#C4D0E2" />
              <stop offset="56%" stopColor="#F8FAFC" />
              <stop offset="82%" stopColor="#7C8BA1" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>
          <path
            d="M32 4 C33 23 41 31 60 32 C41 33 33 41 32 60 C31 41 23 33 4 32 C23 31 31 23 32 4 Z"
            fill={`url(#${gid('y2kChromeGrad')})`}
            stroke="#334155"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="51" cy="14" r="2.2" fill="#93C5FD" />
          <circle cx="14" cy="49" r="1.8" fill="#C4B5FD" />
        </svg>
      );

    case 'y2k-pixel-heart':
      return (
        <svg viewBox="0 0 64 58" className="w-12 h-11 block select-none drop-shadow-sm">
          <g fill="#FF3B81" stroke="#1E1B24" strokeWidth="1.4">
            <rect x="14" y="10" width="12" height="6" />
            <rect x="38" y="10" width="12" height="6" />
            <rect x="8" y="16" width="24" height="6" />
            <rect x="32" y="16" width="24" height="6" />
            <rect x="8" y="22" width="48" height="8" />
            <rect x="14" y="30" width="36" height="6" />
            <rect x="20" y="36" width="24" height="6" />
            <rect x="26" y="42" width="12" height="6" />
          </g>
          <rect x="14" y="16" width="6" height="6" fill="#FFD1E4" />
        </svg>
      );

    case 'y2k-cd':
      return (
        <svg viewBox="0 0 64 64" className="w-[52px] h-[52px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kCdGrad')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E0E7FF" />
              <stop offset="28%" stopColor="#FBCFE8" />
              <stop offset="52%" stopColor="#BAE6FD" />
              <stop offset="78%" stopColor="#DDD6FE" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="27" fill={`url(#${gid('y2kCdGrad')})`} stroke="#475569" strokeWidth="1.8" />
          <path d="M32 32 L12 15 A26 26 0 0 1 28 6 Z" fill="#FFFFFF" opacity="0.55" />
          <path d="M32 32 L52 49 A26 26 0 0 1 36 58 Z" fill="#FFFFFF" opacity="0.45" />
          <circle cx="32" cy="32" r="10" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="4.8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.3" />
        </svg>
      );

    case 'y2k-butterfly':
      return (
        <svg viewBox="0 0 72 60" className="w-[58px] h-[48px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kWing')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="55%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
          <path d="M36 28 C25 8 7 11 10 25 C12 34 25 35 36 31 Z" fill={`url(#${gid('y2kWing')})`} stroke="#1E1B4B" strokeWidth="2" />
          <path d="M36 28 C47 8 65 11 62 25 C60 34 47 35 36 31 Z" fill={`url(#${gid('y2kWing')})`} stroke="#1E1B4B" strokeWidth="2" />
          <path d="M36 31 C24 33 14 42 20 49 C26 54 34 45 36 35 Z" fill="#93C5FD" stroke="#1E1B4B" strokeWidth="1.9" />
          <path d="M36 31 C48 33 58 42 52 49 C46 54 38 45 36 35 Z" fill="#93C5FD" stroke="#1E1B4B" strokeWidth="1.9" />
          <ellipse cx="36" cy="32" rx="2.5" ry="11" fill="#1E1B4B" />
          <path d="M35 22 Q31 14 27 13 M37 22 Q41 14 45 13" fill="none" stroke="#1E1B4B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'y2k-window':
      return (
        <svg viewBox="0 0 88 58" className="w-[72px] h-[48px] block select-none drop-shadow-sm">
          <rect x="4" y="5" width="78" height="48" rx="4" fill="#F1F5F9" stroke="#1E293B" strokeWidth="2" />
          <rect x="4" y="5" width="78" height="14" rx="3" fill="#3B82F6" stroke="#1E293B" strokeWidth="2" />
          <circle cx="13" cy="12" r="2.2" fill="#FDE047" />
          <circle cx="20" cy="12" r="2.2" fill="#86EFAC" />
          <circle cx="27" cy="12" r="2.2" fill="#FDA4AF" />
          <text x="43" y="39" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="#1E293B">
            ♥ OK! ♥
          </text>
        </svg>
      );

    case 'y2k-sparkle':
      return (
        <svg viewBox="0 0 68 64" className="w-[56px] h-[52px] block select-none drop-shadow-sm">
          <path d="M26 8 Q26 28 8 28 Q26 28 26 48 Q26 28 44 28 Q26 28 26 8 Z" fill="#2563EB" stroke="#1E1B4B" strokeWidth="1.5" />
          <path d="M50 18 Q50 30 39 30 Q50 30 50 42 Q50 30 61 30 Q50 30 50 18 Z" fill="#60A5FA" stroke="#1E1B4B" strokeWidth="1.3" />
          <path d="M44 42 Q44 49 37 49 Q44 49 44 56 Q44 49 51 49 Q44 49 44 42 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );

    // =========================================================================
    // 6. 精装刊物 (EDITORIAL & TAPES)
    // =========================================================================
    case 'tape-cream':
      return (
        <div
          className="w-24 h-6 select-none"
          style={{
            background: 'rgba(235, 228, 212, 0.74)',
            boxShadow: '0 2px 5px rgba(0,0,0,0.08)',
            clipPath: 'polygon(3% 0%, 97% 2%, 100% 25%, 96% 52%, 99% 82%, 95% 100%, 4% 98%, 0% 72%, 3% 44%, 1% 16%)'
          }}
        />
      );

    case 'tape-smoke':
      return (
        <div
          className="w-24 h-6 select-none"
          style={{
            background: 'rgba(32, 34, 38, 0.52)',
            boxShadow: '0 2px 5px rgba(0,0,0,0.14)',
            clipPath: 'polygon(2% 4%, 98% 0%, 96% 32%, 100% 62%, 97% 96%, 3% 100%, 0% 68%, 2% 36%)'
          }}
        />
      );

    case 'tape-check':
      return (
        <div
          className="w-24 h-6 select-none"
          style={{
            backgroundColor: 'rgba(246, 241, 232, 0.82)',
            backgroundImage:
              'linear-gradient(90deg, rgba(168, 126, 98, 0.28) 50%, transparent 50%), linear-gradient(rgba(168, 126, 98, 0.24) 50%, transparent 50%)',
            backgroundSize: '10px 10px',
            boxShadow: '0 2px 5px rgba(0,0,0,0.08)',
            clipPath: 'polygon(2% 2%, 98% 0%, 96% 34%, 100% 68%, 97% 100%, 3% 98%, 0% 62%, 2% 28%)'
          }}
        />
      );

    case 'chrome-seal':
      return (
        <div className="sticker-silver-foil w-14 h-14 rounded-full border border-zinc-500/45 flex flex-col items-center justify-center text-zinc-900 select-none">
          <div className="w-12 h-12 rounded-full border border-zinc-800/35 border-dashed flex flex-col items-center justify-center leading-tight">
            <span className="f-mono text-[5.5px] tracking-[0.2em] opacity-75">ARCHIVE</span>
            <span className="f-sans text-[9px] font-black tracking-[0.12em]">ED.01</span>
            <span className="f-mono text-[5.5px] tracking-[0.16em] opacity-70">2026</span>
          </div>
        </div>
      );

    case 'crosshair':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 block select-none">
          <g stroke="#18181b" strokeWidth="1.1" fill="none" opacity="0.82">
            <circle cx="24" cy="24" r="12" />
            <circle cx="24" cy="24" r="3" />
            <line x1="24" y1="2" x2="24" y2="46" />
            <line x1="2" y1="24" x2="46" y2="24" />
          </g>
        </svg>
      );

    case 'star-minimal':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 block select-none">
          <path
            d="M24 3 Q24 24 3 24 Q24 24 24 45 Q24 24 45 24 Q24 24 24 3 Z"
            fill="#18181b"
            opacity="0.85"
          />
        </svg>
      );

    // =========================================================================
    // 7. EXTRA EXPRESSIVE LETTERING, BIRTHDAY & THEMED DECORATIONS
    // =========================================================================
    case 'art-celebrate':
      return (
        <svg viewBox="0 0 240 76" overflow="visible" className="w-[146px] h-[48px] block select-none drop-shadow-sm">
          <path d="M18 56 Q120 42 222 54" fill="none" stroke="#FF6B6B" strokeWidth="2.4" strokeLinecap="round" opacity="0.82" />
          <path d="M36 63 Q122 53 204 61" fill="none" stroke="#F6C952" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="5 4" />
          <path d="M22 20 L25 12 L28 20 L36 23 L28 26 L25 34 L22 26 L14 23 Z" fill="#FACC15" />
          <circle cx="216" cy="20" r="3.2" fill="#60A5FA" />
          <circle cx="206" cy="14" r="2.2" fill="#FF8FA3" />
          <text
            x="120"
            y="44"
            textAnchor="middle"
            transform="rotate(-3 120 44)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', 'Apple Chancery', cursive"
            fill="#D93848"
            stroke="#FFFDF8"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Let&apos;s Celebrate!
          </text>
        </svg>
      );

    case 'art-best-day':
      return (
        <svg viewBox="0 0 232 74" overflow="visible" className="w-[140px] h-[46px] block select-none drop-shadow-sm">
          <path d="M26 56 Q116 46 206 54" fill="none" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          <path d="M204 18 L206.5 11 L209 18 L216 20.5 L209 23 L206.5 30 L204 23 L197 20.5 Z" fill="#F59E0B" />
          <circle cx="24" cy="24" r="3" fill="#10B981" />
          <text
            x="114"
            y="45"
            textAnchor="middle"
            transform="rotate(-3.5 114 45)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Segoe Script', 'Apple Chancery', cursive"
            fill="#1D4ED8"
            stroke="#FFFDF8"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Best Day Ever
          </text>
        </svg>
      );

    case 'art-hello-sun':
      return (
        <svg viewBox="0 0 236 74" overflow="visible" className="w-[142px] h-[46px] block select-none drop-shadow-sm">
          <circle cx="28" cy="26" r="7" fill="#FDE047" stroke="#D97706" strokeWidth="1.4" />
          <path d="M28 13 V16 M28 36 V39 M15 26 H18 M38 26 H41" stroke="#D97706" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M44 55 Q128 62 212 50" fill="none" stroke="#E8A87C" strokeWidth="2.2" strokeLinecap="round" />
          <text
            x="126"
            y="44"
            textAnchor="middle"
            transform="rotate(-2.5 126 44)"
            fontSize="25"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive"
            fill="#9A3412"
            stroke="#FFFDF8"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Hello Sunshine
          </text>
        </svg>
      );

    case 'art-my-favorite':
      return (
        <svg viewBox="0 0 220 72" overflow="visible" className="w-[134px] h-[44px] block select-none drop-shadow-sm">
          <path d="M28 54 Q110 46 184 53" fill="none" stroke="#C5A47E" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M194 28 C189 24 188 20 191 18.5 C193 17.5 194 19.5 194 19.5 C194 19.5 195 17.5 197 18.5 C200 20 199 24 194 28 Z" fill="#B52B3F" />
          <text
            x="108"
            y="44"
            textAnchor="middle"
            transform="rotate(-2 108 44)"
            fontSize="27"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'Segoe Script', Georgia, serif"
            fill="#6E2330"
            stroke="#FAF4EB"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            My Favorite
          </text>
        </svg>
      );

    case 'art-digital-luv':
      return (
        <svg viewBox="0 0 218 68" overflow="visible" className="w-[132px] h-[42px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('digLuvGrad')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
          <rect x="8" y="10" width="202" height="46" rx="23" fill="#0F172A" stroke={`url(#${gid('digLuvGrad')})`} strokeWidth="2.4" />
          <text
            x="109"
            y="40"
            textAnchor="middle"
            fontSize="18"
            fontWeight="800"
            letterSpacing="3"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fill={`url(#${gid('digLuvGrad')})`}
          >
            DIGITAL ♥ 2K
          </text>
        </svg>
      );

    case 'art-collected':
      return (
        <svg viewBox="0 0 220 66" overflow="visible" className="w-[134px] h-[40px] block select-none">
          <line x1="20" y1="50" x2="200" y2="50" stroke="#18181B" strokeWidth="1" opacity="0.45" />
          <text
            x="110"
            y="38"
            textAnchor="middle"
            fontSize="24"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="Georgia, 'Palatino Linotype', serif"
            fill="#18181B"
            stroke="#FAF9F5"
            strokeWidth="4"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Collected
          </text>
          <text x="110" y="61" textAnchor="middle" fontSize="7.5" letterSpacing="3.2" fontFamily="ui-monospace, monospace" fill="#52525B">
            ARCHIVE PLATES
          </text>
        </svg>
      );

    case 'bday-garland':
      return (
        <svg viewBox="0 0 180 62" overflow="visible" className="w-[136px] h-[46px] block select-none drop-shadow-sm">
          <path d="M6 12 Q90 36 174 12" fill="none" stroke="#524A40" strokeWidth="1.6" strokeLinecap="round" />
          <polygon points="20,16 42,21 28,42" fill="#FF6B6B" stroke="#2D2620" strokeWidth="1.2" />
          <polygon points="48,22 72,26 57,48" fill="#FACC15" stroke="#2D2620" strokeWidth="1.2" />
          <polygon points="78,26 102,26 90,50" fill="#60A5FA" stroke="#2D2620" strokeWidth="1.2" />
          <polygon points="108,26 132,22 123,48" fill="#F472B6" stroke="#2D2620" strokeWidth="1.2" />
          <polygon points="138,21 160,16 152,42" fill="#34D399" stroke="#2D2620" strokeWidth="1.2" />
        </svg>
      );

    case 'bday-champagne':
      return (
        <svg viewBox="0 0 72 72" className="w-[58px] h-[58px] block select-none drop-shadow-sm">
          <g stroke="#3A3128" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M18 22 L28 18 L34 38 C35 42 32 45 28 45 C24 45 21 42 22 38 Z" fill="#FDE68A" />
            <line x1="29" y1="45" x2="32" y2="59" />
            <line x1="25" y1="59" x2="38" y2="58" strokeLinecap="round" />
            <path d="M54 22 L44 18 L38 38 C37 42 40 45 44 45 C48 45 51 42 50 38 Z" fill="#FCD34D" />
            <line x1="43" y1="45" x2="40" y2="59" />
            <line x1="34" y1="58" x2="47" y2="59" strokeLinecap="round" />
          </g>
          <path d="M36 7 V13 M29 10 L32 14 M43 10 L40 14" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="36" cy="20" r="2" fill="#FFFDF8" />
        </svg>
      );

    case 'bday-starburst':
      return (
        <svg viewBox="0 0 72 72" className="w-[56px] h-[56px] block select-none drop-shadow-sm">
          <path
            d="M36 6 L41 25 L60 18 L47 34 L65 44 L45 45 L49 65 L35 50 L21 63 L26 44 L7 41 L24 32 L14 15 L31 24 Z"
            fill="#FDE047"
            stroke="#18181B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="36" r="8" fill="#FF6B6B" stroke="#18181B" strokeWidth="1.4" />
          <circle cx="14" cy="54" r="3" fill="#60A5FA" />
          <circle cx="60" cy="14" r="3" fill="#34D399" />
        </svg>
      );

    case 'daily-daisy':
      return (
        <svg viewBox="0 0 68 68" className="w-[54px] h-[54px] block select-none drop-shadow-sm">
          <g fill="#FFFDF8" stroke="#4A3F35" strokeWidth="1.4">
            <ellipse cx="34" cy="16" rx="7" ry="11" />
            <ellipse cx="34" cy="52" rx="7" ry="11" />
            <ellipse cx="16" cy="34" rx="11" ry="7" />
            <ellipse cx="52" cy="34" rx="11" ry="7" />
            <ellipse cx="21" cy="21" rx="7" ry="10" transform="rotate(-45 21 21)" />
            <ellipse cx="47" cy="47" rx="7" ry="10" transform="rotate(-45 47 47)" />
            <ellipse cx="47" cy="21" rx="7" ry="10" transform="rotate(45 47 21)" />
            <ellipse cx="21" cy="47" rx="7" ry="10" transform="rotate(45 21 47)" />
          </g>
          <circle cx="34" cy="34" r="9.5" fill="#FACC15" stroke="#4A3F35" strokeWidth="1.4" />
        </svg>
      );

    case 'daily-doodle-ribbon':
      return (
        <svg viewBox="0 0 110 44" overflow="visible" className="w-[82px] h-[34px] block select-none">
          <path
            d="M8 28 C22 10 38 10 50 24 C62 38 78 36 102 14"
            fill="none"
            stroke="#D97B66"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M12 33 C26 15 42 15 54 29 C66 42 82 40 104 19"
            fill="none"
            stroke="#4A3F35"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'daily-pushpin':
      return (
        <svg viewBox="0 0 56 56" className="w-[44px] h-[44px] block select-none drop-shadow-sm">
          <ellipse cx="30" cy="46" rx="8" ry="3" fill="rgba(24,24,27,0.18)" />
          <line x1="28" y1="30" x2="28" y2="46" stroke="#71717A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="28" cy="22" r="11" fill="#D94E41" stroke="#3F221F" strokeWidth="1.5" />
          <circle cx="24" cy="18" r="3.2" fill="#FCA5A5" opacity="0.8" />
        </svg>
      );

    case 'couple-wax-seal':
      return (
        <svg viewBox="0 0 68 68" className="w-[54px] h-[54px] block select-none drop-shadow-sm">
          <defs>
            <radialGradient id={gid('waxGrad')} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#B83B4B" />
              <stop offset="100%" stopColor="#5C1822" />
            </radialGradient>
          </defs>
          <path
            d="M34 6 C46 5 57 12 60 24 C64 36 58 51 47 58 C36 64 20 62 12 52 C4 42 6 24 14 15 C20 8 27 7 34 6 Z"
            fill={`url(#${gid('waxGrad')})`}
            stroke="#421018"
            strokeWidth="1.3"
          />
          <circle cx="34" cy="34" r="18" fill="none" stroke="#F6EFE7" strokeWidth="1" opacity="0.45" />
          <path
            d="M34 43 C27 37 24 33 26.5 29.5 C28.5 27 32 28.2 34 31 C36 28.2 39.5 27 41.5 29.5 C44 33 41 37 34 43 Z"
            fill="#F6EFE7"
            opacity="0.88"
          />
        </svg>
      );

    case 'couple-sprig':
      return (
        <svg viewBox="0 0 92 72" overflow="visible" className="w-[74px] h-[58px] block select-none">
          <path d="M12 60 Q44 38 78 14" fill="none" stroke="#C5A47E" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M30 47 C26 36 33 30 40 38 C37 44 33 46 30 47 Z" fill="#D4B896" opacity="0.85" />
          <path d="M46 35 C54 38 62 34 56 26 C50 28 47 31 46 35 Z" fill="#C5A47E" opacity="0.85" />
          <path d="M58 27 C55 17 62 12 68 20 C65 24 61 26 58 27 Z" fill="#E3CBB0" opacity="0.9" />
          <circle cx="78" cy="14" r="3" fill="#B52B3F" />
          <circle cx="40" cy="48" r="2.2" fill="#E6D2BC" />
        </svg>
      );

    case 'y2k-chrome-heart':
      return (
        <svg viewBox="0 0 68 64" className="w-[54px] h-[52px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('chromeHeartG')} x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="32%" stopColor="#CBD5E1" />
              <stop offset="56%" stopColor="#F8FAFC" />
              <stop offset="82%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>
          <path
            d="M34 56 C16 44 8 33 11 21 C13.5 11 24 9 34 19 C44 9 54.5 11 57 21 C60 33 52 44 34 56 Z"
            fill={`url(#${gid('chromeHeartG')})`}
            stroke="#334155"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M18 22 C19 17 24 16 28 19" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
        </svg>
      );

    case 'y2k-holo-badge':
      return (
        <svg viewBox="0 0 116 44" className="w-[92px] h-[36px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('holoBadgeG')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="40%" stopColor="#DDD6FE" />
              <stop offset="75%" stopColor="#FBCFE8" />
              <stop offset="100%" stopColor="#A7F3D0" />
            </linearGradient>
          </defs>
          <rect x="2" y="4" width="112" height="36" rx="18" fill={`url(#${gid('holoBadgeG')})`} stroke="#1E293B" strokeWidth="1.5" />
          <text x="58" y="26" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="2" fontFamily="ui-monospace, monospace" fill="#0F172A">
            ✦ CCD // 00
          </text>
        </svg>
      );

    case 'film-date-stamp':
      return (
        <div className="bg-[#121316]/90 border border-[#f0a848]/45 px-2.5 py-1 text-[#ff9f38] f-mono text-[9.5px] font-bold tracking-[0.22em] shadow-sm select-none whitespace-nowrap">
          &apos;26 05 18
        </div>
      );

    case 'swiss-bracket':
      return (
        <div className="border-x border-zinc-900/70 bg-[#faf9f5]/85 px-2.5 py-0.5 text-zinc-900 f-mono text-[8.5px] tracking-[0.2em] select-none whitespace-nowrap">
          FIG. 01
        </div>
      );

    // =========================================================================
    // 8. EXPANDED THEME-EXCLUSIVE WORD-ART & HIGH-CRAFT SVG STICKERS (57 NEW)
    // =========================================================================

    // --- 8A. SWISS EDITORIAL EXCLUSIVE (3 word-art + 9 architectural/print) ---
    case 'art-swiss-monograph':
      return (
        <svg viewBox="0 0 226 68" overflow="visible" className="w-[138px] h-[42px] block select-none">
          <line x1="20" y1="50" x2="206" y2="50" stroke="#18181B" strokeWidth="1" opacity="0.5" />
          <circle cx="24" cy="22" r="2.2" fill="#C9352B" />
          <text
            x="114"
            y="40"
            textAnchor="middle"
            fontSize="25"
            fontStyle="italic"
            fontWeight="600"
            letterSpacing="1.6"
            fontFamily="Georgia, 'Palatino Linotype', serif"
            fill="#18181B"
            stroke="#FAF9F5"
            strokeWidth="4"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Monograph
          </text>
          <text x="114" y="62" textAnchor="middle" fontSize="7" letterSpacing="3.4" fontFamily="ui-monospace, monospace" fill="#52525B">
            NO. 04 · EDITION
          </text>
        </svg>
      );

    case 'art-swiss-quiet':
      return (
        <svg viewBox="0 0 220 66" overflow="visible" className="w-[134px] h-[40px] block select-none">
          <path d="M18 18 H34 M186 18 H202 M18 50 H202" stroke="#27272A" strokeWidth="0.9" opacity="0.45" />
          <text
            x="110"
            y="40"
            textAnchor="middle"
            fontSize="24"
            fontStyle="italic"
            fontWeight="500"
            letterSpacing="1.4"
            fontFamily="Georgia, 'Times New Roman', serif"
            fill="#18181B"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Quiet Study
          </text>
        </svg>
      );

    case 'art-swiss-volume':
      return (
        <svg viewBox="0 0 208 66" overflow="visible" className="w-[126px] h-[40px] block select-none">
          <rect x="16" y="10" width="176" height="44" fill="#FAF9F5" fillOpacity="0.82" stroke="#18181B" strokeWidth="1" />
          <line x1="22" y1="16" x2="34" y2="16" stroke="#18181B" strokeWidth="1.2" />
          <line x1="174" y1="48" x2="186" y2="48" stroke="#18181B" strokeWidth="1.2" />
          <text
            x="104"
            y="39"
            textAnchor="middle"
            fontSize="22"
            fontStyle="italic"
            fontWeight="600"
            letterSpacing="2.2"
            fontFamily="Georgia, 'Palatino Linotype', serif"
            fill="#18181B"
          >
            Volume IV
          </text>
        </svg>
      );

    case 'swiss-grid-cube':
      return (
        <svg viewBox="0 0 64 64" className="w-[50px] h-[50px] block select-none">
          <g fill="none" stroke="#18181B" strokeWidth="1.35" strokeLinejoin="round">
            <polygon points="32,8 54,20 32,32 10,20" fill="#FAF9F5" fillOpacity="0.9" />
            <polygon points="10,20 32,32 32,56 10,44" fill="#EFECE4" fillOpacity="0.9" />
            <polygon points="54,20 32,32 32,56 54,44" fill="#DCD6CA" fillOpacity="0.9" />
            <line x1="21" y1="14" x2="43" y2="26" strokeOpacity="0.4" />
            <line x1="43" y1="14" x2="21" y2="26" strokeOpacity="0.4" />
            <line x1="10" y1="32" x2="32" y2="44" strokeOpacity="0.45" />
            <line x1="54" y1="32" x2="32" y2="44" strokeOpacity="0.45" />
          </g>
        </svg>
      );

    case 'swiss-compass-arc':
      return (
        <svg viewBox="0 0 72 56" className="w-[58px] h-[44px] block select-none">
          <path d="M10 46 A26 26 0 0 1 62 46" fill="#FAF9F5" fillOpacity="0.72" stroke="#18181B" strokeWidth="1.3" />
          <path d="M18 46 A18 18 0 0 1 54 46" fill="none" stroke="#18181B" strokeWidth="0.9" strokeDasharray="3 2.5" opacity="0.65" />
          <line x1="6" y1="46" x2="66" y2="46" stroke="#18181B" strokeWidth="1.3" />
          <line x1="36" y1="46" x2="36" y2="14" stroke="#18181B" strokeWidth="1" opacity="0.65" />
          <line x1="36" y1="46" x2="53" y2="26" stroke="#C9352B" strokeWidth="1.3" />
          <circle cx="36" cy="46" r="2.6" fill="#18181B" />
        </svg>
      );

    case 'swiss-crop-corner':
      return (
        <svg viewBox="0 0 60 60" className="w-[48px] h-[48px] block select-none">
          <g stroke="#18181B" strokeWidth="1.4" fill="none">
            <path d="M8 22 V8 H22" />
            <path d="M38 8 H52 V22" />
            <path d="M8 38 V52 H22" />
            <path d="M52 38 V52 H38" />
          </g>
          <rect x="20" y="20" width="20" height="20" fill="#FAF9F5" fillOpacity="0.85" stroke="#18181B" strokeWidth="1" />
          <circle cx="30" cy="30" r="3" fill="#18181B" />
        </svg>
      );

    case 'swiss-color-bar':
      return (
        <svg viewBox="0 0 112 34" className="w-[88px] h-[28px] block select-none">
          <rect x="2" y="3" width="108" height="28" fill="#FAF9F5" stroke="#18181B" strokeWidth="1.1" />
          <rect x="7" y="8" width="14" height="18" fill="#18181B" />
          <rect x="24" y="8" width="14" height="18" fill="#52525B" />
          <rect x="41" y="8" width="14" height="18" fill="#A1A1AA" />
          <rect x="58" y="8" width="14" height="18" fill="#DCD6CA" />
          <rect x="75" y="8" width="14" height="18" fill="#EFECE4" stroke="#18181B" strokeWidth="0.6" />
          <circle cx="99" cy="17" r="4.5" fill="#C9352B" />
        </svg>
      );

    case 'swiss-column-icon':
      return (
        <svg viewBox="0 0 56 72" className="w-[44px] h-[56px] block select-none">
          <rect x="8" y="6" width="40" height="60" fill="#FAF9F5" fillOpacity="0.88" stroke="#18181B" strokeWidth="1.3" />
          <path d="M16 58 V30 A12 12 0 0 1 40 30 V58" fill="#EFECE4" stroke="#18181B" strokeWidth="1.2" />
          <line x1="22" y1="30" x2="22" y2="58" stroke="#18181B" strokeWidth="0.8" opacity="0.45" />
          <line x1="28" y1="22" x2="28" y2="58" stroke="#18181B" strokeWidth="0.8" opacity="0.45" />
          <line x1="34" y1="30" x2="34" y2="58" stroke="#18181B" strokeWidth="0.8" opacity="0.45" />
          <line x1="12" y1="58" x2="44" y2="58" stroke="#18181B" strokeWidth="1.3" />
        </svg>
      );

    case 'swiss-index-dot':
      return (
        <svg viewBox="0 0 64 64" className="w-[50px] h-[50px] block select-none">
          <circle cx="32" cy="32" r="27" fill="#FAF9F5" fillOpacity="0.92" stroke="#18181B" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="21" fill="none" stroke="#18181B" strokeWidth="0.7" opacity="0.55" />
          <line x1="14" y1="32" x2="50" y2="32" stroke="#18181B" strokeWidth="0.8" opacity="0.5" />
          <text x="32" y="27" textAnchor="middle" fontSize="7.5" fontFamily="ui-monospace, monospace" letterSpacing="1.6" fill="#52525B">
            PLATE
          </text>
          <text x="32" y="45" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="Georgia, serif" fill="#18181B">
            04
          </text>
        </svg>
      );

    case 'swiss-ruler-tick':
      return (
        <svg viewBox="0 0 128 32" className="w-[96px] h-[24px] block select-none">
          <rect x="2" y="4" width="124" height="24" fill="#FAF9F5" fillOpacity="0.88" stroke="#18181B" strokeWidth="1.1" />
          <g stroke="#18181B" strokeWidth="1">
            <line x1="12" y1="4" x2="12" y2="15" />
            <line x1="20" y1="4" x2="20" y2="11" />
            <line x1="28" y1="4" x2="28" y2="11" />
            <line x1="36" y1="4" x2="36" y2="15" />
            <line x1="44" y1="4" x2="44" y2="11" />
            <line x1="52" y1="4" x2="52" y2="11" />
            <line x1="60" y1="4" x2="60" y2="17" />
            <line x1="68" y1="4" x2="68" y2="11" />
            <line x1="76" y1="4" x2="76" y2="11" />
            <line x1="84" y1="4" x2="84" y2="15" />
            <line x1="92" y1="4" x2="92" y2="11" />
            <line x1="100" y1="4" x2="100" y2="11" />
            <line x1="108" y1="4" x2="108" y2="15" />
            <line x1="116" y1="4" x2="116" y2="11" />
          </g>
          <text x="64" y="24" textAnchor="middle" fontSize="6.5" letterSpacing="2.4" fontFamily="ui-monospace, monospace" fill="#52525B">
            MM // SCALE 1:10
          </text>
        </svg>
      );

    case 'swiss-tape-vellum':
      return (
        <svg viewBox="0 0 120 34" className="w-[94px] h-[26px] block select-none">
          <defs>
            <linearGradient id={gid('swissVellumG')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
              <stop offset="50%" stopColor="#F3F1EC" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#E6E2D8" stopOpacity="0.64" />
            </linearGradient>
          </defs>
          <polygon
            points="4,4 116,2 119,16 115,30 3,31 0,17"
            fill={`url(#${gid('swissVellumG')})`}
            stroke="#18181B"
            strokeOpacity="0.24"
            strokeWidth="0.9"
          />
          <line x1="14" y1="17" x2="106" y2="17" stroke="#18181B" strokeOpacity="0.22" strokeWidth="0.8" strokeDasharray="4 4" />
        </svg>
      );

    case 'swiss-balance-orb':
      return (
        <svg viewBox="0 0 64 64" className="w-[50px] h-[50px] block select-none">
          <circle cx="32" cy="32" r="24" fill="none" stroke="#18181B" strokeWidth="1.2" />
          <path d="M32 8 A24 24 0 0 1 32 56 Z" fill="#18181B" fillOpacity="0.88" />
          <circle cx="22" cy="32" r="6.5" fill="#FAF9F5" stroke="#18181B" strokeWidth="1.2" />
          <circle cx="42" cy="24" r="3.5" fill="#FAF9F5" />
        </svg>
      );

    // --- 8B. VIVID POP EXCLUSIVE (4 word-art + 9 graphic pop stickers) ---
    case 'art-vivid-boom':
      return (
        <svg viewBox="0 0 220 76" overflow="visible" className="w-[136px] h-[48px] block select-none drop-shadow-sm">
          <path d="M22 22 L25 13 L28 22 L37 25 L28 28 L25 37 L22 28 L13 25 Z" fill="#FACC15" stroke="#18181B" strokeWidth="1.4" />
          <circle cx="196" cy="20" r="4.5" fill="#E63946" stroke="#18181B" strokeWidth="1.4" />
          <text
            x="113"
            y="51"
            textAnchor="middle"
            transform="rotate(-4 113 51)"
            fontSize="29"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="'Arial Black', Impact, 'Trebuchet MS', sans-serif"
            fill="#18181B"
          >
            POP! POP!
          </text>
          <text
            x="110"
            y="48"
            textAnchor="middle"
            transform="rotate(-4 110 48)"
            fontSize="29"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="'Arial Black', Impact, 'Trebuchet MS', sans-serif"
            fill="#E63946"
            stroke="#FFFFFF"
            strokeWidth="5.5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            POP! POP!
          </text>
        </svg>
      );

    case 'art-vivid-vibe':
      return (
        <svg viewBox="0 0 220 74" overflow="visible" className="w-[134px] h-[46px] block select-none drop-shadow-sm">
          <path d="M26 57 Q110 48 194 55" fill="none" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" />
          <text
            x="110"
            y="46"
            textAnchor="middle"
            transform="rotate(-3 110 46)"
            fontSize="28"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="'Trebuchet MS', 'Arial Black', sans-serif"
            fill="#2563EB"
            stroke="#FFFDF8"
            strokeWidth="5.8"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            SO GOOD!
          </text>
        </svg>
      );

    case 'art-vivid-sunny':
      return (
        <svg viewBox="0 0 236 74" overflow="visible" className="w-[144px] h-[46px] block select-none drop-shadow-sm">
          <rect x="14" y="12" width="208" height="46" rx="8" fill="#FACC15" stroke="#18181B" strokeWidth="2.4" transform="rotate(-2 118 35)" />
          <text
            x="118"
            y="43"
            textAnchor="middle"
            transform="rotate(-2 118 43)"
            fontSize="21"
            fontWeight="900"
            letterSpacing="1.6"
            fontFamily="'Arial Black', 'Trebuchet MS', sans-serif"
            fill="#18181B"
          >
            WILD &amp; FREE
          </text>
        </svg>
      );

    case 'art-vivid-groovy':
      return (
        <svg viewBox="0 0 226 74" overflow="visible" className="w-[138px] h-[46px] block select-none drop-shadow-sm">
          <circle cx="24" cy="24" r="5" fill="#FACC15" stroke="#18181B" strokeWidth="1.5" />
          <circle cx="204" cy="48" r="4" fill="#2563EB" stroke="#18181B" strokeWidth="1.4" />
          <text
            x="114"
            y="47"
            textAnchor="middle"
            transform="rotate(-4 114 47)"
            fontSize="26"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="'Brush Script MT', 'Segoe Script', 'Trebuchet MS', cursive"
            fill="#059669"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Hey There!
          </text>
        </svg>
      );

    case 'pop-lightning':
      return (
        <svg viewBox="0 0 60 72" className="w-[48px] h-[58px] block select-none drop-shadow-sm">
          <polygon
            points="36,6 12,38 28,38 22,66 49,31 33,31"
            fill="#FACC15"
            stroke="#18181B"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <line x1="33" y1="16" x2="22" y2="31" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'pop-rainbow-arc':
      return (
        <svg viewBox="0 0 84 54" className="w-[68px] h-[44px] block select-none drop-shadow-sm">
          <path d="M10 46 A32 32 0 0 1 74 46" fill="none" stroke="#18181B" strokeWidth="14" strokeLinecap="round" />
          <path d="M10 46 A32 32 0 0 1 74 46" fill="none" stroke="#E63946" strokeWidth="10" strokeLinecap="round" />
          <path d="M17 46 A25 25 0 0 1 67 46" fill="none" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" />
          <path d="M24 46 A18 18 0 0 1 60 46" fill="none" stroke="#10B981" strokeWidth="6" strokeLinecap="round" />
          <path d="M31 46 A11 11 0 0 1 53 46" fill="none" stroke="#2563EB" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );

    case 'pop-megaphone':
      return (
        <svg viewBox="0 0 76 64" className="w-[62px] h-[52px] block select-none drop-shadow-sm">
          <path d="M12 28 L48 12 V46 L12 36 Z" fill="#2563EB" stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="8" y="26" width="8" height="12" rx="2" fill="#FACC15" stroke="#18181B" strokeWidth="2" />
          <path d="M18 37 L23 52 H16 L12 37 Z" fill="#E63946" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="48" cy="29" rx="5" ry="17" fill="#FACC15" stroke="#18181B" strokeWidth="2.1" />
          <path d="M58 18 L66 13 M60 29 H69 M58 40 L66 45" stroke="#E63946" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'pop-checker-heart':
      return (
        <svg viewBox="0 0 68 64" className="w-[54px] h-[50px] block select-none drop-shadow-sm">
          <defs>
            <clipPath id={gid('popHeartClip')}>
              <path d="M34 56 C15 44 8 33 11 21 C14 11 25 10 34 20 C43 10 54 11 57 21 C60 33 53 44 34 56 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${gid('popHeartClip')})`}>
            <rect x="6" y="8" width="56" height="50" fill="#FACC15" />
            <g fill="#18181B">
              <rect x="6" y="8" width="14" height="12" />
              <rect x="34" y="8" width="14" height="12" />
              <rect x="20" y="20" width="14" height="12" />
              <rect x="48" y="20" width="14" height="12" />
              <rect x="6" y="32" width="14" height="12" />
              <rect x="34" y="32" width="14" height="12" />
              <rect x="20" y="44" width="14" height="14" />
            </g>
          </g>
          <path
            d="M34 56 C15 44 8 33 11 21 C14 11 25 10 34 20 C43 10 54 11 57 21 C60 33 53 44 34 56 Z"
            fill="none"
            stroke="#18181B"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'pop-boom-burst':
      return (
        <svg viewBox="0 0 84 64" className="w-[68px] h-[52px] block select-none drop-shadow-sm">
          <polygon
            points="42,4 50,18 68,10 62,26 80,32 63,40 70,55 51,48 42,60 33,48 14,55 21,40 4,32 22,26 16,10 34,18"
            fill="#E63946"
            stroke="#18181B"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <text x="42" y="37" textAnchor="middle" fontSize="14" fontWeight="900" fontFamily="'Arial Black', sans-serif" fill="#FACC15" stroke="#18181B" strokeWidth="1">
            POW!
          </text>
        </svg>
      );

    case 'pop-roller-skate':
      return (
        <svg viewBox="0 0 72 68" className="w-[58px] h-[54px] block select-none drop-shadow-sm">
          <path d="M18 12 H37 V31 C45 31 56 34 58 44 H14 V16 C14 13.8 15.8 12 18 12 Z" fill="#FF5A5F" stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 44 H58 V49 H14 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <line x1="25" y1="20" x2="33" y2="20" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="25" y1="26" x2="33" y2="26" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="22" cy="56" r="6" fill="#2563EB" stroke="#18181B" strokeWidth="2" />
          <circle cx="48" cy="56" r="6" fill="#10B981" stroke="#18181B" strokeWidth="2" />
          <circle cx="22" cy="56" r="2" fill="#FFFFFF" />
          <circle cx="48" cy="56" r="2" fill="#FFFFFF" />
        </svg>
      );

    case 'pop-sunglasses':
      return (
        <svg viewBox="0 0 88 44" className="w-[70px] h-[36px] block select-none drop-shadow-sm">
          <path d="M6 14 L38 16 C39 28 31 36 21 36 C11 36 6 27 6 14 Z" fill="#2563EB" stroke="#18181B" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M82 14 L50 16 C49 28 57 36 67 36 C77 36 82 27 82 14 Z" fill="#2563EB" stroke="#18181B" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M38 20 Q44 16 50 20" fill="none" stroke="#18181B" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="14" y1="20" x2="22" y2="20" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="58" y1="20" x2="66" y2="20" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'pop-soda-can':
      return (
        <svg viewBox="0 0 56 72" className="w-[46px] h-[58px] block select-none drop-shadow-sm">
          <rect x="12" y="14" width="32" height="48" rx="6" fill="#10B981" stroke="#18181B" strokeWidth="2.2" />
          <rect x="14" y="9" width="28" height="7" rx="3" fill="#E2E8F0" stroke="#18181B" strokeWidth="2" />
          <path d="M12 28 H44 V46 H12 Z" fill="#FACC15" stroke="#18181B" strokeWidth="1.8" />
          <text x="28" y="41" textAnchor="middle" fontSize="11" fontWeight="900" fontFamily="'Arial Black', sans-serif" fill="#E63946">
            POP
          </text>
          <circle cx="44" cy="9" r="2.6" fill="#60A5FA" />
          <circle cx="49" cy="15" r="2" fill="#FACC15" />
        </svg>
      );

    case 'pop-peace-badge':
      return (
        <svg viewBox="0 0 64 64" className="w-[52px] h-[52px] block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="26" fill="#10B981" stroke="#18181B" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="19" fill="#FFF6CC" stroke="#18181B" strokeWidth="1.8" />
          <path d="M32 13 V51 M32 32 L18 45 M32 32 L46 45" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    // --- 8C. HANDDRAWN JOURNAL EXCLUSIVE (2 extra cozy word-art) ---
    case 'art-journal-slow':
      return (
        <svg viewBox="0 0 234 72" overflow="visible" className="w-[140px] h-[44px] block select-none drop-shadow-sm">
          <path d="M24 55 Q116 47 208 55" fill="none" stroke="#D97B66" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
          <path d="M26 24 C22 17 29 12 34 18 C32 23 28 24 26 24 Z" fill="#74A57F" stroke="#3B4D3E" strokeWidth="1.2" />
          <text
            x="118"
            y="44"
            textAnchor="middle"
            transform="rotate(-2.5 118 44)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive"
            fill="#5C4433"
            stroke="#FAF6EE"
            strokeWidth="4.8"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Slow Morning
          </text>
        </svg>
      );

    case 'art-journal-cozy':
      return (
        <svg viewBox="0 0 216 70" overflow="visible" className="w-[130px] h-[42px] block select-none drop-shadow-sm">
          <path d="M30 53 Q108 60 186 50" fill="none" stroke="#E6A95C" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />
          <circle cx="192" cy="22" r="4" fill="#F07178" opacity="0.85" />
          <text
            x="108"
            y="43"
            textAnchor="middle"
            transform="rotate(-2 108 43)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive"
            fill="#4A392C"
            stroke="#FFFDF8"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Little Joys
          </text>
        </svg>
      );

    // --- 8D. Y2K MILLENNIUM EXCLUSIVE (3 word-art + 5 chrome/cyber motifs) ---
    case 'art-y2k-cyber':
      return (
        <svg viewBox="0 0 228 74" overflow="visible" className="w-[138px] h-[46px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kCyberG')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#93C5FD" />
              <stop offset="70%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <ellipse cx="114" cy="40" rx="96" ry="18" fill="none" stroke="#60A5FA" strokeWidth="1.6" transform="rotate(-7 114 40)" opacity="0.78" />
          <text
            x="114"
            y="47"
            textAnchor="middle"
            transform="rotate(-3 114 47)"
            fontSize="24"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="2.4"
            fontFamily="'Arial Black', ui-sans-serif, sans-serif"
            fill={`url(#${gid('y2kCyberG')})`}
            stroke="#1E293B"
            strokeWidth="3.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            CYBER POP
          </text>
        </svg>
      );

    case 'art-y2k-angel':
      return (
        <svg viewBox="0 0 226 72" overflow="visible" className="w-[136px] h-[44px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kAngelG')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <path d="M22 22 L25 14 L28 22 L36 25 L28 28 L25 36 L22 28 L14 25 Z" fill="#93C5FD" />
          <text
            x="118"
            y="46"
            textAnchor="middle"
            transform="rotate(-3.5 118 46)"
            fontSize="27"
            fontStyle="italic"
            fontWeight="800"
            fontFamily="'Brush Script MT', 'Segoe Script', 'Apple Chancery', cursive"
            fill={`url(#${gid('y2kAngelG')})`}
            stroke="#FFFFFF"
            strokeWidth="5.2"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            2000s Vibe
          </text>
        </svg>
      );

    case 'art-y2k-glitch':
      return (
        <svg viewBox="0 0 228 66" overflow="visible" className="w-[138px] h-[40px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kGlitchG')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="50%" stopColor="#DDD6FE" />
              <stop offset="100%" stopColor="#FBCFE8" />
            </linearGradient>
          </defs>
          <rect x="8" y="10" width="212" height="44" rx="8" fill={`url(#${gid('y2kGlitchG')})`} stroke="#1E293B" strokeWidth="2" />
          <text x="114" y="38" textAnchor="middle" fontSize="15" fontWeight="900" letterSpacing="2.4" fontFamily="ui-monospace, monospace" fill="#1E1B4B">
            ✦ SUPERSTAR ✦
          </text>
        </svg>
      );

    case 'y2k-flip-phone':
      return (
        <svg viewBox="0 0 56 76" className="w-[46px] h-[62px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kPhoneG')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <line x1="40" y1="6" x2="40" y2="16" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="12" y="14" width="32" height="28" rx="6" fill={`url(#${gid('y2kPhoneG')})`} stroke="#1E293B" strokeWidth="1.9" />
          <rect x="17" y="19" width="22" height="17" rx="3" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.4" />
          <text x="28" y="31" textAnchor="middle" fontSize="8" fontWeight="800" fontFamily="monospace" fill="#FFFFFF">♥</text>
          <rect x="12" y="42" width="32" height="28" rx="6" fill={`url(#${gid('y2kPhoneG')})`} stroke="#1E293B" strokeWidth="1.9" />
          <g fill="#475569">
            <circle cx="20" cy="51" r="2" />
            <circle cx="28" cy="51" r="2" />
            <circle cx="36" cy="51" r="2" />
            <circle cx="20" cy="58" r="2" />
            <circle cx="28" cy="58" r="2" />
            <circle cx="36" cy="58" r="2" />
            <circle cx="28" cy="64" r="2" />
          </g>
        </svg>
      );

    case 'y2k-planet-orbit':
      return (
        <svg viewBox="0 0 80 58" className="w-[64px] h-[46px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kOrbitG')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#93C5FD" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="29" r="15" fill={`url(#${gid('y2kOrbitG')})`} stroke="#1E293B" strokeWidth="1.8" />
          <ellipse cx="40" cy="29" rx="34" ry="11" fill="none" stroke="#E2E8F0" strokeWidth="4.2" transform="rotate(-18 40 29)" />
          <ellipse cx="40" cy="29" rx="34" ry="11" fill="none" stroke="#1E293B" strokeWidth="1.6" transform="rotate(-18 40 29)" />
          <circle cx="67" cy="19" r="3" fill="#F472B6" stroke="#1E293B" strokeWidth="1.2" />
        </svg>
      );

    case 'y2k-cursor-arrow':
      return (
        <svg viewBox="0 0 60 64" className="w-[48px] h-[52px] block select-none drop-shadow-sm">
          <polygon points="14,8 14,48 25,38 33,54 41,50 33,34 48,34" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M46 10 Q46 17 39 17 Q46 17 46 24 Q46 17 53 17 Q46 17 46 10 Z" fill="#60A5FA" stroke="#1E293B" strokeWidth="1.1" />
        </svg>
      );

    case 'y2k-headphones':
      return (
        <svg viewBox="0 0 68 64" className="w-[54px] h-[50px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('y2kHeadG')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <path d="M14 36 V30 A20 20 0 0 1 54 30 V36" fill="none" stroke="#334155" strokeWidth="4.8" strokeLinecap="round" />
          <path d="M14 36 V30 A20 20 0 0 1 54 30 V36" fill="none" stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="8" y="32" width="12" height="22" rx="6" fill={`url(#${gid('y2kHeadG')})`} stroke="#1E293B" strokeWidth="1.8" />
          <rect x="48" y="32" width="12" height="22" rx="6" fill={`url(#${gid('y2kHeadG')})`} stroke="#1E293B" strokeWidth="1.8" />
          <rect x="17" y="35" width="4" height="16" rx="2" fill="#60A5FA" />
          <rect x="47" y="35" width="4" height="16" rx="2" fill="#60A5FA" />
        </svg>
      );

    case 'y2k-battery-bar':
      return (
        <svg viewBox="0 0 80 42" className="w-[64px] h-[34px] block select-none drop-shadow-sm">
          <rect x="4" y="8" width="64" height="26" rx="5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="68" y="15" width="7" height="12" rx="2" fill="#CBD5E1" />
          <rect x="10" y="13" width="14" height="16" rx="2" fill="#38BDF8" />
          <rect x="28" y="13" width="14" height="16" rx="2" fill="#818CF8" />
          <rect x="46" y="13" width="16" height="16" rx="2" fill="#F472B6" />
        </svg>
      );

    // --- 8E. COUPLES KEEPSAKE EXCLUSIVE (2 word-art + 5 romantic keepsakes) ---
    case 'art-couple-destiny':
      return (
        <svg viewBox="0 0 218 70" overflow="visible" className="w-[132px] h-[42px] block select-none drop-shadow-sm">
          <path d="M26 53 Q109 45 192 53" fill="none" stroke="#C5A47E" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="109" cy="54" r="2.4" fill="#9E2A3B" />
          <text
            x="109"
            y="43"
            textAnchor="middle"
            transform="rotate(-2 109 43)"
            fontSize="27"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'French Script MT', Georgia, serif"
            fill="#6E2330"
            stroke="#FAF4EB"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Forever Us
          </text>
        </svg>
      );

    case 'art-couple-beloved':
      return (
        <svg viewBox="0 0 226 70" overflow="visible" className="w-[136px] h-[42px] block select-none drop-shadow-sm">
          <path d="M24 52 Q113 60 202 50" fill="none" stroke="#D4B28C" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M28 24 L30 19 L32 24 L37 26 L32 28 L30 33 L28 28 L23 26 Z" fill="#C5A47E" />
          <text
            x="116"
            y="43"
            textAnchor="middle"
            transform="rotate(-1.5 116 43)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'Segoe Script', Georgia, serif"
            fill="#5C262E"
            stroke="#F6EFE7"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            My Dearest
          </text>
        </svg>
      );

    case 'couple-wine-glasses':
      return (
        <svg viewBox="0 0 74 72" className="w-[58px] h-[56px] block select-none drop-shadow-sm">
          <g stroke="#4A252B" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M16 18 L31 15 L33 31 C33 38 28 42 23 42 C18 42 14 38 15 31 Z" fill="#FAF4EA" />
            <path d="M16 29 H32 C32 37 27.5 41 23 41 C18.5 41 15.5 36.5 16 29 Z" fill="#9E2A3B" />
            <line x1="24" y1="42" x2="26" y2="59" />
            <line x1="18" y1="59" x2="34" y2="58" strokeLinecap="round" />
            <path d="M58 18 L43 15 L41 31 C41 38 46 42 51 42 C56 42 60 38 59 31 Z" fill="#FAF4EA" />
            <path d="M42 29 H58 C58.5 36.5 55.5 41 51 41 C46.5 41 42 37 42 29 Z" fill="#8C2232" />
            <line x1="50" y1="42" x2="48" y2="59" />
            <line x1="40" y1="58" x2="56" y2="59" strokeLinecap="round" />
          </g>
          <path d="M37 8 L38.5 12 L42.5 13.5 L38.5 15 L37 19 L35.5 15 L31.5 13.5 L35.5 12 Z" fill="#C5A47E" />
        </svg>
      );

    case 'couple-ticket-cinema':
      return (
        <svg viewBox="0 0 112 52" className="w-[84px] h-[40px] block select-none drop-shadow-sm">
          <path
            d="M8 6 H104 V18 A7 7 0 0 0 104 34 V46 H8 V34 A7 7 0 0 0 8 18 Z"
            fill="#FAF4EA"
            stroke="#5C262E"
            strokeWidth="1.7"
          />
          <rect x="14" y="11" width="84" height="30" fill="none" stroke="#C5A47E" strokeWidth="1" strokeDasharray="3 2" />
          <text x="56" y="24" textAnchor="middle" fontSize="7.5" fontWeight="700" letterSpacing="2" fontFamily="ui-monospace, monospace" fill="#5C262E">
            ADMIT TWO
          </text>
          <text x="56" y="36" textAnchor="middle" fontSize="8" fontStyle="italic" fontFamily="Georgia, serif" fill="#9E2A3B">
            Cinema Keepsake
          </text>
        </svg>
      );

    case 'couple-swan-pair':
      return (
        <svg viewBox="0 0 80 60" className="w-[64px] h-[48px] block select-none drop-shadow-sm">
          <path
            d="M40 24 C36 12 22 10 22 21 C22 29 31 33 34 42 H14 C14 48 24 52 38 50"
            fill="#FAF4EA"
            stroke="#5C262E"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M40 24 C44 12 58 10 58 21 C58 29 49 33 46 42 H66 C66 48 56 52 42 50"
            fill="#FAF4EA"
            stroke="#5C262E"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M22 54 Q40 50 58 54" fill="none" stroke="#C5A47E" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'couple-locket':
      return (
        <svg viewBox="0 0 60 72" className="w-[48px] h-[58px] block select-none drop-shadow-sm">
          <defs>
            <linearGradient id={gid('coupleLocketG')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5E6CA" />
              <stop offset="50%" stopColor="#D4AF6A" />
              <stop offset="100%" stopColor="#A67C3E" />
            </linearGradient>
          </defs>
          <path d="M22 8 Q30 22 38 8" fill="none" stroke="#C5A47E" strokeWidth="1.6" strokeDasharray="2 2" />
          <circle cx="30" cy="20" r="3.5" fill="none" stroke="#A67C3E" strokeWidth="1.8" />
          <path
            d="M30 62 C15 51 10 41 13 31 C15.5 23 24 22 30 29 C36 22 44.5 23 47 31 C50 41 45 51 30 62 Z"
            fill={`url(#${gid('coupleLocketG')})`}
            stroke="#5C3D1E"
            strokeWidth="1.8"
          />
          <circle cx="30" cy="40" r="4.5" fill="#FFFDF8" stroke="#A67C3E" strokeWidth="1.2" />
        </svg>
      );

    case 'couple-pearl-bow':
      return (
        <svg viewBox="0 0 80 56" className="w-[64px] h-[44px] block select-none drop-shadow-sm">
          <path d="M38 24 C26 11 10 15 14 25 C17 32 30 30 38 25 Z" fill="#F6EFE7" stroke="#7D2E3B" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M42 24 C54 11 70 15 66 25 C63 32 50 30 42 25 Z" fill="#F6EFE7" stroke="#7D2E3B" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M37 27 Q31 38 23 47" fill="none" stroke="#7D2E3B" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M43 27 Q49 38 57 47" fill="none" stroke="#7D2E3B" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="40" cy="25" r="5" fill="#FFFDF9" stroke="#C5A47E" strokeWidth="1.8" />
          <circle cx="29" cy="40" r="2.2" fill="#FFFDF9" stroke="#C5A47E" strokeWidth="1" />
          <circle cx="51" cy="40" r="2.2" fill="#FFFDF9" stroke="#C5A47E" strokeWidth="1" />
        </svg>
      );

    // --- 8F. ANALOG FILM EXCLUSIVE (4 word-art + 8 documentary 35mm motifs) ---
    case 'art-film-grain':
      return (
        <svg viewBox="0 0 226 70" overflow="visible" className="w-[136px] h-[42px] block select-none drop-shadow-sm">
          <path d="M24 52 H202" stroke="#D99B4E" strokeWidth="2" strokeDasharray="6 4" opacity="0.82" />
          <text
            x="113"
            y="43"
            textAnchor="middle"
            transform="rotate(-2 113 43)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'Segoe Script', Georgia, serif"
            fill="#4A3828"
            stroke="#F5EFE4"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Analog Days
          </text>
        </svg>
      );

    case 'art-film-still':
      return (
        <svg viewBox="0 0 218 66" overflow="visible" className="w-[132px] h-[40px] block select-none drop-shadow-sm">
          <circle cx="24" cy="34" r="3.2" fill="#D97B34" />
          <line x1="36" y1="50" x2="196" y2="50" stroke="#8C6E4E" strokeWidth="1.4" opacity="0.7" />
          <text
            x="116"
            y="41"
            textAnchor="middle"
            fontSize="25"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="Georgia, 'Palatino Linotype', serif"
            fill="#3B2E23"
            stroke="#F3ECE0"
            strokeWidth="4.4"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Still Frame
          </text>
        </svg>
      );

    case 'art-film-wander':
      return (
        <svg viewBox="0 0 226 70" overflow="visible" className="w-[136px] h-[42px] block select-none drop-shadow-sm">
          <path d="M24 54 Q86 46 132 54 T202 48" fill="none" stroke="#C59B52" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
          <text
            x="113"
            y="43"
            textAnchor="middle"
            transform="rotate(-2 113 43)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', Georgia, serif"
            fill="#5B4433"
            stroke="#FAF4E8"
            strokeWidth="4.6"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            On The Road
          </text>
        </svg>
      );

    case 'art-film-archive':
      return (
        <svg viewBox="0 0 220 66" overflow="visible" className="w-[132px] h-[40px] block select-none drop-shadow-sm">
          <rect x="14" y="10" width="192" height="44" rx="4" fill="#1C1D21" stroke="#E8B866" strokeWidth="1.6" />
          <text x="110" y="37" textAnchor="middle" fontSize="14" fontWeight="700" letterSpacing="2.8" fontFamily="ui-monospace, monospace" fill="#F0D28A">
            ▸ FILM ROLL 35
          </text>
        </svg>
      );

    case 'film-canister':
      return (
        <svg viewBox="0 0 60 72" className="w-[48px] h-[58px] block select-none drop-shadow-sm">
          <rect x="22" y="6" width="16" height="8" rx="2" fill="#2B2C30" stroke="#141518" strokeWidth="1.8" />
          <rect x="12" y="14" width="36" height="48" rx="4" fill="#E8B866" stroke="#1E1B18" strokeWidth="2.1" />
          <rect x="12" y="14" width="36" height="10" rx="2" fill="#2B2C30" stroke="#1E1B18" strokeWidth="1.8" />
          <rect x="12" y="54" width="36" height="8" rx="2" fill="#2B2C30" stroke="#1E1B18" strokeWidth="1.8" />
          <rect x="46" y="26" width="10" height="22" rx="1" fill="#3B2E23" stroke="#1E1B18" strokeWidth="1.6" />
          <text x="30" y="40" textAnchor="middle" fontSize="9.5" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#1E1B18">
            400
          </text>
          <text x="30" y="49" textAnchor="middle" fontSize="6.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#5B4433">
            35MM
          </text>
        </svg>
      );

    case 'film-strip-mini':
      return (
        <svg viewBox="0 0 116 48" className="w-[86px] h-[36px] block select-none drop-shadow-sm">
          <rect x="4" y="5" width="108" height="38" rx="2" fill="#1C1D21" stroke="#3F3F46" strokeWidth="1.4" />
          <g fill="#E6DDD0">
            <rect x="10" y="8" width="6" height="4" rx="0.8" />
            <rect x="24" y="8" width="6" height="4" rx="0.8" />
            <rect x="38" y="8" width="6" height="4" rx="0.8" />
            <rect x="52" y="8" width="6" height="4" rx="0.8" />
            <rect x="66" y="8" width="6" height="4" rx="0.8" />
            <rect x="80" y="8" width="6" height="4" rx="0.8" />
            <rect x="94" y="8" width="6" height="4" rx="0.8" />
            <rect x="10" y="36" width="6" height="4" rx="0.8" />
            <rect x="24" y="36" width="6" height="4" rx="0.8" />
            <rect x="38" y="36" width="6" height="4" rx="0.8" />
            <rect x="52" y="36" width="6" height="4" rx="0.8" />
            <rect x="66" y="36" width="6" height="4" rx="0.8" />
            <rect x="80" y="36" width="6" height="4" rx="0.8" />
            <rect x="94" y="36" width="6" height="4" rx="0.8" />
          </g>
          <rect x="12" y="15" width="26" height="18" fill="#5B4B3F" />
          <rect x="45" y="15" width="26" height="18" fill="#8C6E4E" />
          <rect x="78" y="15" width="26" height="18" fill="#4A3F35" />
        </svg>
      );

    case 'film-exposure-dial':
      return (
        <svg viewBox="0 0 64 64" className="w-[52px] h-[52px] block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="26" fill="#232428" stroke="#141518" strokeWidth="2" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="#D9B982" strokeWidth="1.2" strokeDasharray="2 3" />
          <circle cx="32" cy="32" r="11" fill="#32353B" stroke="#D9B982" strokeWidth="1.2" />
          <line x1="32" y1="32" x2="32" y2="15" stroke="#FF9F38" strokeWidth="2.2" strokeLinecap="round" />
          <text x="32" y="48" textAnchor="middle" fontSize="6.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#F0D28A">
            1/500
          </text>
        </svg>
      );

    case 'film-viewfinder':
      return (
        <svg viewBox="0 0 76 58" className="w-[62px] h-[46px] block select-none">
          <g stroke="#5B4433" strokeWidth="1.8" fill="none">
            <path d="M8 20 V8 H22" />
            <path d="M54 8 H68 V20" />
            <path d="M8 38 V50 H22" />
            <path d="M68 38 V50 H54" />
          </g>
          <circle cx="38" cy="29" r="11" fill="none" stroke="#D97B34" strokeWidth="1.4" />
          <line x1="27" y1="29" x2="49" y2="29" stroke="#D97B34" strokeWidth="1.2" />
          <circle cx="38" cy="29" r="2" fill="#D97B34" />
        </svg>
      );

    case 'film-cassette':
      return (
        <svg viewBox="0 0 84 54" className="w-[66px] h-[44px] block select-none drop-shadow-sm">
          <rect x="6" y="6" width="72" height="42" rx="5" fill="#3B2E23" stroke="#1C1917" strokeWidth="2" />
          <rect x="13" y="12" width="58" height="22" rx="2" fill="#EFE4D2" stroke="#1C1917" strokeWidth="1.4" />
          <line x1="13" y1="18" x2="71" y2="18" stroke="#D97B34" strokeWidth="2.4" />
          <circle cx="29" cy="26" r="5" fill="#2B2520" stroke="#1C1917" strokeWidth="1.2" />
          <circle cx="55" cy="26" r="5" fill="#2B2520" stroke="#1C1917" strokeWidth="1.2" />
          <circle cx="29" cy="26" r="1.8" fill="#FAF4E8" />
          <circle cx="55" cy="26" r="1.8" fill="#FAF4E8" />
          <polygon points="22,48 26,38 58,38 62,48" fill="#2B2520" stroke="#1C1917" strokeWidth="1.5" />
        </svg>
      );

    case 'film-postmark':
      return (
        <svg viewBox="0 0 78 78" className="w-[62px] h-[62px] block select-none opacity-90">
          <circle cx="39" cy="39" r="33" fill="#FAF4E8" fillOpacity="0.82" stroke="#6B4F3B" strokeWidth="1.8" />
          <circle cx="39" cy="39" r="26" fill="none" stroke="#6B4F3B" strokeWidth="0.9" strokeDasharray="3 2.5" />
          <line x1="13" y1="32" x2="65" y2="32" stroke="#6B4F3B" strokeWidth="1" />
          <line x1="13" y1="46" x2="65" y2="46" stroke="#6B4F3B" strokeWidth="1" />
          <text x="39" y="27" textAnchor="middle" fontSize="6.5" fontWeight="700" letterSpacing="1.6" fontFamily="ui-monospace, monospace" fill="#6B4F3B">
            DISPATCH
          </text>
          <text x="39" y="42" textAnchor="middle" fontSize="8.5" fontWeight="800" letterSpacing="1.4" fontFamily="ui-monospace, monospace" fill="#5B4433">
            35MM AIR
          </text>
          <text x="39" y="56" textAnchor="middle" fontSize="6.5" letterSpacing="1.6" fontFamily="ui-monospace, monospace" fill="#6B4F3B">
            ARCHIVE
          </text>
        </svg>
      );

    case 'film-loupe-tag':
      return (
        <svg viewBox="0 0 112 40" className="w-[84px] h-[32px] block select-none drop-shadow-sm">
          <rect x="3" y="4" width="106" height="32" rx="3" fill="#1C1D21" stroke="#D9B982" strokeWidth="1.4" />
          <line x1="3" y1="10" x2="109" y2="10" stroke="#D9B982" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
          <line x1="3" y1="30" x2="109" y2="30" stroke="#D9B982" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
          <text x="56" y="23.5" textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.8" fontFamily="ui-monospace, monospace" fill="#F0D28A">
            ISO 400 · 36EXP
          </text>
        </svg>
      );

    case 'film-compass-rose':
      return (
        <svg viewBox="0 0 64 64" className="w-[52px] h-[52px] block select-none drop-shadow-sm">
          <circle cx="32" cy="32" r="25" fill="#F5EFE4" fillOpacity="0.88" stroke="#5B4433" strokeWidth="1.6" />
          <polygon points="32,10 37,32 32,28 27,32" fill="#C94A38" stroke="#3B2E23" strokeWidth="1.1" />
          <polygon points="32,54 37,32 32,36 27,32" fill="#5B4433" stroke="#3B2E23" strokeWidth="1.1" />
          <polygon points="10,32 32,27 28,32 32,37" fill="#D9B982" stroke="#3B2E23" strokeWidth="1" />
          <polygon points="54,32 32,27 36,32 32,37" fill="#D9B982" stroke="#3B2E23" strokeWidth="1" />
          <circle cx="32" cy="32" r="2.8" fill="#FAF4E8" stroke="#3B2E23" strokeWidth="1.2" />
        </svg>
      );

    // --- 8G. BIRTHDAY PARTY EXCLUSIVE (1 extra word-art + 2 festive motifs) ---
    case 'art-bday-cheers':
      return (
        <svg viewBox="0 0 228 74" overflow="visible" className="w-[138px] h-[46px] block select-none drop-shadow-sm">
          <path d="M22 55 Q114 45 206 54" fill="none" stroke="#F6C952" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="24" r="3.2" fill="#FF8FA3" />
          <circle cx="204" cy="22" r="3.4" fill="#60A5FA" />
          <path d="M192 14 L194 9 L196 14 L201 16 L196 18 L194 23 L192 18 L187 16 Z" fill="#FACC15" />
          <text
            x="114"
            y="45"
            textAnchor="middle"
            transform="rotate(-3 114 45)"
            fontSize="26"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive"
            fill="#C83E4D"
            stroke="#FFFDF8"
            strokeWidth="5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Cheers to You!
          </text>
        </svg>
      );

    case 'bday-party-hat':
      return (
        <svg viewBox="0 0 64 72" className="w-[50px] h-[58px] block select-none drop-shadow-sm">
          <circle cx="32" cy="11" r="6.5" fill="#FACC15" stroke="#2B241D" strokeWidth="2" />
          <polygon points="32,16 12,60 52,60" fill="#60A5FA" stroke="#2B241D" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="27" cy="34" r="3.2" fill="#FFFDF8" />
          <circle cx="38" cy="40" r="3.2" fill="#FF8FA3" />
          <circle cx="23" cy="49" r="3.2" fill="#FACC15" />
          <circle cx="37" cy="52" r="3.2" fill="#34D399" />
          <path d="M10 60 Q21 65 32 60 Q43 65 54 60" fill="none" stroke="#E63946" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'bday-cupcake':
      return (
        <svg viewBox="0 0 64 72" className="w-[50px] h-[58px] block select-none drop-shadow-sm">
          <path d="M32 6 L34.5 12 L41 13 L36 17 L37.5 23 L32 20 L26.5 23 L28 17 L23 13 L29.5 12 Z" fill="#FACC15" stroke="#2B241D" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 40 C13 30 22 22 32 22 C42 22 51 30 48 40 Z" fill="#FF9EAA" stroke="#2B241D" strokeWidth="2.1" strokeLinejoin="round" />
          <polygon points="16,40 48,40 43,62 21,62" fill="#FDE68A" stroke="#2B241D" strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="25" y1="40" x2="27" y2="62" stroke="#D97706" strokeWidth="1.5" />
          <line x1="39" y1="40" x2="37" y2="62" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="26" cy="32" r="2.2" fill="#FFFDF8" />
          <circle cx="38" cy="33" r="2.2" fill="#60A5FA" />
        </svg>
      );

    // --- 8H. TRAVEL & WANDERLUST MODE EXCLUSIVE (4 word-art + 8 travel motifs) ---
    case 'art-travel-voyage':
      return (
        <svg viewBox="0 0 228 74" overflow="visible" className="w-[138px] h-[46px] block select-none drop-shadow-sm">
          <path d="M22 55 Q110 44 196 54" fill="none" stroke="#0EA5E9" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
          <path d="M190 22 L212 13 L201 32 L196 25 Z" fill="#F59E0B" stroke="#1E3A5F" strokeWidth="1.3" strokeLinejoin="round" />
          <text
            x="108"
            y="45"
            textAnchor="middle"
            transform="rotate(-2.5 108 45)"
            fontSize="27"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive"
            fill="#1E3A5F"
            stroke="#FAF8F4"
            strokeWidth="4.8"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Bon Voyage
          </text>
        </svg>
      );

    case 'art-travel-wander':
      return (
        <svg viewBox="0 0 226 72" overflow="visible" className="w-[136px] h-[44px] block select-none drop-shadow-sm">
          <path d="M24 54 C68 62 152 46 202 52" fill="none" stroke="#D97706" strokeWidth="2.1" strokeLinecap="round" opacity="0.82" />
          <circle cx="24" cy="24" r="3.4" fill="#0F766E" />
          <text
            x="114"
            y="44"
            textAnchor="middle"
            transform="rotate(-2 114 44)"
            fontSize="27"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive"
            fill="#0F766E"
            stroke="#FFFDF8"
            strokeWidth="4.8"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Wanderlust
          </text>
        </svg>
      );

    case 'art-travel-postcard':
      return (
        <svg viewBox="0 0 236 74" overflow="visible" className="w-[144px] h-[46px] block select-none drop-shadow-sm">
          <path d="M22 56 Q72 48 118 55 T214 53" fill="none" stroke="#C94A38" strokeWidth="1.8" strokeLinecap="round" opacity="0.78" />
          <text
            x="118"
            y="44"
            textAnchor="middle"
            transform="rotate(-2 118 44)"
            fontSize="22"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="'Snell Roundhand', 'Brush Script MT', 'Segoe Script', Georgia, serif"
            fill="#8C3328"
            stroke="#FAF6EE"
            strokeWidth="4.4"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            Wish You Were Here
          </text>
        </svg>
      );

    case 'art-travel-journey':
      return (
        <svg viewBox="0 0 212 64" overflow="visible" className="w-[130px] h-[40px] block select-none drop-shadow-sm">
          <rect x="12" y="10" width="188" height="42" rx="21" fill="#1E3A5F" stroke="#FAF6EE" strokeWidth="2.4" />
          <text x="106" y="36" textAnchor="middle" fontSize="14.5" fontWeight="800" letterSpacing="2.6" fontFamily="ui-monospace, monospace" fill="#FDE68A">
            NEXT STOP →
          </text>
        </svg>
      );

    case 'travel-boarding-pass':
      return (
        <svg viewBox="0 0 116 54" className="w-[86px] h-[40px] block select-none drop-shadow-sm">
          <path d="M6 8 H110 V20 A6 6 0 0 0 110 34 V46 H6 V34 A6 6 0 0 0 6 20 Z" fill="#FAF6EE" stroke="#1E3A5F" strokeWidth="1.8" />
          <line x1="78" y1="9" x2="78" y2="45" stroke="#1E3A5F" strokeWidth="1.1" strokeDasharray="3 2.5" />
          <rect x="6" y="8" width="104" height="10" fill="#1E3A5F" />
          <text x="42" y="15.5" textAnchor="middle" fontSize="6" fontWeight="700" letterSpacing="1.8" fontFamily="ui-monospace, monospace" fill="#FAF6EE">
            BOARDING PASS
          </text>
          <text x="42" y="32" textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#1E3A5F">
            AIR ✈ 08A
          </text>
          <text x="42" y="41" textAnchor="middle" fontSize="5.8" letterSpacing="1.2" fontFamily="ui-monospace, monospace" fill="#64748B">
            WINDOW SEAT
          </text>
          <text x="94" y="32" textAnchor="middle" fontSize="7.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#C94A38">
            GATE
          </text>
          <text x="94" y="41" textAnchor="middle" fontSize="7.5" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#1E3A5F">
            B12
          </text>
        </svg>
      );

    case 'travel-luggage':
      return (
        <svg viewBox="0 0 68 68" className="w-[54px] h-[54px] block select-none drop-shadow-sm">
          <path d="M24 18 V12 C24 9.8 25.8 8 28 8 H40 C42.2 8 44 9.8 44 12 V18" fill="none" stroke="#3B2B20" strokeWidth="2.4" />
          <rect x="10" y="18" width="48" height="38" rx="6" fill="#C88B57" stroke="#3B2B20" strokeWidth="2.2" />
          <line x1="20" y1="18" x2="20" y2="56" stroke="#5C3D22" strokeWidth="3.2" />
          <line x1="48" y1="18" x2="48" y2="56" stroke="#5C3D22" strokeWidth="3.2" />
          <rect x="26" y="25" width="16" height="10" rx="2" fill="#E63946" stroke="#3B2B20" strokeWidth="1.2" transform="rotate(-6 34 30)" />
          <circle cx="38" cy="44" r="5" fill="#38BDF8" stroke="#3B2B20" strokeWidth="1.2" />
          <rect x="17" y="56" width="6" height="4" rx="1" fill="#3B2B20" />
          <rect x="45" y="56" width="6" height="4" rx="1" fill="#3B2B20" />
        </svg>
      );

    case 'travel-globe':
      return (
        <svg viewBox="0 0 64 72" className="w-[50px] h-[56px] block select-none drop-shadow-sm">
          <circle cx="32" cy="30" r="19" fill="#93C5FD" stroke="#1E3A5F" strokeWidth="2" />
          <path d="M20 22 Q28 19 31 26 Q35 30 28 36 Q22 38 19 30 Z" fill="#86EFAC" stroke="#1E3A5F" strokeWidth="1.2" />
          <path d="M38 18 Q45 21 46 30 Q42 36 37 32 Q35 25 38 18 Z" fill="#86EFAC" stroke="#1E3A5F" strokeWidth="1.2" />
          <path d="M16 44 A24 24 0 0 0 49 16" fill="none" stroke="#B48A4E" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="32" y1="52" x2="32" y2="62" stroke="#B48A4E" strokeWidth="2.8" />
          <path d="M20 63 H44" stroke="#B48A4E" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'travel-wave-sun':
      return (
        <svg viewBox="0 0 76 64" className="w-[62px] h-[52px] block select-none drop-shadow-sm">
          <circle cx="38" cy="32" r="26" fill="#FEF3C7" stroke="#1E3A5F" strokeWidth="2" />
          <circle cx="38" cy="24" r="9.5" fill="#F97316" />
          <path d="M14 38 Q22 32 30 38 T46 38 T62 38 V44 A26 26 0 0 1 14 44 Z" fill="#38BDF8" stroke="#1E3A5F" strokeWidth="1.6" />
          <path d="M18 46 Q28 41 38 46 T58 46" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'travel-passport':
      return (
        <svg viewBox="0 0 58 72" className="w-[46px] h-[58px] block select-none drop-shadow-sm">
          <rect x="9" y="7" width="40" height="58" rx="4" fill="#1E3A5F" stroke="#0F172A" strokeWidth="2" />
          <rect x="14" y="12" width="30" height="48" rx="2" fill="none" stroke="#E5C17B" strokeWidth="1" opacity="0.8" />
          <circle cx="29" cy="35" r="9" fill="none" stroke="#E5C17B" strokeWidth="1.4" />
          <ellipse cx="29" cy="35" rx="4.5" ry="9" fill="none" stroke="#E5C17B" strokeWidth="1.1" />
          <line x1="20" y1="35" x2="38" y2="35" stroke="#E5C17B" strokeWidth="1.1" />
          <text x="29" y="21" textAnchor="middle" fontSize="5.5" fontWeight="700" letterSpacing="1.2" fontFamily="ui-monospace, monospace" fill="#E5C17B">
            PASSPORT
          </text>
          <text x="29" y="54" textAnchor="middle" fontSize="5.5" letterSpacing="1.6" fontFamily="ui-monospace, monospace" fill="#E5C17B">
            2026
          </text>
        </svg>
      );

    case 'travel-pin-map':
      return (
        <svg viewBox="0 0 76 64" className="w-[62px] h-[52px] block select-none drop-shadow-sm">
          <polygon points="8,16 28,10 48,17 68,11 68,51 48,57 28,50 8,56" fill="#FAF4E8" stroke="#3B2E23" strokeWidth="2" strokeLinejoin="round" />
          <line x1="28" y1="10" x2="28" y2="50" stroke="#A89F91" strokeWidth="1.2" />
          <line x1="48" y1="17" x2="48" y2="57" stroke="#A89F91" strokeWidth="1.2" />
          <path d="M16 44 Q28 28 40 38 T56 26" fill="none" stroke="#0F766E" strokeWidth="2" strokeDasharray="3.5 3" strokeLinecap="round" />
          <path d="M56 12 C51.5 12 48 15.5 48 20 C48 26 56 32 56 32 C56 32 64 26 64 20 C64 15.5 60.5 12 56 12 Z" fill="#E63946" stroke="#3B2E23" strokeWidth="1.5" />
          <circle cx="56" cy="20" r="2.6" fill="#FFFDF8" />
        </svg>
      );

    case 'travel-train-ticket':
      return (
        <svg viewBox="0 0 110 48" className="w-[82px] h-[36px] block select-none drop-shadow-sm">
          <rect x="4" y="6" width="102" height="36" rx="4" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
          <rect x="9" y="11" width="92" height="26" fill="none" stroke="#B45309" strokeWidth="1" strokeDasharray="3 2" />
          <text x="55" y="23" textAnchor="middle" fontSize="7" fontWeight="800" letterSpacing="2" fontFamily="ui-monospace, monospace" fill="#78350F">
            EXPRESS RAIL
          </text>
          <text x="55" y="33" textAnchor="middle" fontSize="6.5" fontFamily="ui-monospace, monospace" letterSpacing="1.4" fill="#92400E">
            NO. 2026 · ONE WAY
          </text>
        </svg>
      );

    case 'travel-lighthouse':
      return (
        <svg viewBox="0 0 60 76" className="w-[48px] h-[60px] block select-none drop-shadow-sm">
          <path d="M10 64 Q24 58 38 64 T54 64" fill="none" stroke="#0EA5E9" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="24,22 36,22 41,62 19,62" fill="#FFFDF8" stroke="#1E3A5F" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="22.5,34 37.5,34 39,44 21,44" fill="#E63946" />
          <polygon points="20.5,52 39.5,52 40.5,60 19.5,60" fill="#E63946" />
          <rect x="24" y="14" width="12" height="8" fill="#FACC15" stroke="#1E3A5F" strokeWidth="1.8" />
          <polygon points="22,14 30,6 38,14" fill="#E63946" stroke="#1E3A5F" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M44 16 L54 12 M44 19 L54 22" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    // =========================================================================
    // LEGACY STICKER COMPATIBILITY (Preserves existing saved user/demo books)
    // =========================================================================
    case 'silver-archive':
      return (
        <div className="sticker-silver-foil px-3 py-1 rounded-[2px] border border-zinc-500/40 text-zinc-900 font-bold tracking-[0.22em] text-[11px] f-sans select-none whitespace-nowrap">
          ARCHIVE
        </div>
      );

    case 'barcode-04':
      return (
        <div className="bg-[#fbfaf7] border border-zinc-900/20 px-2.5 py-1.5 shadow-sm select-none">
          <svg viewBox="0 0 120 34" className="w-full h-7 block">
            <g fill="#18181b">
              <rect x="2" y="2" width="3" height="22" />
              <rect x="7" y="2" width="1.5" height="22" />
              <rect x="11" y="2" width="4" height="22" />
              <rect x="18" y="2" width="1.5" height="22" />
              <rect x="22" y="2" width="2.5" height="22" />
              <rect x="28" y="2" width="5" height="22" />
              <rect x="36" y="2" width="1.5" height="22" />
              <rect x="40" y="2" width="3" height="22" />
              <rect x="46" y="2" width="2" height="22" />
              <rect x="51" y="2" width="4.5" height="22" />
              <rect x="59" y="2" width="1.5" height="22" />
              <rect x="63" y="2" width="3.5" height="22" />
              <rect x="70" y="2" width="2" height="22" />
              <rect x="75" y="2" width="1.5" height="22" />
              <rect x="79" y="2" width="4" height="22" />
              <rect x="86" y="2" width="2.5" height="22" />
              <rect x="92" y="2" width="1.5" height="22" />
              <rect x="96" y="2" width="5" height="22" />
              <rect x="104" y="2" width="2" height="22" />
              <rect x="109" y="2" width="3.5" height="22" />
              <rect x="115" y="2" width="2" height="22" />
            </g>
            <text x="60" y="32" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#27272a" letterSpacing="1.6">
              memoryAlbumm
            </text>
          </svg>
        </div>
      );

    case 'issue-tag':
      return (
        <div className="bg-zinc-900 text-[#f7f5f0] px-2.5 py-1 flex items-center gap-1.5 border border-zinc-700 shadow-sm select-none whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e63946]" />
          <span className="f-mono text-[9px] tracking-[0.16em] font-semibold">ISSUE NO.04</span>
        </div>
      );

    case 'spec-tag':
      return (
        <div className="bg-[#fbfaf7]/90 border border-zinc-900/75 px-2 py-0.5 text-zinc-900 f-mono text-[8px] tracking-[0.14em] select-none whitespace-nowrap">
          SPEC // 210×280MM
        </div>
      );

    case 'portra-strip':
      return (
        <div className="bg-[#121316] border-y-2 border-dashed border-white/35 px-2.5 py-1 text-[#f0d28a] f-mono text-[8.5px] tracking-[0.18em] shadow-md select-none whitespace-nowrap">
          35MM FILM ARCHIVE
        </div>
      );

    case 'iso-dark':
      return (
        <div className="bg-zinc-950/95 text-zinc-100 border border-zinc-700 px-2.5 py-1 f-mono text-[8px] tracking-[0.18em] flex items-center gap-1.5 select-none whitespace-nowrap">
          <span className="text-amber-300">ISO 400</span>
          <span className="opacity-40">//</span>
          <span>35MM</span>
        </div>
      );

    case 'frame-24exp':
      return (
        <div className="bg-zinc-900/90 text-[#f5deb3] px-2 py-1 rounded-[1px] border border-amber-200/30 f-mono text-[8px] tracking-[0.18em] flex items-center gap-1.5 select-none whitespace-nowrap">
          <span className="w-2 h-2.5 border border-amber-200/60 inline-block" />
          <span>04A · 24EXP</span>
        </div>
      );

    case 'rec-raw':
      return (
        <div className="border border-zinc-900/75 bg-white/80 backdrop-blur-[2px] px-2 py-0.5 flex items-center gap-1.5 select-none whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
          <span className="f-mono text-[8.5px] font-bold tracking-[0.18em] text-zinc-900">REC · RAW</span>
        </div>
      );

    case 'riso-date':
      return (
        <div className="border border-[#c9352b]/75 px-2.5 py-0.5 text-[#c9352b] f-mono text-[10px] font-bold tracking-[0.18em] opacity-85 select-none whitespace-nowrap">
          2026 EDITION
        </div>
      );

    case 'post-circle':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 block select-none opacity-80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="#18181b" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="29" fill="none" stroke="#18181b" strokeWidth="0.8" strokeDasharray="3 2" />
          <line x1="12" y1="33" x2="68" y2="33" stroke="#18181b" strokeWidth="0.8" />
          <line x1="12" y1="47" x2="68" y2="47" stroke="#18181b" strokeWidth="0.8" />
          <text x="40" y="27" textAnchor="middle" fontSize="6.5" fontFamily="monospace" fill="#18181b" letterSpacing="1.6">
            ARCHIVE
          </text>
          <text x="40" y="42.5" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="monospace" fill="#18181b" letterSpacing="1.2">
            2026
          </text>
          <text x="40" y="57" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#18181b" letterSpacing="1.6">
            EDITION
          </text>
        </svg>
      );

    case 'proof-stamp':
      return (
        <div className="border-2 border-[#b92e2e]/80 px-2 py-0.5 text-[#b92e2e] f-mono text-[8.5px] font-black tracking-[0.2em] uppercase opacity-85 select-none whitespace-nowrap">
          PRINT PROOF
        </div>
      );

    case 'plate-arrow':
      return (
        <div className="bg-[#fbfaf7]/90 border-b border-zinc-900 px-2 py-0.5 text-zinc-900 f-mono text-[8.5px] tracking-[0.2em] flex items-center gap-1.5 select-none whitespace-nowrap">
          <span>PLATE</span>
          <span>→</span>
        </div>
      );

    case 'index-01':
      return (
        <div className="w-12 h-12 rounded-full border border-zinc-900 bg-[#fbfaf7]/90 flex flex-col items-center justify-center text-zinc-900 select-none leading-none">
          <span className="f-mono text-[6.5px] tracking-[0.16em] opacity-60">EDIT</span>
          <span className="f-serif text-sm font-bold mt-0.5">01</span>
        </div>
      );

    default:
      return null;
  }
}

export function StickerGraphic({ stickerId }) {
  const uid = useId();
  return renderStickerGraphic(stickerId, uid);
}
