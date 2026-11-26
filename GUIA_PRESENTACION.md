# Precio Claro: guía de presentación y uso

## Objetivo del prototipo

Precio Claro ayuda a una tienda a consultar productos, controlar fechas de vencimiento, registrar compras y revisar precios. Los datos se guardan en el navegador del dispositivo donde se ejecuta la aplicación.

> Esta versión es un prototipo local. No sincroniza datos entre dispositivos ni tiene autenticación de servidor.

## Preparación antes de presentar

1. Abre una terminal en la carpeta `precioclaro-web`.
2. Instala dependencias si es la primera ejecución:

   ```bash
   pnpm install
   ```

3. Inicia la aplicación:

   ```bash
   pnpm dev
   ```

4. Abre la dirección local que indique Vite, normalmente `http://localhost:5173`.
5. Ingresa un correo con formato válido y una contraseña de al menos 8 caracteres; completa el CAPTCHA de demostración. El formulario no valida una cuenta real.
6. En **Respaldo**, exporta un JSON antes de la presentación si necesitas conservar datos previos.
7. Revisa los vencimientos de ejemplo: las fechas actuales del conjunto inicial ya están en el pasado. Para mostrar casos realistas, usa productos de demostración con fechas adecuadas o actualiza los datos semilla antes de la sesión.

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
- **Ofertas** y **Etiquetas:** muestran vistas previas basadas en los productos disponibles. Algunas acciones visibles, como compartir o descargar, siguen siendo demostrativas.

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
4. **Persistencia central:** sustituir el almacenamiento del navegador por backend y base de datos para compartir datos entre usuarios y dispositivos.
5. **Autenticación real:** cuentas, contraseñas seguras, roles y autorización en servidor. El acceso actual solo valida formato, longitud y CAPTCHA local.

Siguiente prioridad:

6. **Administrar proveedores y categorías:** crear, editar y desactivar registros desde sus módulos.
7. **Completar acciones de ofertas y etiquetas:** descargar/compartir arte final o indicar claramente que son vistas previas.
8. **Auditoría confiable:** registrar cambios de inventario y compras en servidor con usuario y fecha verificables.
9. **Prueba de recorrido:** ensayar en el mismo navegador y perfil que se usará en la presentación; comprobar filtros, exportaciones PDF/CSV y restauración del respaldo.

## Notas para quien presenta

- Evita describir el prototipo como un sistema multiusuario o como inventario con stock: esas capacidades requieren cantidad por lote y backend.
- Si la presentación es importante, exporta un respaldo y ensaya el CAPTCHA antes de recibir al público.
- No uses información real de clientes ni contraseñas reales en esta versión.