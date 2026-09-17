import { Link } from 'react-router-dom';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import type { Producto } from '../data/datosPrueba';

interface ProductoCardProps {
  producto: Producto;
  onCambiarEstado?: (id: number) => void;
}

function ProductoCard({ producto, onCambiarEstado }: ProductoCardProps) {
  const colores: Record<string, string> = {
    verde: 'bg-alert-green',
    amarillo: 'bg-alert-yellow',
    rojo: 'bg-alert-red',
  };

  const textoVencimiento = producto.tieneVencimiento
    ? `Vence en ${producto.diasParaVencer} días`
    : 'Sin vencimiento';

  return (
    <div
      style={{
        transform: `rotate(${producto.id % 2 === 0 ? '0.6deg' : '-0.6deg'})`,
      }}
      className="group relative overflow-hidden border-2 border-[#796548] bg-[#30281f] p-0 font-mono shadow-[4px_4px_0_#17130f] transition-transform hover:rotate-0 hover:shadow-[6px_6px_0_#17130f]"
    >
      <div className="border-b-2 border-dashed border-[#796548] px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#ad9875]">
        Ficha de inventario // Nº {String(producto.id).padStart(3, '0')}
      </div>
      <div className="flex gap-3 p-4">
        <div className={`w-1 shrink-0 ${colores[producto.estado]}`} />

        <div className="flex-1">
          <Link to={`/productos/${producto.id}`} className="block">
            <div className="mb-3 flex items-start justify-between gap-2">
              <h3 className="text-base font-bold uppercase leading-tight text-[#eadcc2] transition-colors group-hover:text-[#f2bd63]">
                {producto.nombre}
              </h3>
              <ArrowUpRight size={18} className="shrink-0 text-[#ad9875] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
          </Link>
          <p className="mb-3 text-xs uppercase text-[#ad9875]">Grupo: {producto.categoria}</p>

          <div className="flex items-end justify-between border-y border-dotted border-[#796548] py-3">
            <span className="text-lg font-bold text-[#f2bd63]">
              Bs. {producto.precio.toFixed(2)}
            </span>
            <span
              className={`border border-[#17130f] px-2 py-1 text-[10px] font-bold uppercase text-[#17130f] ${colores[producto.estado]}`}
            >
              margen {producto.margen}%
            </span>
          </div>

          <p className="mt-3 text-xs text-[#c5b18d]">Nota: {textoVencimiento}</p>

          {onCambiarEstado && (
            <button
              type="button"
              onClick={() => onCambiarEstado(producto.id)}
              className="mt-4 inline-flex items-center gap-2 border border-[#796548] px-3 py-2 text-xs uppercase text-[#c5b18d] hover:bg-[#796548] hover:text-[#17130f]"
            >
              <RefreshCw size={14} />
              Cambiar estado
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductoCard;