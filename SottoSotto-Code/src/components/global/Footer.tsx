import Link from 'next/link';
import { site } from '@/content';
import { CookieSettingsButton } from '@/consent/CookieSettingsButton';
import {
  ClockIcon,
  EnvelopeSimpleIcon,
  FacebookLogoIcon,
  MapPinIcon,
  XLogoIcon,
} from '@phosphor-icons/react/dist/ssr';
import { weeklySummary } from '@/lib/hours';
import { INFO_LABEL } from '@/lib/sections';
import { OpenNow } from './OpenNow';
import styles from './Footer.module.css';

/**
 * Philosophy line, hours, address, phone, info@, privacy, social (D10). Today's state
 * under the hours; links draw a gold underline (D116); icons for the socials (D117).
 * No careers link (D2). Every value comes from site.json.
 */
/** The socials the footer knows, with their marks (D117: Twitter is now X). */
const SOCIAL: Record<string, { name: string; Icon: typeof FacebookLogoIcon }> = {
  facebook: { name: 'Facebook', Icon: FacebookLogoIcon },
  // "X/Twitter": the new name for those who know it, the old one for those who don't.
  x: { name: 'X/Twitter', Icon: XLogoIcon },
};

export function Footer() {
  const { address, contact, copy, hours, social } = site;
  return (
    <footer className={styles.footer} aria-labelledby="footer-info">
      {/* The section index's last entry, "Info", jumps here (D131). */}
      <h2 id="footer-info" className="sr-only" tabIndex={-1}>
        {INFO_LABEL}
      </h2>
      <div className={`container ${styles.grid}`} data-rise="">
        <div className={styles.lead}>
          <p className={styles.name}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, tiny PNG */}
            <img src="/brand/sotto-sotto-logo.png" alt={site.name} width={300} height={115} />
          </p>
          <p className={styles.philosophy}>{copy.philosophyShort}</p>
          <p className={styles.note}>{copy.bookingNote}</p>
        </div>

        <section aria-labelledby="footer-hours">
          <h2 id="footer-hours" className={`label ${styles.heading}`}>
            <ClockIcon className={styles.headingIcon} weight="light" aria-hidden="true" />
            Hours
          </h2>
          <dl className={styles.hours}>
            {weeklySummary(hours.weekly).map((row) => (
              <div key={row.days}>
                <dt>{row.days}</dt>
                <dd>{row.sessions ?? 'Closed'}</dd>
              </div>
            ))}
          </dl>
          <OpenNow hours={hours} />
        </section>

        <section aria-labelledby="footer-visit">
          <h2 id="footer-visit" className={`label ${styles.heading}`}>
            <MapPinIcon className={styles.headingIcon} weight="light" aria-hidden="true" />
            Visit
          </h2>
          <address className={styles.address}>
            {address.line1}
            <br />
            {address.city} {address.postcode}
          </address>
        </section>

        <section aria-labelledby="footer-contact">
          <h2 id="footer-contact" className={`label ${styles.heading}`}>
            <EnvelopeSimpleIcon className={styles.headingIcon} weight="light" aria-hidden="true" />
            Contact
          </h2>
          <ul className={styles.list}>
            <li>
              <span className={styles.muted}>{contact.phoneLabel}: </span>
              <a href={`tel:${contact.phoneE164}`} data-index-watch="">
                {contact.phone}
              </a>
            </li>
            <li>
              <span className={styles.muted}>{contact.emailLabel}: </span>
              <a href={`mailto:${contact.email}`} data-index-watch="">
                {contact.email}
              </a>
            </li>
          </ul>
        </section>

        <div className={styles.bottom}>
          <ul className={styles.inline}>
            {social.map((s) => {
              const brand = SOCIAL[s.platform];
              if (!brand) return null;
              const { Icon, name } = brand;
              return (
                <li key={s.platform}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.social}
                  >
                    <Icon className={styles.socialIcon} weight="regular" aria-hidden="true" />
                    {name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <ul className={styles.inline}>
            <li>
              <Link href="/privacy/">Privacy Policy</Link>
            </li>
            <li>
              <CookieSettingsButton
                label={copy.cookieBanner.settings}
                className={styles.textButton}
              />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
