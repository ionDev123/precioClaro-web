import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, PackageCheck } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const evaluarFortaleza = (password: string): 'débil' | 'intermedia' | 'fuerte' => {
  const normalizada = password.trim().toLocaleLowerCase();
  if (password.length < 12 || ['password1234', 'contraseña123', 'contrasena123', 'admin12345678', 'qwerty123456'].includes(normalizada)) return 'débil';
  const clases = [/[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
  const secuencial = /(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwerty)/i.test(password);
  const puntuacion = Number(password.length >= 16) + Number(clases >= 2) + Number(clases >= 3)
    + Number(!secuencial) + Number(new Set(password).size >= 8);
  return puntuacion >= 4 ? 'fuerte' : puntuacion >= 2 ? 'intermedia' : 'débil';
};

export default function RestablecerContrasena() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [completado, setCompletado] = useState(false);
  const [error, setError] = useState('');
  const fortaleza = evaluarFortaleza(password);

  const restablecer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!token) {
      setError('El enlace no contiene un token válido. Solicita uno nuevo.');
      return;
    }
    if (fortaleza === 'débil') {
      setError('Elige una contraseña de fortaleza intermedia o fuerte (mínimo 12 caracteres y variedad de caracteres).');
      return;
    }
    if (password !== confirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);
    try {
      const response = await fetch('/api/auth/password/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const body = await response.json() as { error?: string };
      if (!response.ok) throw new Error(body.error ?? 'El enlace no es válido o ya fue utilizado.');
      setCompletado(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo restablecer la contraseña.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5fa] p-4 text-[#2d2638]">
      <section className="w-full max-w-md rounded-2xl border border-[#e5ddec] bg-white p-6 shadow-card sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7046a6] text-white">
            <PackageCheck size={22} aria-hidden="true" />
          </span>
          <h1 className="text-xl font-bold">{completado ? 'Contraseña guardada' : 'Crear contraseña'}</h1>
        </div>

        {completado ? (
          <div className="space-y-5">
            <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-900">
              Tu contraseña fue actualizada. Las sesiones anteriores quedaron cerradas por seguridad.
            </p>
            <Link to="/" className="btn-primario block w-full text-center">Ir al inicio de sesión</Link>
          </div>
        ) : (
          <form onSubmit={restablecer} className="space-y-4">
            <p className="text-sm leading-6 text-[#6e6479]">Usa al menos 12 caracteres. Se aceptan contraseñas de fortaleza intermedia o fuerte. El enlace solo puede utilizarse una vez.</p>
            <div>
              <label htmlFor="nueva-contrasena" className="mb-1 block text-sm font-semibold text-[#40374d]">Nueva contraseña</label>
              <div className="relative">
                <input id="nueva-contrasena" type={mostrar ? 'text' : 'password'} required minLength={12} maxLength={1024} value={password} onChange={(event) => setPassword(event.target.value)} className="input-grande pr-12" />
                <button type="button" onClick={() => setMostrar(!mostrar)} aria-label={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#81758e]">
                  {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p aria-live="polite" className={`mt-1 text-xs font-semibold ${fortaleza === 'fuerte' ? 'text-emerald-700' : fortaleza === 'intermedia' ? 'text-amber-700' : 'text-rose-700'}`}>
                Fortaleza: {password ? fortaleza : 'débil'}
              </p>
            </div>
            <div>
              <label htmlFor="confirmar-nueva-contrasena" className="mb-1 block text-sm font-semibold text-[#40374d]">Confirmar contraseña</label>
              <input id="confirmar-nueva-contrasena" type={mostrar ? 'text' : 'password'} required minLength={12} maxLength={1024} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="input-grande" />
            </div>
            {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
            <button type="submit" disabled={cargando} className="btn-primario w-full disabled:cursor-wait disabled:opacity-60">{cargando ? 'Guardando...' : 'Guardar contraseña'}</button>
          </form>
        )}
      </section>
    </main>
  );
}
