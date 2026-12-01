import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Productos from './pages/Productos';
import ProductoDetalle from './pages/ProductoDetalle';
import RegistroCompra from './pages/RegistroCompra';
import HistorialPrecios from './pages/HistorialPrecios';
import Proveedores from './pages/Proveedores';
import Categorias from './pages/Categorias';
import GuiaUso from './pages/GuiaUso';
import Ofertas from './pages/Ofertas';
import Etiquetas from './pages/Etiquetas';
import Respaldo from './pages/Respaldo';
import Reportes from './pages/Reportes';
import Bitacora from './pages/Bitacora';
import Usuarios from './pages/Usuarios';
import RecuperarContrasena from './pages/RecuperarContrasena';
import RestablecerContrasena from './pages/RestablecerContrasena';
import { RequireRole } from './components/RoleAccess';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
        <Route path="/restablecer-contrasena" element={<RestablecerContrasena />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Productos />} />
          <Route path="productos" element={<Productos />} />
          <Route path="productos/:id" element={<ProductoDetalle />} />
          <Route path="productos/nuevo" element={<Navigate to="/productos?nuevo=1" replace />} />
          <Route path="compras/nueva/:productoId" element={<RegistroCompra />} />
          <Route path="historial/:productoId" element={<HistorialPrecios />} />
          <Route path="proveedores" element={<RequireRole allow={['owner', 'manager']}><Proveedores /></RequireRole>} />
          <Route path="categorias" element={<RequireRole allow={['owner', 'manager']}><Categorias /></RequireRole>} />
          <Route path="guia" element={<GuiaUso />} />
          <Route path="ofertas" element={<RequireRole allow={['owner', 'manager']}><Ofertas /></RequireRole>} />
          <Route path="etiquetas" element={<RequireRole allow={['owner', 'manager']}><Etiquetas /></RequireRole>} />
          <Route path="respaldo" element={<RequireRole allow={['owner']}><Respaldo /></RequireRole>} />
          <Route path="reportes" element={<RequireRole allow={['owner', 'manager']}><Reportes /></RequireRole>} />
          <Route path="usuarios" element={<RequireRole allow={['owner']}><Usuarios /></RequireRole>} />
          <Route path="bitacora" element={<RequireRole allow={['owner', 'manager']}><Bitacora /></RequireRole>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;