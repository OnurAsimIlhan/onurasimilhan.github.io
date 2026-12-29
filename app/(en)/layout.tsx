import type { ReactNode } from 'react';
import { Document, metadataFor } from '@/components/Page';
import { en } from '@/content/en';

export { viewport } from '@/components/Page';
export const metadata = metadataFor(en);

export default function Layout({ children }: { children: ReactNode }) {
  return <Document t={en}>{children}</Document>;
}
