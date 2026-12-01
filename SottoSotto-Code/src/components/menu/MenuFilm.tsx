'use client';

import { useEffect, useRef, useState } from 'react';
import { Picture } from '@/components/shared/Picture';
import type { CSSProperties } from 'react';
import type { ManifestEntry, VideoEntry } from '@/content/schemas';
import { posterReason } from '@/lib/playback';
import styles from './MenuFilm.module.css';

/*
 * The film behind the Menu page's opening (D105, D106): the dish-photo loop (the client's
 * dishes, one after another, with slow push-ins and crossfades), slowed and barely there:
 * near dark in the middle where the words are, a little stronger toward the sides, fading
 * into the page at its foot. The still poster is in the HTML; the 720p file is added after
 * `load` and plays only while the opening is on screen, with motion allowed, Save-Data off
 * and a fast connection (same rules as the hero, D37). Laptops (D107) get the same five
 * dishes as a CSS slideshow instead: the video's zooms were made with pixel steps that
 * judder when slowed and stretched across a wide screen. No pause button (user, D106): it is
 * faint atmosphere, never the content; with reduced motion only the still shows.
 */

const RATE = 0.6;
/** Laptops: the CSS slideshow plays instead of the video (D107). */
const WIDE = '(min-width: 64em)';

export interface Still {
  image: ManifestEntry;
  /** The camera move, as in the video: push in, pull back, pan left or right. */
  move: 'in' | 'out' | 'left' | 'right';
}

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

export function MenuFilm({ video, stills }: { video: VideoEntry; stills: Still[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia(WIDE);
    const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    let loaded = document.readyState === 'complete';
    let onScreen = true;
    let added = false;

    const add = () => {
      for (const [type, list] of [
        ['video/webm', video.webm],
        ['video/mp4', video.mp4],
      ] as const) {
        // The smallest file: it is shown faint and dark, so 720p is plenty.
        const match = [...list].sort((a, b) => a.height - b.height)[0];
        if (!match) continue;
        const source = document.createElement('source');
        source.src = match.src;
        source.type = type;
        el.append(source);
      }
      added = true;
      el.load();
    };

    const sync = () => {
      const why = posterReason({
        reducedMotion: reduce.matches,
        saveData: conn?.saveData,
        effectiveType: conn?.effectiveType,
      });
      // On a laptop the slideshow plays instead: the video's pixel-stepped zooms judder there.
      if (why || wide.matches || !loaded || !onScreen || document.visibilityState === 'hidden') {
        el.pause();
        return;
      }
      if (!added) add();
      el.muted = true;
      el.playbackRate = RATE;
      el.play().catch(() => {});
    };

    const onPlaying = () => {
      el.playbackRate = RATE; // load() resets it
      setPlaying(true);
    };
    const onLoad = () => {
      loaded = true;
      sync();
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      sync();
    });
    el.addEventListener('playing', onPlaying);
    window.addEventListener('load', onLoad);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
    wide.addEventListener('change', sync);
    io.observe(wrap);
    sync();
    return () => {
      el.removeEventListener('playing', onPlaying);
      window.removeEventListener('load', onLoad);
      document.removeEventListener('visibilitychange', sync);
      reduce.removeEventListener('change', sync);
      wide.removeEventListener('change', sync);
      io.disconnect();
      el.pause();
    };
  }, [video]);

  return (
    <div
      ref={wrapRef}
      className={styles.film}
      data-playing={playing ? '' : undefined}
      aria-hidden="true"
    >
      <Picture image={video.poster} alt="" sizes="100vw" className={styles.poster} />
      <video
        ref={videoRef}
        className={styles.video}
        muted
        playsInline
        loop
        preload="none"
        disablePictureInPicture
        tabIndex={-1}
      />
      {/* Laptops: the same five dishes as CSS layers, moved by the compositor (smooth at any
          size), each crossfading into the next. Hidden (and not loaded) on smaller screens. */}
      <div className={styles.stills} style={{ '--count': stills.length } as CSSProperties}>
        {stills.map((still, i) => (
          <div
            key={still.image.source}
            className={styles.still}
            data-move={still.move}
            style={{ '--i': i } as CSSProperties}
          >
            <Picture image={still.image} alt="" sizes="100vw" />
          </div>
        ))}
      </div>
    </div>
  );
}
