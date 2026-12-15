/**
 * EXAMPLE SERVERLESS FUNCTION: RAZORPAY PAYMENT LINK GENERATOR
 * ----------------------------------------------------------------------------
 * Ideal for INR / UPI / Indian & global card payments.
 * Deploy as a Vercel / Cloudflare / Netlify serverless endpoint.
 * NEVER place RAZORPAY_KEY_SECRET inside frontend `src/` files.
 *
 * Required environment variables:
 *   - RAZORPAY_KEY_ID=rzp_live_...
 *   - RAZORPAY_KEY_SECRET=...
 *   - SITE_URL=https://yourdomain.com
 */

const SERVER_INR_PRICES_PAISE: Record<string, { title: string; amountPaise: number }> = {
  'editorial-design-system-pack': {
    title: 'Editorial Design System Pack',
    amountPaise: 199900, // INR 1,999.00
  },
  'release-changelog-gatekeeper': {
    title: 'Release & Changelog Gatekeeper',
    amountPaise: 399900, // INR 3,999.00
  },
  'primary-source-research-dossier': {
    title: 'Primary-Source Research Dossier',
    amountPaise: 99900, // INR 999.00
  },
};

export async function createRazorpayLinkHandler(request: Request, env: {
  RAZORPAY_KEY_ID: string;
  RAZORPAY_KEY_SECRET: string;
  SITE_URL: string;
}): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const body = (await request.json()) as { slug?: string };
  const slug = body.slug ?? '';
  const item = SERVER_INR_PRICES_PAISE[slug];

  if (!item) {
    return new Response(JSON.stringify({ error: 'Unknown paid skill slug' }), { status: 404 });
  }

  const credentials = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
  const res = await fetch('https://api.razorpay.com/v1/payment_links', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: item.amountPaise,
      currency: 'INR',
      description: item.title,
      callback_url: `${env.SITE_URL}/checkout/success?skill=${encodeURIComponent(slug)}`,
      callback_method: 'get',
      notes: { skill_slug: slug },
    }),
  });

  const data = (await res.json()) as { short_url?: string; error?: { description?: string } };
  if (!res.ok || !data.short_url) {
    return new Response(
      JSON.stringify({ error: data.error?.description ?? 'Razorpay link creation failed' }),
      { status: 500 }
    );
  }

  return new Response(JSON.stringify({ url: data.short_url }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
