import { cva } from 'class-variance-authority';

/**
 * Variantes visuales del indicador de carga.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La animación respeta la preferencia de movimiento
 * reducido configurada por el usuario.
 */
export const SPINNER_VARIANTS = cva(
  'inline-block shrink-0 animate-spin motion-reduce:animate-none',
  {
    variants: {
      size: {
        sm: 'size-4',
        md: 'size-5',
        lg: 'size-8',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);
