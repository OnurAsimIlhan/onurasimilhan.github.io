import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import type { ReactNode } from 'react';
import type { Content } from '@/content/types';
import { site } from '@/content/site';
import { BOOT } from '@/lib/theme';
import '@/app/globals.css';

const geist = Geist({ subsets: ['latin', 'latin-ext'], display: 'swap' });

export function Document({ t, children }: { t: Content; children: ReactNode }) {
  return (
    <html lang={t.lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body className={geist.className}>{children}</body>
    </html>
  );
}

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light dark' };

export function metadataFor(t: Content): Metadata {
  const path = t.lang === 'en' ? '/' : '/tr/';
  return {
    title: t.meta.title,
    description: t.meta.description,
    authors: [{ name: site.name }],
    openGraph: {
      type: 'profile',
      ...(site.url && { url: site.url + path }),
      title: t.meta.title,
      description: t.meta.description,
      locale: t.lang === 'en' ? 'en_US' : 'tr_TR',
    },
    // The picture itself is app/…/opengraph-image.png, see scripts/share-picture.mjs.
    twitter: { card: 'summary_large_image' },
    // These need the final web address, so they appear once it is filled in.
    ...(site.url && {
      metadataBase: new URL(site.url),
      alternates: { canonical: path, languages: { en: '/', tr: '/tr/' } },
    }),
  };
}
