import { describe, expect, it } from 'vitest';

import { assertTrustedOrigin } from './assert-trusted-origin';

describe('Validación de origen HTTP', (): void => {
  const origin = 'http://localhost:3000';

  it('debe aceptar el origen autorizado', (): void => {
    const request = new Request(origin, {
      method: 'POST',
      headers: { Origin: origin },
    });

    expect((): void => assertTrustedOrigin(request, origin)).not.toThrow();
  });

  it.each([
    'https://external.example.com',
    'http://localhost:3001',
    'http://localhost:3000.example.com',
    'null',
  ])('debe rechazar el origen %s', (value): void => {
    const request = new Request(origin, {
      method: 'POST',
      headers: { Origin: value },
    });

    expect((): void => assertTrustedOrigin(request, origin)).toThrow(
      expect.objectContaining({
        code: 'ORIGIN_NOT_ALLOWED',
      })
    );
  });

  it('debe rechazar solicitudes sin Origin', (): void => {
    const request = new Request(origin, {
      method: 'POST',
    });

    expect((): void => assertTrustedOrigin(request, origin)).toThrow(
      expect.objectContaining({
        code: 'ORIGIN_NOT_ALLOWED',
      })
    );
  });
});
