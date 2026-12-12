import React from 'react';
import { Trash2, Plus, UserPlus, BookOpen, Pencil, ArrowUpRight } from 'lucide-react';
import CoverFace from './CoverFace';
import { formatRelativeTime } from '../utils/api';

export default function BookshelfView({
  shelfTab,
  darkCanvas = false,
  myBooks,
  friends,
  selectedFriendId,
  friendBooks,
  friendPermission = 'read',
  loadingBooks,
  onSelectFriend,
  onOpenBook,
  onCreateBook,
  onOpenLazyModal,
  onDeleteBook,
  onOpenFriendsModal
}) {
  const isMine = shelfTab === 'mine';
  const books = isMine ? myBooks : friendBooks;
  const selectedFriend = friends.find((f) => f.shortId === selectedFriendId) || null;

  const borderRule = darkCanvas ? 'border-white/14' : 'border-[#181715]/14';
  const mutedInk = darkCanvas ? 'text-[#a39d93]' : 'text-[#6e6a63]';
  const strongInk = darkCanvas ? 'text-[#f5f2eb]' : 'text-[#181715]';

  return (
    <section className="max-w-[1220px] mx-auto px-4 sm:px-8 py-7 sm:py-11 space-y-7 sm:space-y-10">
      {/* MUSEUM-BOOKSTORE EXHIBITION HEADER */}
      <div className={`border-t border-b py-5 sm:py-6 ${borderRule} flex flex-wrap items-end justify-between gap-5`}>
        <div className="space-y-1.5">
          <div className={`flex items-center gap-2.5 text-[10.5px] f-mono tracking-[0.2em] uppercase ${mutedInk}`}>
            <span>memoryAlbumm / CATALOGUE</span>
            <span className="opacity-35">—</span>
            <span>{String(books.length).padStart(2, '0')} EDITIONS</span>
          </div>
          <h1 className={`text-2xl sm:text-[34px] leading-tight font-semibold tracking-[0.02em] f-serif ${strongInk}`}>
            {isMine ? '我的纪念册书架' : selectedFriend ? `${selectedFriend.nickname} 的私藏书架` : '好友的纪念册书架'}
          </h1>
          <p className={`text-xs ${mutedInk} hidden sm:block`}>
            {isMine
              ? '独立实体画册馆藏 · 翻开即读，随时排版精修、导出印刷级 PDF 与翻书视频'
              : '受邀互看私密画册馆藏 · 支持好友独立授权只读或协同排版'}
          </p>
        </div>

        {/* Friend Selector Strip */}
        {!isMine && (
          <div className="flex flex-wrap items-center gap-2">
            {friends.length > 0 ? (
              friends.map((f) => {
                const active = selectedFriendId === f.shortId;
                return (
                  <button
                    key={f.shortId}
                    type="button"
                    onClick={() => onSelectFriend(f.shortId)}
                    className={`px-3 py-1.5 rounded-[3px] text-xs flex items-center gap-2 border transition ${
                      active
                        ? darkCanvas
                          ? 'ui-sel-dark'
                          : 'ui-sel-light'
                        : darkCanvas
                        ? 'bg-white/[0.04] text-[#b8b1a5] border-white/14 hover:border-white/35'
                        : 'bg-white/75 text-[#5c5852] border-[#181715]/14 hover:bg-white hover:border-[#181715]/40'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full border border-black/15" style={{ background: f.avatarBg }} />
                    <span className="font-medium">{f.nickname}</span>
                    <span className="f-mono text-[10px] opacity-60">{f.shortId}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] f-mono ${
                        f.theirGrant === 'edit'
                          ? darkCanvas
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/50'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : darkCanvas
                          ? 'bg-white/8 text-[#a8a296]'
                          : 'bg-[#181715]/6 text-[#6e6a63]'
                      }`}
                    >
                      {f.theirGrant === 'edit' ? 'CO-EDIT' : 'READ'}
                    </span>
                  </button>
                );
              })
            ) : (
              <button
                type="button"
                onClick={onOpenFriendsModal}
                className={`px-4 py-2 rounded-[3px] text-xs flex items-center gap-1.5 transition ${
                  darkCanvas ? 'ui-cta-dark' : 'ui-cta-light'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>通过好友 ID 发送书架邀请</span>
              </button>
            )}
          </div>
        )}

        {/* Clear Sharp-Edged Dual CTAs on Own Shelf */}
        {isMine && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenLazyModal}
              className={`px-4 sm:px-5 h-9 rounded-[3px] text-xs transition whitespace-nowrap inline-flex items-center gap-2 ${
                darkCanvas ? 'ui-cta-dark' : 'ui-cta-light'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>懒人一键成书</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-75" />
            </button>
            <button
              type="button"
              onClick={onCreateBook}
              className={`px-3.5 sm:px-4 h-9 rounded-[3px] border text-xs tracking-[0.06em] transition whitespace-nowrap inline-flex items-center gap-1.5 ${
                darkCanvas
                  ? 'border-white/20 bg-white/[0.04] text-[#f2eee7] hover:border-white/50 hover:bg-white/[0.08]'
                  : 'border-[#181715]/22 bg-white/80 text-[#181715] hover:border-[#181715] hover:bg-white'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新建空白纪念册</span>
            </button>
          </div>
        )}
      </div>

      {/* Friend Permission Notice Strip */}
      {!isMine && selectedFriend && (
        <div
          className={`px-4 py-2.5 rounded-[3px] border text-xs flex flex-wrap items-center justify-between gap-2 ${
            friendPermission === 'edit'
              ? darkCanvas
                ? 'bg-emerald-950/35 border-emerald-700/45 text-emerald-200'
                : 'bg-[#f1f8f4] border-emerald-700/25 text-emerald-950'
              : darkCanvas
              ? 'bg-white/[0.04] border-white/14 text-[#c2bcb2]'
              : 'bg-white/75 border-[#181715]/14 text-[#4c4842]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Pencil className={`w-3.5 h-3.5 ${friendPermission === 'edit' ? '' : 'opacity-45'}`} />
            <span>
              {friendPermission === 'edit'
                ? `${selectedFriend.nickname} 已为你开启共同编辑权限：翻开任意纪念册即可协同排版、换图、加字与贴纸（删除整本仅限作者）`
                : `${selectedFriend.nickname} 当前开放只读翻阅权限，可沉浸式浏览全部纪念册并导出 PDF / 视频`}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenFriendsModal}
            className="underline text-[11px] opacity-80 hover:opacity-100 shrink-0"
          >
            管理我的书架授权
          </button>
        </div>
      )}

      {/* BOOKSTORE GALLERY SHELF GRID */}
      {!isMine && friends.length === 0 ? (
        <div className="studio-panel-surface rounded-[3px] p-12 text-center space-y-3.5">
          <div className="f-mono text-[10px] tracking-[0.22em] text-[#78746c]">PRIVATE ARCHIVE SHARING</div>
          <div className="text-base font-semibold f-serif text-[#181715]">还没有已互通书架的好友</div>
          <p className="text-xs text-[#6e6a63] max-w-md mx-auto leading-relaxed">
            输入好友的唯一短 ID（如 <span className="f-mono text-[#181715] font-semibold">ZN-30916</span>
            ）发送查看邀请，对方同意后即可翻阅彼此的精装纪念册，并可随时独立切换只读或共同编辑权限。
          </p>
          <button
            type="button"
            onClick={onOpenFriendsModal}
            className="px-5 py-2.5 rounded-[3px] ui-cta-light text-xs transition"
          >
            打开好友邀请中心
          </button>
        </div>
      ) : loadingBooks ? (
        <div className="py-24 text-center f-mono text-xs tracking-[0.22em] opacity-45">
          LOADING CATALOGUE...
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10 sm:gap-x-10 sm:gap-y-12 pt-1">
          {books.map((b, idx) => (
            <article
              key={b.id}
              onClick={() => onOpenBook(b.id)}
              className="group cursor-pointer flex flex-col items-center relative"
            >
              {/* 3D Hardcover Book Specimen */}
              <div className="book-scene w-full max-w-[216px] relative">
                <div className="closed-book aspect-[3/4.1] w-full rounded-[3px] shadow-[0_26px_52px_-16px_rgba(12,14,18,0.38)] relative">
                  <div className="spine-crease z-20" />
                  <div className="page-thickness" />
                  <div className="w-full h-full rounded-[3px] overflow-hidden border border-black/15">
                    <CoverFace book={b} size="mini" />
                  </div>
                </div>
                {isMine && (
                  <button
                    type="button"
                    title="删除纪念册"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteBook(b);
                    }}
                    className="sm:opacity-0 sm:group-hover:opacity-100 transition absolute -top-2 -right-2 z-30 w-7 h-7 rounded-[2px] bg-[#fbfaf7] border border-[#181715]/20 text-[#5c5852] hover:text-red-600 hover:border-red-500/60 shadow-md flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Museum Plinth Rule */}
              <div
                className={`w-full max-w-[216px] h-px mt-5 mb-3 ${
                  darkCanvas ? 'shelf-plinth-dark' : 'shelf-plinth-light'
                }`}
              />

              {/* Gallery Catalog Metadata Label */}
              <div className="w-full max-w-[216px] flex items-start justify-between gap-2 text-left">
                <div className="min-w-0">
                  <div className={`text-[13px] font-semibold tracking-[0.04em] f-serif truncate ${strongInk} group-hover:underline underline-offset-4`}>
                    {b.title}
                  </div>
                  <div className={`text-[10px] f-mono mt-0.5 tracking-[0.08em] ${mutedInk}`}>
                    {(b.spreads?.length || 1) * 2}P · {formatRelativeTime(b.updatedAt)}
                  </div>
                </div>
                <span className={`f-mono text-[9.5px] tracking-[0.14em] shrink-0 pt-0.5 opacity-55 ${strongInk}`}>
                  NO.{String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            </article>
          ))}

          {/* Architectural Quick-Create Edition Slot */}
          {isMine && (
            <div
              onClick={onOpenLazyModal}
              className="cursor-pointer flex flex-col items-center group"
            >
              <div
                className={`w-full max-w-[216px] aspect-[3/4.1] rounded-[3px] border border-dashed transition flex flex-col items-center justify-between p-5 text-center ${
                  darkCanvas
                    ? 'border-white/22 bg-white/[0.03] group-hover:bg-white/[0.07] group-hover:border-white/55 text-[#bdb7ad] group-hover:text-white'
                    : 'border-[#181715]/24 bg-white/45 group-hover:bg-white/90 group-hover:border-[#181715] text-[#59554e] group-hover:text-[#181715]'
                }`}
              >
                <span className="f-mono text-[9px] tracking-[0.22em] opacity-55 self-start">NEW EDITION</span>
                <div className="flex flex-col items-center gap-2.5">
                  <span className="w-10 h-10 rounded-[2px] border border-current flex items-center justify-center opacity-80 group-hover:scale-105 transition">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold tracking-[0.08em] f-serif">懒人一键成书</div>
                    <div className="text-[10px] opacity-65">批量传图 · 6 套整书主题</div>
                  </div>
                </div>
                <span className="f-mono text-[9px] tracking-[0.18em] opacity-45 self-end">+ AUTO BOOK</span>
              </div>
              <div
                className={`w-full max-w-[216px] h-px mt-5 mb-3 ${
                  darkCanvas ? 'shelf-plinth-dark' : 'shelf-plinth-light'
                }`}
              />
              <div className={`w-full max-w-[216px] flex items-center justify-between text-[10px] f-mono ${mutedInk}`}>
                <span>BATCH CREATE</span>
                <span>→</span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
