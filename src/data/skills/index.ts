import type { SkillItem } from '../../types';
import { podcastClipperSkill } from './podcast-clipper.skill';

/**
 * ============================================================================
 * ACTIVE SKILLS CATALOG
 * ----------------------------------------------------------------------------
 * To add a skill: import it above and append it to `skillsCatalog`.
 * To remove a skill: delete or comment out its entry in `skillsCatalog`.
 * To change order: reorder items right here.
 * ============================================================================
 */
export const skillsCatalog: SkillItem[] = [podcastClipperSkill];

export function findSkillBySlug(slug: string | undefined): SkillItem | undefined {
  if (!slug) return undefined;
  return skillsCatalog.find((item) => item.slug === slug);
}
