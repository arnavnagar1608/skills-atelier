import { useMemo, useState } from 'react';
import {
  agentGuides,
  buildInstallCommand,
  type AgentId,
  type InstallScope,
  type ShellKind,
} from '../config/agents.config';
import type { SkillItem } from '../types';
import { CodeBlock } from './CodeBlock';

interface AgentSetupGuideProps {
  skill?: Pick<SkillItem, 'slug' | 'title' | 'compatibility' | 'promptExamples'>;
}

function detectDefaultShell(): ShellKind {
  if (typeof navigator === 'undefined') return 'powershell';
  const platform = navigator.platform || navigator.userAgent || '';
  return /win/i.test(platform) ? 'powershell' : 'bash';
}

function findInitialAgent(compatibility?: string[]): AgentId {
  if (!compatibility || compatibility.length === 0) return 'claude';
  const match = agentGuides.find((agent) =>
    compatibility.some((c) =>
      agent.compatibilityAliases.some((alias) => alias.toLowerCase() === c.toLowerCase())
    )
  );
  return match?.id ?? 'claude';
}

/**
 * Interactive step-by-step installation & trigger guide tailored for
 * Claude Code, Antigravity, Cursor, Codex CLI, Gemini CLI, and Windsurf.
 */
export function AgentSetupGuide({ skill }: AgentSetupGuideProps) {
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId>(() =>
    findInitialAgent(skill?.compatibility)
  );
  const [scope, setScope] = useState<InstallScope>('global');
  const [shell, setShell] = useState<ShellKind>(() => detectDefaultShell());

  const slug = skill?.slug ?? 'codebase-boundary-auditor';
  const customPrompt = skill?.promptExamples?.[0]?.prompt;

  const agent = useMemo(
    () => agentGuides.find((a) => a.id === selectedAgentId) ?? agentGuides[0],
    [selectedAgentId]
  );

  const installInfo = useMemo(
    () => buildInstallCommand(agent, scope, shell, slug),
    [agent, scope, shell, slug]
  );

  const verifyCode =
    shell === 'powershell'
      ? agent.verifyPowerShell(installInfo.targetDirExpr)
      : agent.verifyBash(installInfo.targetDirExpr);

  const triggerExample = agent.buildTriggerExample(slug, customPrompt);
  const installFileTitle = shell === 'powershell' ? 'install-skill.ps1' : 'install-skill.sh';
  const verifyFileTitle = shell === 'powershell' ? 'verify-skill.ps1' : 'verify-skill.sh';

  return (
    <div className="agent-guide">
      <div className="agent-guide__toolbar">
        <div className="agent-tabs" role="tablist" aria-label="Choose your AI agent">
          {agentGuides.map((item) => {
            const active = item.id === agent.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedAgentId(item.id)}
                className={`agent-tab ${active ? 'is-active' : ''}`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="agent-guide__switches">
          <div className="segmented-control" role="group" aria-label="Install scope">
            <button
              type="button"
              aria-pressed={scope === 'global'}
              onClick={() => setScope('global')}
              className={`segmented-control__btn ${scope === 'global' ? 'is-active' : ''}`}
            >
              Global (All Repos)
            </button>
            <button
              type="button"
              aria-pressed={scope === 'project'}
              onClick={() => setScope('project')}
              className={`segmented-control__btn ${scope === 'project' ? 'is-active' : ''}`}
            >
              Project Folder
            </button>
          </div>

          <div className="segmented-control" role="group" aria-label="Terminal shell">
            <button
              type="button"
              aria-pressed={shell === 'powershell'}
              onClick={() => setShell('powershell')}
              className={`segmented-control__btn ${shell === 'powershell' ? 'is-active' : ''}`}
            >
              PowerShell
            </button>
            <button
              type="button"
              aria-pressed={shell === 'bash'}
              onClick={() => setShell('bash')}
              className={`segmented-control__btn ${shell === 'bash' ? 'is-active' : ''}`}
            >
              Bash / macOS
            </button>
          </div>
        </div>
      </div>

      <ol className="install-steps">
        <li className="install-step">
          <div className="install-step__header">
            <span className="install-step__num">01</span>
            <div>
              <h3 className="install-step__title">Download or copy SKILL.md</h3>
              <p className="body-text">
                {skill
                  ? `Use Download SKILL.md Free or Copy SKILL.md Markdown in the panel on this page. Every agent expects the main file to be named SKILL.md inside a folder named ${slug}.`
                  : 'Open any skill card above and click Download SKILL.md Free or Copy SKILL.md Markdown. Every agent expects the instruction file to be named SKILL.md inside its own skill folder.'}
              </p>
            </div>
          </div>
        </li>

        <li className="install-step">
          <div className="install-step__header">
            <span className="install-step__num">02</span>
            <div>
              <h3 className="install-step__title">
                Create the {agent.name} folder &amp; save SKILL.md
              </h3>
              <p className="body-text">
                {scope === 'global'
                  ? `Install globally so ${agent.name} discovers this skill across every repository on your machine.`
                  : `Install inside your repository root so teammates cloning the project automatically get this ${agent.name} skill.`}
              </p>
            </div>
          </div>

          <div className="install-step__path">
            <span className="install-step__path-label">Target file:</span>
            <code>{installInfo.targetFile}</code>
          </div>

          <CodeBlock
            code={installInfo.command}
            language={shell}
            title={installFileTitle}
          />
        </li>

        <li className="install-step">
          <div className="install-step__header">
            <span className="install-step__num">03</span>
            <div>
              <h3 className="install-step__title">Verify {agent.name} discovery</h3>
              <p className="body-text">{agent.verifyDetail}</p>
            </div>
          </div>

          <CodeBlock
            code={verifyCode}
            language={shell}
            title={verifyFileTitle}
          />
        </li>

        <li className="install-step">
          <div className="install-step__header">
            <span className="install-step__num">04</span>
            <div>
              <h3 className="install-step__title">{agent.triggerLabel}</h3>
              <p className="body-text">{agent.triggerDetail}</p>
            </div>
          </div>

          <CodeBlock
            code={triggerExample}
            language="prompt"
            title={`${agent.name.toLowerCase().replace(/\s+/g, '-')}.prompt`}
            showLineNumbers={false}
          />
        </li>
      </ol>
    </div>
  );
}
