/**
 * EXAMPLE SERVERLESS FUNCTION: STRIPE CHECKOUT SESSION + WEBHOOK
 * ----------------------------------------------------------------------------
 * Deploy this in a Vercel Function (`api/create-checkout-session.ts`),
 * Cloudflare Worker, or Netlify Function. NEVER put STRIPE_SECRET_KEY in `src/`.
 *
 * Required environment variables on your host:
 *   - STRIPE_SECRET_KEY=sk_live_...
 *   - SITE_URL=https://yourdomain.com
 */

interface SkillServerPrice {
  title: string;
  unitAmountCents: number;
  currency: string;
}

// Keep authoritative prices on the server so clients cannot tamper with amounts.
const SERVER_SKILL_PRICES: Record<string, SkillServerPrice> = {
  'editorial-design-system-pack': {
    title: 'Editorial Design System Pack',
    unitAmountCents: 2400,
    currency: 'usd',
  },
  'release-changelog-gatekeeper': {
    title: 'Release & Changelog Gatekeeper',
    unitAmountCents: 4900,
    currency: 'usd',
  },
  'primary-source-research-dossier': {
    title: 'Primary-Source Research Dossier',
    unitAmountCents: 1500,
    currency: 'usd',
  },
};

export async function createStripeCheckoutHandler(request: Request, env: {
  STRIPE_SECRET_KEY: string;
  SITE_URL: string;
}): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const body = (await request.json()) as { slug?: string };
  const slug = body.slug ?? '';
  const item = SERVER_SKILL_PRICES[slug];

  if (!item) {
    return new Response(JSON.stringify({ error: 'Unknown paid skill slug' }), { status: 404 });
  }

  const form = new URLSearchParams({
    mode: 'payment',
    success_url: `${env.SITE_URL}/checkout/success?skill=${encodeURIComponent(slug)}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.SITE_URL}/skills/${encodeURIComponent(slug)}`,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': item.currency,
    'line_items[0][price_data][unit_amount]': String(item.unitAmountCents),
    'line_items[0][price_data][product_data][name]': item.title,
    'metadata[skill_slug]': slug,
  });

  const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
  });

  const data = (await stripeRes.json()) as { url?: string; error?: { message?: string } };
  if (!stripeRes.ok || !data.url) {
    return new Response(
      JSON.stringify({ error: data.error?.message ?? 'Could not create Stripe session' }),
      { status: 500 }
    );
  }

  return new Response(JSON.stringify({ url: data.url }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
