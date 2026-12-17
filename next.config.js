const withNextOnPages = require('@cloudflare/next-on-pages/next-experimental')

module.exports = withNextOnPages({
  images: {
    unoptimized: true,
  },
  experimental: {
    serverActions: true,
  },
})
