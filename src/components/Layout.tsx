import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import InicioSesion from '../pages/InicioSesion';
import { BaseDatosProvider } from '../data/BaseDatosContext';
import { RoleProvider } from './RoleAccess';

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [estadoSesion, setEstadoSesion] = useState<'comprobando' | 'anonima' | 'activa'>('comprobando');
  const [usuario, setUsuario] = useState('');
  const [rol, setRol] = useState<'owner' | 'manager' | 'staff'>('staff');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let activa = true;
    void fetch('/api/auth/session', { credentials: 'same-origin' })
      .then(async (respuesta) => {
        if (!respuesta.ok) throw new Error('No se pudo consultar la sesión.');
        return await respuesta.json() as { authenticated: boolean; user?: { email: string; role: 'owner' | 'manager' | 'staff' } };
      })
      .then((sesion) => {
        if (!activa) return;
        setUsuario(sesion.user?.email ?? '');
        setRol(sesion.user?.role ?? 'staff');
        setEstadoSesion(sesion.authenticated ? 'activa' : 'anonima');
      })
      .catch(() => { if (activa) setEstadoSesion('anonima'); });
    return () => { activa = false; };
  }, []);

  useEffect(() => {
    const cerrarSesionExpirada = () => {
      setUsuario('');
      setRol('staff');
      setEstadoSesion('anonima');
    };
    window.addEventListener('precio-claro-sesion-expirada', cerrarSesionExpirada);
    return () => window.removeEventListener('precio-claro-sesion-expirada', cerrarSesionExpirada);
  }, []);

  useEffect(() => {
    const mostrarConflicto = () => setAviso('Otra sesión guardó cambios primero. Recarga la página para usar la versión más reciente antes de continuar.');
    window.addEventListener('precio-claro-conflicto-datos', mostrarConflicto);
    return () => window.removeEventListener('precio-claro-conflicto-datos', mostrarConflicto);
  }, []);

  const iniciarSesion = async (correo: string, contrasena: string) => {
    const respuesta = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: correo, password: contrasena }),
    });
    const resultado = await respuesta.json() as { user?: { email: string; role: 'owner' | 'manager' | 'staff' }; error?: string };
    if (!respuesta.ok || !resultado.user) throw new Error(resultado.error ?? 'No se pudo iniciar sesión.');
    setUsuario(resultado.user.email);
    setRol(resultado.user.role);
    setEstadoSesion('activa');
  };

  const cerrarSesion = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => undefined);
    setUsuario('');
    setRol('staff');
    setEstadoSesion('anonima');
  };

  if (estadoSesion === 'comprobando') return <main className="flex min-h-screen items-center justify-center bg-dark-bg text-text-secondary">Verificando sesión...</main>;
  if (estadoSesion === 'anonima') return <InicioSesion onIniciarSesion={iniciarSesion} />;

  return (
    <RoleProvider role={rol}>
    <BaseDatosProvider>
      <div className="min-h-screen bg-dark-bg">
        <Navbar
          usuario={usuario}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onCerrarSesion={() => { void cerrarSesion(); }}
        />

        <div className="flex">
          <Sidebar rol={rol} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <main className="min-w-0 flex-1 p-4 md:p-7">
            {aviso && <p role="alert" className="mx-auto mb-4 max-w-6xl rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">{aviso}</p>}
            <Outlet />
          </main>
        </div>
      </div>
    </BaseDatosProvider>
    </RoleProvider>
  );
}

export default Layout;