import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';

interface EventoAuditoria {
  id: number;
  usuario: string;
  accion: string;
  entidad: string;
  entidadId: string;
  detalle: string;
  createdAt: string;
}

function Bitacora() {
  const [eventos, setEventos] = useState<EventoAuditoria[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/audit/events', { credentials: 'same-origin' })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('No se pudo cargar la auditoría.')))
      .then((datos: EventoAuditoria[]) => setEventos(datos))
      .catch(() => setEventos([]))
      .finally(() => setCargando(false));
  }, []);

  return (
    <main className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase text-primary">Seguridad y auditoría</p>
        <h1 className="text-2xl font-bold text-text-primary">Bitácora</h1>
        <p className="mt-1 text-sm text-text-secondary">Eventos persistidos de forma segura en PostgreSQL.</p>
      </div>
      <div className="overflow-hidden rounded-lg border border-dark-border bg-white">
        <div className="hidden grid-cols-[1fr_0.8fr_0.8fr_1.2fr_2fr] gap-3 border-b border-dark-border bg-dark-surface px-4 py-3 text-xs font-bold uppercase text-text-muted md:grid">
          <span>Usuario</span><span>Acción</span><span>Entidad</span><span>Fecha y hora</span><span>Detalle</span>
        </div>
        {cargando ? (
          <div className="px-6 py-14 text-center text-sm text-text-secondary">Cargando eventos…</div>
        ) : eventos.length ? eventos.map((evento) => (
          <article key={evento.id} className="grid gap-2 border-b border-dark-border px-4 py-4 last:border-b-0 md:grid-cols-[1fr_0.8fr_0.8fr_1.2fr_2fr] md:items-center md:gap-3">
            <p className="break-all text-sm font-semibold text-text-primary">{evento.usuario}</p>
            <span className="w-fit rounded-full bg-primary/10 px-2 py-1 text-xs font-bold text-primary">{evento.accion}</span>
            <p className="text-sm text-text-secondary">{evento.entidad} #{evento.entidadId}</p>
            <p className="text-sm text-text-secondary">{new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(evento.createdAt))}</p>
            <p className="text-sm text-text-secondary">{evento.detalle}</p>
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
