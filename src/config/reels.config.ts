import type { ReelsSectionConfig } from '../types';

/**
 * ============================================================================
 * REELS VIDEO COLLECTION CONFIG
 * ----------------------------------------------------------------------------
 * Drop your vertical .mp4 / .webm reel files into:
 *   public/reels/
 * Then set each entry's `videoSrc` (e.g., '/reels/reel-01.mp4').
 * Add or remove items freely — the marquee loops seamlessly across all reels.
 * ============================================================================
 */
export const reelsConfig: ReelsSectionConfig = {
  eyebrow: 'VIDEO REELS',
  heading: 'Skills in motion',
  description: 'Short vertical clips showing each skill running inside real AI agent sessions.',
  scrollDurationSeconds: 34,
  items: [
    {
      id: 'reel-01',
      indexCode: '01',
      title: 'Frontend Design in 30s',
      caption: 'Live React & CSS layout polish inside Claude Code',
      videoSrc: '/reels/reel-01.mp4',
      skillSlug: 'editorial-design-system-pack',
    },
    {
      id: 'reel-02',
      indexCode: '02',
      title: 'Boundary Audit Walkthrough',
      caption: 'Catching tangled cross-module imports before merge',
      videoSrc: '/reels/reel-02.mp4',
      skillSlug: 'codebase-boundary-auditor',
    },
    {
      id: 'reel-03',
      indexCode: '03',
      title: 'Release Gatekeeper Run',
      caption: 'Pre-publish build, secret scan & changelog check',
      videoSrc: 'https://imgbasket.com/i/buSNi0u77uSHL8yehs5ylg.mp4',
      duration: '0:28',
      skillSlug: 'release-changelog-gatekeeper',
    },
    {
      id: 'reel-04',
      indexCode: '04',
      title: 'Primary-Source Research',
      caption: 'Verifying every claim against real codebase files',
      videoSrc: 'https://imgbasket.com/i/yu0gjfXU1-fqq2TfsffScg.mp4',
      duration: '0:21',
      skillSlug: 'primary-source-research-dossier',
    },
    {
      id: 'reel-05',
      indexCode: '05',
      title: 'One-Command Skill Install',
      caption: 'Setting up SKILL.md across Antigravity & Cursor',
      videoSrc: '',
      duration: '0:16',
      skillSlug: 'editorial-design-system-pack',
    },
    {
      id: 'reel-06',
      indexCode: '06',
      title: 'Workflow Automation Demo',
      caption: 'Hands-off multi-step verification from prompt to ship',
      videoSrc: '',
      duration: '0:25',
      skillSlug: 'release-changelog-gatekeeper',
    },
  ],
};
