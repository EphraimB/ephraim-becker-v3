/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // <--- Add this line
  images: {
    unoptimized: true, // Required for static export
  },
  reactStrictMode: true,
  allowedDevOrigins: ['192.168.1.165'],
};

module.exports = nextConfig;
