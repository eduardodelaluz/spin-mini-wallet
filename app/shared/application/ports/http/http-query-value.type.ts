/**
 * Representa los valores permitidos dentro
 * de los parámetros de consulta HTTP.
 *
 * @remarks
 * Los valores null y undefined serán omitidos
 * durante la serialización.
 *
 * Los arreglos serán serializados mediante
 * parámetros repetidos.
 */
export type HttpQueryValue =
  string | number | boolean | readonly (string | number | boolean)[] | null | undefined;
