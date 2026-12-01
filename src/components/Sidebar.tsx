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
  BarChart3,
  ClipboardList,
  ShieldCheck,
} from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

interface SidebarProps {
  rol: 'owner' | 'manager' | 'staff';
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { path: '/', label: 'Inicio', icon: Home },
  { path: '/productos', label: 'Productos', icon: Package },
  { path: '/proveedores', label: 'Proveedores', icon: Users, managerOnly: true },
  { path: '/categorias', label: 'Categorías', icon: FolderOpen, managerOnly: true },
  { path: '/ofertas', label: 'Ofertas', icon: Tag, managerOnly: true },
  { path: '/etiquetas', label: 'Etiquetas', icon: FileText, managerOnly: true },
  { path: '/respaldo', label: 'Respaldo', icon: Save, ownerOnly: true },
  { path: '/reportes', label: 'Reportes', icon: BarChart3, managerOnly: true },
  { path: '/usuarios', label: 'Usuarios', icon: ShieldCheck, ownerOnly: true },
  { path: '/bitacora', label: 'Bitácora de acceso', icon: ClipboardList, managerOnly: true },
  { path: '/guia', label: 'Guía de Uso', icon: BookOpen },
];

function Sidebar({ rol, isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { estadoBackend, detalleConexion } = useBaseDatos();
  const visibleItems = menuItems.filter((item) => {
    if (item.ownerOnly && rol !== 'owner') return false;
    if (item.managerOnly && rol !== 'manager' && rol !== 'owner') return false;
    return true;
  });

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
          fixed top-0 left-0 z-50 h-full w-64 border-r border-[#e5ddec] bg-white
          transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:static md:z-0
        `}
      >
        <div className="border-b border-[#e7eeea] px-5 py-5">
          <p className="text-[11px] font-bold uppercase text-[#81758e]">Espacio de trabajo</p>
          <h2 className="mt-1 text-sm font-bold text-[#40374d]">Mi tienda</h2>
        </div>

        <nav aria-label="Navegación principal" className="p-3">
          {visibleItems.map((item) => {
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
                    ? 'bg-[#f0eaf6] font-semibold text-[#573883]'
                    : 'text-[#5e536a] hover:bg-[#f7f4fa] hover:text-[#2d2638]'
                  }
                `}
              >
                <Icon size={19} aria-hidden="true" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-3 bottom-4 rounded-lg border border-[#e5ddec] bg-[#f7f4fa] p-3">
          <p className="text-xs font-semibold text-[#40374d]">Precio Claro</p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#81758e]">
            <span className={`h-2 w-2 rounded-full ${estadoBackend === 'conectado' ? 'bg-emerald-500' : estadoBackend === 'conectando' ? 'animate-pulse bg-amber-500' : 'bg-rose-500'}`} aria-hidden="true" />
            {estadoBackend === 'conectado' ? 'Base de datos conectada' : estadoBackend === 'conectando' ? 'Conectando base de datos' : estadoBackend === 'sincronizando' ? 'Sincronizando datos' : estadoBackend === 'conflicto' ? 'Conflicto · recarga necesaria' : detalleConexion}
          </p>
          {estadoBackend === 'conectado' && detalleConexion && (
            <p className="mt-1 text-xs text-[#40374d]">
              {detalleConexion}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;