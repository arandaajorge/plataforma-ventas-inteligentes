# Connect — Bandeja de contactos nuevos

## Contrato de recepción
- Solo cuentas verificadas y habilitadas; identidad por account_id y external_sender_id.
- Guardar texto entrante de remitentes nuevos en bandeja privada, sin crear consentimiento ni enviar mensajes.
- Reservar identificador e insertar mensaje en una sola transacción. Confirmar duplicados por cuenta, remitente y contenido exacto, tanto en bandeja como en mensajes vinculados.
- No fusionar contactos por nombre. Vinculación explícita a lead de la misma empresa, mediante operación transaccional y autorizada.
- No exponer datos al navegador hasta definir políticas de acceso por rol y asignación.
- Definir retención, eliminación y límites por cuenta antes de activar recepción real.

## Pruebas de aceptación
1. Cuenta no verificada: ningún registro.
2. Remitente nuevo: mensaje pendiente, sin lead ni consentimiento automático.
3. Reintento idéntico: un solo mensaje.
4. Identificador repetido con contenido diferente: conflicto.
5. Fallo de inserción: rollback de reserva.
6. Vinculación cruzada entre empresas: rechazada.
7. Vinculación concurrente y recepción: ningún mensaje perdido.
8. Baja o ausencia de consentimiento: ningún envío comercial.

Estado: especificación pendiente de implementación SQL y pruebas. Mantener receptor desactivado.
