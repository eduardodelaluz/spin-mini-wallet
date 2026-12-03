import type { ComponentPropsWithRef } from 'react';

/**
 * Propiedades de un campo de entrada accesible.
 *
 * @remarks
 * Conserva las propiedades nativas de input para
 * permitir su integración con gestores de formularios.
 */
export interface InputProps extends ComponentPropsWithRef<'input'> {
  /**
   * Etiqueta visible del campo.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly label: string;

  /**
   * Información complementaria del campo.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly hint?: string;

  /**
   * Mensaje asociado a un error de validación.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly error?: string;

  /**
   * Clases adicionales del contenedor.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly containerClassName?: string;
}
