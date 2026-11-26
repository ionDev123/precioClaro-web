import { useState } from 'react';
import { Share2, Download } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function Ofertas() {
  const { baseDatos } = useBaseDatos();
  const productos = baseDatos.productos;
  const productosActivos = productos.filter((producto) => !baseDatos.productosArchivados.includes(producto.id));
  const [productoId, setProductoId] = useState(productosActivos[0]?.id ?? 0);
  const producto = productosActivos.find((p) => p.id === productoId);

  if (!producto) return null;

  const precioOferta = producto.precio * 0.9;

  return (
    <div>
      <h1 className="titulo-pantalla">Generar Oferta</h1>

      <div className="card mb-4">
        <label className="text-sm text-text-secondary mb-1 block">
          Seleccionar producto
        </label>
        <select
          className="input-grande"
          value={productoId}
          onChange={(e) => setProductoId(Number(e.target.value))}
        >
          {productos.map((p) => (
            <option key={p.id} value={p.id}>{p.nombre}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <h2 className="text-lg font-bold text-text-primary mb-3">
          Vista previa
        </h2>

        <div className="bg-gradient-to-br from-primary to-primary-dark rounded-lg p-6 text-white text-center">
          <p className="text-sm font-bold opacity-80 mb-4">PRECIO CLARO</p>
          <p className="text-xs uppercase tracking-wider mb-2">Oferta especial</p>
          <h3 className="text-2xl font-bold mb-6">{producto.nombre}</h3>

          <div className="mb-4">
            <p className="text-sm line-through opacity-70">
              Bs. {producto.precio.toFixed(2)}
            </p>
            <p className="text-4xl font-bold">
              Bs. {precioOferta.toFixed(2)}
            </p>
          </div>

          <p className="text-sm opacity-90 mb-6">
            ¡Aprovecha! {producto.tieneVencimiento && `Vence en ${producto.diasParaVencer} días`}
          </p>

          <p className="text-xs opacity-80">📞 Pide al tendero</p>
        </div>

        <div className="flex gap-2 mt-4">
          <button className="btn-secundario flex-1 flex items-center justify-center gap-2">
            <Download size={20} />
            Descargar
          </button>
          <button className="btn-primario flex-1 flex items-center justify-center gap-2">
            <Share2 size={20} />
            Compartir
          </button>
        </div>
      </div>
    </div>
  );
}

export default Ofertas;