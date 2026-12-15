import { useId, useMemo } from 'react';
import { iconRegistry } from '../config/icons.config';
import type { IconSlotName } from '../types';

interface SvgSlotProps {
  name: IconSlotName;
  size?: number;
  surface?: 'light' | 'dark' | 'accent';
  title?: string;
  className?: string;
}

/**
 * Rewrites internal SVG `id`, `href="#..."`, and `url(#...)` references per
 * instance so complex multi-element SVGs (such as logos using <clipPath> and
 * <use>) never collide when rendered in multiple places on the same page.
 */
function scopeSvgIds(svgMarkup: string, scopePrefix: string): string {
  const ids: string[] = [];
  const idRegex = /\sid="([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = idRegex.exec(svgMarkup)) !== null) {
    ids.push(match[1]);
  }
  if (ids.length === 0) return svgMarkup;

  let scoped = svgMarkup;
  for (const originalId of ids) {
    const nextId = `${scopePrefix}-${originalId}`;
    const escaped = originalId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    scoped = scoped
      .replace(new RegExp(`id="${escaped}"`, 'g'), `id="${nextId}"`)
      .replace(new RegExp(`href="#${escaped}"`, 'g'), `href="#${nextId}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${nextId})`);
  }
  return scoped;
}

/**
 * Renders a user-provided SVG from `src/config/icons.config.ts`.
 * When the slot's `svg` string is empty, renders a calibrated architectural
 * reservation box so spacing and proportions stay exact until SVGs are added.
 */
export function SvgSlot({
  name,
  size,
  surface = 'light',
  title,
  className = '',
}: SvgSlotProps) {
  const uid = useId().replace(/:/g, '');
  const entry = iconRegistry[name];
  const px = size ?? entry?.recommendedSize ?? 20;
  const rawSvg = entry?.svg?.trim() ?? '';

  const scopedSvg = useMemo(
    () => (rawSvg.length > 0 ? scopeSvgIds(rawSvg, `svg-${uid}`) : ''),
    [rawSvg, uid]
  );

  if (scopedSvg.length > 0) {
    return (
      <span
        className={`svg-slot svg-slot--filled ${className}`.trim()}
        data-svg-slot={name}
        style={{ width: px, height: px }}
        role={title ? 'img' : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        dangerouslySetInnerHTML={{ __html: scopedSvg }}
      />
    );
  }

  return (
    <span
      className={`svg-slot svg-slot--empty svg-slot--${surface} ${className}`.trim()}
      data-svg-slot={name}
      style={{ width: px, height: px }}
      title={title ?? `SVG slot: "${name}" (${px}x${px}px) — add markup in src/config/icons.config.ts`}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <span className="svg-slot__crosshair" aria-hidden="true" />
      <span className="svg-slot__tag" aria-hidden="true">
        {px >= 24 ? 'SVG' : '+'}
      </span>
    </span>
  );
}
