import type { NextConfig } from 'next'

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com;
  font-src 'self' https://cdnjs.cloudflare.com https://fonts.gstatic.com;
  img-src 'self' data: blob: https://turismo.apps.cc.gob.ar https://via.placeholder.com https://*.tile.openstreetmap.org https://lh3.googleusercontent.com https://*.googleusercontent.com;
  connect-src 'self';
  worker-src 'self' blob:;
  manifest-src 'self';
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
`.replace(/\s{2,}/g, ' ').trim()

const securityHeaders = [
  { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
]

// Headers permisivos para dashboards HTML estáticos (Leaflet + OSM tiles)
const DashboardCSP = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com;
  style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com;
  font-src 'self' https://cdnjs.cloudflare.com;
  img-src 'self' data: blob: https://*.tile.openstreetmap.org https://turismo.apps.cc.gob.ar;
  connect-src 'self' https://*.tile.openstreetmap.org;
  frame-ancestors 'self';
  worker-src blob:;
`.replace(/\s{2,}/g, ' ').trim()

const dashboardHeaders = [
  { key: 'Content-Security-Policy', value: DashboardCSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
]

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'turismo.apps.cc.gob.ar',
        pathname: '/assets/**',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        // Headers estrictos para todo el app excepto /dashboards/
        source: '/((?!dashboards).*)',
        headers: securityHeaders,
      },
      {
        // Paneles municipales: "Usar mi ubicación" en el padrón de alojamientos
        source: '/m/:path*',
        headers: [{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' }],
      },
      {
        // Headers permisivos para dashboards HTML estáticos embebidos en iframe
        source: '/dashboards/:path*',
        headers: dashboardHeaders,
      },
    ]
  },
}

export default nextConfig
