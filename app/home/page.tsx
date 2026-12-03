import { redirect } from 'next/navigation';
import { Suspense, type ReactElement } from 'react';

import { getPageSession } from '@composition/security/get-page-session';
import { SessionControls } from './session-controls';

/**
 * Muestra el inicio únicamente con una sesión válida.
 *
 * @returns Contenido de la página tras comprobar la sesión.
 */
async function HomeContent(): Promise<ReactElement> {
  if (!(await getPageSession())) {
    redirect('/login');
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">Mini Wallet</h1>
      <SessionControls />
    </main>
  );
}

/**
 * Renderiza la página privada de inicio.
 *
 * @returns Página que comprueba la sesión de la petición.
 */
export default function HomePage(): ReactElement {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
