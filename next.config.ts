import type { NextConfig } from 'next';

const apiUrl = process.env.API_URL ?? 'http://localhost:3000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // HTTP queries go to this app's own /graphql and Next forwards them to the API, so the
  // browser never makes a cross-origin request and the API needs no CORS settings.
  // The WebSocket connects to the API directly: browsers do not apply CORS to WebSockets.
  async rewrites() {
    return [{ source: '/graphql', destination: `${apiUrl}/graphql` }];
  },
};

export default nextConfig;
