import { Link, useSearchParams } from 'react-router-dom';
import { SvgSlot } from '../components/SvgSlot';
import { BlurFade } from '../components/ui/blur-fade';
import { findSkillBySlug } from '../data/skills';

/**
 * Post-checkout landing page you can configure as the Success Redirect URL
 * inside Stripe Payment Links, Lemon Squeezy, or Razorpay.
 * Example URL: https://yoursite.com/checkout/success?skill=editorial-design-system-pack
 */
export function CheckoutSuccessPage() {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get('skill') ?? undefined;
  const sessionId = searchParams.get('session_id');
  const skill = findSkillBySlug(slug);

  return (
    <main id="main-content" className="not-found-page">
      <BlurFade inView delay={0.06}>
        <div className="container not-found-box">
          <span className="eyebrow">PAYMENT RECEIVED / NEXT STEPS</span>
          <h1 className="section-heading">
            {skill
              ? `Thank you for purchasing ${skill.title}.`
              : 'Thank you for your purchase.'}
          </h1>
          <p className="body-text">
            Your payment provider will email your receipt and download bundle directly. Use the
            setup instructions on the skill guide page whenever you are ready to install it into
            your agent workspace.
          </p>
          {sessionId && (
            <p className="body-text">
              Reference ID: <code>{sessionId}</code>
            </p>
          )}
          <div className="hero-actions">
            {skill ? (
              <Link to={`/skills/${skill.slug}`} className="btn btn--primary">
                <span>Open {skill.title} Guide</span>
                <SvgSlot name="arrow-right" size={16} surface="accent" />
              </Link>
            ) : (
              <Link to="/#skills" className="btn btn--primary">
                <SvgSlot name="arrow-left" size={16} surface="accent" />
                <span>Return to Skills Index</span>
              </Link>
            )}
          </div>
        </div>
      </BlurFade>
    </main>
  );
}
