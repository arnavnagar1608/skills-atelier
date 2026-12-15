import type { SkillItem } from '../../types';

/**
 * ============================================================================
 * SKILL TEMPLATE — DUPLICATE THIS FILE TO ADD A NEW AI SKILL
 * ----------------------------------------------------------------------------
 * 1. Copy this file and rename it, e.g. `my-new-skill.skill.ts`.
 * 2. Rename `templateSkill` to a unique name like `myNewSkill`.
 * 3. Fill in your title, price (0 for Free or any amount), setup steps, and prompts.
 * 4. Import and add it to `skillsCatalog` inside `src/data/skills/index.ts`.
 * ============================================================================
 */
export const templateSkill: SkillItem = {
  slug: 'your-skill-slug',
  indexCode: '05',
  title: 'Your Skill Name',
  tagline: 'One crisp sentence explaining what problem this skill solves.',
  category: 'Workflow',
  author: 'Center Studio',
  rank: 'A-RANK',
  starsLabel: '1.2K',
  contributorsCount: 1,
  repository: 'center-skills/skills',
  tags: ['workflow', 'automation'],
  price: 0, // Set 0 for Free, or any rupee amount like 499, 1499, 2999
  licenseNote: 'MIT · Free Open Skill',
  iconSlot: 'skill-custom-a',
  mediaSlotId: 'skill-preview-default',
  version: '1.0.0',
  updatedAt: '2026-12-01',
  compatibility: ['Claude Code', 'Cursor', 'Gemini CLI'],
  featured: false,

  payment: {
    // Use 'free' when price === 0, or 'external-link' with a Stripe/Razorpay/LemonSqueezy URL
    mode: 'free',
    provider: 'free',
    checkoutUrl: '',
    buttonLabel: 'Download Skill Bundle',
  },

  overview: [
    'Describe what this skill enables an agent to do consistently without repeating boilerplate instructions.',
  ],
  whatItSolves: [
    'Specific recurring error or manual task eliminated by this skill.',
    'Concrete verification checks run before the agent finishes.',
  ],
  prerequisites: ['Node.js 20+ or target CLI installed', 'Any compatible AI coding agent'],
  includedFiles: ['SKILL.md', 'references/checklist.md'],
  installSteps: [
    {
      stepNumber: '01',
      title: 'Place the skill folder in your agent skills directory',
      description: 'Copy the skill directory globally or inside the project workspace.',
      targetPath: '~/.claude/skills/your-skill-slug/SKILL.md',
      commandOrSnippet: 'mkdir -p ~/.claude/skills/your-skill-slug\ncp SKILL.md ~/.claude/skills/your-skill-slug/SKILL.md',
    },
    {
      stepNumber: '02',
      title: 'Invoke the skill in a session',
      description: 'Reload your agent and trigger the skill explicitly or by matching task context.',
      commandOrSnippet: '/your-skill-slug',
    },
  ],
  promptExamples: [
    {
      title: 'Initial run on an existing folder',
      prompt: 'Use your-skill-slug on src/ to review module boundaries and list concrete fixes.',
      expectedOutcome: 'Produces an ordered list of findings with file paths and patch targets.',
    },
  ],
  changelog: [
    { version: '1.0.0', date: '2026-12-01', note: 'Initial release.' },
  ],
};
