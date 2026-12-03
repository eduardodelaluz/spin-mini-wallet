import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { proxy } from '@/proxy';
import { getSessionConfig } from '@config/security/get-session-config';
import { getSessionCookieName } from '@shared/presentation/http/security/get-session-cookie-name';

vi.mock('server-only', () => ({}));

describe('Proxy de navegación', (): void => {
  let cookieName: string;

  beforeEach((): void => {
    vi.stubEnv('APP_ORIGIN', 'http://localhost:3000');
    vi.stubEnv('SESSION_SECRET', 'test-only-'.repeat(5));
    vi.stubEnv('SESSION_COOKIE_SECURE', 'false');

    const { secureCookie } = getSessionConfig();
    cookieName = getSessionCookieName(secureCookie);
  });

  it('debe redirigir al login cuando no existe cookie', (): void => {
    const request = new NextRequest('http://localhost:3000/home');
    const response: NextResponse<unknown> = proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3000/login');
  });

  it('debe permitir que el servidor valide una cookie existente', (): void => {
    const request = new NextRequest('http://localhost:3000/home', {
      headers: {
        cookie: `${cookieName}=mock-token`,
      },
    });
    const response: NextResponse<unknown> = proxy(request);

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('debe rechazar el acceso preliminar con una cookie vacía', (): void => {
    const request = new NextRequest('http://localhost:3000/home', {
      headers: {
        cookie: `${cookieName}=`,
      },
    });
    const response: NextResponse<unknown> = proxy(request);

    expect(response.status).toBe(307);
  });

  it('no debe redirigir desde login con una cookie inválida', (): void => {
    const request = new NextRequest('http://localhost:3000/login', {
      headers: {
        cookie: `${cookieName}=invalid-token`,
      },
    });
    const response: NextResponse<unknown> = proxy(request);

    expect(response.headers.get('location')).toBeNull();
  });
});
