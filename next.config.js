/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  experimental: {
    appDir: true,
  },
  // Désactiver la génération statique des pages d'erreur
  generateBuildId: async () => {
    return 'build-' + Date.now()
  },
}

module.exports = nextConfig