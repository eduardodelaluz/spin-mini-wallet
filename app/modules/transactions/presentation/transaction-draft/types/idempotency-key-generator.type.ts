/**
 * Define el contrato de una función generadora
 * de claves de idempotencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite sustituir el generador durante
 * las pruebas unitarias.
 */
export type IdempotencyKeyGenerator = () => string;
