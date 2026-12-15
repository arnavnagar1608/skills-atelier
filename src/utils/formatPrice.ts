import { siteConfig } from '../config/site.config';
import type { SkillItem } from '../types';

/**
 * Formats any skill price cleanly using siteConfig.currency settings.
 */
export function formatSkillPrice(skill: Pick<SkillItem, 'price' | 'priceLabelOverride'>): string {
  if (skill.priceLabelOverride) {
    return skill.priceLabelOverride;
  }

  if (skill.price <= 0) {
    return siteConfig.currency.freeLabel;
  }

  const locale = siteConfig.currency.code === 'INR' ? 'en-IN' : 'en-US';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: Number.isInteger(skill.price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(skill.price);

  return siteConfig.currency.position === 'prefix'
    ? `${siteConfig.currency.symbol}${formatted}`
    : `${formatted} ${siteConfig.currency.code}`;
}
