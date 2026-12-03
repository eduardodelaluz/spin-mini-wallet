import { cva } from 'class-variance-authority';

/**
 * Catálogo de variantes visuales de Button.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Centraliza los estilos sin incorporar reglas
 * de negocio ni comportamiento financiero.
 */
export const BUTTON_VARIANTS = cva(
  [
    'inline-flex items-center justify-center gap-2',
    'rounded-control border border-transparent',
    'min-h-11 font-semibold',
    'transition-colors duration-150',
    'motion-reduce:transition-none',
    'disabled:bg-disabled',
    'disabled:text-disabled-foreground',
    'disabled:border-transparent',
    'disabled:cursor-not-allowed',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-primary text-primary-foreground',
          'enabled:hover:bg-primary-hover',
          'enabled:active:bg-primary-active',
        ],
        secondary: ['bg-primary-subtle text-primary', 'enabled:hover:bg-primary-subtle/80'],
        outline: ['border-primary bg-transparent text-primary', 'enabled:hover:bg-primary-subtle'],
        ghost: ['bg-transparent text-primary', 'enabled:hover:bg-primary-subtle'],
        danger: ['bg-danger text-danger-foreground', 'enabled:hover:bg-danger-hover'],
      },
      size: {
        sm: 'px-3 py-2 text-sm',
        md: 'px-4 py-2.5 text-base',
        lg: 'min-h-12 px-6 py-3 text-base',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  }
);
