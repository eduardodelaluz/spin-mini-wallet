import type { ReactNode } from 'react';

/**
 * Propiedades de un estado sin información.
 */
export interface EmptyStateProps {
  /**
   * Encabezado descriptivo.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly title: string;

  /**
   * Explicación del estado vacío.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly description: string;

  /**
   * Icono decorativo opcional.
   *
   * @remarks
   * Tipo: `ReactNode`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly icon?: ReactNode;

  /**
   * Acción opcional disponible para el usuario.
   *
   * @remarks
   * Tipo: `ReactNode`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly action?: ReactNode;
}
