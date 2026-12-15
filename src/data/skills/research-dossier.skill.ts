import type { SkillItem } from '../../types';

export const researchDossierSkill: SkillItem = {
  slug: 'primary-source-research-dossier',
  indexCode: '04',
  title: 'Primary-Source Research Dossier',
  tagline:
    'Makes your AI read the real code and official docs first so it never guesses or invents fake answers.',
  category: 'Research',
  author: 'Center Studio',
  rank: 'A-RANK',
  starsLabel: '11.3K',
  contributorsCount: 5,
  repository: 'center-skills/skills',
  tags: ['research', 'documentation', 'debugging', 'verification'],
  price: 0,
  licenseNote: 'MIT · Free Open Skill',
  iconSlot: 'skill-research',
  mediaSlotId: 'skill-preview-default',
  version: '1.1.0',
  updatedAt: '2026-12-04',
  compatibility: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI', 'Codex'],
  featured: false,

  payment: {
    mode: 'free',
    provider: 'free',
    buttonLabel: 'Download SKILL.md Free',
  },

  cliInstallCommand: 'npx skills add center-skills/skills@primary-source-research-dossier',

  overview: [
    'AI assistants sometimes sound confident even when guessing about an API or unfamiliar codebase. This skill requires the assistant to inspect actual installed files and official docs, separate facts from assumptions, and cite exact file paths.',
  ],
  whatItSolves: [
    'Separates verified facts from guesses so nothing is hidden.',
    'Links directly to exact files and line numbers it actually read.',
    'Saves time wasted on outdated blog posts and broken code snippets.',
  ],
  whenToUse: [
    'Learning how an unfamiliar codebase or feature works.',
    'Upgrading packages or checking breaking changes in an SDK.',
    'Debugging tricky bugs where outdated answers keep failing.',
  ],
  whenNotToUse: [
    'Brainstorming rough ideas or creative writing.',
    'Simple one-line questions you already know the answer to.',
  ],
  prerequisites: ['A local project folder or official documentation links'],
  includedFiles: ['SKILL.md', 'references/citation-format.md'],
  installSteps: [
    {
      stepNumber: '01',
      title: 'Copy into your global skills path',
      description: 'Install once to enforce source-verified research across every project.',
      targetPath: '~/.gemini/config/skills/primary-source-research-dossier/SKILL.md',
      commandOrSnippet: 'mkdir -p ~/.gemini/config/skills/primary-source-research-dossier',
    },
    {
      stepNumber: '02',
      title: 'Run before unfamiliar edits',
      description: 'Pass any directory or package to generate a verified technical brief.',
      commandOrSnippet: '/primary-source-research-dossier Map auth token refresh in src/auth.',
    },
  ],
  promptExamples: [
    {
      title: 'Explain how a feature works',
      prompt:
        'Use primary-source-research-dossier to explain how authentication and routing work in src/.',
      expectedOutcome:
        'A plain-English summary citing the exact files and functions read—with zero guesswork.',
    },
  ],
  docSections: [
    {
      heading: 'Verification Rules',
      body: [
        'Every technical claim must be backed by a file or official doc read during the session. Anything inferred is labeled clearly as an inference.',
      ],
      bullets: [
        'Read source code or installed type definitions before explaining behavior.',
        'Cite exact file paths and symbol names rather than summarizing from memory.',
        'Flag missing files or gaps explicitly instead of filling them in.',
      ],
    },
    {
      heading: 'Example Research Prompt',
      body: ['Ask for a verified breakdown before editing unfamiliar files:'],
      code: {
        code: '/primary-source-research-dossier List breaking API changes in package.json dependencies',
        language: 'prompt',
        title: 'research.prompt',
      },
    },
  ],
  changelog: [
    { version: '1.1.0', date: '2026-12-04', note: 'Added strict observed-vs-inferred ledger block.' },
  ],
};
