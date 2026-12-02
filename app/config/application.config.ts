import type { ApplicationConfig } from './application-config.interface';

/**
 * Configuración pública de Mini Wallet.
 *
 * @remarks
 * - Tipo: `ApplicationConfig`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 *
 * Centraliza información utilizada por la interfaz
 * y evita duplicar valores de configuración.
 */
export const APPLICATION_CONFIG: Readonly<ApplicationConfig> = Object.freeze<ApplicationConfig>({
  name: 'Mini Wallet',
  description: 'Aplicación demostrativa de una cartera financiera digital.',
  locale: 'es-MX',
  currency: 'MXN',
});
