import type { ApplicationRoutes } from './application-routes.interface';

/**
 * Catálogo de rutas funcionales de la aplicación.
 *
 * @remarks
 * Tipo: objeto de solo lectura con rutas literales compatible con `ApplicationRoutes`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 *
 * Los valores representan rutas internas y no
 * incluyen dominios ni parámetros externos.
 */
export const APPLICATION_ROUTES = Object.freeze({
  root: '/',
  login: '/login',
  home: '/home',
  transactions: '/transactions',
  newTransaction: '/transactions/new',
  reviewTransaction: '/transactions/review',
} as const satisfies ApplicationRoutes);
