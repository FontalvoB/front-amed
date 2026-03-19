/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Otras configuraciones
  },
  async rewrites() {
    return [
      {
        source: '/aph-digital/edit/:id',
        destination: '/aph-digital/edit/[id]',
      },
      {
        source: '/aph-digital/view/:id',
        destination: '/aph-digital/view/[id]',
      },
      // Cambiar el patrón para evitar conflictos con rutas de Next.js
      {
        source: '/backend/:path*',
        destination: 'http://138.197.252.170:3001/:path*',
      }
    ];
  },
};

export default nextConfig;