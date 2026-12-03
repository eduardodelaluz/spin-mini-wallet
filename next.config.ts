import type { NextConfig } from 'next';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { SECURITY_HEADERS } from '@config/security-headers.constant';

/**
 * Alias del tipo de configuración de encabezados.
 *
 * @remarks
 * Representa el contrato esperado por Next.js
 * al resolver encabezados HTTP personalizados.
 */
type HeaderConfiguration = Awaited<ReturnType<NonNullable<NextConfig['headers']>>>;

/**
 * Configuración principal de Next.js.
 *
 * @remarks
 * - Tipo: `NextConfig`.
 * - Acceso: privado al módulo, expuesto mediante
 *   la exportación predeterminada.
 * - Mutabilidad: referencia constante.
 */
const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects(): Promise<Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>> {
    return [
      {
        source: APPLICATION_ROUTES.root,
        destination: APPLICATION_ROUTES.login,
        permanent: false,
      },
    ];
  },
  async headers(): Promise<HeaderConfiguration> {
    return [
      {
        source: '/:path*',
        headers: SECURITY_HEADERS.map(({ key, value }) => ({ key, value })),
      },
    ];
  },
};

export default nextConfig;
