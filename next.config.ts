import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  /* config options here */
  images: {
    remotePatterns: [
      {
        hostname: 'plus.unsplash.com',
        protocol: 'https',
        port: '',
      },
      {
        //development url
        // hostname: 'vivid-greyhound-73.convex.cloud',
        hostname: 'curious-peccary-255.convex.cloud',
        protocol: 'https',
        port: '',
      },
    ],
  },
};

export default nextConfig;
