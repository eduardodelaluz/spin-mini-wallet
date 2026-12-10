import { expect, it } from 'vitest';

import { InMemoryUncertainOperations } from './in-memory-uncertain-operations';

it('aísla propietarios y conserva una reserva posterior al resolver una clave antigua', () => {
  const operations = new InMemoryUncertainOperations();
  expect(operations.find('user-001')).toBeNull();
  operations.register('user-001', 'previous');
  operations.register('user-001', 'current');
  operations.register('user-002', 'other');
  operations.resolve('user-001', 'previous');
  expect(operations.find('user-001')).toBe('current');
  operations.resolve('user-001', 'current');
  expect(operations.find('user-001')).toBeNull();
  expect(operations.find('user-002')).toBe('other');
  expect(new InMemoryUncertainOperations().find('user-002')).toBeNull();
});
