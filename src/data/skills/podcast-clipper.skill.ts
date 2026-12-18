import type { SkillItem } from '../../types';

/**
 * Set this to '/downloads/podcast-clipper.zip' once you upload podcast-clipper.zip
 * into public/downloads/. Leave empty '' until the archive is uploaded.
 */
export const PODCAST_CLIPPER_DOWNLOAD_URL = '';

export const podcastClipperSkill: SkillItem = {
  slug: 'podcast-clipper',
  indexCode: '01',
  title: 'Podcast Clipper',
  tagline:
    'Turn long podcasts, interviews and talking-head videos (YouTube URLs or local MP4s) into vertical 9:16 Shorts, Reels and TikToks.',
  category: 'Clipping',
  author: 'Center Studio',
  tags: ['podcast', 'youtube', 'shorts', 'reels', 'whisper', 'ffmpeg'],
  price: 0,
  licenseNote: 'Agent mode (no API keys) + offline standalone script',
  iconSlot: 'skill-clipping',
  version: '1.0.0',
  updatedAt: '2026-12-18',
  compatibility: ['Claude Code', 'Codex', 'Antigravity', 'OpenCode'],
  featured: false,

  payment: {
    mode: 'free',
    provider: 'free',
    buttonLabel: 'Download podcast-clipper.zip',
  },

  cliInstallCommand: 'python skills/stream-clips/scripts/streamclips.py setup',

  overview: [
    'Turn long podcasts, interviews and talking-head videos (YouTube URLs or local MP4s) into vertical 9:16 Shorts, Reels and TikToks. It downloads and transcribes the video, picks the best moments, and reframes each clip to follow the speakers: full-frame for one speaker, 50/50 split-screen for two. It adds hook question cards, styled captions and thumbnails. Agent mode needs no API keys. A standalone script handles local files offline.',
  ],
  whatItSolves: [
    'Downloads a YouTube video or reads a local video file',
    'Transcribes it with Whisper and uses AI to pick the best moments',
    'Renders each moment as a 9:16 vertical clip (SOLO 1080x1920 or DUO 50/50 split screen)',
    'Adds clean white question card hooks, styled captions, and 9:16 or 16:9 cover thumbnails',
  ],
  prerequisites: [
    'Python 3.9+, ffmpeg, ffprobe, and deno or node',
    'Coolvetica Rg and Bebas Neue fonts for best captions in standalone mode (optional)',
  ],
  includedFiles: [
    'skills/stream-clips/SKILL.md',
    'skills/face-lock-clipper/SKILL.md',
    'skills/viral-hook-overlay/SKILL.md',
    'skills/clip-thumbnail/scripts/thumbnail.py',
    'standalone_script/clipper.py',
  ],
  installSteps: [
    {
      stepNumber: '01',
      title: 'Download and unzip',
      description: 'Download and unzip so you have a folder named podcast-clipper/.',
    },
    {
      stepNumber: '02',
      title: 'Run setup and doctor',
      description: 'Run from inside podcast-clipper/ (use python3 on macOS/Linux).',
      commandOrSnippet:
        'python skills/stream-clips/scripts/streamclips.py setup\npython skills/stream-clips/scripts/streamclips.py doctor',
    },
    {
      stepNumber: '03',
      title: 'Clip a YouTube podcast or run offline standalone mode',
      description: 'Use Mode A for YouTube URLs or Mode B for local files in standalone_script/input/.',
      commandOrSnippet:
        'python skills/stream-clips/scripts/streamclips.py clip "<YOUTUBE_URL>" --topic "podcast" --layout crop --clips 5',
    },
  ],
  promptExamples: [
    {
      title: 'Prompt to give your AI agent',
      prompt:
        'I have a zip file called podcast-clipper.zip. Install and set it up, then verify it works. 1) Extract it into your skills directory as a folder named podcast-clipper (detect which agent you are and use the right path). 2) Read SKILL.md and README.md fully. 3) Check that Python 3.9+, ffmpeg, ffprobe and deno (or node) are installed; install any that are missing or tell me exactly what to run. 4) Run python skills/stream-clips/scripts/streamclips.py setup, then the same script with doctor, and fix any problems. 5) Run pip install -r standalone_script/requirements.txt. 6) Tell me when both modes are ready. To clip a YouTube podcast later, I will give you a URL. First read skills/stream-clips/SKILL.md, skills/face-lock-clipper/SKILL.md and skills/viral-hook-overlay/SKILL.md, then run streamclips.py clip with --topic podcast --layout crop --clips 5, follow the SOLO/DUO framing rules, use the podcast_question_card hook preset, and make a 9:16 thumbnail for each clip. For local files, I will put them in standalone_script/input/ and ask you to run python standalone_script/clipper.py and show me the output folder.',
      expectedOutcome:
        'Sets up both agent mode and standalone offline mode and confirms readiness.',
    },
  ],
  changelog: [],
};
