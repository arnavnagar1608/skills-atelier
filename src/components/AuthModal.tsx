import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

export function AuthModal() {
  const {
    user,
    isSigningIn,
    authError,
    isAuthModalOpen,
    authPromptReason,
    closeAuthModal,
    signInWithGoogle,
    signOut,
  } = useAuth();

  const dialogRef = useRef<HTMLDivElement>(null);
  const googleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isAuthModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      googleBtnRef.current?.focus();
    }, 30);

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) {
    return null;
  }

  return (
    <div
      className="auth-modal-backdrop"
      role="presentation"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          closeAuthModal();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        aria-describedby="auth-modal-desc"
      >
        <div className="auth-modal__top">
          <span className="auth-modal__eyebrow">ACCOUNT ACCESS</span>
          <button
            type="button"
            className="auth-modal__close"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
          >
            Close
          </button>
        </div>

        <h2 id="auth-modal-title" className="auth-modal__title">
          {user ? 'Signed in' : 'Sign in to Center'}
        </h2>

        <p id="auth-modal-desc" className="auth-modal__desc">
          {user
            ? `Signed in as ${user.displayName ?? user.email ?? 'Google User'}.`
            : authPromptReason ??
              'Sign in with Google to download SKILL.md packs and copy markdown templates.'}
        </p>

        {authError && (
          <div className="auth-modal__error" role="alert">
            {authError}
          </div>
        )}

        {user ? (
          <div className="auth-modal__actions">
            <button
              type="button"
              className="btn btn--secondary btn--full"
              onClick={() => {
                void signOut().then(closeAuthModal);
              }}
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="auth-modal__actions">
            <button
              ref={googleBtnRef}
              type="button"
              className="btn btn--primary btn--full auth-modal__google-btn"
              onClick={() => void signInWithGoogle()}
              disabled={isSigningIn}
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3z" />
                <path d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-4.9-1.8-5.7-4.2H3v2.6C4.7 19.7 8.1 22 12 22z" />
                <path d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.3-2.6z" />
                <path d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.7 4.3 3 7.6l3.3 2.6C7.1 7.8 9.3 6 12 6z" />
              </svg>
              <span>{isSigningIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
