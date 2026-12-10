import { describe, expect, it, vi } from 'vitest';

import { getBrowserHttpConfig } from '@config/http/get-browser-http-config';
import { createAxiosInstance } from '@shared/infrastructure/http/factories/create-axios-instance';
import { getBrowserHttpClient } from './get-browser-http-client';
import { getServerHttpClient } from './get-server-http-client';

vi.mock('server-only', () => ({}));
vi.mock('@shared/infrastructure/http/factories/create-axios-instance', { spy: true });

describe('Composición del cliente HTTP', () => {
  it('rechaza obtener el cliente del navegador sin un contexto browser', () => {
    expect(() => getBrowserHttpClient()).toThrow(/servidor/);
    expect(createAxiosInstance).not.toHaveBeenCalled();
  });

  it('reutiliza el cliente de mismo origen del navegador', () => {
    vi.stubGlobal('window', {});
    try {
      const client = getBrowserHttpClient();
      expect(getBrowserHttpClient()).toBe(client);
      expect(createAxiosInstance).toHaveBeenCalledExactlyOnceWith(getBrowserHttpConfig(), false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reutiliza el cliente privado con la URL de persistencia configurada', () => {
    const baseUrl = 'http://127.0.0.1:4100';
    vi.stubEnv('MOCK_API_BASE_URL', baseUrl);
    const client = getServerHttpClient();
    expect(getServerHttpClient()).toBe(client);
    expect(createAxiosInstance).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ baseUrl }),
      true
    );
  });
});
