import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site.config';
import type { SkillItem } from '../types';
import { PriceBadge } from './PriceBadge';
import { SvgSlot } from './SvgSlot';

interface SkillCardProps {
  skill: SkillItem;
}

export function SkillCard({ skill }: SkillCardProps) {
  return (
    <article className={`skill-card ${skill.featured ? 'skill-card--featured' : ''}`}>
      <div className="skill-card__top">
        <div className="skill-card__identity">
          <SvgSlot name={skill.iconSlot} size={28} />
          <span className="skill-card__index">
            {skill.indexCode} / {skill.category.toUpperCase()}
          </span>
        </div>
        <PriceBadge skill={skill} showHoverUnderline />
      </div>

      <div className="skill-card__body">
        <h3 className="skill-card__title">
          <Link to={`/skills/${skill.slug}`} className="skill-card__link">
            {skill.title}
          </Link>
        </h3>
        <p className="skill-card__tagline">{skill.tagline}</p>
      </div>

      <div className="skill-card__footer">
        <span className="skill-card__compat">{skill.compatibility.slice(0, 3).join(' · ')}</span>
        <span className="skill-card__cta" aria-hidden="true">
          <span>{siteConfig.catalog.cardCtaLabel}</span>
          <SvgSlot name="arrow-right" size={14} />
        </span>
      </div>
    </article>
  );
}
