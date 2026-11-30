# Precio Claro: guía de presentación y uso

## Objetivo del prototipo

Precio Claro ayuda a una tienda a consultar productos, controlar fechas de vencimiento, registrar compras y revisar precios. El frontend React se conecta a un backend NestJS separado, que guarda las colecciones en PostgreSQL; el navegador mantiene una copia local para recuperación.

> Esta es una configuración de desarrollo de instancia única. NestJS verifica las credenciales y mantiene sesiones de servidor; para producción pública se deben desplegar frontend y API bajo HTTPS y definir la cuenta propietaria por secretos.

## Preparación antes de presentar

1. En `precioclaro-api`, copia `.env.example` a `.env`, instala dependencias y configura valores locales propios; no compartas ese archivo.
2. Inicia PostgreSQL y Mailpit desde `precioclaro-api`:

   ```bash
   docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d postgres mailpit
   pnpm install
   pnpm prisma:migrate:deploy
   pnpm start:dev
   ```

3. En una segunda terminal, desde `precioclaro-web`, inicia Vite:

   ```bash
   pnpm install
   pnpm dev
   ```

4. Abre `http://localhost:5173`.
5. Inicia sesión con el correo y contraseña configurados para el propietario.
6. Confirma que la barra superior indique **PostgreSQL conectada**.
7. Para revisar mensajes locales, abre `http://localhost:8025`.

## Guion sugerido de demostración

Duración aproximada: 5 a 7 minutos.

### 1. Presentar el inventario

Abre **Productos**. Explica que cada ficha muestra precio, costo, categoría, proveedor y estado. Usa la búsqueda o los filtros **Sin vencer**, **Próximos** y **Urgentes** para localizar productos; cambia entre **Activos** y **Archivados** para explicar el archivado reversible.

### 2. Registrar un producto

1. Pulsa el botón flotante **+** en **Productos**.
2. Completa nombre, categoría, proveedor, costo y margen.
3. Si corresponde, activa vencimiento y elige una fecha.
4. Opcionalmente agrega una imagen.
5. Guarda. El precio sugerido se calcula con el costo y el margen ingresados.
6. Edita o archiva el producto desde su ficha para mostrar el mantenimiento del catálogo.

El formulario separado **Nuevo Producto** todavía es una maqueta. Para dar de alta durante la demostración, usa el botón **+** de **Productos**.

### 3. Consultar el detalle

Abre una ficha de producto. Muestra costo, precio, margen, vencimiento, compras registradas y el historial de precios. Desde aquí se puede iniciar una compra nueva.

### 4. Registrar una compra

1. En el detalle, pulsa **Agregar compra**.
2. Elige fecha, costo unitario y proveedor; si el producto vence, agrega la fecha de vencimiento del lote.
3. Revisa el precio sugerido, calculado con el margen configurado para el producto.
4. Guarda y vuelve al detalle para ver la compra. El nuevo costo/precio se refleja en producto e historial.

La compra de este prototipo no captura cantidad ni total de factura; el costo acumulado en reportes es la suma de costos unitarios registrados, no un gasto total de inventario.

### 5. Revisar catálogos

Abre **Categorías** para consultar el número de productos por categoría y **Proveedores** para mostrar el directorio. En esta versión ambos módulos son de consulta; todavía no permiten crear o editar registros desde esas pantallas.

### 6. Generar un reporte

En **Reportes**, elige uno de estos tipos:

| Informe | Para qué sirve |
| --- | --- |
| Inventario y márgenes | Comparar costo, precio, margen, categoría y alertas. |
| Vencimientos | Priorizar lotes por fecha y estado de alerta. |
| Compras | Consultar compras, costos unitarios, lotes y proveedores. |
| Historial de precios | Revisar cambios de precio y margen registrados. |
| Resumen de proveedores | Comparar contactos, productos asociados y actividad de compra. |

Aplica búsqueda, categoría, proveedor, estado o período cuando estén disponibles. Confirma la vista previa y las métricas; descarga el resultado con **Descargar PDF** o **Descargar CSV**. La descarga incluye los filtros actuales.

### 7. Mostrar respaldo y bitácora

- **Respaldo:** exporta o importa la base de datos local en JSON. **Restablecer datos de demostración** reemplaza los datos actuales, previa confirmación.
- **Bitácora de acceso:** muestra entradas y salidas registradas en este navegador. No es un registro de auditoría seguro ni obtiene la IP real.
- **Ofertas:** genera una vista previa configurable y permite descargarla como PNG o compartirla desde el navegador.
- **Etiquetas:** están diseñadas para impresoras térmicas. El formato pequeño mide exactamente **16 × 22 mm**. El PDF A4 es una alternativa auxiliar para revisión o impresoras convencionales.

### 8. Usuarios y recuperación

1. Inicia sesión como propietario y abre **Usuarios** en el menú.
2. Invita una cuenta personal y selecciona `Personal` o `Propietario`.
3. Abre `http://localhost:8025`, busca el correo enviado y pulsa el enlace de activación.
4. Elige una contraseña de al menos 12 caracteres. El enlace se consume una sola vez y queda vencido después.
5. Cierra la sesión del propietario, abre el correo de recuperación desde **¿Olvidaste tu contraseña?** y usa el nuevo enlace de restablecimiento.
6. Verifica que una cuenta `Personal` puede iniciar sesión pero no abre ni modifica **Usuarios**.

Para producción, reemplaza Mailpit por SMTP real y configura `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` y el dominio público en `APP_ORIGIN`.

## Flujo resumido para la persona usuaria

```text
Iniciar sesión de demostración
        ↓
Consultar o buscar productos
        ↓
Ver detalle y estado del producto
        ↓
Registrar compra y revisar precio sugerido
        ↓
Consultar historial, vencimientos y reportes
        ↓
Exportar respaldo para conservar los datos
```

## Mejoras recomendadas antes de una presentación formal

Prioridad alta:

1. **Datos de demo preparados:** mover las fechas de vencimiento semilla a fechas actuales/futuras y crear un escenario corto con productos normales, próximos y urgentes.
2. **Completar compra e inventario:** añadir cantidad por lote, costo extendido y stock; actualmente no se puede calcular inversión ni existencia real.
3. **Cerrar el flujo de alta:** convertir la ruta **Nuevo Producto** en el formulario funcional o quitarla para que no compita con el botón **+**.
4. **Despliegue gestionado:** PostgreSQL y NestJS ya están separados del frontend; falta desplegarlos con HTTPS, secretos administrados, copias de seguridad y monitoreo.
5. **Autorización de negocio:** la sesión ya la valida el servidor, pero falta gestión de usuarios/roles, permisos por recurso y aislamiento por tienda.

Siguiente prioridad:

6. **Administrar proveedores y categorías:** crear, editar y desactivar registros desde sus módulos.
7. **Completar acciones de ofertas y etiquetas:** descargar/compartir arte final o indicar claramente que son vistas previas.
8. **Auditoría confiable:** registrar cambios de inventario y compras en servidor con usuario y fecha verificables.
9. **Prueba de recorrido:** ensayar en el mismo navegador y perfil que se usará en la presentación; comprobar filtros, exportaciones PDF/CSV y restauración del respaldo.

## Notas para quien presenta

- Evita describir el prototipo como inventario con stock: esa capacidad requiere registrar cantidad por lote. El backend Nest autentica sesiones, pero la interfaz todavía no administra múltiples usuarios ni tiendas.
- Si la presentación es importante, exporta un respaldo y ensaya el CAPTCHA antes de recibir al público.
- No uses información real de clientes en la instancia de desarrollo ni reutilices contraseñas personales.