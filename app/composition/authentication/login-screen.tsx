'use client';

import type { ReactElement } from 'react';

import { LoginView } from '@modules/authentication/presentation/login/components/login-view/login-view';
import { login } from './login';
import { isValidLoginIdentifier } from '@modules/authentication/application/login/is-valid-login-identifier';

// Agregar aquí la importación real de
// isValidLoginIdentifier existente en el proyecto.

/**
 * Conecta la pantalla de autenticación con
 * sus dependencias funcionales.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Establece la frontera cliente y evita transferir
 * funciones no serializables desde el servidor.
 *
 * @returns Pantalla funcional de autenticación.
 */
export function LoginScreen(): ReactElement {
  return <LoginView action={login} validateIdentifier={isValidLoginIdentifier} />;
}
