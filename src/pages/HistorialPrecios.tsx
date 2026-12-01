import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function HistorialPrecios() {
  const { productoId } = useParams();
  const { baseDatos } = useBaseDatos();
  const producto = baseDatos.productos.find((p) => p.id === Number(productoId));
  const historialPrecios = baseDatos.historialPrecios.filter((item) =>
    item.productoId === Number(productoId),
  );

  if (!producto) {
    return <div className="text-text-primary">Producto no encontrado</div>;
  }

  return (
    <div>
      <Link
        to={`/productos/${producto.id}`}
        className="inline-flex items-center gap-2 text-text-secondary hover:text-primary mb-4"
      >
        <ArrowLeft size={20} />
        Volver
      </Link>

      <h1 className="titulo-pantalla">Historial de {producto.nombre}</h1>

      <div className="card">
        <h2 className="text-lg font-bold text-text-primary mb-3">
          Evolución de precios
        </h2>
        {historialPrecios.length === 0 ? (
          <div className="rounded-xl border border-dashed border-dark-border bg-surface px-5 py-10 text-center">
            <p className="font-bold text-text-primary">Sin cambios registrados</p>
            <p className="mt-1 text-sm text-text-secondary">El gráfico aparecerá después de registrar una compra o actualizar el precio.</p>
          </div>
        ) : (
          <div className="mb-4 rounded-xl border border-dark-border bg-surface p-4">
            {(() => {
              const valores = historialPrecios.map((item) => item.precio).filter((precio) => Number.isFinite(precio));
              const minimo = valores.length ? Math.min(...valores) : 0;
              const maximo = valores.length ? Math.max(...valores) : 1;
              const rango = Math.max(maximo - minimo, 1);
              return (
                <>
                  <div className="mb-3 flex justify-between text-xs text-text-muted">
                    <span>Máximo Bs. {maximo.toFixed(2)}</span>
                    <span>Mínimo Bs. {minimo.toFixed(2)}</span>
                  </div>
                  <div className="flex h-44 items-end gap-3 border-b border-l border-dark-border px-3 pb-0">
                    {historialPrecios.slice().reverse().map((h) => {
                      const altura = 20 + ((h.precio - minimo) / rango) * 75;
                      return (
                        <div key={h.id} className="flex h-full min-w-12 flex-1 flex-col items-center justify-end">
                          <span className="mb-1 text-xs font-bold text-primary">Bs. {h.precio.toFixed(2)}</span>
                          <div
                            className="w-full max-w-16 rounded-t-lg bg-gradient-to-t from-primary-dark to-primary shadow-sm"
                            style={{ height: `${Math.max(10, altura)}%` }}
                            title={`${h.fecha}: Bs. ${h.precio.toFixed(2)} · margen ${h.margen}%`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex gap-3 px-3 text-xs text-text-muted">
                    {historialPrecios.slice().reverse().map((h) => (
                      <div key={h.id} className="min-w-12 flex-1 text-center">{h.fecha.slice(5)}</div>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-lg font-bold text-text-primary mb-3">Detalle</h2>
        <div className="space-y-2">
          {historialPrecios.map((h) => (
            <div
              key={h.id}
              className="bg-surface rounded-lg p-3 flex justify-between items-center"
            >
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  {h.fecha}
                </p>
                <p className="text-xs text-text-secondary">{h.proveedor}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-primary">
                  Bs. {h.precio.toFixed(2)}
                </p>
                <p className="text-xs text-alert-green">{h.margen}%</p>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-secundario w-full mt-4 flex items-center justify-center gap-2">
          <Download size={20} />
          Exportar CSV
        </button>
      </div>
    </div>
  );
}

export default HistorialPrecios;