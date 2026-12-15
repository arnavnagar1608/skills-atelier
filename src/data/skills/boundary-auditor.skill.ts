import type { SkillItem } from '../../types';

export const boundaryAuditorSkill: SkillItem = {
  slug: 'codebase-boundary-auditor',
  indexCode: '01',
  title: 'Codebase Boundary Auditor',
  tagline:
    'Checks how files connect to each other and catches messy, tangled imports before you merge code.',
  category: 'Architecture',
  author: 'Center Studio',
  rank: 'S-RANK',
  starsLabel: '14.2K',
  contributorsCount: 6,
  repository: 'center-skills/skills',
  tags: ['architecture', 'refactoring', 'code-review', 'imports', 'clean-code'],
  price: 0,
  licenseNote: 'MIT · Free Open Skill',
  iconSlot: 'skill-architecture',
  mediaSlotId: 'skill-preview-default',
  version: '1.4.0',
  updatedAt: '2026-12-10',
  compatibility: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI', 'Codex'],
  featured: true,

  payment: {
    mode: 'free',
    provider: 'free',
    buttonLabel: 'Download SKILL.md Free',
  },

  cliInstallCommand: 'npx skills add center-skills/skills@codebase-boundary-auditor',

  overview: [
    'Think of this skill as a tidy-up inspector for your project folders. It teaches your AI assistant to trace which files depend on which, spot circular loops or duplicate helper functions, and suggest small, safe fixes without rewriting code that already works.',
    'Even if you are not an architecture expert, you get a plain-English report ordered from highest risk to lowest risk with exact file paths.',
  ],
  whatItSolves: [
    'Catches circular imports where two folders keep calling each other in a loop.',
    'Stops AI assistants from creating duplicate helper functions when one already exists.',
    'Gives you a simple, file-by-file cleanup checklist sorted by risk level.',
  ],
  whenToUse: [
    'Before merging a big pull request or feature branch.',
    'When a project feels messy and files import from everywhere.',
    'After an AI assistant generated lots of new files across folders.',
    'Splitting a growing app into clean, easy-to-maintain modules.',
  ],
  whenNotToUse: [
    'Tiny one-file scripts or quick throwaway prototypes.',
    'Pure visual styling or CSS tweaks inside a single component.',
  ],
  prerequisites: [
    'Any AI coding tool that reads SKILL.md (Claude Code, Antigravity, Cursor, Codex, or Gemini CLI)',
    'A project folder or Git repository to check',
  ],
  includedFiles: [
    'SKILL.md',
    'references/coupling-checklist.md',
    'references/refactor-patterns.md',
  ],
  installSteps: [
    {
      stepNumber: '01',
      title: 'Create the skill folder',
      description: 'Place the downloaded SKILL.md file inside your global or project skills folder.',
      targetPath: '~/.claude/skills/codebase-boundary-auditor/',
      commandOrSnippet: 'mkdir -p ~/.claude/skills/codebase-boundary-auditor',
    },
    {
      stepNumber: '02',
      title: 'Restart or refresh your agent',
      description: 'Open a new session so the agent indexes SKILL.md automatically.',
      targetPath: '.claude/skills/codebase-boundary-auditor/SKILL.md',
    },
    {
      stepNumber: '03',
      title: 'Run on a branch or folder',
      description: 'Point the skill at any directory or git diff before merging.',
      commandOrSnippet: '/codebase-boundary-auditor Audit src/services and flag cyclic imports.',
    },
  ],
  promptExamples: [
    {
      title: 'Check changes before merging',
      prompt: 'Run /codebase-boundary-auditor on files changed since origin/main.',
      expectedOutcome:
        'A plain-English list of risky imports, tangled files, and small, safe fixes.',
    },
    {
      title: 'Find duplicate helpers in a folder',
      prompt: 'Use codebase-boundary-auditor on src/ to spot repeated utility functions.',
      expectedOutcome:
        'Shows which helper functions do the same job and recommends one shared place.',
    },
  ],
  docSections: [
    {
      heading: 'How the Audit Works',
      body: [
        'Instead of guessing or rewriting your entire codebase, the agent first maps your top-level folders and checks which layer is allowed to talk to which.',
      ],
      bullets: [
        'Map folders first: list UI, services, data, and shared helpers before suggesting changes.',
        'Check one-way flow: UI can call services, services should not reach back into UI.',
        'Keep working code intact: recommend small boundary fixes instead of big rewrites.',
      ],
    },
    {
      heading: 'What Gets Flagged',
      body: [
        'Findings are grouped into High, Medium, and Low priority so anyone can fix the riskiest issues first.',
      ],
      bullets: [
        'Circular imports (File A imports File B, and File B imports File A).',
        'Duplicate helpers doing the same formatting, parsing, or validation in two places.',
        'Deep relative imports reaching directly into another feature’s internal files.',
      ],
    },
    {
      heading: 'Example Check Command',
      body: ['Run a pre-merge check right inside your AI agent chat:'],
      code: {
        code: '/codebase-boundary-auditor Audit src/ and rank issues by risk',
        language: 'prompt',
        title: 'agent-chat.prompt',
      },
    },
  ],
  skillMarkdownDownload: {
    filename: 'SKILL.md',
    content: `---
name: codebase-boundary-auditor
description: Audits module boundaries, dependency direction, and leaky abstractions across repositories before changes merge.
---

# Codebase Boundary Auditor

1. Map top-level modules and allowed dependency direction before suggesting edits.
2. Flag cross-feature internal imports, duplicated helpers, and circular dependencies.
3. Propose minimal interface extractions without rewriting unrelated working code.
4. Report findings grouped by High / Medium / Low blast radius with exact file paths.
`,
  },
  changelog: [
    { version: '1.4.0', date: '2026-12-10', note: 'Added multi-package monorepo boundary rules.' },
    { version: '1.2.0', date: '2026-11-18', note: 'Added blast-radius ranking output template.' },
  ],
};
