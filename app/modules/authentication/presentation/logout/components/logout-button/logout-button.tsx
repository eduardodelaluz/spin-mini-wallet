'use client';

import { LogOut } from 'lucide-react';
import type { ReactElement } from 'react';

import { Button } from '@shared/presentation/design-system/components/button/button';
import { useLogout } from '../../hooks/use-logout';
import type { LogoutButtonProps } from './logout-button-props.interface';
import type { UseMutationResult } from '@tanstack/react-query';

/**
 * Renderiza la acción de cierre de sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Delega la operación al hook useLogout.
 *
 * Deshabilita la interacción durante la solicitud
 * y presenta un mensaje seguro cuando ocurre
 * un error de comunicación.
 *
 * @param props - Dependencias del componente.
 * @returns Control accesible de cierre de sesión.
 */
export function LogoutButton({ action }: LogoutButtonProps): ReactElement {
  const mutation: UseMutationResult<void, Error, void> = useLogout(action);

  /**
   * Solicita el cierre de sesión.
   *
   * @remarks
   * Acceso: privado al ámbito del componente.
   */
  function handleLogout(): void {
    if (mutation.isPending) {
      return;
    }

    mutation.mutate();
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        loading={mutation.isPending}
        loadingLabel="Cerrando sesión..."
        startIcon={<LogOut size={18} />}
        onClick={handleLogout}
      >
        Cerrar sesión
      </Button>

      {mutation.isError && (
        <p role="alert" className="text-sm text-red-700">
          No fue posible cerrar la sesión. Intenta nuevamente.
        </p>
      )}
    </div>
  );
}
