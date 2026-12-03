import { describe, expect, it, vi } from 'vitest';

import type { SessionConfig } from '@config/security/session-config.interface';
import { SignedSessionService } from './signed-session.service';
import type { Session } from '@modules/authentication/application/session/contracts/session.interface';

vi.mock('server-only', () => ({}));

describe('Servicio de sesiones firmadas', (): void => {
  const config: SessionConfig = {
    origin: 'http://localhost:3000',
    secret: 'a'.repeat(43),
    ttlSeconds: 3600,
    secureCookie: false,
  };

  it('debe generar y verificar una sesión', async (): Promise<void> => {
    const service = new SignedSessionService(config);
    const token = await service.create('user-001');
    const session: Session | null = await service.verify(token);

    expect(session).toMatchObject({
      userId: 'user-001',
    });
    expect(session?.expiresAt).toBeGreaterThan(session?.issuedAt ?? 0);
  });

  it('debe rechazar tokens modificados', async (): Promise<void> => {
    const service = new SignedSessionService(config);
    const token = await service.create('user-001');
    const [header, payload, signature] = token.split('.');
    const modifiedSignature = `${signature?.startsWith('a') ? 'b' : 'a'}${signature?.slice(1)}`;
    const modified = `${header}.${payload}.${modifiedSignature}`;

    expect(await service.verify(modified)).toBeNull();
  });

  it('debe rechazar firmas de otro servicio', async (): Promise<void> => {
    const first = new SignedSessionService(config);
    const second = new SignedSessionService({
      ...config,
      secret: 'b'.repeat(43),
    });
    const token = await first.create('user-001');

    expect(await second.verify(token)).toBeNull();
  });

  it('debe rechazar tokens inválidos', async (): Promise<void> => {
    const service = new SignedSessionService(config);

    expect(await service.verify('invalid-token')).toBeNull();
  });

  it('debe rechazar sesiones expiradas', async (): Promise<void> => {
    vi.useFakeTimers({
      toFake: ['Date'],
    });

    try {
      const service = new SignedSessionService(config);
      const token = await service.create('user-001');

      vi.setSystemTime(new Date(Date.now() + 3601000));

      expect(await service.verify(token)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
