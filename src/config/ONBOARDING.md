# Asistente de alta ("arma tu CRM")

> **Objetivo:** que el cliente, al registrarse, responda unas preguntas y el sistema calcule **el CRM exacto** (tipo de negocio + módulos + config). Así el tenant nace configurado y el equipo sabe qué necesita cada cliente sin preguntarle a mano → onboarding más rápido.

## Flujo (híbrido, stepper determinista — sin IA)

1. **Paso 1 — ¿Qué tipo de negocio tienes?** El cliente elige una **familia** (`ONBOARDING_FAMILIES`) y dentro su **vertical**. La vertical fija la **base de módulos** curada (`BUSINESS_TYPES[type]`) + vocabulario + storefront.
2. **Paso 2 — Afinar.** Preguntas sí/no (`ONBOARDING_REFINEMENTS`) que **añaden o quitan** módulos sobre la base y encienden flags. El valor por defecto de cada pregunta = si la vertical ya trae ese módulo (el cliente **confirma o recorta**).
3. **Resultado.** `recommendSetup(answers)` → `{ type, modules, config }`. El set **siempre** pasa por `pruneOrphanModules` → nunca queda un módulo huérfano.

## Mapa respuesta → efecto (paso 2)

| Pregunta | Enciende módulos | Flag de config | Aplica si |
|---|---|---|---|
| ¿Vendes fiado? | `cartera` | — | tiene `sales` |
| ¿Agendas citas? | `services`, `appointments` | — | no es parqueadero/financiera/inmobiliaria |
| ¿Fidelizas clientes? | `loyalty` | `loyaltyEnabled` | tiene `customers` |
| ¿Compras a proveedores? | `providers`, `purchases` | — | tiene `inventory` |
| ¿Produces con insumos/recetas? | `supplies` | — | tiene `inventory` |
| ¿Cotizas antes de vender? | `quotes` | — | tiene `sales` |
| ¿Devoluciones/garantías? | `returns` | — | tiene `sales` |
| ¿Caja por turno? | `cash` | `requireCashOpen` | tiene `sales` |
| ¿Gastos y cuentas por pagar? | `expenses`, `payables` | — | siempre |
| ¿Vender por internet? | — | `websiteWanted` | siempre |
| ¿Contabilidad / DIAN? | — | `accountingEnabled` | siempre |

## Modelo de datos (qué se guarda al crear la empresa)

- `Company.type` → la vertical elegida.
- `Company.enabledModules` → el set EXACTO calculado (`modules`). Es el override manual por empresa (manda sobre los módulos del tipo).
- Flags de `config` → `Company.loyaltyEnabled`, `Company.requireCashOpen`, `Company.accountingEnabled`.
- `websiteWanted` → señal de "quiere tienda online" para que la plataforma le monte el dominio (no enciende `websiteEnabled` sola, porque eso requiere dominio). **Resuelto (Fase 2):** se guarda en `Company.onboarding` (columna **JSON**), junto a la marca de tiempo: `{ wantsWebsite: boolean, at: ISO }`. Se eligió JSON para no multiplicar columnas booleanas por cada señal futura de onboarding.

## Nota técnica (Fase 3) — RESUELTA

Antes, cuando `enabledModules` estaba lleno, `useNavigation` entraba en **modo manual** y **NO** añadía los módulos siempre-disponibles ni los dependientes de flags (`bank`, `catalog-web`, `website`/`orders`, Contabilidad, DIAN), así que un tenant "a medida" los perdía. **Arreglado:** `useNavigation` ahora calcula una **base efectiva** (manual si hay `enabledModules`, si no la vertical) y aplica los auto-añadidos **por igual en ambos modos**. El set que produce `recommendSetup` sigue **excluyendo** a propósito esos módulos (son responsabilidad del menú).

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 0 | Diseño (este doc) | ✅ |
| 1 | Motor `recommendSetup` + tests (`config/onboarding.js`) | ✅ (12/12) |
| 2 | Backend: `register-business` acepta/persiste `enabledModules` + flags; valida + poda (`sanitizeEnabledModules`); guarda `Company.onboarding` (JSON) con `websiteWanted` | ✅ |
| 3 | UI del asistente (stepper familia→rubro→ajustes→resumen) en `app/register`; arreglo de `useNavigation` (base efectiva, modo manual) | ✅ |
| 4 | Resumen "tu CRM quedó así" + bienvenida; el tenant arranca provisionado | ✅ (resumen en vivo en el registro + `WelcomeWizard` post-alta muestra el set armado y qué monta el equipo después) |
| 5 | Panel plataforma: ver/editar lo que eligió el cliente (`enabledModules` + `Company.onboarding`) | ✅ (detalle de empresa muestra los módulos a medida con etiqueta amable + el resultado del asistente; editor con checkboxes, "cargar los del tipo"/"volver a automático" y aviso de huérfanos) |
| 6 | Activación por pago (ve todo, no escribe) + unificación de bots (web y WhatsApp crean la cuenta igual) | ✅ (banner no bloqueante + chat de soporte al intentar escribir sin pagar; el bot de WhatsApp aprovisiona con el mismo motor) |

### Fase 6 — detalle
**Activación (frontend).** El negocio auto-registrado (`selfRegistered`) sin pago vigente ahora **ve el CRM completo** armado a su medida; ya no hay muro que lo tape. `PlanWall` pasó de overlay a **banner no bloqueante** (en `DashboardShell`, dentro del contenido) con el CTA **Activar mi negocio** → abre el **chat de soporte interno** (`SupportWidget`) prellenado pidiendo los datos del pago. El backend sigue bloqueando **todas las escrituras** (`SubscriptionInterceptor` → `402 REGISTRATION_PENDING`); `apiFetch` (`lib/api/auth/client.js`) intercepta ese 402 y abre el mismo chat prellenado (`lib/support.js` → evento `pegazo-open-support`). `PaymentWall` (empresas gestionadas vencidas) no cambia. Cubierto por `PlanWall.test.jsx` y `client.test.js`.

**Unificación de bots (backend).** El bot de WhatsApp (`platform-leads`) ya no solo captura datos: al terminar el registro (`DONE`) **crea la cuenta** con el MISMO camino del register web (`AuthService.registerBusiness`, `selfRegistered`, plan gratis). El CRM se arma con un **motor compartido** (`platform-leads/onboarding-recommend.ts`), espejo de `recommendSetup` que usa `BUSINESS_TYPE_MODULES` como base + los refinamientos que el bot puede inferir (vende → citas, dolor fiar → cartera, vender online → `websiteWanted`); el resto queda por defecto igual que el wizard. Igual que el register, al crearse la cuenta se **entregan los accesos por el mismo chat** (link `FRONTEND_URL/login` + correo + contraseña generada, vía `accountReadyReply`); el cliente entra ya y cambia la clave dentro, y soporte lo activa con el pago. Si el correo ya existe, no duplica: deja el cierre genérico para que una persona ayude. El `companyId` se guarda en `PlatformLead.profile` (sin migración). La **simulación del panel** pasa `provision:false` para no crear cuentas reales. Cubierto por `onboarding-recommend.spec.ts` y `platform-leads.provision.spec.ts`.

**Endurecimiento del bot (misma fase).** (1) `remindedAt` se **resetea en cada inbound**, así el re-enganche por inactividad vuelve a disparar en cada tramo de silencio (antes solo una vez por vida del lead). (2) Si el envío a Meta falla, se **registra como error visible** (no silencioso) para que el equipo retome. (3) `verifySignature` ahora es **fail-closed en producción**: sin `WHATSAPP_BOT_APP_SECRET` rechaza el webhook (escape hatch `WHATSAPP_BOT_ALLOW_UNSIGNED=1`). Tests nuevos del motor y del transporte: `conversation-engine.spec.ts`, `whatsapp-bot.service.spec.ts`.

### Fase 5 — detalle
En `platform/companies/[id]`: los módulos a medida se ven con **etiqueta amable** y un badge "Armado por el cliente en el alta · pidió tienda online · fecha" (lee `Company.onboarding`). El botón **Editar módulos** abre un modal con checkboxes agrupados (`MODULE_GROUPS`), botones **Cargar los del tipo** (prefija desde `BUSINESS_TYPES[type]`) y **Limpiar** (vuelve a automático = `enabledModules` vacío), y un aviso en vivo de los módulos que se caen por dependencia (`pruneOrphanModules`). Guarda con `updateCompany({ enabledModules })`; el backend (`companies.service`) lo **sanea** con `sanitizeEnabledModules` igual que el alta. `getCompany` ahora devuelve `onboarding`. Cubierto por `companies.detail.behavior.test.jsx`.

### Fase 4 — detalle
El primer ingreso muestra `WelcomeWizard` (`components/dashboard/home/WelcomeWizard.js`), que ahora: (1) si la empresa trae `enabledModules` (vino del asistente), pinta **"Tu CRM quedó armado con N funciones"** con las etiquetas de cada módulo; (2) lista los primeros pasos; (3) explica qué **termina de montar el equipo** (tienda online —adaptado según `Company.onboarding.wantsWebsite`—, diseño, pasarela de pagos, notificaciones de transferencias). Para alimentarlo, `/auth/me` (`users.service.ts`) ahora **proyecta** `enabledModules`, `onboarding` y `loyaltyEnabled` en el objeto `company`. Cubierto por `WelcomeWizard.test.jsx`.

## Cómo mantener
- Vertical nueva → añádela a su familia en `ONBOARDING_FAMILIES` (el test exige que toda vertical esté en una familia).
- Necesidad nueva que varíe por cliente → una fila en `ONBOARDING_REFINEMENTS` (módulos + flag + `when`).
- **El motor vive en dos sitios** (web `config/onboarding.js` y backend `platform-leads/onboarding-recommend.ts`): si cambias una regla de `ONBOARDING_REFINEMENTS`, cámbiala en AMBOS. El backend usa `BUSINESS_TYPE_MODULES` como base (misma fuente que el menú), así que el catálogo de módulos por tipo NO se duplica.
