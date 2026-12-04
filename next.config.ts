import type { NextConfig } from 'next';
import { i18nConfig } from './lib/i18n';

const apiUrl = process.env.API_URL ?? 'http://localhost:3000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Locale routing: "/" Korean, "/tr", "/en" (lib/i18n.ts).
  i18n: i18nConfig.i18n,
  // HTTP queries go to this app's own /graphql and Next forwards them to the API, so the
  // browser never makes a cross-origin request and the API needs no CORS settings.
  // The WebSocket connects to the API directly: browsers do not apply CORS to WebSockets.
  async rewrites() {
    // With locale routing this also answers /tr/graphql; the client always calls /graphql.
    return [{ source: '/graphql', destination: `${apiUrl}/graphql` }];
  },
};

export default nextConfig;
