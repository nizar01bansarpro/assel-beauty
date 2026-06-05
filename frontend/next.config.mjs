/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assel.shop',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.assel.shop',
        port: '',
        pathname: '/**',
      },
    ],
  },
}

export default nextConfig
