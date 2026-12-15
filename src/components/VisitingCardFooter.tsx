import { useState } from 'react';
import { Link } from 'react-router-dom';
import { footerConfig } from '../config/footer.config';
import { socialLinks } from '../config/socials.config';
import { CopyButton } from './CopyButton';
import { SectionRule } from './SectionRule';
import { SvgSlot } from './SvgSlot';
import { BlurFade } from './ui/blur-fade';

/**
 * Tactile physical-stock Visiting Card Footer.
 * Features front/back flip interaction, crop-mark registration ticks,
 * one-click contact copy, and dedicated SVG slots for social channels.
 */
export function VisitingCardFooter() {
  const [flipped, setFlipped] = useState(false);
  const footerSocials = socialLinks.filter((s) => s.showInFooter);

  return (
    <footer id="visiting-card" className="visiting-footer dark-surface">
      <div className="container visiting-footer__inner">
        <BlurFade inView delay={0.02}>
          <SectionRule
            label={footerConfig.sectionEyebrow}
            surface="dark"
            intersection
            className="visiting-footer__rule"
          />
        </BlurFade>

        <div className="visiting-card-stage">
          <BlurFade inView delay={0.06}>
            <div className="visiting-card-controls">
              <button
                type="button"
                className="flip-card-btn"
                aria-pressed={flipped}
                onClick={() => setFlipped((prev) => !prev)}
              >
                <SvgSlot name="flip-card" size={16} surface="dark" />
                <span>{flipped ? 'Show Front of Card' : 'Flip to Back of Card'}</span>
              </button>
            </div>
          </BlurFade>

          <BlurFade inView delay={0.09}>
            <div className={`visiting-card-perspective ${flipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE */}
            <section
              className="visiting-card-face visiting-card-face--front"
              aria-label="Creator Visiting Card Front"
              aria-hidden={flipped}
            >
              <div className="vc-crop-marks" aria-hidden="true" />
              <div className="vc-top-bar">
                <span className="vc-stamp">{footerConfig.front.editionStamp}</span>
                <SvgSlot name={footerConfig.front.monogramSlot} size={44} surface="dark" />
              </div>

              <div className="vc-identity">
                <h2 className="vc-name">{footerConfig.front.holderName}</h2>
                <p className="vc-title">{footerConfig.front.holderTitle}</p>
                <p className="vc-tagline">{footerConfig.front.tagline}</p>
              </div>

              <div className="vc-divider" aria-hidden="true" />

              <div className="vc-bottom">
                <div className="vc-contact-group">
                  <div className="vc-availability">
                    <span className="vc-status-dot" aria-hidden="true" />
                    <span>{footerConfig.front.availabilityLabel}</span>
                  </div>
                  <div className="vc-email-row">
                    <a href={`mailto:${footerConfig.front.email}`} className="vc-email-link">
                      {footerConfig.front.email}
                    </a>
                    <CopyButton
                      text={footerConfig.front.email}
                      label="Copy"
                      copiedLabel="Copied"
                      surface="dark"
                    />
                  </div>
                  <span className="vc-location">{footerConfig.front.locationLine}</span>
                </div>

                <ul className="vc-social-row" aria-label="Social links">
                  {footerSocials.map((social) => (
                    <li key={social.id}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="vc-social-btn"
                        aria-label={`${social.label}: ${social.handle}`}
                        title={`${social.label} — ${social.handle}`}
                      >
                        <SvgSlot name={social.iconSlot} size={18} surface="dark" />
                        <span className="vc-social-label">{social.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* BACK FACE */}
            <section
              className="visiting-card-face visiting-card-face--back"
              aria-label="Creator Visiting Card Back"
              aria-hidden={!flipped}
            >
              <div className="vc-crop-marks" aria-hidden="true" />
              <div className="vc-top-bar">
                <span className="vc-stamp">{footerConfig.back.eyebrow}</span>
                <span className="vc-serial">{footerConfig.front.email}</span>
              </div>

              <div className="vc-back-body">
                <h3 className="vc-back-headline">{footerConfig.back.headline}</h3>
                <ul className="vc-services-grid">
                  {footerConfig.back.services.map((service, idx) => (
                    <li key={service} className="vc-service-item">
                      <span className="vc-service-num">0{idx + 1}</span>
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="vc-divider" aria-hidden="true" />

              <div className="vc-back-footer">
                <span className="vc-back-note">{footerConfig.back.note}</span>
                <Link
                  to={footerConfig.back.ctaHref}
                  className="vc-back-cta"
                  tabIndex={flipped ? 0 : -1}
                >
                  <span>{footerConfig.back.ctaLabel}</span>
                  <SvgSlot name="arrow-right" size={14} surface="dark" />
                </Link>
              </div>
            </section>
            </div>
          </BlurFade>
        </div>

        <BlurFade inView delay={0.1}>
          <div className="visiting-footer__colophon">
            <span>{footerConfig.colophon.copyright}</span>
            <span>{footerConfig.colophon.buildNote}</span>
          </div>
        </BlurFade>
      </div>
    </footer>
  );
}
