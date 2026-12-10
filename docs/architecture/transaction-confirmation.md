# Confirmación de transferencia

## Contrato HTTP verificado antes de integrar el navegador

- `app/api/v1/transactions/route.ts` admite POST con
  `Content-Type: application/json`, cabecera `Idempotency-Key` UUID v4,
  `recipientId` y `amountInCents` entero positivo seguro. El
  titular se obtiene de la sesión. El BFF verifica el origen antes
  de toda escritura.
- El éxito devuelve HTTP 200 y el sobre
  `{ data: receipt, meta: { requestId } }`. El recibo contiene
  `transactionId`, `recipientName`, `amountInCents`, `currency: 'MXN'`,
  `confirmedAt` y `status: 'confirmed'`.
- `app/api/v1/transactions/operations/[key]/route.ts` consulta la
  cartera del titular. Devuelve el mismo sobre con
  `{ status: 'confirmed', receipt }` o `{ status: 'unknown' }`.
  Una clave sin registro deja pendiente el resultado.
- `app/api/v1/transactions/[id]/route.ts` devuelve un comprobante
  del titular. Un recurso ajeno se trata igual que uno inexistente.
- Problem Details incluye `type`, `title`, `status`, `detail`,
  `instance`, `code`, `retryable` y `requestId`.
  `INSUFFICIENT_FUNDS` e `IDEMPOTENCY_CONFLICT` usan HTTP 409.
  `TRANSACTION_OUTCOME_UNKNOWN` usa 503. El normalizador de Axios previene
  la exposición del cuerpo y necesita proyectar evidencia pública validada.
- El motor serializa operaciones por usuario dentro del proceso y
  escribe saldo, movimientos, versión e idempotencia en el agregado.
  Un replay con la misma huella devuelve el recibo existente. Una
  huella diferente para la misma clave produce un conflicto.

## Reserva y reconocimiento

- PUT en `/api/v1/transactions` recibe el mismo payload y clave.
  Devuelve 204 solo al verificar la reserva persistida. El POST
  pasa la reserva de `prepared` a `executing` antes del débito.
  Las dos escrituras exigen `X-Session-Context` de la sesión que
  abrió el flujo y verifican el origen. La cookie sigue siendo
  la credencial de autenticación.
- PATCH en `/api/v1/transactions/[id]` verifica el titular, el
  contexto de sesión y el registro idempotente del comprobante.
  El acuse devuelve 204 y libera únicamente la reserva asociada.
  Conserva saldo, movimientos, versión y registros de idempotencia.
- La presentación utiliza `/transactions/receipt/[id]` para
  consultar el mismo caso de uso de lectura. Captura y revisión
  consultan la reserva en el servidor. Un resultado desconocido
  conserva el bloqueo y puede impedir iniciar una transferencia
  aun si la petición se perdió antes del débito.
- Inicio usa componentes de servidor y respuestas financieras
  sin caché HTTP. El controlador refresca la caché de navegación
  de Next.js tras el éxito o el rechazo por saldo y reemplaza
  la revisión con el comprobante. La mutación usa TanStack Query
  sin reintentos y su clave está acotada a la sesión.
- El mecanismo opera en una instancia del BFF y con un único
  JSON Server sobre el mismo archivo. La versión del agregado
  carece de compare-and-swap. La recuperación ante pérdida o
  restauración del archivo y el despliegue distribuido quedan
  fuera de las garantías de la demostración.
