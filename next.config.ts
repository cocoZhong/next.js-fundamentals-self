import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // experimental: {
  //   cacheComponents: true,
  // },
  cacheComponents: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // cacheComponents: true,
}

export default nextConfig
