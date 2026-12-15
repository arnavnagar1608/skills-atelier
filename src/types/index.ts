export type IconSlotName =
  | 'brand-mark'
  | 'arrow-right'
  | 'arrow-left'
  | 'copy'
  | 'check'
  | 'search'
  | 'filter'
  | 'download'
  | 'external-link'
  | 'flip-card'
  | 'menu'
  | 'chevron-down'
  | 'close'
  | 'social-discord'
  | 'social-github'
  | 'social-instagram'
  | 'social-youtube'
  | 'social-x'
  | 'social-email'
  | 'skill-architecture'
  | 'skill-design'
  | 'skill-automation'
  | 'skill-research'
  | 'skill-coding'
  | 'skill-clipping'
  | 'skill-custom-a'
  | 'skill-custom-b'
  | (string & {});

export interface IconSlotDefinition {
  /** Paste raw <svg>...</svg> markup here. Leave empty '' to render the calibrated placeholder slot. */
  svg: string;
  /** Recommended square pixel size (e.g., 16, 20, 24, 32). */
  recommendedSize: number;
  /** Human label describing what icon belongs in this slot. */
  label: string;
  /** Where this slot appears in the UI. */
  usedIn: string;
}

export type MediaSlotMode = 'placeholder' | 'image' | 'three-custom' | 'iframe-3d';

export type MediaAspectRatio = '3/4' | '4/3' | '16/10' | '4/5' | '1/1';

export interface MediaSlotConfig {
  id: string;
  mode: MediaSlotMode;
  eyebrow: string;
  title: string;
  caption: string;
  aspectRatio: MediaAspectRatio;
  /** Optional mobile aspect ratio when viewport <= 960px */
  mobileAspectRatio?: MediaAspectRatio;
  /** Used when mode === 'image' */
  imageSrc?: string;
  /** Optional square/compact crop for screens <= 960px */
  mobileImageSrc?: string;
  imageAlt?: string;
  /** Set true for primary editorial photos to decode before the site splash ends */
  eager?: boolean;
  /** Used when mode === 'iframe-3d' (e.g., Spline embed URL or local 3D viewer page) */
  embedUrl?: string;
  /** Used when mode === 'three-custom' — see src/components/MediaSlot.tsx to mount your Three.js scene */
  customSceneKey?: string;
}

export interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  url: string;
  iconSlot: IconSlotName;
  showInHeader: boolean;
  showInAbout: boolean;
  showInFooter: boolean;
}

export type PaymentProvider =
  | 'free'
  | 'stripe'
  | 'razorpay'
  | 'lemonsqueezy'
  | 'gumroad'
  | 'custom';

export interface SkillInstallStep {
  stepNumber: string;
  title: string;
  description: string;
  targetPath?: string;
  commandOrSnippet?: string;
}

export interface SkillPromptExample {
  title: string;
  prompt: string;
  expectedOutcome: string;
}

export type SkillRank = 'S-RANK' | 'A-RANK' | 'B-RANK';

export interface SkillDocSection {
  heading: string;
  body: string[];
  bullets?: string[];
  code?: {
    code: string;
    language: 'powershell' | 'bash' | 'prompt' | 'text';
    title?: string;
  };
}

export interface SkillItem {
  /** URL route segment: /skills/<slug> */
  slug: string;
  /** Display index badge on cards (e.g. '01', '02') */
  indexCode: string;
  title: string;
  tagline: string;
  category: string;
  /** Author or studio name shown on skill detail header and metadata */
  author?: string;
  /** Quality/tier rank badge (e.g., 'S-RANK') */
  rank?: SkillRank;
  /** Human-readable popularity stat (e.g., '18.4K stars') */
  starsLabel?: string;
  /** Contributor count shown in detail hero and metadata */
  contributorsCount?: number;
  /** Source repository identifier (e.g., 'center-skills/skills') */
  repository?: string;
  /** Short plain-language guide URL or topic note */
  tags?: string[];
  /** Plain-English guidance on when a user should use this skill */
  whenToUse?: string[];
  /** Plain-English guidance on when a user does NOT need this skill */
  whenNotToUse?: string[];
  /** One-line CLI install command shown in the CLI tab */
  cliInstallCommand?: string;
  /** Structured readable SKILL.md preview sections */
  docSections?: SkillDocSection[];
  /** Price in your site currency. Set 0 for Free. Set any positive number for paid skills. */
  price: number;
  /** Optional custom price badge text (e.g., "Pay What You Want", "Early Access ₹999") */
  priceLabelOverride?: string;
  /** Short licensing note shown next to price (e.g., "MIT · Personal & Team" or "Single Seat · Lifetime Updates") */
  licenseNote: string;
  /** Key from src/config/icons.config.ts */
  iconSlot: IconSlotName;
  /** Key from src/config/media.config.ts (optional per-skill 3D/image override) */
  mediaSlotId?: string;
  version: string;
  updatedAt: string;
  compatibility: string[];
  /** Featured cards span wider or sit at top of the index */
  featured?: boolean;
  payment: {
    mode: 'free' | 'external-link' | 'custom-checkout';
    provider: PaymentProvider;
    /** Paste your Stripe Payment Link, LemonSqueezy checkout URL, Razorpay link, or Gumroad link here */
    checkoutUrl?: string;
    buttonLabel?: string;
  };
  /** Full long-form description shown on /skills/:slug */
  overview: string[];
  whatItSolves: string[];
  prerequisites: string[];
  includedFiles: string[];
  installSteps: SkillInstallStep[];
  promptExamples: SkillPromptExample[];
  /** Optional raw SKILL.md content for instant copy / .md file download on Free skills */
  skillMarkdownDownload?: {
    filename: string;
    content: string;
  };
  changelog: { version: string; date: string; note: string }[];
}

export interface ReelItem {
  id: string;
  indexCode: string;
  title: string;
  caption?: string;
  /** Path under public/reels/ (e.g., '/reels/reel-01.mp4') or remote .mp4/.webm URL */
  videoSrc: string;
  /** Optional poster image shown while video loads */
  posterSrc?: string;
  /** Optional duration badge (e.g., '0:18') */
  duration?: string;
  /** Optional linked skill slug (e.g., 'editorial-design-system-pack') */
  skillSlug?: string;
}

export interface ReelsSectionConfig {
  eyebrow: string;
  heading: string;
  description: string;
  /** Full loop duration in seconds for the continuous horizontal scroll */
  scrollDurationSeconds: number;
  items: ReelItem[];
}
