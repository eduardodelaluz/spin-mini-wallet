# Informe de la fase 8.1

## Estado

**Acreditada para la demostración de una instancia.** La
[reevaluación de 7.8](transaction-flow-certification.md) superó
los umbrales reales antes de integrar el gateway. La confirmación
está habilitada cuando el servidor verifica que la cartera está
disponible.

## Contratos HTTP, sesión, idempotencia y rutas

El [contrato de confirmación](../architecture/transaction-confirmation.md)
registra el inventario de rutas físicas y los sobres verificados
antes de implementar el gateway. El POST en
`/api/v1/transactions` recibe `recipientId`, `amountInCents`
e `Idempotency-Key`. El servidor obtiene el titular de la sesión
y exige el contexto de sesión que abrió la revisión.

PUT en la misma ruta prepara la reserva y devuelve 204. El POST
verifica la reserva y devuelve el comprobante en un sobre validado
de HTTP 200. GET por clave devuelve estado confirmado con recibo
o estado desconocido. GET por identificador conserva la autorización
del titular. PATCH por identificador reconoce el comprobante.
La vista autenticada está en `/transactions/receipt/[id]`.

## Archivos creados, modificados y eliminados

- Creados el gateway de navegador y su puerto, el DTO de reserva,
  el controlador de confirmación, la consulta de disponibilidad y
  el comprobante autenticado. Se añadieron suites de gateway,
  controlador, repositorios, rutas, dominio y persistencia aislada.
- Modificados el BFF, el motor y repositorio existentes, Axios,
  el store, la revisión, el guard y las páginas de transferencias.
  Se actualizaron las pruebas de 7.8, las configuraciones de Vitest
  y Playwright y la documentación. La configuración base de
  cobertura mide `app` y conserva todos los umbrales.
- Sin archivos eliminados.

## Escenarios F01–F24

**V** indica la corrida de cobertura de Vitest con integración
habilitada indicada abajo. **E** indica la corrida Playwright de
escritorio y móvil. **A** indica la corrida Playwright de API.
Las referencias señalan los archivos que contienen las aserciones.

- **F01 · V y E, aprobado.** `transaction-confirmation.test.ts`
  verificó el POST del handler, el débito único y el comprobante
  autorizado. `transaction-flow-certification.spec.ts` comprobó
  un PUT y un POST explícitos con una respuesta controlada y una
  vista de comprobante real.
- **F02 · V y E, aprobado.** `use-transaction-confirmation.test.tsx`
  verificó el estado `submitting` antes de resolver la promesa.
  Una segunda activación por teclado conservó un único POST.
- **F03 · V, aprobado.** `use-transaction-confirmation.test.tsx`
  verificó que el callback anterior no ejecuta el borrador cambiado.
- **F04 · V, aprobado.** `transaction-confirmation.test.ts`
  comprobó el mismo recibo y el agregado intacto durante el replay.
- **F05 · V, aprobado.** `transaction-confirmation.test.ts`
  comprobó HTTP 409 y el agregado intacto al cambiar el importe.
- **F06 · V, aprobado.** `http-transfer-execution.adapter.test.ts`
  ejecutó dos reservas concurrentes y verificó una sola admisión.
  La prueba del motor con dos importes concurrentes dejó saldo
  no negativo y un solo movimiento.
- **F07 · V, aprobado.** El adaptador verificó ausencia de débito y
  liberación de la reserva por saldo insuficiente. El controlador
  refrescó la ruta y conservó el borrador editable.
- **F08 · V, aprobado.** `transaction-confirmation.test.ts`
  verificó HTTP 404 para un destinatario ajeno y saldo intacto.
- **F09 · V y A, aprobado.** Las suites de handlers y autorización
  verificaron rechazo de origen externo, falta de sesión y contexto
  obsoleto, sin llegar al débito.
- **F10 · V y E, aprobado.** Se simuló timeout antes del POST, durante
  transporte y después de persistir. El motor recuperó el comprobante
  tras una respuesta perdida y el gateway conservó la incertidumbre
  cuando no pudo validar un recibo. El navegador no reenvió el POST.
- **F11 · V, aprobado.** `http-transaction-confirmation.gateway.test.ts`
  comprobó incertidumbre ante error de red y un solo intento.
- **F12 · V, aprobado.** El gateway rechazó HTTP 200 con importe de
  tipo incorrecto o distinto al revisado y conservó la incertidumbre.
- **F13 · V, aprobado.** El gateway clasificó 503 sin evidencia como
  incierto. El controlador conservó el estado bloqueado y la clave.
- **F14 · V, aprobado.** El controlador conservó el comprobante tras
  fallar la actualización de la caché de navegación.
- **F15 · V, aprobado.** El controlador conservó el enlace al
  comprobante tras fallar el reemplazo de ruta. No repitió la mutación.
- **F16 · V y E, aprobado.** La recarga y una pestaña nueva conservaron
  el bloqueo real del BFF. Otra sesión del mismo titular y otra clave
  recibieron rechazo para una cartera reservada.
- **F17 · V, aprobado.** El cambio de sesión durante la mutación
  descarta efectos de navegación y caché. El BFF rechaza el contexto
  anterior enviado junto con una cookie de sesión distinta.
- **F18 · V, aprobado.** GET con una operación sin recibo devolvió
  `unknown` y la reserva siguió impidiendo un nuevo intento.
- **F19 · E, aprobado.** C25 contabilizó cero POST antes de confirmar,
  al editar y al cancelar, y comparó los agregados completos.
- **F20 · V y A, aprobado.** El recibo ajeno y el inexistente
  devolvieron HTTP 404. El reconocimiento ajeno conservó la reserva.
- **F21 · E, aprobado.** Chromium de escritorio y móvil comprobaron
  foco por teclado, activación con Enter y estado bloqueado visible.
- **F22 · V, aprobado.** Se ejecutó el gateway real con Axios y Joi.
  Se comprobó el sobre, la clave, el contexto, la ausencia de
  reintentos y la firma `validateDto(schema, data)`.
- **F23 · V, aprobado.** La integración cerró JSON Server, lo
  reinició sobre el mismo fixture y reconstruyó el adaptador. Otro
  intento siguió bloqueado y el agregado quedó igual.
- **F24 · V, aprobado con fixture sintético.** El gateway trató
  `INVALID_TRANSACTION_STATE` como resultado que requiere verificación.
  El controlador conservó la clave del borrador ante ese tipo de
  resultado. El BFF vigente registra recibos confirmados y los rechazos
  recuperables sin escritura financiera quedan sin registro terminal.

## Cobertura y validaciones

- `npm run format:check`, `npm run lint`, `npm run typecheck`,
  `npm run docs:check`, `npm run architecture:check` y
  `npm run build` devolvieron código 0. La documentación inspeccionó
  392 archivos. La revisión arquitectónica examinó 414 módulos.
- `RUN_MOCK_INTEGRATION=true npm run test:coverage -- --coverage.reporter=text-summary --coverage.reporter=lcov --coverage.reportsDirectory=coverage/phase-8.1`
  con JSON Server de pruebas en el puerto 4100 devolvió 0.
  Pasaron 782 pruebas en 113 archivos. Cobertura global de 85,79 %
  en líneas, 85,34 % en sentencias, 85,33 % en funciones y 83,31 %
  en ramas. Pasaron los umbrales de dominio.
- La corrida de CI sin activar las integraciones externas también
  devolvió 0. Pasaron 777 pruebas y se omitieron cinco casos que
  requieren el mock externo, incluidos en la corrida anterior.
  La cobertura global de líneas fue 85,73 %.
- `npm run test:api:run` devolvió 0 con 29 pruebas aprobadas.
  `playwright test --project=chromium --workers=1` y
  `playwright test --project=mobile-chromium --workers=1` devolvieron
  0 con 45 casos cada uno. `npm run test:design-system` devolvió
  0 con 14 casos aprobados.
- `npm run security:audit` devolvió 0 para el umbral alto.
  npm informó cinco hallazgos moderados en dependencias de desarrollo.

## Estado financiero y recuperación

La integración comenzó con 500 000 centavos, cero movimientos,
versión uno y cero registros idempotentes. Después del único
débito de 75 000 centavos quedó un saldo de 425 000, un movimiento,
versión dos y un registro idempotente. El replay, el conflicto y el
reconocimiento preservaron esas cifras. La segunda cartera quedó
intacta. La prueba de incertidumbre conservó saldo, versión y la reserva
después del reinicio.

El bloqueo de confirmación funciona en el alcance demostrado con una
instancia del BFF y el mismo archivo de JSON Server. La prueba de
reinicio normal verifica persistencia. Un resultado desconocido deja
la cartera bloqueada hasta la reconciliación. El mock carece de
garantías distribuidas y ACID.

## Decisiones, duración y cierre

El usuario aprobó acreditar 7.8 y continuar con el plan de reserva
persistida y reconocimiento explícito. Los cambios se registraron en
ADR032 y en `AI_USAGE.md`. La corrida de cobertura de 8.1 tardó
56,12 segundos. La ventana observada de API, navegador y catálogo
fue de 5 minutos y 3 segundos, incluidos los arranques registrados.
El tiempo humano no se midió. La reconciliación ampliada y el comprobante
completo quedan para sus fases respectivas.
