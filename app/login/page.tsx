import { redirect } from 'next/navigation';
import { Suspense, type ReactElement } from 'react';

import { getPageSession } from '@composition/security/get-page-session';
import { LoginScreen } from './login-screen';

/**
 * Muestra el formulario cuando no hay una sesión válida.
 *
 * @returns Contenido de la página tras comprobar la sesión.
 */
async function LoginContent(): Promise<ReactElement> {
  if (await getPageSession()) {
    redirect('/home');
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">Iniciar sesión</h1>
      <LoginScreen />
    </main>
  );
}

/**
 * Renderiza la página de inicio de sesión.
 *
 * @returns Página que comprueba la sesión de la petición.
 */
export default function LoginPage(): ReactElement {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
