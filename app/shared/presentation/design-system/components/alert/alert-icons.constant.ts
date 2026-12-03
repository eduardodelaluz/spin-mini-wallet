import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import type { FeedbackVariant } from '@shared/presentation/design-system/contracts/feedback-variant.type';

/**
 * Iconos asociados a cada variante semántica.
 *
 * @remarks
 * Tipo: `Readonly<Record<FeedbackVariant, LucideIcon>>`.
 * Acceso: público mediante exportación del módulo.
 * Mutabilidad: solo lectura.
 */
export const ALERT_ICONS: Readonly<Record<FeedbackVariant, LucideIcon>> = Object.freeze({
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  info: Info,
});
