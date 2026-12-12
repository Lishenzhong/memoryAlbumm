import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LogOut, RefreshCw, Users } from 'lucide-react';
import { api } from './utils/api';
import { TEMPLATES, CANVAS_THEMES, getTemplatesForCount } from './data/presets';
import {
  detectBookStyle,
  buildThemedEmptySpread,
  generateCohesivePageForBook
} from './data/bookThemes';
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
import LazyBookModal from './components/LazyBookModal';
import { bookSound } from './utils/bookSound';

const CANVAS_THEME_STORAGE_KEY = 'folio_canvas_theme';
const EMPTY_PHOTOS = [];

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
  const [friendPermission, setFriendPermission] = useState('read'); // 'read' | 'edit'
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
  const [lazyModalOpen, setLazyModalOpen] = useState(false);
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
  const pendingSaveRef = useRef(null);
  const openBookReqRef = useRef(0);

  const leftPageRef = useRef(null);
  const rightPageRef = useRef(null);
  const spreadRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2600);
  }, []);

  const isFriendShelf = shelfTab === 'friends';
  const readOnly = isFriendShelf ? friendPermission !== 'edit' : false;
  const activeBookList = isFriendShelf ? friendBooks : myBooks;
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
        setFriendPermission(res.permission === 'edit' ? 'edit' : 'read');
      } catch (err) {
        setFriendBooks([]);
        setFriendPermission('read');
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

  const commitSaveBook = useCallback(
    async (bookSnapshot, targetIsFriendShelf) => {
      if (!bookSnapshot) return;
      try {
        const res = await api.updateBook(bookSnapshot.id, {
          title: bookSnapshot.title,
          sub: bookSnapshot.sub,
          coverBg: bookSnapshot.coverBg,
          coverDepth: bookSnapshot.coverDepth,
          coverLayout: bookSnapshot.coverLayout,
          coverImg: bookSnapshot.coverImg,
          spreads: bookSnapshot.spreads
        });
        const updateList = targetIsFriendShelf ? setFriendBooks : setMyBooks;
        updateList((prev) =>
          prev.map((b) => (b.id === bookSnapshot.id ? { ...b, updatedAt: res.book.updatedAt } : b))
        );
        setSaveStatus('saved');
      } catch (err) {
        setSaveStatus('');
        if (err?.status === 403 && (err?.code === 'PERMISSION_REVOKED' || targetIsFriendShelf)) {
          setFriendPermission('read');
          setUndoStack([]);
          setRedoStack([]);
          showToast(err.message || '好友已收回共同编辑权限，已自动切回只读模式');
          api.getFriends().then(setFriendsData).catch(() => {});
          try {
            const latest = await api.getBook(bookSnapshot.id);
            if (latest?.book) {
              setFriendBooks((prev) => prev.map((b) => (b.id === latest.book.id ? latest.book : b)));
            }
          } catch (getErr) {
            if (getErr?.status === 403 || getErr?.status === 404) {
              setView('shelf');
            }
            loadMyData();
          }
          return;
        }
        showToast(err.message || '保存失败');
      }
    },
    [showToast, loadMyData]
  );

  const cancelPendingSave = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    pendingSaveRef.current = null;
    setSaveStatus('');
  }, []);

  const flushPendingSave = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = pendingSaveRef.current;
    if (pending) {
      pendingSaveRef.current = null;
      commitSaveBook(pending.book, pending.isFriendShelf);
    }
  }, [commitSaveBook]);

  const scheduleSaveBook = useCallback(
    (updatedBook, targetIsFriendShelf) => {
      if (!updatedBook) return;
      setSaveStatus('saving');
      clearTimeout(saveTimerRef.current);
      pendingSaveRef.current = { book: updatedBook, isFriendShelf: targetIsFriendShelf };
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null;
        const pending = pendingSaveRef.current;
        pendingSaveRef.current = null;
        if (pending) {
          commitSaveBook(pending.book, pending.isFriendShelf);
        }
      }, 360);
    },
    [commitSaveBook]
  );

  const mutateCurrentBook = useCallback(
    (updater, recordUndo = false) => {
      if (readOnly || !currentBook) return;
      if (recordUndo) {
        setUndoStack((prev) => [...prev.slice(-24), JSON.stringify(currentBook.spreads)]);
        setRedoStack([]);
      }
      const targetIsFriendShelf = isFriendShelf;
      const updateList = targetIsFriendShelf ? setFriendBooks : setMyBooks;
      updateList((prev) =>
        prev.map((b) => {
          if (b.id !== currentBook.id) return b;
          const next = updater(b);
          scheduleSaveBook(next, targetIsFriendShelf);
          return next;
        })
      );
    },
    [readOnly, currentBook, isFriendShelf, scheduleSaveBook]
  );

  const handleAuthSuccess = (loggedUser) => {
    cancelPendingSave();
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
    cancelPendingSave();
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setUser(null);
    setMyBooks([]);
    setFriendBooks([]);
    setFriendPermission('read');
    setView('shelf');
    setShelfTab('mine');
    showToast('已退出登录');
  };

  const goShelf = (tab) => {
    flushPendingSave();
    const alreadyOnFriends = shelfTab === 'friends';
    setShelfTab(tab);
    setView('shelf');
    setSelectedStickerId(null);
    if (tab === 'friends' && alreadyOnFriends && selectedFriendId) {
      loadFriendBooks(selectedFriendId);
    }
  };

  const handleCreatedLazyBook = (book) => {
    setLazyModalOpen(false);
    setMyBooks((prev) => [book, ...prev]);
    setShelfTab('mine');
    setCurrentBookId(book.id);
    setSpreadIdx(0);
    setEditingSide('left');
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    setUndoStack([]);
    setRedoStack([]);
    setSaveStatus('');
    setView('cover');
    showToast(`《${book.title}》已一键成书！翻开后点「编辑」即可点选照片添加配文与贴纸`);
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

  const handleOpenBook = async (bookId) => {
    flushPendingSave();
    const reqId = ++openBookReqRef.current;
    setCurrentBookId(bookId);
    setSpreadIdx(0);
    setEditingSide('left');
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    setUndoStack([]);
    setRedoStack([]);
    setSaveStatus('');
    setView('cover');

    // Real-time refresh of book content & server-enforced permission
    const openingFromFriendShelf = shelfTab === 'friends';
    try {
      const res = await api.getBook(bookId);
      if (reqId !== openBookReqRef.current) return;
      if (res?.book) {
        if (openingFromFriendShelf) {
          setFriendBooks((prev) => prev.map((b) => (b.id === res.book.id ? res.book : b)));
          setFriendPermission(res.permission === 'edit' ? 'edit' : 'read');
        } else {
          setMyBooks((prev) => prev.map((b) => (b.id === res.book.id ? res.book : b)));
        }
      }
    } catch (err) {
      if (reqId !== openBookReqRef.current) return;
      if (err?.status === 403 || err?.status === 404) {
        setView('shelf');
        showToast(err.message || '无权访问该纪念册');
        loadMyData();
      }
    }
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
    const style = detectBookStyle(currentBook);
    const nextSpread = buildThemedEmptySpread(currentBook);
    mutateCurrentBook(
      (b) => ({
        ...b,
        spreads: [...b.spreads, nextSpread]
      }),
      true
    );
    setSpreadIdx(nextIdx);
    setEditingSide('left');
    setSelectedPhotoIdx(0);
    setSelectedStickerId(null);
    showToast(style ? `已新增《${style.theme.name}》同风格空白跨页` : '已新增空白跨页');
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
    const targetIsFriendShelf = isFriendShelf;
    const updateList = targetIsFriendShelf ? setFriendBooks : setMyBooks;
    updateList((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        const next = { ...b, spreads: restored };
        scheduleSaveBook(next, targetIsFriendShelf);
        return next;
      })
    );
    setSpreadIdx((idx) => Math.min(idx, Math.max(0, restored.length - 1)));
    showToast('已撤销');
  }, [undoStack, currentBook, readOnly, isFriendShelf, scheduleSaveBook, showToast]);

  const handleRedo = useCallback(() => {
    if (!redoStack.length || !currentBook || readOnly) return;
    const nextJson = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, JSON.stringify(currentBook.spreads)]);
    const restored = JSON.parse(nextJson);
    const targetIsFriendShelf = isFriendShelf;
    const updateList = targetIsFriendShelf ? setFriendBooks : setMyBooks;
    updateList((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        const next = { ...b, spreads: restored };
        scheduleSaveBook(next, targetIsFriendShelf);
        return next;
      })
    );
    setSpreadIdx((idx) => Math.min(idx, Math.max(0, restored.length - 1)));
    showToast('已重做');
  }, [redoStack, currentBook, readOnly, isFriendShelf, scheduleSaveBook, showToast]);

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
    const existingPage = currentBook?.spreads?.[spreadIdx]?.[side] || null;
    const cohesivePage = generateCohesivePageForBook({
      book: currentBook,
      spreadIdx,
      side,
      photos,
      currentPage: existingPage,
      forceRestyle: false
    });

    if (cohesivePage) {
      updatePageBySide(side, () => cohesivePage, true);
      setEditingSide(side);
      setSelectedPhotoIdx(0);
      setSelectedStickerId(null);
      setUploadModalSide(null);
      const style = detectBookStyle(currentBook);
      showToast(`已按《${style?.theme?.name || '本册'}》风格智能排版与点缀（${photos.length} 张图）`);
      return;
    }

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

  const handleRestyleCurrentPage = () => {
    if (!currentBook || readOnly) return;
    const page = currentBook.spreads?.[spreadIdx]?.[activeSide];
    if (!page || page.empty || !page.photos?.length) return;
    const cohesivePage = generateCohesivePageForBook({
      book: currentBook,
      spreadIdx,
      side: activeSide,
      photos: page.photos,
      currentPage: page,
      forceRestyle: true
    });
    if (!cohesivePage) return;
    updatePageBySide(activeSide, () => cohesivePage, true);
    setSelectedStickerId(null);
    const style = detectBookStyle(currentBook);
    showToast(`已为本页重新匹配《${style?.theme?.name || '本册'}》同风格版式与不重复点缀`);
  };

  const handleApplyTemplate = async (tplId) => {
    if (!currentBook) return;
    const page = currentBook.spreads[spreadIdx]?.[activeSide];
    const tpl = TEMPLATES.find((t) => t.id === tplId);
    if (!page || !tpl) return;

    let suggested = null;
    const isPlainWhite =
      (!page.bgType || page.bgType === 'white' || page.bgType === 'none') &&
      (!page.bgHex || page.bgHex.toUpperCase() === '#FFFFFF');
    if (tpl.usesBg && isPlainWhite) {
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
        // Preserve the page's existing theme/paper background when switching templates!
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
        } else if (next.templateId === 'lazy-swiss-bleed') {
          next.templateId = 'lazy-swiss-hero';
        } else if (next.templateId === 'lazy-film-bleed') {
          next.templateId = 'lazy-film-single';
        } else if (next.templateId === 'lazy-y2k-bleed') {
          next.templateId = 'lazy-y2k-window';
        } else if (next.templateId === 'lazy-couple-bleed') {
          next.templateId = 'lazy-couple-cinema';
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

  const handleDeletePhoto = (side, photoIdx) => {
    if (!currentBook || readOnly) return;
    const targetSide = side || activeSide;
    const curPage = currentBook.spreads?.[spreadIdx]?.[targetSide];
    const curPhotos = curPage?.photos || [];
    if (!curPhotos.length || photoIdx < 0 || photoIdx >= curPhotos.length) return;

    const nextCount = curPhotos.length - 1;
    const deletingDifferentSide = targetSide !== activeSide;

    const inferThemePrefix = (pageObj) => {
      const m = String(pageObj.templateId || '').match(/^(lazy-[a-z0-9]+-)/);
      if (m) return m[1];
      const note = String(pageObj.analysisNote || '');
      if (note.includes('瑞士大刊')) return 'lazy-swiss-';
      if (note.includes('高饱和杂志撞色')) return 'lazy-vivid-';
      if (note.includes('日常手绘手账')) return 'lazy-journal-';
      if (note.includes('千禧复古风')) return 'lazy-y2k-';
      if (note.includes('情侣私藏纪念')) return 'lazy-couple-';
      if (note.includes('复古胶片纪实')) return 'lazy-film-';
      return null;
    };

    updatePageBySide(
      targetSide,
      (p) => {
        const list = p.photos || [];
        if (photoIdx < 0 || photoIdx >= list.length) return p;
        const nextPhotos = list.filter((_, idx) => idx !== photoIdx);
        if (nextPhotos.length === 0) {
          return {
            empty: true,
            photos: [],
            stickers: p.stickers || []
          };
        }
        const curTpl = TEMPLATES.find((t) => t.id === p.templateId);
        let nextTemplateId = p.templateId;
        if (!curTpl || nextPhotos.length < curTpl.min || nextPhotos.length > curTpl.max) {
          const candidates = getTemplatesForCount(nextPhotos.length);
          const prefix = inferThemePrefix(p);
          const themeMatch = prefix
            ? candidates.find((t) => t.id.startsWith(prefix) && !t.id.endsWith('-bleed')) ||
              candidates.find((t) => t.id.startsWith(prefix))
            : null;
          nextTemplateId = (themeMatch || candidates[0] || TEMPLATES[0]).id;
        }
        return {
          ...p,
          empty: false,
          photos: nextPhotos,
          templateId: nextTemplateId
        };
      },
      true
    );

    setEditingSide(targetSide);
    setSelectedStickerId(null);
    setSelectedPhotoIdx((prev) => {
      if (nextCount <= 0) return 0;
      if (deletingDifferentSide) return Math.min(photoIdx, nextCount - 1);
      if (photoIdx < prev) return Math.min(Math.max(0, prev - 1), nextCount - 1);
      return Math.min(prev, nextCount - 1);
    });
    showToast(nextCount === 0 ? '已移除本页最后一张照片（可撤销）' : '已删除该照片（可撤销）');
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
    showToast('已删除贴纸（可撤销）');
  };

  const handleClearStickers = (side) => {
    const targetSide = side || activeSide;
    updatePageBySide(
      targetSide,
      (p) => ({
        ...p,
        stickers: []
      }),
      true
    );
    setSelectedStickerId(null);
    showToast('已清空本页贴纸（可撤销）');
  };

  if (booting) {
    return (
      <div className={`min-h-screen ${canvasTheme.cls} flex items-center justify-center f-mono text-xs tracking-[0.2em] ${canvasTheme.dark ? 'text-zinc-400' : 'text-zinc-500'}`}>
        LOADING memoryAlbumm...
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
      : `${isFriendShelf ? '好友书架' : '我的书架'} / ${currentBook?.title || ''}`;

  const modalInitialPhotos =
    uploadModalSide && currentBook?.spreads?.[spreadIdx]?.[uploadModalSide]?.photos
      ? currentBook.spreads[spreadIdx][uploadModalSide].photos
      : EMPTY_PHOTOS;

  const activePagePhotos = currentBook?.spreads?.[spreadIdx]?.[activeSide]?.photos || [];
  const safeSelectedPhotoIdx = Math.min(selectedPhotoIdx, Math.max(0, activePagePhotos.length - 1));
  const activePhotoForCrop = activePagePhotos[safeSelectedPhotoIdx] || null;

  return (
    <>
      <div className={`no-print min-h-screen ${canvasTheme.cls} ${darkChrome ? 'text-[#f2eee7]' : 'text-[#181715]'} antialiased transition-colors duration-300`}>
        {/* MACK BOOKS × READYMAG ARCHITECTURAL EDITORIAL TOP BAR */}
        <header
          className={`sticky top-0 z-50 h-[52px] backdrop-blur-xl border-b transition-colors ${
            darkChrome
              ? 'bg-[#141416]/90 border-white/15 text-[#f2eee7]'
              : 'bg-[#fbfaf7]/90 border-[#181715]/15 text-[#181715]'
          }`}
        >
          <div className="w-full h-full px-3 sm:px-6 flex items-center justify-between gap-3">
            {/* Editorial Serif Masthead (No clunky square box!) */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => goShelf('mine')}
                className="flex items-baseline gap-1.5 shrink-0 hover:opacity-70 transition"
              >
                <span className="font-semibold tracking-[0.04em] text-[15px] sm:text-[17px] f-serif whitespace-nowrap">
                  memoryAlbumm
                </span>
                <span className="hidden lg:inline f-mono text-[9px] tracking-[0.22em] opacity-40">
                  ED.
                </span>
              </button>
              <span
                className={`hidden md:inline-block w-px h-3.5 shrink-0 ${
                  darkChrome ? 'bg-white/15' : 'bg-[#181715]/15'
                }`}
              />
              <span className="hidden md:inline text-[11px] f-mono tracking-[0.06em] opacity-55 truncate max-w-[200px]">
                {breadcrumb}
              </span>
            </div>

            {/* Bare Minimal Architectural Underline Tab Navigation */}
            <nav className="flex items-center h-full gap-4 sm:gap-7 shrink-0">
              <button
                type="button"
                onClick={() => goShelf('mine')}
                className={`relative h-full px-1 text-[11.5px] sm:text-xs tracking-[0.08em] whitespace-nowrap inline-flex items-center transition ${
                  shelfTab === 'mine'
                    ? darkChrome
                      ? 'text-[#f7f4ed] font-semibold'
                      : 'text-[#181715] font-semibold'
                    : darkChrome
                    ? 'text-[#a39d93] hover:text-[#f2eee7]'
                    : 'text-[#757069] hover:text-[#181715]'
                }`}
              >
                <span>
                  我的<span className="hidden sm:inline">书架</span>
                </span>
                {shelfTab === 'mine' && (
                  <span
                    className={`absolute bottom-0 inset-x-0 h-[2px] ${
                      darkChrome ? 'bg-[#f3efe6]' : 'bg-[#181715]'
                    }`}
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => goShelf('friends')}
                className={`relative h-full px-1 text-[11.5px] sm:text-xs tracking-[0.08em] whitespace-nowrap inline-flex items-center gap-1.5 transition ${
                  shelfTab === 'friends'
                    ? darkChrome
                      ? 'text-[#f7f4ed] font-semibold'
                      : 'text-[#181715] font-semibold'
                    : darkChrome
                    ? 'text-[#a39d93] hover:text-[#f2eee7]'
                    : 'text-[#757069] hover:text-[#181715]'
                }`}
              >
                <span>
                  好友<span className="hidden sm:inline">书架</span>
                </span>
                <span className="f-mono text-[10px] opacity-55">[{friendsCount}]</span>
                {shelfTab === 'friends' && (
                  <span
                    className={`absolute bottom-0 inset-x-0 h-[2px] ${
                      darkChrome ? 'bg-[#f3efe6]' : 'bg-[#181715]'
                    }`}
                  />
                )}
              </button>
            </nav>

            {/* Right Utility Controls: Crisp Architectural Hairline Actions */}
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
                className={`px-2 sm:px-2.5 h-7 rounded-[3px] border text-[11px] tracking-wider flex items-center gap-1.5 whitespace-nowrap transition ${
                  darkChrome
                    ? 'border-white/15 bg-white/[0.04] text-[#ede8df] hover:border-white/35 hover:bg-white/[0.08]'
                    : 'border-[#181715]/15 bg-white/75 text-[#2e2c28] hover:border-[#181715]/45 hover:bg-white'
                }`}
              >
                <Users className="w-3.5 h-3.5 sm:hidden" />
                <span className="hidden sm:inline">邀请</span>
                {incomingCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#c9352b] text-white text-[9.5px] font-bold flex items-center justify-center">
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
                className={`hidden md:flex items-center gap-1.5 px-2.5 h-7 rounded-[3px] border text-[11px] whitespace-nowrap transition ${
                  darkChrome
                    ? 'border-white/20 bg-white/[0.05] text-[#f2eee7] hover:border-white/40'
                    : 'border-[#181715]/20 bg-white text-[#181715] hover:border-[#181715]/60'
                }`}
              >
                <span className="w-2 h-2 rounded-full border border-black/15" style={{ background: user.avatarBg }} />
                <span className="font-medium">{user.nickname}</span>
                <span className="f-mono opacity-55 text-[10px]">{user.shortId}</span>
              </button>

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                title="切换账号"
                className={`px-2 h-7 rounded-[3px] border text-[11px] whitespace-nowrap inline-flex items-center gap-1 transition ${
                  darkChrome
                    ? 'border-white/15 bg-white/[0.04] text-[#d6d0c5] hover:border-white/35 hover:text-white'
                    : 'border-[#181715]/15 bg-white/75 text-[#524e47] hover:border-[#181715]/45 hover:text-[#181715]'
                }`}
              >
                <RefreshCw className="w-3 h-3" />
                <span className="hidden lg:inline">切换</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                title="退出登录"
                className={`w-7 h-7 rounded-[3px] border inline-flex items-center justify-center transition ${
                  darkChrome
                    ? 'border-white/15 bg-white/[0.04] text-[#c7c0b4] hover:border-red-400/70 hover:text-red-300'
                    : 'border-[#181715]/15 bg-white/75 text-[#66615a] hover:border-red-500/60 hover:text-red-600'
                }`}
              >
                <LogOut className="w-3 h-3" />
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
            friendPermission={friendPermission}
            loadingBooks={loadingBooks}
            onSelectFriend={(id) => {
              const target = friendsData.friends.find((f) => f.shortId === id);
              setFriendPermission(target?.theirGrant === 'edit' ? 'edit' : 'read');
              setSelectedFriendId(id);
            }}
            onOpenBook={handleOpenBook}
            onCreateBook={handleCreateBook}
            onOpenLazyModal={() => setLazyModalOpen(true)}
            onDeleteBook={handleDeleteBook}
            onOpenFriendsModal={() => setFriendsModalOpen(true)}
          />
        )}

        {view === 'cover' && currentBook && (
          <CoverView
            book={currentBook}
            readOnly={readOnly}
            isFriendBook={isFriendShelf}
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
            isExporting={exportModalOpen}
            isFriendBook={isFriendShelf}
            bookStyle={detectBookStyle(currentBook)}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            saveStatus={saveStatus}
            canvasTheme={canvasTheme}
            leftPageRef={leftPageRef}
            rightPageRef={rightPageRef}
            spreadRef={spreadRef}
            onExitEdit={() => setSelectedStickerId(null)}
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
            onRestylePage={handleRestyleCurrentPage}
            onSetPageBg={handleSetPageBg}
            onSetPageDepth={handleSetPageDepth}
            onSetPageAccent={handleSetPageAccent}
            onUpdatePhoto={handleUpdatePhoto}
            onDeletePhoto={handleDeletePhoto}
            onResetCaptionPos={handleResetCaptionPos}
            onDragCaption={handleDragCaption}
            onSelectSticker={handleSelectSticker}
            onAddSticker={handleAddSticker}
            onDropSticker={handleAddSticker}
            onMoveSticker={handleMoveSticker}
            onUpdateSticker={handleUpdateSticker}
            onDeleteSticker={handleDeleteSticker}
            onClearStickers={handleClearStickers}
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
          photoIndex={safeSelectedPhotoIdx}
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
            flushPendingSave();
            setFriendsModalOpen(false);
            const target = friendsData.friends.find((f) => f.shortId === shortId);
            setFriendPermission(target?.theirGrant === 'edit' ? 'edit' : 'read');
            const alreadyTarget = shelfTab === 'friends' && selectedFriendId === shortId;
            setSelectedFriendId(shortId);
            setShelfTab('friends');
            setView('shelf');
            if (alreadyTarget) {
              loadFriendBooks(shortId);
            }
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

        <LazyBookModal
          open={lazyModalOpen}
          onClose={() => setLazyModalOpen(false)}
          onCreatedBook={handleCreatedLazyBook}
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
          className={`fixed bottom-14 left-1/2 -translate-x-1/2 z-[80] pointer-events-none transition-opacity duration-300 px-4 py-2 rounded-[3px] text-[11.5px] tracking-wide ${
            darkChrome
              ? 'bg-[#f3efe6] text-[#141416] border border-white/20 shadow-2xl'
              : 'bg-[#181715] text-[#faf8f4] border border-black/20 shadow-[0_14px_32px_-8px_rgba(12,12,14,0.38)]'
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
