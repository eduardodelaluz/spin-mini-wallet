# Uso de inteligencia artificial

## Herramientas utilizadas

ChatGPT.

## Actividades

| Actividad              | Participación de IA              | Revisión humana |
| ---------------------- | -------------------------------- | --------------- |
| Análisis del challenge | Identificación de requerimientos | Pendiente       |
| Plan de desarrollo     | Propuesta de fases               | Pendiente       |
| Arquitectura           | Propuesta hexagonal y modular    | Pendiente       |
| Scaffolding            | Propuesta de configuraciones     | Pendiente       |
| Documentación          | Propuesta de estándares TSDoc    | Pendiente       |

## Decisiones solicitadas por el desarrollador

- Utilizar documentación en español.
- Utilizar un lenguaje comprensible para desarrolladores
  con poca experiencia.
- Documentar propiedades, tipos y modificadores de acceso.
- Contrastar cada fase contra el documento del challenge
  y el plan de desarrollo.

## Propuestas aceptadas

Pendiente de registrar después de la revisión.

## Propuestas corregidas o rechazadas

- Se descartaron los overrides de `minimatch@11.0.8` en TypeDoc y
  `eslint-plugin-tsdoc`. Ambas auditorías devolvieron cero hallazgos
  y `npm run validate` pasó, incluidas nueve pruebas y la compilación.
  TypeDoc falló con `mini.matchOne is not a function`.
- Se retiraron ambos overrides y se conservó la configuración de las
  herramientas. TypeDoc volvió a generar la documentación, con un aviso
  sobre el remoto `origin`. La auditoría de la instalación volvió a
  reportar cinco hallazgos moderados. Queda pendiente una actualización
  compatible de las dependencias afectadas.

## Validación

El código sugerido por inteligencia artificial deberá
ser revisado, ejecutado y comprendido antes de integrarse.

## Fase 2: Dominio financiero

### Participación de IA

- Propuesta de Value Objects monetarios.
- Propuesta de Result Pattern.
- Diseño de entidades y contratos.
- Identificación de casos límite.
- Propuesta de pruebas unitarias.
- Diseño de controles de idempotencia.
- Fortalecimiento del validador documental.

### Decisiones del desarrollador

- Mantener la arquitectura definida en el proyecto.
- Documentar el código en español.
- Documentar tipos, acceso y mutabilidad.
- Contrastar cada fase con el challenge.

### Propuestas aceptadas

Pendiente de revisión e implementación.

### Correcciones realizadas

Pendiente de registrar.

### Evidencias

Pendiente de ejecutar pruebas y validaciones.

## Fase 4: Design System interno

### Herramienta utilizada

ChatGPT.

### Actividades asistidas

- Definición de Design Tokens.
- Diseño de contratos de componentes.
- Implementación de componentes React.
- Integración con Tailwind CSS 4.
- Propuesta de pruebas unitarias.
- Configuración de pruebas de accesibilidad.
- Documentación técnica.

### Decisiones propuestas

- Mantener un Design System interno.
- Evitar una librería externa de componentes.
- Separar contratos y variantes visuales.
- Utilizar componentes funcionales.
- Evitar fronteras de cliente innecesarias.
- Incorporar un catálogo exclusivo de desarrollo.

### Validación humana

La implementación debe revisarse y ejecutarse
en el repositorio del proyecto.

Los resultados de pruebas, ajustes realizados
y decisiones aceptadas deben registrarse después
de su validación efectiva.

## Tipado del contenido del botón

Se aprobó declarar opcionales el texto de carga y los iconos de
`ButtonContent`, conservando sus tipos derivados de `ButtonProps`.
TypeScript y las siete pruebas del componente pasaron.

## Consulta accesible en la prueba de Input

Se aprobó buscar el campo obligatorio por su rol y nombre accesible.
La prueba conserva las aserciones de `required`, `type` y
`autocomplete`. Pasaron la prueba focalizada, la suite completa
y la comprobación de TypeScript.

## Fase 5: Autenticación

### Herramientas utilizadas

- ChatGPT.

### Actividades asistidas

- Diseño del flujo de autenticación.
- Separación de responsabilidades.
- Configuración de TanStack Query.
- Integración de React Hook Form y Joi.
- Propuesta de contratos de presentación.
- Implementación inicial de hooks y formularios.
- Definición de escenarios de pruebas.
- Análisis de seguridad y accesibilidad.

### Validaciones humanas pendientes

- Compatibilidad con los contratos existentes del BFF.
- Compatibilidad con los componentes del Design System.
- Ejecución de TypeScript, ESLint y Prettier.
- Ejecución de pruebas unitarias y E2E.
- Verificación de la persistencia de sesión.
- Revisión de la protección de rutas privadas.

### Decisiones humanas

Registrar aquí las propuestas aceptadas, modificadas
o rechazadas después de revisar y ejecutar el código.

### Limitaciones

El código propuesto mediante IA no sustituye la
revisión técnica ni la ejecución de las herramientas
de calidad y seguridad del proyecto.

## Delegación de la acción de autenticación

Se aprobó que `useLogin` entregue solo los valores del formulario
a la acción de autenticación. TanStack Query pasa un contexto
adicional a la función de mutación. Se conservó la configuración
sin reintentos y las aserciones del flujo de login.

Pasaron las dos suites de login, la suite completa de Vitest y
la comprobación de TypeScript.

## Rutas de autenticación y entorno E2E

Las pruebas de sesión encontraban respuestas 404 porque faltaban
las páginas de login e inicio privado. Se conectaron los componentes
existentes y se verificó la cookie del BFF en el servidor, conforme
al ADR021. La suite E2E inicializa una copia independiente del
fixture. La prueba de comunicación identifica el mensaje del
formulario para distinguirlo del anunciador de rutas.

Pasaron las 13 pruebas E2E y las 29 de API. La comparación SHA-256
confirmó que la ejecución E2E conservó las bases de desarrollo y API.

## Pruebas del proxy de navegación

Vitest detenía la suite al cargar el marcador `server-only`.
Se aprobó simularlo solo en esa suite y fijar sus variables de
sesión por caso. El proxy y sus aserciones se conservaron.

Pasaron los cuatro casos del proxy, la suite completa de Vitest y
la comprobación de TypeScript.

## Prueba de la ruta raíz

Se actualizó la prueba para verificar la redirección de la ruta
raíz a `/login` en lugar de renderizar la pantalla de certificación.
Pasaron la prueba focalizada, la suite completa y TypeScript.

## Configuración de cookies en las pruebas E2E de sesión

Playwright detenía el descubrimiento al importar la configuración
marcada con `server-only`. Se aprobó calcular el nombre de la cookie
con el modo HTTP de la suite, sin cargar la configuración de sesión.
Pasaron los seis casos de sesión, incluidos el rechazo de la cookie
inválida y la comprobación de que no hay un bucle de redirecciones.

## Redirección de la ruta raíz antes del prerenderizado

Se trasladó la redirección temporal de la ruta raíz a la
configuración de Next.js para que se resuelva antes del renderizado.
Se alineó el catálogo de navegación con la ruta privada `/home`.

En desarrollo, la ruta raíz respondió con 307 y el acceso a
`/home` sin sesión terminó en el formulario de login. Pasaron
435 pruebas de Vitest, ocho pruebas E2E de entrada y sesión,
y la verificación de TypeScript.

## Datos de autenticación de las pruebas E2E de Wallet

Se alinearon los correos y el saludo de las pruebas de navegación
y Wallet con el fixture de E2E. La prueba de la cartera sin
movimientos inicia sesión directamente con la segunda usuaria,
de acuerdo con la navegación de sesiones del proyecto.

Pasaron los 13 casos focalizados, la suite E2E completa y TypeScript.

## Fase 7.0 y 7.1 - Captura monetaria

### Herramientas utilizadas

- ChatGPT.

### Actividades asistidas

- Análisis de requerimientos de transferencia.
- Distribución de responsabilidades del estado.
- Diseño de utilidades monetarias.
- Propuesta de pruebas unitarias.
- Documentación técnica.

### Validación humana

Se deberá registrar qué implementaciones fueron
aceptadas, modificadas o rechazadas después de
ejecutar las validaciones locales.

### Limitaciones

El código propuesto no fue ejecutado directamente
sobre el repositorio del proyecto durante la
asistencia.

## TSDoc del formateador de centavos

Se corrigió la etiqueta `@throws` para documentar `RangeError` con
sintaxis TSDoc. Pasaron ESLint y las pruebas del formateador.

## Fases 7.2 y 7.3 - Administración de contactos

### Herramientas utilizadas

- ChatGPT.

### Actividades asistidas

- Diseño del puerto ContactsGateway.
- Implementación del adaptador HTTP.
- Validación de respuestas mediante Joi.
- Gestión de consultas y mutaciones.
- Componentes accesibles.
- Prevención de envíos simultáneos.
- Diseño de pruebas unitarias.
- Documentación técnica.

### Validación humana

Registrar las modificaciones realizadas
después de integrar el código con los
contratos efectivos del BFF.

Registrar los resultados de ESLint,
TypeScript, Vitest y las pruebas funcionales.

### Limitaciones

La asistencia no tuvo acceso directo
al repositorio local.

Los contratos HTTP propuestos requieren
comparación con las respuestas reales.

## Validación de una lista vacía de contactos favoritos

Se aprobó permitir listas vacías en el esquema de lectura de favoritos.
Joi exigía al menos un elemento porque el esquema de contacto era
obligatorio dentro de la lista. Se conservó la validación de los
elementos presentes y la unicidad de sus identificadores.

Pasaron las pruebas del gateway, la suite completa y TypeScript.

## Fase 7.8 · Certificación integral

El usuario aprobó certificar los 26 escenarios del paquete con fixtures
aislados, mantener la confirmación deshabilitada y limitar los cambios
productivos a defectos reproducibles. Codex contrastó la propuesta con
el repositorio y reutilizó las suites vigentes de sesión, Home, revisión,
store y BFF.

Se aceptó el recorrido E2E del paquete y se adaptó a los selectores y
fixtures existentes. Se sustituyó el recorrido duplicado de Home por
la prueba de certificación con teclado y comparación del agregado.
Se descartó usar los supuestos de rutas y credenciales del candidato.

Las pruebas reprodujeron el rechazo de una búsqueda vacía en el
repositorio de contactos. Se corrigieron ese caso y la interpretación
del sobre del BFF en el gateway de registro. Se conservaron las
reglas estrictas de validación y la firma `validateDto(schema, data)`.

Pasaron 671 pruebas unitarias, 18 de integración, 29 de API, 43 E2E
en escritorio, 43 E2E en móvil y 14 del catálogo. Cada recorrido
certificado registró cero POST financieros y dos agregados intactos.
La auditoría informó cinco hallazgos moderados. La cobertura global
real no alcanzó los umbrales. El informe registra el bloqueo y la
limitación de BFCache nativa.

### Reevaluación de la fase 7.8

El usuario amplió el alcance para acreditar 7.8 antes de implementar
8.1. Codex corrigió el alcance de Vitest y del validador documental
de `src` a `app`. Se aceptó cubrir las brechas con pruebas de
comportamiento y fixtures locales. Se descartó cambiar umbrales o
exclusiones para acreditar la fase.

La corrida con integración aprobó 754 pruebas y alcanzó todos los
umbrales globales y de dominio. También pasaron tipado, formato,
lint, documentación, arquitectura, auditoría, compilación, 29
pruebas de API, 43 E2E de escritorio, 43 E2E móviles y 14 del catálogo.

## Fase 8.1 · Confirmación e idempotencia

El usuario aprobó concluir la acreditación de 7.8 y continuar
exclusivamente con 8.1. El plan aprobado adoptó una reserva persistida
en el agregado y un reconocimiento explícito del comprobante para
liberar la cartera. La recuperación ampliada sigue en 8.2.

- Aceptadas. Reutilización del flujo de revisión y del motor del BFF,
  transición según evidencia, idempotencia y bloqueo sincrónico.
- Corregidas. El contrato real utiliza la identidad de la sesión y
  la clave en una cabecera. Se añadió preparación previa para
  cubrir una respuesta perdida antes de que se ejecute el POST.
  La caché de saldos y movimientos corresponde a navegación RSC.
  Se usó la actualización de Next.js en ese flujo.
- Descartadas. Copia automática del overlay, persistencia en el
  navegador, reenvío ante incertidumbre y liberación automática
  con una consulta sin comprobante. La clasificación está
  implementada en el gateway y sus resultados discriminados.
- Verificación. Pasaron 782 pruebas con integración, la auditoría
  con el umbral alto, la compilación, 29 pruebas de API, 45 E2E
  por proyecto y 14 del catálogo. El informe señala la inyección
  determinista en integración y el alcance de los fixtures E2E.

### Refuerzo de cobertura de las rutas de transferencias

El usuario aprobó ampliar las pruebas de captura, comprobante y
disponibilidad de confirmación. Se añadieron 21 casos deterministas
sobre autorización, recuperación de reservas y fallos de lectura.
Se conservaron el código productivo y los umbrales de Vitest.

`npm run test:coverage` devolvió 0. Pasaron 798 pruebas y se
omitieron cinco integraciones opcionales que requieren el mock
externo. La cobertura global subió de 85,73 % a 87,98 % en líneas,
de 85,28 % a 87,80 % en sentencias, de 85,33 % a 86,53 % en
funciones y de 83,21 % a 86,32 % en ramas. También se cumplieron
los umbrales de dominio.

### Ampliación de las pruebas unitarias

El usuario aprobó revisar los archivos ejecutables sin cobertura y
superar el 90 % en las cuatro métricas globales. Se añadieron 65
casos deterministas y se conservaron el código productivo, los
umbrales y las exclusiones de Vitest.

- Las suites de rutas y composición cubrieron contactos, cartera,
  sesión, Home, Login, cierre de sesión y el catálogo de componentes.
- Las suites de transferencias cubrieron captura y revisión,
  reconocimiento, propiedad del destinatario, validación del
  agregado, recuperación tras perder una respuesta y fallos al
  revalidar la sesión o refrescar una ruta.
- Las suites de infraestructura cubrieron los clientes HTTP, la
  cancelación de esperas, el reloj y el generador de identificadores.
  La prueba del registro de operaciones inciertas comprobó su
  comportamiento local entre propietarios y claves.

`npm run test:coverage` devolvió 0. Pasaron 863 pruebas y se
omitieron cinco integraciones opcionales en la corrida predeterminada.
Las cinco pasaron por separado con `RUN_MOCK_INTEGRATION=true` y
JSON Server sobre el fixture aislado de pruebas.

La cobertura global subió de 87,98 % a 96,40 % en líneas, de
87,80 % a 96,14 % en sentencias, de 86,53 % a 99,51 % en funciones
y de 86,32 % a 92,53 % en ramas. Los umbrales de dominio también
se cumplieron.

De los 41 archivos ejecutables sin cobertura, 39 se ejercitaron
con las suites nuevas. Siguen en cero
`app/composition/transactions/uncertain-operations.constant.ts`
y `app/modules/authentication/presentation/login/login-error-messages.constant.ts`.
La búsqueda de referencias encontró únicamente sus declaraciones.
Se probó la clase de operaciones inciertas y los mensajes públicos
del formulario activo mediante sus contratos y flujos respectivos.
