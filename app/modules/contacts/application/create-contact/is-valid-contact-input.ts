import type { CreateContactInput } from './contracts/create-contact-input.interface';

/**
 * Valida la información necesaria para
 * registrar un contacto.
 *
 * @param input - Información del destinatario.
 * @returns Indica si los datos son válidos.
 */
export function isValidContactInput(input: CreateContactInput): boolean {
  const name = input.name.trim();

  return (
    name.length > 0 && name.length <= 100 && /^[a-zA-Z0-9_-]{1,64}$/.test(input.reference.trim())
  );
}
