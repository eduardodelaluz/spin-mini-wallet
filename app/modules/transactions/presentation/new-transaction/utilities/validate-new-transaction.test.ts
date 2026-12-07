import { describe, expect, it } from 'vitest';

import { validateNewTransaction } from './validate-new-transaction';

describe('validateNewTransaction', (): void => {
  it('debe aceptar una transferencia válida', (): void => {
    expect(validateNewTransaction(10000, 500000, 'contact-001')).toBeNull();
  });

  it('debe permitir utilizar todo el saldo disponible', (): void => {
    expect(validateNewTransaction(500000, 500000, 'contact-001')).toBeNull();
  });

  it.each([0, -100])('debe rechazar el importe %s', (amountInCents: number): void => {
    expect(validateNewTransaction(amountInCents, 500000, 'contact-001')).toBe(
      'El importe debe ser mayor que cero.'
    );
  });

  it('debe rechazar fondos insuficientes', (): void => {
    expect(validateNewTransaction(500001, 500000, 'contact-001')).toBe(
      'El importe supera tu saldo disponible.'
    );
  });

  it('debe requerir un destinatario', (): void => {
    expect(validateNewTransaction(10000, 500000, '')).toBe('Selecciona un destinatario.');
  });

  it('debe manejar un saldo inválido', (): void => {
    expect(validateNewTransaction(10000, -1, 'contact-001')).toBe(
      'No fue posible validar el saldo disponible.'
    );
  });
});
