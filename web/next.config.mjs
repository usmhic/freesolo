import { createMDX } from 'fumadocs-mdx/next';
import { existsSync } from 'node:fs';

const rootEnv = new URL('../.env', import.meta.url);
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const withMDX = createMDX();

// Next.js resolves `rewrites()` at BUILD time and bakes the result into
// routes-manifest.json, so this must be set as a build arg (see Dockerfile) —
// a runtime `-e API_URL` will not reach the /api/** proxy. API_INTERNAL_URL
// (optional) lets the proxy use a private address, e.g. http://api:8080 in Compose.
const API_URL =
  process.env.API_INTERNAL_URL || process.env.API_URL || 'https://api.freesolo.osas.cloud';

// .env keeps one APP_URL; expose it to client code under the name Next.js inlines.
const publicEnv = process.env.APP_URL ? { NEXT_PUBLIC_APP_URL: process.env.APP_URL } : {};

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  output: 'standalone',
  env: publicEnv,
  async rewrites() {
    return [
      // Proxy all /api/** requests to the Spring Boot API
      {
        source: '/api/:path*',
        destination: `${API_URL}/api/:path*`,
      },
      // Fumadocs MDX
      {
        source: '/docs/:path*.mdx',
        destination: '/llms.mdx/docs/:path*',
      },
    ];
  },
  async headers() {
    return [
      {
        // Forward auth cookies from browser to the Spring Boot proxy
        source: '/api/:path*',
        headers: [
          { key: 'X-Forwarded-Proto', value: 'https' },
        ],
      },
    ];
  },
};

export default withMDX(config);
