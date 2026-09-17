import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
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
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;