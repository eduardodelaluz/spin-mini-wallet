/**
 * Representa los valores capturados en el formulario
 * de inicio de sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Este contrato pertenece exclusivamente a la capa
 * de presentación.
 *
 * No representa una entidad del dominio ni contiene
 * información de la sesión autenticada.
 */
export interface LoginFormValues {
  /**
   * Correo electrónico o número telefónico.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: modificable.
   *
   * React Hook Form administra el valor durante
   * la captura y validación del formulario.
   */
  identifier: string;
}
