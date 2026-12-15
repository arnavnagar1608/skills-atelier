import { siteConfig } from '../config/site.config';
import type { SkillItem } from '../types';
import { formatSkillPrice } from '../utils/formatPrice';

interface PriceBadgeProps {
  skill: Pick<SkillItem, 'price' | 'priceLabelOverride'>;
  size?: 'sm' | 'md';
  showHoverUnderline?: boolean;
}

export function PriceBadge({ skill, size = 'sm', showHoverUnderline = false }: PriceBadgeProps) {
  const isFree = skill.price <= 0;
  const label = formatSkillPrice(skill);
  const shouldRenderUnderline =
    showHoverUnderline && (siteConfig.catalog.priceUnderlineScope === 'all' || isFree);

  return (
    <span
      className={`price-badge price-badge--${isFree ? 'free' : 'paid'} price-badge--${size} ${
        shouldRenderUnderline ? 'price-badge--underlined' : ''
      }`.trim()}
    >
      <span className="price-badge__text">{label}</span>
      {shouldRenderUnderline ? (
        <svg
          className="price-underline"
          viewBox="0 0 120 20"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            className="price-underline__path price-underline__path--primary"
            pathLength={100}
            d="M 2 9 Q 60 5 118 8.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="price-underline__path price-underline__path--secondary"
            pathLength={100}
            d="M 18 14.5 Q 68 12 108 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ) : null}
    </span>
  );
}
