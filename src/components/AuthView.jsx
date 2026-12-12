import React, { useState } from 'react';
import { AVATAR_SWATCHES } from '../data/presets';
import { api } from '../utils/api';

export default function AuthView({ isModal = false, demoEnabled = false, onAuthSuccess, onClose }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [avatarBg, setAvatarBg] = useState('#1C1D20');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ username, password });
        onAuthSuccess(res.user);
      } else {
        const res = await api.register({ username, password, nickname, avatarBg });
        onAuthSuccess(res.user);
      }
    } catch (err) {
      setError(err.message || '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoUsername = 'linxiaoxia') => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ username: demoUsername, password: '123456' });
      onAuthSuccess(res.user);
    } catch (err) {
      setError(err.message || '演示账号登录失败');
    } finally {
      setLoading(false);
    }
  };

  const card = (
    <div className="w-full max-w-[430px] bg-[#fbfaf7] rounded-[3px] shadow-[0_28px_72px_-20px_rgba(14,14,16,0.34)] border border-[#181715]/18 p-7 sm:p-8 space-y-6 relative text-[#181715]">
      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 rounded-[2px] border border-[#181715]/14 bg-white hover:border-[#181715]/45 text-[#5c5852] flex items-center justify-center text-xs transition"
        >
          ✕
        </button>
      )}

      {/* Editorial Publication Colophon Header (Zero square boxed logo!) */}
      <div className="space-y-2 pb-4 border-b border-[#181715]/12">
        <div className="f-mono text-[9.5px] tracking-[0.24em] text-[#78746c]">
          PRIVATE EDITION · ARCHIVE ACCESS
        </div>
        <h1 className="text-2xl font-semibold text-[#181715] tracking-[0.04em] f-serif">
          memoryAlbumm
        </h1>
        <p className="text-xs text-[#6e6a63]">
          独立实体画册式私人纪念馆 · 唯一短 ID 好友互看与共编
        </p>
      </div>

      {/* Bare Minimal Underline Mode Switcher */}
      <div className="flex items-center gap-6 border-b border-[#181715]/12 text-xs">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`relative pb-2.5 tracking-[0.08em] transition ${
            mode === 'login' ? 'text-[#181715] font-semibold' : 'text-[#78746c] hover:text-[#181715]'
          }`}
        >
          账号登录
          {mode === 'login' && <span className="absolute bottom-[-1px] inset-x-0 h-[2px] bg-[#181715]" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`relative pb-2.5 tracking-[0.08em] transition ${
            mode === 'register' ? 'text-[#181715] font-semibold' : 'text-[#78746c] hover:text-[#181715]'
          }`}
        >
          注册新账号
          {mode === 'register' && <span className="absolute bottom-[-1px] inset-x-0 h-[2px] bg-[#181715]" />}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-[11px] text-[#5c5852] mb-1.5 tracking-wide">
            {mode === 'login' ? '用户名或唯一 ID（如 ZN-10482）' : '用户名（3~24 位字母/数字/下划线）'}
          </label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={mode === 'login' ? '输入用户名或 ZN-10482' : '例如：archive_2026'}
            className="w-full px-3.5 py-2.5 rounded-[3px] bg-white border border-[#181715]/18 text-xs text-[#181715] focus:outline-none focus:border-[#181715] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] text-[#5c5852] mb-1.5 tracking-wide">密码（至少 6 位）</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="请输入密码"
            className="w-full px-3.5 py-2.5 rounded-[3px] bg-white border border-[#181715]/18 text-xs text-[#181715] focus:outline-none focus:border-[#181715] transition"
          />
        </div>

        {mode === 'register' && (
          <>
            <div>
              <label className="block text-[11px] text-[#5c5852] mb-1.5 tracking-wide">昵称</label>
              <input
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="例如：林小夏"
                className="w-full px-3.5 py-2.5 rounded-[3px] bg-white border border-[#181715]/18 text-xs text-[#181715] focus:outline-none focus:border-[#181715] transition"
              />
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] text-[#5c5852]">
                <span>个人标识色</span>
                <span
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full text-white text-[10px] font-bold"
                  style={{ background: avatarBg }}
                >
                  {(nickname || '我')[0]}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {AVATAR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAvatarBg(hex)}
                    className={`w-5 h-5 rounded-full border border-black/15 transition ${
                      avatarBg === hex ? 'ring-2 ring-offset-1 ring-[#181715] scale-110' : ''
                    }`}
                    style={{ background: hex }}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {error && (
          <div className="px-3 py-2 rounded-[3px] bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-[3px] ui-cta-light text-xs tracking-[0.12em] transition disabled:opacity-50"
        >
          {loading ? '请稍候...' : mode === 'login' ? '进入我的书架 →' : '注册并分配唯一 ID →'}
        </button>
      </form>

      {demoEnabled && (
        <div className="pt-4 border-t border-[#181715]/12 space-y-2.5">
          <div className="text-[10px] f-mono tracking-[0.2em] text-[#78746c] flex items-center justify-between">
            <span>DEMO ARCHIVES</span>
            <span>快速体验</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['linxiaoxia', '林小夏', 'ZN-10482'],
              ['chenzhi', '陈知', 'ZN-20819'],
              ['zhouyu', '周屿', 'ZN-30916']
            ].map(([uname, label, sid]) => (
              <button
                key={uname}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin(uname)}
                className="py-2 px-2 rounded-[3px] bg-white hover:border-[#181715] border border-[#181715]/14 text-[11px] text-[#181715] transition text-left"
              >
                <span className="font-medium block">{label}</span>
                <span className="f-mono text-[9px] text-[#78746c] block mt-0.5">{sid}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141416]/55 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
      >
        {card}
      </div>
    );
  }

  return <div className="min-h-screen flex items-center justify-center p-4">{card}</div>;
}
