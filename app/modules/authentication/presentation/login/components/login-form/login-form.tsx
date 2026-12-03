'use client';

import type { ReactElement } from 'react';

import { Button } from '@shared/presentation/design-system/components/button/button';
import { useLoginForm } from '../../hooks/use-login-form';
import { LOGIN_ERROR_MESSAGE } from '../../login-error-message.constant';
import type { LoginFormProps } from './login-form-props.interface';

/**
 * Renderiza el formulario de inicio de sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Delega la validación y la autenticación al
 * controlador del formulario.
 *
 * Presenta errores accesibles y deshabilita
 * la interacción durante el envío.
 *
 * @param props - Dependencias del formulario.
 * @returns Formulario de autenticación.
 */
export function LoginForm({ action, validateIdentifier }: LoginFormProps): ReactElement {
  const { form, isPending, hasError, onSubmit } = useLoginForm(action, validateIdentifier);

  const identifierError: string | undefined = form.formState.errors.identifier?.message;

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="login-identifier" className="text-sm font-medium text-foreground">
          Correo electrónico o teléfono
        </label>

        <input
          {...form.register('identifier')}
          id="login-identifier"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          readOnly={isPending}
          aria-invalid={Boolean(identifierError)}
          aria-describedby="login-identifier-help login-identifier-error"
          className="w-full rounded-lg border border-border bg-surface px-3 py-3 text-foreground"
        />

        <p id="login-identifier-help" className="text-sm text-muted">
          También puedes ingresar tu teléfono de 10 dígitos.
        </p>

        <p id="login-identifier-error" aria-live="polite" className="text-sm text-red-700">
          {identifierError}
        </p>
      </div>

      {hasError && (
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {LOGIN_ERROR_MESSAGE}
        </p>
      )}

      <Button type="submit" fullWidth loading={isPending} loadingLabel="Iniciando sesión...">
        Continuar
      </Button>
    </form>
  );
}
