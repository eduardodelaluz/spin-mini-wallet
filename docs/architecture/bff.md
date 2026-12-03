# Backend For Frontend

## Objetivo

Separar el navegador de los servicios internos
mediante Route Handlers de Next.js.

## Responsabilidades

- Validar solicitudes.
- Verificar sesiones.
- Controlar el origen de las operaciones.
- Construir entradas para los casos de uso.
- Normalizar respuestas HTTP.
- Evitar exposición de información interna.

## Versionado

Los servicios se encuentran bajo /api/v1.

## Respuestas exitosas

Utilizan un contrato ApiResponse<TData>.

## Respuestas fallidas

Utilizan Problem Details, RFC 9457.

## Autorización

La identidad del propietario se obtiene
exclusivamente desde la sesión verificada.

## Persistencia

El navegador no consume JSON Server directamente.

## Rendering

Los Server Components pueden invocar los casos
de uso sin realizar solicitudes al propio BFF.

Los Client Components consumen los endpoints
mediante el cliente Axios configurado.
