import { useMemo } from 'react';
import { ClipboardList } from 'lucide-react';

interface EventoAcceso {
  usuario: string;
  evento: string;
  navegador: string;
  fecha: string;
  ip: string;
}

function Bitacora() {
  const eventos = useMemo(() => {
    try {
      return (JSON.parse(localStorage.getItem('precio-claro-accesos') ?? '[]') as EventoAcceso[]).slice().reverse();
    } catch {
      return [];
    }
  }, []);

  return (
    <main className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase text-primary">Seguridad</p>
        <h1 className="text-2xl font-bold text-text-primary">Bitácora de acceso</h1>
        <p className="mt-1 text-sm text-text-secondary">Eventos guardados localmente en este navegador.</p>
      </div>
      <div className="overflow-hidden rounded-lg border border-dark-border bg-white">
        <div className="hidden grid-cols-[1.2fr_0.8fr_1.2fr_1.4fr_1fr] gap-3 border-b border-dark-border bg-dark-surface px-4 py-3 text-xs font-bold uppercase text-text-muted md:grid">
          <span>Usuario</span><span>Evento</span><span>Fecha y hora</span><span>Navegador</span><span>IP</span>
        </div>
        {eventos.length ? eventos.map((evento, indice) => (
          <article key={`${evento.fecha}-${indice}`} className="grid gap-2 border-b border-dark-border px-4 py-4 last:border-b-0 md:grid-cols-[1.2fr_0.8fr_1.2fr_1.4fr_1fr] md:items-center md:gap-3">
            <div><p className="text-xs font-semibold text-text-muted md:hidden">Usuario</p><p className="break-all text-sm text-text-primary">{evento.usuario}</p></div>
            <div><p className="text-xs font-semibold text-text-muted md:hidden">Evento</p><span className={`inline-flex rounded-full px-2 py-1 text-xs font-bold ${evento.evento === 'ingreso' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{evento.evento}</span></div>
            <div><p className="text-xs font-semibold text-text-muted md:hidden">Fecha y hora</p><p className="text-sm text-text-secondary">{new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(evento.fecha))}</p></div>
            <div><p className="text-xs font-semibold text-text-muted md:hidden">Navegador</p><p className="truncate text-sm text-text-secondary" title={evento.navegador}>{evento.navegador}</p></div>
            <div><p className="text-xs font-semibold text-text-muted md:hidden">IP</p><p className="text-sm text-text-muted">{evento.ip}</p></div>
          </article>
        )) : (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <ClipboardList size={28} className="mb-3 text-text-muted" aria-hidden="true" />
            <p className="font-semibold text-text-primary">Aún no hay eventos registrados</p>
            <p className="mt-1 text-sm text-text-secondary">Los accesos posteriores aparecerán en esta lista.</p>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-text-muted">La IP no puede obtenerse desde el navegador. La bitácora local puede modificarse y no sustituye un registro seguro en servidor.</p>
    </main>
  );
}

export default Bitacora;
