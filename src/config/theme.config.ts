export type PaletteId =
  | 'pure-bw'
  | 'cobalt-studio'
  | 'jade-ivory'
  | 'graphite-amber'
  | 'noir-crimson'
  | 'midnight-cyan';

/**
 * ============================================================================
 * COLOR PALETTE CONFIGURATION
 * ----------------------------------------------------------------------------
 * Change `activePalette` to any preset below to re-theme the entire site:
 *   - 'pure-bw'         : Pure Black & White monochrome (Active)
 *   - 'cobalt-studio'   : Crisp Swiss white-blue canvas + electric cobalt accent (Light)
 *   - 'jade-ivory'      : Clean mineral ivory + deep jade teal accent (Light)
 *   - 'noir-crimson'    : Architectural chalk & carbon + vermilion red accent (Light)
 *   - 'graphite-amber'  : Matte graphite dark mode + signal amber accent (Dark)
 *   - 'midnight-cyan'   : Deep marine navy dark mode + ice cyan accent (Dark)
 * ============================================================================
 */
export const themeConfig: { activePalette: PaletteId } = {
  activePalette: 'pure-bw',
};
