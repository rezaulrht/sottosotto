import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Footer } from '@/components/global/Footer';
import { Header } from '@/components/global/Header';
import { MockBadge, showMockBadge } from '@/components/global/MockBadge';
import { seo, site } from '@/content';
import { siteEnv, siteUrl } from '@/lib/env';
import { MotionProvider } from '@/motion/MotionProvider';
import { CookieBanner } from '@/consent/CookieBanner';
import { legacyRedirectScript } from '@/lib/nav';
import { colors } from '@/lib/tokens';
import { fontVariables } from './fonts';
import '@/styles/globals.css';

/** Indexed only in a clean production build (staging and override builds are noindex). */
const indexable = siteEnv() === 'production' && !showMockBadge();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl(site.website)),
  title: { template: seo.titleTemplate, default: seo.pages.home.title },
  description: seo.pages.home.description,
  applicationName: site.name,
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { siteName: site.name, locale: 'en_GB', type: 'website' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: colors['ink-900'],
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-scroll-behavior: Next turns smooth scrolling off while it changes pages, so a new
    // page starts at its top instead of gliding up to it (D129). In-page jumps stay smooth.
    <html lang="en-GB" className={fontVariables} data-scroll-behavior="smooth">
      <head>
        {/* Old `/?p=menu` style links (D43): inline so they move on before first paint. In
            the layout, not the Home page: a page re-renders on the client when visited from
            another page, and React warns about an inline script rendered there. Home only. */}
        <script dangerouslySetInnerHTML={{ __html: legacyRedirectScript() }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <MockBadge />
        <MotionProvider />
        <CookieBanner
          copy={site.copy.cookieBanner}
          measurementId={site.analytics.ga4MeasurementId}
        />
      </body>
    </html>
  );
}
