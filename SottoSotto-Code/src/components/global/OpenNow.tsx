'use client';

import { useEffect, useState } from 'react';
import { hoursStatus, statusText, type HoursData } from '@/lib/hours';
import styles from './Footer.module.css';

/**
 * Today's state under the footer's hours (D116, D117): "Open today · 12–2 & 5–10" or
 * "Closed today, we reopen Tuesday", as plain text (no glow, user). Worked out in
 * Europe/London after load (the weekly list above is always right without JS), and again
 * when the tab is shown. Its line keeps its height, so nothing moves when it appears.
 */
export function OpenNow({ hours }: { hours: HoursData }) {
  const [state, setState] = useState<{ open: boolean; text: string } | null>(null);

  useEffect(() => {
    const update = () => {
      const status = hoursStatus(new Date(), hours);
      setState({ open: status.kind === 'open-today', text: statusText(status) });
    };
    update();
    const onVisible = () => {
      if (document.visibilityState === 'visible') update();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [hours]);

  return (
    <p className={styles.today} aria-live="polite">
      {state ? (
        <span key={state.text} className={styles.todayIn} data-open={state.open ? '' : undefined}>
          {state.text}
        </span>
      ) : null}
    </p>
  );
}
