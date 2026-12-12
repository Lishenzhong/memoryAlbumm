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
  const [updatingPermId, setUpdatingPermId] = useState('');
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

  const handleTogglePermission = async (f, nextPerm) => {
    if ((f.myGrant || 'read') === nextPerm || updatingPermId) return;
    setUpdatingPermId(f.shortId);
    try {
      await api.updateFriendPermission(f.shortId, nextPerm);
      onToast?.(
        nextPerm === 'edit'
          ? `已授权 ${f.nickname} 共同编辑你的书架（删除整本仍仅限你本人）`
          : `已将 ${f.nickname} 对你书架的权限调整为只可读`
      );
      await onRefreshFriends();
    } catch (err) {
      onToast?.(err.message || '权限更新失败');
    } finally {
      setUpdatingPermId('');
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141416]/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#fbfaf7] rounded-[3px] shadow-[0_28px_72px_-16px_rgba(14,14,16,0.36)] border border-[#181715]/18 overflow-hidden max-h-[88vh] flex flex-col text-[#181715]">
        <div className="px-6 py-4 border-b border-[#181715]/12 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-sm font-semibold text-[#181715] f-serif tracking-wide">好友书架权限与邀请</h3>
            <div className="flex items-center gap-1.5 text-xs text-[#6e6a63] mt-0.5">
              <span>我的唯一 ID：</span>
              <span className="f-mono text-[#181715] font-semibold">{user.shortId}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="p-0.5 rounded-[2px] hover:bg-[#181715]/8 text-[#5c5852]"
                title="复制 ID"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[2px] border border-[#181715]/14 bg-white hover:border-[#181715]/50 text-[#5c5852] flex items-center justify-center text-xs transition"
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
                className="flex-1 px-3.5 py-2 rounded-[3px] bg-white border border-[#181715]/18 text-xs f-mono text-[#181715] focus:outline-none focus:border-[#181715]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-[3px] ui-cta-light text-xs disabled:opacity-50 transition"
              >
                {submitting ? '发送中' : '邀请'}
              </button>
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="附言（可选）：想看看你最新做的纪念册~"
              className="w-full px-3.5 py-1.5 rounded-[3px] border border-[#181715]/14 bg-white text-xs text-[#181715] focus:outline-none focus:border-[#181715]"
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
                    className="flex items-center justify-between gap-2 p-3 rounded-[3px] bg-white border border-[#181715]/14"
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
                    className="flex items-center justify-between p-2.5 rounded-[3px] bg-[#f4f2ed] border border-[#181715]/14 text-xs"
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
                {friends.map((f) => {
                  const myGrant = f.myGrant === 'edit' ? 'edit' : 'read';
                  const theirGrant = f.theirGrant === 'edit' ? 'edit' : 'read';
                  const isBusy = updatingPermId === f.shortId;
                  return (
                    <div
                      key={f.shortId}
                      className="p-3 rounded-[3px] border border-[#181715]/14 bg-white space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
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
                            <div className="text-[10px] text-[#8a8072] flex items-center gap-1.5">
                              <span>{f.bookCount} 本纪念册</span>
                              <span>·</span>
                              <span className={theirGrant === 'edit' ? 'text-[#2b6142] font-medium' : ''}>
                                TA允许你：{theirGrant === 'edit' ? '共同编辑' : '只读翻阅'}
                              </span>
                            </div>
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

                      <div className="pt-2 border-t border-[#181715]/10 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#6e6a63]">我对 TA 开放我的书架：</span>
                        <div className="inline-flex items-center p-0.5 rounded-[3px] bg-[#f4f2ed] border border-[#181715]/14">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTogglePermission(f, 'read')}
                            className={`px-2.5 py-0.5 rounded-[2px] border text-[10.5px] transition ${
                              myGrant === 'read' ? 'ui-sel-light' : 'border-transparent text-[#6e6a63] hover:text-[#181715]'
                            }`}
                          >
                            只可读
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTogglePermission(f, 'edit')}
                            className={`px-2.5 py-0.5 rounded-[2px] border text-[10.5px] transition ${
                              myGrant === 'edit'
                                ? 'bg-[#e8f2ec] border-[#2b6142]/45 text-[#1f4d32] font-semibold'
                                : 'border-transparent text-[#6e6a63] hover:text-[#181715]'
                            }`}
                          >
                            可共同编辑
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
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
