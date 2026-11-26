import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Package,
  Users,
  FolderOpen,
  BookOpen,
  Tag,
  FileText,
  Save,
  BarChart3
  ,ClipboardList
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { path: '/', label: 'Inicio', icon: Home },
  { path: '/productos', label: 'Productos', icon: Package },
  { path: '/proveedores', label: 'Proveedores', icon: Users },
  { path: '/categorias', label: 'Categorías', icon: FolderOpen },
  { path: '/ofertas', label: 'Ofertas', icon: Tag },
  { path: '/etiquetas', label: 'Etiquetas', icon: FileText },
  { path: '/respaldo', label: 'Respaldo', icon: Save },
  { path: '/reportes', label: 'Reportes', icon: BarChart3 },
  { path: '/bitacora', label: 'Bitácora de acceso', icon: ClipboardList },
  { path: '/guia', label: 'Guía de Uso', icon: BookOpen },
];

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-64 border-r border-[#dce7e2] bg-white
          transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:static md:z-0
        `}
      >
        <div className="border-b border-[#e7eeea] px-5 py-5">
          <p className="text-[11px] font-bold uppercase text-[#82928b]">Espacio de trabajo</p>
          <h2 className="mt-1 text-sm font-bold text-[#29443b]">Mi tienda</h2>
        </div>

        <nav aria-label="Navegación principal" className="p-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`
                  mb-1 flex items-center gap-3 rounded-lg px-4 py-3 transition-colors
                  ${isActive
                    ? 'bg-[#e7f3ee] font-semibold text-[#126b55]'
                    : 'text-[#586d64] hover:bg-[#f2f6f4] hover:text-[#19332c]'
                  }
                `}
              >
                <Icon size={19} aria-hidden="true" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-3 bottom-4 rounded-lg border border-[#e1ebe6] bg-[#f7faf8] p-3">
          <p className="text-xs font-semibold text-[#29443b]">Precio Claro</p>
          <p className="mt-1 text-[11px] text-[#788981]">Datos guardados en este dispositivo</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;