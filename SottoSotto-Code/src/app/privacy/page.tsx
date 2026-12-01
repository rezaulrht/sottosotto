import {
  CookieIcon,
  EnvelopeSimpleIcon,
  LockKeyIcon,
  StorefrontIcon,
} from '@phosphor-icons/react/dist/ssr';
import { pageMetadata, privacy, site } from '@/content';
import styles from '../pages.module.css';

export const metadata = pageMetadata('privacy', '/privacy/');

type Block = (typeof privacy.blocks)[number];

/** The policy's blocks grouped under their headings, each with an id for the contents. */
function sections(blocks: Block[]) {
  const out: Array<{ id: string; heading: string; body: Block[] }> = [];
  for (const block of blocks) {
    if (block.type === 'heading') {
      const id = block.text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      out.push({ id: `privacy-${id}`, heading: block.text, body: [] });
    } else out.at(-1)?.body.push(block);
  }
  return out;
}

/** A small mark on a few headings only (D117), not on every one. */
const ICONS: Record<string, typeof CookieIcon> = {
  'Who are we?': StorefrontIcon,
  "Use of 'cookies'": CookieIcon,
  Security: LockKeyIcon,
  'Contact Information': EnvelopeSimpleIcon,
};

/**
 * The existing policy, word for word (D25), set in the site's own way (D117): a contents
 * list beside it on laptops (folded away on phones), each section numbered, a few marks,
 * the text at a reading measure. The reading line at the top stays (D79).
 */
export default function PrivacyPage() {
  const list = sections(privacy.blocks);
  return (
    // On the Menu's dimmed wall (long reading), running into the footer (D117).
    <div className={styles.dimmed} data-meets-footer="">
      <div className={`container ${styles.page}`}>
        {/* How far through the policy you are (CSS scroll timeline, D79). */}
        <div className={styles.progress} aria-hidden="true" />
        <header className={styles.legalHead}>
          <p className={`label ${styles.eyebrow}`}>{site.name}</p>
          <h1 className={styles.title}>{privacy.title}</h1>
          <p className={styles.legalUpdated}>Last updated {privacy.lastUpdated}</p>
        </header>
        <div className={styles.legalGrid}>
          <nav className={styles.legalToc} aria-label="Privacy policy sections">
            <details className={styles.legalTocFold}>
              <summary className="label">On this page</summary>
              <ol>
                {list.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.heading}</a>
                  </li>
                ))}
              </ol>
            </details>
            <ol className={styles.legalTocList}>
              {list.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.heading}</a>
                </li>
              ))}
            </ol>
          </nav>
          <article className={styles.legal}>
            {list.map((s) => {
              const Icon = ICONS[s.heading];
              return (
                <section key={s.id} className={styles.legalSection} aria-labelledby={s.id}>
                  <h2 id={s.id}>
                    {Icon ? (
                      <Icon className={styles.legalIcon} weight="light" aria-hidden="true" />
                    ) : null}
                    {s.heading}
                  </h2>
                  {s.body.map((block, i) => {
                    switch (block.type) {
                      case 'paragraph':
                        return <p key={i}>{block.text}</p>;
                      case 'list':
                        return (
                          <ul key={i}>
                            {block.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        );
                      default:
                        return null;
                    }
                  })}
                </section>
              );
            })}
          </article>
        </div>
      </div>
    </div>
  );
}
