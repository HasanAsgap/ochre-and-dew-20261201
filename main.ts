import { copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const DOSSIER_GATE_MAX_BYTES = 1572864; // 1.5 MiB gate cap

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function compareCodeUnits(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function isPngOrJpeg(bytes: Uint8Array): boolean {
  const isPng = bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  return isPng || isJpeg;
}

function copyDirectoryDeterministic(sourceDir: string, targetDir: string): { entries: number; bytes: number } {
  mkdirSync(targetDir, { recursive: true });
  const entries = readdirSync(sourceDir).sort(compareCodeUnits);
  let totalEntries = 0;
  let totalBytes = 0;
  for (const name of entries) {
    if (name.startsWith('.')) continue;
    const srcPath = join(sourceDir, name);
    const dstPath = join(targetDir, name);
    const info = lstatSync(srcPath);
    if (info.isSymbolicLink()) {
      throw new Error(`Refusing symlink in entry tree: ${srcPath}`);
    }
    if (info.isDirectory()) {
      totalEntries += 1;
      const sub = copyDirectoryDeterministic(srcPath, dstPath);
      totalEntries += sub.entries;
      totalBytes += sub.bytes;
    } else if (info.isFile()) {
      copyFileSync(srcPath, dstPath);
      totalEntries += 1;
      totalBytes += info.size;
    }
  }
  return { entries: totalEntries, bytes: totalBytes };
}

function verifyDeliverables(gameDir: string, shotsDir: string): void {
  const indexStat = lstatSync(join(gameDir, 'index.html'));
  if (!indexStat.isFile()) {
    throw new Error('Missing regular file game/index.html');
  }
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort(compareCodeUnits);
  if (shots.length < 3 || shots.length > DOSSIER_CAPS.screenshots.max) {
    throw new Error(`Expected 3 to 4 screenshots, found ${shots.length}`);
  }
  for (const name of shots) {
    const shotPath = join(shotsDir, name);
    const st = lstatSync(shotPath);
    if (!st.isFile() || st.size > DOSSIER_CAPS.screenshots.max_bytes) {
      throw new Error(`Invalid screenshot ${name}: size ${st.size} exceeds 256 KiB cap`);
    }
    const header = readFileSync(shotPath).subarray(0, 8);
    if (!isPngOrJpeg(header)) {
      throw new Error(`Invalid screenshot ${name}: must be PNG or JPEG`);
    }
  }
}

function handInEntry(): void {
  const srcGame = join(REPO_ROOT, 'game');
  const srcShots = join(REPO_ROOT, 'screenshots');
  verifyDeliverables(srcGame, srcShots);

  const outGame = join(OUTPUT_DIR, 'game');
  const outShots = join(OUTPUT_DIR, 'screenshots');
  mkdirSync(OUTPUT_DIR, { recursive: true });
  rmSync(outGame, { recursive: true, force: true });
  rmSync(outShots, { recursive: true, force: true });

  const gameStats = copyDirectoryDeterministic(srcGame, outGame);
  if (gameStats.entries > DOSSIER_CAPS.game_max_files || gameStats.bytes > DOSSIER_CAPS.game_max_bytes) {
    throw new Error(`game/ exceeds gate caps (${gameStats.entries} entries, ${gameStats.bytes} bytes)`);
  }
  copyDirectoryDeterministic(srcShots, outShots);

  const dossierBytes = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  if (dossierBytes.byteLength > DOSSIER_GATE_MAX_BYTES) {
    throw new Error(`dossier.json (${dossierBytes.byteLength} bytes) exceeds 1.5 MiB gate cap`);
  }
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
}

handInEntry();
