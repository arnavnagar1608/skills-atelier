import type { ComponentType } from 'react';
import { mediaSlots } from '../config/media.config';
import type { MediaAspectRatio } from '../types';

interface MediaSlotProps {
  slotId: string;
  className?: string;
}

/**
 * Register custom Three.js / React Three Fiber / WebGL components here keyed by
 * `customSceneKey` in `src/config/media.config.ts`.
 */
export const custom3DScenes: Record<string, ComponentType<{ slotId: string }>> = {};

const desktopRatioClasses: Record<MediaAspectRatio, string> = {
  '3/4': 'media-slot--3-4',
  '4/3': 'media-slot--4-3',
  '16/10': 'media-slot--16-10',
  '4/5': 'media-slot--4-5',
  '1/1': 'media-slot--1-1',
};

const mobileRatioClasses: Record<MediaAspectRatio, string> = {
  '3/4': 'media-slot--mobile-3-4',
  '4/3': 'media-slot--mobile-4-3',
  '16/10': 'media-slot--mobile-16-10',
  '4/5': 'media-slot--mobile-4-5',
  '1/1': 'media-slot--mobile-1-1',
};

/**
 * Reserved visual container for images or future 3D elements (Three.js / Spline / GLB).
 * Controlled centrally via `src/config/media.config.ts`.
 */
export function MediaSlot({ slotId, className = '' }: MediaSlotProps) {
  const slot = mediaSlots[slotId] ?? mediaSlots['skill-preview-default'];
  const ratioClass = desktopRatioClasses[slot.aspectRatio];
  const mobileRatioClass = slot.mobileAspectRatio
    ? mobileRatioClasses[slot.mobileAspectRatio]
    : '';

  if (slot.mode === 'three-custom' && slot.customSceneKey) {
    const SceneComponent = custom3DScenes[slot.customSceneKey];
    if (SceneComponent) {
      return (
        <div
          className={`media-slot media-slot--media ${ratioClass} ${mobileRatioClass} ${className}`.trim()}
        >
          <SceneComponent slotId={slot.id} />
        </div>
      );
    }
  }

  if (slot.mode === 'image' && slot.imageSrc) {
    return (
      <figure
        className={`media-slot media-slot--media ${className}`.trim()}
        data-media-slot={slot.id}
      >
        <div className={`media-slot__frame ${ratioClass} ${mobileRatioClass}`.trim()}>
          <picture className="media-slot__picture">
            {slot.mobileImageSrc ? (
              <source media="(max-width: 1024px)" srcSet={slot.mobileImageSrc} />
            ) : null}
            <img
              src={slot.imageSrc}
              alt={slot.imageAlt ?? slot.title}
              className="media-slot__img"
              loading={slot.eager ? 'eager' : 'lazy'}
              decoding="async"
            />
          </picture>
        </div>
        {slot.caption ? <figcaption className="media-slot__figcaption">{slot.caption}</figcaption> : null}
      </figure>
    );
  }

  if (slot.mode === 'iframe-3d' && slot.embedUrl) {
    return (
      <div
        className={`media-slot media-slot--media ${ratioClass} ${mobileRatioClass} ${className}`.trim()}
      >
        <iframe
          src={slot.embedUrl}
          title={slot.title}
          className="media-slot__iframe"
          loading="lazy"
          allow="accelerometer; autoplay; xr-spatial-tracking"
        />
      </div>
    );
  }

  return (
    <div
      className={`media-slot media-slot--stage ${ratioClass} ${mobileRatioClass} ${className}`.trim()}
      data-media-slot={slot.id}
      data-media-mode={slot.mode}
    >
      <div className="media-slot__frame-corners" aria-hidden="true" />
      <div className="media-slot__inner">
        <span className="eyebrow">{slot.eyebrow}</span>
        <div className="media-slot__body">
          <p className="media-slot__title">{slot.title}</p>
          <p className="media-slot__caption">{slot.caption}</p>
        </div>
        <div className="media-slot__meta">
          <span>Slot ID: {slot.id}</span>
          <span>Ready for 3D / Image</span>
        </div>
      </div>
    </div>
  );
}
