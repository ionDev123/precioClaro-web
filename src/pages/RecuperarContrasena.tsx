import { useState, type FormEvent } from 'react';
import { ArrowLeft, Mail, PackageCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RecuperarContrasena() {
  const [email, setEmail] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCargando(true);
    setError('');
    setMensaje('');
    try {
      const response = await fetch('/api/auth/password/request-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const body = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(body.error ?? 'No se pudo procesar la solicitud.');
      setMensaje(body.message ?? 'Si existe una cuenta elegible, recibirás un correo con instrucciones.');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo enviar la solicitud.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5fa] p-4 text-[#2d2638]">
      <section className="w-full max-w-md rounded-2xl border border-[#e5ddec] bg-white p-6 shadow-card sm:p-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#7046a6]">
          <ArrowLeft size={17} aria-hidden="true" /> Volver al inicio de sesión
        </Link>
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7046a6] text-white">
            <PackageCheck size={22} aria-hidden="true" />
          </span>
          <h1 className="text-xl font-bold">Recuperar contraseña</h1>
        </div>
        <p className="mb-5 text-sm leading-6 text-[#6e6479]">
          Ingresa el correo asociado a tu cuenta. La respuesta siempre será genérica para evitar revelar qué correos están registrados.
        </p>
        <form onSubmit={enviar} className="space-y-4">
          <div>
            <label htmlFor="correo-recuperacion" className="mb-1 block text-sm font-semibold text-[#40374d]">Correo electrónico</label>
            <div className="relative">
              <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#81758e]" aria-hidden="true" />
              <input id="correo-recuperacion" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="input-grande pl-10" placeholder="nombre@tienda.com" />
            </div>
          </div>
          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
          {mensaje && <p role="status" className="rounded-lg border border-[#e4d7f0] bg-[#f7f2fb] px-3 py-2 text-sm text-[#573883]">{mensaje}</p>}
          <button type="submit" disabled={cargando} className="btn-primario flex w-full items-center justify-center gap-2 disabled:cursor-wait disabled:opacity-60">
            {cargando ? 'Enviando...' : 'Enviar enlace'}
          </button>
        </form>
      </section>
    </main>
  );
}
