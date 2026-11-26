import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function HistorialPrecios() {
  const { productoId } = useParams();
  const { baseDatos } = useBaseDatos();
  const producto = baseDatos.productos.find((p) => p.id === Number(productoId));
  const historialPrecios = baseDatos.historialPrecios.filter((item) =>
    item.productoId === Number(productoId) || (item.productoId === undefined && Number(productoId) === 1),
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
        <div className="bg-surface rounded-lg p-4 mb-4">
          <div className="flex items-end gap-2 h-40">
            {historialPrecios
              .slice()
              .reverse()
              .map((h) => {
                const altura = (h.precio / 3) * 100;
                return (
                  <div key={h.id} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-primary rounded-t"
                      style={{ height: `${altura}%` }}
                    />
                    <span className="text-xs text-text-secondary mt-1">
                      Bs. {h.precio.toFixed(2)}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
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