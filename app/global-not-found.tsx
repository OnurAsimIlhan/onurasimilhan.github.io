import type { Metadata } from 'next';
import { Document } from '@/components/Page';
import { en } from '@/content/en';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <Document t={en}>
      <main className="lost">
        <h1 className="title">This page does not exist.</h1>
        <p className="text">
          <span lang="tr">Böyle bir sayfa yok.</span>
        </p>
        <p className="lost-links">
          <a className="button dark" href="/">
            Go to the start
          </a>
          <a className="button outline" href="/tr/" lang="tr">
            Başa dön
          </a>
        </p>
      </main>
    </Document>
  );
}
