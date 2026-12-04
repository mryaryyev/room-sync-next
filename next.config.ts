import type { NextConfig } from 'next';
import { i18nConfig } from './lib/i18n';

const apiUrl = process.env.API_URL ?? 'http://localhost:3000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // A self-contained server in .next/standalone, so the Docker image needs no node_modules install.
  output: 'standalone',
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Bundled instead of `require`d on the server, so it shares MUI's copy of Emotion there too;
  // otherwise the server renders with another cache ("css-…" classes) than the browser ("mui-…").
  transpilePackages: ['@mui/material-nextjs'],
  // Locale routing: "/" Korean, "/en" English (lib/i18n.ts).
  i18n: i18nConfig.i18n,
  // HTTP queries go to this app's own /graphql and Next forwards them to the API, so the
  // browser never makes a cross-origin request and the API needs no CORS settings.
  // The WebSocket connects to the API directly: browsers do not apply CORS to WebSockets.
  async rewrites() {
    // With locale routing this also answers /en/graphql; the client always calls /graphql.
    return [{ source: '/graphql', destination: `${apiUrl}/graphql` }];
  },
};

export default nextConfig;
