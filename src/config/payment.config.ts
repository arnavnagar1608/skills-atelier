import type { PaymentProvider } from '../types';

/**
 * ============================================================================
 * PAYMENT GATEWAY CONFIGURATION
 * ----------------------------------------------------------------------------
 * Supports selling skills at ANY price (Free or any rupee/custom amount).
 * See GUIDE.md -> "Integrating a Real Payment Gateway" for step-by-step setup
 * with Stripe, Razorpay, LemonSqueezy, Gumroad, or a custom backend checkout.
 * ============================================================================
 */
export const paymentConfig = {
  /** Default gateway used when a paid skill uses external checkout links */
  defaultProvider: 'stripe' as PaymentProvider,

  providerDisplayNames: {
    free: 'Free Direct Download',
    stripe: 'Stripe Checkout',
    razorpay: 'Razorpay Checkout',
    lemonsqueezy: 'Lemon Squeezy',
    gumroad: 'Gumroad',
    custom: 'Custom Checkout',
  } satisfies Record<PaymentProvider, string>,

  /**
   * Optional custom backend endpoint if you build your own Stripe/Razorpay
   * checkout session server (used when a skill sets payment.mode = 'custom-checkout').
   */
  customCheckoutEndpoint: '/api/create-checkout-session',

  /** Message shown gracefully if a paid skill does not yet have a live checkoutUrl pasted */
  unconfiguredCheckoutNotice:
    'Checkout link is not connected yet for this paid skill. Paste your Stripe, Razorpay, or Lemon Squeezy payment URL inside this skill file (payment.checkoutUrl) or contact the author directly using the visiting card below.',

  freeDownloadLabel: 'Download SKILL.md Free',
  paidCheckoutFallbackLabel: 'Proceed to Checkout',
} as const;
