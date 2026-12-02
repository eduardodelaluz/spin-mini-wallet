/**
 * Valida que una ruta HTTP sea relativa
 * y no permita modificar el destino configurado.
 *
 * @param path - Ruta solicitada.
 * @returns Indica si la ruta es válida.
 */
export function validateRequestPath(path: string): boolean {
  if (!/^\/[a-zA-Z0-9/_-]+$/.test(path)) {
    return false;
  }

  return !path.includes('//');
}
