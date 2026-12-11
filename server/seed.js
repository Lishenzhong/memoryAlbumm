import { hashPassword } from './auth.js';

const mkP = (key, caption = '', overrides = {}) => ({
  img: `sample:${key}`,
  origImg: `sample:${key}`,
  caption,
  border: 'default',
  cardScale: 100,
  tilt: null,
  focalX: 50,
  focalY: 50,
  ctheme: 'plaque',
  cfont: 'serif',
  csize: 11,
  ccolor: 'auto',
  cx: 0,
  cy: 0,
  ...overrides
});

export function buildDemoBooksForLin() {
  return [
    {
      id: 'b_solstice',
      title: 'ISSUE 04 / TOKYO',
      sub: 'PRIVATE ARCHIVE · 2026',
      coverBg: '#E6E0D4',
      coverDepth: 0,
      coverLayout: 'corner',
      coverImg: 'sample:sea',
      spreads: [
        // Spread 1: Brutus City Issue (with Archive & Barcode stickers!) + Cereal Architectural Diptych
        {
          left: {
            empty: false,
            templateId: 'tokyo-issue',
            bgType: 'texture',
            bgValue: 'tex-cotton',
            bgHex: '#F7F5F0',
            bgDepth: 0,
            accent: 'none',
            analysisNote: 'Brutus 城市特刊 · 美术馆棉纸',
            photos: [
              mkP('forest', '街角光影与石膏立面，用 35mm 胶片记录午后的安静节奏。', {
                ctheme: 'plaque',
                cfont: 'serif'
              })
            ],
            stickers: [
              { uid: 'st_demo_1', stickerId: 'silver-archive', x: 80, y: 74, scale: 95, rotate: -4, opacity: 100, layer: 'front' },
              { uid: 'st_demo_2', stickerId: 'barcode-04', x: 22, y: 88, scale: 88, rotate: 0, opacity: 92, layer: 'front' }
            ]
          },
          right: {
            empty: false,
            templateId: 'cereal-diptych',
            bgType: 'white',
            bgValue: '#FFFFFF',
            bgHex: '#FFFFFF',
            bgDepth: 0,
            accent: 'none',
            analysisNote: 'Cereal 建筑双联 · 极简纯白留白',
            photos: [
              mkP('sea', '微风掠过海岸线的静止瞬间。', { ctheme: 'editorial-quote', cfont: 'serif' }),
              mkP('cafe', '午后手冲与木质桌影', { ctheme: 'swiss-index', cfont: 'mono', csize: 10 })
            ],
            stickers: [
              { uid: 'st_demo_3', stickerId: 'tape-cream', x: 56, y: 46, scale: 90, rotate: -14, opacity: 95, layer: 'front' }
            ]
          }
        },
        // Spread 2: Darkroom Film Poster + Popeye City Catalog (4 items)
        {
          left: {
            empty: false,
            templateId: 'darkroom-poster',
            bgType: 'solid',
            bgValue: '#121316',
            bgHex: '#121316',
            bgDepth: 0,
            accent: 'none',
            analysisNote: '暗房胶片海报 · PORTRA 400',
            photos: [
              mkP('night', '深夜街口微光与银盐颗粒，属于年轻人的城市夜航志。', {
                ctheme: 'film-meta',
                cfont: 'mono',
                csize: 10
              })
            ],
            stickers: [
              { uid: 'st_demo_4', stickerId: 'chrome-seal', x: 84, y: 18, scale: 92, rotate: 12, opacity: 95, layer: 'front' }
            ]
          },
          right: {
            empty: false,
            templateId: 'popeye-catalog',
            bgType: 'solid',
            bgValue: '#F7F5F0',
            bgHex: '#F7F5F0',
            bgDepth: 0,
            accent: 'none',
            analysisNote: 'Popeye 潮物图鉴 · 暖白纸底',
            photos: [
              mkP('cafe', '手冲咖啡器具', { ctheme: 'direct-ink', cfont: 'sans', csize: 10 }),
              mkP('picnic', '草坪旧刊', { ctheme: 'direct-ink', cfont: 'sans', csize: 10 }),
              mkP('flower', '干花标本', { ctheme: 'direct-ink', cfont: 'sans', csize: 10 }),
              mkP('sunset', '黄昏街景', { ctheme: 'direct-ink', cfont: 'sans', csize: 10 })
            ],
            stickers: [
              { uid: 'st_demo_5', stickerId: 'riso-date', x: 78, y: 92, scale: 88, rotate: -3, opacity: 90, layer: 'front' }
            ]
          }
        },
        // Spread 3: Kinfolk Quiet Pause + Preserved Magazine Leap Into Summer
        {
          left: {
            empty: false,
            templateId: 'kinfolk-pause',
            bgType: 'texture',
            bgValue: 'tex-linen',
            bgHex: '#EFECE4',
            bgDepth: 0,
            accent: 'none',
            analysisNote: 'Kinfolk 静奢留白 · 法式亚麻纸',
            photos: [
              mkP('flower', '留白本身即是呼吸，让每一格记忆拥有实体画册的停顿感。', {
                ctheme: 'plaque',
                cfont: 'serif'
              })
            ],
            stickers: []
          },
          right: {
            empty: false,
            templateId: 'mag-leap-summer',
            bgType: 'white',
            bgValue: '#FFFFFF',
            bgHex: '#FFFFFF',
            bgDepth: 0,
            accent: 'none',
            analysisNote: '杂志特刊 · 夏日日历刊',
            photos: [
              mkP('forest', '人类为何如此迷恋绿色，因为绿色是夏天，是自由，是生命。', {
                ctheme: 'editorial-quote',
                cfont: 'serif'
              }),
              mkP('picnic', '')
            ],
            stickers: []
          }
        },
        // Spread 4: 7-Photo Darkroom Contact Sheet + 5-Photo Swiss Editorial Grid Pro
        {
          left: {
            empty: false,
            templateId: 'contact-sheet',
            bgType: 'texture',
            bgValue: 'tex-grid',
            bgHex: '#FFFFFF',
            bgDepth: 0,
            accent: 'hairline',
            analysisNote: '35mm 暗房联系表 · 7图均可点选裁剪',
            photos: [
              mkP('sea', '海风晴空'),
              mkP('flower', '光影标本'),
              mkP('sunset', '落日街角'),
              mkP('cafe', '午后手冲'),
              mkP('picnic', '草坪刊物'),
              mkP('forest', '林间小径'),
              mkP('night', '蓝调夜晚')
            ],
            stickers: []
          },
          right: {
            empty: false,
            templateId: 'editorial-grid-pro',
            bgType: 'solid',
            bgValue: '#F0F0EC',
            bgHex: '#F0F0EC',
            bgDepth: 0,
            accent: 'none',
            analysisNote: '瑞士精装画报网 · 石膏白底',
            photos: [
              mkP('forest', '林间与建筑的克制秩序', { ctheme: 'plaque', cfont: 'serif' }),
              mkP('cafe', '慢煮午后'),
              mkP('sea', '晴空海岸'),
              mkP('flower', '静物标本'),
              mkP('picnic', '草地野餐')
            ],
            stickers: [
              { uid: 'st_demo_6', stickerId: 'crosshair', x: 88, y: 12, scale: 82, rotate: 0, opacity: 65, layer: 'front' }
            ]
          }
        },
        // Spread 5: Blank Spread
        {
          left: { empty: true, photos: [], stickers: [] },
          right: { empty: true, photos: [], stickers: [] }
        }
      ]
    },
    {
      id: 'b_seabreeze',
      title: 'COASTAL STUDY',
      sub: 'VOLUME 02 / FILM',
      coverBg: '#7D909E',
      coverDepth: 0,
      coverLayout: 'center',
      coverImg: 'sample:sea',
      spreads: [{ left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }]
    },
    {
      id: 'b_petal',
      title: 'NIGHT SHIFT',
      sub: '35MM DARKROOM LOG',
      coverBg: '#1A1B1E',
      coverDepth: 0,
      coverLayout: 'full',
      coverImg: 'sample:night',
      spreads: [{ left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }]
    }
  ];
}

export function seedDemoData(db) {
  const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (count > 0) return;

  const now = new Date().toISOString();
  const insertUser = db.prepare(`
    INSERT INTO users (short_id, username, password_hash, nickname, avatar_bg, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const linId = insertUser.run('ZN-10482', 'linxiaoxia', hashPassword('123456'), '林小夏', '#2E3B33', now).lastInsertRowid;
  const chenId = insertUser.run('ZN-20819', 'chenzhi', hashPassword('123456'), '陈知', '#5C262E', now).lastInsertRowid;
  const zhouId = insertUser.run('ZN-30916', 'zhouyu', hashPassword('123456'), '周屿', '#7D909E', now).lastInsertRowid;

  const insertBook = db.prepare(`
    INSERT INTO books (id, user_id, title, sub, cover_bg, cover_depth, cover_layout, cover_img, spreads_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const b of buildDemoBooksForLin()) {
    insertBook.run(b.id, linId, b.title, b.sub, b.coverBg, b.coverDepth, b.coverLayout, b.coverImg, JSON.stringify(b.spreads), now, now);
  }

  insertBook.run(
    'fb_kyoto',
    chenId,
    'KYOTO NOTES',
    '2026 ARCHITECTURAL WALK',
    '#DCD6CA',
    0,
    'center',
    'sample:flower',
    JSON.stringify([
      {
        left: {
          empty: false,
          templateId: 'tokyo-issue',
          bgType: 'white',
          bgValue: '#FFFFFF',
          bgHex: '#FFFFFF',
          bgDepth: 0,
          accent: 'none',
          analysisNote: 'Brutus 城市特刊',
          photos: [mkP('flower', '京都旧街与木构阴影。'), mkP('forest', '')],
          stickers: []
        },
        right: {
          empty: false,
          templateId: 'mag-finale',
          bgType: 'texture',
          bgValue: 'tex-cotton',
          bgHex: '#FFFFFF',
          bgDepth: 0,
          accent: 'none',
          analysisNote: '杂志特刊 · 终曲细线刊',
          photos: [mkP('sea', '森林隐藏着绿色的诗意'), mkP('forest', '夏日终曲')],
          stickers: []
        }
      }
    ]),
    now,
    now
  );

  insertBook.run(
    'fb_citywalk',
    zhouId,
    'CITY WALK',
    '2026 城市漫游',
    '#C5CFD4',
    0,
    'corner',
    'sample:night',
    JSON.stringify([
      {
        left: {
          empty: false,
          templateId: 'darkroom-poster',
          bgType: 'solid',
          bgValue: '#121316',
          bgHex: '#121316',
          bgDepth: 0,
          accent: 'none',
          photos: [mkP('night', '晚风中的灯火')],
          stickers: []
        },
        right: {
          empty: false,
          templateId: 'kinfolk-pause',
          bgType: 'texture',
          bgValue: 'tex-cotton',
          bgHex: '#FFFFFF',
          bgDepth: 0,
          accent: 'none',
          photos: [mkP('cafe', '转角咖啡馆')],
          stickers: []
        }
      }
    ]),
    now,
    now
  );

  const insertFriendReq = db.prepare(`
    INSERT INTO friend_requests (from_user_id, to_user_id, note, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertFriendReq.run(chenId, linId, '一起收藏彼此的 Zine 画册吧', 'accepted', now, now);
  insertFriendReq.run(zhouId, linId, '想看看你最新做的春日画册~', 'pending', now, now);
}
