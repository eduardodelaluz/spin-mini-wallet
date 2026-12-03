'use client';

import type { ReactElement } from 'react';

import { LogoutButton } from '@modules/authentication/presentation/logout/components/logout-button/logout-button';
import { logout } from './logout';

/**
 * Compone el control de cierre de sesión con
 * su implementación HTTP.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Establece una frontera cliente para conectar
 * las dependencias funcionales del componente.
 *
 * Evita transferir funciones no serializables
 * desde componentes del servidor.
 *
 * @returns Control funcional de cierre de sesión.
 */
export function LogoutControl(): ReactElement {
  return <LogoutButton action={logout} />;
}
