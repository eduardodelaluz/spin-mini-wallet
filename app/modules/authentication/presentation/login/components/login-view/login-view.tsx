import type { ReactElement } from 'react';
import { Wallet } from 'lucide-react';

import { Card } from '@shared/presentation/design-system/components/card/card';
import type { LoginFormProps } from '../login-form/login-form-props.interface';
import { LoginForm } from '../login-form/login-form';

/**
 * Presenta la pantalla de inicio de sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Organiza la identidad visual y el formulario
 * utilizando los componentes del Design System.
 *
 * No administra directamente la sesión ni realiza
 * solicitudes HTTP.
 *
 * @param props - Dependencias del formulario.
 * @returns Vista de autenticación.
 */
export function LoginView(props: LoginFormProps): ReactElement {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-8">
      <Card elevated className="w-full max-w-md space-y-6">
        <header className="flex flex-col items-center gap-3 text-center">
          <div className="rounded-card bg-primary p-4 text-primary-foreground">
            <Wallet size={28} aria-hidden="true" />
          </div>

          <h1 className="text-2xl font-bold text-foreground">Mini Wallet</h1>

          <p className="text-sm text-muted">Tu dinero, en un solo lugar.</p>
        </header>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Iniciar sesión</h2>

          <p className="text-sm text-muted">Ingresa tus datos para acceder a tu cuenta.</p>
        </div>

        <LoginForm {...props} />

        <footer className="text-center text-xs text-muted">Ambiente demostrativo</footer>
      </Card>
    </main>
  );
}
