import type { SocialLinkItem } from '../types';

/**
 * ============================================================================
 * SOCIAL & COMMUNITY LINKS CONFIGURATION
 * ----------------------------------------------------------------------------
 * Add, remove, reorder, or toggle where each platform link appears.
 * Replace the sample URLs with your real community/channel links.
 * ============================================================================
 */
export const socialLinks: SocialLinkItem[] = [
  {
    id: 'discord',
    label: 'Discord',
    handle: 'discord.gg/your-community',
    url: 'https://discord.com',
    iconSlot: 'social-discord',
    showInHeader: false,
    showInAbout: true,
    showInFooter: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'github.com/your-handle',
    url: 'https://github.com',
    iconSlot: 'social-github',
    showInHeader: false,
    showInAbout: true,
    showInFooter: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@your.handle',
    url: 'https://instagram.com',
    iconSlot: 'social-instagram',
    showInHeader: false,
    showInAbout: true,
    showInFooter: true,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: 'youtube.com/@yourchannel',
    url: 'https://youtube.com',
    iconSlot: 'social-youtube',
    showInHeader: false,
    showInAbout: true,
    showInFooter: true,
  },
  // Example extra link — uncomment and customize whenever needed:
  // {
  //   id: 'x',
  //   label: 'X',
  //   handle: '@yourhandle',
  //   url: 'https://x.com',
  //   iconSlot: 'social-x',
  //   showInHeader: false,
  //   showInAbout: true,
  //   showInFooter: true,
  // },
];
