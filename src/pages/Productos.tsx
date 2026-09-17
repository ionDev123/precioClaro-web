import { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import ProductoCard from '../components/ProductoCard';
import { productos } from '../data/datosPrueba';

function Productos() {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('todos');

  const filtros = [
    { id: 'todos', label: 'Todos' },
    { id: 'verde', label: 'Sin vencer' },
    { id: 'amarillo', label: 'Próximos' },
    { id: 'rojo', label: 'Urgentes' },
  ];

  const productosFiltrados = productos
    .filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    .filter((p) => filtro === 'todos' || p.estado === filtro);

  return (
    <div>
      <h1 className="titulo-pantalla">Productos</h1>

      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"
          />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="input-grande pl-10"
          />
        </div>
      </div>

      <div className="flex gap-2 mb-4 overflow-x-auto">
        {filtros.map((f) => (
          <button
            key={f.id}
            onClick={() => setFiltro(f.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filtro === f.id
                ? 'bg-primary text-white'
                : 'bg-surface text-text-secondary hover:bg-border'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {productosFiltrados.map((producto) => (
          <ProductoCard key={producto.id} producto={producto} />
        ))}
      </div>

      <button className="fixed bottom-6 right-6 w-16 h-16 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark flex items-center justify-center">
        <Plus size={32} />
      </button>
    </div>
  );
}

export default Productos;