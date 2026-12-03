'use client';

import type { ReactElement } from 'react';

import { logout } from '@composition/authentication/logout';
import { LogoutButton } from '@modules/authentication/presentation/logout/components/logout-button/logout-button';

/**
 * Conecta el botón con la acción de cierre de sesión.
 *
 * @returns Control de cierre de sesión.
 */
export function SessionControls(): ReactElement {
  return <LogoutButton action={logout} />;
}
