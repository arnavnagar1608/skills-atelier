export type AgentId =
  | 'claude'
  | 'antigravity'
  | 'cursor'
  | 'codex'
  | 'gemini-cli'
  | 'windsurf';

export type ShellKind = 'powershell' | 'bash';
export type InstallScope = 'global' | 'project';

export interface AgentGuideSpec {
  id: AgentId;
  name: string;
  /** Matches labels used in skill.compatibility arrays */
  compatibilityAliases: string[];
  globalPosixDir: string;
  globalWinDir: string;
  projectPosixDir: string;
  projectWinDir: string;
  verifyDetail: string;
  verifyPowerShell: (skillDirExpr: string) => string;
  verifyBash: (skillDirExpr: string) => string;
  triggerLabel: string;
  triggerDetail: string;
  buildTriggerExample: (slug: string, customPrompt?: string) => string;
}

export const agentGuides: AgentGuideSpec[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    compatibilityAliases: ['Claude Code', 'Claude'],
    globalPosixDir: '~/.claude/skills',
    globalWinDir: '$HOME\\.claude\\skills',
    projectPosixDir: '.claude/skills',
    projectWinDir: '.\\.claude\\skills',
    verifyDetail:
      'Start a new Claude Code session (or run /skills in the terminal UI) to confirm the skill is listed.',
    verifyPowerShell: (dir) =>
      `# Confirm SKILL.md exists and preview its frontmatter\nTest-Path "${dir}\\SKILL.md"\nGet-Content "${dir}\\SKILL.md" -TotalCount 6`,
    verifyBash: (dir) =>
      `# Confirm SKILL.md exists and preview its frontmatter\nls -la "${dir}/SKILL.md"\nhead -n 6 "${dir}/SKILL.md"`,
    triggerLabel: 'Run with /slash command or natural prompt',
    triggerDetail:
      'Claude Code loads only frontmatter at startup and pulls full instructions automatically when invoked with /<skill-name> or a matching request.',
    buildTriggerExample: (slug, customPrompt) =>
      customPrompt ?? `/${slug} Review the current repository changes and report findings.`,
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    compatibilityAliases: ['Antigravity', 'AGY'],
    globalPosixDir: '~/.gemini/config/skills',
    globalWinDir: '$HOME\\.gemini\\config\\skills',
    projectPosixDir: '.agents/skills',
    projectWinDir: '.\\.agents\\skills',
    verifyDetail:
      'Open a fresh Antigravity conversation inside your workspace. Workspace skills in .agents/skills/ override global skills in ~/.gemini/config/skills/.',
    verifyPowerShell: (dir) =>
      `# Confirm Antigravity can discover SKILL.md\nTest-Path "${dir}\\SKILL.md"\nGet-Content "${dir}\\SKILL.md" -TotalCount 6`,
    verifyBash: (dir) =>
      `# Confirm Antigravity can discover SKILL.md\nls -la "${dir}/SKILL.md"\nhead -n 6 "${dir}/SKILL.md"`,
    triggerLabel: 'Automatic discovery or /slash trigger',
    triggerDetail:
      'Antigravity scans .agents/skills/ (project) and ~/.gemini/config/skills/ (global) on each conversation turn and loads SKILL.md on demand.',
    buildTriggerExample: (slug, customPrompt) =>
      customPrompt ?? `Use /${slug} on this workspace and provide exact file-level recommendations.`,
  },
  {
    id: 'cursor',
    name: 'Cursor',
    compatibilityAliases: ['Cursor'],
    globalPosixDir: '~/.cursor/skills',
    globalWinDir: '$HOME\\.cursor\\skills',
    projectPosixDir: '.cursor/skills',
    projectWinDir: '.\\.cursor\\skills',
    verifyDetail:
      'Open Cursor Settings -> Rules & Commands (or type / in Agent chat) to confirm the skill is indexed. Cursor also reads .agents/skills/.',
    verifyPowerShell: (dir) =>
      `# Confirm Cursor skill folder & SKILL.md\nTest-Path "${dir}\\SKILL.md"\nGet-Content "${dir}\\SKILL.md" -TotalCount 6`,
    verifyBash: (dir) =>
      `# Confirm Cursor skill folder & SKILL.md\nls -la "${dir}/SKILL.md"\nhead -n 6 "${dir}/SKILL.md"`,
    triggerLabel: 'Invoke via /slash in Cursor Agent Chat',
    triggerDetail:
      'Type /<skill-name> in Cursor Agent chat or describe a matching task so Cursor loads the skill instructions automatically.',
    buildTriggerExample: (slug, customPrompt) =>
      customPrompt ?? `/${slug} Inspect the target files and apply the checklist.`,
  },
  {
    id: 'codex',
    name: 'Codex CLI',
    compatibilityAliases: ['Codex', 'Codex CLI'],
    globalPosixDir: '~/.codex/skills',
    globalWinDir: '$HOME\\.codex\\skills',
    projectPosixDir: '.agents/skills',
    projectWinDir: '.\\.agents\\skills',
    verifyDetail:
      'Launch codex in your repo and run /skills (or type $ in the prompt box) to inspect discovered global and .agents/skills/ entries.',
    verifyPowerShell: (dir) =>
      `# Confirm Codex skill file is in place\nTest-Path "${dir}\\SKILL.md"\nGet-Content "${dir}\\SKILL.md" -TotalCount 6`,
    verifyBash: (dir) =>
      `# Confirm Codex skill file is in place\nls -la "${dir}/SKILL.md"\nhead -n 6 "${dir}/SKILL.md"`,
    triggerLabel: 'Invoke explicitly with $skill-name',
    triggerDetail:
      'Prefix the skill slug with $ in Codex CLI to force immediate activation, or mention the workflow in your prompt.',
    buildTriggerExample: (slug) =>
      `$${slug} Run the full workflow checklist against this workspace.`,
  },
  {
    id: 'gemini-cli',
    name: 'Gemini CLI',
    compatibilityAliases: ['Gemini CLI', 'Gemini'],
    globalPosixDir: '~/.gemini/skills',
    globalWinDir: '$HOME\\.gemini\\skills',
    projectPosixDir: '.gemini/skills',
    projectWinDir: '.\\.gemini\\skills',
    verifyDetail:
      'Inside an active Gemini CLI session, run /skills reload followed by /skills list to pick up newly saved skills without restarting.',
    verifyPowerShell: (dir) =>
      `# Verify SKILL.md, then run /skills reload inside Gemini CLI\nTest-Path "${dir}\\SKILL.md"\nGet-Content "${dir}\\SKILL.md" -TotalCount 6`,
    verifyBash: (dir) =>
      `# Verify SKILL.md, then run /skills reload inside Gemini CLI\nls -la "${dir}/SKILL.md"\nhead -n 6 "${dir}/SKILL.md"`,
    triggerLabel: 'Reload skills & run by task or name',
    triggerDetail:
      'Run /skills reload in Gemini CLI, then ask a matching request—Gemini CLI asks consent to activate the skill and loads SKILL.md.',
    buildTriggerExample: (slug, customPrompt) =>
      customPrompt ?? `Use the ${slug} skill on this workspace and list exact findings.`,
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    compatibilityAliases: ['Windsurf', 'Cascade'],
    globalPosixDir: '~/.codeium/windsurf/skills',
    globalWinDir: '$HOME\\.codeium\\windsurf\\skills',
    projectPosixDir: '.windsurf/skills',
    projectWinDir: '.\\.windsurf\\skills',
    verifyDetail:
      'Open Windsurf Cascade and type @ followed by the skill name to verify Cascade indexed the SKILL.md frontmatter.',
    verifyPowerShell: (dir) =>
      `# Confirm Windsurf Cascade skill file\nTest-Path "${dir}\\SKILL.md"\nGet-Content "${dir}\\SKILL.md" -TotalCount 6`,
    verifyBash: (dir) =>
      `# Confirm Windsurf Cascade skill file\nls -la "${dir}/SKILL.md"\nhead -n 6 "${dir}/SKILL.md"`,
    triggerLabel: 'Mention @skill-name in Cascade chat',
    triggerDetail:
      'Mention @<skill-name> inside Windsurf Cascade or describe the task so Cascade activates the skill via progressive disclosure.',
    buildTriggerExample: (slug) =>
      `@${slug} Apply this skill workflow to the open project.`,
  },
];

export function buildInstallCommand(
  agent: AgentGuideSpec,
  scope: InstallScope,
  shell: ShellKind,
  slug: string
): { targetFile: string; targetDirExpr: string; command: string } {
  if (shell === 'powershell') {
    const baseDir = scope === 'global' ? agent.globalWinDir : agent.projectWinDir;
    const targetDirExpr = `${baseDir}\\${slug}`;
    const targetFile = `${targetDirExpr}\\SKILL.md`;
    const command = [
      `# ${agent.name} (${scope === 'global' ? 'Global across all repos' : 'Project repository only'})`,
      `$SkillDir = "${targetDirExpr}"`,
      `New-Item -ItemType Directory -Force -Path $SkillDir | Out-Null`,
      ``,
      `# Option A: If you clicked "Copy SKILL.md Markdown"`,
      `Get-Clipboard -Raw | Set-Content -Path "$SkillDir\\SKILL.md" -Encoding UTF8`,
      ``,
      `# Option B: Or move a downloaded file from Downloads`,
      `# Move-Item -Force "$HOME\\Downloads\\*SKILL*.md" "$SkillDir\\SKILL.md"`,
    ].join('\n');

    return { targetFile, targetDirExpr, command };
  }

  const baseDir = scope === 'global' ? agent.globalPosixDir : agent.projectPosixDir;
  const targetDirExpr = `${baseDir}/${slug}`;
  const targetFile = `${targetDirExpr}/SKILL.md`;
  const command = [
    `# ${agent.name} (${scope === 'global' ? 'Global across all repos' : 'Project repository only'})`,
    `SKILL_DIR="${targetDirExpr}"`,
    `mkdir -p "$SKILL_DIR"`,
    ``,
    `# Option A (macOS): Save copied SKILL.md from clipboard`,
    `pbpaste > "$SKILL_DIR/SKILL.md"`,
    ``,
    `# Option B (macOS / Linux): Move downloaded file into SKILL.md`,
    `# mv ~/Downloads/*SKILL*.md "$SKILL_DIR/SKILL.md"`,
  ].join('\n');

  return { targetFile, targetDirExpr, command };
}
