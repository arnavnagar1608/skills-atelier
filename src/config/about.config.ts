/**
 * ============================================================================
 * ABOUT US CONFIGURATION
 * ----------------------------------------------------------------------------
 * Controls the concise About Us intro, team specs, and social links.
 * ============================================================================
 */
export interface AboutPrincipleItem {
  code: string;
  title: string;
  detail: string;
}

export const aboutConfig = {
  eyebrow: 'ABOUT US',
  headline: 'Built in real repos. Ready to drop in.',
  lead:
    'We turn proven coding workflows into portable AI skill packs with clear setup steps and zero guesswork.',
  /** Keep empty [] or add concise lines if needed */
  storyParagraphs: [
    'Every skill is tested on multi-file repositories and ships with exact folder paths, starter prompts, and free open-access downloads.',
  ] as string[],
  /** Factual identity specs — replace with your real details or remove any row */
  profileSpecs: [
    { label: 'Team', value: 'Center Co-Founders' },
    { label: 'Focus', value: 'Agent Skills, UI Craft & Tooling' },
    { label: 'Supported Agents', value: 'Claude Code · Cursor · Gemini CLI · Codex' },
    { label: 'Location / Timezone', value: 'Remote · Worldwide' },
  ],
  /** Optional highlights list — leave empty [] for a clean, minimal About section */
  principlesTitle: 'How every skill is crafted',
  principles: [] as AboutPrincipleItem[],
  mediaSlotId: 'about-portrait',
  socialsHeading: 'Connect with us',
} as const;
