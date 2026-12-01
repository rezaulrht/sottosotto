import type { ManifestEntry } from '@/content/schemas';
import styles from './Picture.module.css';

interface Props {
  image: ManifestEntry;
  alt: string;
  /** The `sizes` attribute, e.g. "(min-width: 64em) 33vw, 100vw". */
  sizes: string;
  /** Above the fold: load eagerly with high priority (the LCP image). */
  priority?: boolean;
  className?: string;
  /** Art direction: this image instead while `portraitMedia` matches (the 9:16 hero, D88). */
  portrait?: ManifestEntry;
  portraitMedia?: string;
}

/**
 * <picture> with AVIF and WebP srcsets from the image manifest, intrinsic width and
 * height (no layout shift) and a blurred placeholder behind it (ARCHITECTURE §4.1).
 */
export function Picture({
  image,
  alt,
  sizes,
  priority = false,
  className,
  portrait,
  portraitMedia,
}: Props) {
  const srcset = (list: ManifestEntry['sources']['webp']) =>
    list.map((s) => `${s.src} ${s.width}w`).join(', ');
  const fallback = image.sources.webp.at(-1)!;
  return (
    // The blurred placeholder sits on the <picture>, so the photo can fade in over it (D108).
    <picture
      className={[styles.picture, className].filter(Boolean).join(' ')}
      // Inline, all four: a class's `background` shorthand (the hero poster's) would reset
      // the size and repeat and tile the 24 px placeholder across the screen.
      style={{
        backgroundImage: `url("${image.lqip}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {portrait && portraitMedia ? (
        <>
          <source
            type="image/avif"
            media={portraitMedia}
            srcSet={srcset(portrait.sources.avif)}
            sizes={sizes}
            width={portrait.width}
            height={portrait.height}
          />
          <source
            type="image/webp"
            media={portraitMedia}
            srcSet={srcset(portrait.sources.webp)}
            sizes={sizes}
            width={portrait.width}
            height={portrait.height}
          />
        </>
      ) : null}
      <source type="image/avif" srcSet={srcset(image.sources.avif)} sizes={sizes} />
      <source type="image/webp" srcSet={srcset(image.sources.webp)} sizes={sizes} />
      <img
        src={fallback.src}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className={styles.img}
        data-photo-fade=""
      />
    </picture>
  );
}
