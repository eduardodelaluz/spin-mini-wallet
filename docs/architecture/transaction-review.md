# Revisión de transferencia

La ruta `/transactions/review` verifica la sesión en el servidor y consulta
el saldo de su titular para cada petición. El layout de transferencias
mantiene el borrador de Zustand en memoria entre captura y revisión.
La pantalla reutiliza la consulta de favoritos de TanStack Query a través
del BFF autenticado.

El resumen se deriva del borrador, el saldo y el destinatario favorito.
Utiliza las reglas de dominio que emplea la captura para validar el importe.
El saldo estimado se calcula en centavos y el resumen no modifica el borrador.
El saldo y los contactos son instantáneas. La ejecución futura deberá volver
a validar saldo, disponibilidad y propiedad del destinatario en el servidor.

Editar conserva el borrador y su clave de idempotencia. Cancelar lo limpia
si sigue editable. Las operaciones en proceso o inciertas bloquean ambas
acciones. Una recarga elimina el borrador de memoria. La confirmación
permanece deshabilitada y la pantalla no ejecuta transferencias ni persiste
datos financieros en el navegador.
