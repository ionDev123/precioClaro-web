import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { productos, proveedores } from '../data/datosPrueba';

function RegistroCompra() {
  const { productoId } = useParams();
  const producto = productos.find((p) => p.id === Number(productoId));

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

      <h1 className="titulo-pantalla">Registrar Compra</h1>

      <div className="card">
        <div className="bg-surface rounded-lg p-3 mb-4">
          <p className="text-sm text-text-secondary">Producto</p>
          <p className="text-lg font-bold text-text-primary">{producto.nombre}</p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Número de lote
            </label>
            <input
              type="text"
              className="input-grande"
              defaultValue="LOTE-00006"
              readOnly
            />
          </div>

          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Fecha de compra
            </label>
            <input type="date" className="input-grande" defaultValue="2026-09-17" />
          </div>

          {producto.tieneVencimiento && (
            <div>
              <label className="text-sm text-text-secondary mb-1 block">
                Fecha de vencimiento
              </label>
              <input type="date" className="input-grande" />
            </div>
          )}

          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Costo unitario *
            </label>
            <input
              type="number"
              step="0.01"
              className="input-grande"
              placeholder="Ej: 1.85"
            />
          </div>

          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Proveedor
            </label>
            <select className="input-grande">
              {proveedores.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-surface rounded-lg p-3 mt-4">
          <p className="text-sm text-text-secondary mb-1">Costo unitario</p>
          <p className="text-lg font-bold text-primary">Bs. 0.00</p>
          <p className="text-xs text-text-secondary mt-1">
            PVP sugerido: Bs. 0.00
          </p>
        </div>

        <div className="flex gap-2 mt-6">
          <Link
            to={`/productos/${producto.id}`}
            className="btn-secundario flex-1 text-center"
          >
            Cancelar
          </Link>
          <button className="btn-primario flex-1 flex items-center justify-center gap-2">
            <Save size={20} />
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegistroCompra;