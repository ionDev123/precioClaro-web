import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, TrendingUp, Calendar } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function ProductoDetalle() {
  const { id } = useParams();
  const { baseDatos } = useBaseDatos();
  const producto = baseDatos.productos.find((p) => p.id === Number(id));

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
                </div>
                <p className="text-sm font-bold text-primary">
                  Bs. {compra.costoUnitario.toFixed(2)}
                </p>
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
    </div>
  );
}

export default ProductoDetalle;