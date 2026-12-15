import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site.config';
import { SvgSlot } from './SvgSlot';
import { BlurFade } from './ui/blur-fade';

interface ErrorViewProps {
  eyebrow: string;
  codeTag: string;
  title: string;
  description: ReactNode;
  detailLabel?: string;
  onReload?: () => void;
}

/**
 * Shared monochrome error view used across 404 routes, missing skill pages,
 * and unexpected runtime error boundaries.
 */
export function ErrorView({
  eyebrow,
  codeTag,
  title,
  description,
  detailLabel,
  onReload,
}: ErrorViewProps) {
  return (
    <main id="main-content" className="not-found-page error-page">
      <div className="container error-stage">
        <BlurFade inView delay={0.04}>
          <div className="not-found-box error-stage__copy">
            <span className="eyebrow">{eyebrow}</span>
            <h1 className="section-heading">{title}</h1>
            <p className="body-text">{description}</p>
            {detailLabel ? (
              <p className="error-stage__detail">
                <code>{detailLabel}</code>
              </p>
            ) : null}

            <div className="error-stage__actions">
              <Link to="/#skills" className="btn btn--primary">
                <SvgSlot name="arrow-left" size={16} surface="accent" />
                <span>{siteConfig.errors.returnLabel}</span>
              </Link>
              {onReload ? (
                <button type="button" onClick={onReload} className="btn btn--secondary">
                  {siteConfig.errors.reloadLabel}
                </button>
              ) : null}
            </div>
          </div>
        </BlurFade>

        <BlurFade inView delay={0.08}>
          <figure className="error-illustration-card">
            <span className="error-illustration-card__tag eyebrow">{codeTag}</span>
            <img
              src={siteConfig.errors.illustrationSrc}
              alt={siteConfig.errors.illustrationAlt}
              width={400}
              height={367}
              className="error-illustration-card__img"
            />
          </figure>
        </BlurFade>
      </div>
    </main>
  );
}
