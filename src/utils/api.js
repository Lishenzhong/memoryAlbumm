import { compressImageToBlob, dataUrlToCompressedBlob } from './imageCompress';
import { setCachedPhotoFocalMeta } from './focalDetector';
import { registerLocalPhotoBlob } from './colorAnalyzer';

async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      ...(options.body && !(options.body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `请求失败 (${res.status})`);
    err.status = res.status;
    err.code = data.code || '';
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  me: () => request('/api/auth/me'),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  updateProfile: (payload) => request('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Books
  listBooks: () => request('/api/books'),
  createBook: (payload) => request('/api/books', { method: 'POST', body: JSON.stringify(payload) }),
  getBook: (id) => request(`/api/books/${encodeURIComponent(id)}`),
  updateBook: (id, payload) => request(`/api/books/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBook: (id) => request(`/api/books/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Friends
  getFriends: () => request('/api/friends'),
  inviteFriend: (targetShortId, note) =>
    request('/api/friends/invite', { method: 'POST', body: JSON.stringify({ targetShortId, note }) }),
  respondFriendRequest: (reqId, action) =>
    request(`/api/friends/requests/${reqId}/respond`, { method: 'POST', body: JSON.stringify({ action }) }),
  getFriendBooks: (shortId) => request(`/api/friends/${encodeURIComponent(shortId)}/books`),
  updateFriendPermission: (shortId, permission) =>
    request(`/api/friends/${encodeURIComponent(shortId)}/permission`, {
      method: 'PATCH',
      body: JSON.stringify({ permission })
    }),
  removeFriend: (shortId) => request(`/api/friends/${encodeURIComponent(shortId)}`, { method: 'DELETE' }),

  // Upload DataURL (used by cropper) -> auto WebP compressed binary upload
  uploadDataUrl: async (dataUrl) => {
    const { blob, mime } = await dataUrlToCompressedBlob(dataUrl);
    return request('/api/uploads', {
      method: 'POST',
      headers: { 'Content-Type': mime },
      body: blob
    });
  },

  // Upload local image File -> fast mobile-friendly compression + local focal cache + binary upload
  uploadImageFile: async (file, options = {}) => {
    const { blob, mime, focalMeta } = await compressImageToBlob(file, options);
    const res = await request('/api/uploads', {
      method: 'POST',
      headers: { 'Content-Type': mime },
      body: blob
    });
    if (res?.url) {
      registerLocalPhotoBlob(res.url, blob);
      if (focalMeta) setCachedPhotoFocalMeta(res.url, focalMeta);
    }
    return { ...res, focalMeta, compressedBlob: blob };
  },

  // Clean up abandoned/removed draft upload files immediately on server / R2
  cleanupUploads: (urls) => {
    const clean = (urls || []).filter((u) => typeof u === 'string' && u.startsWith('/uploads/'));
    if (!clean.length) return Promise.resolve({ ok: true, deleted: [] });
    return request('/api/uploads/cleanup', {
      method: 'POST',
      body: JSON.stringify({ urls: clean })
    });
  }
};

export function formatRelativeTime(iso) {
  if (!iso) return '刚刚';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (diffMs < 60 * 1000) return '刚刚';
  if (diffMs < 60 * 60 * 1000) return `${Math.floor(diffMs / 60000)}分钟前`;
  if (diffMs < 24 * 60 * 60 * 1000) return `${Math.floor(diffMs / 3600000)}小时前`;
  const days = Math.floor(diffMs / 86400000);
  if (days < 7) return `${days}天前`;
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
