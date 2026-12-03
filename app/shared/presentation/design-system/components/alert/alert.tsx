import type { ReactElement } from 'react';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import { ALERT_ICONS } from './alert-icons.constant';
import type { AlertProps } from './alert-props.interface';
import { ALERT_VARIANTS } from './alert-variants.constant';

/**
 * Comunica información, advertencias y errores.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Los errores utilizan una región de alerta.
 * Los demás mensajes utilizan una región de estado.
 *
 * @param props - Configuración del mensaje.
 * @returns Mensaje visual accesible.
 */
export function Alert({
  variant = 'info',
  title,
  children,
  action,
  className,
}: AlertProps): ReactElement {
  const Icon: LucideIcon = ALERT_ICONS[variant];

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={cn(ALERT_VARIANTS({ variant }), className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />

      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 text-sm">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
