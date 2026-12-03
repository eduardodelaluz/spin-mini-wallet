import { useId } from 'react';
import type { ReactElement } from 'react';

import { cn } from '@shared/presentation/design-system/utilities/cn';
import type { InputProps } from './input-props.interface';

/**
 * Campo de entrada reutilizable y accesible.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Relaciona automáticamente la etiqueta, descripción
 * y mensajes de error mediante identificadores ARIA.
 *
 * No implementa reglas de negocio ni validaciones
 * específicas de los módulos.
 *
 * @param props - Configuración visual y nativa.
 * @returns Campo de entrada con información accesible.
 */
export function Input({
  id,
  label,
  hint,
  error,
  className,
  containerClassName,
  required,
  'aria-describedby': externalDescription,
  'aria-invalid': externalInvalid,
  ...nativeProps
}: InputProps): ReactElement {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [externalDescription, hint ? hintId : undefined, error ? errorId : undefined]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}

        {required && (
          <span aria-hidden="true" className="ml-1 text-danger">
            *
          </span>
        )}
      </label>

      <input
        {...nativeProps}
        id={inputId}
        required={required}
        aria-invalid={error ? true : externalInvalid}
        aria-describedby={describedBy || undefined}
        className={cn(
          'min-h-11 w-full rounded-control border',
          'border-control-border bg-surface px-3 py-2',
          'text-base text-foreground',
          'placeholder:text-muted',
          'disabled:cursor-not-allowed disabled:bg-disabled',
          error && 'border-danger',
          className
        )}
      />

      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
