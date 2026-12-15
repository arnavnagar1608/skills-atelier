import type { SkillItem } from '../../types';

export const editorialDesignPackSkill: SkillItem = {
  slug: 'editorial-design-system-pack',
  indexCode: '02',
  title: 'Frontend Design',
  tagline:
    'Helps your AI build clean, polished websites and React interfaces with strong typography, balanced spacing, and readable colors—instead of generic templates.',
  category: 'Frontend UI',
  author: 'Center Studio',
  rank: 'S-RANK',
  starsLabel: '32.6K',
  contributorsCount: 9,
  repository: 'center-skills/skills',
  tags: ['frontend', 'ui-design', 'react', 'css', 'accessibility', 'typography'],
  price: 0,
  licenseNote: 'MIT · Free Open Skill',
  iconSlot: 'skill-design',
  mediaSlotId: 'skill-preview-default',
  version: '2.1.0',
  updatedAt: '2026-12-12',
  compatibility: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI', 'Windsurf'],
  featured: true,

  payment: {
    mode: 'free',
    provider: 'free',
    buttonLabel: 'Download SKILL.md Free',
  },

  cliInstallCommand: 'npx skills add center-skills/skills@editorial-design-system-pack',

  overview: [
    'AI-built websites often end up looking identical—same purple gradients, repetitive card grids, and cramped mobile screens. This skill gives your AI clear, practical design rules so every page looks thoughtfully crafted by a real product designer.',
    'Download SKILL.md free or copy it into your agent folder to enforce crisp contrast, clean layouts, responsive phone sizing, and accessible keyboard focus across your frontend.',
  ],
  whatItSolves: [
    'Replaces generic AI gradients and repetitive layouts with clean editorial hierarchy.',
    'Keeps text colors readable with proper contrast on both desktop and phone screens.',
    'Adds keyboard focus outlines, smooth motion preferences, and mobile spacing checks.',
  ],
  whenToUse: [
    'Building production-grade web components.',
    'Designing landing pages, portfolios, and dashboards.',
    'Styling React components with clean, maintainable CSS.',
    'Improving frontend design quality and mobile responsiveness.',
  ],
  whenNotToUse: [
    'Backend-only API, database, or server development.',
    'Simple single-file scripts or throwaway artifacts.',
  ],
  prerequisites: [
    'Any frontend project (React, Vue, Svelte, Next.js, or HTML/CSS)',
    'An AI assistant that supports SKILL.md',
  ],
  includedFiles: [
    'SKILL.md',
    'references/oklch-tokens.md',
    'references/layout-audit.md',
    'references/accessibility-matrix.md',
  ],
  installSteps: [
    {
      stepNumber: '01',
      title: 'Place SKILL.md in your skills folder',
      description: 'Save the downloaded SKILL.md file into your agent skills directory.',
      targetPath: '~/.gemini/config/skills/editorial-design-system-pack/SKILL.md',
      commandOrSnippet: 'mkdir -p ~/.gemini/config/skills/editorial-design-system-pack',
    },
    {
      stepNumber: '02',
      title: 'Run on any UI directory',
      description: 'Invoke before building new screens or auditing an existing frontend.',
      commandOrSnippet: '/editorial-design-system-pack Audit src/components and fix spacing and contrast.',
    },
  ],
  promptExamples: [
    {
      title: 'Polish an existing page for desktop & phone',
      prompt:
        'Use editorial-design-system-pack to audit src/ for layout repetition, contrast gaps, and mobile spacing.',
      expectedOutcome:
        'A prioritized list of visual fixes plus clean CSS updates across desktop and mobile.',
    },
    {
      title: 'Build a clean new dashboard or landing section',
      prompt:
        'With /editorial-design-system-pack, design a responsive pricing & FAQ section using our existing CSS tokens.',
      expectedOutcome:
        'Accessible semantic HTML and responsive CSS matching your palette without template clutter.',
    },
  ],
  docSections: [
    {
      heading: 'Design Principles',
      body: [
        'Prioritise clarity, strong visual hierarchy, and calm whitespace over flashy decoration. Every border, badge, and card should earn its place on screen.',
      ],
      bullets: [
        'Avoid generic purple/blue gradients and identical rounded-card grids everywhere.',
        'Keep interfaces readable on 360px phones first, then scale smoothly to desktop.',
      ],
    },
    {
      heading: 'Typography & Colour Guidelines',
      body: [
        'Use a clear type scale so headings, subheadings, body copy, and metadata feel distinct at a glance, paired with restrained high-contrast ink colors.',
      ],
      bullets: [
        'Keep body text between 55–68 characters wide for comfortable reading.',
        'Meet WCAG AA contrast (at least 4.5:1 for normal text) across light and dark surfaces.',
      ],
    },
    {
      heading: 'Layout, Animation & Writing Guidelines',
      body: [
        'Align sections on a steady spacing scale, keep micro-interactions fast (150–250ms), respect prefers-reduced-motion, and write short, plain-English UI labels.',
      ],
      bullets: [
        'Design review process: verify desktop, tablet, and mobile viewports plus keyboard Tab navigation.',
        'Writing guidelines: replace vague jargon with clear, action-oriented labels any user understands.',
      ],
    },
  ],
  changelog: [
    { version: '2.1.0', date: '2026-12-12', note: 'Added sRGB fallback generator for OKLCH scales.' },
    { version: '2.0.0', date: '2026-11-29', note: 'Expanded accessibility focus-ring rules to WCAG 2.2.' },
  ],
};
