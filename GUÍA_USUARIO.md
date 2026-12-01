# Guía detallada de usuario de Precio Claro

## 1. Qué es Precio Claro

Precio Claro es una aplicación para gestionar una tienda: productos, precios, stock, compras, proveedores, categorías, reportes, respaldos, usuarios y auditoría.

La aplicación trabaja con:

- una interfaz web React;
- una API NestJS;
- PostgreSQL como almacenamiento principal;
- `localStorage` del navegador como caché o copia temporal;
- cookies HTTP-only para mantener la sesión;
- correo electrónico para invitaciones y restablecimientos de contraseña.

El navegador puede continuar mostrando datos durante una desconexión temporal, pero PostgreSQL es la fuente autoritativa. No consideres el modo local como una copia segura.

## 2. Iniciar sesión

Abre la dirección del sistema y aparecerá la pantalla de acceso.

Necesitas:

1. un correo electrónico válido;
2. una contraseña de al menos 12 caracteres;
3. autorización mediante CAPTCHA de deslizamiento;
4. una cuenta activa.

Pulsa **Iniciar sesión**. El servidor verifica las credenciales y crea una sesión protegida mediante una cookie HTTP-only.

### Recuperar contraseña

Desde la pantalla de acceso selecciona **¿Olvidaste tu contraseña?**.

1. Introduce tu correo.
2. Pulsa **Enviar enlace**.
3. Revisa el correo configurado por el sistema.
4. Abre el enlace recibido.
5. Introduce una contraseña nueva de al menos 12 caracteres.
6. Confirma la contraseña.

La aplicación muestra una respuesta genérica aunque el correo no exista. Los enlaces vencen o pueden utilizarse una sola vez. Al completar el restablecimiento pueden cerrarse sesiones anteriores.

## 3. Roles disponibles

Precio Claro tiene tres roles.

| Rol | Uso recomendado |
|---|---|
| Propietario (`owner`) | Control total del negocio, usuarios, respaldo y administración |
| Supervisor (`manager`) | Operación comercial: productos, catálogo, compras, movimientos y reportes |
| Personal (`staff`) | Consulta y operaciones de inventario autorizadas; sin administración global |

Las opciones visibles se adaptan al rol, pero el servidor también verifica permisos. Una opción no visible no es una autorización válida.

## 4. Barra superior y navegación

La barra superior muestra:

- nombre de Precio Claro;
- usuario actual;
- estado de conexión;
- botón para abrir el menú en dispositivos pequeños;
- botón **Salir**.

Estados posibles:

- **Conectando**: se está obteniendo el servidor.
- **PostgreSQL conectada**: los datos remotos están disponibles.
- **Sincronizando**: se está enviando un cambio.
- **Modo local**: no hay comunicación disponible con el servidor.
- **Conflicto de datos**: otra revisión guardó datos antes que la sesión actual.

En un conflicto, detén cambios y usa **Recargar datos**. No recargues automáticamente cambios locales si podrían existir operaciones comerciales recientes de otros usuarios.

## 5. Inicio

El inicio dirige a la pantalla principal de productos. Desde allí puedes:

- buscar productos;
- revisar stock bajo;
- cambiar entre activos y archivados;
- leer códigos;
- crear productos;
- abrir detalles;
- imprimir listados.

## 6. Productos

Disponible para todos los roles autenticados, con restricciones de edición según rol.

### Buscar y filtrar

En **Productos** puedes:

- escribir parte del nombre;
- seleccionar **Todos**;
- seleccionar **Stock suficiente**;
- seleccionar **Stock bajo**;
- visualizar productos activos o archivados;
- escanear o introducir un código de barras.

### Crear un producto

Disponible visualmente para todos los roles en la versión actual. Los datos básicos son:

- nombre;
- costo;
- margen;
- stock inicial;
- stock mínimo;
- categoría;
- proveedor;
- código de barras;
- imagen.

El precio sugerido se calcula así:

```text
Precio sugerido = costo × (1 + margen / 100)
```

El stock inicial no sustituye un movimiento registrado. Para operaciones posteriores utiliza el detalle del producto o el registro de compras.

### Editar un producto

Solo propietario y supervisor tienen acceso visual a **Editar**.

Al guardar cambios se actualiza:

- nombre;
- imagen;
- código;
- categoría;
- proveedor;
- costo;
- margen;
- stock mostrado;
- stock mínimo.

### Archivar y restaurar

Solo propietario y supervisor tienen acceso visual a estas acciones.

Archivar:

- conserva el registro;
- excluye el producto de listas normales;
- evita incluirlo en ofertas, etiquetas y ventas visuales;
- permite restauración posterior.

### Leer un código de barras

Pulsa **Leer código**:

- usa un lector conectado al navegador;
- escribe el código manualmente;
- pulsa Enter;
- si existe, abre el detalle;
- si no existe, abre el formulario de alta con el código precargado.

### Imprimir listado

El listado permite:

1. seleccionar productos;
2. indicar cantidades;
3. calcular el total visual;
4. descargar un PDF de 80 mm;
5. cerrar el diálogo sin modificar inventario.

Este documento es un listado de productos, no una factura ni una venta.

## 7. Detalle de producto

Abre una ficha seleccionando el producto.

La pantalla muestra:

- imagen;
- categoría;
- código de barras;
- costo promedio actual;
- precio actual;
- margen;
- stock disponible;
- stock mínimo;
- estado de reposición;
- compras;
- historial de precios;
- movimientos recientes;
- sugerencias de precios.

### Registrar movimientos de stock

Disponible para todos los roles en el detalle según la interfaz actual.

Tipos:

| Tipo | Cómo afecta el stock |
|---|---|
| Entrada | suma unidades |
| Salida | resta unidades |
| Ajuste exacto | establece el stock indicado |
| Pérdida | resta unidades por daño, merma o vencimiento |

Campos:

- tipo;
- cantidad;
- motivo.

No puede quedar stock negativo. Si una salida o pérdida es mayor al stock disponible, el sistema no debe confirmarla.

Usos recomendados:

- entrada: recepción manual o corrección autorizada;
- salida: retiro interno o venta gestionada fuera del sistema;
- ajuste exacto: conteo físico;
- pérdida: rotura, merma, vencimiento o daño.

Cada movimiento debe incluir un motivo claro para auditoría.

### Registrar compra

Desde el detalle, pulsa **Agregar compra**.

Introduce:

- fecha de compra;
- costo unitario;
- cantidad;
- número de factura opcional;
- proveedor.

La aplicación calcula:

```text
Costo total = costo unitario × cantidad
Nuevo stock = stock actual + cantidad
Precio sugerido = costo unitario × (1 + margen / 100)
```

Al confirmar se actualizan:

- producto;
- costo;
- precio;
- proveedor;
- stock;
- compra;
- movimiento de entrada;
- historial de precio;
- auditoría del servidor.

Evita pulsar guardar varias veces. Una compra confirma varias operaciones comerciales y no debe enviarse repetidamente.

### Historial de precios

El enlace **Ver historial de precios** muestra:

- fecha;
- precio;
- margen;
- proveedor;
- evolución gráfica;
- detalle de registros.

## 8. Proveedores

Disponible para propietario y supervisor.

Permite:

- buscar proveedores;
- crear proveedores;
- editar teléfonos, direcciones y correos;
- eliminar proveedores no asociados a productos;
- llamar o enviar correo desde los enlaces mostrados.

En la versión actual, propietario y supervisor pueden crear y editar. El propietario puede eliminar; el supervisor no debe eliminar registros protegidos.

No puedes eliminar un proveedor asociado a productos o compras. Asigna otro proveedor o completa la relación correspondiente antes de intentar eliminarlo.

## 9. Categorías

Disponible para propietario y supervisor.

Permite:

- crear categorías;
- cambiar nombre y descripción;
- consultar cuántos productos utilizan la categoría;
- eliminar categorías sin productos asociados;
- renombrar una categoría.

Al renombrar una categoría, los productos que usan el nombre anterior deben cambiar al nuevo nombre en la operación lógica.

Un nombre de categoría no debe repetirse.

## 10. Ofertas

Disponible para propietario y supervisor.

Permite:

- buscar productos;
- filtrar por categoría;
- elegir un producto;
- configurar descuento entre 1 % y 50 %;
- indicar vigencia;
- revisar precio, margen y vigencia;
- descargar una imagen PNG;
- compartir o copiar el resultado según el navegador.

Recomendaciones:

- verifica que el margen resultante sea aceptable;
- indica fechas reales;
- no consideres la oferta como una promoción aplicada al inventario;
- la imagen es una pieza publicitaria, no modifica el precio base del producto.

## 11. Etiquetas

Disponible para propietario y supervisor.

Permite:

- seleccionar productos;
- filtrar por nombre, código o lote;
- elegir tamaño pequeño, mediano o grande;
- indicar cuántas copias por producto;
- imprimir desde el navegador;
- descargar un PDF A4;
- incluir nombre, precio, lote y código.

El código de barras usa el formato CODE128. Una etiqueta impresa no modifica stock ni registra una operación.

## 12. Reportes

Disponible visualmente para propietario y supervisor.

Tipos:

### Inventario y márgenes

Muestra:

- producto;
- categoría;
- proveedor;
- costo;
- precio;
- margen;
- stock;
- stock mínimo;
- estado.

### Stock bajo y reposición

Prioriza:

- productos bajo el mínimo;
- productos sin existencia;
- unidades faltantes;
- categoría y proveedor.

### Compras

Filtra por:

- proveedor;
- categoría;
- producto;
- fechas;
- texto.

Muestra compras, lotes, costos y cantidades.

### Historial de precios

Resume cambios de precio, proveedor y margen dentro del período seleccionado.

### Resumen de proveedores

Relaciona:

- proveedores;
- productos asociados;
- compras;
- costo acumulado registrado.

### Filtros

Puedes combinar:

- categoría;
- proveedor;
- estado;
- fecha inicial;
- fecha final;
- búsqueda textual.

Pulsa **Restablecer filtros** para volver al reporte completo.

Puedes descargar:

- CSV para hojas de cálculo;
- PDF con encabezados, métricas y tabla.

Las cifras derivadas usan los datos disponibles en la caché y deben interpretarse según el estado de conexión mostrado.

## 13. Bitácora

Disponible para propietario y supervisor.

Muestra los últimos eventos registrados en PostgreSQL:

- usuario;
- acción;
- entidad;
- identificador;
- detalle;
- fecha y hora.

Puedes filtrar por:

- cuenta;
- acción;
- texto.

Ejemplos de acciones:

- iniciar o cerrar sesión;
- crear o actualizar un producto;
- archivar o restaurar;
- registrar una compra;
- crear movimientos;
- crear, editar o eliminar proveedor;
- crear, editar o eliminar categoría;
- invitar o desactivar un usuario;
- reemplazar datos mediante respaldo.

Una entrada de auditoría no sustituye un comprobante ni debe modificarse manualmente.

## 14. Usuarios

Solo propietario.

### Invitar usuario

1. Abre **Usuarios**.
2. Introduce el correo.
3. Selecciona el rol.
4. Pulsa **Invitar**.

El usuario aparecerá como **Invitación pendiente** hasta establecer su contraseña mediante el enlace recibido.

### Reenviar invitación

Usa **Reenviar invitación** si el correo no llegó o venció.

### Cancelar invitación

Solo disponible para cuentas pendientes. Elimina la cuenta pendiente y su enlace asociado.

### Restablecer contraseña

Solo propietario. Envía un enlace para crear una contraseña nueva.

### Activar o desactivar

Permite habilitar o bloquear una cuenta activa.

Restricciones:

- un propietario no puede desactivar su propia cuenta desde esta interfaz;
- debe existir al menos un propietario activo;
- una cuenta desactivada pierde acceso;
- las sesiones existentes deben cerrarse al desactivar.

## 15. Respaldo

Solo propietario.

### Exportar

Genera un archivo JSON con:

- productos;
- proveedores;
- categorías;
- compras;
- historial;
- movimientos;
- archivados;
- auditoría disponible en el snapshot;
- estructura completa reconocida por la aplicación.

Conservar el archivo en un lugar seguro. Puede contener imágenes y datos comerciales.

### Importar

Permite cargar un archivo JSON previamente exportado.

Antes de importar:

- verifica el origen del archivo;
- confirma que incluye todas las tablas requeridas;
- revisa que no contenga identificadores repetidos;
- detén el sistema si existe un conflicto de revisión;
- usa una copia como alternativa si no tienes certeza.

Una importación reemplaza el conjunto completo y puede afectar datos comerciales.

### Restablecer datos de demostración

Solo debe usarse en desarrollo, entrenamiento o pruebas.

La operación reemplaza los datos actuales por datos de demostración y requiere confirmación. No debe usarse en un sistema real con operaciones comerciales reales.

## 16. Sincronización y datos locales

### Estado sincronizado

Indica que el snapshot coincide con la revisión remota conocida.

### Estado local

Puede aparecer si PostgreSQL o la API no están disponibles.

No realices operaciones críticas mientras el estado sea local. Los cambios almacenados en el navegador pueden perderse si el servidor reemplaza o inicializa datos.

### Estado enviando

Indica que el navegador está esperando la respuesta del servidor.

### Estado conflicto

Significa que otra revisión cambió PostgreSQL antes de tu guardado.

Procedimiento recomendado:

1. deja de modificar datos;
2. identifica la revisión local y remota en el aviso;
3. pulsa **Recargar datos**;
4. verifica el estado de productos y compras;
5. repite únicamente la operación que sigue siendo necesaria;
6. evita sobrescribir datos remotos.

### Estado sesión expirada

La interfaz vuelve a mostrar el inicio de sesión. Inicia sesión otra vez antes de continuar.

## 17. Operaciones por rol

| Funcionalidad | Propietario | Supervisor | Personal |
|---|---:|---:|---:|
| Iniciar y cerrar sesión | Sí | Sí | Sí |
| Consultar productos | Sí | Sí | Sí |
| Buscar y leer códigos | Sí | Sí | Sí |
| Crear producto | Sí | Sí | Limitado según reglas finales |
| Editar producto | Sí | Sí | No desde la interfaz actual |
| Archivar/restaurar | Sí | Sí | No |
| Registrar movimiento | Sí | Sí | Sí |
| Registrar compra | Sí | Sí | Revisar política final |
| Consultar compras | Sí | Sí | Sí |
| Crear/editar proveedor | Sí | Sí | No |
| Eliminar proveedor | Sí | No | No |
| Crear/editar categoría | Sí | Sí | No |
| Eliminar categoría | Sí | No | No |
| Generar ofertas | Sí | Sí | No |
| Generar etiquetas | Sí | Sí | No |
| Consultar reportes | Sí | Sí | No desde la navegación actual |
| Consultar bitácora | Sí | Sí | No |
| Administrar usuarios | Sí | No | No |
| Importar/restaurar respaldo | Sí | No | No |
| Exportar respaldo | Sí | No | No |

Nota: la matriz visual puede diferir temporalmente de reglas backend que todavía se encuentran en transición. Ante cualquier permiso dudoso, el servidor debe aplicar la restricción más segura.

## 18. Buenas prácticas operativas

- inicia sesión con tu cuenta real;
- no compartas contraseñas;
- verifica stock antes de guardar una salida;
- añade motivos específicos en movimientos;
- registra factura y proveedor en compras;
- revisa stock bajo cada día;
- archiva productos sin eliminar historial;
- utiliza categorías consistentes;
- no uses nombres parecidos para proveedores;
- exporta respaldos periódicos;
- no importa JSON de terceros sin revisión;
- no restablece datos demo en producción;
- confirma que PostgreSQL está conectado antes de operaciones críticas;
- informa conflictos en lugar de repetir un guardado.

## 19. Solución rápida de problemas

### El inicio de sesión falla

- verifica correo y contraseña;
- usa al menos 12 caracteres;
- espera si aparece bloqueado temporalmente;
- solicita restablecimiento si olvidaste la contraseña;
- confirma que la API esté disponible.

### No aparecen los datos

- espera a que termine la carga;
- verifica el indicador superior;
- recarga la página;
- verifica sesión activa;
- no uses datos de demostración como reemplazo.

### El producto no se archiva

- verifica que tu rol sea propietario o supervisor;
- espera a que finalice la sincronización;
- revisa si el producto está asociado a restricciones comerciales;
- recarga después de un conflicto.

### Una compra no aparece

- verifica el estado de conexión;
- revisa si el servidor mostró un error;
- abre el detalle nuevamente;
- consulta compras e historial;
- revisa la bitácora si tienes permiso.

### El servidor no está disponible

- continúa sólo para consulta visual si la caché está actualizada;
- no realices movimientos críticos;
- no apagues ni limpies el navegador;
- espera a que se restablezca la API;
- inicia sesión otra vez si hay un 401.

### Hay un conflicto

- detén modificaciones;
- pulsa **Recargar datos**;
- compara revisiones en el aviso;
- verifica si la operación ya fue registrada por otra cuenta;
- repite sólo si todavía corresponde.

## 20. Cierre de sesión

Pulsa **Salir** en la barra superior.

El servidor invalida o limpia la sesión y el navegador elimina la pantalla autenticada. Después puedes iniciar con otra cuenta o cerrar el navegador.
