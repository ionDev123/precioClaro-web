import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

const fechaHoy = () => new Date().toISOString().slice(0, 10);

function RegistroCompra() {
  const { productoId } = useParams();
  const navigate = useNavigate();
  const { baseDatos, actualizarBaseDatos } = useBaseDatos();
  const producto = baseDatos.productos.find((item) => item.id === Number(productoId));
  const [fechaCompra, setFechaCompra] = useState(fechaHoy);
  const [costo, setCosto] = useState('');
  const [cantidad, setCantidad] = useState('1');
  const [numeroFactura, setNumeroFactura] = useState('');
  const [proveedor, setProveedor] = useState(producto?.proveedor ?? baseDatos.proveedores[0]?.nombre ?? '');
  const [actualizarPrecio, setActualizarPrecio] = useState(false);
  const [nuevoPrecioVenta, setNuevoPrecioVenta] = useState(String(producto?.precio ?? ''));

  if (!producto) {
    return <div className="text-text-primary">Producto no encontrado</div>;
  }

  const costoNumerico = Number(costo);
  const cantidadNumerica = Number(cantidad);
  const costoTotal = costoNumerico * cantidadNumerica;

  const guardarCompra = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!Number.isFinite(costoNumerico) || costoNumerico <= 0) return;
    if (!Number.isInteger(cantidadNumerica) || cantidadNumerica <= 0) return;

    const compraId = Math.max(0, ...baseDatos.compras.map((item) => item.id)) + 1;
    const numeroLote = `LOTE-${String(compraId).padStart(5, '0')}`;

    try {
      const respuesta = await fetch('/api/inventory/purchases', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productoId: producto.id,
          numeroLote,
          fechaCompra,
          cantidad: cantidadNumerica,
          costoUnitario: costoNumerico,
          numeroFactura: numeroFactura.trim(),
          proveedor,
          ...(actualizarPrecio && Number(nuevoPrecioVenta) > 0
            ? { nuevoPrecioVenta: Number(nuevoPrecioVenta) }
            : {}),
        }),
      });
      if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => null) as { message?: string } | null;
        throw new Error(error?.message ?? 'No se pudo registrar la compra en PostgreSQL.');
      }

      const resultado = await respuesta.json() as { purchase: { id: number }; stock: number; precio: number };
      const historialId = Math.max(0, ...baseDatos.historialPrecios.map((item) => item.id)) + 1;

      actualizarBaseDatos((actual) => ({
        ...actual,
        productos: actual.productos.map((item) => item.id === producto.id ? {
          ...item,
          costoPromedio: costoNumerico,
          precio: actualizarPrecio && Number(nuevoPrecioVenta) > 0 ? Number(nuevoPrecioVenta) : item.precio,
          stock: resultado.stock,
          tieneVencimiento: false,
          fechaVencimiento: null,
          diasParaVencer: null,
          estado: resultado.stock <= item.stockMinimo ? 'rojo' : 'verde',
          proveedor,
        } : item),
        compras: [...actual.compras, {
          id: resultado.purchase.id,
          productoId: producto.id,
          numeroLote,
          fechaCompra,
          fechaVencimiento: null,
          cantidad: cantidadNumerica,
          costoUnitario: costoNumerico,
          costoTotal: costoNumerico * cantidadNumerica,
          numeroFactura: numeroFactura.trim(),
          proveedor,
        }],
        historialPrecios: [...actual.historialPrecios, {
          id: historialId,
          productoId: producto.id,
          fecha: fechaCompra,
          precio: resultado.precio,
          margen: producto.margen,
          proveedor,
        }],
      }));
      navigate(`/productos/${producto.id}`);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'No se pudo registrar la compra.');
    }
  };

  return (
    <div>
      <Link to={`/productos/${producto.id}`} className="mb-4 inline-flex items-center gap-2 text-text-secondary hover:text-primary">
        <ArrowLeft size={20} /> Volver
      </Link>
      <h1 className="titulo-pantalla">Registrar Compra</h1>

      <form className="card" onSubmit={guardarCompra}>
        <div className="mb-4 rounded-lg bg-surface p-3">
          <p className="text-sm text-text-secondary">Producto</p>
          <p className="text-lg font-bold text-text-primary">{producto.nombre}</p>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="fecha-compra" className="mb-1 block text-sm text-text-secondary">Fecha de compra</label>
            <input id="fecha-compra" type="date" required className="input-grande" value={fechaCompra} onChange={(event) => setFechaCompra(event.target.value)} />
          </div>
          <div>
            <label htmlFor="costo-compra" className="mb-1 block text-sm text-text-secondary">Costo unitario (Bs.) *</label>
            <input id="costo-compra" type="number" min="0.01" step="0.01" required className="input-grande" placeholder="Ej: 1.85" value={costo} onChange={(event) => setCosto(event.target.value)} />
          </div>
          <div>
            <label htmlFor="cantidad-compra" className="mb-1 block text-sm text-text-secondary">Cantidad *</label>
            <input id="cantidad-compra" type="number" min="1" required className="input-grande" value={cantidad} onChange={(event) => setCantidad(event.target.value)} />
          </div>
          <div>
            <label htmlFor="numero-factura" className="mb-1 block text-sm text-text-secondary">Número de factura</label>
            <input id="numero-factura" type="text" className="input-grande" value={numeroFactura} onChange={(event) => setNumeroFactura(event.target.value)} />
          </div>
          <div>
            <label htmlFor="proveedor-compra" className="mb-1 block text-sm text-text-secondary">Proveedor</label>
            <select id="proveedor-compra" className="input-grande" value={proveedor} onChange={(event) => setProveedor(event.target.value)}>
              {baseDatos.proveedores.map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="flex gap-2">
              <input type="checkbox" checked={actualizarPrecio} onChange={(event) => setActualizarPrecio(event.target.checked)} className="h-4 w-4 rounded" />
              Actualizar precio normal
            </label>
          </div>
          {actualizarPrecio && (
            <div>
              <label htmlFor="nuevo-precio-venta" className="mb-1 block text-sm text-text-secondary">Nuevo precio de venta (Bs.)</label>
              <input id="nuevo-precio-venta" type="number" min="0.01" step="0.01" className="input-grande" placeholder="Ej: 2.50" value={nuevoPrecioVenta} onChange={(event) => setNuevoPrecioVenta(event.target.value)} />
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-surface p-3"><p className="text-xs text-text-secondary">Costo total</p><p className="mt-1 text-lg font-bold text-text-primary">Bs. {Number.isFinite(costoTotal) ? costoTotal.toFixed(2) : '0.00'}</p></div>
          <div className="rounded-lg bg-surface p-3"><p className="text-xs text-text-secondary">Nuevo stock</p><p className="mt-1 text-lg font-bold text-text-primary">{(producto.stock ?? 0) + (Number.isInteger(cantidadNumerica) && cantidadNumerica > 0 ? cantidadNumerica : 0)}</p></div>
          <div className="rounded-lg bg-surface p-3"><p className="text-xs text-text-secondary">Precio que se conservará</p><p className="mt-1 text-lg font-bold text-primary">Bs. {(actualizarPrecio && Number(nuevoPrecioVenta) > 0 ? Number(nuevoPrecioVenta) : producto.precio).toFixed(2)}</p></div>
        </div>

        <div className="mt-6 flex gap-2">
          <Link to={`/productos/${producto.id}`} className="btn-secundario flex-1 text-center">Cancelar</Link>
          <button type="submit" className="btn-primario flex flex-1 items-center justify-center gap-2">
            <Save size={20} /> Guardar compra
          </button>
        </div>
      </form>
    </div>
  );
}

export default RegistroCompra;