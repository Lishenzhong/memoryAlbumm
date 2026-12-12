import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { UPLOADS_DIR } from './db.js';

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
};

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15MB

export function saveBase64Image(dataUrl) {
  if (typeof dataUrl !== 'string') {
    throw new Error('缺少图片数据');
  }
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('仅支持 JPG / PNG / WebP / GIF 格式图片');
  }
  const mime = match[1].toLowerCase();
  const ext = MIME_TO_EXT[mime];
  if (!ext) {
    throw new Error(`不支持的图片格式：${mime}`);
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('图片体积超出限制（单张最大 15MB）');
  }
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(fullPath, buffer);
  return { url: `/uploads/${filename}`, filename, size: buffer.length, mime };
}

export function saveBinaryImage(buffer, contentType) {
  const mime = String(contentType || '').split(';')[0].trim().toLowerCase();
  const ext = MIME_TO_EXT[mime];
  if (!ext) {
    throw new Error(`不支持的图片格式：${mime || 'unknown'}`);
  }
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('图片体积超出限制（单张最大 15MB）');
  }
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(fullPath, buffer);
  return { url: `/uploads/${filename}`, filename, size: buffer.length, mime };
}

export function deleteUploadedFile(filename) {
  const rawName = String(filename || '');
  const safeName = path.basename(rawName);
  if (!safeName || safeName !== rawName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return false;
  }
  const fullPath = path.join(UPLOADS_DIR, safeName);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
  } catch {
    // ignore unlink race
  }
  return false;
}

export function serveUploadedFile(req, res, pathname) {
  const rawName = decodeURIComponent(pathname.replace(/^\/uploads\//, ''));
  const safeName = path.basename(rawName);
  if (!safeName || safeName !== rawName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Invalid filename');
    return true;
  }
  const fullPath = path.join(UPLOADS_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return true;
  }
  const ext = path.extname(safeName).toLowerCase();
  const mime = EXT_TO_MIME[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': 'public, max-age=31536000, immutable'
  });
  fs.createReadStream(fullPath).pipe(res);
  return true;
}
