import { describe, expect, it } from 'vitest';

import { GET } from '@/app/api/v1/health/route';

describe('Endpoint de salud', (): void => {
  it('debe responder con un estado HTTP 200', (): void => {
    const response = GET();

    expect(response.status).toBe(200);
  });

  it('debe devolver el estado operativo en JSON', async (): Promise<void> => {
    const response: Response = GET();
    const body: unknown = await response.json();

    expect(body).toEqual({ status: 'ok' });
  });

  it('debe impedir el almacenamiento en caché', (): void => {
    const response: Response = GET();

    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });
});
