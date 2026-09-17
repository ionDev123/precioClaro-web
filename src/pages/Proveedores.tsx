import { Plus, Phone, MapPin, Mail } from 'lucide-react';
import { proveedores } from '../data/datosPrueba';

function Proveedores() {
  return (
    <div>
      <h1 className="titulo-pantalla">Proveedores</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {proveedores.map((prov) => (
          <div key={prov.id} className="card">
            <h3 className="text-lg font-bold text-text-primary mb-3">
              {prov.nombre}
            </h3>
            <div className="space-y-2 text-sm text-text-secondary">
              <div className="flex items-center gap-2">
                <Phone size={16} />
                {prov.telefono}
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={16} />
                {prov.direccion}
              </div>
              <div className="flex items-center gap-2">
                <Mail size={16} />
                {prov.email}
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="fixed bottom-6 right-6 w-16 h-16 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark flex items-center justify-center">
        <Plus size={32} />
      </button>
    </div>
  );
}

export default Proveedores;