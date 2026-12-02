import { describe, expect, it, vi } from 'vitest';

import { getServerHttpConfig } from './get-server-http-config';
import type { HttpConfig } from '@config/http/contracts/http-config.interface';

vi.mock('server-only', () => ({}));

describe('Configuración HTTP del servidor', (): void => {
  it('debe utilizar los valores predeterminados', (): void => {
    const config: HttpConfig = getServerHttpConfig({} as NodeJS.ProcessEnv);

    expect(config.baseUrl).toBe('http://127.0.0.1:4000');
    expect(config.timeoutMs).toBe(5000);
    expect(config.maxRetries).toBe(2);
  });

  it('debe convertir variables numéricas', (): void => {
    const config: HttpConfig = getServerHttpConfig({
      HTTP_TIMEOUT_MS: '3000',
      HTTP_MAX_RETRIES: '1',
    } as unknown as NodeJS.ProcessEnv);

    expect(config.timeoutMs).toBe(3000);
    expect(config.maxRetries).toBe(1);
  });

  it('debe permitir deshabilitar los reintentos', (): void => {
    const config: HttpConfig = getServerHttpConfig({
      HTTP_MAX_RETRIES: '0',
    } as unknown as NodeJS.ProcessEnv);

    expect(config.maxRetries).toBe(0);
  });

  it('debe rechazar un timeout inválido', (): void => {
    expect((): void => {
      getServerHttpConfig({
        HTTP_TIMEOUT_MS: 'invalid',
      } as unknown as NodeJS.ProcessEnv);
    }).toThrow('Configuración HTTP inválida');
  });

  it('debe rechazar reintentos negativos', (): void => {
    expect((): void => {
      getServerHttpConfig({
        HTTP_MAX_RETRIES: '-1',
      } as unknown as NodeJS.ProcessEnv);
    }).toThrow();
  });

  it('debe rechazar una URL inválida', (): void => {
    expect((): void => {
      getServerHttpConfig({
        MOCK_API_BASE_URL: 'invalid-url',
      } as unknown as NodeJS.ProcessEnv);
    }).toThrow();
  });

  it('debe rechazar protocolos no permitidos', (): void => {
    expect((): void => {
      getServerHttpConfig({
        MOCK_API_BASE_URL: 'file:///tmp/data',
      } as unknown as NodeJS.ProcessEnv);
    }).toThrow();
  });

  it('debe validar el presupuesto de tiempo', (): void => {
    expect((): void => {
      getServerHttpConfig({
        HTTP_TIMEOUT_MS: '5000',
        HTTP_REQUEST_BUDGET_MS: '1000',
      } as unknown as NodeJS.ProcessEnv);
    }).toThrow();
  });

  it('debe convertir la configuración booleana', (): void => {
    const config: HttpConfig = getServerHttpConfig({
      HTTP_LOG_ENABLED: 'true',
    } as unknown as NodeJS.ProcessEnv);

    expect(config.logEnabled).toBe(true);
  });

  it('debe proteger la configuración', (): void => {
    expect(Object.isFrozen(getServerHttpConfig({} as NodeJS.ProcessEnv))).toBe(true);
  });
});
