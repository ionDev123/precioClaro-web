import { Menu, User, Search } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
}

function Navbar({ onToggleSidebar }: NavbarProps) {
  return (
    <header className="bg-dark-card border-b border-dark-border shadow-lg">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-dark-hover transition-colors text-text-primary"
          >
            <Menu size={28} />
          </button>
          <h1 className="text-xl font-bold text-primary">Precio Claro</h1>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-dark-hover transition-colors text-text-secondary">
            <Search size={24} />
          </button>
          <button className="p-2 rounded-lg hover:bg-dark-hover transition-colors text-text-secondary">
            <User size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;