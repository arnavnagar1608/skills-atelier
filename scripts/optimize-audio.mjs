import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const audioDir = path.join(projectRoot, 'public', 'audio');
const mp3Path = path.join(audioDir, 'loader-bubbles.mp3');
const webmPath = path.join(audioDir, 'loader-bubbles.webm');
const manifestPath = path.join(audioDir, '.optimized-manifest.json');
const indexHtmlPath = path.join(projectRoot, 'index.html');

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

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

if (!fs.existsSync(mp3Path)) {
  console.log('[optimize-audio] public/audio/loader-bubbles.mp3 not found; skipping.');
  process.exit(0);
}

const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, ''))
  : {};

const currentHash = sha256File(mp3Path);
const alreadyOptimized =
  manifest['loader-bubbles.mp3']?.sha256 === currentHash && fs.existsSync(webmPath);

const ffmpegBin = resolveFfmpeg();

if (!alreadyOptimized && ffmpegBin) {
  const origSize = fs.statSync(mp3Path).size;
  const tmpMp3 = path.join(audioDir, 'loader-bubbles.tmp.mp3');

  console.log(`[optimize-audio] Compressing loader-bubbles.mp3 (${origSize} B)...`);
  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-v',
      'error',
      '-i',
      mp3Path,
      '-map_metadata',
      '-1',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '56k',
      '-joint_stereo',
      '1',
      '-ac',
      '2',
      '-ar',
      '44100',
      tmpMp3,
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-v',
      'error',
      '-i',
      mp3Path,
      '-map_metadata',
      '-1',
      '-c:a',
      'libopus',
      '-b:a',
      '28k',
      '-vbr',
      'on',
      webmPath,
    ],
    { stdio: 'inherit' }
  );

  const newMp3Size = fs.statSync(tmpMp3).size;
  if (newMp3Size <= origSize) {
    fs.copyFileSync(tmpMp3, mp3Path);
  }
  fs.unlinkSync(tmpMp3);

  const finalHash = sha256File(mp3Path);
  const finalMp3Size = fs.statSync(mp3Path).size;
  const finalWebmSize = fs.statSync(webmPath).size;
  manifest['loader-bubbles.mp3'] = {
    size: finalMp3Size,
    sha256: finalHash,
    webmSize: finalWebmSize,
    optimizedAt: new Date().toISOString(),
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(
    `[optimize-audio] Done: MP3 ${origSize} B -> ${finalMp3Size} B, WebM Opus ${finalWebmSize} B`
  );
} else if (!alreadyOptimized && !ffmpegBin) {
  console.log('[optimize-audio] ffmpeg not found; using existing audio files.');
}

// Always keep inline Base64 loader audio in index.html synced for 0-RTT instant playback
if (fs.existsSync(indexHtmlPath)) {
  const b64 = fs.readFileSync(mp3Path).toString('base64');
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  const markerRegex = /(\/\*__LOADER_AUDIO_B64_START__\*\/")[^"]*("\/\*__LOADER_AUDIO_B64_END__\*\/)/;
  if (markerRegex.test(html)) {
    const updated = html.replace(markerRegex, `$1${b64}$2`);
    if (updated !== html) {
      fs.writeFileSync(indexHtmlPath, updated, 'utf8');
      console.log(`[optimize-audio] Synced inline loader audio into index.html (${b64.length} chars).`);
    }
  }
}
