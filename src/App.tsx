import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Productos from './pages/Productos';
import ProductoDetalle from './pages/ProductoDetalle';
import RegistroProducto from './pages/RegistroProducto';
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
          <Route path="productos/nuevo" element={<RegistroProducto />} />
          <Route path="compras/nueva/:productoId" element={<RegistroCompra />} />
          <Route path="historial/:productoId" element={<HistorialPrecios />} />
          <Route path="proveedores" element={<Proveedores />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="guia" element={<GuiaUso />} />
          <Route path="ofertas" element={<Ofertas />} />
          <Route path="etiquetas" element={<Etiquetas />} />
          <Route path="respaldo" element={<Respaldo />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="bitacora" element={<Bitacora />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;