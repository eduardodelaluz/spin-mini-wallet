/**
 * Encabezados HTTP de seguridad de la aplicación.
 *
 * @remarks
 * - Tipo: colección de objetos con propiedades
 *   `key` y `value` de tipo `string`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: referencia constante y miembros
 *   de solo lectura según TypeScript.
 *
 * Establecen restricciones iniciales aplicables
 * al contenido servido por Next.js.
 */
export const SECURITY_HEADERS = [
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  },
] as const;
