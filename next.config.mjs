/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // ✅ Server side par maplibre-gl ko ignore karne ke liye
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('maplibre-gl');
    }
    return config;
  },
  // ✅ Turbopack ke liye
  experimental: {
    turbo: {
      resolveAlias: {
        'maplibre-gl': 'maplibre-gl',
      },
    },
  },
};

export default nextConfig;