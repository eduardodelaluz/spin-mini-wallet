# Revisión de transferencia

La ruta `/transactions/review` verifica la sesión en el servidor y consulta
el saldo de su titular para cada petición. El layout de transferencias
mantiene el borrador de Zustand en memoria entre captura y revisión.
La pantalla reutiliza la consulta de favoritos de TanStack Query a través
del BFF autenticado.

El resumen se deriva del borrador, el saldo y el destinatario favorito.
Utiliza las reglas de dominio que emplea la captura para validar el importe.
El saldo estimado se calcula en centavos y el resumen no modifica el borrador.
El saldo y los contactos son instantáneas. El servidor revalida el saldo, la disponibilidad y la propiedad del
destinatario al ejecutar la transferencia.

Editar conserva el borrador y su clave de idempotencia. Cancelar lo limpia
si sigue editable. Las operaciones en proceso o inciertas bloquean ambas
acciones. La confirmación explícita usa la clave original y adquiere el
bloqueo sincrónico antes de preparar y ejecutar. Una recarga descarta el
borrador local y recupera el estado de disponibilidad del servidor. Los
datos financieros permanecen fuera del almacenamiento del navegador.

Consulta el [contrato de confirmación](transaction-confirmation.md).
