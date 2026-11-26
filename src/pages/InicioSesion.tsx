import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, PackageCheck, ShieldCheck } from 'lucide-react';
import SliderCaptcha from 'rc-slider-captcha';
import { createPuzzle } from 'create-puzzle';

interface InicioSesionProps {
  onIniciarSesion: () => void;
}

function InicioSesion({ onIniciarSesion }: InicioSesionProps) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [nombre, setNombre] = useState('');
  const [modo, setModo] = useState<'ingreso' | 'registro' | 'recuperacion'>('ingreso');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [bloqueadoHasta, setBloqueadoHasta] = useState(() => Number(sessionStorage.getItem('precio-claro-bloqueo') ?? 0));
  const [ahora, setAhora] = useState(0);
  const [puzzleAbierto, setPuzzleAbierto] = useState(false);
  const [posicionVerticalPuzzle, setPosicionVerticalPuzzle] = useState(48);
  const objetivoPuzzleRef = useRef(0);

  useEffect(() => {
    const temporizador = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(temporizador);
  }, []);

  const nivelContrasena = contrasena.length < 8
    ? 'Débil'
    : contrasena.length >= 12 && /[A-Z]/.test(contrasena) && /[a-z]/.test(contrasena) && /\d/.test(contrasena) && /[^A-Za-z0-9]/.test(contrasena)
      ? 'Fuerte'
      : 'Intermedia';

  const abrirVerificacion = () => {
    setPuzzleAbierto(true);
  };

  const confirmarAcceso = () => {
    setError('');
    sessionStorage.setItem('precio-claro-intentos', '0');
    sessionStorage.removeItem('precio-claro-bloqueo');
    sessionStorage.setItem('precio-claro-usuario', correo.trim().toLowerCase());
    setPuzzleAbierto(false);
    onIniciarSesion();
  };

  const enviarFormulario = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());

    if (modo === 'recuperacion') {
      setMensaje(correoValido
        ? 'Solicitud de demostración registrada. El envío de un enlace requiere conectar el backend y el servicio de correo.'
        : 'Ingresa un correo electrónico válido.');
      setError('');
      return;
    }

    if (ahora < bloqueadoHasta) return;

    const registroInvalido = modo === 'registro' && (
      !nombre.trim() || !correoValido || contrasena !== confirmacion || nivelContrasena === 'Débil'
    );
    const accesoInvalido = !correoValido || contrasena.length < 8;

    if (registroInvalido || (modo === 'ingreso' && accesoInvalido)) {
      const intentos = Number(sessionStorage.getItem('precio-claro-intentos') ?? 0) + 1;
      if (modo === 'ingreso') sessionStorage.setItem('precio-claro-intentos', String(intentos));
      if (modo === 'ingreso' && intentos >= 3) {
        const finBloqueo = Date.now() + 60_000;
        sessionStorage.setItem('precio-claro-bloqueo', String(finBloqueo));
        sessionStorage.setItem('precio-claro-intentos', '0');
        setBloqueadoHasta(finBloqueo);
        setError('Se alcanzaron 3 intentos. El acceso de demostración se bloqueó por 60 segundos.');
      } else {
        setError(registroInvalido
          ? 'Revisa el nombre, la coincidencia de contraseñas y el nivel mínimo intermedio.'
          : 'Verifica el correo electrónico y la contraseña.');
      }
      return;
    }

    if (modo === 'ingreso') {
      abrirVerificacion();
      return;
    }

    setModo('ingreso');
    setContrasena('');
    setConfirmacion('');
    setMensaje('Formulario validado. La creación real de la cuenta y el almacenamiento seguro requieren conectar el backend.');
  };

  return (
    <main className="min-h-screen bg-[#f3f6f4] p-4 text-[#19332c] sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-2xl border border-[#dce7e2] bg-white shadow-[0_24px_70px_rgba(27,61,49,0.12)] lg:grid-cols-[1fr_0.92fr]">
        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <div className="mb-12 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16745e] text-white">
                <PackageCheck size={24} aria-hidden="true" />
              </span>
              <span className="text-lg font-bold">Precio Claro</span>
            </div>

            <p className="mb-3 text-xs font-bold uppercase text-[#16745e]">{modo === 'registro' ? 'Crear cuenta de demostración' : modo === 'recuperacion' ? 'Recuperar acceso' : 'Acceso a tu negocio'}</p>
            <h1 className="text-3xl font-bold leading-tight text-[#19332c] sm:text-4xl">
              {modo === 'registro' ? 'Registra tu usuario' : modo === 'recuperacion' ? '¿Olvidaste tu contraseña?' : 'Qué bueno tenerte de vuelta'}
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#62756e]">
              Ingresa tus datos para continuar con la gestión de tu tienda.
            </p>

            <form onSubmit={enviarFormulario} className="mt-8 space-y-5">
              {modo === 'registro' && (
                <div>
                  <label htmlFor="nombre-usuario" className="mb-2 block text-sm font-semibold text-[#29443b]">Nombre</label>
                  <input id="nombre-usuario" required autoComplete="name" value={nombre} onChange={(event) => setNombre(event.target.value)} className="w-full rounded-lg border border-[#cfdcd6] bg-white px-4 py-3 text-sm text-[#19332c] outline-none focus:border-[#16745e]" />
                </div>
              )}
              <div>
                <label htmlFor="correo-acceso" className="mb-2 block text-sm font-semibold text-[#29443b]">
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
                  className="w-full rounded-lg border border-[#cfdcd6] bg-white px-4 py-3 text-sm text-[#19332c] outline-none transition focus:border-[#16745e] focus:ring-4 focus:ring-[#16745e]/10"
                />
              </div>

              {modo !== 'recuperacion' && <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="contrasena-acceso" className="text-sm font-semibold text-[#29443b]">
                    Contraseña
                  </label>
                  <span className="text-xs text-[#7b8d86]">Mínimo 8 caracteres</span>
                </div>
                <div className="relative">
                  <input
                    id="contrasena-acceso"
                    type={mostrarContrasena ? 'text' : 'password'}
                    autoComplete="current-password"
                    minLength={8}
                    required
                    value={contrasena}
                    onChange={(event) => setContrasena(event.target.value)}
                    placeholder="Escribe tu contraseña"
                    className="w-full rounded-lg border border-[#cfdcd6] bg-white px-4 py-3 pr-12 text-sm text-[#19332c] outline-none transition focus:border-[#16745e] focus:ring-4 focus:ring-[#16745e]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarContrasena(!mostrarContrasena)}
                    aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#70837b] hover:text-[#16745e]"
                  >
                    {mostrarContrasena ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {modo === 'registro' && (
                  <>
                    <p className={`mt-2 text-xs font-semibold ${nivelContrasena === 'Fuerte' ? 'text-emerald-700' : nivelContrasena === 'Intermedia' ? 'text-amber-700' : 'text-rose-700'}`}>
                      Fortaleza: {nivelContrasena}. Se recomienda combinar mayúsculas, minúsculas, números y símbolos.
                    </p>
                    <label htmlFor="confirmar-contrasena" className="mb-2 mt-4 block text-sm font-semibold text-[#29443b]">Confirmar contraseña</label>
                    <input id="confirmar-contrasena" type="password" required minLength={8} autoComplete="new-password" value={confirmacion} onChange={(event) => setConfirmacion(event.target.value)} className="w-full rounded-lg border border-[#cfdcd6] bg-white px-4 py-3 text-sm text-[#19332c] outline-none focus:border-[#16745e]" />
                  </>
                )}
              </div>}

              {mensaje && <p role="status" className="rounded-lg border border-[#cfe3d9] bg-[#f0f8f4] px-3 py-2 text-sm text-[#245c48]">{mensaje}</p>}

              {error && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={ahora < bloqueadoHasta && modo === 'ingreso'}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#16745e] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#105d4b] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16745e]"
              >
                {ahora < bloqueadoHasta && modo === 'ingreso' ? `Bloqueado ${Math.ceil((bloqueadoHasta - ahora) / 1000)} s` : modo === 'registro' ? 'Crear cuenta' : modo === 'recuperacion' ? 'Solicitar recuperación' : 'Iniciar sesión'}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#16745e]">
              {modo !== 'ingreso' && <button type="button" onClick={() => { setModo('ingreso'); setError(''); setMensaje(''); }}>Volver al inicio de sesión</button>}
              {modo === 'ingreso' && <>
                <button type="button" onClick={() => { setModo('recuperacion'); setError(''); setMensaje(''); }}>Olvidé mi contraseña</button>
                <button type="button" onClick={() => { setModo('registro'); setError(''); setMensaje(''); }}>Crear usuario</button>
              </>}
            </div>

            <div className="mt-8 flex gap-3 rounded-lg border border-[#e1ebe6] bg-[#f7faf8] p-3">
              <LockKeyhole size={18} className="mt-0.5 shrink-0 text-[#16745e]" aria-hidden="true" />
              <p className="text-xs leading-5 text-[#657870]">
                Prototipo local: CAPTCHA e intentos se controlan en este navegador; no son seguridad real. No se guarda la contraseña. Cifrado/hash, permisos, CAPTCHA verificable y recuperación por correo requieren backend.
              </p>
            </div>
          </div>
        </section>

        <aside className="relative hidden min-h-[680px] overflow-hidden bg-[#174b3e] lg:block">
          <img
            src="/productos/leche.jpg"
            alt="Productos frescos de tienda"
            className="absolute inset-0 h-full w-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#123c32]/95 via-[#123c32]/25 to-[#123c32]/10" />
          <div className="absolute left-10 top-10 flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm">
            <ShieldCheck size={15} aria-hidden="true" />
            Tu tienda, mejor organizada
          </div>
          <div className="absolute inset-x-10 bottom-10">
            <p className="text-sm font-semibold text-[#b8e4d3]">PRECIO CLARO</p>
            <h2 className="mt-3 max-w-md text-3xl font-bold leading-tight text-white">
              Cada producto bajo control. Cada precio más claro.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/75">
              Inventario y precios de tu negocio reunidos en un solo lugar.
            </p>
          </div>
        </aside>
      </div>

      {puzzleAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#19332c]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[360px] rounded-2xl border border-[#dce7e2] bg-white p-5 shadow-[0_24px_70px_rgba(27,61,49,0.24)]">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#19332c]">Verificación de seguridad</h2>
                <p className="mt-1 text-sm leading-5 text-[#62756e]">
                  Arrastra la pieza hasta completar la imagen.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar verificación"
                onClick={() => setPuzzleAbierto(false)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xl text-[#70837b] hover:bg-[#eef3f0] hover:text-[#19332c]"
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
                  fillColor: 'rgba(22,116,94,.18)',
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
                '--rcsc-primary': '#16745e',
                '--rcsc-primary-light': '#dcefe7',
                '--rcsc-success': '#16745e',
                '--rcsc-success-light': '#e8f4ef',
                '--rcsc-border-color': '#cfdcd6',
                '--rcsc-bg-color': '#f7faf8',
                '--rcsc-text-color': '#29443b',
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