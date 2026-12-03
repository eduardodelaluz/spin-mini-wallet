import type { ReactElement } from 'react';
import { redirect } from 'next/navigation';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { getHomeData } from '@composition/home/get-home-data';
import { HomeView } from '@modules/wallet/presentation/home/components/home-view/home-view';
import type { Result } from '@shared/domain/result/result.type';
import type { HomeViewModel } from '@modules/wallet/presentation/home/contracts/home-view-model.interface';
import type { OperationError } from '@shared/application/types/operation-error.type';
import { getPageSession } from '@composition/security/get-page-session';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';

// Importar aquí la función existente
// de verificación efectiva de sesión.

/**
 * Construye la página principal de Wallet.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Verifica la sesión antes de recuperar
 * información financiera.
 *
 * Ejecuta los casos de uso en el servidor
 * y entrega modelos serializables a la vista.
 *
 * @returns Página principal del usuario.
 */
export default async function HomePage(): Promise<ReactElement> {
  const session: Session | null = await getPageSession();

  if (!session) {
    redirect(APPLICATION_ROUTES.login);
  }

  const result: Result<HomeViewModel, OperationError> = await getHomeData(session.userId);

  if (!result.ok) {
    if (result.error.code === 'UNAUTHORIZED') {
      redirect(APPLICATION_ROUTES.login);
    }

    throw new Error('No fue posible recuperar la información de Home.');
  }

  return <HomeView {...result.value} />;
}
