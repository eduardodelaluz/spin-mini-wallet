import { describe, expect, it } from 'vitest';

import { createNewTransactionSchema } from './create-new-transaction-schema';
import type { ObjectSchema, ValidationResult } from 'joi';
import type { NewTransactionFormValues } from '../contracts/new-transaction-form-values.interface';

describe('createNewTransactionSchema', (): void => {
  const schema: ObjectSchema<NewTransactionFormValues> = createNewTransactionSchema();

  it.each(['1', '100', '100.5', '100.50', '0.01'])(
    'debe aceptar el formato monetario %s',
    (amount: string): void => {
      const result: ValidationResult<NewTransactionFormValues> = schema.validate({
        amount,
        recipientId: 'contact-001',
      });

      expect(result.error).toBeUndefined();
    }
  );

  it.each(['', '-100', '100.555', '100,50', '1e3', 'abc', '100.'])(
    'debe rechazar el formato inválido %s',
    (amount: string): void => {
      const result: ValidationResult<NewTransactionFormValues> = schema.validate({
        amount,
        recipientId: 'contact-001',
      });

      expect(result.error).toBeDefined();
    }
  );

  it('debe requerir un destinatario', (): void => {
    const result: ValidationResult<NewTransactionFormValues> = schema.validate({
      amount: '100',
      recipientId: '',
    });

    expect(result.error).toBeDefined();
  });

  it('debe rechazar propiedades desconocidas', (): void => {
    const result: ValidationResult<NewTransactionFormValues> = schema.validate({
      amount: '100',
      recipientId: 'contact-001',
      userId: 'user-002',
    });

    expect(result.error).toBeDefined();
  });

  it('debe normalizar espacios externos', (): void => {
    const result: ValidationResult<NewTransactionFormValues> = schema.validate({
      amount: ' 100.50 ',
      recipientId: ' contact-001 ',
    });

    expect(result.value).toEqual({
      amount: '100.50',
      recipientId: 'contact-001',
    });
  });

  it('debe delegar la validación del monto cero al dominio', (): void => {
    const result: ValidationResult<NewTransactionFormValues> = schema.validate({
      amount: '0.00',
      recipientId: 'contact-001',
    });

    expect(result.error).toBeUndefined();
  });
});
