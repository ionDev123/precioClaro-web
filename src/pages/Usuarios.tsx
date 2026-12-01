import { useEffect, useState, type FormEvent } from 'react';
import { MailPlus, RefreshCw, ShieldCheck, UserCheck, UserX } from 'lucide-react';

interface Usuario {
  id: number;
  email: string;
  role: 'owner' | 'manager' | 'staff';
  isActive: boolean;
  pendingActivation: boolean;
  createdAt: string;
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'owner' | 'manager' | 'staff'>('staff');
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const response = await fetch('/api/users', { credentials: 'same-origin' });
      const body = await response.json() as Usuario[] | { error?: string };
      if (!response.ok) throw new Error('error' in body ? body.error : 'No se pudo cargar la lista.');
      setUsuarios(body as Usuario[]);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo cargar la lista.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void cargar();
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const crearInvitacion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProcesando(-1);
    setMensaje('');
    setError('');
    try {
      const response = await fetch('/api/users/invite', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), role }),
      });
      const body = await response.json() as Usuario | { error?: string };
      if (!response.ok) throw new Error('error' in body ? body.error : 'No se pudo crear la invitación.');
      setEmail('');
      setMensaje('Invitación enviada correctamente por correo.');
      await cargar();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo crear la invitación.');
    } finally {
      setProcesando(null);
    }
  };

  const accionUsuario = async (id: number, accion: 'resend' | 'cancel' | 'reset-password' | 'active' | 'inactive') => {
    setProcesando(id);
    setMensaje('');
    setError('');
    try {
      let response: Response;
      if (accion === 'cancel') {
        if (!window.confirm('¿Cancelar esta invitación pendiente?')) {
          setProcesando(null);
          return;
        }
        response = await fetch(`/api/users/${id}/invite`, {
          method: 'DELETE',
          credentials: 'same-origin',
        });
      } else if (accion === 'active' || accion === 'inactive') {
        response = await fetch(`/api/users/${id}/status`, {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ active: accion === 'active' }),
        });
      } else {
        response = await fetch(`/api/users/${id}/${accion}`, {
          method: 'POST',
          credentials: 'same-origin',
        });
      }
      const body = await response.json() as { error?: string };
      if (!response.ok) throw new Error(body.error ?? 'No se pudo completar la acción.');
      setMensaje(accion === 'resend'
        ? 'Enlace reenviado.'
        : accion === 'cancel'
          ? 'Invitación cancelada.'
          : accion === 'reset-password'
            ? 'Correo de restablecimiento enviado.'
            : accion === 'active' ? 'Usuario activado.' : 'Usuario desactivado.');
      await cargar();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo completar la acción.');
    } finally {
      setProcesando(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase text-primary">Acceso</p>
        <h1 className="text-2xl font-bold text-text-primary">Administrar usuarios</h1>
        <p className="mt-1 text-sm text-text-secondary">Invita personas, controla su acceso y restablece contraseñas por correo.</p>
      </div>

      <section className="mb-5 rounded-lg border border-dark-border bg-white p-4 sm:p-5">
        <h2 className="mb-4 text-base font-bold text-text-primary">Invitar usuario</h2>
        <form onSubmit={crearInvitacion} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_auto] md:items-end">
          <div>
            <label htmlFor="usuario-correo" className="mb-1 block text-sm font-semibold text-text-secondary">Correo electrónico</label>
            <input id="usuario-correo" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="input-grande" placeholder="persona@tienda.com" />
          </div>
          <div>
            <label htmlFor="usuario-rol" className="mb-1 block text-sm font-semibold text-text-secondary">Rol</label>
            <select id="usuario-rol" value={role} onChange={(event) => setRole(event.target.value as 'owner' | 'manager' | 'staff')} className="input-grande">
              <option value="staff">Personal</option>
              <option value="manager">Supervisor</option>
              <option value="owner">Propietario</option>
            </select>
          </div>
          <button type="submit" disabled={procesando === -1} className="btn-primario inline-flex min-h-12 items-center justify-center gap-2">
            <MailPlus size={18} aria-hidden="true" /> {procesando === -1 ? 'Enviando...' : 'Invitar'}
          </button>
        </form>
        {mensaje && <p role="status" className="mt-3 text-sm text-emerald-700">{mensaje}</p>}
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      </section>

      <section className="overflow-hidden rounded-lg border border-dark-border bg-white">
        <div className="border-b border-dark-border bg-[#f7f4fa] px-4 py-3 text-xs font-bold uppercase text-text-muted">Usuarios registrados</div>
        {cargando ? (
          <p className="px-4 py-10 text-center text-sm text-text-secondary">Cargando usuarios...</p>
        ) : usuarios.length ? (
          <div className="divide-y divide-dark-border">
            {usuarios.map((usuario) => (
              <article key={usuario.id} className="grid gap-3 px-4 py-4 md:grid-cols-[minmax(0,1fr)_120px_130px_auto] md:items-center">
                <div>
                  <p className="break-all font-semibold text-text-primary">{usuario.email}</p>
                  <p className="mt-1 text-xs text-text-muted">{usuario.pendingActivation ? 'Invitación pendiente' : usuario.isActive ? 'Cuenta activa' : 'Cuenta desactivada'}</p>
                </div>
                <span className="text-sm font-semibold text-text-secondary">
                  {usuario.role === 'owner' ? 'Propietario' : usuario.role === 'manager' ? 'Supervisor' : 'Personal'}
                </span>
                <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${usuario.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                  {usuario.isActive ? <UserCheck size={13} /> : <UserX size={13} />} {usuario.isActive ? 'Activo' : 'Inactivo'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {usuario.pendingActivation ? (
                    <>
                      <button type="button" disabled={procesando === usuario.id} onClick={() => accionUsuario(usuario.id, 'resend')} className="inline-flex items-center gap-2 rounded-lg border border-dark-border px-3 py-2 text-xs font-bold text-text-secondary hover:bg-surface"><RefreshCw size={14} /> Reenviar invitación</button>
                      <button type="button" disabled={procesando === usuario.id} onClick={() => accionUsuario(usuario.id, 'cancel')} className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"><UserX size={14} /> Cancelar invitación</button>
                    </>
                  ) : (
                    <>
                      <button type="button" disabled={procesando === usuario.id} onClick={() => accionUsuario(usuario.id, 'reset-password')} className="inline-flex items-center gap-2 rounded-lg border border-dark-border px-3 py-2 text-xs font-bold text-text-secondary hover:bg-surface"><RefreshCw size={14} /> Restablecer contraseña</button>
                      <button type="button" disabled={procesando === usuario.id} onClick={() => accionUsuario(usuario.id, usuario.isActive ? 'inactive' : 'active')} className="inline-flex items-center gap-2 rounded-lg border border-dark-border px-3 py-2 text-xs font-bold text-text-secondary hover:bg-surface"><ShieldCheck size={14} /> {usuario.isActive ? 'Desactivar' : 'Activar'}</button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-text-secondary">No hay usuarios para mostrar.</p>
        )}
      </section>
    </main>
  );
}
