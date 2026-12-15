import type { MediaSlotConfig } from '../types';

/**
 * ============================================================================
 * RESERVED MEDIA & 3D STAGE SLOTS
 * ----------------------------------------------------------------------------
 * Zero AI-generated images are embedded. Every visual showcase area renders a
 * clean architectural stage container until you drop in an image, Spline/WebGL
 * iframe, or custom Three.js canvas component in src/components/MediaSlot.tsx.
 * ============================================================================
 */
export const mediaSlots: Record<string, MediaSlotConfig> = {
  'hero-stage': {
    id: 'hero-stage',
    mode: 'placeholder',
    eyebrow: 'STAGE 01 / HERO VISUAL OR 3D OBJECT',
    title: 'Interactive Specimen Stage',
    caption:
      'Reserved slot for your hero artwork, product preview, or interactive 3D object (Three.js / Spline / GLB). Edit in src/config/media.config.ts.',
    aspectRatio: '4/3',
  },

  'about-portrait': {
    id: 'about-portrait',
    mode: 'image',
    eyebrow: 'STAGE 02 / ABOUT US PORTRAIT',
    title: 'Center Co-Founders',
    caption: '',
    aspectRatio: '3/4',
    mobileAspectRatio: '1/1',
    imageSrc: '/images/about-us-desktop.jpg',
    mobileImageSrc: '/images/about-us-mobile.jpg',
    imageAlt: 'Two Center founders smiling outdoors under monochrome tree canopy',
    eager: true,
  },

  'skill-preview-default': {
    id: 'skill-preview-default',
    mode: 'placeholder',
    eyebrow: 'STAGE 03 / SKILL PREVIEW MODULE',
    title: 'Skill Architecture & Workflow Preview',
    caption:
      'Attach a screenshot, workflow diagram, or interactive 3D visualization per skill using mediaSlotId.',
    aspectRatio: '16/10',
  },
};
