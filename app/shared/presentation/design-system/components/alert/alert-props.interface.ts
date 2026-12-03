import type { ReactNode } from 'react';

import type { FeedbackVariant } from '@shared/presentation/design-system/contracts/feedback-variant.type';

/**
 * Propiedades de un mensaje de retroalimentación.
 */
export interface AlertProps {
  /**
   * Variante semántica del mensaje.
   *
   * @remarks
   * Tipo: `FeedbackVariant`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly variant?: FeedbackVariant;

  /**
   * Encabezado visible del mensaje.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly title: string;

  /**
   * Contenido complementario del mensaje.
   *
   * @remarks
   * Tipo: `ReactNode`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly children?: ReactNode;

  /**
   * Acción opcional de recuperación.
   *
   * @remarks
   * Tipo: `ReactNode`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly action?: ReactNode;

  /**
   * Clases CSS adicionales.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly className?: string;
}
