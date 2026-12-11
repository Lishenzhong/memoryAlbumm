import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const WRANGLER_CONFIG_DIR = path.join(ROOT, '.wrangler-config');
const WRANGLER_CACHE_DIR = path.join(ROOT, '.wrangler');
const WRANGLER_BIN = path.join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');

fs.mkdirSync(WRANGLER_CONFIG_DIR, { recursive: true });
fs.mkdirSync(WRANGLER_CACHE_DIR, { recursive: true });

const extraEnv = {};
const envFile = path.join(WRANGLER_CONFIG_DIR, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) extraEnv[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const env = {
  ...process.env,
  ...extraEnv,
  XDG_CONFIG_HOME: WRANGLER_CONFIG_DIR,
  XDG_CACHE_HOME: WRANGLER_CACHE_DIR,
  APPDATA: WRANGLER_CONFIG_DIR,
  LOCALAPPDATA: WRANGLER_CACHE_DIR,
  WRANGLER_SEND_METRICS: 'false'
};

// Auto-inherit Windows system proxy if active and not already set in env
if (process.platform === 'win32' && !env.HTTPS_PROXY && !env.HTTP_PROXY) {
  try {
    const reg = spawnSync(
      'reg',
      ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings', '/v', 'ProxyEnable'],
      { encoding: 'utf8' }
    );
    if (reg.stdout && /0x1/.test(reg.stdout)) {
      const srv = spawnSync(
        'reg',
        ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings', '/v', 'ProxyServer'],
        { encoding: 'utf8' }
      );
      const m = srv.stdout && srv.stdout.match(/ProxyServer\s+REG_SZ\s+(\S+)/);
      if (m && m[1]) {
        const proxyUrl = m[1].startsWith('http') ? m[1] : `http://${m[1]}`;
        env.HTTPS_PROXY = proxyUrl;
        env.HTTP_PROXY = proxyUrl;
        env.NODE_USE_ENV_PROXY = '1';
      }
    }
  } catch {
    // ignore
  }
}

const args = process.argv.slice(2);
const res = spawnSync(process.execPath, [WRANGLER_BIN, ...args], {
  cwd: ROOT,
  env,
  stdio: 'inherit'
});

process.exit(res.status ?? 1);
