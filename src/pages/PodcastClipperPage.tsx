import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CodeBlock } from '../components/CodeBlock';
import { CopyButton } from '../components/CopyButton';
import { SvgSlot } from '../components/SvgSlot';
import { useSiteReady } from '../components/SiteReadyContext';
import { BlurFade } from '../components/ui/blur-fade';
import { siteConfig } from '../config/site.config';
import { useAuth } from '../context/AuthContext';
import { PODCAST_CLIPPER_DOWNLOAD_URL } from '../data/skills/podcast-clipper.skill';
import { smoothScrollToElement } from '../utils/smoothScroll';

type PlatformTab = 'windows' | 'unix';

const PAGE_TITLE = `Podcast Clipper — ${siteConfig.brand.documentTitleSuffix}`;
const PAGE_DESCRIPTION =
  'Turn long podcasts, interviews and talking-head videos (YouTube URLs or local MP4s) into vertical 9:16 Shorts, Reels and TikToks. Agent mode needs no API keys; standalone script works offline.';

const TOC_ITEMS = [
  { id: 'what-it-does', label: 'What it does' },
  { id: 'install-manually', label: 'Install manually' },
  { id: 'mode-a', label: 'Use Mode A (YouTube)' },
  { id: 'mode-b', label: 'Use Mode B (local files)' },
  { id: 'install-agent', label: 'Install for an AI agent' },
  { id: 'agent-prompt', label: 'Prompt to give your AI agent' },
] as const;

const WHAT_IT_DOES_ITEMS = [
  'Downloads a YouTube video or reads a local video file',
  'Transcribes it with Whisper and uses AI to pick the best moments',
  'Renders each moment as a 9:16 vertical clip',
  'One speaker (SOLO): full 1080x1920 frame, face centered in the upper third',
  'Two speakers (DUO): 50/50 split screen, each half locked on its speaker',
  'During pauses or laughter, the camera stays on the last speaker instead of cutting to an empty background',
  'Adds a clean white question card hook (8 to 16 words) just above the subtitles',
  'Generates cover thumbnails in 9:16 or 16:9 from real video frames',
  'Standalone mode adds silence trimming with a flash and pop sound effect, and styled captions with gradient colors and cursive power words',
] as const;

const AGENT_PATHS = [
  {
    agent: 'Claude Code',
    path: '~/.claude/skills/podcast-clipper/',
  },
  {
    agent: 'Codex',
    path: '~/.codex/skills/podcast-clipper/',
  },
  {
    agent: 'Antigravity / OpenCode',
    path: '.agents/skills/podcast-clipper/ or ~/.gemini/skills/',
    copyValue: '.agents/skills/podcast-clipper/',
  },
] as const;

const AGENT_PROMPT_TEXT =
  'I have a zip file called podcast-clipper.zip. Install and set it up, then verify it works. 1) Extract it into your skills directory as a folder named podcast-clipper (detect which agent you are and use the right path). 2) Read SKILL.md and README.md fully. 3) Check that Python 3.9+, ffmpeg, ffprobe and deno (or node) are installed; install any that are missing or tell me exactly what to run. 4) Run python skills/stream-clips/scripts/streamclips.py setup, then the same script with doctor, and fix any problems. 5) Run pip install -r standalone_script/requirements.txt. 6) Tell me when both modes are ready. To clip a YouTube podcast later, I will give you a URL. First read skills/stream-clips/SKILL.md, skills/face-lock-clipper/SKILL.md and skills/viral-hook-overlay/SKILL.md, then run streamclips.py clip with --topic podcast --layout crop --clips 5, follow the SOLO/DUO framing rules, use the podcast_question_card hook preset, and make a 9:16 thumbnail for each clip. For local files, I will put them in standalone_script/input/ and ask you to run python standalone_script/clipper.py and show me the output folder.';

function OsTabs({
  value,
  onChange,
  groupLabel,
}: {
  value: PlatformTab;
  onChange: (next: PlatformTab) => void;
  groupLabel: string;
}) {
  return (
    <div className="os-tabs" role="tablist" aria-label={groupLabel}>
      <button
        type="button"
        role="tab"
        aria-selected={value === 'windows'}
        className={`os-tab ${value === 'windows' ? 'is-active' : ''}`}
        onClick={() => onChange('windows')}
      >
        Windows
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === 'unix'}
        className={`os-tab ${value === 'unix' ? 'is-active' : ''}`}
        onClick={() => onChange('unix')}
      >
        macOS / Linux
      </button>
    </div>
  );
}

export function PodcastClipperPage() {
  const [osTab, setOsTab] = useState<PlatformTab>('windows');
  const [activeSection, setActiveSection] = useState<string>(TOC_ITEMS[0].id);
  const [downloadNoticeVisible, setDownloadNoticeVisible] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 760px)').matches : false
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const isContentReady = useSiteReady();
  const { requireAuth } = useAuth();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsCompactViewport(e.matches);
    };
    setIsCompactViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;

    const metaDesc = document.querySelector('meta[name="description"]');
    const previousDescription = metaDesc?.getAttribute('content') ?? null;
    if (metaDesc) {
      metaDesc.setAttribute('content', PAGE_DESCRIPTION);
    }

    return () => {
      document.title = previousTitle;
      if (metaDesc && previousDescription !== null) {
        metaDesc.setAttribute('content', previousDescription);
      }
    };
  }, []);

  useEffect(() => {
    const sectionIds = TOC_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isContentReady) return;

    video.muted = true;
    const playVideo = () => {
      video.play().catch(() => {});
    };

    playVideo();

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          playVideo();
        } else {
          video.pause();
        }
      },
      { rootMargin: '150px' }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [isContentReady]);

  function handleDownload() {
    const url = PODCAST_CLIPPER_DOWNLOAD_URL.trim();
    if (!url) {
      setDownloadNoticeVisible((prev) => !prev);
      return;
    }

    requireAuth('Sign in with Google to download podcast-clipper.zip.', () => {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'podcast-clipper.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  function handleSectionJump(event: React.MouseEvent<HTMLAnchorElement>, targetId: string) {
    event.preventDefault();
    setActiveSection(targetId);
    window.history.replaceState(null, '', `#${targetId}`);
    smoothScrollToElement(targetId);
  }

  const pyCmd = osTab === 'windows' ? 'python' : 'python3';
  const shellLang = osTab === 'windows' ? 'powershell' : 'bash';
  const shellLabel = osTab === 'windows' ? 'Windows (PowerShell / CMD)' : 'macOS / Linux';

  const setupCommands = `${pyCmd} skills/stream-clips/scripts/streamclips.py setup\n${pyCmd} skills/stream-clips/scripts/streamclips.py doctor`;
  const modeAClipCommand = `${pyCmd} skills/stream-clips/scripts/streamclips.py clip "<YOUTUBE_URL>" --topic "podcast" --layout crop --clips 5`;
  const modeAThumbCommand = `${pyCmd} skills/clip-thumbnail/scripts/thumbnail.py "<CLIP.mp4>" --out thumbs --aspect 9:16 --text "SHORT HOOK"`;
  const modeBPipCommand = 'pip install -r standalone_script/requirements.txt';
  const modeBRunCommand = `${pyCmd} standalone_script/clipper.py`;

  return (
    <main id="main-content" className="skill-detail-page podcast-clipper-page">
      <div className="container">
        {/* BREADCRUMB */}
        <BlurFade inView delay={0.02}>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/#skills" className="breadcrumb__back">
              <SvgSlot name="arrow-right" size={16} />
              <span>Skills Index</span>
            </Link>
            <span className="breadcrumb__sep" aria-hidden="true">
              <SvgSlot name="arrow-right" size={14} />
            </span>
            <Link to="/#skills" className="breadcrumb__cat">
              Clipping
            </Link>
            <span className="breadcrumb__sep" aria-hidden="true">
              <SvgSlot name="arrow-right" size={14} />
            </span>
            <span className="breadcrumb__current">Podcast Clipper</span>
          </nav>
        </BlurFade>

        {/* HERO */}
        <BlurFade inView delay={0.06}>
          <header className="skill-hero pc-hero">
            <div className="pc-hero-split">
              <div className="pc-hero-copy">
                <div className="skill-hero__top-row">
                  <div className="skill-hero__title-group">
                    <span className="skill-hero__emblem">
                      <SvgSlot name="skill-clipping" size={34} />
                    </span>
                    <h1 className="detail-title">Podcast Clipper</h1>
                  </div>
                </div>

                <p className="body-text pc-hero-desc">
                  Turn long podcasts, interviews and talking-head videos (YouTube URLs or local
                  MP4s) into vertical 9:16 Shorts, Reels and TikToks.
                  {!isCompactViewport || descExpanded ? (
                    <>
                      {' '}
                      It downloads and transcribes the video, picks the best moments, and reframes
                      each clip to follow the speakers: full-frame for one speaker, 50/50
                      split-screen for two. It adds hook question cards, styled captions and
                      thumbnails. Agent mode needs no API keys. A standalone script handles local
                      files offline.
                      {isCompactViewport && (
                        <>
                          {' '}
                          <button
                            type="button"
                            className="pc-desc-more-btn"
                            aria-expanded={descExpanded}
                            onClick={() => setDescExpanded(false)}
                          >
                            Show less
                          </button>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      {' '}
                      <button
                        type="button"
                        className="pc-desc-more-btn"
                        aria-expanded={descExpanded}
                        onClick={() => setDescExpanded(true)}
                      >
                        ...more
                      </button>
                    </>
                  )}
                </p>

                <div className="pc-hero-actions">
                  <button type="button" onClick={handleDownload} className="btn btn--primary">
                    <SvgSlot name="download" size={16} surface="accent" />
                    <span>Download podcast-clipper.zip</span>
                  </button>
                  <a
                    href="#agent-prompt"
                    className="btn btn--secondary"
                    onClick={(e) => handleSectionJump(e, 'agent-prompt')}
                  >
                    Copy AI Agent Prompt
                  </a>
                </div>

                {downloadNoticeVisible && (
                  <div className="pc-download-notice" role="status">
                    <strong>podcast-clipper.zip</strong> is not uploaded yet — the download archive
                    will be added here soon. You can still follow the setup steps and agent prompt
                    below.
                  </div>
                )}
              </div>

              <div className="pc-hero-media">
                <div className="pc-phone-frame">
                  <video
                    ref={videoRef}
                    className="pc-phone-video"
                    src="/videos/podcast-clipper-phone.mp4"
                    autoPlay={isContentReady}
                    loop
                    muted
                    playsInline
                    preload={isContentReady ? 'auto' : 'none'}
                    disablePictureInPicture
                    onLoadedData={(e) => {
                      if (isContentReady) {
                        e.currentTarget.muted = true;
                        e.currentTarget.play().catch(() => {});
                      }
                    }}
                    aria-label="Podcast Clipper mobile workflow demo"
                  />
                </div>
              </div>
            </div>
          </header>
        </BlurFade>

        {/* MOBILE / TABLET STICKY SECTION JUMP BAR */}
        <nav className="pc-mobile-toc" aria-label="Page sections">
          {TOC_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleSectionJump(e, item.id)}
              className={`pc-mobile-toc__link ${activeSection === item.id ? 'is-active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="detail-layout">
          {/* LEFT CONTENT COLUMN — SECTIONS IN EXACT ORDER */}
          <article className="detail-main">
            {/* 1. WHAT IT DOES */}
            <BlurFade inView delay={0.04}>
              <section
                id="what-it-does"
                className="detail-section detail-section--first"
                aria-labelledby="what-it-does-heading"
              >
                <h2 id="what-it-does-heading" className="detail-section__heading">
                  What it does
                </h2>
                <ul className="pc-feature-list">
                  {WHAT_IT_DOES_ITEMS.map((point) => (
                    <li key={point} className="pc-feature-list__item">
                      {point}
                    </li>
                  ))}
                </ul>
              </section>
            </BlurFade>

            {/* 2. INSTALL MANUALLY */}
            <BlurFade inView delay={0.04}>
              <section
                id="install-manually"
                className="detail-section"
                aria-labelledby="install-manually-heading"
              >
                <div className="pc-section-head">
                  <h2 id="install-manually-heading" className="detail-section__heading">
                    Install manually
                  </h2>
                  <OsTabs
                    value={osTab}
                    onChange={setOsTab}
                    groupLabel="Choose operating system for manual install commands"
                  />
                </div>

                <ol className="pc-step-list">
                  <li className="pc-step-list__item">
                    Download and unzip so you have a folder named <code>podcast-clipper/</code>.
                  </li>
                  <li className="pc-step-list__item">
                    Install Python 3.9+, <code>ffmpeg</code>, <code>ffprobe</code>, and{' '}
                    <code>deno</code> or <code>node</code>.
                  </li>
                  <li className="pc-step-list__item">
                    Run from inside the folder ({osTab === 'windows' ? 'Windows uses python' : 'macOS / Linux uses python3'}):
                  </li>
                </ol>

                <CodeBlock
                  code={setupCommands}
                  language={shellLang}
                  title={shellLabel}
                  showLineNumbers={false}
                />

                <p className="pc-helper-note">
                  The <code>doctor</code> command checks that everything is installed.
                </p>
              </section>
            </BlurFade>

            {/* 5. USE MODE A (YOUTUBE) */}
            <BlurFade inView delay={0.04}>
              <section
                id="mode-a"
                className="detail-section"
                aria-labelledby="mode-a-heading"
              >
                <div className="pc-section-head">
                  <h2 id="mode-a-heading" className="detail-section__heading">
                    Use Mode A (YouTube)
                  </h2>
                  <OsTabs
                    value={osTab}
                    onChange={setOsTab}
                    groupLabel="Choose operating system for Mode A commands"
                  />
                </div>

                <p className="body-text pc-sublabel">Clip a YouTube podcast:</p>
                <CodeBlock
                  code={modeAClipCommand}
                  language={shellLang}
                  title={shellLabel}
                  showLineNumbers={false}
                />

                <p className="body-text pc-sublabel pc-sublabel--spaced">
                  Thumbnail for a finished clip:
                </p>
                <CodeBlock
                  code={modeAThumbCommand}
                  language={shellLang}
                  title={shellLabel}
                  showLineNumbers={false}
                />
              </section>
            </BlurFade>

            {/* 6. USE MODE B (LOCAL FILES) */}
            <BlurFade inView delay={0.04}>
              <section
                id="mode-b"
                className="detail-section"
                aria-labelledby="mode-b-heading"
              >
                <div className="pc-section-head">
                  <h2 id="mode-b-heading" className="detail-section__heading">
                    Use Mode B (local files)
                  </h2>
                  <OsTabs
                    value={osTab}
                    onChange={setOsTab}
                    groupLabel="Choose operating system for Mode B commands"
                  />
                </div>

                <div className="pc-step-blocks">
                  <div className="pc-step-block">
                    <p className="body-text">
                      <strong>1.</strong> Install standalone script requirements:
                    </p>
                    <CodeBlock
                      code={modeBPipCommand}
                      language={shellLang}
                      title={shellLabel}
                      showLineNumbers={false}
                    />
                  </div>

                  <div className="pc-step-block">
                    <p className="body-text">
                      <strong>2.</strong> Put <code>.mp4</code>, <code>.mkv</code>, <code>.mov</code>{' '}
                      or <code>.webm</code> files into <code>standalone_script/input/</code>
                    </p>
                  </div>

                  <div className="pc-step-block">
                    <p className="body-text">
                      <strong>3.</strong> Run the clipper
                      {osTab === 'windows'
                        ? ' (on Windows you can also double-click Run_Clipper.bat)'
                        : ''}
                      :
                    </p>
                    <CodeBlock
                      code={modeBRunCommand}
                      language={shellLang}
                      title={shellLabel}
                      showLineNumbers={false}
                    />
                    {osTab === 'windows' && (
                      <div className="pc-bat-box">
                        <span className="pc-bat-box__label">
                          Windows launcher shortcut: <code>Run_Clipper.bat</code>
                        </span>
                        <CopyButton text="Run_Clipper.bat" label="Copy" copiedLabel="Copied" />
                      </div>
                    )}
                  </div>

                  <div className="pc-step-block">
                    <p className="body-text">
                      <strong>4.</strong> Finished clips appear in{' '}
                      <code>standalone_script/output/</code>
                    </p>
                  </div>
                </div>
              </section>
            </BlurFade>

            {/* 7. INSTALL FOR AN AI AGENT */}
            <BlurFade inView delay={0.04}>
              <section
                id="install-agent"
                className="detail-section"
                aria-labelledby="install-agent-heading"
              >
                <h2 id="install-agent-heading" className="detail-section__heading">
                  Install for an AI agent
                </h2>
                <p className="body-text">
                  Copy the whole <code>podcast-clipper</code> folder into the agent&apos;s skills
                  directory, then restart the agent:
                </p>

                <ul className="pc-agent-paths">
                  {AGENT_PATHS.map((entry) => (
                    <li key={entry.agent} className="pc-agent-paths__row">
                      <div className="pc-agent-paths__info">
                        <span className="pc-agent-paths__name">{entry.agent}</span>
                        <code className="pc-agent-paths__path">{entry.path}</code>
                      </div>
                      <CopyButton
                        text={'copyValue' in entry ? entry.copyValue : entry.path}
                        label="Copy"
                        copiedLabel="Copied"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            </BlurFade>

            {/* 8. PROMPT TO GIVE YOUR AI AGENT */}
            <BlurFade inView delay={0.04}>
              <section
                id="agent-prompt"
                className="detail-section"
                aria-labelledby="agent-prompt-heading"
              >
                <h2 id="agent-prompt-heading" className="detail-section__heading">
                  Prompt to give your AI agent
                </h2>
                <p className="body-text pc-sublabel">
                  Copy this prompt and send it to your AI coding agent after downloading{' '}
                  <code>podcast-clipper.zip</code>:
                </p>
                <CodeBlock
                  code={AGENT_PROMPT_TEXT}
                  language="prompt"
                  title="Prompt to give your AI agent"
                  showLineNumbers={false}
                />
              </section>
            </BlurFade>
          </article>

          {/* RIGHT STICKY TABLE OF CONTENTS & QUICK DOWNLOAD */}
          <aside className="detail-sidebar" aria-label="On this page">
            <BlurFade inView delay={0.08}>
              <div className="access-panel pc-toc-panel">
                <div className="pc-toc-panel__head">
                  <span className="pc-toc-panel__eyebrow">ON THIS PAGE</span>
                  <h2 className="access-panel__heading">Podcast Clipper</h2>
                </div>

                <nav aria-label="Section links">
                  <ol className="pc-toc-list">
                    {TOC_ITEMS.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={(e) => handleSectionJump(e, item.id)}
                          className={`pc-toc-link ${activeSection === item.id ? 'is-active' : ''}`}
                        >
                          <span className="pc-toc-link__num">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>

                <div className="access-panel__actions pc-toc-panel__actions">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="btn btn--primary btn--full"
                  >
                    <SvgSlot name="download" size={16} surface="accent" />
                    <span>Download podcast-clipper.zip</span>
                  </button>
                </div>
              </div>
            </BlurFade>
          </aside>
        </div>
      </div>
    </main>
  );
}
