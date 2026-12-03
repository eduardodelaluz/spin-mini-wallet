import type { ReactElement } from 'react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import type { ButtonProps } from './button-props.interface';
import { BUTTON_VARIANTS } from './button-variants.constant';
import { ButtonContent } from './content/button-content';

/**
 * Botón reutilizable del Design System.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Centraliza la configuración visual, los atributos
 * nativos y el estado de interacción del botón.
 *
 * Delega el renderizado de su contenido interno
 * al componente ButtonContent.
 *
 * Deshabilita la interacción mientras existe una
 * operación en progreso para reducir acciones repetidas.
 *
 * El tipo predeterminado es button para evitar envíos
 * accidentales de formularios.
 *
 * Los atributos controlados por el componente tienen
 * prioridad sobre las propiedades nativas recibidas.
 *
 * @param props - Propiedades visuales y nativas.
 * @returns Elemento de interacción accesible.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingLabel,
  fullWidth = false,
  disabled = false,
  type = 'button',
  startIcon,
  endIcon,
  className,
  children,
  ...nativeProps
}: ButtonProps): ReactElement {
  const isDisabled = disabled || loading;

  return (
    <button
      {...nativeProps}
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={cn(
        BUTTON_VARIANTS({
          variant,
          size,
          fullWidth,
        }),
        className
      )}
    >
      <ButtonContent
        loading={loading}
        loadingLabel={loadingLabel}
        startIcon={startIcon}
        endIcon={endIcon}
      >
        {children}
      </ButtonContent>
    </button>
  );
}
