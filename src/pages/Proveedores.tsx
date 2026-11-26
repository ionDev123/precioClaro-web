import { useState } from 'react';
import { Mail, MapPin, Phone, Search, Users } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

function Proveedores() {
  const { baseDatos } = useBaseDatos();
  const proveedores = baseDatos.proveedores;
  const [busqueda, setBusqueda] = useState('');
  const consulta = busqueda.trim().toLocaleLowerCase();
  const proveedoresFiltrados = proveedores.filter((proveedor) =>
    [proveedor.nombre, proveedor.telefono, proveedor.direccion, proveedor.email]
      .some((dato) => dato.toLocaleLowerCase().includes(consulta)),
  );

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-primary">Compras</p>
          <h1 className="text-2xl font-bold text-text-primary">Proveedores</h1>
          <p className="mt-1 text-sm text-text-secondary">Directorio de contactos de abastecimiento</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-dark-border bg-white px-3 py-2 text-sm text-text-secondary">
          <Users size={17} aria-hidden="true" />
          {proveedores.length} registrados
        </div>
      </div>

      <div className="mb-4 max-w-md">
        <label htmlFor="buscar-proveedor" className="sr-only">Buscar proveedor</label>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input
            id="buscar-proveedor"
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre, teléfono o correo"
            className="input-grande bg-white pl-10"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-dark-border bg-white shadow-sm">
        <div className="hidden grid-cols-[minmax(190px,1.2fr)_minmax(160px,1fr)_minmax(190px,1.2fr)_minmax(180px,1.2fr)] gap-4 border-b border-dark-border bg-[#f7faf8] px-5 py-3 text-xs font-bold uppercase text-text-muted md:grid">
          <span>Proveedor</span>
          <span>Teléfono</span>
          <span>Dirección</span>
          <span>Correo</span>
        </div>
        {proveedoresFiltrados.length > 0 ? proveedoresFiltrados.map((proveedor) => (
          <div
            key={proveedor.id}
            className="grid gap-3 border-b border-dark-border px-4 py-4 last:border-b-0 md:grid-cols-[minmax(190px,1.2fr)_minmax(160px,1fr)_minmax(190px,1.2fr)_minmax(180px,1.2fr)] md:items-center md:gap-4 md:px-5"
          >
            <div>
              <p className="font-semibold text-text-primary">{proveedor.nombre}</p>
              <p className="mt-1 text-xs text-text-muted md:hidden">Proveedor registrado</p>
            </div>
            <a href={`tel:${proveedor.telefono}`} className="inline-flex min-w-0 items-center gap-2 text-sm text-text-secondary hover:text-primary">
              <Phone size={15} className="shrink-0" aria-hidden="true" />
              {proveedor.telefono}
            </a>
            <div className="inline-flex min-w-0 items-center gap-2 text-sm text-text-secondary">
              <MapPin size={15} className="shrink-0" aria-hidden="true" />
              <span>{proveedor.direccion}</span>
            </div>
            <a href={`mailto:${proveedor.email}`} className="inline-flex min-w-0 items-center gap-2 break-all text-sm text-primary hover:underline">
              <Mail size={15} className="shrink-0" aria-hidden="true" />
              {proveedor.email}
            </a>
          </div>
        )) : (
          <p className="px-5 py-12 text-center text-sm text-text-secondary">
            No se encontraron proveedores que coincidan con “{busqueda}”.
          </p>
        )}
      </div>
    </div>
  );
}

export default Proveedores;