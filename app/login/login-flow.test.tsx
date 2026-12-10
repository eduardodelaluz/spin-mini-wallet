// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getBrowserHttpClient } from '@composition/http/get-browser-http-client';
import { getPageSession } from '@composition/security/get-page-session';
import { LoginScreen as ComposedLogin } from '@composition/authentication/login-screen';
import { replaceBrowserLocation } from '@shared/presentation/utilities/replace-browser-location';
import { createHttpReadFixture } from '@tests/helpers/create-http-read-fixture';
import PrivateLayout from '../(private)/layout';
import LoginPage from './page';

const { redirect, replace } = vi.hoisted(() => ({
  redirect: vi.fn((path: string): never => {
    throw new Error(path);
  }),
  replace: vi.fn(),
}));
vi.mock('next/navigation', () => ({ redirect, useRouter: () => ({ replace }) }));
vi.mock('@composition/http/get-browser-http-client', () => ({ getBrowserHttpClient: vi.fn() }));
vi.mock('@composition/security/get-page-session', () => ({ getPageSession: vi.fn() }));
vi.mock('@shared/presentation/utilities/replace-browser-location', () => ({
  replaceBrowserLocation: vi.fn(),
}));

/**
 * Resuelve el hijo servidor del límite Suspense de la página antes de montarlo en el DOM.
 * @returns Contenido de la ruta después de verificar la sesión.
 */
async function resolveLoginPage(): Promise<ReactElement> {
  const page = LoginPage() as ReactElement<Record<'children', ReactElement>>;
  const renderContent = page.props.children.type as () => Promise<ReactElement>;
  return renderContent();
}

describe('Composición de autenticación', () => {
  it('redirige a Home cuando la sesión ya está activa', async () => {
    vi.mocked(getPageSession).mockResolvedValueOnce({
      id: 'session-001',
      userId: 'user-001',
      issuedAt: 1,
      expiresAt: 2,
    });
    await expect(resolveLoginPage()).rejects.toThrow('/home');
    expect(getBrowserHttpClient).not.toHaveBeenCalled();
  });
  it('muestra el formulario de la ruta Login y delega el envío al BFF', async () => {
    vi.mocked(getPageSession).mockResolvedValueOnce(null);
    const { client } = createHttpReadFixture(null);
    vi.mocked(getBrowserHttpClient).mockReturnValueOnce(client);
    render(
      <QueryClientProvider client={new QueryClient()}>
        {await resolveLoginPage()}
      </QueryClientProvider>
    );
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();

    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), 'prueba@example.test');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    await waitFor(() =>
      expect(client.post).toHaveBeenCalledExactlyOnceWith(
        '/auth/login',
        { identifier: 'prueba@example.test' },
        { skipRetry: true }
      )
    );
    expect(redirect).not.toHaveBeenCalled();
  });

  it('la vista alternativa muestra el formulario y mantiene el error público', async () => {
    const { client } = createHttpReadFixture(null);
    vi.mocked(client.post).mockRejectedValueOnce(new Error('Detalle privado'));
    vi.mocked(getBrowserHttpClient).mockReturnValueOnce(client);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ComposedLogin />
      </QueryClientProvider>
    );
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), 'prueba@example.test');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/No fue posible iniciar sesión/);
    expect(screen.queryByText('Detalle privado')).not.toBeInTheDocument();
  });

  it('el layout privado conserva la navegación y delega el cierre de sesión', async () => {
    const { client } = createHttpReadFixture(null);
    vi.mocked(getBrowserHttpClient).mockReturnValueOnce(client);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <PrivateLayout>
          <main>Contenido privado sintético</main>
        </PrivateLayout>
      </QueryClientProvider>
    );
    expect(screen.getByRole('link', { name: 'Mini Wallet' })).toHaveAttribute('href', '/home');
    expect(screen.getByRole('main')).toHaveTextContent('Contenido privado sintético');
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await waitFor(() => expect(replaceBrowserLocation).toHaveBeenCalledExactlyOnceWith('/login'));
    expect(client.post).toHaveBeenCalledExactlyOnceWith('/auth/logout', {}, { skipRetry: true });
  });
});
