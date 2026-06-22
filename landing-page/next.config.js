/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['cogniqr.blob.core.windows.net'],
  },
}

module.exports = nextConfig


