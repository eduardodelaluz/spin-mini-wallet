# Seguridad del Backend for Frontend

## Objetivo

Establecer los mecanismos de seguridad utilizados por
el Backend for Frontend de Mini Wallet.

La aplicación representa una simulación financiera
y no implementa autenticación bancaria real.

## Controles de seguridad

| Control              | Responsabilidad                                     |
| -------------------- | --------------------------------------------------- |
| Sesión mock          | Identificar al usuario de la simulación             |
| HttpOnly             | Impedir acceso directo a la cookie desde JavaScript |
| SameSite             | Reducir solicitudes de origen cruzado               |
| Secure               | Proteger el transporte de cookies mediante HTTPS    |
| Validación de origen | Mitigar solicitudes CSRF                            |
| Joi                  | Validar información recibida                        |
| Autorización         | Restringir recursos al usuario correspondiente      |
| Problem Details      | Homologar errores HTTP                              |
| Cache-Control        | Evitar caché de información privada                 |
| Idempotencia         | Reducir duplicidad de transferencias                |
| Axios                | Controlar comunicación, cancelación y reintentos    |

## Validación de negocio

Las reglas financieras no dependen exclusivamente
de la interfaz gráfica.

El dominio y los mecanismos de aplicación validan:

- Importe mayor a cero.
- Saldo disponible.
- Destinatario obligatorio.
- Propiedad de los recursos.

## Persistencia simulada

JSON Server se utiliza exclusivamente como proveedor
de datos mockeados.

El servidor se ejecuta en una interfaz local y es
consumido mediante el Backend for Frontend.

No debe exponerse directamente al navegador en un
despliegue compartido.

## Limitaciones

- No existe autenticación financiera real.
- JSON Server no proporciona transacciones ACID.
- Los bloqueos en memoria tienen alcance local.
- La idempotencia no garantiza coordinación distribuida.
- La política CSP inicial requiere ampliación al integrar la UI.

## Referencias técnicas

- OWASP Application Security Verification Standard.
- OWASP API Security Top 10.
- OWASP Cross-Site Request Forgery Prevention Cheat Sheet.
- RFC 9457: Problem Details for HTTP APIs.
