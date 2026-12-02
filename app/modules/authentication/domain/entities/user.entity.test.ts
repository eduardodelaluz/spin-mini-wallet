import { describe, expect, it } from 'vitest';

import { User } from './user.entity';
import { unwrapResult } from '@tests/helpers/unwrap-result';

describe('Entidad User', (): void => {
  it('debe crear un usuario válido', (): void => {
    const user: User = unwrapResult(
      User.create({
        id: 'user-001',
        name: 'Usuario de prueba',
      })
    );

    expect(user.id).toBe('user-001');
    expect(user.name).toBe('Usuario de prueba');
    expect(Object.isFrozen(user)).toBe(true);
  });

  it('debe normalizar espacios externos', (): void => {
    const user: User = unwrapResult(
      User.create({
        id: ' user-001 ',
        name: ' Usuario ',
      })
    );

    expect(user.id).toBe('user-001');
    expect(user.name).toBe('Usuario');
  });

  it.each([
    { id: '', name: 'Usuario' },
    { id: 'user-001', name: '' },
    { id: ' ', name: ' ' },
  ])('debe rechazar información incompleta', (props: User): void => {
    expect(User.create(props).ok).toBe(false);
  });
});
