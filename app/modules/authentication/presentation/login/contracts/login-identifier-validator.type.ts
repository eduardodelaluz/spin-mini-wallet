/**
 * Define el contrato de validación de un identificador
 * utilizado para iniciar sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite reutilizar las reglas existentes de
 * autenticación sin depender de detalles del BFF.
 *
 * @param identifier - Identificador capturado.
 * @returns Verdadero si el formato es válido.
 */
export type LoginIdentifierValidator = (identifier: string) => boolean;
