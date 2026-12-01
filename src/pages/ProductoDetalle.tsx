import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Box, CalendarDays, Package, Plus, ShoppingCart, TrendingUp } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function ProductoDetalle() {
  const { id } = useParams();
  const { baseDatos, actualizarBaseDatos } = useBaseDatos();
  const producto = baseDatos.productos.find((p) => p.id === Number(id));
  const [tipoMovimiento, setTipoMovimiento] = useState<'entrada' | 'salida' | 'ajuste' | 'perdida'>('entrada');
  const [cantidadMovimiento, setCantidadMovimiento] = useState('1');
  const [motivoMovimiento, setMotivoMovimiento] = useState('');
  const [mensajeStock, setMensajeStock] = useState('');
  const [mostrarTodasCompras, setMostrarTodasCompras] = useState(false);
  const [mostrarTodosMovimientos, setMostrarTodosMovimientos] = useState(false);

  if (!producto) {
    return (
      <div>
        <p className="text-text-primary">Producto no encontrado</p>
        <Link to="/" className="btn-primario inline-block mt-4">
          Volver
        </Link>
      </div>
    );
  }

  const comprasProducto = baseDatos.compras.filter((c) => c.productoId === producto.id);
  const movimientosProducto = (baseDatos.movimientosStock ?? []).filter((item) => item.productoId === producto.id);

  const registrarMovimiento = () => {
    const cantidad = Number(cantidadMovimiento);
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      setMensajeStock('La cantidad debe ser un número entero mayor a cero.');
      return;
    }
    if (!motivoMovimiento.trim()) {
      setMensajeStock('Indica el motivo del movimiento.');
      return;
    }

    const stockAnterior = producto.stock ?? 0;
    const esSalida = tipoMovimiento === 'salida' || tipoMovimiento === 'perdida';
    const stockNuevo = tipoMovimiento === 'ajuste'
      ? cantidad
      : esSalida ? stockAnterior - cantidad : stockAnterior + cantidad;

    if (stockNuevo < 0) {
      setMensajeStock('No hay stock suficiente para registrar esta salida.');
      return;
    }

    actualizarBaseDatos((actual) => ({
      ...actual,
      productos: actual.productos.map((item) => item.id === producto.id ? { ...item, stock: stockNuevo } : item),
      movimientosStock: [...(actual.movimientosStock ?? []), {
        id: Math.max(0, ...(actual.movimientosStock ?? []).map((item) => item.id), 0) + 1,
        productoId: producto.id,
        tipo: tipoMovimiento,
        cantidad,
        stockAnterior,
        stockNuevo,
        motivo: motivoMovimiento.trim(),
        usuario: 'usuario actual',
        fecha: new Date().toISOString(),
      }],
    }));

    void fetch('/api/inventory/movements', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productoId: producto.id, tipo: tipoMovimiento, cantidad, motivo: motivoMovimiento.trim() }),
    }).then((response) => {
      if (!response.ok) throw new Error('El movimiento se registró localmente, pero PostgreSQL no pudo confirmarlo.');
      setMensajeStock('Movimiento registrado y confirmado en PostgreSQL.');
    }).catch((error: unknown) => {
      setMensajeStock(error instanceof Error ? error.message : 'Movimiento registrado localmente.');
    });
    setCantidadMovimiento('1');
    setMotivoMovimiento('');
    setMensajeStock('Movimiento registrado y stock actualizado.');
  };

  const stockBajo = (producto.stock ?? 0) <= (producto.stockMinimo ?? 0);
  const stockReferencia = Math.max(producto.stockMinimo ?? 0, producto.stock ?? 0, 1);
  const porcentajeStock = Math.min(100, Math.round(((producto.stock ?? 0) / stockReferencia) * 100));

  const costoActual = Number.isFinite(producto.costoPromedio) ? producto.costoPromedio : 0;
  const precioActual = Number.isFinite(producto.precio) ? producto.precio : 0;
  const gananciaActual = precioActual - costoActual;
  const margenReal = precioActual > 0 ? (gananciaActual / precioActual) * 100 : 0;
  const margenSaludable = margenReal >= 15;
  const precioNormal = precioActual;
  const precioPromocion = producto.precioPromocional ?? precioActual;
  const precioRedondeado = costoActual > 0
    ? Math.ceil((precioActual * 1.05) * 2) / 2
    : precioActual;

  return (
    <main className="mx-auto max-w-7xl pb-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/productos"
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-primary"
        >
          <ArrowLeft size={18} />
          Productos
        </Link>
        <div className="flex gap-2">
          <Link
            to={`/compras/nueva/${producto.id}`}
            className="btn-primario inline-flex items-center gap-2"
          >
            <ShoppingCart size={17} /> Registrar compra
          </Link>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-dark-border bg-white shadow-sm">
        <div className="grid lg:grid-cols-[minmax(260px,0.75fr)_minmax(0,1.25fr)]">
          <div className="flex min-h-72 items-center justify-center border-b border-dark-border bg-[#f5f2ec] p-5 lg:border-b-0 lg:border-r">
            {producto.imagen ? (
              <img
                src={producto.imagen}
                alt={`Imagen de ${producto.nombre}`}
                className="max-h-80 w-full rounded-xl object-contain"
              />
            ) : (
              <div className="flex aspect-square w-44 items-center justify-center rounded-2xl border border-dashed border-dark-border bg-white text-text-muted">
                <Package size={52} strokeWidth={1.25} />
              </div>
            )}
          </div>

          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#f0eaf6] px-3 py-1 text-xs font-bold text-[#7046a6]">
                    {producto.categoria}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${stockBajo ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {stockBajo ? 'Stock bajo' : 'Stock suficiente'}
                  </span>
                </div>
                <h1 className="text-2xl font-black text-text-primary sm:text-3xl">
                  {producto.nombre}
                </h1>
                <p className="mt-2 text-sm text-text-secondary">
                  Código: <span className="font-semibold">{producto.codigoBarras || 'Sin registrar'}</span>
                </p>
              </div>

              <div className="min-w-56 rounded-2xl border border-primary/20 bg-gradient-to-br from-[#f4effa] to-white px-5 py-4 text-right shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#81758e]">Precio de venta</p>
                <p className="mt-2 text-4xl font-black leading-none text-primary sm:text-5xl">Bs. {producto.precio.toFixed(2)}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-dark-border bg-white p-4">
                <p className="text-xs text-text-muted">Costo promedio</p>
                <p className="mt-1 text-xl font-bold text-text-primary">Bs. {producto.costoPromedio.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-dark-border bg-white p-4">
                <p className="text-xs text-text-muted">Margen</p>
                <p className="mt-1 text-xl font-bold text-emerald-700">{producto.margen}%</p>
              </div>
              <div className="rounded-xl border border-dark-border bg-white p-4">
                <p className="text-xs text-text-muted">Proveedor</p>
                <p className="mt-1 truncate text-sm font-bold text-text-primary" title={producto.proveedor}>{producto.proveedor || 'Sin asignar'}</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-dark-border bg-white p-4">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-text-primary">
                    <TrendingUp size={17} /> Evaluación de precio
                  </h2>
                  <p className="mt-1 text-xs text-text-muted">Comparación de costo, ganancia y margen actual</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${margenSaludable ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {margenSaludable ? 'Margen saludable' : 'Margen por revisar'}
                </span>
              </div>

              <div className="mb-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-surface px-3 py-3"><p className="text-xs text-text-muted">Ganancia</p><p className="mt-1 font-black text-text-primary">Bs. {gananciaActual.toFixed(2)}</p></div>
                <div className="rounded-xl bg-surface px-3 py-3"><p className="text-xs text-text-muted">Margen real</p><p className="mt-1 font-black text-emerald-700">{margenReal.toFixed(1)}%</p></div>
                <div className="rounded-xl bg-surface px-3 py-3"><p className="text-xs text-text-muted">Costo actual</p><p className="mt-1 font-black text-text-primary">Bs. {costoActual.toFixed(2)}</p></div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-primary px-3 py-3 text-white"><p className="text-xs opacity-80">Precio normal fijo</p><p className="mt-1 text-lg font-black">Bs. {precioNormal.toFixed(2)}</p></div>
                <div className="rounded-xl border border-dark-border bg-surface px-3 py-3"><p className="text-xs text-text-muted">Promoción fija</p><p className="mt-1 text-lg font-black text-text-primary">Bs. {precioPromocion.toFixed(2)}</p></div>
                <div className="rounded-xl border border-dark-border bg-surface px-3 py-3"><p className="text-xs text-text-muted">Sugerencia redondeada</p><p className="mt-1 text-lg font-black text-text-primary">Bs. {precioRedondeado.toFixed(2)}</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-dark-border bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase text-primary">Inventario</p>
              <h2 className="mt-1 text-lg font-black text-text-primary">Stock disponible</h2>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black text-text-primary">{producto.stock ?? 0}</p>
              <p className="text-xs text-text-muted">mínimo {producto.stockMinimo ?? 0}</p>
            </div>
          </div>

          <div className="mb-5">
            <div className="mb-2 flex justify-between text-xs"><span className="text-text-secondary">Nivel actual</span><span className="font-bold text-text-primary">{porcentajeStock}%</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-dark-border"><div className={`h-full rounded-full ${stockBajo ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${porcentajeStock}%` }} /></div>
          </div>

          {stockBajo && <p role="status" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">Stock bajo: hay {producto.stock} unidades y el mínimo es {producto.stockMinimo}.</p>}

          <div className="grid gap-3 md:grid-cols-[150px_120px_minmax(0,1fr)_auto] md:items-end">
            <div>
              <label htmlFor="tipo-movimiento" className="mb-1 block text-sm font-semibold text-text-secondary">Tipo</label>
              <select id="tipo-movimiento" value={tipoMovimiento} onChange={(event) => setTipoMovimiento(event.target.value as 'entrada' | 'salida' | 'ajuste' | 'perdida')} className="input-grande">
                <option value="entrada">Entrada</option><option value="salida">Salida</option><option value="ajuste">Ajuste exacto</option><option value="perdida">Pérdida</option>
              </select>
            </div>
            <div>
              <label htmlFor="cantidad-movimiento" className="mb-1 block text-sm font-semibold text-text-secondary">Cantidad</label>
              <input id="cantidad-movimiento" type="number" min="1" value={cantidadMovimiento} onChange={(event) => setCantidadMovimiento(event.target.value)} className="input-grande" />
            </div>
            <div>
              <label htmlFor="motivo-movimiento" className="mb-1 block text-sm font-semibold text-text-secondary">Motivo</label>
              <input id="motivo-movimiento" type="text" value={motivoMovimiento} onChange={(event) => setMotivoMovimiento(event.target.value)} className="input-grande" placeholder="Ej: venta, daño, conteo" />
            </div>
            <button type="button" onClick={registrarMovimiento} className="btn-primario h-12">Registrar</button>
          </div>
          {mensajeStock && <p role="status" className="mt-3 text-sm font-medium text-text-secondary">{mensajeStock}</p>}
        </div>

        <aside className="h-fit rounded-2xl border border-dark-border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-black text-text-primary"><TrendingUp size={18} /> Historial de precio</h2>
          </div>
          <div className="space-y-3">
            <div className="rounded-xl bg-surface p-3">
              <p className="text-xs text-text-muted">Precio actual</p>
              <p className="mt-1 text-2xl font-black text-primary">Bs. {producto.precio.toFixed(2)}</p>
            </div>
            {baseDatos.historialPrecios
              .filter((item) => item.productoId === producto.id)
              .slice().reverse().slice(0, 2)
              .map((item) => (
                <div key={item.id} className="flex items-center justify-between border-t border-dark-border pt-3 text-sm">
                  <div><p className="font-semibold text-text-primary">Bs. {item.precio.toFixed(2)}</p><p className="text-xs text-text-muted">{item.fecha}</p></div>
                  <p className="font-bold text-emerald-700">{item.margen}%</p>
                </div>
              ))}
            <Link to={`/historial/${producto.id}`} className="btn-secundario flex w-full items-center justify-center gap-2"><CalendarDays size={16} />Ver historial completo</Link>
          </div>

          {(() => {
              const historialProducto = baseDatos.historialPrecios
                .filter((item) => item.productoId === producto.id)
                .slice().reverse();
              if (historialProducto.length === 0) {
                return (
                  <div className="rounded-xl border border-dashed border-dark-border px-3 py-5 text-center text-xs text-text-muted">
                    Aún no hay cambios de precio registrados.
                  </div>
                );
              }
              const valores = [...historialProducto.map((item) => item.precio), producto.precio].filter((valor) => Number.isFinite(valor));
              const minimo = Math.min(...valores);
              const maximo = Math.max(...valores);
              const rango = Math.max(maximo - minimo, 1);
              const puntos = [...historialProducto.map((item) => item.precio), producto.precio]
                .map((valor, indice, lista) => {
                  const x = lista.length === 1 ? 50 : (indice / (lista.length - 1)) * 220 + 10;
                  const y = 72 - ((valor - minimo) / rango) * 52;
                  return `${x},${y}`;
                }).join(' ');
              return (
                <div className="rounded-xl border border-dark-border bg-white px-2 py-2">
                  <svg viewBox="0 0 240 80" role="img" aria-label="Evolución reciente del precio" className="h-24 w-full">
                    <line x1="10" y1="72" x2="230" y2="72" stroke="#e5ddec" strokeWidth="1" />
                    <polyline points={puntos} fill="none" stroke="#7046a6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    {puntos.split(' ').map((punto, indice) => {
                      const [cx, cy] = punto.split(',').map(Number);
                      return <circle key={indice} cx={cx} cy={cy} r="4" fill="#7046a6" stroke="#ffffff" strokeWidth="2" />;
                    })}
                  </svg>
                </div>
              );
            })()}
        </aside>
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-dark-border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-text-primary"><ShoppingCart size={19} />Compras recientes</h2>
            <Link to={`/compras/nueva/${producto.id}`} className="inline-flex items-center gap-1 text-sm font-bold text-primary"><Plus size={16} />Nueva</Link>
          </div>
          {comprasProducto.length === 0 ? (
            <div className="rounded-xl border border-dashed border-dark-border px-4 py-8 text-center text-sm text-text-muted">Aún no hay compras registradas.</div>
          ) : (
            <div className="divide-y divide-dark-border">
              {comprasProducto.slice().reverse().slice(0, mostrarTodasCompras ? comprasProducto.length : 3).map((compra) => (
                <article key={compra.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div><p className="font-bold text-text-primary">{compra.numeroLote}</p><p className="mt-1 text-xs text-text-secondary">{compra.fechaCompra} · {compra.proveedor}</p><p className="mt-1 text-xs text-text-muted">Cantidad: {compra.cantidad ?? 1}{compra.numeroFactura ? ` · Factura ${compra.numeroFactura}` : ''}</p></div>
                  <div className="text-left sm:text-right"><p className="font-bold text-primary">Bs. {compra.costoUnitario.toFixed(2)} c/u</p><p className="text-xs text-text-secondary">Total Bs. {(compra.costoTotal ?? compra.costoUnitario * (compra.cantidad ?? 1)).toFixed(2)}</p></div>
                </article>
              ))}
            </div>
          )}
          {comprasProducto.length > 3 && (
            <button
              onClick={() => setMostrarTodasCompras((prev) => !prev)}
              className="mt-4 w-full rounded-lg border border-primary bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              {mostrarTodasCompras ? 'Mostrar menos' : 'Mostrar todas las compras'}
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-dark-border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-text-primary"><Box size={19} />Movimientos recientes</h2>
          </div>
          {movimientosProducto.length === 0 ? (
            <div className="rounded-xl border border-dashed border-dark-border px-4 py-8 text-center text-sm text-text-muted">Aún no hay movimientos registrados.</div>
          ) : (
            <div className="divide-y divide-dark-border">
              {movimientosProducto.slice().reverse().slice(0, mostrarTodosMovimientos ? movimientosProducto.length : 3).map((movimiento) => (
                <article key={movimiento.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div><p className="font-bold capitalize text-text-primary">{movimiento.tipo} · {movimiento.cantidad} unidades</p><p className="mt-1 text-xs text-text-secondary">{movimiento.motivo}</p></div>
                  <p className="rounded-lg bg-surface px-3 py-2 text-sm font-bold text-text-primary">{movimiento.stockAnterior} → {movimiento.stockNuevo}</p>
                </article>
              ))}
            </div>
          )}
          {movimientosProducto.length > 3 && (
            <button
              type="button"
              onClick={() => setMostrarTodosMovimientos((prev) => !prev)}
              className="mt-4 w-full rounded-lg border border-primary bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              {mostrarTodosMovimientos ? 'Mostrar menos movimientos' : `Ver todos los movimientos (${movimientosProducto.length})`}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}

export default ProductoDetalle;