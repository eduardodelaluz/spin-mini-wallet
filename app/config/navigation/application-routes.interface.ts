/**
 * Define las rutas principales de navegación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Centraliza las rutas funcionales de la aplicación
 * para evitar inconsistencias durante la navegación.
 */
export interface ApplicationRoutes {
  /**
   * Ruta principal de la aplicación.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly root: string;

  /**
   * Ruta de inicio de sesión.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly login: string;

  /**
   * Ruta principal del usuario autenticado.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly home: string;

  /**
   * Ruta principal del módulo de transacciones.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly transactions: string;

  /**
   * Ruta para iniciar una nueva transacción.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly newTransaction: string;

  /**
   * Ruta de revisión de una transacción.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly reviewTransaction: string;
}
