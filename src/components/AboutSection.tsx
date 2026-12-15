import { aboutConfig } from '../config/about.config';
import { socialLinks } from '../config/socials.config';
import { MediaSlot } from './MediaSlot';
import { SectionRule } from './SectionRule';
import { SvgSlot } from './SvgSlot';
import { BlurFade } from './ui/blur-fade';

export function AboutSection() {
  const aboutSocials = socialLinks.filter((s) => s.showInAbout);

  return (
    <section id="about" className="about-section" aria-labelledby="about-heading">
      <div className="container">
        <BlurFade inView delay={0.02}>
          <SectionRule label={aboutConfig.eyebrow} intersection />
        </BlurFade>
        <div className="about-grid">
          <div className="about-left">
            <BlurFade inView delay={0.04}>
              <MediaSlot slotId={aboutConfig.mediaSlotId} className="about-media" />
            </BlurFade>

            <BlurFade inView delay={0.08}>
              <dl className="spec-ledger" aria-label="Team and studio specifications">
                {aboutConfig.profileSpecs.map((spec) => (
                  <div key={spec.label} className="spec-ledger__row">
                    <dt className="spec-ledger__term">{spec.label}</dt>
                    <dd className="spec-ledger__desc">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </BlurFade>
          </div>

          <div className="about-right">
            <BlurFade inView delay={0.05}>
              <div className="section-intro">
                <h2 id="about-heading" className="section-heading">
                  {aboutConfig.headline}
                </h2>
                <p className="lead-text">{aboutConfig.lead}</p>
              </div>
            </BlurFade>

            {aboutConfig.storyParagraphs.length > 0 && (
              <BlurFade inView delay={0.09}>
                <div className="about-story">
                  {aboutConfig.storyParagraphs.map((paragraph, index) => (
                    <p key={index} className="body-text">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </BlurFade>
            )}

            {aboutConfig.principles.length > 0 && (
              <BlurFade inView delay={0.12}>
                <div className="principles-block">
                  <h3 className="principles-block__heading">{aboutConfig.principlesTitle}</h3>
                  <ul className="principles-list">
                    {aboutConfig.principles.map((item) => (
                      <li key={item.code} className="principles-list__item">
                        <span className="principles-list__code">{item.code}</span>
                        <div>
                          <h4 className="principles-list__title">{item.title}</h4>
                          <p className="principles-list__detail">{item.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </BlurFade>
            )}

            {aboutSocials.length > 0 && (
              <BlurFade inView delay={0.14}>
                <div className="about-socials">
                  <h3 className="about-socials__heading">{aboutConfig.socialsHeading}</h3>
                  <ul className="about-socials__grid">
                    {aboutSocials.map((social) => (
                      <li key={social.id}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="social-card-link"
                        >
                          <SvgSlot name={social.iconSlot} size={22} />
                          <span className="social-card-link__meta">
                            <span className="social-card-link__label">{social.label}</span>
                            <span className="social-card-link__handle">{social.handle}</span>
                          </span>
                          <SvgSlot name="arrow-right" size={14} className="social-card-link__arrow" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </BlurFade>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
