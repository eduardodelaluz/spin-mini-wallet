import type { ComponentPropsWithRef, ReactNode } from 'react';

import type { ComponentSize } from '@shared/presentation/design-system/contracts/component-size.type';
import type { ButtonVariant } from './button-variant.type';

/**
 * Contrato de propiedades del componente Button.
 *
 * @remarks
 * Extiende las propiedades nativas del elemento button,
 * conservando eventos, atributos ARIA y referencias.
 */
export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /**
   * Variante visual del botón.
   *
   * @remarks
   * Tipo: `ButtonVariant`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly variant?: ButtonVariant;

  /**
   * Tamaño visual del botón.
   *
   * @remarks
   * Tipo: `ComponentSize`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly size?: ComponentSize;

  /**
   * Determina si existe una operación en progreso.
   *
   * @remarks
   * Tipo: `boolean`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly loading?: boolean;

  /**
   * Texto mostrado durante una operación.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly loadingLabel?: string;

  /**
   * Determina si ocupa todo el ancho disponible.
   *
   * @remarks
   * Tipo: `boolean`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly fullWidth?: boolean;

  /**
   * Contenido visual anterior al texto.
   *
   * @remarks
   * Tipo: `ReactNode`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly startIcon?: ReactNode;

  /**
   * Contenido visual posterior al texto.
   *
   * @remarks
   * Tipo: `ReactNode`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly endIcon?: ReactNode;
}
