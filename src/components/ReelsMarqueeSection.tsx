import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { reelsConfig } from '../config/reels.config';
import type { ReelItem } from '../types';
import { SectionRule } from './SectionRule';
import { useSiteReady } from './SiteReadyContext';
import { BlurFade } from './ui/blur-fade';

interface ReelCardProps {
  item: ReelItem;
  instanceKey: string;
  isUnmuted: boolean;
  isSectionVisible: boolean;
  isSiteReady: boolean;
  onToggleMute: (instanceKey: string) => void;
}

function ReelCard({
  item,
  instanceKey,
  isUnmuted,
  isSectionVisible,
  isSiteReady,
  onToggleMute,
}: ReelCardProps) {
  const [hasVideoError, setHasVideoError] = useState(false);
  const [isCardNearViewport, setIsCardNearViewport] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const showVideo = Boolean(item.videoSrc) && !hasVideoError;

  useEffect(() => {
    const el = cardRef.current;
    if (!el || !showVideo) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsCardNearViewport(entry.isIntersecting);
      },
      { rootMargin: '400px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [showVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) return;

    if (isSiteReady && isSectionVisible && isCardNearViewport) {
      video.play().catch(() => {
        // Ignore autoplay rejection on restricted environments
      });
    } else {
      video.pause();
    }
  }, [isSiteReady, isSectionVisible, isCardNearViewport, showVideo]);

  const preloadMode = !isSiteReady
    ? 'none'
    : isSectionVisible && isCardNearViewport
      ? 'auto'
      : 'metadata';

  return (
    <article ref={cardRef} className="reel-card">
      <div className="reel-card__media">
        {showVideo ? (
          <video
            ref={videoRef}
            className="reel-card__video"
            src={item.videoSrc}
            poster={item.posterSrc}
            autoPlay={isSiteReady && isSectionVisible && isCardNearViewport}
            loop
            muted={!isUnmuted}
            playsInline
            preload={preloadMode}
            disablePictureInPicture
            onError={() => setHasVideoError(true)}
          />
        ) : (
          <div className="reel-card__placeholder" aria-hidden="true">
            <span className="reel-card__play-badge">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13l10.5-6.5L8 5.5z" />
              </svg>
            </span>
          </div>
        )}

        {showVideo && (
          <button
            type="button"
            className="reel-card__sound-btn"
            onClick={() => {
              onToggleMute(instanceKey);
              if (videoRef.current?.paused) {
                videoRef.current.play().catch(() => {});
              }
            }}
            aria-label={isUnmuted ? `Mute ${item.title}` : `Unmute ${item.title}`}
            title={isUnmuted ? 'Mute audio' : 'Unmute audio'}
          >
            {isUnmuted ? (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            )}
          </button>
        )}

        {item.skillSlug && (
          <Link
            to={`/skills/${item.skillSlug}`}
            className="reel-card__cover-link"
            aria-label={`Open skill for reel: ${item.title}`}
          />
        )}
      </div>
    </article>
  );
}

/**
 * Continuous auto-scrolling vertical video reel showcase placed right before Skills Index.
 * Pauses animation and off-screen video decoding automatically when scrolled out of view.
 */
export function ReelsMarqueeSection() {
  const isSiteReady = useSiteReady();
  const [isPaused, setIsPaused] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(true);
  const [unmutedKey, setUnmutedKey] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(entry.isIntersecting);
      },
      { rootMargin: '160px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (reelsConfig.items.length === 0) return null;

  function handleToggleMute(key: string) {
    setUnmutedKey((prev) => (prev === key ? null : key));
  }

  const marqueeStyle = {
    '--reels-duration': `${reelsConfig.scrollDurationSeconds}s`,
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      id="reels"
      className="reels-section"
      aria-labelledby="reels-heading"
    >
      <div className="container">
        <BlurFade inView delay={0.02}>
          <SectionRule label={reelsConfig.eyebrow} intersection />
        </BlurFade>

        <BlurFade inView delay={0.05}>
          <div className="reels-header">
            <div className="section-intro">
              <h2 id="reels-heading" className="section-heading">
                {reelsConfig.heading}
              </h2>
              <p className="body-text reels-header__desc">{reelsConfig.description}</p>
            </div>

            <div className="reels-controls">
              <button
                type="button"
                className="reels-pause-btn"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-pressed={isPaused}
              >
                {isPaused ? (
                  <>
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l10.5-6.5L8 5.5z" />
                    </svg>
                    <span>Resume Scroll</span>
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                    <span>Pause Scroll</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </BlurFade>
      </div>

      <div
        className={`reels-marquee ${isPaused || !isSectionVisible ? 'is-paused' : ''}`}
        style={marqueeStyle}
        aria-label="Automatic scrolling video reels showcase"
      >
        <div className="reels-marquee__track">
          <div className="reels-marquee__group">
            {reelsConfig.items.map((item) => {
              const key = `a-${item.id}`;
              return (
                <ReelCard
                  key={key}
                  item={item}
                  instanceKey={key}
                  isUnmuted={unmutedKey === key}
                  isSectionVisible={isSectionVisible}
                  isSiteReady={isSiteReady}
                  onToggleMute={handleToggleMute}
                />
              );
            })}
          </div>
          <div className="reels-marquee__group" aria-hidden="true">
            {reelsConfig.items.map((item) => {
              const key = `b-${item.id}`;
              return (
                <ReelCard
                  key={key}
                  item={item}
                  instanceKey={key}
                  isUnmuted={unmutedKey === key}
                  isSectionVisible={isSectionVisible}
                  isSiteReady={isSiteReady}
                  onToggleMute={handleToggleMute}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
