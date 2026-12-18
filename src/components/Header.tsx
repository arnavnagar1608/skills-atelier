import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { siteConfig } from '../config/site.config';
import { socialLinks } from '../config/socials.config';
import { useAuth } from '../context/AuthContext';
import { smoothScrollToElement } from '../utils/smoothScroll';
import { SvgSlot } from './SvgSlot';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const headerSocials = socialLinks.filter((s) => s.showInHeader);
  const { user, loading: authLoading, openAuthModal, signOut } = useAuth();
  const userLabel = user?.displayName?.split(' ')[0] || user?.email || 'Account';

  function handleNavClick(event: React.MouseEvent<HTMLAnchorElement>, to: string) {
    setMenuOpen(false);
    const hashIndex = to.indexOf('#');
    if (hashIndex !== -1 && location.pathname === '/') {
      const targetId = to.slice(hashIndex + 1);
      if (smoothScrollToElement(targetId)) {
        event.preventDefault();
        window.history.replaceState(null, '', `/#${targetId}`);
      }
    }
  }

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 761px)');
    function onViewportChange(e: MediaQueryListEvent) {
      if (e.matches) setMenuOpen(false);
    }
    desktopQuery.addEventListener('change', onViewportChange);
    return () => desktopQuery.removeEventListener('change', onViewportChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand-lockup">
          <SvgSlot name={siteConfig.brand.iconSlot} size={40} />
          <span className="brand-lockup__text">
            <span className="brand-lockup__name">{siteConfig.brand.name}</span>
            <span className="brand-lockup__sub">{siteConfig.brand.sublabel}</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <ul className="desktop-nav__list">
            {siteConfig.nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="desktop-nav__link"
                  onClick={(e) => handleNavClick(e, item.to)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          {headerSocials.length > 0 && (
            <div className="desktop-nav__socials">
              {headerSocials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="icon-link-pill"
                  aria-label={`${s.label} (${s.handle})`}
                >
                  <SvgSlot name={s.iconSlot} size={16} />
                  <span>{s.label}</span>
                </a>
              ))}
            </div>
          )}

          {!authLoading && (
            <div className="desktop-nav__auth">
              {user ? (
                <>
                  <span className="nav-user-chip" title={user.email ?? userLabel}>
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt=""
                        className="nav-user-chip__avatar"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="nav-user-chip__initial" aria-hidden="true">
                        {userLabel.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="nav-user-chip__name">{userLabel}</span>
                  </span>
                  <button
                    type="button"
                    className="nav-auth-btn nav-auth-btn--secondary"
                    onClick={() => void signOut()}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="nav-auth-btn"
                  onClick={() => openAuthModal()}
                >
                  Sign In
                </button>
              )}
            </div>
          )}

        </nav>

        <button
          type="button"
          className={`mobile-menu-btn ${menuOpen ? 'is-open' : ''}`}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className={`mobile-menu-btn__icon ${menuOpen ? 'is-open' : ''}`} aria-hidden="true">
            <SvgSlot name="menu" size={20} className="mobile-menu-btn__svg mobile-menu-btn__svg--menu" />
            <SvgSlot
              name="chevron-down"
              size={20}
              className="mobile-menu-btn__svg mobile-menu-btn__svg--chevron"
            />
          </span>
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      <div
        id="mobile-navigation-drawer"
        className={`mobile-drawer ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <div className="mobile-drawer__inner">
          <nav className="mobile-drawer__nav" aria-label="Mobile navigation">
            <ul className="mobile-drawer__list">
              {siteConfig.nav.map((item, idx) => (
                <li
                  key={item.to}
                  className="mobile-drawer__item"
                  style={{ '--drawer-item-index': idx } as CSSProperties}
                >
                  <Link
                    to={item.to}
                    className="mobile-drawer__link"
                    tabIndex={menuOpen ? undefined : -1}
                    onClick={(e) => handleNavClick(e, item.to)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            {headerSocials.length > 0 && (
              <div className="mobile-drawer__socials">
                {headerSocials.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="icon-link-pill"
                    tabIndex={menuOpen ? undefined : -1}
                  >
                    <SvgSlot name={s.iconSlot} size={16} />
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            )}

            {!authLoading && (
              <div className="mobile-drawer__auth">
                {user ? (
                  <>
                    <span className="nav-user-chip">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt=""
                          className="nav-user-chip__avatar"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="nav-user-chip__initial" aria-hidden="true">
                          {userLabel.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="nav-user-chip__name">{user.email ?? userLabel}</span>
                    </span>
                    <button
                      type="button"
                      className="nav-auth-btn nav-auth-btn--secondary"
                      tabIndex={menuOpen ? undefined : -1}
                      onClick={() => {
                        setMenuOpen(false);
                        void signOut();
                      }}
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="nav-auth-btn"
                    tabIndex={menuOpen ? undefined : -1}
                    onClick={() => {
                      setMenuOpen(false);
                      openAuthModal();
                    }}
                  >
                    Sign In
                  </button>
                )}
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
