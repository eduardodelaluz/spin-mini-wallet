'use client';

import type { ReactElement } from 'react';

import { login } from '@composition/authentication/login';
import { isValidLoginIdentifier } from '@modules/authentication/application/login/is-valid-login-identifier';
import { LoginForm } from '@modules/authentication/presentation/login/components/login-form/login-form';

/**
 * Conecta el formulario con la autenticación del navegador.
 *
 * @returns Formulario de inicio de sesión.
 */
export function LoginScreen(): ReactElement {
  return <LoginForm action={login} validateIdentifier={isValidLoginIdentifier} />;
}
