import type { IconSlotName } from '../types';

/**
 * ============================================================================
 * GLOBAL SITE CONFIGURATION (ZERO HARDCODING)
 * Edit every brand string, navigation label, hero headline, currency, and copy
 * block right here. Every page reads directly from this file.
 * ============================================================================
 */
export const siteConfig = {
  brand: {
    name: 'CENTER',
    sublabel: 'AI SKILLS STUDIO',
    iconSlot: 'brand-mark' as IconSlotName,
    documentTitleSuffix: 'Center — Curated AI Skills',
  },

  currency: {
    code: 'INR',
    symbol: '₹',
    /** Set 'prefix' (₹1,999) or 'suffix' (1,999 INR) */
    position: 'prefix' as 'prefix' | 'suffix',
    freeLabel: 'Free',
  },

  nav: [
    { label: 'Skills Index', to: '/#skills' },
    { label: 'Podcast Clipper', to: '/skills/podcast-clipper' },
    { label: 'About Us', to: '/#about' },
    { label: 'Contact Card', to: '/#visiting-card' },
  ],

  hero: {
    eyebrow: 'AI WORKFLOW SKILLS',
    headline: 'Production AI skills built for teams that ship.',
    lead:
      'Free, open-access packs for Claude Code, Cursor, Codex, and Gemini CLI — ready to download with clear setup steps.',
    primaryCta: {
      label: 'Browse Skills',
      to: '/#skills',
      iconSlot: 'arrow-right' as IconSlotName,
    },
    secondaryCta: {
      label: 'About Us',
      to: '/#about',
    },
    /** Optional factual ledger notes shown below hero CTAs (edit or set [] to hide) */
    ledgerNotes: [
      { label: 'Delivery', value: 'Setup page per skill' },
      { label: 'Access', value: '100% Free to download' },
      { label: 'Format', value: 'SKILL.md + prompts' },
    ],
    mediaSlotId: 'hero-stage',
  },

  catalog: {
    eyebrow: 'SKILLS INDEX',
    heading: 'Pick a skill to view setup steps',
    description: 'Open any card for install paths, starter prompts, and instant free download.',
    searchLabel: 'Search skills by name, workflow, or tool',
    searchPlaceholder: 'Search skills, Claude Code, Cursor...',
    emptyTitle: 'No matching skills',
    emptyBody: 'Clear your search or filter to show all published skills.',
    emptyResetLabel: 'Reset filters',
    cardCtaLabel: 'Open & Download',
    /** Set 'all' to underline price labels on every card hover, or 'free-only' for Free cards only */
    priceUnderlineScope: 'all' as 'all' | 'free-only',
  },

  workflow: {
    eyebrow: 'HOW IT WORKS',
    heading: 'Crisp setup across every major AI coding agent.',
    description:
      'Pick your agent below—Claude Code, Antigravity, Cursor, Codex CLI, Gemini CLI, or Windsurf—and copy the exact PowerShell or Bash steps to install any skill in under a minute.',
    steps: [
      {
        code: '01',
        title: 'Download or Copy SKILL.md',
        detail:
          'Open any skill card and click Download SKILL.md Free or Copy SKILL.md Markdown—zero sign-up or checkout.',
      },
      {
        code: '02',
        title: 'Create the Agent Skill Folder',
        detail:
          'Save the file as SKILL.md inside a folder named after the skill slug under your agent global (~/) or project directory.',
      },
      {
        code: '03',
        title: 'Verify Discovery in Your Agent',
        detail:
          'Run Test-Path / ls to check SKILL.md, then reload or open a fresh chat session (/skills in Claude Code, Codex, or Gemini CLI).',
      },
      {
        code: '04',
        title: 'Trigger with /slash, $skill, or Task Prompt',
        detail:
          'Invoke explicitly (/skill, $skill in Codex, @skill in Windsurf) or describe the matching task for automatic loading.',
      },
    ],
  },

  errors: {
    illustrationSrc: '/images/error-state.png',
    illustrationAlt: 'Hand-drawn monochrome alarm cube signaling a site error',
    notFoundEyebrow: '404 / PAGE NOT FOUND',
    notFoundCodeTag: 'ERR // 404',
    notFoundTitle: 'That page could not be found.',
    notFoundBody:
      'Error 404 — the URL you opened does not exist, may have been mistyped, or the skill was moved. Return to the Skills Index to browse all available AI skills.',
    notFoundMissingSkillBody:
      'Error 404 — no published skill matches that URL. It may have been renamed or unlisted; return to the Skills Index to view every active skill pack.',
    requestedPathLabel: 'Requested path:',
    runtimeEyebrow: '500 / UNEXPECTED SITE ERROR',
    runtimeCodeTag: 'ERR // RUNTIME',
    runtimeTitle: 'Something tripped while rendering this view.',
    runtimeBody:
      'Error 500 — something unexpected interrupted this view. Reload this page or return to the catalog.',
    returnLabel: 'Return to Skills Index',
    reloadLabel: 'Reload Page',
  },

  loader: {
    enabled: true,
    /** Minimum duration (ms) the <Jelly /> screen stays visible even on fast loads. */
    minDurationMs: 2800,
    size: '40',
    speed: '0.9',
    color: 'black',
    ariaLabel: 'Loading site content',
    /**
     * Optional backend health or bootstrap endpoint (e.g. '/api/health').
     * Leave empty '' when hosting statically without a backend server.
     * When set, the loader waits for this endpoint to respond before revealing the site.
     */
    backendHealthUrl: '',
    /** Safety timeout (ms) for an unresponsive backendHealthUrl endpoint. */
    backendTimeoutMs: 15000,
    /** Upper safety cap (ms) if an external font/image host stalls forever. Set 0 for no cap. */
    assetSafetyTimeoutMs: 25000,
  },
} as const;
