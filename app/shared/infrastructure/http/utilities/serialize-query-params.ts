import type { HttpQueryValue } from '@shared/application/ports/http/http-query-value.type';

/**
 * Serializa parámetros de consulta HTTP.
 *
 * @param params - Parámetros tipados.
 * @returns Cadena de consulta codificada.
 */
export function serializeQueryParams(params: Readonly<Record<string, HttpQueryValue>>): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined) {
      continue;
    }

    const values: unknown[] = Array.isArray(value) ? value : [value];

    for (const item of values) {
      searchParams.append(key, String(item));
    }
  }

  return searchParams.toString();
}
