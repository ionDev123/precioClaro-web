import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Package } from 'lucide-react';
import type { Producto } from '../data/datosPrueba';

interface ProductoCardProps {
  producto: Producto;
}

function ProductoCard({ producto }: ProductoCardProps) {
  const [imagenDisponible, setImagenDisponible] = useState(Boolean(producto.imagen));
  const diasCalculados = producto.fechaVencimiento
    ? Math.ceil((Date.parse(`${producto.fechaVencimiento}T00:00:00Z`) - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000)
    : producto.diasParaVencer;
  const estadoActual = producto.tieneVencimiento && diasCalculados !== null
    ? diasCalculados <= 3 ? 'rojo' : diasCalculados <= 10 ? 'amarillo' : 'verde'
    : producto.estado;
  const estados: Record<Producto['estado'], { etiqueta: string; color: string }> = {
    verde: { etiqueta: 'Sin riesgo', color: 'bg-emerald-100 text-emerald-800' },
    amarillo: { etiqueta: 'Próximo', color: 'bg-amber-100 text-amber-900' },
    rojo: { etiqueta: 'Urgente', color: 'bg-rose-100 text-rose-800' },
  };

  const textoVencimiento = !producto.tieneVencimiento
    ? 'Sin vencimiento'
      : diasCalculados === null
      ? 'Fecha pendiente'
        : diasCalculados < 0
          ? `Vencido hace ${Math.abs(diasCalculados)} días`
          : diasCalculados === 0
          ? 'Vence hoy'
            : `Vence en ${diasCalculados} días`;

  return (
    <article className="group min-w-0 overflow-hidden rounded-lg border border-dark-border bg-dark-card shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary-light hover:shadow-card-hover">
      <Link to={`/productos/${producto.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#f1eee8]">
          {imagenDisponible ? (
            <img
              src={producto.imagen}
              alt={`Imagen de ${producto.nombre}`}
              loading="lazy"
              onError={() => setImagenDisponible(false)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-dark-surface text-text-muted">
              <Package size={42} strokeWidth={1.5} aria-hidden="true" />
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
            {producto.categoria}
          </span>
          <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${estados[estadoActual].color}`}>
            {estados[estadoActual].etiqueta}
          </span>
        </div>

        <div className="p-4">
          <div className="flex min-h-12 items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold leading-snug text-text-primary group-hover:text-primary-light">
                {producto.nombre}
              </h3>
              <p className="mt-1 text-xs text-text-muted">
                Código {producto.codigoBarras || 'sin registrar'}
              </p>
            </div>
            <ArrowUpRight size={18} className="mt-1 shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-dark-border pt-3">
            <div>
              <p className="text-xs text-text-muted">Precio de venta</p>
              <p className="mt-0.5 text-xl font-bold text-text-primary">
                Bs. {producto.precio.toFixed(2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-text-muted">Margen</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-400">
                {producto.margen}%
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-dark-border pt-3 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-2">
              <CalendarDays size={15} className="shrink-0" aria-hidden="true" />
              <span>{textoVencimiento}</span>
            </span>
            <span className="text-right">
              <span className="text-text-muted">Stock </span>
              <strong className={(producto.stock ?? 0) <= (producto.stockMinimo ?? 0) ? 'text-rose-600' : 'text-text-primary'}>
                {producto.stock ?? 0}
              </strong>
              <span className="text-text-muted"> / mín. {producto.stockMinimo ?? 0}</span>
            </span>
            <span className="flex items-center justify-between gap-2 text-text-muted">
              <span>Costo</span>
              <span className="font-medium text-text-secondary">Bs. {producto.costoPromedio.toFixed(2)}</span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default ProductoCard;