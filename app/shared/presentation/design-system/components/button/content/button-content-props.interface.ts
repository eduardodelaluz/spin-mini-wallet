import type { ButtonProps } from '../button-props.interface';

/**
 * Define las propiedades internas del contenido
 * visual de un botón.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza los tipos del contrato ButtonProps y
 * admite la transferencia explícita de propiedades
 * opcionales desde el componente principal.
 */
export interface ButtonContentProps {
  /**
   * Indica si existe una operación en progreso.
   *
   * @remarks
   * Tipo: `boolean`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly loading: boolean;

  /**
   * Texto alternativo durante una operación.
   *
   * @remarks
   * Tipo: `ButtonProps['loadingLabel']`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly loadingLabel?: ButtonProps['loadingLabel'];

  /**
   * Icono ubicado antes del contenido.
   *
   * @remarks
   * Tipo: `ButtonProps['startIcon']`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly startIcon?: ButtonProps['startIcon'];

  /**
   * Icono ubicado después del contenido.
   *
   * @remarks
   * Tipo: `ButtonProps['endIcon']`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly endIcon?: ButtonProps['endIcon'];

  /**
   * Contenido principal del botón.
   *
   * @remarks
   * Tipo: `ButtonProps['children']`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly children?: ButtonProps['children'];
}
