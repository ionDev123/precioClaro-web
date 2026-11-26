import { Tags } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function Categorias() {
  const { baseDatos } = useBaseDatos();
  const categorias = baseDatos.categorias.map((categoria) => ({
    ...categoria,
    cantidadProductos: baseDatos.productos.filter((producto) => producto.categoria === categoria.nombre).length,
  }));

  return (
    <main className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-primary">Inventario</p>
          <h1 className="text-2xl font-bold text-text-primary">Categorías</h1>
          <p className="mt-1 text-sm text-text-secondary">Organización de productos por tipo.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-dark-border bg-white px-3 py-2 text-sm text-text-secondary">
          <Tags size={17} aria-hidden="true" />
          {categorias.length} registradas
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-dark-border bg-white">
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(120px,2fr)_7rem] gap-4 border-b border-dark-border bg-[#f7faf8] px-5 py-3 text-xs font-bold uppercase text-text-muted sm:grid">
          <span>Categoría</span><span>Descripción</span><span className="text-right">Productos</span>
        </div>
        {categorias.map((categoria) => (
          <div key={categoria.id} className="grid grid-cols-2 gap-2 border-b border-dark-border px-5 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(120px,2fr)_7rem] sm:items-center sm:gap-4">
            <span className="font-semibold text-text-primary">{categoria.nombre}</span>
            <span className="row-span-2 text-sm text-text-secondary sm:row-span-1">{categoria.descripcion}</span>
            <span className="text-sm font-bold text-text-primary sm:text-right">{categoria.cantidadProductos} productos</span>
          </div>
        ))}
      </div>
    </main>
  );
}
export default Categorias;