import { useState } from 'react';
import { Search, Plus, Camera } from 'lucide-react';
import ProductoCard from '../components/ProductoCard';
import { useBaseDatos } from '../data/baseDatosStore';

function Dashboard() {
  const [busqueda, setBusqueda] = useState('');
  const { baseDatos } = useBaseDatos();
  const productos = baseDatos.productos.filter((producto) => !baseDatos.productosArchivados.includes(producto.id));

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div>
      <section className="mb-6 overflow-hidden rounded-2xl border border-[#e5ddec] bg-gradient-to-r from-[#202454] to-[#9462e7] p-5 text-white shadow-card md:p-7">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/30 bg-white p-1 shadow-lg">
            <img src="/favicon.svg" alt="Precio Claro" className="h-full w-full object-contain" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Panel principal</p>
            <h1 className="mt-1 text-2xl font-bold md:text-3xl">Bienvenido a Precio Claro</h1>
            <p className="mt-1 text-sm text-white/80">Consulta tus productos y controla los precios de tu tienda.</p>
          </div>
        </div>
      </section>

      <h2 className="titulo-pantalla">Productos</h2>

      <div className="flex gap-2 mb-6">
        <div className="flex-1 relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-muted"
          />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="input-grande pl-10"
          />
        </div>
        <button className="btn-primario px-4">
          <Camera size={24} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {productosFiltrados.map((producto) => (
          <ProductoCard key={producto.id} producto={producto} />
        ))}
      </div>

      <button className="fixed bottom-6 right-6 w-16 h-16 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark hover:shadow-card-hover transition-all duration-200 flex items-center justify-center">
        <Plus size={32} />
      </button>
    </div>
  );
}

export default Dashboard;