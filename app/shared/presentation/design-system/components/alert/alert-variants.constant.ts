import { cva } from 'class-variance-authority';

/**
 * Variantes visuales de los mensajes de feedback.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export const ALERT_VARIANTS = cva('flex items-start gap-3 rounded-control border p-4', {
  variants: {
    variant: {
      success: ['border-success bg-success-surface', 'text-success'],
      warning: ['border-warning bg-warning-surface', 'text-warning'],
      danger: ['border-danger bg-danger-surface', 'text-danger'],
      info: ['border-info bg-info-surface', 'text-info'],
    },
  },
  defaultVariants: {
    variant: 'info',
  },
});
