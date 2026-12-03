import { HttpRequestError } from '../errors/http-request.error';

/**
 * Lee el cuerpo de una solicitud aplicando
 * un límite máximo de bytes.
 *
 * @param request - Solicitud recibida.
 * @param maxBytes - Tamaño máximo permitido.
 * @returns Contenido decodificado.
 */
export async function readLimitedBody(request: Request, maxBytes: number): Promise<string> {
  const reader: ReadableStreamDefaultReader<Uint8Array<ArrayBuffer>> | undefined =
    request.body?.getReader();

  if (!reader) {
    throw new HttpRequestError('INVALID_JSON');
  }

  const decoder = new TextDecoder('utf-8', {
    fatal: true,
  });
  let total = 0;
  let content = '';

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      total += value.byteLength;

      if (total > maxBytes) {
        await reader.cancel().catch((): undefined => undefined);

        throw new HttpRequestError('PAYLOAD_TOO_LARGE');
      }

      content += decoder.decode(value, {
        stream: true,
      });
    }

    return content + decoder.decode();
  } catch (error) {
    if (error instanceof HttpRequestError) {
      throw error;
    }

    throw new HttpRequestError('INVALID_JSON');
  } finally {
    reader.releaseLock();
  }
}
