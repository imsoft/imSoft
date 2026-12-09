# App de clientes de imSoft (iPhone y Android, nativa)

Decidido por Brandon el 4-oct-2026: app **nativa**, Swift para iPhone y Kotlin para Android.
Sirve a dos fines: que los clientes sigan su proyecto desde el teléfono, y ser la muestra de
app publicada en tiendas que hoy falta en el portafolio. El mantenimiento lo hace Claude con
Brandon, así que el código debe ser simple y parecido entre las dos plataformas.

## Antes de escribir código

1. **El portal tiene que tener datos.** Al 4-oct-2026 hay 0 clientes con cuenta, 0 proyectos
   y 0 pagos ligados a proyectos. Primero se convierte la cotización aceptada en proyecto y
   se invita a ese cliente al portal web. Apple además exige una cuenta de prueba con
   contenido real para revisar la app.
2. **Reglas de acceso de la base (RLS).** La web filtra por empresa dentro de cada consulta;
   una app nativa habla directo con Supabase, así que la protección debe estar en las
   políticas de la base. Hay que revisarlas y corregirlas antes de la app (ver "Seguridad").
3. **Cuentas de las tiendas.** Apple Developer Program (cuota anual; tarda días en aprobarse)
   y Google Play Console (pago único). Ambas a nombre de Brandon.

## Primera versión: cuatro pantallas

| Pantalla | Qué muestra | De dónde sale |
| --- | --- | --- |
| Entrar | Correo y código de 8 dígitos que llega por correo (`POST /api/app/login`; el captcha del sitio impide usar contraseña desde la app). Sin registro: las cuentas las crea imSoft. | imsoft.io + Supabase Auth |
| Mis proyectos | Lista con estado y avance; al abrir uno: tareas hechas y pendientes, fechas, enlace a recursos. | `projects`, `project_tasks` |
| Pagos | Por proyecto: total, pagado, pendiente; cada pago con fecha y estado; botón para pagar un pendiente (abre el enlace de pago en el navegador). | `project_payments` |
| Cuenta | Datos de la empresa, cerrar sesión, **eliminar cuenta** (lo exige Apple), aviso de privacidad. | `companies`, Auth |

Fuera de la primera versión, a propósito: mensajes, cotizaciones dentro de la app,
notificaciones push y modo sin conexión. Se agregan cuando se vea qué usan los clientes.

## Cómo se construye

- **iPhone:** SwiftUI, iOS 17 o superior. Proyecto generado con XcodeGen (`project.yml`).
- **Android:** Kotlin con Jetpack Compose, minSdk 26.
- **Sin SDK de Supabase:** las dos hablan con la API REST y Auth de Supabase con lo que trae
  cada plataforma (URLSession / HttpURLConnection). Menos dependencias que mantener.
- **Misma estructura en las dos:** una capa de datos (sesión + consultas), un modelo por
  tabla y una vista por pantalla, con los mismos nombres. Así un cambio se replica leyendo
  un archivo y escribiendo su gemelo.
- **Por imsoft.io pasan solo tres cosas:** pedir el código (`/api/app/login`, con límite de
  1 por minuto y 5 por hora por cuenta), eliminar la cuenta (`DELETE /api/app/account`) y el
  pago (el enlace `/pagar/…` que ya existe). Los datos se leen directo de Supabase con la
  sesión del cliente; la sesión se guarda cifrada (Keychain / Android Keystore).
- **Repositorios:** aparte de este, en `~/Proyectos/imSoft/aplicaciones-moviles/`
  (`imsoft-clientes-ios`, `imsoft-clientes-android`), locales por ahora; al subirlos, privados.
- **Cuenta de demostración:** `demo-app@imsoft.io`, con una empresa y un proyecto marcados como
  demostración, 7 tareas y 2 pagos. Sirve para capturas y para el revisor de las tiendas.
  Pendiente: el revisor de Apple no puede recibir el código por correo; hace falta una forma
  de entrar para esa cuenta (por ejemplo un código fijo configurado en el servidor).
- **Capturas desde la terminal:** las compilaciones de desarrollo aceptan variables
  (`IMSOFT_DEBUG_EMAIL`/`IMSOFT_DEBUG_CODE`/`IMSOFT_DEBUG_TAB` en iOS vía `SIMCTL_CHILD_`,
  extras `email`/`code`/`tab` en Android vía `am start`) para abrirse ya con sesión. El
  código se obtiene con `pnpm app:code` (usa `auth.admin.generateLink`, `properties.email_otp`).

## Tablets y orientación (6-oct-2026)

- **Las dos apps corren en teléfono y tablet, en vertical y en horizontal.** Android ya no
  bloquea la orientación (Android 16 la ignoraba de todos modos en pantallas grandes) y rota
  sin recrear la pantalla. iOS es app de iPhone e iPad (`TARGETED_DEVICE_FAMILY: "1,2"`), con
  horizontal en iPhone y las cuatro orientaciones en iPad.
- **Ancho de lectura:** las listas y el formulario de entrar se limitan a 600 puntos y se
  centran (`ConAnchoLectura` en Android, `.frame(maxWidth: 600)` en iOS). En teléfono vertical
  no cambia nada. En iOS las listas van a todo lo ancho porque así se ven las apps nativas en iPad.
- **Para publicar:** App Store Connect exige capturas de iPad de 13" (simulador
  `iPad Pro 13-inch`); Google Play pide capturas de tablet de 7" y 10" para no marcar la app
  como no optimizada (emulador `Tablet_imSoft`, Pixel Tablet con Android 16). Las capturas
  con sesión se toman con `pnpm app:code` y las variables de depuración de arriba.

## Asistente con IA (8-dic-2026)

- **Pestaña "Asistente" en las dos apps:** el mismo chat de la portada del sitio (precios,
  tiempos, proceso, ejemplos, y pasa el contacto al CRM si la persona lo pide). No ve los
  proyectos, documentos ni pagos del cliente; si le preguntan por eso, manda a las otras
  pestañas o a Mensajes.
- **Servidor:** usa `POST /api/assistant` del sitio, sin sesión, con `source: "app"`. Con eso
  el prompt agrega la sección "Estás en la app de clientes" (`systemPrompt(lang, 'app')` en
  `src/lib/site-assistant.ts`), el contacto se guarda con origen "App de clientes - asistente"
  y etiqueta `app-assistant`, y el uso se cuenta aparte (columna `source` de
  `assistant_requests`, migración `20261209_assistant_requests_source.sql`). Los límites de
  uso son los mismos del sitio.
- **En las apps:** `data/Assistant.kt` y `Data/Assistant.swift` (límites, cuerpo de la
  petición y qué ligas se vuelven tocables: las mismas reglas que `site-assistant-text.ts`),
  `ui/Assistant.kt` y `Views/AssistantView.swift` (la pantalla). La conversación vive en
  `AppState` mientras la app está abierta; no se guarda en el teléfono.
- **La cuenta ya no es pestaña:** la barra admite cinco. Se abre con el ícono de persona de
  arriba en cada pestaña (pantalla con regreso en Android, hoja en iOS). Los avisos push que
  apuntan a "account" siguen llegando ahí.
- **Capturas en iOS:** `IMSOFT_DEBUG_ASK="pregunta"` abre el chat ya con esa pregunta enviada
  (junto con `IMSOFT_DEBUG_TAB=4`). La cuenta es `IMSOFT_DEBUG_TAB=5` (en Android, extra `tab 5`).
- **Antes de publicar:** el sitio tiene que estar desplegado con la ruta del asistente, y las
  fichas de las tiendas deben declarar que los mensajes del chat se envían a un proveedor de
  IA (sección 17 del aviso de privacidad).

## Avisos push, cotizaciones y acceso con Google/Apple (5-oct-2026)

- **Avisos:** la app registra su token en `app_devices` (migración `20261006_app_devices.sql`).
  El servidor avisa al cliente cuando se marca una tarea (`PATCH /api/projects/[id]/tasks/[taskId]`),
  cuando el panel registra un pago (`POST /api/projects/[id]/payments`) y cuando Stripe completa
  un pago (webhook). `src/lib/mobile-app/push.ts` manda a iPhone por APNs (HTTP/2, llave .p8) y a Android
  por Firebase Cloud Messaging (cuenta de servicio). Sin variables, no manda nada y no falla.
  Variables en Vercel: `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_KEY_P8` (contenido del .p8, en
  base64 o PEM), `APNS_SANDBOX=1` solo para compilaciones de desarrollo, y
  `FIREBASE_SERVICE_ACCOUNT` (JSON de la cuenta de servicio del proyecto de Firebase).
  Android además necesita `app/google-services.json` (no va en git).
- **Cotizaciones:** `GET /api/app/quotes` filtra por correo del cliente o por su empresa y
  nunca devuelve borradores. La app muestra folio, total, vigencia y estado; el documento y el
  botón de aceptar siguen en la página pública.
- **Entrar con Google:** iPhone usa el navegador del sistema con PKCE (sin SDK); necesita un
  cliente OAuth **de iOS** en Google Cloud (`Config.googleClientID`; vacío = botón oculto).
  Android usa Credential Manager con el cliente **web** que ya usa el sitio; necesita un cliente
  **de Android** en Google Cloud con el paquete `io.imsoft.clientes` y la SHA-1 de la firma.
  En Supabase > Auth > Google hay que agregar el cliente de iOS en "Authorized Client IDs".
- **Entrar con Apple:** solo en iPhone (Apple lo exige si hay Google; Google Play no). Requiere
  la cuenta de Apple Developer (capacidad "Sign in with Apple") y activar Apple en Supabase con
  `io.imsoft.clientes` en "Authorized Client IDs".
- Un cliente que entra con Google o Apple con el mismo correo con el que fue invitado queda
  ligado a su empresa (Supabase une cuentas por correo verificado). Con otro correo entra, pero
  ve todo vacío.

Configurado el 5-oct-2026: proyecto de Google Cloud `imsoft-482700` con clientes web (Supabase),
Android (SHA-1 de desarrollo) e iOS, los dos últimos ya en Supabase; Firebase `imsoft-9a0e8` con
`FIREBASE_SERVICE_ACCOUNT` en Vercel; push a Android probado de punta a punta desde producción.
Al firmar para Play Store hay que agregar la SHA-1 de la firma de Google Play como segundo
cliente Android (y en Firebase).

## Estado al 5-oct-2026

Las dos apps están completas en su primera versión, compiladas y probadas con la cuenta de
demostración (10 pruebas unitarias cada una). Falta: cuentas de las tiendas, firmar, subir,
capturas finales y la ficha de cada tienda.

## Seguridad: revisada el 5-oct-2026

Al revisar las políticas apareció un problema mayor que los permisos de la app: el rol de
administrador se leía de `user_metadata`, que el propio usuario puede cambiar, y el registro
está abierto. Cualquiera que se registrara podía volverse administrador. Se comprobó con un
usuario de prueba (eliminado después): pasó a leer los 378 contactos del CRM.

- **Código (desplegado):** `src/lib/roles.ts` es el único lugar que decide el rol, desde
  `app_metadata`, que solo escribe el servidor.
- **Base de datos (la aplica Brandon):** `supabase/migrations/20261005_roles_app_metadata.sql`.
  Cambia `is_admin()` a `app_metadata`, pasa a `is_admin()` las políticas que leían el rol
  por su cuenta (cotizaciones, pagos, prospección…), cierra los mensajes de contacto (antes
  cualquier usuario con sesión los leía todos) y quita a los clientes el permiso de editar
  o borrar proyectos. Probada en un Postgres local con las mismas políticas.
- Con eso un cliente lee solo sus proyectos, tareas y pagos, que es lo que la app necesita.
  El error "permission denied for table users" al leer pagos queda resuelto.
- Sigue abierto: `companies` se puede leer sin sesión (nombre y logo de las empresas), y un
  cliente no puede leer sus cotizaciones desde la app (solo por el enlace público).

## Requisitos de las tiendas

- Aviso de privacidad público (ya existe en el sitio) y enlace dentro de la app.
- Eliminación de cuenta desde la app.
- Cuenta de prueba con datos para el revisor de Apple.
- Capturas de pantalla, icono e identificador (`io.imsoft.clientes`).
