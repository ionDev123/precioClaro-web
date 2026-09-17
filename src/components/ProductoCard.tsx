import { Link } from 'react-router-dom';
import type { Producto } from '../data/datosPrueba';

interface ProductoCardProps {
  producto: Producto;
}

function ProductoCard({ producto }: ProductoCardProps) {
  const colores: Record<string, string> = {
    verde: 'bg-alert-green',
    amarillo: 'bg-alert-yellow',
    rojo: 'bg-alert-red',
  };

  const textos: Record<string, string> = {
    verde: 'Sin vencimiento',
    amarillo: `Vence en ${producto.diasParaVencer} días`,
    rojo: `Vence en ${producto.diasParaVencer} días`,
  };

  return (
    <Link to={`/productos/${producto.id}`}>
      <div className="card cursor-pointer flex gap-3 group">
        <div className={`w-2 rounded-full ${colores[producto.estado]}`} />

        <div className="flex-1">
          <h3 className="text-base font-bold text-text-primary mb-1 group-hover:text-primary transition-colors">
            {producto.nombre}
          </h3>
          <p className="text-sm text-text-muted mb-2">
            {producto.categoria}
          </p>

          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-text-primary">
              Bs. {producto.precio.toFixed(2)}
            </span>
            <span
              className={`text-xs font-semibold text-white px-2 py-1 rounded ${colores[producto.estado]}`}
            >
              {producto.margen}%
            </span>
          </div>

          <p className="text-xs text-text-muted mt-2">
            {textos[producto.estado]}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default ProductoCard;