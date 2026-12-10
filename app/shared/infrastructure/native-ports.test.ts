import { afterEach, expect, it, vi } from 'vitest';

import { replaceBrowserLocation } from '@shared/presentation/utilities/replace-browser-location';
import { UuidGenerator } from './identity/uuid-generator';
import { SystemClock } from './time/system-clock';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('devuelve la fecha del sistema y delega la generación a la API nativa', () => {
  const fixed = new Date('2026-01-01T12:00:00.000Z');
  const uuid = '550e8400-e29b-41d4-a716-446655440000';
  vi.useFakeTimers({ now: fixed });
  const generate = vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValueOnce(uuid);
  expect(new SystemClock().now()).toEqual(fixed);
  expect(new UuidGenerator().generate()).toBe(uuid);
  expect(generate).toHaveBeenCalledOnce();
});

it('reemplaza la ubicación del documento al navegar a una ruta interna', () => {
  const replace = vi.fn();
  vi.stubGlobal('window', { location: { replace } });
  replaceBrowserLocation('/login');
  expect(replace).toHaveBeenCalledExactlyOnceWith('/login');
});
