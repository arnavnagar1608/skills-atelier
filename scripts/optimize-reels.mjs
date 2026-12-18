import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const reelsDir = path.join(projectRoot, 'public', 'reels');
const manifestPath = path.join(reelsDir, '.optimized-manifest.json');

function resolveFfmpeg() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return 'ffmpeg';
  } catch {
    const localAppData = process.env.LOCALAPPDATA ?? '';
    const wingetRoot = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
    if (fs.existsSync(wingetRoot)) {
      for (const entry of fs.readdirSync(wingetRoot)) {
        if (!entry.toLowerCase().includes('ffmpeg')) continue;
        const pkgDir = path.join(wingetRoot, entry);
        for (const sub of fs.readdirSync(pkgDir)) {
          const candidate = path.join(pkgDir, sub, 'bin', 'ffmpeg.exe');
          if (fs.existsSync(candidate)) return candidate;
        }
      }
    }
    return null;
  }
}

const ffmpegBin = resolveFfmpeg();
if (!ffmpegBin) {
  console.log('[optimize-reels] ffmpeg not found; skipping video optimization.');
  process.exit(0);
}

if (!fs.existsSync(reelsDir)) {
  console.log('[optimize-reels] public/reels directory not found.');
  process.exit(0);
}

const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, ''))
  : {};

const mp4Files = fs
  .readdirSync(reelsDir)
  .filter((name) => name.endsWith('.mp4') && !name.endsWith('.tmp.mp4') && !name.endsWith('.raw.mp4'));

for (const fileName of mp4Files) {
  const fullPath = path.join(reelsDir, fileName);
  const stat = fs.statSync(fullPath);
  const baseName = fileName.replace(/\.mp4$/i, '');
  const posterName = `${baseName}.poster.jpg`;
  const posterPath = path.join(reelsDir, posterName);

  const prev = manifest[fileName];
  const alreadyOptimized = prev && prev.size === stat.size && fs.existsSync(posterPath);

  if (!alreadyOptimized) {
    const tmpPath = path.join(reelsDir, `${baseName}.tmp.mp4`);
    console.log(`[optimize-reels] Optimizing ${fileName} (${(stat.size / 1024 / 1024).toFixed(2)} MB)...`);

    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-i',
        fullPath,
        '-vf',
        "scale='min(540,iw)':-2",
        '-c:v',
        'libx264',
        '-crf',
        '25',
        '-preset',
        'veryfast',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        '64k',
        tmpPath,
      ],
      { stdio: 'inherit' }
    );

    fs.copyFileSync(tmpPath, fullPath);
    fs.unlinkSync(tmpPath);

    console.log(`[optimize-reels] Generating poster ${posterName}...`);
    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-ss',
        '0.1',
        '-i',
        fullPath,
        '-vframes',
        '1',
        '-q:v',
        '4',
        posterPath,
      ],
      { stdio: 'inherit' }
    );

    const newStat = fs.statSync(fullPath);
    manifest[fileName] = {
      size: newStat.size,
      poster: `/reels/${posterName}`,
      optimizedAt: new Date().toISOString(),
    };
    console.log(
      `[optimize-reels] Done ${fileName}: ${(stat.size / 1024 / 1024).toFixed(2)} MB -> ${(newStat.size / 1024 / 1024).toFixed(2)} MB`
    );
  }
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
