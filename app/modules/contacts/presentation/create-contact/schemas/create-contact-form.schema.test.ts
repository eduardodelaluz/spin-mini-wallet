import { describe, expect, it } from 'vitest';
import type { ValidationResult } from 'joi';

import { CREATE_CONTACT_FORM_SCHEMA } from './create-contact-form.schema';
import type { CreateContactFormValues } from '@modules/contacts/presentation/create-contact/contracts/create-contact-form-values.interface';

describe('CREATE_CONTACT_FORM_SCHEMA', (): void => {
  it('debe aceptar un contacto válido', (): void => {
    const result: ValidationResult<CreateContactFormValues> = CREATE_CONTACT_FORM_SCHEMA.validate({
      name: 'María López',
      reference: 'mock-005',
    });

    expect(result.error).toBeUndefined();
  });

  it('debe eliminar espacios exteriores', (): void => {
    const result: ValidationResult<CreateContactFormValues> = CREATE_CONTACT_FORM_SCHEMA.validate({
      name: ' María López ',
      reference: ' mock-005 ',
    });

    expect(result.value).toEqual({
      name: 'María López',
      reference: 'mock-005',
    });
  });

  it.each(['', ' ', 'A', 'a'.repeat(101)])(
    'debe rechazar nombres inválidos: %s',
    (name: string): void => {
      const result: ValidationResult<CreateContactFormValues> = CREATE_CONTACT_FORM_SCHEMA.validate(
        {
          name,
          reference: 'mock-005',
        }
      );

      expect(result.error).toBeDefined();
    }
  );

  it.each(['', ' ', 'ab', 'a'.repeat(51), 'mock 005', 'mock@005', 'mock/005'])(
    'debe rechazar referencias inválidas: %s',
    (reference: string): void => {
      const result: ValidationResult<CreateContactFormValues> = CREATE_CONTACT_FORM_SCHEMA.validate(
        {
          name: 'María López',
          reference,
        }
      );

      expect(result.error).toBeDefined();
    }
  );

  it('debe rechazar propiedades desconocidas', (): void => {
    const result: ValidationResult<CreateContactFormValues> = CREATE_CONTACT_FORM_SCHEMA.validate({
      name: 'María López',
      reference: 'mock-005',
      userId: 'user-002',
    });

    expect(result.error).toBeDefined();
  });

  it('debe permitir nombres con caracteres internacionales', (): void => {
    const result: ValidationResult<CreateContactFormValues> = CREATE_CONTACT_FORM_SCHEMA.validate({
      name: "María O'Connor",
      reference: 'mock-005',
    });

    expect(result.error).toBeUndefined();
  });
});
