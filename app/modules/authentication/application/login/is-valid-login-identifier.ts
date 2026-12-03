/**
 * Valida el formato de un identificador de login.
 *
 * @remarks
 * Para el alcance de la simulación se aceptan
 * teléfonos de diez dígitos y correos electrónicos
 * con un formato básico.
 *
 * @param identifier - Identificador normalizado.
 * @returns Indica si el formato es válido.
 */
export function isValidLoginIdentifier(identifier: string): boolean {
  const phonePattern = /^\d{10}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return (
    phonePattern.test(identifier) || (identifier.length <= 254 && emailPattern.test(identifier))
  );
}
