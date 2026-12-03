import type { ComponentPropsWithRef } from 'react';

import type { FeedbackVariant } from '@shared/presentation/design-system/contracts/feedback-variant.type';

/**
 * Propiedades de una etiqueta semántica.
 */
export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /**
   * Variante semántica de la etiqueta.
   *
   * @remarks
   * Tipo: `FeedbackVariant`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly variant?: FeedbackVariant;
}
