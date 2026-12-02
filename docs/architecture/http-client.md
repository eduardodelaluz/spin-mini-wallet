# Infraestructura HTTP

## Objetivo

Proporcionar un mecanismo centralizado,
tipado y reutilizable para consumir servicios.

## Arquitectura

El puerto HttpClient define las operaciones
disponibles para los consumidores.

AxiosHttpClient implementa dicho puerto
mediante Axios.

## Contextos de ejecución

### Navegador

Consume exclusivamente el BFF de Next.js
mediante rutas del mismo origen.

No realiza reintentos automáticos.

### Servidor

Consume JSON Server mediante una dirección
privada y controlada.

Puede reintentar operaciones de lectura.

## Política de reintentos

Se permiten reintentos automáticos para GET
y HEAD ante errores recuperables.

Las operaciones de escritura no se
reintentan automáticamente.

Se utiliza Exponential Backoff con Full Jitter.

El encabezado Retry-After establece
una espera mínima cuando está disponible.

## Cancelación

Se utiliza AbortSignal para cancelar
solicitudes y esperas entre reintentos.

## Presupuesto de ejecución

Cada operación tiene un tiempo máximo
acumulado independiente del timeout
de cada intento.

## Seguridad

- Rutas relativas controladas.
- Redirecciones deshabilitadas en Node.js.
- Configuración privada del servidor.
- Registro exclusivo de metadatos.
- Normalización de errores.
- Sin almacenamiento de tokens en localStorage.

## Limitaciones

El tipado genérico de TypeScript no valida
automáticamente las respuestas externas.

Los repositorios deben validar los DTO
mediante esquemas Joi.

El envío de una clave de idempotencia
no garantiza por sí mismo una operación
idempotente.

## Pruebas

Las pruebas unitarias utilizan Vitest
y Axios Mock Adapter.

Las pruebas de integración utilizan
JSON Server.
