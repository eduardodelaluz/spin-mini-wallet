import { describe, expect, it } from 'vitest';

import { getBrowserHttpConfig } from './get-browser-http-config';
import type { HttpConfig } from '@config/http/contracts/http-config.interface';

describe('Configuración HTTP del navegador', (): void => {
  it('debe utilizar el BFF del mismo origen', (): void => {
    const config: HttpConfig = getBrowserHttpConfig();

    expect(config.baseUrl).toBe('/api/v1');
  });

  it('debe deshabilitar los reintentos automáticos', (): void => {
    const config: HttpConfig = getBrowserHttpConfig();

    expect(config.maxRetries).toBe(0);
  });

  it('debe establecer un timeout válido', (): void => {
    const config: HttpConfig = getBrowserHttpConfig();

    expect(config.timeoutMs).toBeGreaterThan(0);
  });

  it('debe proteger la configuración', (): void => {
    expect(Object.isFrozen(getBrowserHttpConfig())).toBe(true);
  });
});
