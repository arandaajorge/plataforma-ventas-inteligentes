# Inf3x — arquitectura comercial

## Alcance
SaaS multiempresa para ventas y captación de líderes de mercadeo. La compra y afiliación se completan en enlaces oficiales del distribuidor; Inf3x no cobra productos ni distribuye comisiones. Las membresías de Inf3x son independientes.

## Modelo propuesto
- companies, company_members, categories, products: conservar datos existentes.
- partner_profiles: identidad comercial por miembro y empresa, enlaces HTTPS de compra y afiliación, estado de publicación.
- promotions: empresa, producto opcional, vigencia, condiciones y precio informativo.
- leads: empresa, socio asignado, consentimiento, origen, intención (purchase, recruitment, undecided), etapa, fecha de seguimiento.
- conversations y messages: historial por prospecto y canal, identificadores externos únicos para idempotencia.
- referral_events: clics atribuidos al socio; conversiones separadas y verificadas mediante integración externa.
- memberships: acceso a Inf3x, independiente de comisiones externas.

## Flujos
Ventas: captación autorizada → consentimiento → clasificación → recomendación → enlace oficial → seguimiento permitido.
Líderes: captación autorizada → consentimiento → experiencia e interés → oportunidad y condiciones → enlace oficial de afiliación → seguimiento permitido.

## Seguridad y criterios de aceptación
- RLS en cada tabla expuesta; pruebas con dos empresas y roles owner/admin/seller. Un admin no debe poder promoverse a owner ni mover membresías entre empresas.
- Claves de IA y Meta únicamente en backend; validar firmas de webhooks, límites de uso e idempotencia.
- No enviar mensajes no solicitados ni prometer ingresos o beneficios médicos; respetar opt-out y políticas de canales.
- Los enlaces públicos requieren validación de dominio oficial y atribución correcta. Un clic no equivale a una venta.
- Revisar políticas SELECT de Storage para gestión de imágenes; comprobar eliminación física y consistencia de referencias.
- Resolver selección de empresa y carreras de sesión antes de activar CRM.
- Separar pruebas de producción; no modificar main hasta revisión y pruebas.

## Orden de implementación
1. Auditoría y endurecimiento de autorización.
2. Socios, enlaces, promociones y catálogo público.
3. CRM y doble embudo con pruebas de aislamiento.
4. Motor conversacional y seguimiento consentido.
5. Integraciones oficiales de canales, métricas y membresías.

Las integraciones externas requieren credenciales y autorizaciones del proveedor. Este documento define el diseño, no acredita funcionalidades implementadas.
