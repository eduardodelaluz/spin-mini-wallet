import { afterEach, expect, it, vi } from 'vitest';

import { getSessionService } from './get-session-service';

vi.mock('server-only', () => ({}));
afterEach(() => vi.useRealTimers());

it('compone un servicio que emite y verifica sesiones con la duración configurada', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-01-01T12:00:00.000Z'));
  vi.stubEnv('APP_ORIGIN', 'http://localhost:3000');
  vi.stubEnv('SESSION_SECRET', 'fixture-only-session-secret-value-001-not-real');
  vi.stubEnv('SESSION_TTL_SECONDS', '600');
  const service = getSessionService();

  const token = await service.create('user-001');
  await expect(service.verify(token)).resolves.toMatchObject({
    userId: 'user-001',
    issuedAt: 1767268800,
    expiresAt: 1767269400,
  });
  vi.setSystemTime(new Date('2026-01-01T12:11:00.000Z'));
  await expect(service.verify(token)).resolves.toBeNull();
});
