import { useState } from 'react';
import { Download, FileText, RotateCcw, Search } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';
import { useRole } from '../components/RoleAccess';

type TipoReporte = 'inventario' | 'stock-bajo' | 'compras' | 'precios' | 'proveedores';
type EstadoProducto = 'verde' | 'amarillo' | 'rojo';

interface Metrica {
  etiqueta: string;
  valor: string;
}

interface Reporte {
  titulo: string;
  descripcion: string;
  columnas: string[];
  filas: string[][];
  metricas: Metrica[];
  grafico?: { etiqueta: string; valor: number }[];
}

const tiposReporte: { id: TipoReporte; nombre: string }[] = [
  { id: 'inventario', nombre: 'Inventario y márgenes' },
  { id: 'stock-bajo', nombre: 'Stock bajo y reposición' },
  { id: 'compras', nombre: 'Compras' },
  { id: 'precios', nombre: 'Historial de precios' },
  { id: 'proveedores', nombre: 'Resumen de proveedores' },
];

const nombresEstado: Record<EstadoProducto, string> = {
  verde: 'Stock suficiente',
  amarillo: 'Revisar stock',
  rojo: 'Stock bajo',
};

const formatoDinero = (valor: number) => `Bs. ${valor.toFixed(2)}`;
const fechaHoy = () => new Date().toISOString().slice(0, 10);

function Reportes() {
  const { baseDatos } = useBaseDatos();
  const role = useRole();
  const [tipo, setTipo] = useState<TipoReporte>('inventario');
  const [categoria, setCategoria] = useState('todas');
  const [proveedor, setProveedor] = useState('todos');
  const [estado, setEstado] = useState<'todos' | EstadoProducto>('todos');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [generandoPdf, setGenerandoPdf] = useState(false);
  const opcionesReporte = tiposReporte.filter((item) => role !== 'staff' || item.id === 'inventario' || item.id === 'stock-bajo');

  const productosActivos = baseDatos.productos.filter(
    (producto) => !baseDatos.productosArchivados.includes(producto.id),
  );
  const categorias = [...new Set([
    ...baseDatos.categorias.map((item) => item.nombre),
    ...productosActivos.map((item) => item.categoria),
  ])].sort((a, b) => a.localeCompare(b, 'es'));
  const proveedores = [...new Set([
    ...baseDatos.proveedores.map((item) => item.nombre),
    ...productosActivos.map((item) => item.proveedor),
    ...baseDatos.compras.map((item) => item.proveedor),
    ...baseDatos.historialPrecios.map((item) => item.proveedor),
  ])].sort((a, b) => a.localeCompare(b, 'es'));
  const consulta = busqueda.trim().toLocaleLowerCase();
  const productoCoincide = (productoId: number) => {
    const producto = baseDatos.productos.find((item) => item.id === productoId);
    if (!producto) return false;
    if (categoria !== 'todas' && producto.categoria !== categoria) return false;
    return true;
  };
  const textoCoincide = (...valores: (string | number | null | undefined)[]) =>
    !consulta || valores.some((valor) => String(valor ?? '').toLocaleLowerCase().includes(consulta));
  const dentroDelPeriodo = (fecha: string | null | undefined) =>
    Boolean(fecha) && (!desde || String(fecha) >= desde) && (!hasta || String(fecha) <= hasta);

  let reporte: Reporte;

  if (tipo === 'inventario') {
    const filasProducto = productosActivos.filter((producto) =>
      (categoria === 'todas' || producto.categoria === categoria)
      && (proveedor === 'todos' || producto.proveedor === proveedor)
      && (estado === 'todos' || (estado === 'rojo' ? producto.stock <= producto.stockMinimo : producto.stock > producto.stockMinimo))
      && textoCoincide(producto.nombre, producto.categoria, producto.proveedor, producto.codigoBarras),
    );
    const porCategoria = filasProducto.reduce<Record<string, number>>((resultado, producto) => {
      resultado[producto.categoria] = (resultado[producto.categoria] ?? 0) + 1;
      return resultado;
    }, {});
    reporte = {
      titulo: 'Inventario y márgenes',
      descripcion: 'Productos activos, costos, precios de venta y margen configurado.',
      columnas: ['Producto', 'Categoría', 'Proveedor', 'Costo', 'Precio', 'Margen', 'Stock', 'Stock mínimo', 'Estado'],
      filas: filasProducto.map((producto) => [
        producto.nombre,
        producto.categoria,
        producto.proveedor,
        formatoDinero(producto.costoPromedio),
        formatoDinero(producto.precio),
        `${producto.margen}%`,
        String(producto.stock),
        String(producto.stockMinimo),
        producto.stock <= producto.stockMinimo ? 'Stock bajo' : 'Suficiente',
      ]),
      metricas: [
        { etiqueta: 'Productos incluidos', valor: String(filasProducto.length) },
        { etiqueta: 'Categorías', valor: String(Object.keys(porCategoria).length) },
        { etiqueta: 'Stock bajo', valor: String(filasProducto.filter((producto) => producto.stock <= producto.stockMinimo).length) },
      ],
      grafico: Object.entries(porCategoria)
        .map(([etiqueta, valor]) => ({ etiqueta, valor }))
        .sort((a, b) => b.valor - a.valor),
    };
  } else if (tipo === 'stock-bajo') {
    const filasStockBajo = productosActivos
      .filter((producto) => producto.stock <= producto.stockMinimo)
      .filter((producto) => (categoria === 'todas' || producto.categoria === categoria))
      .filter((producto) => (proveedor === 'todos' || producto.proveedor === proveedor))
      .filter((producto) => textoCoincide(producto.nombre, producto.categoria, producto.proveedor, producto.codigoBarras))
      .sort((a, b) => (a.stock - a.stockMinimo) - (b.stock - b.stockMinimo));
    const porCategoria = filasStockBajo.reduce<Record<string, number>>((resultado, producto) => {
      resultado[producto.categoria] = (resultado[producto.categoria] ?? 0) + 1;
      return resultado;
    }, {});
    reporte = {
      titulo: 'Stock bajo y reposición',
      descripcion: 'Productos en el mínimo o por debajo, ordenados por faltante.',
      columnas: ['Producto', 'Categoría', 'Proveedor', 'Stock actual', 'Stock mínimo', 'Faltante'],
      filas: filasStockBajo.map((producto) => [
        producto.nombre,
        producto.categoria,
        producto.proveedor,
        String(producto.stock),
        String(producto.stockMinimo),
        String(Math.max(0, producto.stockMinimo - producto.stock)),
      ]),
      metricas: [
        { etiqueta: 'Productos por reponer', valor: String(filasStockBajo.length) },
        { etiqueta: 'Sin unidades', valor: String(filasStockBajo.filter((producto) => producto.stock === 0).length) },
        { etiqueta: 'Unidades faltantes', valor: String(filasStockBajo.reduce((total, producto) => total + Math.max(0, producto.stockMinimo - producto.stock), 0)) },
      ],
      grafico: Object.entries(porCategoria).map(([etiqueta, valor]) => ({ etiqueta, valor })),
    };
  } else if (tipo === 'compras') {
    const filasCompra = baseDatos.compras
      .filter((compra) => dentroDelPeriodo(compra.fechaCompra))
      .filter((compra) => proveedor === 'todos' || compra.proveedor === proveedor)
      .filter((compra) => productoCoincide(compra.productoId))
      .map((compra) => ({ compra, producto: baseDatos.productos.find((item) => item.id === compra.productoId) }))
      .filter(({ compra, producto }) => textoCoincide(compra.numeroLote, compra.proveedor, producto?.nombre, producto?.categoria));
    const gasto = filasCompra.reduce((total, { compra }) => total + compra.costoUnitario, 0);
    const porProveedor = filasCompra.reduce<Record<string, number>>((resultado, { compra }) => {
      resultado[compra.proveedor] = (resultado[compra.proveedor] ?? 0) + compra.costoUnitario;
      return resultado;
    }, {});
    reporte = {
      titulo: 'Compras',
      descripcion: 'Compras registradas, costos unitarios, lotes y proveedores.',
      columnas: ['Fecha', 'Producto', 'Lote', 'Categoría', 'Proveedor', 'Costo unitario', 'Cantidad', 'Total'],
      filas: filasCompra.map(({ compra, producto }) => [
        compra.fechaCompra,
        producto?.nombre ?? `Producto ${compra.productoId}`,
        compra.numeroLote,
        producto?.categoria ?? 'Sin categoría',
        compra.proveedor,
        formatoDinero(compra.costoUnitario),
        String(compra.cantidad ?? 1),
        formatoDinero(compra.costoTotal ?? compra.costoUnitario * (compra.cantidad ?? 1)),
      ]),
      metricas: [
        { etiqueta: 'Compras incluidas', valor: String(filasCompra.length) },
        { etiqueta: 'Costo unitario acumulado', valor: formatoDinero(gasto) },
          { etiqueta: 'Suma de costos unitarios', valor: formatoDinero(gasto) },
        { etiqueta: 'Proveedores', valor: String(Object.keys(porProveedor).length) },
      ],
      grafico: Object.entries(porProveedor)
        .map(([etiqueta, valor]) => ({ etiqueta, valor }))
        .sort((a, b) => b.valor - a.valor),
    };
  } else if (tipo === 'precios') {
    const filasPrecio = baseDatos.historialPrecios
      .filter((historial) => dentroDelPeriodo(historial.fecha))
      .filter((historial) => proveedor === 'todos' || historial.proveedor === proveedor)
      .filter((historial) => productoCoincide(historial.productoId ?? 1))
      .map((historial) => ({ historial, producto: baseDatos.productos.find((item) => item.id === (historial.productoId ?? 1)) }))
      .filter(({ historial, producto }) => textoCoincide(historial.proveedor, producto?.nombre, producto?.categoria));
    const promedio = filasPrecio.length
      ? filasPrecio.reduce((total, { historial }) => total + historial.precio, 0) / filasPrecio.length
      : 0;
    reporte = {
      titulo: 'Historial de precios',
      descripcion: 'Cambios de precio registrados, margen y proveedor asociado.',
      columnas: ['Fecha', 'Producto', 'Categoría', 'Proveedor', 'Precio', 'Margen'],
      filas: filasPrecio.map(({ historial, producto }) => [
        historial.fecha,
        producto?.nombre ?? 'Producto no disponible',
        producto?.categoria ?? 'Sin categoría',
        historial.proveedor,
        formatoDinero(historial.precio),
        `${historial.margen}%`,
      ]),
      metricas: [
        { etiqueta: 'Cambios incluidos', valor: String(filasPrecio.length) },
        { etiqueta: 'Precio promedio', valor: formatoDinero(promedio) },
        { etiqueta: 'Productos', valor: String(new Set(filasPrecio.map(({ historial }) => historial.productoId ?? 1)).size) },
      ],
    };
  } else {
    const filasProveedor = baseDatos.proveedores
      .filter((item) => proveedor === 'todos' || item.nombre === proveedor)
      .filter((item) => categoria === 'todas' || productosActivos.some((producto) => producto.proveedor === item.nombre && producto.categoria === categoria))
      .filter((item) => textoCoincide(item.nombre, item.telefono, item.email, item.direccion))
      .map((item) => {
        const productos = productosActivos.filter((producto) =>
          producto.proveedor === item.nombre && (categoria === 'todas' || producto.categoria === categoria),
        );
        const compras = baseDatos.compras.filter((compra) =>
          compra.proveedor === item.nombre
          && dentroDelPeriodo(compra.fechaCompra)
          && productoCoincide(compra.productoId),
        );
        return {
          proveedor: item,
          cantidadProductos: productos.length,
          cantidadCompras: compras.length,
          gasto: compras.reduce((total, compra) => total + compra.costoUnitario, 0),
        };
      });
    reporte = {
      titulo: 'Resumen de proveedores',
      descripcion: 'Contactos, productos asociados y compras dentro del período seleccionado.',
      columnas: ['Proveedor', 'Teléfono', 'Correo', 'Productos asociados', 'Compras', 'Costo unitario acumulado'],
      filas: filasProveedor.map(({ proveedor: item, cantidadProductos, cantidadCompras, gasto }) => [
        item.nombre,
        item.telefono,
        item.email,
        String(cantidadProductos),
        String(cantidadCompras),
        formatoDinero(gasto),
      ]),
      metricas: [
        { etiqueta: 'Proveedores incluidos', valor: String(filasProveedor.length) },
        { etiqueta: 'Compras en período', valor: String(filasProveedor.reduce((total, item) => total + item.cantidadCompras, 0)) },
        { etiqueta: 'Costo unitario acumulado', valor: formatoDinero(filasProveedor.reduce((total, item) => total + item.gasto, 0)) },
        { etiqueta: 'Suma de costos unitarios', valor: formatoDinero(filasProveedor.reduce((total, item) => total + item.gasto, 0)) },
      ],
      grafico: filasProveedor
        .map((item) => ({ etiqueta: item.proveedor.nombre, valor: item.cantidadProductos }))
        .filter((item) => item.valor > 0)
        .sort((a, b) => b.valor - a.valor),
    };
  }

  const maximoGrafico = Math.max(1, ...(reporte.grafico ?? []).map((item) => item.valor));
  const filtrosAplicados = [
    categoria !== 'todas' ? `Categoría: ${categoria}` : '',
    proveedor !== 'todos' ? `Proveedor: ${proveedor}` : '',
    estado !== 'todos' && tipo === 'inventario' ? `Estado: ${nombresEstado[estado]}` : '',
    desde ? `Desde: ${desde}` : '',
    hasta ? `Hasta: ${hasta}` : '',
    consulta ? `Búsqueda: ${busqueda.trim()}` : '',
  ].filter(Boolean);

  const restablecerFiltros = () => {
    setCategoria('todas');
    setProveedor('todos');
    setEstado('todos');
    setDesde('');
    setHasta('');
    setBusqueda('');
    setMensaje('');
  };

  const nombreArchivo = () => `reporte-${tipo}-${fechaHoy()}`;
  const resumenFiltros = filtrosAplicados.length ? filtrosAplicados.join(' | ') : 'Sin filtros adicionales';

  const descargarCsv = () => {
    const escapar = (valor: string) => `"${valor.replace(/"/g, '""')}"`;
    const contenido = [
      [escapar('Precio Claro · Reporte'), escapar(reporte.titulo)],
      [escapar('Generado'), escapar(new Intl.DateTimeFormat('es-BO', { dateStyle: 'long' }).format(new Date()))],
      [escapar('Filtros'), escapar(resumenFiltros)],
      [],
      reporte.columnas.map(escapar),
      ...reporte.filas.map((fila) => fila.map(escapar)),
      [],
      ...reporte.metricas.map((metrica) => [escapar(metrica.etiqueta), escapar(metrica.valor)]),
    ].map((fila) => fila.join(';')).join('\r\n');
    const archivo = new Blob([`\uFEFF${contenido}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `${nombreArchivo()}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
    setMensaje('El archivo CSV se descargó con los filtros y métricas actuales.');
  };

  const descargarPdf = async () => {
    setGenerandoPdf(true);
    setMensaje('');
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const anchoPagina = pdf.internal.pageSize.getWidth();
      const altoPagina = pdf.internal.pageSize.getHeight();
      const margen = 14;
      const anchoTabla = anchoPagina - margen * 2;
      const anchoColumna = anchoTabla / reporte.columnas.length;
      const dibujarEncabezados = (posicionY: number) => {
        pdf.setFillColor(232, 243, 238);
        pdf.rect(margen, posicionY - 5, anchoTabla, 10, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7.5);
        pdf.setTextColor(25, 51, 44);
        reporte.columnas.forEach((columna, indice) => {
          pdf.text(pdf.splitTextToSize(columna, anchoColumna - 3), margen + indice * anchoColumna + 1.5, posicionY);
        });
        pdf.setFont('helvetica', 'normal');
      };

      pdf.setFillColor(22, 116, 94);
      pdf.rect(0, 0, anchoPagina, 35, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text('PRECIO CLARO', margen, 12);
      pdf.setFontSize(18);
      pdf.text(pdf.splitTextToSize(reporte.titulo, anchoTabla), margen, 22);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.text(`Generado: ${new Intl.DateTimeFormat('es-BO', { dateStyle: 'long' }).format(new Date())}`, margen, 30);

      let posicionY = 44;
      pdf.setTextColor(83, 101, 94);
      pdf.setFontSize(8);
      pdf.text(pdf.splitTextToSize(`Filtros: ${resumenFiltros}`, anchoTabla), margen, posicionY);
      posicionY += 12;

      const espacioMetrica = anchoTabla / reporte.metricas.length;
      reporte.metricas.forEach((metrica, indice) => {
        const x = margen + indice * espacioMetrica;
        pdf.setFillColor(243, 247, 245);
        pdf.roundedRect(x, posicionY, espacioMetrica - 3, 19, 2, 2, 'F');
        pdf.setFontSize(7);
        pdf.setTextColor(83, 101, 94);
        pdf.text(pdf.splitTextToSize(metrica.etiqueta, espacioMetrica - 7), x + 3, posicionY + 6);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.setTextColor(25, 51, 44);
        pdf.text(pdf.splitTextToSize(metrica.valor, espacioMetrica - 7), x + 3, posicionY + 14);
        pdf.setFont('helvetica', 'normal');
      });
      posicionY += 30;

      if (reporte.grafico?.length) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.setTextColor(25, 51, 44);
        pdf.text('Resumen visual', margen, posicionY);
        posicionY += 6;
        const itemsGrafico = reporte.grafico.slice(0, 6);
        const anchoBarra = Math.min(42, (anchoTabla - 30) / itemsGrafico.length);
        const maximo = Math.max(1, ...itemsGrafico.map((item) => item.valor));
        itemsGrafico.forEach((item, indice) => {
          const x = margen + indice * (anchoBarra + 5);
          pdf.setFillColor(232, 240, 236);
          pdf.roundedRect(x, posicionY, anchoBarra, 7, 1, 1, 'F');
          pdf.setFillColor(22, 116, 94);
          pdf.roundedRect(x, posicionY, Math.max(1, (item.valor / maximo) * anchoBarra), 7, 1, 1, 'F');
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(6.5);
          pdf.setTextColor(83, 101, 94);
          pdf.text(pdf.splitTextToSize(item.etiqueta, anchoBarra), x, posicionY + 11);
          pdf.setFont('helvetica', 'bold');
          pdf.text(String(item.valor), x, posicionY + 15);
        });
        posicionY += 24;
      }

      dibujarEncabezados(posicionY);
      posicionY += 10;
      if (reporte.filas.length === 0) {
        pdf.setFontSize(9);
        pdf.setTextColor(83, 101, 94);
        pdf.text('No hay registros para los filtros seleccionados.', margen + 2, posicionY + 5);
      }

      reporte.filas.forEach((fila, filaIndice) => {
        const lineas = fila.map((celda) => pdf.splitTextToSize(celda, anchoColumna - 4).slice(0, 2));
        const altoFila = Math.max(8, ...lineas.map((linea) => linea.length * 3.5 + 3));
        if (posicionY + altoFila > altoPagina - 12) {
          pdf.addPage();
          posicionY = 18;
          dibujarEncabezados(posicionY);
          posicionY += 10;
        }
        if (filaIndice % 2 === 0) {
          pdf.setFillColor(249, 251, 250);
          pdf.rect(margen, posicionY - 5, anchoTabla, altoFila, 'F');
        }
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.setTextColor(45, 59, 53);
        lineas.forEach((linea, columnaIndice) => {
          pdf.text(linea, margen + columnaIndice * anchoColumna + 1.5, posicionY);
        });
        posicionY += altoFila;
      });

      const totalPaginas = pdf.getNumberOfPages();
      for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
        pdf.setPage(pagina);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.setTextColor(120, 132, 126);
        pdf.text(`Precio Claro · ${reporte.titulo}`, margen, altoPagina - 6);
        pdf.text(`${pagina} / ${totalPaginas}`, anchoPagina - margen, altoPagina - 6, { align: 'right' });
      }

      pdf.save(`${nombreArchivo()}.pdf`);
      setMensaje('El archivo PDF se descargó con los filtros y métricas actuales.');
    } catch (error) {
      console.error('No se pudo generar el PDF.', error);
      setMensaje('No se pudo generar el PDF. Intenta nuevamente o descarga el reporte como CSV.');
    } finally {
      setGenerandoPdf(false);
    }
  };

  const fechaAplicable = tipo !== 'inventario';
  const estadoAplicable = tipo === 'inventario';

  return (
    <main className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-primary">Análisis</p>
          <h1 className="text-2xl font-bold text-text-primary">Generador de reportes</h1>
          <p className="mt-1 text-sm text-text-secondary">Selecciona el informe, ajusta los filtros y descarga los resultados.</p>
        </div>
        <span className="text-sm text-text-muted">{reporte.filas.length} registros</span>
      </header>

      <section className="mb-6 rounded-lg border border-dark-border bg-white p-4 sm:p-5" aria-label="Opciones del reporte">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="tipo-reporte" className="mb-1 block text-sm font-semibold text-text-secondary">Tipo de reporte</label>
            <select id="tipo-reporte" className="input-grande" value={tipo} onChange={(event) => { setTipo(event.target.value as TipoReporte); setMensaje(''); }}>
              {opcionesReporte.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="buscar-reporte" className="mb-1 block text-sm font-semibold text-text-secondary">Buscar</label>
            <div className="relative">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
              <input id="buscar-reporte" type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Producto, lote, correo..." className="input-grande pl-10" />
            </div>
          </div>
          <div>
            <label htmlFor="categoria-reporte" className="mb-1 block text-sm font-semibold text-text-secondary">Categoría</label>
            <select id="categoria-reporte" className="input-grande" value={categoria} onChange={(event) => setCategoria(event.target.value)}>
              <option value="todas">Todas las categorías</option>
              {categorias.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="proveedor-reporte" className="mb-1 block text-sm font-semibold text-text-secondary">Proveedor</label>
            <select id="proveedor-reporte" className="input-grande" value={proveedor} onChange={(event) => setProveedor(event.target.value)}>
              <option value="todos">Todos los proveedores</option>
              {proveedores.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          {estadoAplicable && (
            <div>
              <label htmlFor="estado-reporte" className="mb-1 block text-sm font-semibold text-text-secondary">Estado</label>
              <select id="estado-reporte" className="input-grande" value={estado} onChange={(event) => setEstado(event.target.value as 'todos' | EstadoProducto)}>
                <option value="todos">Todos los estados</option>
                <option value="verde">Stock suficiente</option>
                <option value="rojo">Stock bajo</option>
              </select>
            </div>
          )}
          {fechaAplicable && <>
            <div>
              <label htmlFor="desde-reporte" className="mb-1 block text-sm font-semibold text-text-secondary">Desde</label>
              <input id="desde-reporte" type="date" className="input-grande" value={desde} max={hasta || undefined} onChange={(event) => setDesde(event.target.value)} />
            </div>
            <div>
              <label htmlFor="hasta-reporte" className="mb-1 block text-sm font-semibold text-text-secondary">Hasta</label>
              <input id="hasta-reporte" type="date" className="input-grande" value={hasta} min={desde || undefined} onChange={(event) => setHasta(event.target.value)} />
            </div>
          </>}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-dark-border pt-4">
          <button type="button" onClick={restablecerFiltros} className="inline-flex items-center gap-2 rounded-lg border border-dark-border px-3 py-2 text-sm font-semibold text-text-secondary hover:bg-surface">
            <RotateCcw size={16} aria-hidden="true" /> Limpiar filtros
          </button>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={descargarCsv} className="btn-secundario inline-flex items-center gap-2">
              <FileText size={17} aria-hidden="true" /> Descargar CSV
            </button>
            <button type="button" onClick={descargarPdf} disabled={generandoPdf} className="btn-primario inline-flex items-center gap-2 disabled:cursor-wait disabled:opacity-60">
              <Download size={17} aria-hidden="true" /> {generandoPdf ? 'Generando PDF...' : 'Descargar PDF'}
            </button>
          </div>
        </div>
        {mensaje && <p role="status" className="mt-3 text-sm text-text-secondary">{mensaje}</p>}
      </section>

      <section aria-labelledby="titulo-vista-previa">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="titulo-vista-previa" className="text-lg font-bold text-text-primary">{reporte.titulo}</h2>
            <p className="mt-1 text-sm text-text-secondary">{reporte.descripcion}</p>
          </div>
          {filtrosAplicados.length > 0 && <p className="text-xs text-text-muted">{filtrosAplicados.join(' · ')}</p>}
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {reporte.metricas.map((metrica) => (
            <div key={metrica.etiqueta} className="rounded-lg border border-dark-border bg-white p-4">
              <p className="text-sm text-text-secondary">{metrica.etiqueta}</p>
              <p className="mt-1 break-words text-xl font-bold text-text-primary">{metrica.valor}</p>
            </div>
          ))}
        </div>

        {reporte.grafico && reporte.grafico.length > 0 && (
          <section className="mb-5 rounded-lg border border-dark-border bg-white p-4 sm:p-5" aria-label="Resumen visual">
            <h3 className="mb-4 text-sm font-bold text-text-primary">Resumen visual</h3>
            <div className="space-y-3">
              {reporte.grafico.map((item) => (
                <div key={item.etiqueta} className="grid grid-cols-[minmax(90px,150px)_minmax(0,1fr)_3rem] items-center gap-3">
                  <span className="truncate text-sm text-text-secondary" title={item.etiqueta}>{item.etiqueta}</span>
                  <div className="h-4 overflow-hidden rounded-sm bg-[#e8f0ec]">
                    <div className="h-full rounded-sm bg-primary" style={{ width: `${(item.valor / maximoGrafico) * 100}%` }} />
                  </div>
                  <span className="text-right text-sm font-bold text-text-primary">{tipo === 'compras' ? formatoDinero(item.valor) : item.valor}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="overflow-hidden rounded-lg border border-dark-border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="bg-[#f7f4fa] text-xs uppercase text-text-muted">
                <tr>{reporte.columnas.map((columna) => <th key={columna} scope="col" className="whitespace-nowrap border-b border-dark-border px-4 py-3 font-bold">{columna}</th>)}</tr>
              </thead>
              <tbody>
                {reporte.filas.length ? reporte.filas.map((fila, filaIndice) => (
                  <tr key={`${fila[0]}-${filaIndice}`} className="border-b border-dark-border last:border-b-0">
                    {fila.map((celda, celdaIndice) => <td key={`${reporte.columnas[celdaIndice]}-${celdaIndice}`} className="max-w-[240px] px-4 py-3 text-text-secondary">{celda}</td>)}
                  </tr>
                )) : (
                  <tr><td colSpan={reporte.columnas.length} className="px-4 py-10 text-center text-text-secondary">No hay registros que coincidan con los filtros seleccionados.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-3 text-xs text-text-muted">Los reportes usan los datos guardados en este dispositivo. Las compras muestran costos unitarios registrados, no cantidades ni totales de factura.</p>
      </section>
    </main>
  );
}

export default Reportes;
