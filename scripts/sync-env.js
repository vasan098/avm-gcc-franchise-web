import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf8');
  const env = {};
  for (const rawLine of content.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

export function syncEnv() {
  const envPath = path.resolve(rootDir, '.env');
  const env = loadEnvFile(envPath);
  const scriptUrl = env.GOOGLE_SCRIPT_URL || '';

  const targets = [
    path.resolve(rootDir, 'js', 'config.js'),
    path.resolve(rootDir, 'dist', 'js', 'config.js'),
  ];

  for (const configPath of targets) {
    if (!fs.existsSync(configPath)) continue;

    let content = fs.readFileSync(configPath, 'utf8');
    content = content.replace(
      /GOOGLE_SCRIPT_URL:\s*["'][^"']*["']/g,
      `GOOGLE_SCRIPT_URL: ${JSON.stringify(scriptUrl)}`
    );

    fs.writeFileSync(configPath, content, 'utf8');
    console.log(`[sync-env] Injected GOOGLE_SCRIPT_URL from .env into ${path.relative(rootDir, configPath)}`);
  }

}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  syncEnv();
}
