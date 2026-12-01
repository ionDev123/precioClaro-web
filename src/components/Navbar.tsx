import { LogOut, Menu } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

interface NavbarProps {
  usuario: string;
  onToggleSidebar: () => void;
  onCerrarSesion: () => void;
}

function Navbar({ usuario, onToggleSidebar, onCerrarSesion }: NavbarProps) {
  const { estadoBackend, detalleConexion } = useBaseDatos();
  return (
    <header className="sticky top-0 z-30 border-b border-[#e5ddec] bg-white/95 backdrop-blur">
      <div className="flex min-h-16 items-center justify-between px-3 sm:px-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            aria-label="Abrir menú"
            className="rounded-lg p-2 text-[#5e536a] transition-colors hover:bg-[#f0eaf6] hover:text-[#7046a6] md:hidden"
          >
            <Menu size={23} />
          </button>
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#e5ddec] bg-white shadow-sm">
            <img src="/favicon.svg" alt="Precio Claro" className="h-full w-full object-contain p-0.5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#2d2638]">Precio Claro</h1>
            <p className="hidden text-xs text-[#75867f] sm:block">Gestión de tienda</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-[#e5ddec] px-3 py-1.5 text-xs font-medium text-[#5e536a] sm:inline-flex">
            <span className={`h-2 w-2 rounded-full ${estadoBackend === 'conectado' ? 'bg-emerald-500' : estadoBackend === 'conectando' || estadoBackend === 'sincronizando' ? 'animate-pulse bg-amber-500' : 'bg-rose-500'}`} />
            {estadoBackend === 'conectado' ? 'PostgreSQL conectada' : estadoBackend === 'conectando' ? 'Conectando...' : estadoBackend === 'sincronizando' ? 'Sincronizando...' : estadoBackend === 'conflicto' ? 'Conflicto de datos' : detalleConexion}
          </span>
          <span className="hidden max-w-40 truncate text-sm font-medium text-text-secondary md:inline" title={usuario}>{usuario}</span>
          <button
            type="button"
            onClick={onCerrarSesion}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="inline-flex items-center gap-2 rounded-lg border border-[#e5ddec] px-3 py-2 text-sm font-semibold text-[#5e536a] transition hover:border-[#cfc2dc] hover:bg-[#f7f4fa] hover:text-[#2d2638]"
          >
            <LogOut size={17} aria-hidden="true" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;