import { useState, type FormEvent } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Restrained newsletter strip with client-side email validation,
 * confirmation feedback, and an inline readable latest issue preview.
 */
export function NewsletterBar() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [issueOpen, setIssueOpen] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setStatus('error');
      setErrorMessage('Please enter an email address.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setStatus('error');
      setErrorMessage('Enter a valid email like name@domain.com.');
      return;
    }

    setErrorMessage('');
    setStatus('subscribed');
  }

  return (
    <section className="newsletter-strip" aria-labelledby="newsletter-heading">
      <div className="newsletter-strip__main">
        <div className="newsletter-strip__copy">
          <h2 id="newsletter-heading" className="newsletter-strip__title">
            Get new skills in your inbox.
          </h2>
          <p className="newsletter-strip__desc">
            What we added, what we updated, and why—one short note when new free skills drop.
          </p>
        </div>

        {status === 'subscribed' ? (
          <div className="newsletter-strip__success" role="status" aria-live="polite">
            <span className="newsletter-strip__success-badge">Subscribed</span>
            <span className="newsletter-strip__success-text">
              Updates will go to <strong>{email.trim()}</strong>.
            </span>
            <button
              type="button"
              className="newsletter-strip__reset"
              onClick={() => {
                setStatus('idle');
                setEmail('');
              }}
            >
              Change email
            </button>
          </div>
        ) : (
          <form className="newsletter-strip__form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') {
                  setStatus('idle');
                  setErrorMessage('');
                }
              }}
              placeholder="you@example.com"
              aria-invalid={status === 'error'}
              aria-describedby={status === 'error' ? 'newsletter-error' : undefined}
              className={`newsletter-strip__input ${status === 'error' ? 'is-invalid' : ''}`}
            />
            <button type="submit" className="btn btn--primary newsletter-strip__btn">
              Subscribe
            </button>
          </form>
        )}
      </div>

      {status === 'error' && errorMessage && (
        <p id="newsletter-error" className="newsletter-strip__error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="newsletter-strip__footer">
        <button
          type="button"
          className="newsletter-strip__issue-link"
          aria-expanded={issueOpen}
          aria-controls="latest-newsletter-issue"
          onClick={() => setIssueOpen((prev) => !prev)}
        >
          {issueOpen ? 'Hide latest issue' : 'Read a previous issue (Issue #12)'}
        </button>
      </div>

      {issueOpen && (
        <div id="latest-newsletter-issue" className="newsletter-issue-preview">
          <div className="newsletter-issue-preview__meta">
            <span>Issue #12 · December 2026</span>
            <span>Free Skills Digest</span>
          </div>
          <ul className="newsletter-issue-preview__list">
            <li>
              <strong>Added:</strong> PowerShell &amp; multi-agent install guides for Claude Code,
              Antigravity, Cursor, Codex CLI, Gemini CLI, and Windsurf.
            </li>
            <li>
              <strong>Updated:</strong> <em>Frontend Design</em> v2.1.0 with clearer typography,
              mobile layout rules, and contrast checks.
            </li>
            <li>
              <strong>Rejected:</strong> Generic one-shot prompt wrappers that fail on multi-file
              repositories.
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}
