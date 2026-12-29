import type { NextConfig } from 'next';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const config: NextConfig = {
  // The whole site is plain files, so any host can serve it.
  output: 'export',
  // Makes tr/index.html instead of tr.html, which every host serves in the same way.
  trailingSlash: true,
  // The English and Turkish pages each have their own root layout, so the “not found” page needs one too.
  experimental: { globalNotFound: true },
  turbopack: { root: dirname(fileURLToPath(import.meta.url)) },
};

export default config;
