# Precio Claro — Manual rápido de usuario

## Acceso

1. Abre Precio Claro.
2. Introduce tu correo y contraseña.
3. Completa el comprobante de seguridad.
4. Pulsa **Iniciar sesión**.

Si olvidaste la contraseña, selecciona **¿Olvidaste tu contraseña?** y utiliza el enlace enviado a tu correo.

## Roles

### Propietario

Puede usar todas las áreas:

- productos;
- compras;
- proveedores;
- categorías;
- ofertas;
- etiquetas;
- reportes;
- usuarios;
- respaldos;
- bitácora.

### Supervisor

Puede usar:

- productos;
- compras y movimientos;
- proveedores;
- categorías;
- ofertas;
- etiquetas;
- reportes;
- bitácora.

No puede administrar usuarios ni reemplazar respaldos completos.

### Personal

Puede:

- consultar productos;
- buscar por nombre o código;
- revisar stock;
- registrar movimientos autorizados;
- consultar compras.

No puede acceder a usuarios, respaldos, proveedores, categorías, ofertas, etiquetas, reportes o bitácora desde el menú actual.

## Menú principal

- **Inicio:** abre el listado de productos.
- **Productos:** administra el catálogo activo y archivado.
- **Proveedores:** consulta y administra proveedores.
- **Categorías:** organiza los productos por tipo.
- **Ofertas:** crea una imagen publicitaria con descuento.
- **Etiquetas:** genera etiquetas y códigos de barra.
- **Reportes:** genera informes comerciales.
- **Bitácora:** consulta las acciones registradas.
- **Usuarios:** agrega y administra cuentas. Solo propietario.
- **Respaldo:** exporta o importa datos. Solo propietario.
- **Guía de Uso:** abre la ayuda incluida en la aplicación.

## Productos

### Buscar

Escribe el nombre en el buscador o usa el botón **Leer código**.

Puedes filtrar por:

- todos;
- stock suficiente;
- stock bajo.

El aviso rojo indica que el stock llegó al mínimo configurado.

### Crear

Pulsa el botón **+** y completa:

- nombre;
- costo;
- margen;
- stock inicial;
- stock mínimo;
- categoría;
- proveedor;
- código de barras;
- foto opcional.

El precio de venta sugerido se calcula automáticamente.

### Editar

Abre la ficha del producto y pulsa **Editar**.

Solo propietario y supervisor pueden editar desde el catálogo.

### Archivar

Pulsa **Archivar** para retirar el producto de la lista activa sin borrarlo definitivamente.

Para verlo, selecciona **Archivados** y pulsa **Restaurar**.

## Movimiento de stock

Abre el detalle del producto y busca la sección **Stock disponible**.

Elige:

- **Entrada:** agrega unidades.
- **Salida:** retira unidades.
- **Ajuste exacto:** corrige el stock según el conteo físico.
- **Pérdida:** registra unidades dañadas, vencidas o descartadas.

Escribe una cantidad y explica el motivo.

Ejemplo:

- Entrada: recibió mercadería;
- Salida: entregó unidades;
- Ajuste exacto: el conteo físico fue 25;
- Pérdida: dañada por humedad.

El sistema no permitirá movimientos que dejen el stock negativo.

## Registrar una compra

1. Abre el producto.
2. Pulsa **Agregar compra**.
3. Indica la fecha.
4. Introduce el costo unitario.
5. Indica la cantidad recibida.
6. Escribe la factura si existe.
7. Selecciona el proveedor.
8. Pulsa **Guardar compra**.

La compra:

- aumenta el stock;
- actualiza el costo;
- actualiza el precio sugerido;
- guarda la compra;
- registra el movimiento de entrada;
- agrega el cambio al historial de precios.

No pulses guardar varias veces.

## Proveedores

Disponible para propietario y supervisor.

Puedes:

- buscar proveedores;
- crear proveedores;
- editar datos;
- llamar o enviar correo;
- eliminar proveedores que no estén utilizados.

La eliminación no está permitida si el proveedor está asociado a productos.

## Categorías

Disponible para propietario y supervisor.

Puedes:

- crear categorías;
- cambiar el nombre;
- modificar la descripción;
- consultar cuántos productos pertenecen;
- eliminar categorías vacías.

Si cambias el nombre, los productos de esa categoría pasan a utilizar el nombre nuevo.

## Ofertas

Disponible para propietario y supervisor.

1. Busca o selecciona un producto.
2. Escoge el descuento.
3. Indica las fechas de vigencia.
4. Revisa el precio y el margen.
5. Descarga la imagen o compártela.

Una oferta crea una imagen publicitaria. No cambia automáticamente el precio almacenado del producto.

## Etiquetas

Disponible para propietario y supervisor.

1. Selecciona productos.
2. Elige el tamaño.
3. Indica cuántas etiquetas deseas por producto.
4. Imprime o genera el PDF.

Las etiquetas pueden mostrar:

- nombre;
- precio;
- lote;
- código de barras.

## Reportes

Disponible para propietario y supervisor.

Tipos disponibles:

- inventario y márgenes;
- stock bajo;
- compras;
- historial de precios;
- resumen de proveedores.

Puedes filtrar por:

- categoría;
- proveedor;
- estado;
- fechas;
- nombre o texto.

Puedes descargar los resultados en PDF o CSV.

## Bitácora

Disponible para propietario y supervisor.

La bitácora muestra quién realizó una acción, qué modificó y cuándo ocurrió.

Puedes buscar por:

- usuario;
- acción;
- entidad;
- detalle;
- producto o identificador.

## Usuarios

Solo el propietario puede utilizar esta sección.

### Invitar

1. Introduce el correo.
2. Selecciona propietario, supervisor o personal.
3. Pulsa **Invitar**.

La persona recibirá un enlace para crear su contraseña.

### Reenviar

Reenvía una invitación pendiente o un restablecimiento.

### Cancelar

Cancela una invitación todavía pendiente.

### Activar o desactivar

Permite habilitar o bloquear una cuenta.

No puedes desactivar tu propia cuenta ni dejar al negocio sin propietarios activos.

## Respaldo

Solo el propietario puede utilizar esta sección.

### Exportar

Descarga una copia completa de los datos en formato JSON.

Guárdala en un lugar seguro. Puede incluir productos, fotos, compras y movimientos.

### Importar

Carga un respaldo previamente creado.

Antes de hacerlo:

- verifica el origen del archivo;
- confirma que deseas reemplazar los datos;
- evita importar respaldos desconocidos;
- detén operaciones si aparece un conflicto.

### Restablecer datos de demostración

Solo debe utilizarse para pruebas.

No lo uses en una tienda real, porque reemplaza los datos actuales.

## Estado de conexión

### PostgreSQL conectada

Los datos están disponibles y sincronizados.

### Sincronizando

El sistema está enviando un cambio.

### Modo local

La conexión con el servidor no está disponible.

No uses esta modalidad para compras, movimientos o cambios importantes hasta recuperar la conexión.

### Conflicto de datos

Otra cuenta realizó cambios antes que la tuya.

1. Detén nuevas modificaciones.
2. Pulsa **Recargar datos**.
3. Comprueba que las operaciones necesarias todavía faltan.
4. Repite solamente lo que corresponde.

### Sesión expirada

Inicia sesión nuevamente antes de continuar.

## Permisos resumidos

| Acción | Propietario | Supervisor | Personal |
|---|---:|---:|---:|
| Consultar productos | Sí | Sí | Sí |
| Crear o editar productos | Sí | Sí | Limitado |
| Archivar productos | Sí | Sí | No |
| Registrar movimientos | Sí | Sí | Sí |
| Registrar compras | Sí | Sí | Revisar regla final |
| Gestionar proveedores | Sí | Sí | No |
| Gestionar categorías | Sí | Sí | No |
| Generar ofertas | Sí | Sí | No |
| Generar etiquetas | Sí | Sí | No |
| Consultar reportes | Sí | Sí | No |
| Ver bitácora | Sí | Sí | No |
| Administrar usuarios | Sí | No | No |
| Exportar o importar respaldo | Sí | No | No |

## Consejos rápidos

- Registra el motivo de cada movimiento.
- No repitas una compra.
- Verifica el stock antes de registrar una salida.
- Mantén nombres de categorías consistentes.
- No uses proveedores duplicados.
- Exporta respaldos periódicamente.
- No restablezcas datos demo en producción.
- Espera que aparezca **PostgreSQL conectada** antes de operaciones críticas.
- Ante un conflicto, recarga antes de volver a guardar.
