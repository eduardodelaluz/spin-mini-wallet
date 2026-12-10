# Informe de certificación 7.8

## Revisión y entorno

- Base Git: `c075868`, fase 7.7 integrada.
- Node.js 24.13.0, npm 11.6.2, Next.js 16.4.6, Vitest 5.1.2 y Playwright 1.65.2.
- La interfaz usó los puertos 3101/4101 y el fixture `mocks/runtime/e2e/db.json`. Cada ejecución E2E inicializó el fixture y usó un trabajador. La suite API usó 3100/4100 y una base de pruebas independiente. Las integraciones Vitest usaron una copia temporal de los datos semilla.
- La prueba de recuperación de Home usó un proceso Next.js separado que consultó el fixture mediante un proxy de solo lectura. Un evento de la prueba liberó las respuestas de wallet. Los datos de desarrollo no se modificaron.

## Archivos y rutas

**Creados**

- `tests/e2e/transaction-flow-certification.spec.ts`
- `tests/e2e/wallet/home-recovery.spec.ts`
- `tests/e2e/helpers/authenticate.ts`
- `app/modules/contacts/infrastructure/repositories/http-contact.repository.test.ts`
- `app/modules/contacts/infrastructure/http/browser/schemas/contact-response.schema.ts`
- `docs/testing/transaction-flow-certification.md`

**Modificados**

- `app/modules/contacts/infrastructure/http/browser/contracts/favorite-contacts-response.interface.ts`
- `app/modules/contacts/infrastructure/http/browser/http-contacts.gateway.ts`
- `app/modules/contacts/infrastructure/http/browser/http-contacts.gateway.test.ts`
- `app/modules/contacts/infrastructure/http/browser/schemas/favorite-contacts.schema.ts`
- `app/modules/contacts/infrastructure/repositories/http-contact.repository.ts`
- `app/modules/transactions/presentation/new-transaction/components/new-transaction-form/new-transaction-form.test.tsx`
- `tests/e2e/authentication/login.spec.ts`, `tests/e2e/authentication/session.spec.ts`
- `tests/e2e/navigation/navigation.spec.ts`, `tests/e2e/wallet/home.spec.ts`
- `DECISIONS.md`, `AI_USAGE.md`

**Eliminado**

- `app/modules/contacts/infrastructure/http/browser/schemas/contact-summary.schema.ts`. Su sustituto valida el contrato HTTP real y reutiliza las reglas de los campos del resumen.

## Matriz C01–C26

Las rutas E2E de esta tabla son relativas a `tests/e2e/`. Para Vitest se indica el archivo y, cuando hace falta, el módulo que lo contiene.

| ID  | Archivo y prueba                                                                                                                                                                                                                                                                       | Resultado               | Evidencia                                                                                                                                        |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| C01 | `authentication/login.spec.ts` · «debe autenticar mediante correo electrónico» y «debe autenticar mediante teléfono»                                                                                                                                                                   | Aprobado                | Ambos identificadores llevan a Home.                                                                                                             |
| C02 | `authentication/login.spec.ts` · «debe validar un identificador obligatorio», «debe rechazar un formato inválido» y «debe presentar un error de comunicación»                                                                                                                          | Aprobado                | Mensajes visibles y BFF de sesión en 401 en los tres casos.                                                                                      |
| C03 | `navigation/navigation.spec.ts` · «debe proteger Home cuando no existe sesión», «debe proteger Nueva transferencia cuando no existe sesión» y «debe proteger la revisión de transferencias cuando no existe sesión»                                                                    | Aprobado                | Login visible y encabezados privados ausentes.                                                                                                   |
| C04 | `wallet/home.spec.ts` · «debe presentar el saldo disponible», «debe mostrar los movimientos recientes» y «debe presentar una Wallet sin movimientos»                                                                                                                                   | Aprobado                | Ambas cuentas muestran su saldo y el estado correcto de movimientos.                                                                             |
| C05 | `wallet/home-recovery.spec.ts` · «presenta la carga, informa el error y recupera la wallet al reintentar»                                                                                                                                                                              | Aprobado                | Indicador accesible, alerta de saldo y recuperación mediante Reintentar.                                                                         |
| C06 | `http-contacts.gateway.test.ts` · «debe recuperar los contactos favoritos»                                                                                                                                                                                                             | Aprobado                | El gateway interpreta `data/meta/userId` y entrega resúmenes sin propietario.                                                                    |
| C07 | `transaction-flow-certification.spec.ts` · «rechaza una respuesta malformada y recupera la lista vacía»                                                                                                                                                                                | Aprobado                | Error visible, reintento y estado vacío con dos solicitudes.                                                                                     |
| C08 | `transaction-flow-certification.spec.ts` · «registra un favorito una vez y conserva la selección ante errores»                                                                                                                                                                         | Aprobado                | El BFF responde 201 y el nuevo favorito se muestra una vez, seleccionado.                                                                        |
| C09 | `transaction-flow-certification.spec.ts` · «registra un favorito una vez y conserva la selección ante errores»                                                                                                                                                                         | Aprobado                | Validación visible, conflicto 409 y fallo simulado sin cambiar la selección válida.                                                              |
| C10 | `new-transaction-form.test.tsx` · «debe requerir el importe» y «debe rechazar el importe %s»                                                                                                                                                                                           | Aprobado                | Vacío, cero, negativo, exceso de decimales y monto superior al saldo no avanzan.                                                                 |
| C11 | `transaction-flow-certification.spec.ts` · «permite revisar el saldo completo y estima un remanente de cero»                                                                                                                                                                           | Aprobado                | Revisión con saldo estimado de cero y confirmación deshabilitada.                                                                                |
| C12 | `transaction-flow-certification.spec.ts` · «revisión por teclado sin mutaciones financieras»                                                                                                                                                                                           | Aprobado                | Nombre, referencia, importe y saldos correctos en revisión.                                                                                      |
| C13 | `create-transaction-draft-store.test.ts` · «debe conservar la clave cuando no existen cambios», «debe generar una nueva clave al modificar el importe» y «debe generar una nueva clave al modificar el destinatario»                                                                   | Aprobado                | La clave se conserva o se renueva según el cambio.                                                                                               |
| C14 | `app/(private)/transactions/layout.test.tsx` · «da prioridad a cancelar desde %s»                                                                                                                                                                                                      | Aprobado                | El store real avisa de la salida antes de limpiarse y el guard no inicia otro reemplazo. Ambos botones también se ejercitaron en Chromium.       |
| C15 | `wallet/home.spec.ts` · «debe reemplazar el acceso directo a revisión vacía por captura» y «debe descartar el borrador al recargar la revisión»                                                                                                                                        | Aprobado                | Captura vacía después de entrar directamente o recargar.                                                                                         |
| C16 | `transaction-flow-certification.spec.ts` · «revisión por teclado sin mutaciones financieras»                                                                                                                                                                                           | Aprobado                | Atrás y Adelante no restauran el borrador cancelado.                                                                                             |
| C17 | `use-transaction-review.test.tsx` · «bloquea acciones vigentes y previas en %s»                                                                                                                                                                                                        | Aprobado                | Editar y cancelar no alteran operaciones `submitting` ni `uncertain`.                                                                            |
| C18 | `wallet/home.spec.ts` · «debe descartar datos privados al cambiar de cuenta desde revisión» y `use-logout.test.tsx` · «debe limpiar la información privada al cerrar la sesión»                                                                                                        | Aprobado                | Consultas canceladas antes de limpiar la caché. La segunda cuenta ve su saldo y sus contactos con captura vacía.                                 |
| C19 | `authentication/session.spec.ts` · «debe conservar la sesión cuando el BFF rechaza el cierre»                                                                                                                                                                                          | Aprobado                | Alerta visible. Home sigue autenticado tras recargar.                                                                                            |
| C20 | `api/authorization.spec.ts` · «debe impedir el acceso sin sesión», «no debe permitir consultar un comprobante ajeno» y «debe responder de la misma forma para recursos ajenos e inexistentes». `api/security.spec.ts` · «debe rechazar un login procedente de un origen no autorizado» | Aprobado                | Rechazos comprobados con el BFF de pruebas.                                                                                                      |
| C21 | `transaction-flow-certification.spec.ts` · «rechaza una respuesta malformada y recupera la lista vacía»                                                                                                                                                                                | Aprobado                | El cliente muestra el error del flujo de contactos sin exponer datos inválidos.                                                                  |
| C22 | `transaction-flow-certification.spec.ts` · «revisión por teclado sin mutaciones financieras» y `wallet/home.spec.ts` · «no debe generar desplazamiento horizontal»                                                                                                                     | Aprobado                | Controles visibles y sin desbordamiento en escritorio y móvil de 390 × 844 para el recorrido.                                                    |
| C23 | `accessibility.spec.ts`, `wallet/home-accessibility.spec.ts` y `transaction-flow-certification.spec.ts` · chequeos axe                                                                                                                                                                 | Aprobado                | Cero violaciones automatizadas en Login, Home, captura y revisión en ambos proyectos.                                                            |
| C24 | `transaction-flow-certification.spec.ts` · «revisión por teclado sin mutaciones financieras»                                                                                                                                                                                           | Aprobado                | Foco visible, tabulación, flechas para radios y Enter para continuar, editar y cancelar.                                                         |
| C25 | `transaction-flow-certification.spec.ts` · «revisión por teclado sin mutaciones financieras»                                                                                                                                                                                           | Aprobado                | Confirmación deshabilitada, cero POST financieros y dos agregados idénticos por proyecto.                                                        |
| C26 | `authentication/session.spec.ts` · «debe ocultar el contenido restaurado y revalidar la sesión» y «revalida la sesión al volver con BFCache habilitado»                                                                                                                                | Aprobado con limitación | Los eventos simulados acreditaron ocultamiento y revalidación. El intento nativo volvió a Login, pero Chromium no restauró el documento privado. |

## Comandos y resultados

| Comando                                                                                                          | Salida | Resultado y evidencia                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck`                                                                                              | 0      | Next.js generó los tipos de ruta y TypeScript terminó sin errores.                                                                                                                   |
| `npm run format:check`                                                                                           | 0      | Validación final con Prettier.                                                                                                                                                       |
| `npm run lint`                                                                                                   | 0      | ESLint.                                                                                                                                                                              |
| `npm run docs:check`                                                                                             | 0      | El script estándar apunta a `src` y revisó cero archivos. El mismo validador aplicado a las rutas reales del adaptador y repositorio de contactos revisó siete archivos sin errores. |
| `npm run architecture:check`                                                                                     | 0      | 403 módulos y 1 253 dependencias analizadas, cero infracciones.                                                                                                                      |
| `npm run test:unit`                                                                                              | 0      | 671 pruebas en 94 archivos.                                                                                                                                                          |
| `RUN_MOCK_INTEGRATION=true npm run test:integration`                                                             | 0      | 18 pruebas en seis archivos con el servidor temporal.                                                                                                                                |
| `npm run test:coverage`                                                                                          | 0      | 695 pruebas con la integración activada. La inclusión predeterminada de `src` no produjo métricas.                                                                                   |
| `npm run test:coverage -- --coverage.include='app/**/*.{ts,tsx}' --coverage.reportsDirectory=coverage/phase-7.8` | 1      | 695 pruebas aprobadas. Los umbrales de cobertura del repositorio fallaron. Reporte en `coverage/phase-7.8/index.html`.                                                               |
| `npm run test:coverage` con inclusión focalizada de gateway de contactos, navegación y revisión                  | 0      | 114 pruebas. Reporte en `coverage/phase-7.8-focal/index.html`.                                                                                                                       |
| `npm run security:audit`                                                                                         | 0      | Pasó el nivel alto configurado. npm reportó cinco hallazgos moderados en el árbol de `minimatch` de las herramientas de desarrollo.                                                  |
| `npm run build`                                                                                                  | 0      | Compilación productiva.                                                                                                                                                              |
| `npm run test:api:run`                                                                                           | 0      | 29 pruebas. Reporte en `playwright-report/api/index.html`.                                                                                                                           |
| `playwright test --project=chromium --workers=1`                                                                 | 0      | 43 pruebas. Reportes en `playwright-report/e2e-desktop/index.html` y `test-results/e2e-desktop.json`.                                                                                |
| `playwright test --project=mobile-chromium --workers=1`                                                          | 0      | 43 pruebas. Reportes en `playwright-report/e2e-mobile/index.html` y `test-results/e2e-mobile.json`.                                                                                  |
| `npm run test:design-system`                                                                                     | 0      | 14 pruebas, siete por proyecto. Reporte en `playwright-report/design-system/index.html`.                                                                                             |

El paquete menciona `test:e2e:run`. El repositorio no tiene ese script, por lo que se ejecutó directamente Playwright sobre la compilación productiva con cada proyecto.

## Cobertura real

| Alcance             |  Líneas |   Ramas | Funciones | Sentencias |
| ------------------- | ------: | ------: | --------: | ---------: |
| Umbral global       |    85 % |    80 % |      85 % |       85 % |
| Medición de `app`   | 73,59 % | 72,79 % |   72,23 % |    73,48 % |
| Medición focalizada | 89,77 % | 80,59 % |   94,73 % |    90,52 % |

La medición de dominio también falló en líneas y sentencias, con 88,88 % frente al 95 % exigido, y en ramas, con 87,30 % frente al 90 %. Las ejecuciones de Playwright aportan evidencia funcional y no forman parte del cálculo de V8 de Vitest. Los umbrales se conservaron.

## Accesibilidad y ausencia de mutación financiera

Axe aplicó las etiquetas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` y `wcag22aa`. En cada proyecto pasaron 24 reglas aplicables en captura y 23 en revisión, entre ellas `color-contrast`, `label`, `button-name` y `target-size`. Los adjuntos `axe-captura` y `axe-revision` enumeran las reglas. La prueba por teclado comprobó foco visible, orden de tabulación, selección con flechas y activación con Enter. Esta evidencia automatizada tiene alcance parcial de WCAG.

En C25 se instaló el contador antes de navegar. En escritorio y móvil registró **0** solicitudes `POST /api/v1/transactions`. La comparación profunda verificó **2** agregados por proyecto, iguales a la semilla antes del recorrido e idénticos después. Incluyó saldo, movimientos, versión y registros de idempotencia. El adjunto `invariantes-wallet` conserva los conteos sin incluir la información financiera.

## Defectos, correcciones y criterios pendientes

- **Registro de contactos.** La búsqueda de una referencia nueva devolvía un listado vacío que Joi rechazaba, lo que producía un 502. El repositorio acepta ahora una lista vacía y mantiene la validación de sus elementos. El gateway de creación valida el sobre de éxito del BFF y proyecta el contacto al contrato de aplicación. Las regresiones están en `http-contact.repository.test.ts`, `http-contacts.gateway.test.ts` y C08.
- **Expectativas de la fase 7.7.** La prueba unitaria de cancelación ahora verifica el reemplazo de documento. El caso de logout identifica la alerta del formulario y el de captura editada conserva el importe introducido sin exigir que la página cambie su formato. Los tres pasaron.
- **BFCache nativa.** Chromium informó, entre otros motivos, `MainResourceHasCacheControlNoStore` y `CacheControlNoStoreHTTPOnlyCookieModified` en ambos intentos. El navegador no mostró datos privados al volver. Persiste la limitación de reproducibilidad de una restauración nativa.
- **Auditoría.** Los cinco hallazgos moderados se registraron sin aplicar la actualización forzada sugerida por npm.
- **Cobertura global.** Queda pendiente alcanzar los umbrales de `app` y de dominio. Varias rutas y raíces de composición tienen cobertura unitaria cero pese a las pruebas de navegador.

Se actualizó el ADR031 y el registro de IA. **Dictamen: certificación bloqueada por cobertura global.** Los 25 escenarios obligatorios aprobaron y C26 se verificó con la limitación descrita. La confirmación financiera permanece deshabilitada.

## Reevaluación y cierre de la fase 7.8

**Acreditada.** Vitest ahora mide `app` de forma predeterminada. Se
conservaron los umbrales y se incorporaron pruebas deterministas de
dominio, repositorios, rutas de sesión, autorización y lecturas
financieras, selección de destinatarios e historial privado.

- `npm run test:coverage -- --coverage.reporter=text-summary --coverage.reporter=lcov --coverage.reportsDirectory=coverage/phase-7.8-final`
  con integración habilitada y JSON Server aislado. Código 0,
  754 pruebas en 110 archivos. Cobertura global de 87,02 % en líneas,
  86,99 % en sentencias, 86,52 % en funciones y 85,26 % en ramas.
  Dominio alcanzó 97,22 % en líneas y sentencias, 100 % en funciones
  y 95,24 % en ramas.
- Pasaron `format:check`, `lint`, `typecheck`,
  `architecture:check`, `docs:check` y `build`. La validación
  documental analizó 381 archivos.
- `npm run security:audit` devolvió 0 con el umbral alto configurado.
  Se registraron cinco hallazgos moderados de dependencias de desarrollo.
- `npm run test:api:run` aprobó 29 pruebas. Playwright aprobó
  43 pruebas en Chromium, 43 en Chromium móvil y 14 en el catálogo.
  El recorrido C25 conservó ambos agregados y verificó cero POST
  financieros en los dos proyectos. C26 aprobó las aserciones de
  protección de sesión. Se conserva la limitación previa sobre la
  reproducibilidad de una restauración BFCache nativa.
