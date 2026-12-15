# Guion de exposición: Precio Claro

## Propósito de este documento

Este guion amplía los puntos solicitados por el docente y está preparado para practicar una exposición oral. Incluye el texto sugerido para decir, qué pantalla abrir, qué código enseñar y qué validar antes de presentar.

La aplicación se llama **Precio Claro** y está dirigida a pequeños comercios que necesitan administrar productos, precios, inventario, compras, categorías, proveedores y usuarios. La web está construida con React y Vite; la API utiliza NestJS, Prisma y PostgreSQL. Existe también un cliente Android.

> Importante: distinguir lo que está implementado de lo que ya fue demostrado en un entorno real. Los manifiestos de Kubernetes no equivalen a un cluster funcionando; un Dockerfile no equivale por sí solo a una demostración con contenedores levantados.

## Agenda sugerida

Duración recomendada: 12 a 15 minutos, más preguntas.

| Parte | Tiempo |
| --- | ---: |
| Objetivo y recorrido de la interfaz | 1 min |
| CRUD, producto y eliminación lógica | 3 min |
| Base de datos, ORM y validaciones | 2 min |
| Usuarios, autenticación, CAPTCHA y contraseña | 3 min |
| Recuperación y bitácora | 2 min |
| PDF, gráficos y API Swagger | 2 min |
| GitHub, hosting, Docker, Kubernetes y móvil | 2 min |

## Preparación antes de la exposición

1. Abre previamente la web desplegada: <https://precio-claro-web.vercel.app/>.
2. Ten una cuenta de demostración habilitada. No uses la contraseña de un usuario real ni la muestres en pantalla.
3. Verifica que el API responda en <https://precioclaro-api-tl1g.onrender.com/api/health> y que se pueda generar un CAPTCHA en `/api/auth/captcha`.
4. Comprueba en Render que el despliegue más reciente terminó correctamente y que las migraciones están aplicadas. El CAPTCHA requiere la tabla `CaptchaChallenge`.
5. Prepara un producto de prueba para crear, editar y archivar. No hagas cambios destructivos sobre datos reales durante la exposición.
6. Prepara un correo controlado por ti para demostrar recuperación. Verifica previamente que SMTP entrega a ese buzón.
7. Ten abiertas en VS Code las rutas de archivos que se enumeran en cada sección.
8. Descarga de antemano un reporte PDF y un respaldo de datos de prueba, por si la red falla durante la presentación.
9. Si vas a demostrar Docker, abre una terminal desde `precioclaro-api` y comprueba que Docker Engine está disponible. Si vas a afirmar que Kubernetes está desplegado, prepara también el acceso al cluster y `kubectl`; si no, presenta los manifiestos como una preparación técnica, no como despliegue ejecutado.
10. No proyectes `.env`, contraseñas, `DATABASE_URL`, tokens CAPTCHA, tokens de sesión ni secretos SMTP.

## 1. Objetivo del sistema

### Texto sugerido

> “El objetivo de Precio Claro es ayudar a una tienda a mantener ordenados sus productos, precios, niveles de stock, categorías, proveedores y compras. La persona responsable puede saber qué productos hay, detectar existencias bajas, registrar compras y consultar reportes para tomar decisiones. El sistema se compone de una interfaz web, una API y una base PostgreSQL. También existe una aplicación Android que consume la API.”

### Qué mostrar

- La pantalla de Productos.
- Un producto con costo, precio, stock, categoría y proveedor.
- El menú principal para mostrar que los módulos pertenecen a un sistema integrado.

### Si preguntan por el alcance

> “Precio Claro es un sistema de inventario y gestión comercial; no es un sistema de facturación fiscal ni un punto de venta completo. El PDF de listado de productos sirve como documento auxiliar y no registra una venta.”

## 2. Interfaz y menú

### Texto sugerido

> “La página inicial después del login es el catálogo de productos. Desde el menú puedo navegar a proveedores, categorías, ofertas, etiquetas, reportes, usuarios, bitácora y respaldo. Algunas opciones dependen del rol: por ejemplo, Usuarios y Respaldo se reservan al propietario; reportes y bitácora están disponibles a propietario y supervisor.”

### Demostración

1. Inicia sesión.
2. Abre el menú y señala Productos, Proveedores, Categorías, Reportes y Bitácora.
3. Explica que la interfaz oculta opciones según el rol para mejorar la experiencia, pero que la API también valida los permisos. La seguridad no depende solo de React.

### Código para mostrar

- Rutas: `precioclaro-web/src/App.tsx`.
- Menú y filtrado por rol: `precioclaro-web/src/components/Sidebar.tsx`.
- Protección visual de rutas: `precioclaro-web/src/components/RoleAccess.tsx`.
- Protección efectiva del servidor: controladores en `precioclaro-api/src/`.

## 3. CRUD de productos

### Texto sugerido

> “Voy a mostrar el CRUD principal. Puedo crear un producto, consultar la lista y el detalle, editar sus datos y archivarlo. Archivar no borra físicamente el producto: lo oculta del catálogo activo y permite restaurarlo. Así se conserva el historial y las compras relacionadas.”

### Demostración del alta

1. En Productos pulsa el botón de agregar.
2. Completa nombre, imagen opcional, categoría, proveedor, costo, precio normal, código de barras, stock inicial y stock mínimo.
3. Opcionalmente activa vencimiento y elige una fecha.
4. Si hay promoción, introduce un precio menor al normal y su período.
5. Guarda y abre el detalle para comprobar los datos.

### Demostración de edición

1. Abre la acción Editar de un producto.
2. Cambia un campo no destructivo, como el nombre o el precio.
3. Guarda y comprueba que el dato actualizado se muestra en el catálogo/detalle.

### Demostración de eliminación lógica

1. Pulsa Archivar.
2. Cambia a la vista Archivados y localiza el producto.
3. Pulsa Restaurar y confirma que vuelve al catálogo activo.

### Explicación técnica

> “La tabla `Product` conserva los atributos del producto. El archivado actual se modela mediante la tabla relacionada `ArchivedProduct`: cuando el producto está archivado existe una fila con su `productId`; cuando se restaura, esa fila se elimina. No se destruye la fila Product ni sus relaciones históricas. Por eso no se pierde el producto ni su historial.”

Para explicar el requisito de “campo de estado”, muestra en Prisma Studio ambas tablas. Aclara que `Product.estado` actualmente se usa para la alerta de inventario y que **no significa vigente/eliminado**. La vigencia lógica se representa por la presencia o ausencia de la fila en `ArchivedProduct`. Si el docente exige literalmente un campo `vigente` dentro de Product, eso requeriría una modificación adicional del esquema, migración y CRUD; no digas que ya existe.

La decisión de no borrar físicamente el producto evita dejar compras/movimientos históricos sin contexto y permite restaurarlo. En cambio, proveedores y categorías se borran físicamente solo cuando no están referenciados; sus servicios bloquean el borrado si están en uso.

### Código para mostrar

- Modelo `Product` y relación con `ArchivedProduct`: `precioclaro-api/prisma/schema.prisma`.
- Crear producto y validaciones: `precioclaro-api/src/inventory/inventory.service.ts`.
- Archivar/restaurar: `precioclaro-api/src/inventory/inventory.service.ts` y `inventory.controller.ts`.
- DTO de creación: `precioclaro-api/src/inventory/inventory.dto.ts`.

### Advertencia sobre el campo `estado`

La tabla Product tiene un campo `estado`, pero representa el estado/alerta de inventario (por ejemplo, stock bajo), **no** el borrado lógico. No presentes ese campo como indicador de vigencia. El indicador actual de archivado es la relación `ArchivedProduct`. Si el docente exige un campo `estado` o `vigente` dentro de Product, todavía habría que migrar el esquema y adaptar la lógica.

## 4. Productos y catálogo que administra

### Texto sugerido

> “Cada producto contiene nombre, imagen opcional, categoría, proveedor, costo promedio, precio normal, precio promocional y fechas de promoción, código de barras, lote, cantidad disponible, mínimo de stock y datos de vencimiento. Categoría y proveedor se eligen de los catálogos existentes para evitar guardar referencias improvisadas.”

### Demostración

- Busca un producto por nombre o código.
- Muestra una alerta de stock bajo.
- Abre detalle y señala código, precio, costo, margen, stock, categoría y proveedor.
- Muestra la búsqueda por código de barras si hay lector/cámara disponible.

### Límites del dato de vencimiento

El esquema guarda vencimiento a nivel de producto y lote inicial. El registro de compra actual tiene su propio modelo de lote/compra, pero el flujo completo de múltiples lotes con fechas independientes puede requerir ampliación. Expón solo lo que comprobaste en la pantalla.

## 5. Agregar categorías, proveedores y usuarios

### Categorías y proveedores

> “Las categorías organizan los productos y los proveedores permiten mantener datos de abastecimiento. El API evita borrar una categoría o proveedor si todavía está asociado con productos. Al renombrar una categoría, actualiza la categoría de los productos relacionados.”

Demuestra:

1. Crear una categoría de prueba.
2. Crear o editar un proveedor de prueba.
3. Si vas a demostrar borrado, usa una categoría/proveedor sin productos asociados.
4. Intenta borrar uno en uso solo si preparaste un registro de prueba y quieres mostrar el bloqueo de integridad.

### Usuarios

> “El propietario puede invitar usuarios por correo y asignarles los roles Propietario, Supervisor o Personal. El sistema distingue una invitación pendiente de una cuenta activada. Desde el módulo se puede reenviar o cancelar una invitación, solicitar restablecimiento y activar o desactivar una cuenta.”

No muestres una contraseña de invitación ni datos personales de una cuenta real.

### Código para mostrar

- Catálogos: `precioclaro-api/src/catalog/catalog.controller.ts` y `catalog.service.ts`.
- Usuarios: `precioclaro-api/src/users/users.controller.ts` y `users.service.ts`.

## 6. Base de datos, ORM y persistencia

### Texto sugerido

> “El backend usa Prisma ORM sobre PostgreSQL. El esquema relacional se define en `schema.prisma`; NestJS llama al cliente Prisma desde los servicios. Las operaciones que modifican varias tablas, como registrar una compra, se ejecutan dentro de una transacción para que producto, stock, historial, movimiento y auditoría se guarden juntos o no se guarde ninguno.”

### Qué mostrar

1. Abre `precioclaro-api/prisma/schema.prisma` y muestra `Product`, `Category`, `Supplier`, `Purchase`, `StockMovement`, `ArchivedProduct` y `AuditEvent`.
2. Abre `precioclaro-api/src/inventory/inventory.service.ts` y muestra `createProduct` y/o `purchase`.
3. Si el docente pregunta si se utiliza SQL puro: “La persistencia de negocio usa Prisma ORM. Hay SQL directo solo en la reparación idempotente de esquema de PrismaService; el CRUD principal no se implementa con SQL manual.”

### Motivo de la eliminación lógica

> “Para productos se conserva la fila porque compras y movimientos pueden referenciarla. En lugar de borrar el producto, se crea o elimina la relación `ArchivedProduct`. Esto mantiene el historial y permite restaurar el producto. Las categorías y proveedores sí usan borrado físico cuando no están referenciados; el servicio bloquea el borrado si están en uso.”

Si la consigna exige que toda tabla tenga un campo de vigencia, aclara que esta implementación usa una tabla de archivado separada para productos y no un booleano `vigente` en cada registro.

## 7. Validaciones en campos

### Texto sugerido

> “Las validaciones están en dos capas. El frontend evita errores comunes antes de enviar el formulario. La API vuelve a validar el payload con DTOs y rechaza propiedades no permitidas; por eso no se puede saltar la validación simplemente manipulando el navegador.”

### Demostraciones recomendadas

- Intentar guardar un producto sin nombre.
- Precio de venta inferior al costo.
- Precio promocional igual o superior al precio normal.
- Categoría o proveedor inexistente.
- En login, correo inválido o CAPTCHA incorrecto.

### Expresión regular

Para mostrar una validación con expresión regular, abre `precioclaro-api/src/auth/auth.service.ts`, donde se valida el formato del correo inicial de propietario, o `precioclaro-web/src/pages/InicioSesion.tsx`, donde el cliente comprueba el correo. Aclara que el formato final también lo valida `class-validator` con `@IsEmail()` en los DTO.

No describas una regex de correo como una validación exhaustiva de todas las reglas de RFC; sirve como comprobación práctica de formato.

## 8. Reporte PDF y gráfico

### Texto sugerido

> “En Reportes puedo elegir el tipo de reporte, aplicar filtros y revisar métricas y resultados. El sistema permite descargar el resultado en PDF o CSV. En la pantalla también se presentan visualizaciones estadísticas para comparar categorías o proveedores.”

### Demostración

1. Abre Reportes.
2. Cambia el tipo de informe.
3. Aplica una búsqueda o filtro.
4. Señala las métricas y el gráfico.
5. Descarga el PDF y ábrelo para mostrar que incluye título, fecha, filtros y tabla.

Archivo principal: `precioclaro-web/src/pages/Reportes.tsx`.

Indica que los cálculos dependen de la calidad y actualidad del catálogo. No presentes “valor de inventario” como ganancia contable: el indicador puede ser precio de venta por stock y no necesariamente costo valorizado.

## 9. Fortaleza y almacenamiento de contraseñas

### Texto sugerido

> “Al crear o restablecer una contraseña, el sistema la clasifica como débil, intermedia o fuerte. El servidor rechaza contraseñas débiles. La contraseña no se guarda cifrada de forma reversible: se guarda como hash derivado con `scrypt`, sal aleatoria y comparación segura.”

### Demostración

- Abre el enlace de activación/restablecimiento de una cuenta de prueba.
- Escribe una contraseña débil y enseña que aparece la clasificación y no deja guardar.
- Escribe una contraseña intermedia o fuerte y guarda.
- En la base, enseña que `passwordHash` tiene formato `scrypt$...`; no muestres la cadena completa durante mucho tiempo ni copies secretos.

Código: `precioclaro-api/src/auth/password-strength.ts`, `src/auth/password.dto.ts` y `src/auth/auth.service.ts`.

## 10. Login, permisos y CAPTCHA

### Texto sugerido

> “La autenticación la valida el servidor. La web usa una cookie HttpOnly; Android utiliza sesión Bearer. Los roles controlan qué operaciones se pueden ejecutar. Antes del login, el servidor emite un CAPTCHA aritmético con token de un solo uso, que vence a los cinco minutos. La respuesta se valida en el backend.”

### Demostración

1. Abre el login.
2. Resuelve el CAPTCHA y entra con la cuenta de prueba.
3. Si el tiempo lo permite, muestra qué opciones ve un rol Personal y qué opciones administrativas se reservan al Propietario.
4. Abre Swagger y ejecuta `GET /api/auth/captcha` para enseñar que el desafío se genera en el servidor.

### Advertencia técnica

El CAPTCHA aritmético es una defensa básica para una aplicación académica. Para producción pública conviene un proveedor anti-bot como Turnstile, porque una pregunta matemática simple no resiste automatización sofisticada.

## 11. Tres intentos de login y bloqueo

### Texto sugerido

> “Después de tres contraseñas incorrectas consecutivas, la cuenta se bloquea por quince minutos. La API registra cada fallo; un login exitoso o el cambio de contraseña reinicia el contador.”

### Demostración segura

No bloquees tu cuenta propietaria real. Usa una cuenta de prueba:

1. Asegúrate de solicitar un CAPTCHA nuevo en cada intento.
2. Introduce una contraseña incorrecta tres veces.
3. Muestra la respuesta 429 o el mensaje de bloqueo.
4. No esperes 15 minutos frente al docente: enseña el campo `loginBlockedUntil` de una fila de prueba o muestra las pruebas unitarias.

Código: `precioclaro-api/src/auth/auth.service.ts`; campos: `User.failedLoginAttempts` y `User.loginBlockedUntil` en `schema.prisma`.

## 12. Olvido y recuperación de contraseña

### Texto sugerido

> “Desde ‘¿Olvidaste tu contraseña?’ se introduce el correo. La aplicación siempre presenta una respuesta genérica, para no revelar si una cuenta existe. Si la cuenta es elegible, envía un enlace de un solo uso con expiración. El usuario elige una contraseña nueva; al completar el proceso se invalidan las sesiones anteriores.”

### Demostración

1. Solicita recuperación para una cuenta tuya de prueba.
2. Abre el inbox SMTP usado por el entorno (Mailpit local o el buzón configurado en producción).
3. Abre el enlace y muestra la validación de contraseña.
4. No proyectes el token del enlace ni una bandeja con correos ajenos.

Antes de la exposición confirma que SMTP está configurado y que llega el mensaje; si no está configurado, explica que el flujo API existe pero el envío real requiere credenciales SMTP/Resend.

## 13. Bitácora: usuario, IP, entrada/salida y fecha

### Texto sugerido

> “Los accesos correctos, cierres de sesión e intentos fallidos se registran como eventos. Se guarda usuario, evento, fecha/hora, IP y User-Agent cuando el proxy entrega esos datos. Esto permite auditar desde qué cliente se accedió.”

### Demostración

1. Inicia y cierra sesión con una cuenta de prueba.
2. Abre Bitácora y filtra por usuario o evento.
3. Muestra los campos de IP y navegador/dispositivo.
4. Enseña `AuditEvent` en la base y los campos `ipAddress`, `userAgent`, `createdAt`.

La IP depende de que `trust proxy` esté configurado correctamente según el proxy real del despliegue. Los eventos antiguos, previos a la migración, pueden tener esos campos vacíos.

## 14. Aplicación móvil

> “Además del frontend web existe un cliente Android con login, listado/escaneo y pantallas de inventario. La aplicación móvil consume los mismos endpoints de la API. Para esta demostración me centraré en web/backend; la compilación o validación en dispositivo se presenta solo si está disponible.”

No afirmes que la app móvil está validada si no se ha compilado e instalado en un emulador o teléfono recientemente. El cliente móvil queda fuera del alcance de los últimos cambios web/backend.

## 15. Swagger / OpenAPI

### Texto sugerido

> “La API se documenta con Swagger/OpenAPI. En Swagger se pueden inspeccionar rutas, métodos y payloads. Para probar rutas privadas primero se autentica el usuario; la documentación no elimina la necesidad de permisos.”

URL: <https://precioclaro-api-tl1g.onrender.com/api/docs>.

Demuestra `GET /api/health`, después `GET /api/auth/captcha`. Para rutas protegidas, usa una cuenta de prueba y no proyectes tokens en una grabación pública.

## 16. GitHub

Los repositorios web y API son públicos:

- Web: <https://github.com/ionDev123/precioClaro-web>.
- API: <https://github.com/ionDev123/precioclaro-api>.

> “El proyecto está separado en dos repositorios: uno para el cliente React y otro para el backend NestJS/Prisma.”

El repositorio Android es independiente; confirma con el docente si requiere presentar también ese enlace, pues no forma parte del alcance de esta revisión.

El envío del enlace por Inbox de Telegram es un trámite del estudiante; no se realiza desde el código de la aplicación.

## 17. Hosting

- Web: <https://precio-claro-web.vercel.app/>.
- API: <https://precioclaro-api-tl1g.onrender.com/api/health>.

Texto sugerido:

> “La web está publicada en Vercel y la API en Render. El frontend enruta `/api` al backend para conservar el mismo origen de sesión. PostgreSQL está administrado en un servicio externo.”

Antes de exponer, abre las dos URL desde un navegador sin sesión y verifica que estén activas. La disponibilidad puede variar si el plan suspende el servicio por inactividad. No afirmes que ambos servicios son gratuitos sin comprobar el plan vigente de las cuentas.

## 18. Docker

### Qué está implementado

- API en imagen multi-stage con build, runtime reducido y usuario no root: `precioclaro-api/Dockerfile`.
- Web en imagen React compilada y servida con Nginx sin privilegios: `precioclaro-web/Dockerfile`.
- Compose integra PostgreSQL persistente, Job de migraciones, API, Mailpit y frontend.

### Demostración sugerida

1. Abre `precioclaro-api/docker-compose.yml` y `docker-compose.dev.yml`.
2. Muestra los servicios/healthcheck/volumen.
3. En una terminal inicia la demo local con credenciales exclusivamente locales:

```bash
cd precioclaro-api
POSTGRES_PASSWORD='clave-local' APP_ORIGIN='https://placeholder.example' \
ADMIN_EMAIL='admin@example.test' ADMIN_PASSWORD='Clave-local-fuerte-2026!' \
SMTP_HOST='smtp.example.test' MAIL_FROM='Precio Claro <noreply@example.test>' \
docker compose -f docker-compose.yml -f docker-compose.dev.yml --profile deployment up --build
```

4. Abre `http://localhost:8080`, revisa API en `/api/health` y correo de prueba en `http://localhost:8025`.
5. Al terminar, puedes bajar el entorno con `docker compose -f docker-compose.yml -f docker-compose.dev.yml --profile deployment down`. No uses `-v` si deseas conservar el volumen local.

No muestres los valores de `.env`; usa credenciales de demostración diferentes de producción.

## 19. Kubernetes

### Estado correcto que debes presentar

> “El repositorio contiene manifiestos preparados para desplegar web, API, servicios, Job de migración e Ingress TLS. No afirmaré que existe una instalación Kubernetes operativa hasta ejecutarlos en un cluster real.”

Los YAML están en `precioclaro-api/deploy/k8s/`. PostgreSQL se considera administrado fuera del cluster. Para demostrarlo como despliegue efectivo se necesita cluster, `kubectl`, Ingress NGINX, registry accesible, dominio/certificado, PostgreSQL permitido desde el cluster y Secrets configurados.

Si cuentas con ese entorno, sigue `precioclaro-api/deploy/k8s/README.md` y muestra:

```bash
kubectl -n precio-claro get pods,services,ingress,jobs
kubectl -n precio-claro rollout status deployment/precio-claro-api
kubectl -n precio-claro rollout status deployment/precio-claro-web
```

Si todavía no hay cluster, di que los manifiestos están preparados pero pendientes de desplegar; no presentes un archivo YAML como prueba de que los Pods están ejecutándose.

## 20. Agente de IA (opcional)

No se ha integrado un agente inteligente y el docente indicó que es opcional. Si preguntan, responde:

> “No incorporé un agente de IA porque no era obligatorio y prioricé autenticación, inventario, auditoría y despliegue. La arquitectura podría ampliarse con un asistente para consultas de reportes, pero no forma parte de la versión demostrada.”

## Preguntas que podría hacer el docente

### ¿Por qué no borrar físicamente el producto?

> “Porque compras y movimientos históricos dependen de ese producto. El archivado conserva la integridad y permite restaurarlo. Una categoría o proveedor solo se borra físicamente si no tiene productos asociados.”

### ¿Dónde están las reglas de validación?

> “El frontend ofrece validación inmediata para el usuario; el backend valida el DTO otra vez con `class-validator` y rechaza campos no permitidos. Las reglas importantes nunca dependen solo del navegador.”

### ¿La contraseña está encriptada?

> “Se almacena con hash `scrypt` y una sal aleatoria; no se puede recuperar como texto original. Técnicamente es hashing, no cifrado reversible.”

### ¿Qué ocurre si dos usuarios cambian los datos al mismo tiempo?

> “Las operaciones de dominio usan transacciones. El snapshot agregado usa una revisión y `If-Match`; si el cliente está desactualizado, se devuelve conflicto en vez de sobrescribir cambios silenciosamente.”

### ¿Está realmente implementado Kubernetes?

> “Tenemos manifiestos preparados. Solo diré que está desplegado si puedo mostrar el cluster y sus Pods/Services en estado activo.”

## Checklist de última hora

- [ ] Login funcional y CAPTCHA carga un reto nuevo.
- [ ] Cuenta de prueba y permisos comprobados.
- [ ] Producto de prueba listo para crear/editar/archivar/restaurar.
- [ ] Catálogos y base apuntan al entorno que mostraré.
- [ ] PDF generado previamente y gráfico visible.
- [ ] SMTP probado y correo de recuperación recibido.
- [ ] Bitácora muestra login/logout de prueba; IP/User-Agent visibles si el proxy los envía.
- [ ] Swagger carga y `/api/health` responde.
- [ ] Web y API públicas disponibles.
- [ ] Docker Compose iniciado si voy a demostrarlo.
- [ ] Kubernetes solo se presenta como desplegado si el cluster responde y muestra recursos activos.
- [ ] `.env`, credenciales, correos reales y tokens fuera de la pantalla compartida.
- [ ] URL de GitHub enviada al Inbox de Telegram por el estudiante.
