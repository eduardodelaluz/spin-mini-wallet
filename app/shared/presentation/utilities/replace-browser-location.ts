/**
 * Reemplaza la ubicación actual del navegador.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Ejecuta una navegación completa hacia una ruta
 * interna de la aplicación.
 *
 * Debe utilizarse exclusivamente desde el navegador.
 *
 * @param path - Ruta interna de destino.
 */
export function replaceBrowserLocation(path: '/login' | '/home'): void {
  window.location.replace(path);
}
