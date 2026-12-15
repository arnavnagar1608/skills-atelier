import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AgentSetupGuide } from '../components/AgentSetupGuide';
import { CodeBlock } from '../components/CodeBlock';
import { CopyButton } from '../components/CopyButton';
import { NewsletterBar } from '../components/NewsletterBar';
import { PriceBadge } from '../components/PriceBadge';
import { SvgSlot } from '../components/SvgSlot';
import { BlurFade } from '../components/ui/blur-fade';
import { paymentConfig } from '../config/payment.config';
import { siteConfig } from '../config/site.config';
import { useAuth } from '../context/AuthContext';
import { findSkillBySlug, skillsCatalog } from '../data/skills';
import { formatSkillPrice } from '../utils/formatPrice';
import { NotFoundPage } from './NotFoundPage';

type InstallMode = 'cli' | 'manual';

export function SkillDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const skill = findSkillBySlug(slug);
  const { requireAuth } = useAuth();
  const [installMode, setInstallMode] = useState<InstallMode>('cli');
  const [checkoutNoticeVisible, setCheckoutNoticeVisible] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    setInstallMode('cli');
    setCheckoutNoticeVisible(false);
    setCheckoutLoading(false);
    setCheckoutError(null);
    if (skill) {
      document.title = `${skill.title} — ${siteConfig.brand.documentTitleSuffix}`;
    }
  }, [skill]);

  if (!skill) {
    return <NotFoundPage missingSlug={slug} />;
  }

  const currentIndex = skillsCatalog.findIndex((item) => item.slug === skill.slug);
  const prevSkill = currentIndex > 0 ? skillsCatalog[currentIndex - 1] : null;
  const nextSkill =
    currentIndex >= 0 && currentIndex < skillsCatalog.length - 1
      ? skillsCatalog[currentIndex + 1]
      : null;

  const relatedSkills = skillsCatalog.filter((item) => item.slug !== skill.slug).slice(0, 3);

  const isFree = skill.price <= 0 || skill.payment.mode === 'free';
  const priceText = formatSkillPrice(skill);
  const providerLabel = paymentConfig.providerDisplayNames[skill.payment.provider];

  const author = skill.author ?? 'Center Studio';
  const rank = skill.rank ?? (skill.featured ? 'S-RANK' : 'A-RANK');
  const starsLabel = skill.starsLabel ?? '4.8K';
  const contributorsCount = skill.contributorsCount ?? 3;
  const repository = skill.repository ?? 'center-skills/skills';
  const cliCommand =
    skill.cliInstallCommand ?? `npx skills add ${repository}@${skill.slug}`;
  const whenToUse = skill.whenToUse ?? skill.whatItSolves;
  const whenNotToUse = skill.whenNotToUse ?? [
    'One-off quick questions that do not need a structured workflow.',
    'Tasks outside this skill’s target files or category.',
  ];

  function buildSkillMarkdown(): string {
    if (skill?.skillMarkdownDownload?.content) {
      return skill.skillMarkdownDownload.content;
    }
    return [
      '---',
      `name: ${skill?.slug}`,
      `description: ${skill?.tagline}`,
      '---',
      '',
      `# ${skill?.title}`,
      '',
      ...(skill?.overview ?? []),
      '',
      '## How to Apply',
      ...(skill?.installSteps.map((st) => `${st.stepNumber}. **${st.title}**: ${st.description}`) ??
        []),
      '',
    ].join('\n');
  }

  function handleDownloadSkillFile() {
    requireAuth('Sign in with Google to download SKILL.md files.', () => {
      const markdown = buildSkillMarkdown();
      const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = skill?.skillMarkdownDownload?.filename ?? `${skill?.slug}-SKILL.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  async function handlePaidAction() {
    if (!skill) return;
    setCheckoutError(null);

    if (skill.payment.mode === 'custom-checkout') {
      setCheckoutLoading(true);
      try {
        const res = await fetch(paymentConfig.customCheckoutEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: skill.slug }),
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          throw new Error(data.error ?? 'Checkout endpoint returned no redirect URL.');
        }
        window.location.assign(data.url);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to start checkout session.';
        setCheckoutError(message);
      } finally {
        setCheckoutLoading(false);
      }
      return;
    }

    const url = skill.payment.checkoutUrl?.trim();
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    setCheckoutNoticeVisible((prev) => !prev);
  }

  const skillMarkdownText = buildSkillMarkdown();

  return (
    <main id="main-content" className="skill-detail-page">
      <div className="container">
        {/* BREADCRUMB */}
        <BlurFade inView delay={0.02}>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/#skills" className="breadcrumb__back">
              <SvgSlot name="arrow-right" size={16} />
              <span>Skills Index</span>
            </Link>
            <span className="breadcrumb__sep" aria-hidden="true">
              <SvgSlot name="arrow-right" size={14} />
            </span>
            <Link to="/#skills" className="breadcrumb__cat">
              {skill.category}
            </Link>
            <span className="breadcrumb__sep" aria-hidden="true">
              <SvgSlot name="arrow-right" size={14} />
            </span>
            <span className="breadcrumb__current">{skill.title}</span>
          </nav>
        </BlurFade>

        {/* SKILL DETAIL HERO */}
        <BlurFade inView delay={0.06}>
          <header className="skill-hero">
            <div className="skill-hero__top-row">
              <div className="skill-hero__title-group">
                <span className="skill-hero__emblem">
                  <SvgSlot name={skill.iconSlot} size={34} />
                </span>
                <h1 className="detail-title">{skill.title}</h1>
                <span className="rank-badge" title="Curated directory quality rank">
                  {rank}
                </span>
                <PriceBadge skill={skill} size="md" />
              </div>
            </div>

            <p className="skill-hero__byline">
              by <strong>{author}</strong> · <span>{skill.category}</span> ·{' '}
              <span>v{skill.version}</span>
            </p>

            <p className="lead-text skill-hero__desc">{skill.tagline}</p>

            <ul className="compat-list" aria-label="Compatible AI tools">
              {skill.compatibility.map((tool) => (
                <li key={tool} className="compat-chip">
                  {tool}
                </li>
              ))}
            </ul>

            <div className="skill-hero__stats" aria-label="Skill repository and update details">
              <span className="skill-stat">
                <span className="skill-stat__dot" aria-hidden="true">★</span>
                <strong>{starsLabel}</strong> stars
              </span>
              <span className="skill-stat">
                Updated <strong>{skill.updatedAt}</strong>
              </span>
              <span className="skill-stat">
                <strong>{contributorsCount}</strong> contributors
              </span>
              <span className="skill-stat">
                Repo: <code>{repository}</code>
              </span>
            </div>
          </header>
        </BlurFade>

        <div className="detail-layout">
          {/* LEFT MAIN COLUMN */}
          <article className="detail-main">
            {/* INSTALLATION PANEL (CLI | MANUAL) */}
            <BlurFade inView delay={0.08}>
              <section
                id="install-heading"
                className="detail-section detail-section--first"
                aria-labelledby="install-title"
              >
              <div className="install-panel__head">
                <div>
                  <h2 id="install-title" className="detail-section__heading">
                    Install This Skill
                  </h2>
                  <p className="install-panel__sub">
                    Choose the quick 1-line terminal command (CLI) or follow the step-by-step
                    beginner guide (Manual).
                  </p>
                </div>

                <div className="install-mode-tabs" role="tablist" aria-label="Installation method">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={installMode === 'cli'}
                    onClick={() => setInstallMode('cli')}
                    className={`install-mode-tab ${installMode === 'cli' ? 'is-active' : ''}`}
                  >
                    CLI
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={installMode === 'manual'}
                    onClick={() => setInstallMode('manual')}
                    className={`install-mode-tab ${installMode === 'manual' ? 'is-active' : ''}`}
                  >
                    Manual
                  </button>
                </div>
              </div>

              {installMode === 'cli' ? (
                <div className="install-cli-box">
                  <CodeBlock
                    code={cliCommand}
                    language="bash"
                    title="terminal"
                    showLineNumbers={false}
                  />

                  <div className="install-cli-box__actions">
                    {isFree && (
                      <>
                        <button
                          type="button"
                          onClick={handleDownloadSkillFile}
                          className="btn btn--primary"
                        >
                          <SvgSlot name="download" size={16} surface="accent" />
                          <span>
                            {skill.payment.buttonLabel ?? paymentConfig.freeDownloadLabel}
                          </span>
                        </button>
                        <CopyButton
                          text={skillMarkdownText}
                          label="Copy SKILL.md Markdown"
                          copiedLabel="Copied SKILL.md"
                          requireSignIn
                          authReason="Sign in with Google to copy SKILL.md Markdown."
                        />
                      </>
                    )}
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => setInstallMode('manual')}
                    >
                      Need step-by-step setup? Switch to Manual
                    </button>
                  </div>
                </div>
              ) : (
                <div className="install-manual-box">
                  <AgentSetupGuide skill={skill} />
                </div>
              )}
              </section>
            </BlurFade>

            {/* NEWSLETTER SUBSCRIPTION */}
            <BlurFade inView delay={0.04}>
              <NewsletterBar />
            </BlurFade>

            {/* PLAIN-ENGLISH SUMMARY */}
            <BlurFade inView delay={0.04}>
              <section className="detail-section" aria-labelledby="overview-heading">
                <h2 id="overview-heading" className="detail-section__heading">
                  What This Skill Does
                </h2>
                {skill.overview.length > 0 && (
                  <div className="detail-prose">
                    {skill.overview.map((para, i) => (
                      <p key={i} className="body-text">
                        {para}
                      </p>
                    ))}
                  </div>
                )}
              </section>
            </BlurFade>

            {/* WHEN TO USE / WHEN NOT TO USE */}
            <BlurFade inView delay={0.04}>
              <section className="detail-section" aria-label="Usage guidance">
                <div className="use-guidance-grid">
                  <div className="use-guidance-col use-guidance-col--do">
                    <h2 className="use-guidance-col__heading">When to use this skill</h2>
                    <ul className="use-guidance-list">
                      {whenToUse.map((item) => (
                        <li key={item} className="use-guidance-list__item">
                          <span className="use-guidance-mark use-guidance-mark--do" aria-hidden="true">
                            →
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="use-guidance-col use-guidance-col--dont">
                    <h2 className="use-guidance-col__heading">When not to use</h2>
                    <ul className="use-guidance-list">
                      {whenNotToUse.map((item) => (
                        <li key={item} className="use-guidance-list__item">
                          <span className="use-guidance-mark use-guidance-mark--dont" aria-hidden="true">
                            ×
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            </BlurFade>

            {/* SKILL.MD DOCUMENTATION PREVIEW */}
            <BlurFade inView delay={0.04}>
              <section className="detail-section" aria-labelledby="doc-preview-heading">
              <div className="doc-preview-header">
                <h2 id="doc-preview-heading" className="detail-section__heading">
                  SKILL.md
                </h2>
                <CopyButton text={skillMarkdownText} label="Copy SKILL.md" />
              </div>

              <div className="doc-preview-sheet">
                <div className="doc-preview-sheet__top">
                  <h3 className="doc-preview-sheet__title">{skill.title}</h3>
                  <p className="doc-preview-sheet__lead">{skill.tagline}</p>
                </div>

                {skill.docSections && skill.docSections.length > 0 ? (
                  <div className="doc-preview-sections">
                    {skill.docSections.map((sec) => (
                      <div key={sec.heading} className="doc-preview-block">
                        <h4 className="doc-preview-block__heading">{sec.heading}</h4>
                        {sec.body.map((p, idx) => (
                          <p key={idx} className="doc-preview-block__p">
                            {p}
                          </p>
                        ))}
                        {sec.bullets && sec.bullets.length > 0 && (
                          <ul className="doc-preview-block__list">
                            {sec.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                        {sec.code && (
                          <CodeBlock
                            code={sec.code.code}
                            language={sec.code.language}
                            title={sec.code.title}
                            showLineNumbers={false}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="doc-preview-sections">
                    <div className="doc-preview-block">
                      <h4 className="doc-preview-block__heading">Core Instructions</h4>
                      <ul className="doc-preview-block__list">
                        {skill.whatItSolves.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
              </section>
            </BlurFade>

            {/* STARTER PROMPTS */}
            <BlurFade inView delay={0.04}>
              <section className="detail-section" aria-labelledby="prompts-heading">
                <h2 id="prompts-heading" className="detail-section__heading">
                  Try Asking Your AI
                </h2>
                <p className="body-text">
                  Once installed, copy any example below and paste it into your AI chat:
                </p>
                <div className="prompt-list">
                  {skill.promptExamples.map((ex) => (
                    <div key={ex.title} className="prompt-card">
                      <div className="prompt-card__head">
                        <h3 className="prompt-card__title">{ex.title}</h3>
                        <CopyButton text={ex.prompt} label="Copy" />
                      </div>
                      <blockquote className="prompt-card__quote">{ex.prompt}</blockquote>
                      <p className="prompt-card__outcome">
                        <strong>What you get:</strong> {ex.expectedOutcome}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </BlurFade>

            {/* RELATED SKILLS */}
            {relatedSkills.length > 0 && (
              <BlurFade inView delay={0.04}>
                <section className="detail-section" aria-labelledby="related-heading">
                  <h2 id="related-heading" className="detail-section__heading">
                    Related Skills
                  </h2>
                  <div className="related-skills-grid">
                    {relatedSkills.map((rel) => (
                      <article key={rel.slug} className="related-skill-card">
                        <div className="related-skill-card__top">
                          <span className="related-skill-card__cat">{rel.category}</span>
                          <span className="rank-badge rank-badge--sm">
                            {rel.rank ?? (rel.featured ? 'S-RANK' : 'A-RANK')}
                          </span>
                        </div>
                        <h3 className="related-skill-card__title">
                          <Link
                            to={`/skills/${rel.slug}`}
                            className="related-skill-card__link"
                          >
                            {rel.title}
                          </Link>
                        </h3>
                        <p className="related-skill-card__author">
                          by {rel.author ?? 'Center Studio'}
                        </p>
                        <p className="related-skill-card__desc">{rel.tagline}</p>
                        <div className="related-skill-card__footer">
                          <span>{rel.compatibility.slice(0, 2).join(' · ')}</span>
                          <span className="related-skill-card__cta" aria-hidden="true">
                            <span>Open</span>
                            <SvgSlot name="arrow-right" size={13} />
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </BlurFade>
            )}

            {/* ADDITIONAL METADATA LEDGER */}
            <BlurFade inView delay={0.04}>
              <section className="detail-section" aria-labelledby="meta-heading">
              <h2 id="meta-heading" className="detail-section__heading">
                Skill Information
              </h2>
              <dl className="setup-ledger" aria-label="Skill metadata">
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Source Repo</dt>
                  <dd className="setup-ledger__val">
                    <code>{repository}</code>
                  </dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Author</dt>
                  <dd className="setup-ledger__val">{author}</dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">License</dt>
                  <dd className="setup-ledger__val">{skill.licenseNote}</dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Category</dt>
                  <dd className="setup-ledger__val">{skill.category}</dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Last Updated</dt>
                  <dd className="setup-ledger__val">
                    {skill.updatedAt} (v{skill.version})
                  </dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Popularity</dt>
                  <dd className="setup-ledger__val">
                    {starsLabel} stars · {contributorsCount} contributors
                  </dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Platforms</dt>
                  <dd className="setup-ledger__val">{skill.compatibility.join(' · ')}</dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Requires</dt>
                  <dd className="setup-ledger__val">{skill.prerequisites.join(' · ')}</dd>
                </div>
                <div className="setup-ledger__row">
                  <dt className="setup-ledger__term">Files</dt>
                  <dd className="setup-ledger__val setup-ledger__files">
                    {skill.includedFiles.map((file) => (
                      <code key={file}>{file}</code>
                    ))}
                  </dd>
                </div>
                {skill.tags && skill.tags.length > 0 && (
                  <div className="setup-ledger__row">
                    <dt className="setup-ledger__term">Tags</dt>
                    <dd className="setup-ledger__val setup-ledger__files">
                      {skill.tags.map((tag) => (
                        <code key={tag}>#{tag}</code>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
              </section>
            </BlurFade>

            {/* CHANGELOG */}
            {skill.changelog.length > 0 && (
              <BlurFade inView delay={0.04}>
                <details className="changelog-disclosure">
                  <summary className="changelog-disclosure__summary">
                    <span>Release History</span>
                    <span className="changelog-disclosure__meta">
                      v{skill.version} · {skill.updatedAt} ({skill.changelog.length})
                    </span>
                  </summary>
                  <ul className="changelog-list">
                    {skill.changelog.map((entry) => (
                      <li key={entry.version} className="changelog-list__item">
                        <span className="changelog-list__ver">v{entry.version}</span>
                        <span className="changelog-list__date">{entry.date}</span>
                        <span className="changelog-list__note">{entry.note}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </BlurFade>
            )}
          </article>

          {/* RIGHT STICKY DOWNLOAD SIDEBAR */}
          <aside
            className="detail-sidebar"
            aria-label={isFree ? 'Skill download and quick summary' : 'Skill access and pricing'}
          >
            <BlurFade inView delay={0.08}>
              <div className="access-panel">
              <div className="access-panel__top">
                <PriceBadge skill={skill} size="md" />
                <span className="rank-badge rank-badge--sm">{rank}</span>
              </div>

              <h2 className="access-panel__heading">
                {isFree ? 'Free Direct Download' : `Commercial Pack — ${priceText}`}
              </h2>
              <p className="access-panel__license">{skill.licenseNote}</p>

              <dl className="access-panel__specs">
                <div>
                  <dt>{isFree ? 'Access' : 'Gateway'}</dt>
                  <dd>{providerLabel}</dd>
                </div>
                <div>
                  <dt>Updated</dt>
                  <dd>{skill.updatedAt}</dd>
                </div>
                <div>
                  <dt>Files</dt>
                  <dd>{skill.includedFiles.length} items</dd>
                </div>
              </dl>

              {isFree ? (
                <div className="access-panel__actions">
                  <button
                    type="button"
                    onClick={handleDownloadSkillFile}
                    className="btn btn--primary btn--full"
                  >
                    <SvgSlot name="download" size={16} surface="accent" />
                    <span>
                      {skill.payment.buttonLabel ?? paymentConfig.freeDownloadLabel}
                    </span>
                  </button>
                  <CopyButton
                    text={skillMarkdownText}
                    label="Copy SKILL.md Markdown"
                    copiedLabel="Copied SKILL.md"
                    className="btn--full"
                    requireSignIn
                    authReason="Sign in with Google to copy SKILL.md Markdown."
                  />
                </div>
              ) : (
                <div className="access-panel__actions">
                  <button
                    type="button"
                    onClick={handlePaidAction}
                    disabled={checkoutLoading}
                    className="btn btn--primary btn--full"
                  >
                    <span>
                      {checkoutLoading
                        ? 'Preparing checkout...'
                        : (skill.payment.buttonLabel ??
                          `${paymentConfig.paidCheckoutFallbackLabel} (${priceText})`)}
                    </span>
                    <SvgSlot name="external-link" size={16} surface="accent" />
                  </button>

                  {checkoutError && (
                    <div className="checkout-notice checkout-notice--error" role="alert">
                      <img
                        src={siteConfig.errors.illustrationSrc}
                        alt=""
                        width={44}
                        height={40}
                        className="checkout-notice__icon"
                        aria-hidden="true"
                      />
                      <p>Checkout failed: {checkoutError}</p>
                    </div>
                  )}

                  {checkoutNoticeVisible && (
                    <div className="checkout-notice" role="status">
                      <p>{paymentConfig.unconfiguredCheckoutNotice}</p>
                      <p className="checkout-notice__path">
                        File: <code>src/data/skills/</code> ({skill.slug})
                      </p>
                    </div>
                  )}
                </div>
              )}

              <ol className="access-panel__quicksteps" aria-label="Quick 3-step summary">
                <li>Download or copy SKILL.md above.</li>
                <li>
                  Put it inside your agent’s skills folder (see{' '}
                  <a href="#install-heading" onClick={() => setInstallMode('manual')}>
                    Manual steps
                  </a>
                  ).
                </li>
                <li>Ask your AI to run it in any chat.</li>
              </ol>

              <p className="access-panel__footnote">
                {isFree
                  ? 'Questions or custom skill requests? Use the contact details on the visiting card below.'
                  : 'Need a team bundle or invoice? Use the contact details on the visiting card below.'}
              </p>
              </div>
            </BlurFade>
          </aside>
        </div>

        {/* PREVIOUS / NEXT SKILL NAVIGATION */}
        <BlurFade inView delay={0.04}>
          <nav className="skill-pager" aria-label="Adjacent skills">
            {prevSkill ? (
              <Link to={`/skills/${prevSkill.slug}`} className="skill-pager__link">
                <span className="eyebrow">Previous Skill</span>
                <span className="skill-pager__title">{prevSkill.title}</span>
              </Link>
            ) : (
              <div />
            )}
            {nextSkill ? (
              <Link
                to={`/skills/${nextSkill.slug}`}
                className="skill-pager__link skill-pager__link--next"
              >
                <span className="eyebrow">Next Skill</span>
                <span className="skill-pager__title">{nextSkill.title}</span>
              </Link>
            ) : null}
          </nav>
        </BlurFade>
      </div>
    </main>
  );
}
