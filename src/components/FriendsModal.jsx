import React, { useState } from 'react';
import { Copy, Check, UserMinus } from 'lucide-react';
import { api } from '../utils/api';

export default function FriendsModal({
  open,
  user,
  friendsData,
  onClose,
  onRefreshFriends,
  onVisitFriend,
  onToast
}) {
  const [targetId, setTargetId] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open || !user) return null;

  const { friends = [], incomingRequests = [], outgoingRequests = [] } = friendsData;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(user.shortId);
      setCopied(true);
      onToast?.(`已复制我的唯一 ID：${user.shortId}`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast?.(`我的 ID：${user.shortId}`);
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    const cleaned = targetId.trim().toUpperCase();
    if (!cleaned) {
      onToast?.('请输入好友唯一 ID，例如 ZN-30916');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.inviteFriend(cleaned, note.trim());
      setTargetId('');
      setNote('');
      onToast?.(res.message || '邀请已发送');
      await onRefreshFriends();
    } catch (err) {
      onToast?.(err.message || '发送邀请失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespond = async (reqId, action, nickname) => {
    try {
      await api.respondFriendRequest(reqId, action);
      onToast?.(action === 'accept' ? `已同意 ${nickname}，现在可以互看书架啦` : `已拒绝 ${nickname} 的请求`);
      await onRefreshFriends();
    } catch (err) {
      onToast?.(err.message || '处理请求失败');
    }
  };

  const handleRemoveFriend = async (f) => {
    if (!window.confirm(`确定解除与 ${f.nickname} (${f.shortId}) 的好友书架互通吗？`)) return;
    try {
      await api.removeFriend(f.shortId);
      onToast?.(`已解除与 ${f.nickname} 的好友关系`);
      await onRefreshFriends();
    } catch (err) {
      onToast?.(err.message || '操作失败');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26211b]/45 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#f7f4ee] rounded-2xl shadow-[0_24px_60px_-16px_rgba(52,44,32,0.24)] border border-[#e2dbd0] overflow-hidden max-h-[88vh] flex flex-col text-[#2f2923]">
        <div className="px-6 py-4 border-b border-[#e5dfd3] flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-sm font-bold text-[#2e2822]">好友书架权限与邀请</h3>
            <div className="flex items-center gap-1.5 text-xs text-[#857b6e] mt-0.5">
              <span>我的唯一 ID：</span>
              <span className="f-mono text-[#3a332b] font-semibold">{user.shortId}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="p-0.5 rounded hover:bg-[#ece7dd] text-[#6d6559]"
                title="复制 ID"
              >
                {copied ? <Check className="w-3 h-3 text-[#6d7a5b]" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-md bg-[#ece7dd] hover:bg-[#e3dcd0] text-[#6d6559] flex items-center justify-center text-xs transition"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          <form onSubmit={handleSendInvite} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                placeholder="输入好友 ID，例如 ZN-30916"
                className="flex-1 px-3.5 py-2 rounded-lg bg-[#fffdf9] border border-[#dfd8cb] text-xs f-mono text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg ui-cta-light text-xs disabled:opacity-50 transition"
              >
                {submitting ? '发送中' : '邀请'}
              </button>
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="附言（可选）：想看看你最新做的纪念册~"
              className="w-full px-3.5 py-1.5 rounded-lg border border-[#e5dfd3] bg-[#faf8f4] text-xs text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
            />
          </form>

          {/* Incoming Requests */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#595147]">
              收到的查看请求（{incomingRequests.length}）
            </div>
            {incomingRequests.length ? (
              <div className="space-y-2">
                {incomingRequests.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#fffdf9] border border-[#e4ddd1]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 text-white"
                        style={{ background: inv.avatarBg }}
                      >
                        {inv.nickname?.[0] || '?'}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#2e2822]">
                          {inv.nickname}{' '}
                          <span className="f-mono text-[#8a8072] font-normal">{inv.shortId}</span>
                        </div>
                        <div className="text-[11px] text-[#7c7367] truncate">
                          {inv.note || '请求互看纪念册书架'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRespond(inv.id, 'accept', inv.nickname)}
                        className="px-3 py-1 rounded-md ui-cta-light text-[11px] transition"
                      >
                        同意
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRespond(inv.id, 'reject', inv.nickname)}
                        className="px-2.5 py-1 rounded-md bg-[#faf8f4] border border-[#e2dbd0] text-[#7c7367] text-[11px] hover:border-[#c8beae] transition"
                      >
                        拒绝
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[#918779] py-1.5">暂无待处理申请</div>
            )}
          </div>

          {/* Outgoing Pending */}
          {outgoingRequests.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#595147]">我发出的邀请（等待同意）</div>
              <div className="space-y-1.5">
                {outgoingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#f5efe2] border border-[#e4d7be] text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                        style={{ background: req.avatarBg }}
                      >
                        {req.nickname?.[0]}
                      </span>
                      <span>
                        {req.nickname} <span className="f-mono text-[#8a8072]">{req.shortId}</span>
                      </span>
                    </div>
                    <span className="text-[11px] text-[#8a6d3b]">待对方同意</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approved Friends */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#595147]">已互为好友（{friends.length}）</div>
            {friends.length ? (
              <div className="space-y-2">
                {friends.map((f) => (
                  <div
                    key={f.shortId}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-[#e4ddd1] bg-[#fffdf9] shadow-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 text-white"
                        style={{ background: f.avatarBg }}
                      >
                        {f.nickname?.[0]}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#2e2822] truncate">
                          {f.nickname} <span className="f-mono text-[#8a8072]">{f.shortId}</span>
                        </div>
                        <div className="text-[10px] text-[#8a8072]">{f.bookCount} 本纪念册</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onVisitFriend(f.shortId)}
                        className="px-3 py-1 rounded-md border border-[#ded7ca] bg-[#faf8f4] hover:bg-[#f2eee6] text-[11px] text-[#3a332b] transition"
                      >
                        看TA书架
                      </button>
                      <button
                        type="button"
                        title="解除好友"
                        onClick={() => handleRemoveFriend(f)}
                        className="p-1.5 rounded-md text-[#918779] hover:text-red-500 hover:bg-red-50 transition"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-[#918779] py-1.5">暂无好友，输入上方 ID 即可发出邀请</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
