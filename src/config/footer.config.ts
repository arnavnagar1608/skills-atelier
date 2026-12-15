import type { IconSlotName } from '../types';

/**
 * ============================================================================
 * VISITING-CARD FOOTER CONFIGURATION
 * ----------------------------------------------------------------------------
 * Controls every field on both the FRONT and BACK faces of the tactile
 * interactive visiting card in the footer, plus the bottom colophon bar.
 * ============================================================================
 */
export const footerConfig = {
  sectionEyebrow: 'DIRECT CONTACT & VISITING CARD',

  front: {
    editionStamp: 'CARD NO. 01 / STUDIO EDITION',
    monogramSlot: 'brand-mark' as IconSlotName,
    holderName: 'Your Full Name',
    holderTitle: 'Independent AI Skill Author & UI Engineer',
    tagline: 'Portable agent capabilities, custom workflows, and design engineering.',
    availabilityLabel: 'Available for custom skill commissions',
    email: 'hello@yourstudio.dev',
    locationLine: 'Your City · Worldwide Remote',
  },

  back: {
    eyebrow: 'CAPABILITIES & DIRECT CHANNELS',
    headline: 'Need a custom skill built for your team or workflow?',
    services: [
      'Custom Agent SKILL.md Systems',
      'Design System & UI Audit Packs',
      'Private Team Skill Libraries',
      'Workflow & Automation Tooling',
    ],
    ctaLabel: 'Explore Skill Catalog',
    ctaHref: '/#skills',
    note: 'Replace every field on this card inside src/config/footer.config.ts.',
  },

  colophon: {
    copyright: '2026 Your Studio Name. All rights reserved.',
    buildNote: 'Modular Skill Library · Zero Hardcoded Data',
  },
} as const;
