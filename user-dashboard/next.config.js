/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['cogniqr.blob.core.windows.net', 'images.unsplash.com'],
  },
}

module.exports = nextConfig


