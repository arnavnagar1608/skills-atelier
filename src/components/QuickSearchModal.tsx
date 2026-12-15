import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { skillsCatalog } from '../data/skills';
import { SvgSlot } from './SvgSlot';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Accessible keyboard-friendly quick skill search dialog available from the top navbar.
 */
export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return skillsCatalog;
    return skillsCatalog.filter((skill) =>
      [
        skill.title,
        skill.tagline,
        skill.category,
        ...(skill.tags ?? []),
        ...skill.compatibility,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [query]);

  if (!open) return null;

  function openSkill(slug: string) {
    onClose();
    navigate(`/skills/${slug}`);
  }

  return (
    <div
      className="quick-search-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="quick-search-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-search-title"
      >
        <div className="quick-search-dialog__head">
          <h2 id="quick-search-title" className="sr-only">
            Search skills
          </h2>
          <div className="quick-search-dialog__input-wrap">
            <span className="quick-search-dialog__icon" aria-hidden="true">
              <SvgSlot name="search" size={16} />
            </span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches.length > 0) {
                  openSkill(matches[0].slug);
                }
              }}
              placeholder="Search skills by name, category, or AI tool..."
              className="quick-search-dialog__input"
              aria-label="Search skills by name, category, or AI tool"
            />
          </div>
          <button
            type="button"
            className="quick-search-dialog__close"
            onClick={onClose}
            aria-label="Close search"
          >
            Esc
          </button>
        </div>

        <ul className="quick-search-results">
          {matches.length > 0 ? (
            matches.map((skill) => (
              <li key={skill.slug}>
                <button
                  type="button"
                  className="quick-search-item"
                  onClick={() => openSkill(skill.slug)}
                >
                  <SvgSlot name={skill.iconSlot} size={22} />
                  <span className="quick-search-item__body">
                    <span className="quick-search-item__top">
                      <span className="quick-search-item__title">{skill.title}</span>
                      <span className="quick-search-item__cat">{skill.category}</span>
                    </span>
                    <span className="quick-search-item__desc">{skill.tagline}</span>
                  </span>
                  <SvgSlot name="arrow-right" size={14} />
                </button>
              </li>
            ))
          ) : (
            <li className="quick-search-empty">
              No skills matched “{query.trim()}”. Try “Frontend”, “Architecture”, or “Claude”.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
