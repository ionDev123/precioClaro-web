import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Package,
  Users,
  FolderOpen,
  BookOpen,
  Tag,
  FileText,
  Save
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
          fixed top-0 left-0 h-full w-64 bg-dark-card border-r border-dark-border z-50
          transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:static md:z-0
        `}
      >
        <div className="p-4 border-b border-dark-border">
          <h2 className="text-lg font-bold text-primary">Menú</h2>
        </div>

        <nav className="p-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-4 py-3 mb-1 rounded-lg
                  transition-all duration-200
                  ${isActive
                    ? 'bg-primary text-white shadow-lg'
                    : 'text-text-secondary hover:bg-dark-hover hover:text-text-primary'
                  }
                `}
              >
                <Icon size={22} />
                <span className="text-base font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;