import { Link } from 'react-router-dom';
import { ArrowLeft, Camera, Save } from 'lucide-react';
import { categorias, proveedores } from '../data/datosPrueba';

function RegistroProducto() {
  return (
    <div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-text-secondary hover:text-primary mb-4"
      >
        <ArrowLeft size={20} />
        Volver
      </Link>

      <h1 className="titulo-pantalla">Nuevo Producto</h1>

      <div className="card">
        <div className="flex flex-col items-center mb-4">
          <div className="w-32 h-32 bg-surface rounded-lg flex items-center justify-center mb-3 border-2 border-dashed border-border">
            <Camera size={40} className="text-text-secondary" />
          </div>
          <button className="btn-secundario text-sm">
            Tomar foto
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Nombre del producto *
            </label>
            <input type="text" className="input-grande" placeholder="Ej: Arroz Roa 1kg" />
          </div>

          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Código de barras
            </label>
            <input type="text" className="input-grande" placeholder="Ej: 7701201303105" />
          </div>

          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Categoría
            </label>
            <select className="input-grande">
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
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

          <label className="flex items-center gap-2 text-text-primary">
            <input type="checkbox" className="w-5 h-5" />
            Tiene fecha de vencimiento
          </label>

          <div>
            <label className="text-sm text-text-secondary mb-1 block">
              Margen deseado (%)
            </label>
            <input type="number" className="input-grande" defaultValue={30} />
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <Link to="/" className="btn-secundario flex-1 text-center">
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

export default RegistroProducto;