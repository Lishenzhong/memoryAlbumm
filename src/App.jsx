import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LogOut, RefreshCw, Users } from 'lucide-react';
import { api } from './utils/api';
import { TEMPLATES, CANVAS_THEMES, getTemplatesForCount } from './data/presets';
import { analyzePhotosAndSuggestColor } from './utils/colorAnalyzer';
import AuthView from './components/AuthView';
import BookshelfView from './components/BookshelfView';
import CoverView from './components/CoverView';
import SpreadStudio from './components/SpreadStudio';
import UploadModal from './components/UploadModal';
import CropModal from './components/CropModal';
import FriendsModal from './components/FriendsModal';
import ExportModal from './components/ExportModal';
import PrintBookView from './components/PrintBookView';
import CanvasThemePicker from './components/CanvasThemePicker';
import { bookSound } from './utils/bookSound';

const CANVAS_THEME_STORAGE_KEY = 'folio_canvas_theme';

function loadSavedCanvasTheme() {
  try {
    const saved = localStorage.getItem(CANVAS_THEME_STORAGE_KEY);
    if (saved && CANVAS_THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'gallery-stone';
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(null);
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [view, setView] = useState('shelf'); // 'shelf' | 'cover' | 'spread'
  const [shelfTab, setShelfTab] = useState('mine'); // 'mine' | 'friends'

  const [myBooks, setMyBooks] = useState([]);
  const [friendsData, setFriendsData] = useState({
    friends: [],
    incomingRequests: [],
    outgoingRequests: []
  });
  const [selectedFriendId, setSelectedFriendId] = useState(null);
  const [friendBooks, setFriendBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);

  const [currentBookId, setCurrentBookId] = useState(null);
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [editingSide, setEditingSide] = useState('left');
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [selectedStickerId, setSelectedStickerId] = useState(null);

  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [saveStatus, setSaveStatus] = useState('');

  const [uploadModalSide, setUploadModalSide] = useState(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [friendsModalOpen, setFriendsModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [canvasThemeId, setCanvasThemeId] = useState(loadSavedCanvasTheme);

  const canvasTheme = CANVAS_THEMES.find((t) => t.id === canvasThemeId) || CANVAS_THEMES[0];

  const handleSelectCanvasTheme = useCallback((id) => {
    setCanvasThemeId(id);
    try {
      localStorage.setItem(CANVAS_THEME_STORAGE_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);
  const saveTimerRef = useRef(null);

  const leftPageRef = useRef(null);
  const rightPageRef = useRef(null);
  const spreadRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2600);
  }, []);

  const readOnly = shelfTab === 'friends';
  const activeBookList = readOnly ? friendBooks : myBooks;
  const currentBook = activeBookList.find((b) => b.id === currentBookId) || activeBookList[0] || null;

  const loadMyData = useCallback(async () => {
    setLoadingBooks(true);
    try {
      const [booksRes, friendsRes] = await Promise.all([api.listBooks(), api.getFriends()]);
      setMyBooks(booksRes.books || []);
      setFriendsData(friendsRes);
      if (friendsRes.friends?.length) {
        setSelectedFriendId((prev) =>
          prev && friendsRes.friends.some((f) => f.shortId === prev)
            ? prev
            : friendsRes.friends[0].shortId
        );
      } else {
        setSelectedFriendId(null);
        setFriendBooks([]);
      }
    } catch (err) {
      showToast(err.message || '加载书架数据失败');
    } finally {
      setLoadingBooks(false);
    }
  }, [showToast]);

  const loadFriendBooks = useCallback(
    async (shortId) => {
      if (!shortId) {
        setFriendBooks([]);
        return;
      }
      setLoadingBooks(true);
      try {
        const res = await api.getFriendBooks(shortId);
        setFriendBooks(res.books || []);
      } catch (err) {
        setFriendBooks([]);
        showToast(err.message || '无法加载好友书架');
      } finally {
        setLoadingBooks(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    (async () => {
      try {
        const res = await api.me();
        if (typeof res.demoEnabled === 'boolean') setDemoEnabled(res.demoEnabled);
        if (res.user) setUser(res.user);
      } catch {
        // Not logged in
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (user) loadMyData();
  }, [user, loadMyData]);

  useEffect(() => {
    if (user && shelfTab === 'friends' && selectedFriendId) {
      loadFriendBooks(selectedFriendId);
    }
  }, [user, shelfTab, selectedFriendId, loadFriendBooks]);

  const scheduleSaveBook = useCallback(
    (updatedBook) => {
      if (!updatedBook || readOnly) return;
      setSaveStatus('saving');
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        try {
          const res = await api.updateBook(updatedBook.id, {
            title: updatedBook.title,
            sub: updatedBook.sub,
            coverBg: updatedBook.coverBg,
            coverDepth: updatedBook.coverDepth,
            coverLayout: updatedBook.coverLayout,
            coverImg: updatedBook.coverImg,
            spreads: updatedBook.spreads
          });
          setMyBooks((prev) =>
            prev.map((b) => (b.id === updatedBook.id ? { ...b, updatedAt: res.book.updatedAt } : b))
          );
          setSaveStatus('saved');
        } catch (err) {
          setSaveStatus('');
          showToast(err.message || '保存失败');
        }
      }, 360);
    },
    [readOnly, showToast]
  );

  const mutateCurrentBook = useCallback(
    (updater, recordUndo = false) => {
      if (readOnly || !currentBook) return;
      if (recordUndo) {
        setUndoStack((prev) => [...prev.slice(-24), JSON.stringify(currentBook.spreads)]);
        setRedoStack([]);
      }
      setMyBooks((prev) =>
        prev.map((b) => {
          if (b.id !== currentBook.id) return b;
          const next = updater(b);
          scheduleSaveBook(next);
          return next;
        })
      );
    },
    [readOnly, currentBook, scheduleSaveBook]
  );

  const handleAuthSuccess = (loggedUser) => {
    setUser(loggedUser);
    setAuthModalOpen(false);
    setView('shelf');
    setShelfTab('mine');
    setEditingSide('left');
    setSelectedStickerId(null);
    setUndoStack([]);
    setRedoStack([]);
    showToast(`欢迎回来 · ${loggedUser.nickname} (${loggedUser.shortId})`);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setUser(null);
    setMyBooks([]);
    setFriendBooks([]);
    setView('shelf');
    setShelfTab('mine');
    showToast('已退出登录');
  };

  const goShelf = (tab) => {
    setShelfTab(tab);
    setView('shelf');
    setSelectedStickerId(null);
    if (tab === 'friends' && selectedFriendId) {
      loadFriendBooks(selectedFriendId);
    }
  };

  const handleCreateBook = async () => {
    try {
      const res = await api.createBook({
        title: 'ISSUE NO.01',
        sub: 'PRIVATE ARCHIVE / 2026',
        coverBg: '#E6E0D4',
        coverDepth: 0,
        coverLayout: 'corner',
        coverImg: 'sample:sea'
      });
      setMyBooks((prev) => [res.book, ...prev]);
      setCurrentBookId(res.book.id);
      setSpreadIdx(0);
      setEditingSide('left');
      setSelectedPhotoIdx(0);
      setSelectedStickerId(null);
      setUndoStack([]);
      setRedoStack([]);
      setView('cover');
      showToast('已新建纪念册，可先定制精装封面');
    } catch (err) {
      showToast(err.message || '新建纪念册失败');
    }
  };

  const handleDeleteBook = async (book) => {
    if (!window.confirm(`确定要永久删除纪念册《${book.title}》吗？`)) return;
    try {
      await api.deleteBook(book.id);
      setMyBooks((prev) => prev.filter((b) => b.id !== book.id));
      showToast(`已删除《${book.title}》`);
    } catch (err) {
      showToast(err.message || '删除失败');
    }
  };

  const handleOpenBook = (bookId) => {
    setCurrentBookId(bookId);
    setSpreadIdx(0);
    setEditingSide('left');
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    setUndoStack([]);
    setRedoStack([]);
    setSaveStatus('');
    setView('cover');
  };

  const handleUpdateCover = (patch) => {
    mutateCurrentBook((b) => ({ ...b, ...patch }), false);
  };

  const handleOpenSpread = () => {
    bookSound.playCoverMotion(true);
    setEditingSide('left');
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    setView('spread');
  };

  const handleTurnSpread = (dir) => {
    if (!currentBook) return;
    const len = currentBook.spreads?.length || 1;
    setSpreadIdx((prev) => (prev + dir + len) % len);
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
  };

  const handleJumpSpread = (idx) => {
    setSpreadIdx(idx);
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
  };

  const handleAppendSpread = () => {
    if (!currentBook || readOnly) return;
    const nextIdx = currentBook.spreads.length;
    mutateCurrentBook(
      (b) => ({
        ...b,
        spreads: [...b.spreads, { left: { empty: true, photos: [], stickers: [] }, right: { empty: true, photos: [], stickers: [] } }]
      }),
      true
    );
    setSpreadIdx(nextIdx);
    setEditingSide('left');
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    showToast('已新增空白跨页');
  };

  const handleDeleteSpread = () => {
    if (!currentBook || readOnly || currentBook.spreads.length <= 1) return;
    if (!window.confirm(`确定删除第 ${spreadIdx + 1} 跨页吗？`)) return;
    mutateCurrentBook(
      (b) => ({
        ...b,
        spreads: b.spreads.filter((_, i) => i !== spreadIdx)
      }),
      true
    );
    setSpreadIdx((prev) => Math.max(0, prev - 1));
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    showToast('已删除当前跨页');
  };

  const handleUndo = useCallback(() => {
    if (!undoStack.length || !currentBook || readOnly) return;
    const prevJson = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, JSON.stringify(currentBook.spreads)]);
    const restored = JSON.parse(prevJson);
    setMyBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        const next = { ...b, spreads: restored };
        scheduleSaveBook(next);
        return next;
      })
    );
    setSpreadIdx((idx) => Math.min(idx, Math.max(0, restored.length - 1)));
    showToast('已撤销');
  }, [undoStack, currentBook, readOnly, scheduleSaveBook, showToast]);

  const handleRedo = useCallback(() => {
    if (!redoStack.length || !currentBook || readOnly) return;
    const nextJson = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, JSON.stringify(currentBook.spreads)]);
    const restored = JSON.parse(nextJson);
    setMyBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        const next = { ...b, spreads: restored };
        scheduleSaveBook(next);
        return next;
      })
    );
    setSpreadIdx((idx) => Math.min(idx, Math.max(0, restored.length - 1)));
    showToast('已重做');
  }, [redoStack, currentBook, readOnly, scheduleSaveBook, showToast]);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Shift+Z, Delete key for selected sticker
  useEffect(() => {
    const onKeyDown = (e) => {
      if (view !== 'spread' || readOnly || cropModalOpen || uploadModalSide) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedStickerId) {
        e.preventDefault();
        const side = editingSide || 'left';
        mutateCurrentBook((b) => {
          const spreads = b.spreads.map((sp, i) => {
            if (i !== spreadIdx) return sp;
            const page = sp[side] || { empty: true, photos: [], stickers: [] };
            return { ...sp, [side]: { ...page, stickers: (page.stickers || []).filter((s) => s.uid !== selectedStickerId) } };
          });
          return { ...b, spreads };
        }, true);
        setSelectedStickerId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, readOnly, cropModalOpen, uploadModalSide, selectedStickerId, editingSide, spreadIdx, handleUndo, handleRedo, mutateCurrentBook]);

  const updatePageBySide = (side, pageUpdater, recordUndo = false) => {
    mutateCurrentBook((b) => {
      const spreads = b.spreads.map((sp, i) => {
        if (i !== spreadIdx) return sp;
        const cur = sp[side] || { empty: true, photos: [], stickers: [] };
        return { ...sp, [side]: pageUpdater(cur) };
      });
      return { ...b, spreads };
    }, recordUndo);
  };

  const activeSide = editingSide || 'left';

  const handleSelectPhoto = (side, idx, e) => {
    if (e) e.stopPropagation();
    if (readOnly) return;
    setEditingSide(side);
    setSelectedPhotoIdx(idx);
    setSelectedStickerId(null);
  };

  const handleGeneratePageFromDraft = (side, photos, tpl, analysis) => {
    const avail = getTemplatesForCount(photos.length);
    updatePageBySide(
      side,
      (oldPage) => ({
        empty: false,
        photos,
        stickers: oldPage?.stickers || [],
        templateId: tpl.id,
        accent: tpl.defaultAccent,
        bgType: tpl.usesBg ? 'solid' : 'white',
        bgHex: tpl.usesBg ? analysis.hex : '#FFFFFF',
        bgValue: tpl.usesBg ? analysis.hex : '#FFFFFF',
        bgDepth: 0,
        analysisNote: tpl.usesBg ? analysis.toneLabel : '出版级极简 / 潮流刊物模板'
      }),
      true
    );
    setEditingSide(side);
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    setUploadModalSide(null);
    showToast(`已生成，右侧共有 ${avail.length} 款模板可实时切换`);
  };

  const handleApplyTemplate = async (tplId) => {
    if (!currentBook) return;
    const page = currentBook.spreads[spreadIdx]?.[activeSide];
    const tpl = TEMPLATES.find((t) => t.id === tplId);
    if (!page || !tpl) return;

    let suggested = null;
    if (tpl.usesBg && (page.bgType === 'white' || page.bgType === 'none')) {
      suggested = await analyzePhotosAndSuggestColor(page.photos.map((p) => p.img));
    }

    updatePageBySide(
      activeSide,
      (p) => {
        const resetPhotos = p.photos.map((ph) => ({
          ...ph,
          tilt: null,
          cardScale: 100,
          border: 'default',
          cx: 0,
          cy: 0
        }));
        if (!tpl.usesBg) {
          return {
            ...p,
            templateId: tplId,
            accent: tpl.defaultAccent,
            photos: resetPhotos,
            bgType: 'white',
            bgHex: '#FFFFFF',
            bgValue: '#FFFFFF',
            bgDepth: 0
          };
        }
        if (suggested) {
          return {
            ...p,
            templateId: tplId,
            accent: tpl.defaultAccent,
            photos: resetPhotos,
            bgType: 'solid',
            bgHex: suggested.hex,
            bgValue: suggested.hex,
            analysisNote: suggested.toneLabel
          };
        }
        return { ...p, templateId: tplId, accent: tpl.defaultAccent, photos: resetPhotos };
      },
      true
    );
  };

  const handleSetPageBg = (type, val) => {
    updatePageBySide(
      activeSide,
      (p) => {
        const next = {
          ...p,
          bgType: type,
          bgValue: val,
          bgHex: type === 'solid' ? val : type === 'white' || type === 'none' ? '#FFFFFF' : p.bgHex,
          bgDepth: type === 'white' || type === 'none' ? 0 : p.bgDepth
        };
        if (next.templateId === 'full-bleed' || next.templateId === 'darkroom-poster') {
          next.templateId = 'kinfolk-pause';
        }
        return next;
      },
      true
    );
  };

  const handleSetPageDepth = (val) => {
    updatePageBySide(activeSide, (p) => ({ ...p, bgDepth: val }), false);
  };

  const handleSetPageAccent = (accentId) => {
    updatePageBySide(activeSide, (p) => ({ ...p, accent: accentId }), true);
  };

  const handleUpdatePhoto = (patch, recordUndo = false) => {
    updatePageBySide(
      activeSide,
      (p) => {
        if (!p.photos?.length) return p;
        const safeIdx = Math.min(selectedPhotoIdx, p.photos.length - 1);
        const photos = p.photos.map((ph, idx) => (idx === safeIdx ? { ...ph, ...patch } : ph));
        return { ...p, photos };
      },
      recordUndo
    );
  };

  const handleResetCaptionPos = () => {
    handleUpdatePhoto({ cx: 0, cy: 0 }, true);
  };

  const handleDragCaption = (side, pIdx, cx, cy) => {
    updatePageBySide(
      side,
      (p) => {
        if (!p.photos?.length) return p;
        const photos = p.photos.map((ph, idx) => (idx === pIdx ? { ...ph, cx, cy } : ph));
        return { ...p, photos };
      },
      false
    );
  };

  // Sticker handlers
  const handleAddSticker = (side, stickerId, x = 50, y = 50) => {
    const uid = `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newSticker = {
      uid,
      stickerId,
      x,
      y,
      scale: 100,
      rotate: stickerId.startsWith('tape-') ? -8 : 0,
      opacity: 100,
      layer: 'front'
    };
    updatePageBySide(
      side,
      (p) => ({
        ...p,
        stickers: [...(p.stickers || []), newSticker]
      }),
      true
    );
    setEditingSide(side);
    setSelectedStickerId(uid);
    showToast('贴纸已粘贴，可直接拖拽调整位置');
  };

  const handleSelectSticker = (side, uid, e) => {
    if (e) e.stopPropagation();
    if (readOnly) return;
    setEditingSide(side);
    setSelectedStickerId(uid);
  };

  const handleMoveSticker = (side, uid, x, y) => {
    updatePageBySide(
      side,
      (p) => ({
        ...p,
        stickers: (p.stickers || []).map((s) => (s.uid === uid ? { ...s, x, y } : s))
      }),
      false
    );
  };

  const handleUpdateSticker = (side, uid, patch, recordUndo = false) => {
    updatePageBySide(
      side,
      (p) => ({
        ...p,
        stickers: (p.stickers || []).map((s) => (s.uid === uid ? { ...s, ...patch } : s))
      }),
      recordUndo
    );
  };

  const handleDeleteSticker = (side, uid) => {
    updatePageBySide(
      side,
      (p) => ({
        ...p,
        stickers: (p.stickers || []).filter((s) => s.uid !== uid)
      }),
      true
    );
    if (selectedStickerId === uid) setSelectedStickerId(null);
  };

  if (booting) {
    return (
      <div className={`min-h-screen ${canvasTheme.cls} flex items-center justify-center f-mono text-xs tracking-[0.2em] ${canvasTheme.dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
        LOADING FOLIO STUDIO...
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`min-h-screen ${canvasTheme.cls}`}>
        <AuthView demoEnabled={demoEnabled} onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  const incomingCount = friendsData.incomingRequests?.length || 0;
  const friendsCount = friendsData.friends?.length || 0;
  const darkChrome = canvasTheme.dark;
  const breadcrumb =
    view === 'shelf'
      ? shelfTab === 'mine'
        ? '我的书架'
        : '好友书架'
      : `${readOnly ? '好友书架' : '我的书架'} / ${currentBook?.title || ''}`;

  const modalInitialPhotos =
    uploadModalSide && currentBook?.spreads?.[spreadIdx]?.[uploadModalSide]?.photos
      ? currentBook.spreads[spreadIdx][uploadModalSide].photos
      : [];

  const activePhotoForCrop =
    currentBook?.spreads?.[spreadIdx]?.[activeSide]?.photos?.[selectedPhotoIdx] || null;

  return (
    <>
      <div className={`no-print min-h-screen ${canvasTheme.cls} ${darkChrome ? 'text-[#ede7dc]' : 'text-[#2f2923]'} antialiased transition-colors duration-300`}>
        {/* MOBILE-FRIENDLY HARMONIOUS EDITORIAL TOP BAR */}
        <header
          className={`sticky top-0 z-50 h-[52px] backdrop-blur-xl border-b transition-colors ${
            darkChrome
              ? 'bg-[#1e1b18]/90 border-[#38332c] text-[#ede7dc]'
              : 'bg-[#faf8f4]/90 border-[#e5dfd3] text-[#2f2923]'
          }`}
        >
          <div className="w-full h-full px-3 sm:px-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => goShelf('mine')}
                className="flex items-center gap-1.5 sm:gap-2 shrink-0 hover:opacity-80 transition"
              >
                <span
                  className={`w-6 h-6 rounded-[5px] border flex items-center justify-center font-black text-[11px] f-serif ${
                    darkChrome
                      ? 'bg-[#35302a] border-[#595045] text-[#faf6ef]'
                      : 'bg-[#ebe4d7] border-[#d3c8b6] text-[#2f2923] shadow-sm'
                  }`}
                >
                  F
                </span>
                <span className="hidden sm:inline font-bold tracking-[0.16em] text-xs whitespace-nowrap">
                  FOLIO ZINE
                </span>
              </button>
              <span className="hidden md:inline opacity-30 shrink-0">/</span>
              <span className="hidden md:inline text-xs opacity-60 truncate max-w-[180px]">{breadcrumb}</span>
            </div>

            {/* Bookshelf Tab Switcher (Always visible & compact on mobile) */}
            <div
              className={`flex items-center p-0.5 rounded-lg border text-[11px] sm:text-xs shrink-0 ${
                darkChrome ? 'bg-[#1a1714] border-[#332e28]' : 'bg-[#ece7dd] border-[#e1d9cc]'
              }`}
            >
              <button
                type="button"
                onClick={() => goShelf('mine')}
                className={`px-2.5 sm:px-3 py-1 rounded-md border whitespace-nowrap transition ${
                  shelfTab === 'mine'
                    ? darkChrome
                      ? 'ui-sel-dark'
                      : 'ui-sel-light'
                    : darkChrome
                    ? 'border-transparent text-[#9e9588] hover:text-[#ebe4d9]'
                    : 'border-transparent text-[#786f63] hover:text-[#2f2923]'
                }`}
              >
                我的
                <span className="hidden sm:inline">书架</span>
              </button>
              <button
                type="button"
                onClick={() => goShelf('friends')}
                className={`px-2.5 sm:px-3 py-1 rounded-md border whitespace-nowrap transition ${
                  shelfTab === 'friends'
                    ? darkChrome
                      ? 'ui-sel-dark'
                      : 'ui-sel-light'
                    : darkChrome
                    ? 'border-transparent text-[#9e9588] hover:text-[#ebe4d9]'
                    : 'border-transparent text-[#786f63] hover:text-[#2f2923]'
                }`}
              >
                好友
                <span className="hidden sm:inline">书架</span>
                <span
                  className={`ml-1 px-1.5 py-0.5 rounded f-mono text-[9px] ${
                    darkChrome ? 'bg-[#463f37] text-[#ede7dc]' : 'bg-[#e6dfd2] text-[#574e43]'
                  }`}
                >
                  {friendsCount}
                </span>
              </button>
            </div>

            {/* Right Actions: Global Theme Picker + Friend Invites + Profile + Logout */}
            <div className="flex items-center gap-1.5 shrink-0">
              <CanvasThemePicker
                themeId={canvasTheme.id}
                onSelectTheme={(id) => {
                  handleSelectCanvasTheme(id);
                  const found = CANVAS_THEMES.find((t) => t.id === id);
                  if (found) showToast(`全局画布已切换为「${found.name}」并自动记忆`);
                }}
                darkChrome={darkChrome}
              />

              <button
                type="button"
                onClick={() => setFriendsModalOpen(true)}
                title="好友邀请与权限"
                className={`px-2 sm:px-2.5 py-1 rounded-md border text-xs flex items-center gap-1 whitespace-nowrap transition ${
                  darkChrome
                    ? 'border-[#3e3831] bg-[#2a2622] text-[#e5dfd4] hover:border-[#63594d]'
                    : 'border-[#dfd8cb] bg-[#fffdf9]/85 text-[#595147] hover:border-[#bfb4a2] hover:bg-[#fffdf9]'
                }`}
              >
                <Users className="w-3.5 h-3.5 sm:hidden" />
                <span className="hidden sm:inline">邀请</span>
                {incomingCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#b84a39] text-white text-[10px] font-bold flex items-center justify-center">
                    {incomingCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                title="点击复制我的唯一短 ID"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(user.shortId);
                    showToast(`已复制我的唯一 ID：${user.shortId}`);
                  } catch {
                    showToast(`我的唯一 ID：${user.shortId}`);
                  }
                }}
                className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs whitespace-nowrap transition ${
                  darkChrome
                    ? 'border-[#4a433b] bg-[#302c27] text-[#f0eae0] hover:border-[#6e6457]'
                    : 'ui-sel-light hover:bg-[#faf6ee]'
                }`}
              >
                <span className="w-2 h-2 rounded-full border border-black/15" style={{ background: user.avatarBg }} />
                <span>{user.nickname}</span>
                <span className="f-mono opacity-60 text-[10.5px]">{user.shortId}</span>
              </button>

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                title="切换账号"
                className={`p-1.5 sm:px-2 sm:py-1 rounded-md border text-xs whitespace-nowrap inline-flex items-center gap-1 transition ${
                  darkChrome
                    ? 'border-[#3e3831] bg-[#2a2622] text-[#d6cfc3] hover:border-[#63594d]'
                    : 'border-[#dfd8cb] bg-[#fffdf9]/85 text-[#665d52] hover:border-[#bfb4a2] hover:bg-[#fffdf9]'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">切换</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                title="退出登录"
                className={`p-1.5 rounded-md border transition ${
                  darkChrome
                    ? 'border-[#3e3831] bg-[#2a2622] text-[#c7bfb2] hover:border-red-400/70 hover:text-red-300'
                    : 'border-[#dfd8cb] bg-[#fffdf9]/85 text-[#7a7165] hover:border-red-400/80 hover:text-red-600'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* VIEWS */}
        {view === 'shelf' && (
          <BookshelfView
            shelfTab={shelfTab}
            darkCanvas={darkChrome}
            myBooks={myBooks}
            friends={friendsData.friends}
            selectedFriendId={selectedFriendId}
            friendBooks={friendBooks}
            loadingBooks={loadingBooks}
            onSelectFriend={(id) => {
              setSelectedFriendId(id);
              loadFriendBooks(id);
            }}
            onOpenBook={handleOpenBook}
            onCreateBook={handleCreateBook}
            onDeleteBook={handleDeleteBook}
            onOpenFriendsModal={() => setFriendsModalOpen(true)}
          />
        )}

        {view === 'cover' && currentBook && (
          <CoverView
            book={currentBook}
            readOnly={readOnly}
            darkCanvas={darkChrome}
            saveStatus={saveStatus}
            onBackShelf={() => goShelf(shelfTab)}
            onOpenSpread={handleOpenSpread}
            onUpdateCover={handleUpdateCover}
            onToast={showToast}
          />
        )}

        {view === 'spread' && currentBook && (
          <SpreadStudio
            book={currentBook}
            spreadIdx={spreadIdx}
            editingSide={activeSide}
            selectedPhotoIdx={selectedPhotoIdx}
            selectedStickerId={selectedStickerId}
            readOnly={readOnly}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            saveStatus={saveStatus}
            canvasTheme={canvasTheme}
            leftPageRef={leftPageRef}
            rightPageRef={rightPageRef}
            spreadRef={spreadRef}
            onCloseToCover={() => {
              setSelectedStickerId(null);
              setView('cover');
            }}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onJumpSpread={handleJumpSpread}
            onAppendSpread={handleAppendSpread}
            onDeleteSpread={handleDeleteSpread}
            onOpenExportModal={() => setExportModalOpen(true)}
            onOpenUploadModal={(side) => setUploadModalSide(side)}
            onOpenCropModal={() => setCropModalOpen(true)}
            onChangeEditingSide={(s) => {
              setEditingSide(s);
              setSelectedPhotoIdx(0);
              setSelectedStickerId(null);
            }}
            onSelectPhoto={handleSelectPhoto}
            onSelectPhotoIdx={(idx) => {
              setSelectedPhotoIdx(idx);
              setSelectedStickerId(null);
            }}
            onApplyTemplate={handleApplyTemplate}
            onSetPageBg={handleSetPageBg}
            onSetPageDepth={handleSetPageDepth}
            onSetPageAccent={handleSetPageAccent}
            onUpdatePhoto={handleUpdatePhoto}
            onResetCaptionPos={handleResetCaptionPos}
            onDragCaption={handleDragCaption}
            onSelectSticker={handleSelectSticker}
            onAddSticker={handleAddSticker}
            onDropSticker={handleAddSticker}
            onMoveSticker={handleMoveSticker}
            onUpdateSticker={handleUpdateSticker}
            onDeleteSticker={handleDeleteSticker}
            onToast={showToast}
          />
        )}

        {/* MODALS */}
        <UploadModal
          open={Boolean(uploadModalSide)}
          side={uploadModalSide || 'left'}
          initialPhotos={modalInitialPhotos}
          onClose={() => setUploadModalSide(null)}
          onGenerate={handleGeneratePageFromDraft}
          onToast={showToast}
        />

        <CropModal
          open={cropModalOpen}
          photo={activePhotoForCrop}
          photoIndex={selectedPhotoIdx}
          onClose={() => setCropModalOpen(false)}
          onApplyCrop={(patch) => handleUpdatePhoto(patch, true)}
          onToast={showToast}
        />

        <FriendsModal
          open={friendsModalOpen}
          user={user}
          friendsData={friendsData}
          onClose={() => setFriendsModalOpen(false)}
          onRefreshFriends={async () => {
            await loadMyData();
            if (shelfTab === 'friends' && selectedFriendId) {
              await loadFriendBooks(selectedFriendId);
            }
          }}
          onVisitFriend={(shortId) => {
            setFriendsModalOpen(false);
            setSelectedFriendId(shortId);
            setShelfTab('friends');
            setView('shelf');
            loadFriendBooks(shortId);
          }}
          onToast={showToast}
        />

        <ExportModal
          open={exportModalOpen}
          book={currentBook}
          spreadIdx={spreadIdx}
          leftPageRef={leftPageRef}
          rightPageRef={rightPageRef}
          spreadRef={spreadRef}
          onClose={() => setExportModalOpen(false)}
          onToast={showToast}
        />

        {authModalOpen && (
          <AuthView
            isModal
            demoEnabled={demoEnabled}
            onAuthSuccess={handleAuthSuccess}
            onClose={() => setAuthModalOpen(false)}
          />
        )}

        {/* TOAST */}
        <div
          className={`fixed bottom-14 left-1/2 -translate-x-1/2 z-[80] pointer-events-none transition-opacity duration-300 px-4 py-2 rounded-lg text-xs ${
            darkChrome
              ? 'bg-[#332e28]/95 text-[#faf6ef] border border-[#595045] shadow-xl'
              : 'bg-[#fffdf9]/95 text-[#2f2923] border border-[#d6ccbc] shadow-[0_12px_28px_-8px_rgba(58,48,34,0.22)]'
          } ${toastMsg ? 'opacity-100' : 'opacity-0'}`}
        >
          {toastMsg}
        </div>
      </div>

      {/* Dedicated Full-Book Print Layout for PDF Export */}
      <PrintBookView book={currentBook} />
    </>
  );
}
