import { Fragment, type ReactNode } from 'react';
import { CopyButton } from './CopyButton';

export type CodeLanguage = 'powershell' | 'bash' | 'prompt' | 'text';

interface CodeBlockProps {
  code: string;
  language?: CodeLanguage;
  title?: string;
  copyText?: string;
  showLineNumbers?: boolean;
  className?: string;
}

const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  powershell: 'PowerShell',
  bash: 'Bash',
  prompt: 'Agent Prompt',
  text: 'Snippet',
};

const PS_OR_BASH_PATTERN =
  /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\s#.*$|\$(?:env:)?[A-Za-z_][A-Za-z0-9_:]*|\b[A-Z][A-Z0-9_]+(?==)|~(?=[\\/])|\b(?:New-Item|Move-Item|Copy-Item|Set-Content|Get-Content|Get-Clipboard|Test-Path|Out-Null|Write-Host|Resolve-Path|mkdir|mv|cp|cat|ls|head|pbpaste|xclip|cd|pwd|chmod|ln|echo)\b|\b(?:if|else|for|in|then|fi|do|done)\b|(?:^|\s)(--?[A-Za-z][A-Za-z0-9-]*)|\bSKILL\.md\b|\||&&|;|>)/g;

const PROMPT_PATTERN =
  /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(?:^|\s)([/$@][a-z0-9][a-z0-9-]*)(?=\s|$|[.,!?])|\bSKILL\.md\b|(?:[A-Za-z0-9_.-]+\/)+[A-Za-z0-9_.*-]*)/gi;

function renderDoubleQuotedWithVars(str: string, keyPrefix: string): ReactNode {
  const parts: ReactNode[] = [];
  const varRegex = /\$(?:env:)?[A-Za-z_][A-Za-z0-9_:]*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = varRegex.exec(str)) !== null) {
    if (match.index > last) {
      parts.push(
        <span key={`${keyPrefix}-s-${idx++}`} className="vsc-tok vsc-tok--string">
          {str.slice(last, match.index)}
        </span>
      );
    }
    parts.push(
      <span key={`${keyPrefix}-v-${idx++}`} className="vsc-tok vsc-tok--var">
        {match[0]}
      </span>
    );
    last = match.index + match[0].length;
  }

  if (last < str.length) {
    parts.push(
      <span key={`${keyPrefix}-e-${idx++}`} className="vsc-tok vsc-tok--string">
        {str.slice(last)}
      </span>
    );
  }

  return parts;
}

function classifyShellToken(token: string, flagGroup: string | undefined, keyPrefix: string): ReactNode {
  if (token.startsWith('"')) {
    return renderDoubleQuotedWithVars(token, keyPrefix);
  }
  if (token.startsWith("'")) {
    return (
      <span key={keyPrefix} className="vsc-tok vsc-tok--string">
        {token}
      </span>
    );
  }
  if (/^\s#/.test(token)) {
    return (
      <span key={keyPrefix} className="vsc-tok vsc-tok--comment">
        {token}
      </span>
    );
  }
  if (token === 'SKILL.md') {
    return (
      <span key={keyPrefix} className="vsc-tok vsc-tok--file">
        {token}
      </span>
    );
  }
  if (flagGroup) {
    const leading = token.slice(0, token.length - flagGroup.length);
    return (
      <Fragment key={keyPrefix}>
        {leading}
        <span className="vsc-tok vsc-tok--flag">{flagGroup}</span>
      </Fragment>
    );
  }
  if (token.startsWith('$') || token === '~' || /^[A-Z][A-Z0-9_]+$/.test(token)) {
    return (
      <span key={keyPrefix} className="vsc-tok vsc-tok--var">
        {token}
      </span>
    );
  }
  if (/^(\||&&|;|>|if|else|for|in|then|fi|do|done)$/.test(token)) {
    return (
      <span key={keyPrefix} className="vsc-tok vsc-tok--kw">
        {token}
      </span>
    );
  }
  return (
    <span key={keyPrefix} className="vsc-tok vsc-tok--cmd">
      {token}
    </span>
  );
}

function tokenizeLine(line: string, language: CodeLanguage, lineIndex: number): ReactNode {
  if (line.length === 0) {
    return '\u00A0';
  }

  if ((language === 'powershell' || language === 'bash') && line.trimStart().startsWith('#')) {
    return <span className="vsc-tok vsc-tok--comment">{line}</span>;
  }

  if (language === 'text') {
    return line;
  }

  const regex =
    language === 'prompt'
      ? new RegExp(PROMPT_PATTERN.source, 'gi')
      : new RegExp(PS_OR_BASH_PATTERN.source, 'g');

  const out: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokIndex = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      out.push(
        <Fragment key={`p-${lineIndex}-${tokIndex++}`}>
          {line.slice(lastIndex, match.index)}
        </Fragment>
      );
    }

    const token = match[0];
    const key = `t-${lineIndex}-${tokIndex++}`;

    if (language === 'prompt') {
      if (token.startsWith('"') || token.startsWith("'")) {
        out.push(
          <span key={key} className="vsc-tok vsc-tok--string">
            {token}
          </span>
        );
      } else if (match[2]) {
        const leading = token.slice(0, token.length - match[2].length);
        if (leading) out.push(<Fragment key={`${key}-sp`}>{leading}</Fragment>);
        out.push(
          <span key={key} className="vsc-tok vsc-tok--trigger">
            {match[2]}
          </span>
        );
      } else if (token === 'SKILL.md') {
        out.push(
          <span key={key} className="vsc-tok vsc-tok--file">
            {token}
          </span>
        );
      } else {
        out.push(
          <span key={key} className="vsc-tok vsc-tok--var">
            {token}
          </span>
        );
      }
    } else {
      out.push(classifyShellToken(token, match[2], key));
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    out.push(<Fragment key={`e-${lineIndex}-${tokIndex}`}>{line.slice(lastIndex)}</Fragment>);
  }

  return out;
}

/**
 * VS Code Dark+ styled code block with lightweight React-safe syntax highlighting.
 */
export function CodeBlock({
  code,
  language = 'powershell',
  title,
  copyText,
  showLineNumbers,
  className = '',
}: CodeBlockProps) {
  const lines = code.split('\n');
  const displayLineNumbers = showLineNumbers ?? lines.length > 1;
  const headerLabel = title ?? LANGUAGE_LABELS[language];

  return (
    <div className={`code-block code-block--vscode ${className}`.trim()}>
      <div className="code-block__bar">
        <div className="code-block__bar-left">
          <span className="code-block__dots" aria-hidden="true">
            <span className="code-block__dot code-block__dot--red" />
            <span className="code-block__dot code-block__dot--amber" />
            <span className="code-block__dot code-block__dot--green" />
          </span>
          <span className="code-block__filename">{headerLabel}</span>
          <span className="code-block__lang">{LANGUAGE_LABELS[language]}</span>
        </div>
        <CopyButton text={copyText ?? code} surface="dark" />
      </div>

      <pre className={`code-block__pre ${displayLineNumbers ? 'code-block__pre--numbered' : ''}`}>
        <code>
          {lines.map((line, i) => (
            <span key={i} className="code-block__line">
              {displayLineNumbers && (
                <span className="code-block__ln" aria-hidden="true">
                  {i + 1}
                </span>
              )}
              <span className="code-block__code">{tokenizeLine(line, language, i)}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
