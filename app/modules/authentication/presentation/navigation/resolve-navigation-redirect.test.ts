import { describe, expect, it } from 'vitest';

import { resolveNavigationRedirect } from './resolve-navigation-redirect';

describe('resolveNavigationRedirect', (): void => {
  it.each(['/home', '/transactions/new', '/transactions/review'])(
    'debe redirigir %s cuando no existe cookie',
    (pathname: string): void => {
      expect(resolveNavigationRedirect(pathname, false)).toBe('/login');
    }
  );

  it.each(['/home', '/transactions/new', '/transactions/review'])(
    'debe permitir la validación posterior de %s',
    (pathname: string): void => {
      expect(resolveNavigationRedirect(pathname, true)).toBeNull();
    }
  );

  it('debe permitir acceder al login sin cookie', (): void => {
    expect(resolveNavigationRedirect('/login', false)).toBeNull();
  });

  it('no debe redirigir desde login por la sola presencia de una cookie', (): void => {
    expect(resolveNavigationRedirect('/login', true)).toBeNull();
  });

  it('debe permitir consultar el catálogo del Design System', (): void => {
    expect(resolveNavigationRedirect('/design-system', false)).toBeNull();
  });

  it('no debe intervenir en la navegación de la API', (): void => {
    expect(resolveNavigationRedirect('/api/v1/wallet', false)).toBeNull();
  });
});
