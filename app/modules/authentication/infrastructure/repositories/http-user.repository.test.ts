import { describe, expect, it } from 'vitest';

import { createHttpReadFixture } from '@tests/helpers/create-http-read-fixture';
import { HttpError } from '@shared/infrastructure/http/errors/http-error';
import { UserMapper } from '../mappers/user.mapper';
import { HttpUserRepository } from './http-user.repository';

const user = {
  id: 'user-001',
  name: 'Usuario de prueba',
  email: 'prueba@example.test',
  phone: '5555551111',
};

describe('HttpUserRepository', () => {
  it('recupera al titular solicitado por identificador', async () => {
    const { client, get } = createHttpReadFixture(user);
    const repository = new HttpUserRepository(client, new UserMapper());

    await expect(repository.findById(user.id)).resolves.toMatchObject({
      id: user.id,
      name: user.name,
    });
    expect(get).toHaveBeenCalledWith('/users/user-001');
    await expect(repository.findById('user-other')).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('devuelve null cuando la persistencia informa que el usuario no existe', async () => {
    const { client, get } = createHttpReadFixture(null);
    get.mockRejectedValue(new HttpError('HTTP_NOT_FOUND', 'Error de prueba', 'cert-078', 404));
    const repository = new HttpUserRepository(client, new UserMapper());

    await expect(repository.findById(user.id)).resolves.toBeNull();
  });

  it.each([
    [user.email, { email: user.email }],
    [user.phone, { phone: user.phone }],
  ])('usa el filtro correspondiente para %s', async (identifier, params) => {
    const { client, get } = createHttpReadFixture([user]);
    const repository = new HttpUserRepository(client, new UserMapper());

    await expect(repository.findByIdentifier(identifier)).resolves.toMatchObject({
      id: user.id,
      name: user.name,
    });
    expect(get).toHaveBeenCalledWith('/users', { params });
  });

  it.each([[user, user], [{ ...user, email: 'ajeno@example.test' }]])(
    'rechaza resultados ambiguos o ajenos',
    async (...users) => {
      const { client } = createHttpReadFixture(users);
      const repository = new HttpUserRepository(client, new UserMapper());

      await expect(repository.findByIdentifier(user.email)).rejects.toMatchObject({
        code: 'INVALID_RESPONSE',
      });
    }
  );
});
