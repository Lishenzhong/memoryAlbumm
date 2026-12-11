import React from 'react';
import { Trash2, Plus, UserPlus } from 'lucide-react';
import CoverFace from './CoverFace';
import { formatRelativeTime } from '../utils/api';

export default function BookshelfView({
  shelfTab,
  darkCanvas = false,
  myBooks,
  friends,
  selectedFriendId,
  friendBooks,
  loadingBooks,
  onSelectFriend,
  onOpenBook,
  onCreateBook,
  onDeleteBook,
  onOpenFriendsModal
}) {
  const isMine = shelfTab === 'mine';
  const books = isMine ? myBooks : friendBooks;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-9 space-y-6 sm:space-y-8">
      <div
        className={`flex flex-wrap items-end justify-between gap-4 border-b pb-4 sm:pb-5 ${
          darkCanvas ? 'border-white/15' : 'border-[#ded7ca]'
        }`}
      >
        <div>
          <div className={`flex items-center gap-2 text-[11px] mb-1.5 ${darkCanvas ? 'text-[#afa699]' : 'text-[#7d7468]'}`}>
            <span
              className={`px-2 py-0.5 rounded border f-mono text-[10px] tracking-[0.16em] ${
                darkCanvas
                  ? 'bg-[#342f29] border-[#524a40] text-[#ede7dc]'
                  : 'bg-[#ebe4d7] border-[#d9cfbe] text-[#534a3f]'
              }`}
            >
              FOLIO ARCHIVE
            </span>
            <span className="hidden sm:inline">私人实体画册库 · 仅自己与已同意的好友可见</span>
          </div>
          <h1
            className={`text-xl sm:text-3xl font-bold tracking-tight f-serif ${
              darkCanvas ? 'text-[#f3eee5]' : 'text-[#2e2822]'
            }`}
          >
            {isMine ? '我的纪念册书架' : '好友的纪念册书架'}
          </h1>
        </div>

        {!isMine && (
          <div className="flex flex-wrap items-center gap-2">
            {friends.length > 0 ? (
              friends.map((f) => (
                <button
                  key={f.shortId}
                  type="button"
                  onClick={() => onSelectFriend(f.shortId)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border transition ${
                    selectedFriendId === f.shortId
                      ? darkCanvas
                        ? 'ui-sel-dark'
                        : 'ui-sel-light'
                      : darkCanvas
                      ? 'bg-[#2a2621]/80 text-[#b8afa2] border-[#3d3730] hover:border-[#63594d]'
                      : 'bg-[#faf8f4]/80 text-[#6e665a] border-[#e2dbd0] hover:bg-[#fffdf9] hover:border-[#cdc4b5]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full border border-black/15" style={{ background: f.avatarBg }} />
                  <span>{f.nickname}</span>
                  <span className="f-mono opacity-65">{f.shortId}</span>
                </button>
              ))
            ) : (
              <button
                type="button"
                onClick={onOpenFriendsModal}
                className={`px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition ${
                  darkCanvas ? 'ui-cta-dark' : 'ui-cta-light'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>通过好友 ID 发送书架邀请</span>
              </button>
            )}
          </div>
        )}

        {isMine && (
          <button
            type="button"
            onClick={onCreateBook}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-xs tracking-[0.12em] transition whitespace-nowrap flex items-center gap-1.5 ${
              darkCanvas ? 'ui-cta-dark' : 'ui-cta-light'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新建实体纪念册</span>
          </button>
        )}
      </div>

      {!isMine && friends.length === 0 ? (
        <div className="studio-panel-surface rounded-2xl p-12 text-center space-y-3">
          <div className="text-sm font-semibold text-[#2e2822]">还没有已互通书架的好友</div>
          <p className="text-xs text-[#7b7266] max-w-md mx-auto leading-relaxed">
            输入好友的唯一短 ID（如 <span className="f-mono text-[#3a332b]">ZN-30916</span>
            ）发送查看邀请，对方同意后即可只读翻阅彼此的精装纪念册。
          </p>
          <button
            type="button"
            onClick={onOpenFriendsModal}
            className="px-5 py-2 rounded-lg ui-cta-light text-xs transition"
          >
            打开好友邀请中心
          </button>
        </div>
      ) : loadingBooks ? (
        <div className="py-20 text-center f-mono text-xs tracking-widest text-zinc-400">
          LOADING SHELF...
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-9 pt-2">
          {books.map((b) => (
            <div
              key={b.id}
              onClick={() => onOpenBook(b.id)}
              className="group cursor-pointer flex flex-col items-center space-y-3 relative"
            >
              <div className="book-scene w-full max-w-[214px] relative">
                <div className="closed-book aspect-[3/4.1] w-full rounded-[4px] shadow-[0_24px_48px_-14px_rgba(12,14,18,0.34)] relative">
                  <div className="spine-crease z-20" />
                  <div className="page-thickness" />
                  <div className="w-full h-full rounded-[4px] overflow-hidden border border-black/15">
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
                    className="sm:opacity-0 sm:group-hover:opacity-100 transition absolute -top-2 -right-2 z-30 w-7 h-7 rounded-md bg-white border border-zinc-200 text-zinc-500 hover:text-red-600 hover:border-red-300 shadow-md flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="text-center">
                <div className={`text-xs font-bold tracking-wider f-serif ${darkCanvas ? 'text-[#f3eee5]' : 'text-[#2e2822]'}`}>
                  {b.title}
                </div>
                <div className={`text-[10.5px] f-mono mt-0.5 ${darkCanvas ? 'text-[#a89f92]' : 'text-[#7d7468]'}`}>
                  {(b.spreads?.length || 1) * 2}P · {formatRelativeTime(b.updatedAt)}
                </div>
              </div>
            </div>
          ))}

          {isMine && (
            <div
              onClick={onCreateBook}
              className="cursor-pointer flex flex-col items-center space-y-3 group"
            >
              <div
                className={`w-full max-w-[214px] aspect-[3/4.1] rounded-[4px] border border-dashed transition flex flex-col items-center justify-center gap-2 ${
                  darkCanvas
                    ? 'border-[#5c5348] bg-white/5 group-hover:bg-white/10 group-hover:border-[#9e9180] text-[#9e9588] group-hover:text-[#f3eee5]'
                    : 'border-[#cec5b5] bg-[#faf8f4]/55 group-hover:bg-[#fffdf9] group-hover:border-[#b5a996] text-[#8a8072] group-hover:text-[#2e2822] group-hover:shadow-md'
                }`}
              >
                <span className="w-10 h-10 rounded-full border border-current flex items-center justify-center text-xl opacity-70">
                  +
                </span>
                <span className="text-xs font-medium tracking-wider">新建一本刊物</span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
