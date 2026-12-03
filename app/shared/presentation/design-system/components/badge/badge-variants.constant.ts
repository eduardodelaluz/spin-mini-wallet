import { cva } from 'class-variance-authority';

/**
 * Variantes semánticas de Badge.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export const BADGE_VARIANTS = cva(
  'inline-flex items-center gap-1 rounded-pill px-3 py-1 text-xs font-semibold',
  {
    variants: {
      variant: {
        success: 'bg-success-surface text-success',
        warning: 'bg-warning-surface text-warning',
        danger: 'bg-danger-surface text-danger',
        info: 'bg-info-surface text-info',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  }
);
