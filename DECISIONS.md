# Decisiones arquitectónicas

Este documento registra las decisiones técnicas
adoptadas durante el desarrollo.

## ADR-001: Uso de Next.js App Router

Estado: propuesto para implementación.

### Contexto

El challenge solicita Next.js y TypeScript, permitiendo
seleccionar una estrategia de navegación.

### Decisión

Utilizar App Router.

### Justificación

Permite organizar rutas, layouts, Server Components
y Route Handlers dentro del mismo framework.

### Alternativas

Pages Router.

### Consecuencias

Debemos diferenciar correctamente los componentes
de servidor y los componentes cliente.

## ADR-002: Arquitectura modular y hexagonal

Estado: propuesto para implementación.

### Decisión

Organizar el proyecto por módulos de negocio y separar
dominio, aplicación, infraestructura y presentación.

### Justificación

Reduce el acoplamiento y facilita las pruebas
independientes de las reglas financieras.

### Consecuencias

Introduce estructura adicional que deberá mantenerse
proporcional al alcance del challenge.

## ADR-003: TypeScript estricto y documentación

Estado: propuesto para implementación.

### Decisión

Utilizar tipado estricto, contratos explícitos y
documentación TSDoc en español.

### Justificación

Favorece la comprensión del código y previene errores
de integración entre componentes del sistema.

## ADR-004: Estrategia de pruebas

Estado: propuesto para implementación.

### Decisión

Utilizar Vitest para pruebas unitarias e integración
y Playwright para pruebas de extremo a extremo.

### Justificación

Permite validar reglas de negocio rápidamente y
certificar recorridos desde un navegador real.

## ADR-005: Instalación progresiva de dependencias

Estado: propuesto para implementación.

### Decisión

Instalar herramientas funcionales cuando exista
una necesidad identificada.

### Justificación

Evita dependencias innecesarias y reduce
la complejidad inicial del proyecto.

## ADR-006: Representación monetaria

Estado: propuesto para implementación.

### Decisión

Utilizar centavos enteros seguros mediante
Value Objects inmutables.

### Justificación

Evitar errores de precisión decimal y centralizar
las invariantes monetarias.

## ADR-007: Result Pattern

Estado: propuesto para implementación.

### Decisión

Representar los errores esperados mediante
uniones discriminadas de TypeScript.

### Justificación

Hacer explícitos los posibles resultados
de las operaciones financieras.

## ADR-008: Idempotencia y atomicidad

Estado: propuesto para implementación.

### Decisión

Definir un puerto especializado para confirmar
transferencias de manera atómica e idempotente.

### Justificación

Evitar cargos duplicados e inconsistencias
durante reintentos y operaciones concurrentes.

### Limitaciones

La garantía efectiva depende de la implementación
de infraestructura prevista para la Fase 3.

## ADR-009: Independencia entre módulos

Estado: propuesto para implementación.

### Decisión

Evitar dependencias directas entre los dominios
internos de diferentes módulos.

### Justificación

Reducir el acoplamiento y facilitar la evolución
independiente de cada funcionalidad.

## ADR-010: Servicios simulados mediante JSON Server

### Estado

Propuesto para implementación.

### Contexto

El challenge requiere una aplicación financiera
simulada con servicios REST y API Routes.

No exige un motor de base de datos real.

### Decisión

Utilizar JSON Server como proveedor de datos
simulados y Axios como cliente HTTP.

Next.js actuará como Backend for Frontend.

### Justificación

- Reduce el esfuerzo de infraestructura.
- Permite demostrar consumo avanzado de servicios.
- Facilita la creación de datos reproducibles.
- Conserva la arquitectura hexagonal.
- Permite validar errores de comunicación.

### Consecuencias

JSON Server no garantiza transacciones ACID.

El estado financiero se almacenará mediante
un agregado de persistencia por cartera.

La confirmación utilizará mecanismos de
idempotencia y exclusión mutua dentro
del proceso de aplicación.

### Limitaciones

No existe garantía de concurrencia distribuida.

El modelo no está diseñado para manejar
operaciones financieras reales.

### Evolución

Los repositorios HTTP podrán sustituirse por
adaptadores hacia servicios financieros reales
sin modificar las reglas del dominio.

## ADR011: Cliente HTTP desacoplado mediante Axios

### Estado

Propuesto para implementación.

### Decisión

Implementar un puerto HttpClient independiente
de Axios y un adaptador AxiosHttpClient.

Utilizar instancias independientes para
el navegador y el servidor.

### Justificación

- Facilitar la sustitución del transporte.
- Centralizar errores y configuración.
- Evitar dependencias de Axios en el dominio.
- Facilitar pruebas unitarias.
- Controlar reintentos y cancelaciones.

### Alternativas consideradas

- Consumo directo de Axios.
- Fetch API.
- Axios Retry.
- Interceptores recursivos.

### Consecuencias

Se incorpora una abstracción adicional,
justificada por la necesidad de reutilizar
el comportamiento HTTP.

Los reintentos se controlan desde el adaptador
y no mediante interceptores recursivos.

### Limitaciones

La infraestructura HTTP no implementa
reglas financieras ni garantiza idempotencia
del lado del servidor.

## ADR012: Validación y adaptación de datos externos

### Estado

Propuesto para implementación.

### Decisión

Utilizar DTO, esquemas Joi y Mappers para
transformar datos externos en entidades.

Los repositorios dependerán del puerto
HttpClient y no directamente de Axios.

### Justificación

TypeScript no valida respuestas externas
durante la ejecución.

La separación facilita pruebas unitarias,
sustitución de infraestructura y mantenimiento.

### Alternativas consideradas

- Utilizar directamente las respuestas HTTP.
- Convertir interfaces DTO en entidades.
- Incorporar Joi dentro del dominio.

### Consecuencias

Se requiere mantener sincronizados los DTO
y los esquemas de validación.

Se reduce el acoplamiento entre el dominio
y los servicios externos.

### Limitaciones

JSON Server es una herramienta de simulación.

No proporciona garantías de concurrencia,
integridad referencial o transacciones
equivalentes a una base de datos productiva.

## ADR013: Ejecución e idempotencia de transferencias

### Estado

Propuesto para implementación.

### Contexto

El challenge requiere simular cinco escenarios
de confirmación y validar las reglas financieras.

### Decisión

Utilizar un puerto de ejecución financiera,
un proveedor de escenarios sustituible,
un mutex local y registros de idempotencia
dentro del agregado Wallet.

### Justificación

La solución permite demostrar validaciones,
concurrencia, recuperación de errores y
prevención de cargos duplicados sin incorporar
infraestructura externa innecesaria.

### Alternativas consideradas

- Ejecutar directamente un PATCH desde la UI.
- Utilizar únicamente el estado del botón.
- Incorporar Redis para bloqueo distribuido.
- Utilizar una base de datos transaccional.

### Consecuencias

Las operaciones de una cartera se serializan
dentro de un mismo proceso.

Los comprobantes pueden recuperarse mediante
la clave de idempotencia.

Las garantías están limitadas por JSON Server.

### Evolución productiva

Utilizar persistencia transaccional,
restricciones únicas de idempotencia,
registro durable de operaciones en curso,
control de concurrencia y auditoría financiera.

## ADR013: Implementación del BFF mediante Route Handlers

### Estado

Aceptado para el alcance del reto.

### Contexto

La aplicación necesita consumir servicios REST
simulados sin exponer directamente JSON Server al navegador.

### Decisión

Utilizar los Route Handlers de Next.js como
Backend for Frontend (BFF).

### Justificación

- Centralizar la validación de solicitudes HTTP.
- Mantener los servicios internos fuera del alcance directo
  del navegador.
- Separar las responsabilidades de presentación, aplicación
  e infraestructura.
- Centralizar la gestión de sesión y autorización.
- Normalizar las respuestas y los errores HTTP.

### Consecuencias

El navegador consume exclusivamente las
rutas públicas del BFF. El servidor utiliza una instancia
independiente de Axios para consumir JSON Server.

## ADR014: Gestión de sesión mediante JWT y cookies HttpOnly

### Estado

Aceptado para el entorno simulado.

### Decisión

Utilizar una cookie HttpOnly para almacenar
el token de sesión, con SameSite y Secure cuando corresponda.

### Justificación

Evitar el acceso directo al token desde
JavaScript y centralizar la validación de sesión en el servidor.

### Limitaciones

La autenticación es simulada. No representa
un mecanismo de autenticación financiera productivo.

## ADR015: Normalización de errores mediante RFC 9457

### Estado

Aceptado.

### Decisión

Utilizar Problem Details para representar
errores HTTP de manera consistente.

### Justificación

Facilitar el consumo de errores desde
la interfaz, evitar respuestas inconsistentes y prevenir
la exposición de detalles internos.

### ADR016: Validación de contratos mediante Joi

### Estado

Aceptado.

### Decisión

Validar parámetros, cuerpos de solicitudes
y respuestas de servicios externos mediante Joi.

### Justificación

El tipado de TypeScript no garantiza
la validez de los datos durante la ejecución.

## ADR017: Protección CSRF y autorización de recursos

### Estado

Aceptado para el alcance del reto.

### Decisión

Validar el origen de las solicitudes que
modifican información y obtener el identificador del usuario
desde la sesión del servidor.

### Justificación

Reducir riesgos de CSRF y prevenir
consultas o modificaciones de recursos pertenecientes
a otros usuarios.

## ADR018: Reconciliación de operaciones inciertas

### Estado

Aceptado con limitaciones.

### Contexto

Una falla de comunicación no garantiza
que una transferencia haya sido rechazada.

### Decisión

Registrar temporalmente las operaciones
cuyo resultado sea desconocido y bloquear nuevas
transferencias hasta recuperar un resultado concluyente.

### Justificación

Reducir el riesgo de duplicar transferencias
o descontar el saldo más de una vez.

### Limitaciones

- El registro de operaciones inciertas reside en memoria.
- No existe coordinación entre múltiples procesos.
- JSON Server no proporciona garantías ACID.
- La recuperación depende de la información persistida.

### Evolución futura

Implementar almacenamiento duradero,
transacciones atómicas, idempotencia persistente y procesos
de reconciliación.

### ADR019: Certificación y aislamiento del Backend for Frontend

### Estado

Propuesto.

### Contexto

El proyecto utiliza Next.js como Backend for Frontend,
Axios como cliente HTTP y JSON Server como proveedor
de datos simulados.

Las pruebas de integración necesitan ejecutarse
sin modificar los datos utilizados durante el desarrollo.

Adicionalmente, las operaciones financieras requieren
validaciones reproducibles y escenarios controlados.

### Decisión

Utilizar una instancia independiente de JSON Server
para las pruebas automatizadas.

Separar las pruebas HTTP del BFF de las pruebas
E2E de interfaz gráfica mediante configuraciones
independientes de Playwright.

Conservar Vitest para las pruebas unitarias y de
integración de infraestructura.

### Justificación

- Evitar contaminación de datos entre ambientes.
- Facilitar la reproducción de errores.
- Validar los contratos HTTP reales.
- Verificar autorización y propiedad de recursos.
- Evitar dependencias innecesarias de la interfaz gráfica.
- Mantener la arquitectura y convenciones existentes.

### Seguridad

Los recursos privados deben validar la sesión y la
propiedad del recurso.

Las operaciones de escritura no deben reintentarse
automáticamente ante resultados inciertos.

Los datos financieros no deben almacenarse en caché.

### Limitaciones

JSON Server no proporciona garantías transaccionales
ACID ni coordinación distribuida.

Las garantías de concurrencia e idempotencia se limitan
a los mecanismos implementados en la simulación.

### Alternativas consideradas

- Utilizar la persistencia de desarrollo para las pruebas.
- Simular todos los repositorios durante las pruebas HTTP.
- Incorporar una base de datos transaccional.

Las alternativas anteriores se descartan para mantener
el equilibrio entre reproducibilidad, alcance del reto
y simplicidad de implementación.

### Trabajo futuro

En un sistema financiero real sería necesario utilizar
persistencia transaccional, restricciones de unicidad,
autenticación robusta y mecanismos de reconciliación
duraderos.

### ADR020: Design System interno

### Estado

Propuesto.

### Contexto

Mini Wallet requiere una interfaz consistente,
responsive, accesible y fácil de mantener.

La aplicación dispone de un dominio financiero
independiente y de un Backend for Frontend.

### Decisión

Implementar un Design System interno dentro de
shared/presentation/design-system.

Utilizar Tailwind CSS 4 y Design Tokens semánticos.

Utilizar Class Variance Authority para representar
variantes visuales de los componentes.

Conservar componentes funcionales de React y
contratos independientes de TypeScript.

### Justificación

- Reducir duplicidad de estilos.
- Mantener consistencia visual.
- Facilitar las pruebas de componentes.
- Evitar dependencias hacia módulos financieros.
- Favorecer la accesibilidad.
- Mantener un alcance adecuado para el challenge.

### Estrategia de renderizado

Los componentes visuales no deben convertirse
innecesariamente en Client Components.

Las fronteras de cliente se establecerán en
formularios y componentes interactivos que
requieran estado, eventos o APIs del navegador.

### Seguridad

Los componentes visuales no sustituyen las
validaciones de dominio, autorización,
idempotencia ni controles del BFF.

### Alternativas consideradas

- Material UI.
- Librerías externas de componentes.
- Design System como paquete npm independiente.
- Storybook como catálogo visual.

Estas alternativas no se incorporan inicialmente
para reducir la complejidad del challenge.

### Limitaciones

- Se implementa únicamente un tema claro.
- No existe un editor visual de temas.
- No se publica como paquete independiente.
- Las pruebas automatizadas de accesibilidad
  no sustituyen una evaluación manual completa.

### Trabajo futuro

Evaluar Storybook, temas dinámicos, pruebas de
regresión visual y publicación independiente
si el proyecto aumenta su alcance.

## ADR021: Autenticación y gestión de estado de sesión

### Estado

Propuesto. Pendiente de certificación de la fase 5.

### Contexto

La aplicación requiere un mecanismo simulado de
autenticación mediante correo electrónico o teléfono.

El proyecto cuenta con un BFF, infraestructura HTTP,
validación de solicitudes y componentes visuales
reutilizables.

### Decisión

Se utilizará React Hook Form para administrar los
formularios y Joi para validar la información capturada.

TanStack Query administrará el ciclo de vida de las
operaciones asíncronas de autenticación.

La sesión será administrada por el BFF mediante una
cookie HttpOnly.

No se almacenarán tokens de autenticación en
localStorage, sessionStorage ni Zustand.

Las páginas utilizarán Server Components cuando
no requieran interacción directa del usuario.

Los formularios interactivos utilizarán Client
Components.

La comunicación con el BFF reutilizará el cliente
HTTP existente.

### Justificación

Esta estrategia separa la gestión del formulario,
el estado remoto y la sesión autenticada.

Evita duplicar la infraestructura de autenticación
implementada anteriormente.

También facilita las pruebas unitarias, reduce el
acoplamiento y limita la exposición de credenciales
al código JavaScript del navegador.

### Seguridad

La validación del navegador no sustituye la
validación del servidor.

Cada endpoint privado debe verificar la sesión
y los permisos correspondientes.

Los errores visibles no deben revelar información
interna ni confirmar la existencia de usuarios.

Los reintentos automáticos de autenticación
se encuentran deshabilitados.

### Limitaciones

El mecanismo de autenticación es demostrativo.

No implementa contraseñas, OTP, MFA ni un proveedor
externo de identidad.

No debe considerarse un mecanismo de autenticación
financiera listo para producción.

### Consecuencias

Los componentes visuales no administran directamente
cookies ni tokens.

El cierre de sesión debe limpiar los datos privados
almacenados en el cliente.

Las pruebas deben acreditar la persistencia de la
sesión, las restricciones de navegación y los
controles de autorización del BFF.

## ADR022: Protección de navegación mediante Next.js Proxy

### Estado

Propuesto, pendiente de certificación integral.

### Contexto

La aplicación requiere separar las rutas públicas de las
privadas y conservar la sesión simulada mediante una
cookie HttpOnly.

### Decisión

Se incorpora proxy.ts utilizando la convención de Next.js 16.

El Proxy realiza una comprobación preliminar de la
existencia de la cookie de sesión.

La validación efectiva del JWT y la autorización de
recursos permanecen en el servidor y el BFF.

### Justificación

- Evitar solicitudes innecesarias hacia páginas privadas.
- Mantener el Proxy libre de consultas HTTP.
- Separar navegación y autorización.
- Reutilizar los mecanismos de sesión existentes.
- Evitar duplicar la implementación de autenticación.

### Casos especiales considerados

- Cookie inexistente.
- Cookie vacía.
- JWT manipulado.
- JWT expirado.
- Acceso directo a rutas privadas.
- Redirecciones infinitas.
- Acceso independiente a los endpoints de API.

### Limitaciones

La existencia de una cookie no demuestra que una
sesión sea válida.

El Proxy no sustituye la autorización del servidor.

La autenticación implementada corresponde a una
simulación para el challenge técnico.

### Mejoras futuras

Para una aplicación productiva se evaluaría integrar
un proveedor de identidad, revocación de sesiones,
rotación de credenciales y observabilidad de eventos
de autenticación.

## ADR023: Renderizado híbrido de Home y Wallet

### Estado

Propuesto. Pendiente de certificación.

### Contexto

Home requiere presentar información personalizada,
saldo disponible y movimientos recientes.

El proyecto dispone de casos de uso, infraestructura
HTTP, mecanismos de sesión y un Design System interno.

### Decisión

Se utilizarán Server Components para recuperar
la información inicial de Home.

Los casos de uso existentes se ejecutarán directamente
desde la raíz de composición.

Las consultas independientes podrán ejecutarse
en paralelo después de verificar la sesión.

Los modelos de presentación serán serializables
y no expondrán entidades completas del dominio.

Los componentes interactivos utilizarán fronteras
cliente cuando sea necesario.

### Justificación

Esta estrategia reduce solicitudes adicionales
desde el navegador y evita duplicar infraestructura.

También permite separar la recuperación de datos,
la presentación visual y las reglas de negocio.

### Manejo de errores

Los errores de Wallet y movimientos se representan
de manera independiente.

Next.js administra los estados de carga mediante
Suspense y los errores inesperados mediante
Error Boundaries.

### Seguridad

El identificador del usuario procede exclusivamente
de una sesión validada.

No se utilizará caché global compartida para
información financiera personalizada.

Los mensajes técnicos no serán expuestos
directamente al usuario.

### Limitaciones

La información financiera es simulada.

Los movimientos utilizan inicialmente una descripción
genérica porque la entidad Transaction no expone
necesariamente el nombre del destinatario.

La consistencia de las consultas paralelas no
representa una fotografía transaccional atómica.

### Mejoras futuras

Evaluar un modelo de lectura enriquecido para
los movimientos financieros.

Incorporar mecanismos de actualización de información
después de confirmar una transferencia.

Evaluar observabilidad, paginación y consistencia
de lecturas en un entorno productivo.

## ADR024: Consolidación de rutas y aislamiento de pruebas E2E

### Estado

Propuesto. Pendiente de validación.

### Contexto

Durante la integración de Home se detectó un
conflicto entre dos páginas que resolvían
a la misma ruta pública.

También se identificó que las pruebas E2E
requieren una instancia independiente del
servidor de datos simulados.

### Decisión

- Consolidar Home dentro del Route Group privado.
- Eliminar las páginas duplicadas después de
  integrar su funcionalidad.
- Conservar un único RootLayout.
- Mantener la autorización efectiva en las
  páginas y mecanismos de acceso a datos.
- Ejecutar Next.js y JSON Server durante el
  desarrollo funcional.
- Utilizar datos independientes para pruebas
  de API y pruebas E2E.
- Incorporar pruebas de regresión de navegación.

### Justificación

Los Route Groups permiten organizar páginas
sin modificar las rutas públicas.

El aislamiento de datos reduce la dependencia
entre ambientes y facilita la reproducción
de errores.

### Limitaciones

JSON Server no proporciona garantías
transaccionales equivalentes a una base
de datos productiva.

La inicialización de datos E2E se realiza
por ejecución de la suite y no por cada prueba.

Las pruebas que modifiquen información
financiera deberán disponer de mecanismos
adicionales de aislamiento.

## ADR024: Captura monetaria y estado de transferencia

### Estado

Propuesto. Pendiente de certificación.

### Contexto

El flujo de nueva transacción requiere capturar
un importe, seleccionar un destinatario y
presentar un resumen antes de confirmar.

### Decisión

Los formularios representarán los importes
mediante cadenas de texto.

Los importes validados se convertirán en
números enteros expresados en centavos.

Se reutilizarán los Value Objects y las
políticas de dominio existentes.

React Hook Form administrará la captura.

Joi validará la estructura y el formato.

TanStack Query administrará los datos remotos.

Zustand conservará temporalmente el borrador
entre las pantallas de captura y revisión.

### Justificación

La separación de responsabilidades evita
duplicar información y reglas de negocio.

La representación mediante centavos reduce
problemas de precisión monetaria.

### Seguridad

El borrador no se persistirá en localStorage
ni sessionStorage.

Las validaciones realizadas en el navegador
no sustituyen las validaciones del servidor.

### Limitaciones

Una recarga completa del navegador eliminará
el borrador almacenado en memoria.

La captura utiliza el punto como separador
decimal y admite hasta dos posiciones.

No se admiten conversiones entre monedas.

### Mejoras futuras

Evaluar una estrategia monetaria para múltiples
monedas y cantidades de mayor precisión.

Evaluar mecanismos seguros de recuperación
de borradores cuando exista un requerimiento
funcional que lo justifique.

## ADR025: Administración de contactos mediante Gateway

### Estado

Propuesto. Pendiente de certificación.

### Contexto

La creación de transferencias requiere consultar
contactos favoritos y registrar destinatarios.

El proyecto dispone de repositorios HTTP
utilizados por los casos de uso del servidor.

### Decisión

Se incorpora un puerto ContactsGateway
para representar las operaciones disponibles
desde el navegador.

El adaptador HttpContactsGateway reutiliza
el cliente HTTP existente y valida las
respuestas mediante Joi.

TanStack Query administra la caché y
las mutaciones.

Los componentes reciben sus dependencias
mediante contratos explícitos.

### Justificación

Se evita acoplar la interfaz a Axios
y a los repositorios del servidor.

Se facilita la sustitución de dependencias
durante las pruebas unitarias.

No se realizan actualizaciones optimistas
para operaciones de registro.

### Seguridad

El propietario del contacto se obtiene
desde la sesión del servidor.

Las solicitudes POST no se reintentan
automáticamente.

La caché se limpia al cambiar de sesión.

### Limitaciones

La infraestructura utiliza JSON Server.

Las respuestas HTTP deben homologarse
con los contratos efectivos del BFF.

Los errores de negocio deben clasificarse
mediante códigos tipados.

### Mejoras futuras

Incorporar aislamiento de caché por sesión.

Implementar reconciliación específica
para registros con resultado incierto.

Evaluar paginación y búsqueda de contactos
cuando el volumen de información lo requiera.

## ADR26: Gestión del borrador mediante Zustand

### Estado

Propuesto. Pendiente de certificación.

### Contexto

El flujo de transferencia requiere conservar
información entre las pantallas de captura
y revisión.

React Hook Form administra la captura local,
mientras que TanStack Query administra
la información remota.

### Decisión

Se utiliza Zustand Vanilla mediante
una factory de stores independientes.

React Context distribuye la instancia
del store a los componentes consumidores.

El proveedor se incorpora al layout
de transferencias de Next.js.

### Justificación

Se evita utilizar un singleton global
durante el renderizado del servidor.

Se facilita el aislamiento de instancias
y la implementación de pruebas unitarias.

Se conserva el estado durante la navegación
entre páginas que comparten el layout.

### Seguridad

No se utiliza persistencia en el navegador.

No se almacenan tokens ni información
de autenticación.

Las operaciones pendientes o inciertas
no pueden modificarse arbitrariamente.

Las claves de idempotencia se conservan
durante el intento lógico de transferencia.

### Alternativas evaluadas

- React Context con useReducer.
- Zustand mediante un hook global.
- Redux Toolkit.
- Persistencia en sessionStorage.

### Limitaciones

El borrador se pierde después de una recarga.

La recuperación de operaciones inciertas
requiere reconciliación con el servidor.

La política de reintentos después de rechazos
definitivos debe homologarse con el BFF.

### Mejoras futuras

Incorporar recuperación de operaciones
pendientes desde el servidor.

Evaluar aislamiento explícito del store
mediante un identificador de sesión.

## ADR027: Composición del formulario de transferencia

### Estado

Propuesto. Pendiente de integración y certificación.

### Contexto

La captura de una transferencia requiere
coordinar el importe, el saldo disponible
y la selección de destinatarios.

El proyecto dispone de componentes,
objetos de valor, casos de uso y mecanismos
de gestión de estado desarrollados previamente.

### Decisión

Se reutilizan React Hook Form, Joi,
TanStack Query y Zustand.

El saldo inicial se recupera mediante
un Server Component.

Las interacciones se delegan a componentes
cliente.

El selector de destinatarios se integra
mediante composición.

Los formularios HTML permanecen separados.

### Justificación

Se evita duplicar reglas de negocio,
repositorios y mecanismos de estado.

Se mantiene la independencia entre
presentación e infraestructura.

Se facilita la implementación de pruebas
unitarias mediante dependencias controladas.

### Casos límite

- Importe vacío.
- Importe cero o negativo.
- Más de dos decimales.
- Saldo insuficiente.
- Destinatario inexistente.
- Regreso desde revisión.
- Recarga completa del navegador.
- Operación pendiente de resolución.

### Limitaciones

El saldo inicial puede quedar desactualizado.

La revisión todavía no ejecuta operaciones.

La recuperación de operaciones inciertas
requiere mecanismos adicionales del servidor.

### Mejoras futuras

Revalidar el saldo y el destinatario
antes de confirmar.

Incorporar reconciliación de operaciones.

Completar las pruebas de navegación
y accesibilidad.

## ADR028: Renderizado autenticado y resumen de revisión de transferencia

### Estado

Aceptado para la fase 7.6.

### Contexto

La pantalla de revisión necesita reunir el importe
del borrador, el destinatario seleccionado y el
saldo disponible del titular. La sesión y el
saldo se resuelven por petición, mientras
que el borrador se conserva en memoria durante
la navegación.

### Decisión

La ruta `/transactions/review` verifica la sesión
en el servidor y consulta el saldo con el
identificador del usuario autenticado. El
estado de carga del segmento permite
prerenderizar la estructura de la ruta
mientras se resuelven los datos de la petición.

La pantalla deriva el resumen del borrador de
Zustand, los contactos favoritos consultados
a través del BFF y el saldo recuperado en el
servidor. Reutiliza la validación monetaria de
la captura y calcula el saldo estimado en centavos.

### Justificación

Se aplican las mismas reglas al capturar y revisar
una transferencia. El resumen se calcula a partir
de los datos existentes y evita mantener una
copia independiente que pueda quedar desactualizada.

### Seguridad

El saldo se consulta para el titular de la sesión
y el BFF conserva la autorización sobre los contactos.
La pantalla recibe el saldo en centavos y obtiene
los favoritos mediante el gateway existente.

### Limitaciones

El saldo y los contactos son instantáneas. Al
ejecutar la transferencia, el servidor deberá
revalidar el saldo, la disponibilidad del
destinatario y su pertenencia al usuario.

### Verificación

Se comprobó en Chromium que dos cuentas semilla
con saldos distintos ven el saldo y el destinatario
correspondientes a su sesión. También se verificó
la redirección a Login al abrir la revisión sin
sesión.

## ADR029: Edición y cancelación del borrador desde la revisión

### Estado

Aceptado para la fase 7.6.

### Contexto

Desde la revisión, el usuario puede volver a la
captura o descartar el borrador. El estado de la
operación puede cambiar entre el renderizado de la
pantalla y la ejecución de una acción.

### Decisión

Editar regresa a la captura y conserva el borrador y su
clave de idempotencia. Cancelar comprueba que el borrador
siga editable, lo limpia y vuelve a Inicio. Ambas
acciones consultan el estado vigente del store al
ejecutarse y quedan bloqueadas durante operaciones en
estado `submitting` o `uncertain`.

La confirmación se muestra deshabilitada. El alcance de
la fase termina en la revisión del borrador.

### Justificación

Consultar el store al ejecutar la acción evita que un
controlador obtenido en un render anterior edite o
cancele una operación que ya se bloqueó. Conservar la
clave al volver a captura mantiene la identidad del
intento mientras el importe y el destinatario sigan
siendo los mismos.

### Limitaciones

El borrador se pierde al recargar el navegador porque
se conserva en memoria. La recuperación de operaciones
inciertas requiere reconciliación con el servidor.

### Verificación

Las pruebas comprobaron la conservación de la clave, la
limpieza al cancelar y el bloqueo de acciones obtenidas
antes de la transición a un estado pendiente. En Chromium
se verificó el recorrido de captura, revisión, edición y
cancelación, con cero solicitudes `POST` a `/api/v1/transactions`.

## ADR030: Protección de navegación y ciclo de vida del borrador

### Estado

Propuesto para la fase 7.7, pendiente de certificación.

### Contexto

El borrador se conserva en memoria durante la navegación
entre captura y revisión. Un acceso directo, una recarga
o el historial del navegador pueden llevar al usuario a
una ruta incompatible con el estado vigente.

### Decisión

Mantener la verificación de sesión en servidor y aplicar
una política de navegación en cliente dentro del
proveedor existente.

La revisión sin borrador redirige a captura mediante
reemplazo del historial. Los estados `submitting` y
`uncertain` impiden editar o cancelar.

La cancelación explícita tiene prioridad sobre la
redirección por borrador vacío.

El cierre de sesión limpia la caché privada y descarta
el estado local.

No se agrega persistencia del borrador ni se modifica
la confirmación deshabilitada.

### Justificación

Separar la política de navegación de la autorización
permite probar las transiciones sin duplicar mecanismos
de seguridad.

Conservar el proveedor compartido mantiene la identidad
del intento al editar y evita recuperar borradores
cancelados mediante el historial.

### Limitaciones

La memoria del navegador no garantiza recuperación
tras recarga, cierre de pestaña o cambio de sesión.

La reconciliación de operaciones inciertas requiere
el servidor y corresponde a la fase 8.

La política no intercepta todos los mecanismos de
salida del navegador ni reemplaza la autorización
del BFF.

### Verificación

Pendiente de ejecutar pruebas unitarias, de integración
y Chromium en el repositorio real.

Se verificará acceso directo, recarga, historial,
edición, cancelación, cambio de sesión y bloqueo de
operaciones pendientes, sin solicitudes POST a
`/api/v1/transactions`.

Registrar resultados reales antes de cambiar el estado
a aceptado.

## ADR031: Certificación integral previa a la ejecución de transferencias

### Estado

Aceptado. Fase 7.8 acreditada con cobertura real de `app`.

### Contexto

El flujo de autenticación, consulta de saldo, captura,
revisión y navegación debe acreditarse antes de habilitar
la ejecución de operaciones financieras.

### Decisión

Certificar el flujo mediante pruebas unitarias, de
integración y E2E con datos sintéticos aislados.
Conservar los umbrales de calidad y verificar seguridad,
accesibilidad, navegación y comportamiento responsive.

Comprobar que el flujo no emite solicitudes POST a
`/api/v1/transactions` y que el agregado de wallet no cambia.

Corregir únicamente defectos reproducibles y mantener
la confirmación deshabilitada.

### Justificación

Una base verificable reduce regresiones al incorporar
idempotencia, ejecución y reconciliación en la fase 8.

El aislamiento evita alterar datos de desarrollo y
permite reproducir los escenarios de prueba.

### Limitaciones

JSON Server no reproduce garantías transaccionales de
producción. Las pruebas automatizadas de accesibilidad
no equivalen a una auditoría completa de WCAG.

La recuperación de operaciones inciertas queda fuera
del alcance de esta fase.

### Verificación

Pasaron 671 pruebas unitarias, 18 de integración y 29 de API.
Chromium aprobó 43 casos en escritorio y 43 en móvil.
El recorrido por teclado registró cero solicitudes POST a
`/api/v1/transactions` y conservó intactos los dos agregados
de wallet de la semilla en cada ejecución.

La medición inicial de `app` quedó por debajo de los umbrales.
La reevaluación con 754 pruebas, incluida la integración, alcanzó
87,02 % en líneas, 86,99 % en sentencias, 86,52 % en funciones y
85,26 % en ramas. Pasaron los umbrales globales y de dominio.
La restauración BFCache nativa no se reprodujo. La prueba con
eventos simulados verificó el ocultamiento y la revalidación.

El [informe de certificación](docs/testing/transaction-flow-certification.md)
documenta los 26 escenarios, los resultados y los criterios pendientes.

## ADR032: Confirmación de transferencia e idempotencia

### Estado

Aceptado para la fase 8.1 en el entorno demostrativo de una instancia.

### Contexto

La confirmación modifica saldo y movimientos. Una respuesta perdida
puede ocurrir antes o después de que el motor registre el débito.
Un bloqueo en memoria del navegador desaparece al recargar.

### Decisión

Reutilizar el BFF, el motor financiero y el borrador existente.
Bloquear sincrónicamente el borrador revisado y conservar su clave.
Ejecutar la mutación sin reintentos automáticos.

Reservar la clave y la huella en el agregado antes del POST.
Vincular la preparación, ejecución y reconocimiento al contexto de
la sesión autenticada. Mantener una operación incierta bloqueada.
Un comprobante verificado permite el reconocimiento explícito que
libera exclusivamente su reserva.

Conservar la distinción entre confirmación validada, rechazo que
garantiza ausencia de débito y resultado incierto. Actualizar la
caché de navegación y abrir el comprobante tras éxito verificado,
con una recuperación visible si alguno de esos efectos falla.

### Justificación

El bloqueo local descarta callbacks obsoletos. La reserva persistida
impide que una segunda clave ejecute un cargo mientras la cartera
tiene una operación pendiente, incluso si la respuesta se perdió.
La huella conserva la semántica de replay y conflicto.

### Limitaciones

JSON Server carece de garantías ACID, compare-and-swap y bloqueo
distribuido. La demostración usa un único proceso del BFF y conserva
el mismo archivo del mock entre reinicios. Una reserva sin resultado
comprobable permanece bloqueada. La fase 8.2 ampliará la
reconciliación y la fase 8.3 ampliará el comprobante.

### Verificación

La integración con JSON Server aislado verificó un débito de 75 000
centavos, un movimiento, una versión nueva y un registro de
idempotencia. Replay y conflicto preservaron ese agregado. El
reinicio del mock y la reconstrucción del adaptador conservaron el
bloqueo de un resultado desconocido.

Pasaron 782 pruebas de Vitest con integración, 29 casos de API,
45 E2E en escritorio, 45 E2E en móvil y 14 casos del catálogo.
Cobertura global de 85,79 % en líneas, 85,34 % en sentencias,
85,33 % en funciones y 83,31 % en ramas. El
[informe de certificación](docs/testing/transaction-confirmation-certification.md)
registra la evidencia por escenario y sus límites.
