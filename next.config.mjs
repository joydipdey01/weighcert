const dev = process.env.NODE_ENV !== 'production'
const csp = ["default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'", ...(dev ? [] : ['upgrade-insecure-requests'])].join('; ')
export default {
  poweredByHeader: false,
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  serverExternalPackages: ['pdfkit', 'fontkit'],
  outputFileTracingIncludes: { '/api/report/[id]/pdf': ['./node_modules/@fontsource/noto-sans*/files/*-400-normal.woff', './node_modules/pdfkit/js/data/*'] },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'Content-Security-Policy', value: csp }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'microphone=(self), camera=(), geolocation=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' }, { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }] }]
  },
}
