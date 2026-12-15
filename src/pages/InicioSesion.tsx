import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react';

interface InicioSesionProps {
  onIniciarSesion: (correo: string, contrasena: string, captchaToken: string, captchaAnswer: string) => Promise<void>;
}

interface CaptchaChallenge {
  captchaToken: string;
  question: string;
}

async function solicitarCaptcha(): Promise<CaptchaChallenge> {
  const response = await fetch('/api/auth/captcha');
  if (!response.ok) throw new Error('No se pudo cargar la verificación de acceso.');
  return await response.json() as CaptchaChallenge;
}

function InicioSesion({ onIniciarSesion }: InicioSesionProps) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [captcha, setCaptcha] = useState<CaptchaChallenge | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  useEffect(() => {
    void solicitarCaptcha().then(setCaptcha).catch((captchaLoadError: unknown) => {
      setCaptchaError(captchaLoadError instanceof Error ? captchaLoadError.message : 'No se pudo cargar CAPTCHA.');
    });
  }, []);

  const renovarCaptcha = async () => {
    setCaptcha(null);
    setCaptchaAnswer('');
    try {
      setCaptcha(await solicitarCaptcha());
      setCaptchaError('');
    } catch (captchaLoadError) {
      setCaptchaError(captchaLoadError instanceof Error ? captchaLoadError.message : 'No se pudo cargar CAPTCHA.');
    }
  };

  const confirmarAcceso = async () => {
    setError('');
    setCargando(true);
    try {
      if (!captcha) throw new Error('Espera a que cargue la verificación de acceso.');
      await onIniciarSesion(correo.trim().toLowerCase(), contrasena, captcha.captchaToken, captchaAnswer.trim());
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo iniciar sesión.');
      await renovarCaptcha();
    } finally {
      setCargando(false);
    }
  };

  const enviarFormulario = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
    if (!correoValido || contrasena.length < 12 || !captchaAnswer.trim()) {
      setError('Ingresa un correo válido, una contraseña de al menos 12 caracteres y resuelve la verificación.');
      return;
    }
    setError('');
    confirmarAcceso();
  };

  return (
    <main className="min-h-screen bg-[#f7f5fa] p-4 font-[Montserrat] text-[#202454] sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl border border-[#e5ddec] bg-white shadow-[0_24px_70px_rgba(32,36,84,0.12)] lg:grid-cols-[0.92fr_1fr]">
        <aside className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#202454] via-[#34307a] to-[#9462e7] px-12 lg:flex">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full border-[52px] border-white/5" />
          <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full border-[70px] border-white/5" />

          <div className="relative flex flex-col items-center text-center">
            <div className="flex h-[314px] w-[314px] items-center justify-center rounded-[40px] border border-white/30 bg-white p-5 shadow-[0_24px_60px_rgba(14,18,72,0.32)]">
              <img src="/favicon.svg" alt="Precio Claro" className="h-full w-full object-contain" />
            </div>
            <h1 className="mt-8 text-6xl font-extrabold tracking-tight text-white sm:text-7xl">PRECIO CLARO</h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/75">
              Organiza tus productos, controla tus precios y administra tu tienda desde un solo lugar.
            </p>
          </div>
        </aside>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <div className="mb-9 flex items-center gap-3 lg:hidden">
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-[#dce0f0] bg-white shadow-sm">
                <img src="/favicon.svg" alt="Precio Claro" className="h-full w-full object-contain p-1" />
              </span>
              <span className="text-xl font-extrabold text-[#202454]">Precio Claro</span>
            </div>

            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#9462e7]">Acceso a tu negocio</p>
            <h2 className="text-3xl font-extrabold leading-tight text-[#202454] sm:text-4xl">
              Qué bueno tenerte de vuelta
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#6e6479]">
              Ingresa tus datos para continuar con la gestión de tu tienda.
            </p>

            <form onSubmit={enviarFormulario} className="mt-8 space-y-5">
              <div>
                <label htmlFor="correo-acceso" className="mb-2 block text-sm font-semibold text-[#40374d]">
                  Correo electrónico
                </label>
                <input
                  id="correo-acceso"
                  type="email"
                  autoComplete="username"
                  required
                  value={correo}
                  onChange={(event) => setCorreo(event.target.value)}
                  placeholder="nombre@tienda.com"
                  className="w-full rounded-xl border border-[#d8cde5] bg-white px-4 py-3.5 text-sm text-[#202454] outline-none transition focus:border-[#9462e7] focus:ring-4 focus:ring-[#9462e7]/10"
                />
              </div>

              <div>
                <label htmlFor="respuesta-captcha" className="mb-2 block text-sm font-semibold text-[#40374d]">
                  Verificación: {captcha?.question ?? captchaError ?? 'Cargando...'}
                </label>
                <input
                  id="respuesta-captcha"
                  type="number"
                  inputMode="numeric"
                  required
                  value={captchaAnswer}
                  onChange={(event) => setCaptchaAnswer(event.target.value)}
                  disabled={!captcha}
                  className="w-full rounded-xl border border-[#d8cde5] bg-white px-4 py-3.5 text-sm text-[#202454] outline-none transition focus:border-[#9462e7] focus:ring-4 focus:ring-[#9462e7]/10 disabled:bg-[#f7f5fa]"
                  placeholder="Respuesta"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="contrasena-acceso" className="text-sm font-semibold text-[#40374d]">
                    Contraseña
                  </label>
                  <span className="text-xs text-[#81758e]">Mínimo 12 caracteres</span>
                </div>
                <div className="relative">
                  <input
                    id="contrasena-acceso"
                    type={mostrarContrasena ? 'text' : 'password'}
                    autoComplete="current-password"
                    minLength={12}
                    required
                    value={contrasena}
                    onChange={(event) => setContrasena(event.target.value)}
                    placeholder="Escribe tu contraseña"
                    className="w-full rounded-xl border border-[#d8cde5] bg-white px-4 py-3.5 pr-12 text-sm text-[#202454] outline-none transition focus:border-[#9462e7] focus:ring-4 focus:ring-[#9462e7]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarContrasena(!mostrarContrasena)}
                    aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#81758e] hover:text-[#9462e7]"
                  >
                    {mostrarContrasena ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={cargando || !captcha}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#9462e7] px-4 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(148,98,231,0.22)] transition hover:bg-[#202454] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9462e7]"
              >
                {cargando ? 'Verificando...' : 'Iniciar sesión'}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </form>

            <div className="mt-5 text-center">
              <a href="/recuperar-contrasena" className="text-sm font-semibold text-[#9462e7] hover:underline">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <div className="mt-8 flex gap-3 rounded-xl border border-[#e5ddec] bg-[#f7f4fa] p-3">
              <LockKeyhole size={18} className="mt-0.5 shrink-0 text-[#9462e7]" aria-hidden="true" />
              <p className="text-xs leading-5 text-[#6e6479]">
                Acceso verificado por el servidor mediante sesión segura y control de intentos.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default InicioSesion;