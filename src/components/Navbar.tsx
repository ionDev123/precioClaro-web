import { LogOut, Menu, PackageCheck } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
  onCerrarSesion: () => void;
}

function Navbar({ onToggleSidebar, onCerrarSesion }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#dce7e2] bg-white/95 backdrop-blur">
      <div className="flex min-h-16 items-center justify-between px-3 sm:px-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            aria-label="Abrir menú"
            className="rounded-lg p-2 text-[#526760] transition-colors hover:bg-[#eff5f2] hover:text-[#16745e] md:hidden"
          >
            <Menu size={23} />
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#16745e] text-white">
            <PackageCheck size={20} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#19332c]">Precio Claro</h1>
            <p className="hidden text-xs text-[#75867f] sm:block">Gestión de tienda</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-[#dce7e2] px-3 py-1.5 text-xs font-medium text-[#526760] sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#1a9b70]" />
            Modo local
          </span>
          <button
            type="button"
            onClick={onCerrarSesion}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="inline-flex items-center gap-2 rounded-lg border border-[#dce7e2] px-3 py-2 text-sm font-semibold text-[#526760] transition hover:border-[#c5d6ce] hover:bg-[#f4f8f6] hover:text-[#19332c]"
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