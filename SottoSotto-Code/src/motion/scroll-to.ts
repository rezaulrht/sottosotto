import type Lenis from 'lenis';

/*
 * In-page section jumps (D86), shared by the section tabs and the section index.
 * Lenis (desktop smooth scrolling, MotionProvider) ignores `scroll-margin-top` and native
 * smooth scrolling, so jumps go through it when it runs, and through `scrollTo` otherwise.
 */

let lenis: Lenis | null = null;

/** MotionProvider registers its Lenis instance here while it runs. */
export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Elements that stay pinned under the header (the Menu tabs, the Find Us tabs). */
const STICKY = '[data-sticky-offset]';

/** Space kept above a section after a jump: the compact header, pinned bars and a gap. */
function topOffset(): number {
  const root = getComputedStyle(document.documentElement);
  const rem = parseFloat(root.fontSize) || 16;
  const header = parseFloat(root.getPropertyValue('--header-h-compact')) * rem || 64;
  let pinned = 0;
  document.querySelectorAll<HTMLElement>(STICKY).forEach((el) => {
    pinned = Math.max(pinned, el.getBoundingClientRect().height);
  });
  return header + pinned + rem * 1.5;
}

/** The section a link points to: the element with that id, or the section it heads. */
export function sectionFor(id: string): HTMLElement | null {
  const el = document.getElementById(id);
  if (!el) return null;
  // The section labelled by this heading; failing that, the nearest enclosing one.
  const labelled = document.querySelector<HTMLElement>(`[aria-labelledby="${CSS.escape(id)}"]`);
  return labelled ?? el.closest<HTMLElement>('section, [data-section]') ?? el;
}

/** Calls `done` once the page has not scrolled for ~10 frames (or after 4 s at most). */
function whenStill(done: () => void) {
  let last = -1;
  let still = 0;
  const start = performance.now();
  const frame = () => {
    const y = window.scrollY;
    still = Math.abs(y - last) < 0.5 ? still + 1 : 0;
    last = y;
    if (still >= 10 || performance.now() - start > 4000) done();
    else requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/**
 * Scroll to the section `id`, update the URL hash (no reload, no history entry) and move
 * focus there for keyboards and screen readers. Instant under reduced motion.
 */
export function scrollToSection(id: string): boolean {
  const target = document.getElementById(id);
  const section = sectionFor(id);
  if (!target || !section) return false;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targetY = () =>
    Math.max(0, section.getBoundingClientRect().top + window.scrollY - topOffset());
  // The glide can end short: photos load and rise in on the way (the page above changes
  // height), and ScrollTrigger's first measurement after load resets the scroll position.
  // So once the page has been still for a moment, measure again and finish the jump.
  let settles = 3;
  const go = (y: number, short = false) => {
    if (lenis) {
      lenis.scrollTo(y, { immediate: reduce, force: true, duration: short ? 0.5 : 1.1 });
    } else {
      window.scrollTo({ top: y, behavior: reduce ? 'instant' : 'smooth' });
    }
    whenStill(() => {
      const next = targetY();
      if (settles-- > 0 && Math.abs(next - window.scrollY) > 4) go(next, true);
    });
  };
  go(targetY());
  history.replaceState(history.state, '', `#${id}`);
  // Headings are not focusable on their own; focus without a second scroll.
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  return true;
}
