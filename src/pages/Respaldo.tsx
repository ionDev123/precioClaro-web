import { Download, Upload, Database } from 'lucide-react';

function Respaldo() {
  return (
    <div>
      <h1 className="titulo-pantalla">Respaldo de Datos</h1>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
            <Database size={24} className="text-white" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Último respaldo</p>
            <p className="text-lg font-bold text-text-primary">
              17-09-2026 · 15:30
            </p>
          </div>
        </div>

        <div className="bg-surface rounded-lg p-3 mb-4">
          <p className="text-xs text-text-secondary mb-2">Datos a respaldar:</p>
          <ul className="text-sm text-text-primary space-y-1">
            <li>• 5 productos</li>
            <li>• 2 compras</li>
            <li>• 3 proveedores</li>
            <li>• 5 categorías</li>
          </ul>
        </div>

        <div className="space-y-2">
          <button className="btn-primario w-full flex items-center justify-center gap-2">
            <Download size={20} />
            Exportar datos
          </button>
          <button className="btn-secundario w-full flex items-center justify-center gap-2">
            <Upload size={20} />
            Importar datos
          </button>
        </div>
      </div>
    </div>
  );
}

export default Respaldo;