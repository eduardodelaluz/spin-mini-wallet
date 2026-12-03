import { describe, expect, it, type Mock, vi } from 'vitest';
import type { ObjectSchema, ValidationResult } from 'joi';

import { createLoginFormSchema } from './create-login-form-schema';
import type { LoginFormValues } from '@modules/authentication/presentation/login/contracts/login-form-values.interface';

describe('createLoginFormSchema', (): void => {
  it('debe rechazar un identificador vacío', (): void => {
    const schema: ObjectSchema<LoginFormValues> = createLoginFormSchema(
      vi.fn().mockReturnValue(true)
    );
    const result: ValidationResult<LoginFormValues> = schema.validate({
      identifier: '',
    });

    expect(result.error?.message).toBe('Ingresa tu correo electrónico o teléfono.');
  });

  it('debe rechazar un identificador ausente', (): void => {
    const schema: ObjectSchema<LoginFormValues> = createLoginFormSchema(
      vi.fn().mockReturnValue(true)
    );
    const result: ValidationResult<LoginFormValues> = schema.validate({});

    expect(result.error).toBeDefined();
  });

  it('debe aceptar un identificador válido', (): void => {
    const schema: ObjectSchema<LoginFormValues> = createLoginFormSchema(
      vi.fn().mockReturnValue(true)
    );
    const result: ValidationResult<LoginFormValues> = schema.validate({
      identifier: 'demo@example.com',
    });

    expect(result.error).toBeUndefined();
  });

  it('debe rechazar un identificador inválido', (): void => {
    const schema: ObjectSchema<LoginFormValues> = createLoginFormSchema(
      vi.fn().mockReturnValue(false)
    );
    const result: ValidationResult<LoginFormValues> = schema.validate({
      identifier: 'correo-invalido',
    });

    expect(result.error?.message).toBe(
      'Ingresa un correo electrónico válido o un teléfono de 10 dígitos.'
    );
  });

  it('debe eliminar espacios externos', (): void => {
    const validator: Mock = vi.fn().mockReturnValue(true);
    const schema: ObjectSchema<LoginFormValues> = createLoginFormSchema(validator);
    const result: ValidationResult<LoginFormValues> = schema.validate({
      identifier: '  demo@example.com  ',
    });

    expect(result.error).toBeUndefined();
    expect(validator).toHaveBeenCalledWith('demo@example.com');
  });

  it('debe rechazar propiedades desconocidas', (): void => {
    const schema: ObjectSchema<LoginFormValues> = createLoginFormSchema(
      vi.fn().mockReturnValue(true)
    );
    const result: ValidationResult<LoginFormValues> = schema.validate({
      identifier: 'demo@example.com',
      unexpected: true,
    });

    expect(result.error).toBeDefined();
  });
});
