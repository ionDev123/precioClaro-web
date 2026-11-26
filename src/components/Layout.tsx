import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import InicioSesion from '../pages/InicioSesion';

const CLAVE_SESION = 'precio-claro-sesion-local';

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sesionActiva, setSesionActiva] = useState(
    () => sessionStorage.getItem(CLAVE_SESION) === 'activa',
  );

  const iniciarSesion = () => {
    const usuario = sessionStorage.getItem('precio-claro-usuario') ?? 'usuario-demo';
    const eventos = JSON.parse(localStorage.getItem('precio-claro-accesos') ?? '[]') as Array<Record<string, string>>;
    eventos.push({ usuario, evento: 'ingreso', navegador: navigator.userAgent, fecha: new Date().toISOString(), ip: 'No disponible en frontend' });
    localStorage.setItem('precio-claro-accesos', JSON.stringify(eventos));
    sessionStorage.setItem(CLAVE_SESION, 'activa');
    setSesionActiva(true);
  };

  const cerrarSesion = () => {
    const usuario = sessionStorage.getItem('precio-claro-usuario') ?? 'usuario-demo';
    const eventos = JSON.parse(localStorage.getItem('precio-claro-accesos') ?? '[]') as Array<Record<string, string>>;
    eventos.push({ usuario, evento: 'salida', navegador: navigator.userAgent, fecha: new Date().toISOString(), ip: 'No disponible en frontend' });
    localStorage.setItem('precio-claro-accesos', JSON.stringify(eventos));
    sessionStorage.removeItem(CLAVE_SESION);
    setSesionActiva(false);
  };

  if (!sesionActiva) {
    return <InicioSesion onIniciarSesion={iniciarSesion} />;
  }

  return (
    <div className="min-h-screen bg-[#f3f6f4]">
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onCerrarSesion={cerrarSesion}
      />

      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="min-w-0 flex-1 p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;