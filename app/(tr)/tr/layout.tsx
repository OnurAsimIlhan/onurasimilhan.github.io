import type { ReactNode } from 'react';
import { Document, metadataFor } from '@/components/Page';
import { tr } from '@/content/tr';

export { viewport } from '@/components/Page';
export const metadata = metadataFor(tr);

export default function Layout({ children }: { children: ReactNode }) {
  return <Document t={tr}>{children}</Document>;
}
