import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { SvgSlot } from './SvgSlot';

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  surface?: 'light' | 'dark';
  className?: string;
  requireSignIn?: boolean;
  authReason?: string;
}

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  surface = 'light',
  className = '',
  requireSignIn = false,
  authReason = 'Sign in with Google to copy SKILL.md markdown.',
}: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const { requireAuth } = useAuth();

  async function performCopy() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(helper);
        if (!ok) throw new Error('Copy failed');
      }
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 2000);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 2500);
    }
  }

  function handleCopy() {
    if (requireSignIn) {
      requireAuth(authReason, () => {
        void performCopy();
      });
      return;
    }
    void performCopy();
  }

  const display =
    status === 'copied' ? copiedLabel : status === 'error' ? 'Select manually' : label;

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`copy-btn copy-btn--${surface} ${status === 'copied' ? 'is-copied' : ''} ${className}`.trim()}
      aria-live="polite"
    >
      <SvgSlot name={status === 'copied' ? 'check' : 'copy'} size={15} surface={surface} />
      <span>{display}</span>
    </button>
  );
}
