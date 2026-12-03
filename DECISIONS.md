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
