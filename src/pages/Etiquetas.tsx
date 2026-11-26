import { Printer, Download } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function Etiquetas() {
  const { baseDatos } = useBaseDatos();
  const productos = baseDatos.productos.filter((producto) => !baseDatos.productosArchivados.includes(producto.id));
  return (
    <div>
      <h1 className="titulo-pantalla">Generar Etiquetas</h1>

      <div className="card">
        <h2 className="text-lg font-bold text-text-primary mb-3">
          Vista previa
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {productos.map((p) => (
            <div
              key={p.id}
              className="bg-white text-black rounded-lg p-3 border-2 border-border"
            >
              <p className="text-xs font-bold mb-1 truncate">{p.nombre}</p>
              <p className="text-2xl font-bold text-primary">
                Bs. {p.precio.toFixed(2)}
              </p>
              {p.tieneVencimiento && (
                <p className="text-xs text-red-600 mt-1">
                  Vence: {p.diasParaVencer}d
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">Lote: {p.lote}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-4">
          <button className="btn-secundario flex-1 flex items-center justify-center gap-2">
            <Download size={20} />
            PDF
          </button>
          <button className="btn-primario flex-1 flex items-center justify-center gap-2">
            <Printer size={20} />
            Imprimir
          </button>
        </div>
      </div>
    </div>
  );
}

export default Etiquetas;