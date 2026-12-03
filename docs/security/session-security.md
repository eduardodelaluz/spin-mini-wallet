# Seguridad de sesiones

## Alcance

La autenticación es simulada.

El inicio de sesión no verifica la propiedad
real del correo electrónico o teléfono.

## Implementación

Las sesiones utilizan JWT firmados mediante JOSE.

El token se almacena en una cookie HttpOnly.

## Controles

- Validación de firma.
- Validación de expiración.
- Restricción de algoritmo.
- Validación de emisor y audiencia.
- Cookies Secure cuando se utiliza HTTPS.
- SameSite Lax.
- Validación estricta de Origin.
- Respuestas privadas sin almacenamiento en caché.

## Limitaciones

No existe autenticación real.

No existe revocación individual de tokens.

No existe renovación automática de sesiones.

No se implementa autenticación multifactor.

La solución no debe utilizarse como sistema
de autenticación financiero productivo.
