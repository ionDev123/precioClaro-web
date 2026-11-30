import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, TrendingUp, Calendar } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function ProductoDetalle() {
  const { id } = useParams();
  const { baseDatos, actualizarBaseDatos } = useBaseDatos();
  const producto = baseDatos.productos.find((p) => p.id === Number(id));
  const [tipoMovimiento, setTipoMovimiento] = useState<'entrada' | 'salida' | 'ajuste' | 'perdida'>('entrada');
  const [cantidadMovimiento, setCantidadMovimiento] = useState('1');
  const [motivoMovimiento, setMotivoMovimiento] = useState('');
  const [mensajeStock, setMensajeStock] = useState('');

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

  const colores: Record<string, string> = {
    verde: 'bg-alert-green',
    amarillo: 'bg-alert-yellow',
    rojo: 'bg-alert-red',
  };

  return (
    <div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-text-secondary hover:text-primary mb-4"
      >
        <ArrowLeft size={20} />
        Volver
      </Link>

      <div className="card">
        {producto.imagen && (
          <div className="mb-5 overflow-hidden rounded-lg bg-[#f1eee8]">
            <img
              src={producto.imagen}
              alt={`Imagen de ${producto.nombre}`}
              className="max-h-80 w-full object-cover"
            />
          </div>
        )}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-text-primary mb-1">
              {producto.nombre}
            </h1>
            <p className="text-sm text-text-secondary">{producto.categoria}</p>
            <p className="text-xs text-text-secondary mt-1">
              Código: {producto.codigoBarras}
            </p>
          </div>
          <div className={`w-3 h-16 rounded-full ${colores[producto.estado]}`} />
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="bg-surface rounded-lg p-3">
            <p className="text-xs text-text-secondary mb-1">Costo</p>
            <p className="text-lg font-bold text-text-primary">
              Bs. {producto.costoPromedio.toFixed(2)}
            </p>
          </div>
          <div className="bg-surface rounded-lg p-3">
            <p className="text-xs text-text-secondary mb-1">Precio</p>
            <p className="text-lg font-bold text-primary">
              Bs. {producto.precio.toFixed(2)}
            </p>
          </div>
          <div className="bg-surface rounded-lg p-3">
            <p className="text-xs text-text-secondary mb-1">Margen</p>
            <p className="text-lg font-bold text-alert-green">
              {producto.margen}%
            </p>
          </div>
        </div>

        {producto.tieneVencimiento && (
          <div className="flex items-center gap-2 text-sm text-text-secondary mb-4">
            <Calendar size={16} />
            Vence en {producto.diasParaVencer} días
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-lg font-bold text-text-primary mb-3 flex items-center gap-2">
          <TrendingUp size={20} />
          Precios sugeridos
        </h2>
        <div className="space-y-2">
          <button className="btn-primario w-full">
            Normal — Bs. {(producto.costoPromedio * 1.4).toFixed(2)}
          </button>
          <button className="btn-secundario w-full">
            Promoción -10% — Bs. {(producto.costoPromedio * 1.26).toFixed(2)}
          </button>
          <button className="btn-secundario w-full">
            Liquidación -30% — Bs. {(producto.costoPromedio * 0.98).toFixed(2)}
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-bold text-text-primary mb-3">
          Compras ({comprasProducto.length})
        </h2>
        {comprasProducto.length === 0 ? (
          <p className="text-text-secondary text-sm">Sin compras registradas</p>
        ) : (
          <div className="space-y-2">
            {comprasProducto.map((compra) => (
              <div
                key={compra.id}
                className="bg-surface rounded-lg p-3 flex justify-between items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    {compra.numeroLote}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {compra.fechaCompra} · {compra.proveedor}
                  </p>
                  <p className="text-xs text-text-muted">Cantidad: {compra.cantidad ?? 1}{compra.numeroFactura ? ` · Factura ${compra.numeroFactura}` : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">Bs. {compra.costoUnitario.toFixed(2)} c/u</p>
                  <p className="text-xs text-text-secondary">Total: Bs. {(compra.costoTotal ?? compra.costoUnitario * (compra.cantidad ?? 1)).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        <Link to={`/compras/nueva/${producto.id}`} className="btn-primario w-full mt-4 flex items-center justify-center gap-2">
          <Plus size={20} />
          Agregar compra
        </Link>
      </div>

      <Link
        to={`/historial/${producto.id}`}
        className="btn-secundario w-full block text-center"
      >
        Ver historial de precios
      </Link>

      <div className="card">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs text-text-secondary">Stock disponible</p><p className="mt-1 text-3xl font-black text-text-primary">{producto.stock ?? 0}</p></div>
          <div className="rounded-lg bg-surface px-3 py-2 text-right"><p className="text-xs text-text-secondary">Stock mínimo</p><p className="mt-1 font-bold text-text-primary">{producto.stockMinimo ?? 0}</p></div>
        </div>
        <div className="grid gap-3 md:grid-cols-[150px_120px_minmax(0,1fr)_auto] md:items-end">
          <div><label htmlFor="tipo-movimiento" className="mb-1 block text-sm text-text-secondary">Tipo</label><select id="tipo-movimiento" value={tipoMovimiento} onChange={(event) => setTipoMovimiento(event.target.value as 'entrada' | 'salida' | 'ajuste' | 'perdida')} className="input-grande"><option value="entrada">Entrada</option><option value="salida">Salida</option><option value="ajuste">Ajuste exacto</option><option value="perdida">Pérdida</option></select></div>
          <div><label htmlFor="cantidad-movimiento" className="mb-1 block text-sm text-text-secondary">Cantidad</label><input id="cantidad-movimiento" type="number" min="1" value={cantidadMovimiento} onChange={(event) => setCantidadMovimiento(event.target.value)} className="input-grande" /></div>
          <div><label htmlFor="motivo-movimiento" className="mb-1 block text-sm text-text-secondary">Motivo</label><input id="motivo-movimiento" type="text" value={motivoMovimiento} onChange={(event) => setMotivoMovimiento(event.target.value)} className="input-grande" placeholder="Ej: venta, daño, conteo" /></div>
          <button type="button" onClick={registrarMovimiento} className="btn-primario h-12">Registrar</button>
        </div>
        {mensajeStock && <p role="status" className="mt-3 text-sm text-text-secondary">{mensajeStock}</p>}
        {movimientosProducto.length > 0 && <div className="mt-4 space-y-2 border-t border-dark-border pt-4">{movimientosProducto.slice().reverse().slice(0, 5).map((movimiento) => <div key={movimiento.id} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-sm"><div><p className="font-semibold capitalize text-text-primary">{movimiento.tipo} · {movimiento.cantidad}</p><p className="text-xs text-text-secondary">{movimiento.motivo}</p></div><p className="font-bold text-text-primary">{movimiento.stockAnterior} → {movimiento.stockNuevo}</p></div>)}</div>}
      </div>
    </div>
  );
}

export default ProductoDetalle;