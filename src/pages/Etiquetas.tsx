import JsBarcode from 'jsbarcode';
import { useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

type TamanoEtiqueta = 'pequena' | 'mediana' | 'grande';

const acortarNombre = (nombre: string, maximo = 18) => {
  const limpio = nombre.trim().replace(/\s+/g, ' ');
  return limpio.length <= maximo ? limpio : `${limpio.slice(0, maximo - 1).trim()}…`;
};

const crearCodigoBarras = (codigo: string) => {
  const limpio = codigo.trim();
  if (!limpio) return null;
  const canvas = document.createElement('canvas');
  JsBarcode(canvas, limpio, {
    format: 'CODE128',
    lineColor: '#241B2F',
    width: 1,
    height: 28,
    margin: 0,
    displayValue: false,
  });
  return canvas.toDataURL('image/png');
};

export default function Etiquetas() {
  const { baseDatos } = useBaseDatos();
  const productos = baseDatos.productos.filter((producto) => !baseDatos.productosArchivados.includes(producto.id));
  const categorias = [...new Set(productos.map((producto) => producto.categoria))].sort();
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const [tamano, setTamano] = useState<TamanoEtiqueta>('mediana');
  const [cantidad, setCantidad] = useState(1);
  const [seleccionados, setSeleccionados] = useState<number[]>(productos.map((producto) => producto.id));
  const [mensaje, setMensaje] = useState('');
  const [generando, setGenerando] = useState(false);

  const productosFiltrados = productos.filter((producto) =>
    (categoria === 'todas' || producto.categoria === categoria)
    && (!busqueda || `${producto.nombre} ${producto.codigoBarras} ${producto.lote}`.toLocaleLowerCase().includes(busqueda.trim().toLocaleLowerCase())),
  );
  const etiquetas = productosFiltrados
    .filter((producto) => seleccionados.includes(producto.id))
    .flatMap((producto) => Array.from({ length: cantidad }, () => producto));

  const cambiarSeleccion = (id: number) => {
    setSeleccionados((actuales) => actuales.includes(id)
      ? actuales.filter((item) => item !== id)
      : [...actuales, id]);
  };

  const seleccionarVisibles = () => {
    setSeleccionados((actuales) => {
      const ids = new Set(productosFiltrados.map((producto) => producto.id));
      const todosSeleccionados = productosFiltrados.every((producto) => actuales.includes(producto.id));
      return todosSeleccionados
        ? actuales.filter((id) => !ids.has(id))
        : [...new Set([...actuales, ...ids])];
    });
  };

  const imprimir = () => {
    setMensaje('');
    if (!etiquetas.length) {
      setMensaje('Selecciona al menos un producto para imprimir etiquetas.');
      return;
    }
    window.print();
  };

  const descargarPdf = async () => {
    setMensaje('');
    if (!etiquetas.length) {
      setMensaje('Selecciona al menos un producto para generar el PDF.');
      return;
    }
    setGenerando(true);
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const margenIzquierdo = 10;
      const margenSuperior = 12;
      const espacio = tamano === 'grande' ? 6 : tamano === 'mediana' ? 5 : 2;
      const ancho = tamano === 'grande' ? 60 : tamano === 'mediana' ? 40 : 16;
      const alto = tamano === 'grande' ? 40 : tamano === 'mediana' ? 25 : 22;
      const anchoDisponible = 210 - margenIzquierdo * 2;
      const columnas = Math.max(1, Math.floor((anchoDisponible + espacio) / (ancho + espacio)));
      let x = margenIzquierdo;
      let y = margenSuperior;

      etiquetas.forEach((producto, indice) => {
        if (y + alto > 287) {
          pdf.addPage();
          x = margenIzquierdo;
          y = margenSuperior;
        }
        pdf.setFillColor(255, 255, 255);
        pdf.setDrawColor(112, 70, 166);
        pdf.setLineWidth(0.25);
        pdf.roundedRect(x, y, ancho, alto, 2, 2, 'FD');
        if (tamano === 'pequena') {
          const nombreCorto = acortarNombre(producto.nombre, 12);
          pdf.setTextColor(45, 38, 56);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(4);
          pdf.text(nombreCorto, x + 1.2, y + 3);
          pdf.setTextColor(112, 70, 166);
          pdf.setFontSize(9.5);
          pdf.text(`Bs. ${producto.precio.toFixed(2)}`, x + 1.2, y + 9);
          if (producto.codigoBarras) {
            const barcode = crearCodigoBarras(producto.codigoBarras);
            if (barcode) pdf.addImage(barcode, 'PNG', x + 1.2, y + 11.5, ancho - 2.4, 8);
          }
        } else {
          pdf.setTextColor(45, 38, 56);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(tamano === 'mediana' ? 8 : 10);
          pdf.text(pdf.splitTextToSize(producto.nombre, ancho - 6), x + 3, y + 7);
          pdf.setTextColor(112, 70, 166);
          pdf.setFontSize(tamano === 'mediana' ? 14 : 18);
          pdf.text(`Bs. ${producto.precio.toFixed(2)}`, x + 3, y + alto - 7);
          pdf.setTextColor(94, 83, 106);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(6);
          pdf.text(`Lote: ${producto.lote}`, x + 3, y + alto - 15);
          pdf.text(producto.codigoBarras ? `Código: ${producto.codigoBarras}` : 'Código: sin registrar', x + 3, y + alto - 12);
        }

        if ((indice + 1) % columnas === 0) {
          x = margenIzquierdo;
          y += alto + espacio;
        } else {
          x += ancho + espacio;
        }
      });

      pdf.save(`etiquetas-precio-claro-${new Date().toISOString().slice(0, 10)}.pdf`);
      setMensaje(`PDF generado con ${etiquetas.length} etiqueta${etiquetas.length === 1 ? '' : 's'}.`);
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo generar el PDF.');
    } finally {
      setGenerando(false);
    }
  };

  const todosVisiblesSeleccionados = productosFiltrados.length > 0
    && productosFiltrados.every((producto) => seleccionados.includes(producto.id));

  return (
    <main className="mx-auto max-w-6xl">
      <header className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase text-primary">Impresión</p>
        <h1 className="text-2xl font-bold text-text-primary">Generar etiquetas</h1>
        <p className="mt-1 text-sm text-text-secondary">Selecciona productos y prepara etiquetas consistentes para estantería o mostrador.</p>
        <p className="mt-2 text-xs font-semibold text-primary">Etiqueta térmica pequeña: 16 × 22 mm.</p>
        <p className="mt-1 max-w-2xl text-xs text-text-secondary">Diseñada para impresoras térmicas compatibles con papel de 16 × 22 mm. El PDF es una vista auxiliar en hojas A4.</p>
      </header>

      <section className="mb-5 rounded-lg border border-dark-border bg-white p-4 sm:p-5 print-area">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_150px_130px] md:items-end no-print">
          <div>
            <label htmlFor="buscar-etiqueta" className="mb-1 block text-sm font-semibold text-text-secondary">Buscar</label>
            <div className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" /><input id="buscar-etiqueta" type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Nombre, código o lote" className="input-grande pl-10" /></div>
          </div>
          <div>
            <label htmlFor="categoria-etiqueta" className="mb-1 block text-sm font-semibold text-text-secondary">Categoría</label>
            <select id="categoria-etiqueta" value={categoria} onChange={(event) => setCategoria(event.target.value)} className="input-grande"><option value="todas">Todas</option>{categorias.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
          <div>
            <label htmlFor="tamano-etiqueta" className="mb-1 block text-sm font-semibold text-text-secondary">Formato</label>
            <select id="tamano-etiqueta" value={tamano} onChange={(event) => setTamano(event.target.value as TamanoEtiqueta)} className="input-grande">
              <option value="pequena">Pequeña — 16 × 22 mm</option>
              <option value="mediana">Mediana — 40 × 25 mm</option>
              <option value="grande">Grande — 60 × 40 mm</option>
            </select>
          </div>
          <div>
            <label htmlFor="cantidad-etiqueta" className="mb-1 block text-sm font-semibold text-text-secondary">Cantidad por producto</label>
            <input id="cantidad-etiqueta" type="number" min="1" max="50" value={cantidad} onChange={(event) => setCantidad(Math.min(50, Math.max(1, Number(event.target.value))))} className="input-grande" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <button type="button" onClick={seleccionarVisibles} className="text-sm font-bold text-primary hover:underline">{todosVisiblesSeleccionados ? 'Quitar visibles' : 'Seleccionar visibles'}</button>
          <p className="text-sm text-text-secondary">{etiquetas.length} etiqueta{etiquetas.length === 1 ? '' : 's'} preparada{etiquetas.length === 1 ? '' : 's'}</p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 no-print">
          {productosFiltrados.map((producto) => (
            <label key={producto.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${seleccionados.includes(producto.id) ? 'border-primary bg-[#f7f2fb]' : 'border-dark-border bg-white'}`}>
              <input type="checkbox" checked={seleccionados.includes(producto.id)} onChange={() => cambiarSeleccion(producto.id)} className="h-4 w-4 accent-primary" />
              <span className="min-w-0"><span className="block truncate text-sm font-bold text-text-primary">{producto.nombre}</span><span className="mt-1 block text-xs text-text-secondary">Bs. {producto.precio.toFixed(2)} · {producto.lote}</span></span>
            </label>
          ))}
        </div>

        {productosFiltrados.length === 0 && <p className="mt-4 rounded-lg border border-dashed border-dark-border p-8 text-center text-sm text-text-secondary no-print">No hay productos que coincidan con los filtros.</p>}

        {etiquetas.length > 0 && (
          <div className={`mt-5 grid gap-3 border-t border-dark-border pt-5 ${tamano === 'grande' ? 'grid-cols-2' : tamano === 'mediana' ? 'grid-cols-3' : 'grid-cols-4'}`}>
            {etiquetas.map((producto, indice) => (
              <article key={`${producto.id}-${indice}`} className={`break-inside-avoid rounded-lg border-2 border-primary/60 bg-white text-black ${tamano === 'grande' ? 'p-4 min-h-44' : tamano === 'mediana' ? 'p-3 min-h-32' : 'p-1 w-20 h-28'} `}>
                {tamano === 'pequena' ? (
                  <div className="flex h-full flex-col justify-between overflow-hidden">
                    <p className="truncate text-[7px] font-bold leading-none">{acortarNombre(producto.nombre, 12)}</p>
                    <p className="text-center text-sm font-black leading-none text-primary">Bs. {producto.precio.toFixed(2)}</p>
                    {producto.codigoBarras ? (
                      <div className="flex h-5 items-end justify-center overflow-hidden">
                        <canvas data-barcode={producto.codigoBarras} ref={(canvas) => {
                          if (canvas) {
                            try { JsBarcode(canvas, producto.codigoBarras, { format: 'CODE128', lineColor: '#241B2F', width: 1, height: 18, margin: 0, displayValue: false }); } catch { /* código no compatible */ }
                          }
                        }} className="max-h-5 max-w-full" />
                      </div>
                    ) : <p className="text-center text-[6px] text-gray-500">Sin código</p>}
                  </div>
                ) : (
                  <>
                    <p className={`font-bold leading-tight ${tamano === 'grande' ? 'text-sm' : 'text-xs'}`}>{producto.nombre}</p>
                    <p className={`mt-2 font-black text-primary ${tamano === 'grande' ? 'text-2xl' : 'text-lg'}`}>Bs. {producto.precio.toFixed(2)}</p>
                    <p className="mt-2 text-[9px] text-gray-600">Lote: {producto.lote}</p>
                    {tamano === 'grande' && <p className="text-[9px] text-gray-600">Código: {producto.codigoBarras || 'sin registrar'}</p>}
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="mt-4 flex flex-wrap gap-3 no-print">
        <button type="button" onClick={() => void descargarPdf()} disabled={generando} className="btn-secundario inline-flex flex-1 items-center justify-center gap-2"><Download size={18} /> {generando ? 'Generando...' : 'PDF auxiliar A4'}</button>
        <button type="button" onClick={imprimir} className="btn-primario inline-flex flex-1 items-center justify-center gap-2"><Printer size={18} /> Imprimir térmicamente</button>
      </div>
      {mensaje && <p role="status" className="mt-3 text-sm text-text-secondary no-print">{mensaje}</p>}
    </main>
  );
}