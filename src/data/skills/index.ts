import type { SkillItem } from '../../types';
import { boundaryAuditorSkill } from './boundary-auditor.skill';
import { editorialDesignPackSkill } from './editorial-design-pack.skill';
import { podcastClipperSkill } from './podcast-clipper.skill';
import { releaseGatekeeperSkill } from './release-gatekeeper.skill';
import { researchDossierSkill } from './research-dossier.skill';

/**
 * ============================================================================
 * ACTIVE SKILLS CATALOG
 * ----------------------------------------------------------------------------
 * To add a skill: import it above and append it to `skillsCatalog`.
 * To remove a skill: delete or comment out its entry in `skillsCatalog`.
 * To change order: reorder items right here.
 * ============================================================================
 */
export const skillsCatalog: SkillItem[] = [
  boundaryAuditorSkill,
  editorialDesignPackSkill,
  releaseGatekeeperSkill,
  researchDossierSkill,
  podcastClipperSkill,
];

export function findSkillBySlug(slug: string | undefined): SkillItem | undefined {
  if (!slug) return undefined;
  return skillsCatalog.find((item) => item.slug === slug);
}
