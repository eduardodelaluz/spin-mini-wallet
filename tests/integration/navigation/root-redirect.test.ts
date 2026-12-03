import { describe, expect, it } from 'vitest';

import nextConfig from '../../../next.config';

describe('Punto de entrada de Mini Wallet', (): void => {
  it('debe redirigir temporalmente al inicio de sesión', async (): Promise<void> => {
    const redirects = await nextConfig.redirects?.();

    expect(redirects).toEqual(
      expect.arrayContaining([{ source: '/', destination: '/login', permanent: false }])
    );
  });
});
