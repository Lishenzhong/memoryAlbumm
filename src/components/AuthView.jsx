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
    <div className="w-full max-w-md bg-[#f7f4ee] rounded-2xl shadow-[0_24px_60px_-16px_rgba(52,44,32,0.22)] border border-[#e2dbd0] p-7 space-y-5 relative text-[#2f2923]">
      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 rounded-md bg-[#ece7dd] hover:bg-[#e3dcd0] text-[#6d6559] flex items-center justify-center text-xs transition"
        >
          ✕
        </button>
      )}

      <div className="text-center space-y-2">
        <div className="w-11 h-11 mx-auto rounded-xl bg-[#ebe4d7] border border-[#d4c9b7] text-[#2e2822] flex items-center justify-center font-black text-lg f-serif shadow-sm">
          F
        </div>
        <h1 className="text-base font-bold text-[#2e2822] tracking-[0.18em]">FOLIO ZINE STUDIO</h1>
        <p className="text-xs text-[#857b6e]">独立实体画册式私人纪念馆 · 唯一短 ID 好友互看</p>
      </div>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#ece7dd] border border-[#e1d9cc] text-xs">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`py-1.5 rounded-md border transition ${
            mode === 'login' ? 'ui-sel-light' : 'border-transparent text-[#786f63]'
          }`}
        >
          账号登录
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`py-1.5 rounded-md border transition ${
            mode === 'register' ? 'ui-sel-light' : 'border-transparent text-[#786f63]'
          }`}
        >
          注册新账号
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-[11px] text-[#786f63] mb-1">
            {mode === 'login' ? '用户名或唯一 ID（如 ZN-10482）' : '用户名（3~24 位字母/数字/下划线）'}
          </label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={mode === 'login' ? '输入用户名或 ZN-10482' : '例如：archive_2026'}
            className="w-full px-3.5 py-2 rounded-lg bg-[#fffdf9] border border-[#dfd8cb] text-xs text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
          />
        </div>

        <div>
          <label className="block text-[11px] text-[#786f63] mb-1">密码（至少 6 位）</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="请输入密码"
            className="w-full px-3.5 py-2 rounded-lg bg-[#fffdf9] border border-[#dfd8cb] text-xs text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
          />
        </div>

        {mode === 'register' && (
          <>
            <div>
              <label className="block text-[11px] text-[#786f63] mb-1">昵称</label>
              <input
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="例如：林小夏"
                className="w-full px-3.5 py-2 rounded-lg bg-[#fffdf9] border border-[#dfd8cb] text-xs text-[#2e2822] focus:outline-none focus:border-[#b9ad9a]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#786f63]">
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
                      avatarBg === hex ? 'ring-2 ring-offset-1 ring-[#8e7f6b] shadow-sm scale-110' : ''
                    }`}
                    style={{ background: hex }}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {error && (
          <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg ui-cta-light text-xs tracking-wider transition disabled:opacity-50"
        >
          {loading ? '请稍候...' : mode === 'login' ? '进入我的书架' : '注册并分配唯一 ID'}
        </button>
      </form>

      {demoEnabled && (
        <div className="pt-3 border-t border-[#e5dfd3] space-y-2">
          <div className="text-[10.5px] f-mono tracking-wider text-[#8c8275] text-center">
            DEMO ACCOUNTS · 快速体验
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('linxiaoxia')}
              className="py-1.5 px-2 rounded-lg bg-[#fffdf9] hover:border-[#c8beae] hover:shadow-sm border border-[#e4ddd1] text-[11px] text-[#352f28] transition"
            >
              林小夏 <span className="f-mono text-[9px] text-[#8c8275] block">ZN-10482</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('chenzhi')}
              className="py-1.5 px-2 rounded-lg bg-[#fffdf9] hover:border-[#c8beae] hover:shadow-sm border border-[#e4ddd1] text-[11px] text-[#352f28] transition"
            >
              陈知 <span className="f-mono text-[9px] text-[#8c8275] block">ZN-20819</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('zhouyu')}
              className="py-1.5 px-2 rounded-lg bg-[#fffdf9] hover:border-[#c8beae] hover:shadow-sm border border-[#e4ddd1] text-[11px] text-[#352f28] transition"
            >
              周屿 <span className="f-mono text-[9px] text-[#8c8275] block">ZN-30916</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26211b]/45 backdrop-blur-sm"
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
