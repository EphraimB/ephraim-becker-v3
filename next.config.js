/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true, // Required for static export
  },
  reactStrictMode: true,
  // Stop `next dev` from adding an AGENTS.md. This project uses CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  allowedDevOrigins: ['192.168.1.165'],
};

module.exports = nextConfig;
