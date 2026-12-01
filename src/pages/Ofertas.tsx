import { useRef, useState, type FormEvent } from 'react';
import { Download, Search, Share2 } from 'lucide-react';
import { toPng } from 'html-to-image';
import { useBaseDatos } from '../data/baseDatosStore';

const fechaHoy = () => new Date().toISOString().slice(0, 10);

const crossOriginSiEsExterna = (src: string | undefined) => {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) return undefined;
  try {
    return new URL(src, window.location.href).origin === window.location.origin
      ? undefined
      : 'anonymous' as const;
  } catch {
    return undefined;
  }
};

export default function Ofertas() {
  const { baseDatos, actualizarBaseDatos } = useBaseDatos();
  const previewRef = useRef<HTMLDivElement>(null);
  const productos = baseDatos.productos.filter((producto) => !baseDatos.productosArchivados.includes(producto.id));
  const categorias = [...new Set(productos.map((producto) => producto.categoria))].sort();
  const [productoId, setProductoId] = useState(productos[0]?.id ?? 0);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const [precioFijoPromocion, setPrecioFijoPromocion] = useState(() => {
    const inicial = productos[0];
    return inicial?.precioPromocional != null
      ? String(inicial.precioPromocional)
      : String(inicial?.precio ?? '');
  });
  const [desde, setDesde] = useState(fechaHoy);
  const [hasta, setHasta] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [generando, setGenerando] = useState(false);

  const productosFiltrados = productos.filter((producto) =>
    (categoria === 'todas' || producto.categoria === categoria)
    && (!busqueda || producto.nombre.toLocaleLowerCase().includes(busqueda.trim().toLocaleLowerCase())),
  );
  const producto = productosFiltrados.find((item) => item.id === productoId)
    ?? productosFiltrados[0];
  const precioFijo = Number(precioFijoPromocion);
  const precioOferta = producto && Number.isFinite(precioFijo) && precioFijo > 0
    ? precioFijo
    : producto?.precio ?? 0;
  const descuento = producto && producto.precio > 0
    ? Math.max(0, ((producto.precio - precioOferta) / producto.precio) * 100)
    : 0;
  const margenOferta = precioOferta > 0 && producto
    ? ((precioOferta - producto.costoPromedio) / precioOferta) * 100
    : 0;

  const crearImagen = async () => {
    if (!previewRef.current) throw new Error('No se pudo preparar la vista previa.');
    setGenerando(true);
    let host: HTMLDivElement | null = null;

    try {
      const rect = previewRef.current.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);

      host = document.createElement('div');
      host.style.position = 'fixed';
      host.style.left = '0';
      host.style.top = '0';
      host.style.width = `${width}px`;
      host.style.height = `${height}px`;
      host.style.overflow = 'hidden';
      host.style.pointerEvents = 'none';
      host.style.opacity = '0';
      host.style.zIndex = '-1';

      const clon = previewRef.current.cloneNode(true) as HTMLDivElement;
      clon.style.margin = '0';
      clon.style.width = `${width}px`;
      clon.style.maxWidth = `${width}px`;
      clon.style.height = `${height}px`;
      clon.style.transform = 'none';
      host.appendChild(clon);
      document.body.appendChild(host);

      const imagenes = Array.from(clon.querySelectorAll('img'));
      await Promise.all(imagenes.map(async (imagen) => {
        if (!imagen.complete) {
          await new Promise<void>((resolve, reject) => {
            imagen.addEventListener('load', () => resolve(), { once: true });
            imagen.addEventListener('error', () => reject(new Error('No se pudo cargar la imagen del producto.')), { once: true });
          });
        }
        if (imagen.complete && imagen.naturalWidth === 0) {
          throw new Error('La imagen del producto no está disponible para exportar.');
        }
        if (typeof imagen.decode === 'function') await imagen.decode();
      }));

      return await toPng(clon, {
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        width,
        height,
        style: {
          margin: '0',
          transform: 'none',
        },
      });
    } finally {
      host?.remove();
      setGenerando(false);
    }
  };

  const descargar = async (event?: FormEvent) => {
    event?.preventDefault();
    setMensaje('');
    try {
      const dataUrl = await crearImagen();
      const enlace = document.createElement('a');
      enlace.href = dataUrl;
      enlace.download = `oferta-${producto?.nombre.replace(/[^a-z0-9]+/gi, '-').toLocaleLowerCase() ?? 'producto'}-${fechaHoy()}.png`;
      enlace.click();
      setMensaje('Oferta descargada como imagen PNG.');
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo descargar la oferta.');
    }
  };

  const compartir = async () => {
    setMensaje('');
    try {
      const dataUrl = await crearImagen();
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'oferta-precio-claro.png', { type: 'image/png' });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title: `Oferta: ${producto?.nombre}`, text: `Oferta especial — Bs. ${precioOferta.toFixed(2)}`, files: [file] });
        setMensaje('Oferta compartida.');
      } else {
        await navigator.clipboard?.writeText(`Oferta: ${producto?.nombre} — Bs. ${precioOferta.toFixed(2)}`);
        setMensaje('La vista previa está descargada y el texto fue copiado al portapapeles.');
        await descargar();
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setMensaje(error instanceof Error ? error.message : 'No se pudo compartir la oferta.');
    }
  };

  const aplicarPromocion = async () => {
    const precio = Number(precioFijoPromocion);
    if (!Number.isFinite(precio) || precio <= 0) {
      setMensaje('Ingresa un precio promocional válido.');
      return;
    }
    if (precio >= producto.precio) {
      setMensaje('El precio promocional debe ser menor que el precio normal.');
      return;
    }
    try {
      const respuesta = await fetch(`/api/inventory/products/${producto.id}/promotion`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          precioPromocional: precio,
          fechaInicioPromocion: desde || null,
          fechaFinPromocion: hasta || null,
        }),
      });
      if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => null) as { message?: string } | null;
        throw new Error(error?.message ?? 'No se pudo aplicar la promoción.');
      }
      const actualizado = await respuesta.json() as { precioPromocional: number | null; fechaInicioPromocion: string | null; fechaFinPromocion: string | null };
      actualizarBaseDatos((actual) => ({ ...actual,
        productos: actual.productos.map((item) => item.id === producto.id
          ? { ...item, precioPromocional: actualizado.precioPromocional, fechaInicioPromocion: actualizado.fechaInicioPromocion, fechaFinPromocion: actualizado.fechaFinPromocion }
          : item),
      }));
      setMensaje('Promoción aplicada al producto.');
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo aplicar la promoción.');
    }
  };

  const retirarPromocion = async () => {
    try {
      const respuesta = await fetch(`/api/inventory/products/${producto.id}/promotion`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ precioPromocional: null, fechaInicioPromocion: null, fechaFinPromocion: null }),
      });
      if (!respuesta.ok) throw new Error('No se pudo retirar la promoción.');
      actualizarBaseDatos((actual) => ({ ...actual,
        productos: actual.productos.map((item) => item.id === producto.id
          ? { ...item, precioPromocional: null, fechaInicioPromocion: null, fechaFinPromocion: null }
          : item),
      }));
      setPrecioFijoPromocion(String(producto.precio));
      setMensaje('Promoción retirada.');
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo retirar la promoción.');
    }
  };

  if (!producto) {
    return (
      <main className="mx-auto max-w-5xl">
        <h1 className="titulo-pantalla">Generar ofertas</h1>
        <div className="card"><p className="text-text-secondary">No hay productos activos disponibles.</p></div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl">
      <header className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase text-primary">Promoción</p>
        <h1 className="text-2xl font-bold text-text-primary">Generar oferta</h1>
        <p className="mt-1 text-sm text-text-secondary">Diseña una promoción válida y verifica el margen antes de publicar.</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <section className="card h-fit" aria-label="Configuración de oferta">
          <h2 className="mb-4 text-base font-bold text-text-primary">Configuración</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="buscar-oferta" className="mb-1 block text-sm font-semibold text-text-secondary">Buscar producto</label>
              <div className="relative">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input id="buscar-oferta" type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Nombre del producto" className="input-grande pl-10" />
              </div>
            </div>
            <div>
              <label htmlFor="categoria-oferta" className="mb-1 block text-sm font-semibold text-text-secondary">Categoría</label>
              <select id="categoria-oferta" value={categoria} onChange={(event) => setCategoria(event.target.value)} className="input-grande">
                <option value="todas">Todas las categorías</option>
                {categorias.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="producto-oferta" className="mb-1 block text-sm font-semibold text-text-secondary">Producto</label>
              <select id="producto-oferta" value={producto.id} onChange={(event) => {
                const siguienteId = Number(event.target.value);
                const siguiente = baseDatos.productos.find((item) => item.id === siguienteId);
                setProductoId(siguienteId);
                setPrecioFijoPromocion(siguiente?.precioPromocional != null
                  ? String(siguiente.precioPromocional)
                  : String(siguiente?.precio ?? ''));
              }} className="input-grande">
                {productosFiltrados.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
              </select>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm"><label htmlFor="descuento-oferta" className="font-semibold text-text-secondary">Precio promocional</label></div>
              <input id="descuento-oferta" type="number" value={precioFijoPromocion} onChange={(event) => setPrecioFijoPromocion(event.target.value)} placeholder="Bs. 0.00" className="input-grande" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label htmlFor="desde-oferta" className="mb-1 block text-sm font-semibold text-text-secondary">Desde</label><input id="desde-oferta" type="date" value={desde} onChange={(event) => setDesde(event.target.value)} className="input-grande" /></div>
              <div><label htmlFor="hasta-oferta" className="mb-1 block text-sm font-semibold text-text-secondary">Hasta</label><input id="hasta-oferta" type="date" min={desde} value={hasta} onChange={(event) => setHasta(event.target.value)} className="input-grande" /></div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-dark-border pt-4">
            <div className="rounded-lg bg-surface p-3"><p className="text-xs text-text-muted">Ahorro</p><p className="mt-1 font-bold text-text-primary">Bs. {(producto.precio - precioOferta).toFixed(2)}</p></div>
            <div className="rounded-lg bg-surface p-3"><p className="text-xs text-text-muted">Margen final</p><p className={`mt-1 font-bold ${margenOferta >= 10 ? 'text-emerald-700' : 'text-amber-700'}`}>{margenOferta.toFixed(1)}%</p></div>
          </div>
          {(margenOferta < 0 || margenOferta < producto.margen) && (
            <p role="alert" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              {margenOferta < 0
                ? 'Atención: esta oferta vendería por debajo del costo promedio.'
                : 'Atención: el descuento reduce el margen configurado del producto.'}
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => void aplicarPromocion()} className="btn-primario px-3">Aplicar promoción</button>
            {producto.precioPromocional != null && (
              <button type="button" onClick={() => void retirarPromocion()} className="btn-secundario px-3">Retirar promoción</button>
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-bold text-text-primary">Vista previa</h2>
          <div ref={previewRef} className="mx-auto max-w-[560px] overflow-hidden rounded-2xl border border-[#d9cce6] bg-white shadow-card">
            {producto.imagen && (
              <img src={producto.imagen} alt={producto.nombre} crossOrigin={crossOriginSiEsExterna(producto.imagen)} className="h-96 w-full bg-[#eee7f5] object-cover object-center" />
            )}
            <div className="bg-gradient-to-br from-[#7046a6] to-[#4c2f75] p-7 text-center text-white">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#eadffa]">Precio Claro · Oferta especial</p>
              <h3 className="mx-auto max-w-sm text-3xl font-black leading-tight">{producto.nombre}</h3>
              <div className="mt-6 rounded-xl bg-white/15 p-5">
                <p className="text-sm line-through opacity-70">Antes Bs. {producto.precio.toFixed(2)}</p>
                <p className="mt-1 text-5xl font-black">Bs. {precioOferta.toFixed(2)}</p>
                <p className="mt-2 inline-flex rounded-full bg-white px-3 py-1 text-sm font-black text-primary">AHORRA {descuento}%</p>
              </div>
              <p className="mt-5 text-sm text-white/90">{desde ? `Válido desde ${desde}` : 'Oferta disponible'}{hasta ? ` hasta ${hasta}` : ''}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={generando} onClick={() => void descargar()} className="btn-secundario inline-flex flex-1 items-center justify-center gap-2"><Download size={18} /> {generando ? 'Preparando...' : 'Descargar PNG'}</button>
            <button type="button" disabled={generando} onClick={() => void compartir()} className="btn-primario inline-flex flex-1 items-center justify-center gap-2"><Share2 size={18} /> Compartir</button>
          </div>
          {mensaje && <p role="status" className="mt-3 text-sm text-text-secondary">{mensaje}</p>}
        </section>
      </div>
    </main>
  );
}