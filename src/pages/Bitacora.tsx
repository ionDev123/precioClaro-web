import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';

interface EventoAuditoria {
  id: number;
  usuario: string;
  accion: string;
  entidad: string;
  entidadId: string;
  detalle: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

function Bitacora() {
  const [eventos, setEventos] = useState<EventoAuditoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [usuarioFiltro, setUsuarioFiltro] = useState('todos');
  const [accionFiltro, setAccionFiltro] = useState('todas');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    fetch('/api/audit/events', { credentials: 'same-origin' })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('No se pudo cargar la auditoría.')))
      .then((datos: EventoAuditoria[]) => setEventos(datos))
      .catch(() => setEventos([]))
      .finally(() => setCargando(false));
  }, []);

  const usuarios = useMemo(() => [...new Set(eventos.map((evento) => evento.usuario))].sort(), [eventos]);
  const acciones = useMemo(() => [...new Set(eventos.map((evento) => evento.accion))].sort(), [eventos]);
  const eventosFiltrados = eventos.filter((evento) => {
    const texto = busqueda.trim().toLocaleLowerCase();
    const coincideBusqueda = !texto || [evento.detalle, evento.entidad, evento.entidadId, evento.usuario]
      .some((dato) => dato.toLocaleLowerCase().includes(texto));
    return (usuarioFiltro === 'todos' || evento.usuario === usuarioFiltro)
      && (accionFiltro === 'todas' || evento.accion === accionFiltro)
      && coincideBusqueda;
  });

  return (
    <main className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase text-primary">Seguridad y auditoría</p>
        <h1 className="text-2xl font-bold text-text-primary">Bitácora</h1>
        <p className="mt-1 text-sm text-text-secondary">Eventos persistidos de forma segura en PostgreSQL.</p>
      </div>
      <section className="mb-4 grid gap-3 rounded-lg border border-dark-border bg-white p-4 sm:grid-cols-3">
        <div>
          <label htmlFor="bitacora-usuario" className="mb-1 block text-xs font-semibold text-text-secondary">Cuenta</label>
          <select id="bitacora-usuario" value={usuarioFiltro} onChange={(event) => setUsuarioFiltro(event.target.value)} className="input-grande">
            <option value="todos">Todas las cuentas</option>
            {usuarios.map((usuario) => <option key={usuario} value={usuario}>{usuario}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="bitacora-accion" className="mb-1 block text-xs font-semibold text-text-secondary">Acción</label>
          <select id="bitacora-accion" value={accionFiltro} onChange={(event) => setAccionFiltro(event.target.value)} className="input-grande">
            <option value="todas">Todas las acciones</option>
            {acciones.map((accion) => <option key={accion} value={accion}>{accion.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="bitacora-buscar" className="mb-1 block text-xs font-semibold text-text-secondary">Buscar cambio</label>
          <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" /><input id="bitacora-buscar" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} className="input-grande pl-9" placeholder="Producto, campo o cuenta" /></div>
        </div>
      </section>
      <div className="overflow-hidden rounded-lg border border-dark-border bg-white">
        <div className="hidden grid-cols-[1fr_0.8fr_0.8fr_1.2fr_2fr] gap-3 border-b border-dark-border bg-dark-surface px-4 py-3 text-xs font-bold uppercase text-text-muted md:grid">
          <span>Usuario</span><span>Acción</span><span>Entidad</span><span>Fecha y hora</span><span>Detalle</span>
        </div>
        {cargando ? (
          <div className="px-6 py-14 text-center text-sm text-text-secondary">Cargando eventos…</div>
        ) : eventosFiltrados.length ? eventosFiltrados.map((evento) => (
          <article key={evento.id} className="border-b border-dark-border px-4 py-4 last:border-b-0">
            <div className="grid gap-2 md:grid-cols-[1fr_0.8fr_0.8fr_1.2fr_2fr] md:items-center md:gap-3">
              <p className="break-all text-sm font-semibold text-text-primary">{evento.usuario}</p>
              <span className="w-fit rounded-full bg-primary/10 px-2 py-1 text-xs font-bold capitalize text-primary">{evento.accion.replace(/_/g, ' ')}</span>
              <p className="text-sm text-text-secondary">{evento.entidad} #{evento.entidadId}</p>
              <p className="text-sm text-text-secondary">{new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(evento.createdAt))}</p>
              <p className="text-sm text-text-secondary">{evento.detalle}</p>
            </div>
            {(evento.ipAddress || evento.userAgent) && (
              <p className="mt-2 break-all text-xs text-text-muted">
                IP: {evento.ipAddress || 'No disponible'} · Navegador/dispositivo: {evento.userAgent || 'No disponible'}
              </p>
            )}
          </article>
        )) : (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <ClipboardList size={28} className="mb-3 text-text-muted" aria-hidden="true" />
            <p className="font-semibold text-text-primary">Aún no hay eventos registrados</p>
            <p className="mt-1 text-sm text-text-secondary">Los movimientos y acciones posteriores aparecerán aquí.</p>
          </div>
        )}
      </div>
    </main>
  );
}

export default Bitacora;
