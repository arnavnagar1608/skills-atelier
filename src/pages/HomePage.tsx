import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AboutSection } from '../components/AboutSection';
import { MediaSlot } from '../components/MediaSlot';
import { ReelsMarqueeSection } from '../components/ReelsMarqueeSection';
import { SectionRule } from '../components/SectionRule';
import { SkillCard } from '../components/SkillCard';
import { SvgSlot } from '../components/SvgSlot';
import { BlurFade } from '../components/ui/blur-fade';
import { siteConfig } from '../config/site.config';
import { skillsCatalog } from '../data/skills';

type PriceFilter = 'all' | 'free' | 'paid';

export function HomePage() {
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skillsCatalog.map((s) => s.category)));
    return ['all', ...unique];
  }, []);

  const counts = useMemo(() => {
    const free = skillsCatalog.filter((s) => s.price <= 0).length;
    const paid = skillsCatalog.filter((s) => s.price > 0).length;
    return { all: skillsCatalog.length, free, paid };
  }, []);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skillsCatalog.filter((skill) => {
      if (priceFilter === 'free' && skill.price > 0) return false;
      if (priceFilter === 'paid' && skill.price <= 0) return false;
      if (categoryFilter !== 'all' && skill.category !== categoryFilter) return false;

      if (!q) return true;
      const haystack = [
        skill.title,
        skill.tagline,
        skill.category,
        ...skill.compatibility,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [priceFilter, categoryFilter, searchQuery]);

  function resetFilters() {
    setPriceFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  }

  return (
    <main id="main-content">
      {/* HERO — Asymmetric Editorial Split */}
      <section className="hero-section" aria-labelledby="hero-heading">
        <div className="container">
          <BlurFade inView delay={0.02}>
            <SectionRule label={siteConfig.hero.eyebrow} />
          </BlurFade>
          <div className="hero-grid">
            <div className="hero-copy">
              <BlurFade inView delay={0.06}>
                <h1 id="hero-heading" className="hero-headline">
                  {siteConfig.hero.headline}
                </h1>
              </BlurFade>
              <BlurFade inView delay={0.1}>
                <p className="hero-lead">{siteConfig.hero.lead}</p>
              </BlurFade>

              <BlurFade inView delay={0.14}>
                <div className="hero-actions">
                  <Link to={siteConfig.hero.primaryCta.to} className="btn btn--primary">
                    <span>{siteConfig.hero.primaryCta.label}</span>
                    <SvgSlot name={siteConfig.hero.primaryCta.iconSlot} size={16} surface="accent" />
                  </Link>
                  <Link to={siteConfig.hero.secondaryCta.to} className="btn btn--secondary">
                    {siteConfig.hero.secondaryCta.label}
                  </Link>
                </div>
              </BlurFade>

              {siteConfig.hero.ledgerNotes.length > 0 && (
                <BlurFade inView delay={0.18}>
                  <dl className="hero-ledger" aria-label="Skill library highlights">
                    {siteConfig.hero.ledgerNotes.map((item) => (
                      <div key={item.label} className="hero-ledger__cell">
                        <dt className="hero-ledger__label">{item.label}</dt>
                        <dd className="hero-ledger__value">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </BlurFade>
              )}
            </div>

            <BlurFade inView delay={0.12} className="hero-stage-wrap">
              <MediaSlot slotId={siteConfig.hero.mediaSlotId} />
            </BlurFade>
          </div>
        </div>
      </section>

      {/* VIDEO REELS — Auto-Scrolling Vertical Showcase */}
      <ReelsMarqueeSection />

      {/* SKILLS INDEX — Filterable Grid of Clickable Pages */}
      <section id="skills" className="catalog-section" aria-labelledby="catalog-heading">
        <div className="container">
          <BlurFade inView delay={0.02}>
            <SectionRule label={siteConfig.catalog.eyebrow} intersection />
          </BlurFade>
          <BlurFade inView delay={0.05}>
            <div className="catalog-header">
              <div className="section-intro">
                <h2 id="catalog-heading" className="section-heading">
                  {siteConfig.catalog.heading}
                </h2>
                <p className="body-text catalog-header__desc">{siteConfig.catalog.description}</p>
              </div>

              <div className="catalog-controls">
                <div className="search-field">
                  <label htmlFor="skills-search" className="sr-only">
                    {siteConfig.catalog.searchLabel}
                  </label>
                  <span className="search-field__icon" aria-hidden="true">
                    <SvgSlot name="search" size={16} />
                  </span>
                  <input
                    id="skills-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={siteConfig.catalog.searchPlaceholder}
                    className="search-field__input"
                  />
                </div>

                {counts.paid > 0 && (
                  <div className="filter-group" role="group" aria-label="Filter skills by price">
                    <button
                      type="button"
                      onClick={() => setPriceFilter('all')}
                      aria-pressed={priceFilter === 'all'}
                      className={`filter-pill ${priceFilter === 'all' ? 'is-active' : ''}`}
                    >
                      All ({counts.all})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriceFilter('free')}
                      aria-pressed={priceFilter === 'free'}
                      className={`filter-pill ${priceFilter === 'free' ? 'is-active' : ''}`}
                    >
                      Free ({counts.free})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriceFilter('paid')}
                      aria-pressed={priceFilter === 'paid'}
                      className={`filter-pill ${priceFilter === 'paid' ? 'is-active' : ''}`}
                    >
                      Paid ({counts.paid})
                    </button>
                  </div>
                )}
              </div>
            </div>
          </BlurFade>

          {categories.length > 2 && (
            <BlurFade inView delay={0.08}>
              <div className="category-bar" role="group" aria-label="Filter skills by category">
                <span className="category-bar__label">
                  <SvgSlot name="filter" size={14} />
                  <span>Category</span>
                </span>
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setCategoryFilter(category)}
                    aria-pressed={categoryFilter === category}
                    className={`category-chip ${categoryFilter === category ? 'is-active' : ''}`}
                  >
                    {category === 'all' ? 'All Categories' : category}
                  </button>
                ))}
              </div>
            </BlurFade>
          )}

          {filteredSkills.length > 0 ? (
            <div className="skills-grid">
              {filteredSkills.map((skill, idx) => (
                <BlurFade
                  key={skill.slug}
                  delay={0.03 + Math.min(idx, 5) * 0.04}
                  inView
                  className="skill-card-reveal"
                >
                  <SkillCard skill={skill} />
                </BlurFade>
              ))}
            </div>
          ) : (
            <BlurFade inView>
              <div className="empty-state" role="status">
                <h3 className="empty-state__title">{siteConfig.catalog.emptyTitle}</h3>
                <p className="empty-state__body">{siteConfig.catalog.emptyBody}</p>
                <button type="button" onClick={resetFilters} className="btn btn--secondary">
                  {siteConfig.catalog.emptyResetLabel}
                </button>
              </div>
            </BlurFade>
          )}
        </div>
      </section>

      {/* ABOUT US — Editorial Asymmetric Spread */}
      <AboutSection />
    </main>
  );
}
