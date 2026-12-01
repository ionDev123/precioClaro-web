import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import SliderCaptcha from 'rc-slider-captcha';
import { createPuzzle } from 'create-puzzle';

interface InicioSesionProps {
  onIniciarSesion: (correo: string, contrasena: string) => Promise<void>;
}

function InicioSesion({ onIniciarSesion }: InicioSesionProps) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [bloqueadoHasta, setBloqueadoHasta] = useState(() => Number(sessionStorage.getItem('precio-claro-bloqueo') ?? 0));
  const [ahora, setAhora] = useState(0);
  const [puzzleAbierto, setPuzzleAbierto] = useState(false);
  const [posicionVerticalPuzzle, setPosicionVerticalPuzzle] = useState(48);
  const objetivoPuzzleRef = useRef(0);

  useEffect(() => {
    const temporizador = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(temporizador);
  }, []);

  const abrirVerificacion = () => {
    setPuzzleAbierto(true);
  };

  const confirmarAcceso = async () => {
    setError('');
    setCargando(true);
    try {
      await onIniciarSesion(correo.trim().toLowerCase(), contrasena);
      sessionStorage.removeItem('precio-claro-intentos');
      sessionStorage.removeItem('precio-claro-bloqueo');
      setPuzzleAbierto(false);
    } catch (error) {
      const intentos = Number(sessionStorage.getItem('precio-claro-intentos') ?? 0) + 1;
      sessionStorage.setItem('precio-claro-intentos', String(intentos));
      if (intentos >= 3) {
        const finBloqueo = Date.now() + 60_000;
        sessionStorage.setItem('precio-claro-bloqueo', String(finBloqueo));
        setBloqueadoHasta(finBloqueo);
        sessionStorage.setItem('precio-claro-intentos', '0');
      }
      setPuzzleAbierto(false);
      setError(error instanceof Error ? error.message : 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  const enviarFormulario = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
    if (ahora < bloqueadoHasta) return;
    if (!correoValido || contrasena.length < 12) {
      setError('Ingresa un correo válido y una contraseña de al menos 12 caracteres.');
      return;
    }
    setError('');
    abrirVerificacion();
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
                disabled={ahora < bloqueadoHasta || cargando}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#9462e7] px-4 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(148,98,231,0.22)] transition hover:bg-[#202454] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9462e7]"
              >
                {ahora < bloqueadoHasta ? `Bloqueado ${Math.ceil((bloqueadoHasta - ahora) / 1000)} s` : cargando ? 'Verificando...' : 'Iniciar sesión'}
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
                Acceso verificado por el servidor. El CAPTCHA es una medida adicional de seguridad del navegador.
              </p>
            </div>
          </div>
        </section>
      </div>

      {puzzleAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d2638]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[360px] rounded-2xl border border-[#e5ddec] bg-white p-5 shadow-[0_24px_70px_rgba(58,38,78,0.24)]">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#2d2638]">Verificación de seguridad</h2>
                <p className="mt-1 text-sm leading-5 text-[#6e6479]">
                  Arrastra la pieza hasta completar la imagen.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar verificación"
                onClick={() => setPuzzleAbierto(false)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xl text-[#81758e] hover:bg-[#f0eaf6] hover:text-[#2d2638]"
              >
                ×
              </button>
            </div>

            <SliderCaptcha
              request={async () => {
                const imagenes = [
                  '/productos/leche.jpg',
                  '/productos/arroz.jpg',
                  '/productos/aceite.jpg',
                  '/productos/queso.jpg',
                  '/productos/yogur.jpg',
                ];
                const imagen = imagenes[Math.floor(Math.random() * imagenes.length)];
                const formas = [2, 3, 4] as const;
                const y = 28 + Math.floor(Math.random() * 45);

                const puzzle = await createPuzzle(imagen, {
                  width: 64,
                  height: 64,
                  bgWidth: 320,
                  bgHeight: 160,
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,.92)',
                  fillColor: 'rgba(112,70,166,.18)',
                  y,
                  equalHeight: false,
                  points: formas[Math.floor(Math.random() * formas.length)],
                  margin: 4,
                  quality: 0.92,
                });
                objetivoPuzzleRef.current = puzzle.x;
                setPosicionVerticalPuzzle(y);
                return { bgUrl: puzzle.bgUrl, puzzleUrl: puzzle.puzzleUrl };
              }}
              onVerify={async (data) => {
                const movimientoNatural = data.duration >= 180
                  && data.trail.length >= 4;

                if (!movimientoNatural || Math.abs(data.x - objetivoPuzzleRef.current) > 6) {
                  throw new Error('Verificación incompleta');
                }

                window.setTimeout(confirmarAcceso, 350);
              }}
              bgSize={{ width: 320, height: 160 }}
              puzzleSize={{ width: 64, height: 64, left: 0, top: posicionVerticalPuzzle }}
              limitErrorCount={3}
              autoRefreshOnError
              styles={{
                panel: { borderRadius: 12, overflow: 'hidden' },
                control: { borderRadius: 8 },
                jigsaw: { borderRadius: 10 },
              }}
              style={{
                '--rcsc-primary': '#7046a6',
                '--rcsc-primary-light': '#e4d7f0',
                '--rcsc-success': '#7046a6',
                '--rcsc-success-light': '#f0eaf6',
                '--rcsc-border-color': '#d8cde5',
                '--rcsc-bg-color': '#f7f4fa',
                '--rcsc-text-color': '#40374d',
                '--rcsc-control-border-radius': '8px',
                '--rcsc-control-height': '42px',
              } as CSSProperties}
              tipText={{
                default: 'Desliza hasta completar la imagen',
                moving: 'Sigue deslizando...',
                verifying: 'Comprobando...',
                success: 'Verificación completada',
                error: 'No coincidió. Inténtalo de nuevo.',
              }}
            />
          </div>
        </div>
      )}
    </main>
  );
}

export default InicioSesion;