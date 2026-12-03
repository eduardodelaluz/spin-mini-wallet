'use client';

import { joiResolver } from '@hookform/resolvers/joi';
import type { SubmitEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import type { UseMutationResult } from '@tanstack/react-query';

import type { LoginAction } from '../contracts/login-action.type';
import type { LoginFormController } from '../contracts/login-form-controller.interface';
import type { LoginFormValues } from '../contracts/login-form-values.interface';
import type { LoginIdentifierValidator } from '../contracts/login-identifier-validator.type';
import { LOGIN_FORM_DEFAULT_VALUES } from '../login-form-default-values.constant';
import { createLoginFormSchema } from '../schemas/create-login-form-schema';
import { useLogin } from './use-login';

/**
 * Administra la captura, validación y envío
 * del formulario de autenticación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Separa la gestión del formulario de su
 * representación visual.
 *
 * La navegación ocurre exclusivamente después
 * de completar satisfactoriamente la autenticación.
 *
 * @param action - Acción de autenticación.
 * @param validateIdentifier - Validador del identificador.
 * @returns Controlador del formulario.
 */
export function useLoginForm(
  action: LoginAction,
  validateIdentifier: LoginIdentifierValidator
): LoginFormController {
  const router: AppRouterInstance = useRouter();
  const mutation: UseMutationResult<void, Error, LoginFormValues> = useLogin(action);
  const form = useForm<LoginFormValues>({
    resolver: joiResolver(createLoginFormSchema(validateIdentifier)),
    defaultValues: LOGIN_FORM_DEFAULT_VALUES,
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  /**
   * Ejecuta la autenticación con datos validados.
   *
   * @remarks
   * Acceso: privado al ámbito del hook.
   *
   * @param values - Valores validados del formulario.
   * @returns Promesa de autenticación.
   */
  async function submit(values: LoginFormValues): Promise<void> {
    if (mutation.isPending) {
      return;
    }

    try {
      await mutation.mutateAsync(values);
    } catch {
      return;
    }

    router.replace('/home');
  }

  /**
   * Gestiona el evento nativo de envío.
   *
   * @remarks
   * Acceso: privado al ámbito del hook.
   *
   * React Hook Form administra la validación antes
   * de ejecutar la acción de autenticación.
   *
   * @param event - Evento de envío del formulario.
   */
  function onSubmit(event: SubmitEvent<HTMLFormElement>): void {
    void form.handleSubmit(submit)(event);
  }

  return {
    form,
    isPending: mutation.isPending || form.formState.isSubmitting,
    hasError: mutation.isError,
    onSubmit,
  };
}
