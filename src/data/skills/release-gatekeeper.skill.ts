import type { SkillItem } from '../../types';

export const releaseGatekeeperSkill: SkillItem = {
  slug: 'release-changelog-gatekeeper',
  indexCode: '03',
  title: 'Release & Changelog Gatekeeper',
  tagline:
    'Double-checks your build, secrets, version numbers, and release notes before you publish an update.',
  category: 'Automation',
  author: 'Center Studio',
  rank: 'A-RANK',
  starsLabel: '8.9K',
  contributorsCount: 4,
  repository: 'center-skills/skills',
  tags: ['automation', 'releases', 'changelog', 'git', 'ci-cd'],
  price: 0,
  licenseNote: 'MIT · Free Open Skill',
  iconSlot: 'skill-automation',
  mediaSlotId: 'skill-preview-default',
  version: '1.3.2',
  updatedAt: '2026-12-08',
  compatibility: ['Claude Code', 'Antigravity', 'Codex', 'Gemini CLI'],
  featured: false,

  payment: {
    mode: 'free',
    provider: 'free',
    buttonLabel: 'Download SKILL.md Free',
  },

  cliInstallCommand: 'npx skills add center-skills/skills@release-changelog-gatekeeper',

  overview: [
    'Before shipping a new version of an app, it is easy to forget a failing build, leave a `.env` secret exposed, or skip updating the changelog. This skill walks your AI through a strict pre-flight checklist and writes clear release notes from your recent commits.',
  ],
  whatItSolves: [
    'Checks that no `.env` files, API keys, or secrets are tracked before publishing.',
    'Verifies your typecheck and production build succeed cleanly.',
    'Turns messy Git commit logs into clean Added / Fixed / Breaking release notes.',
  ],
  whenToUse: [
    'Right before tagging a release or deploying your website/app.',
    'Drafting user-friendly release notes from recent Git commits.',
    'Ensuring version numbers and lockfiles stay in sync across packages.',
  ],
  whenNotToUse: [
    'Early brainstorming or local feature experiments not ready to ship.',
    'Projects without version control or build scripts.',
  ],
  prerequisites: ['Git repository initialized', 'Project build or test script (e.g. npm run build)'],
  includedFiles: ['SKILL.md', 'references/preflight-checks.md'],
  installSteps: [
    {
      stepNumber: '01',
      title: 'Add to your repository skills folder',
      description: 'Store inside the repo so every contributor uses the same release gates.',
      targetPath: '.claude/skills/release-changelog-gatekeeper/SKILL.md',
      commandOrSnippet: 'mkdir -p .claude/skills/release-changelog-gatekeeper',
    },
    {
      stepNumber: '02',
      title: 'Run before cutting a tag',
      description: 'Trigger ahead of any production deploy or version bump.',
      commandOrSnippet: '/release-changelog-gatekeeper Prepare v1.4.0 release checklist from git log.',
    },
  ],
  promptExamples: [
    {
      title: 'Pre-publish safety check',
      prompt:
        'Run release-changelog-gatekeeper against HEAD and validate build, typecheck, and env safety.',
      expectedOutcome:
        'A simple Pass/Fail table for each check plus ready-to-paste release notes.',
    },
  ],
  docSections: [
    {
      heading: 'Pre-Flight Safety Checks',
      body: [
        'Every release runs through four quick checks before a tag or deploy happens—catching accidental leaks or broken builds early.',
      ],
      bullets: [
        'Secret scan: confirm `.env`, private keys, and tokens are ignored and untracked.',
        'Build & typecheck gate: run the repository’s real build script and confirm exit code 0.',
        'Version check: verify `package.json`, lockfiles, and changelog headers match.',
      ],
    },
    {
      heading: 'Readable Changelog Rules',
      body: [
        'Commits are grouped into three plain sections—Added, Fixed, and Breaking Changes—written for users rather than internal commit shorthand.',
      ],
      code: {
        code: '/release-changelog-gatekeeper Check build safety and draft v1.4.0 notes',
        language: 'prompt',
        title: 'release-check.prompt',
      },
    },
  ],
  changelog: [
    { version: '1.3.2', date: '2026-12-08', note: 'Added Windows PowerShell command equivalents.' },
  ],
};
