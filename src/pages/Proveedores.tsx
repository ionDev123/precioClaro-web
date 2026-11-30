import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone, Search, Plus, Pencil, Trash2, X } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

interface FormProveedor { nombre: string; telefono: string; direccion: string; email: string }

function Proveedores() {
  const { baseDatos, actualizarBaseDatos } = useBaseDatos();
  const proveedores = baseDatos.proveedores;
  const [busqueda, setBusqueda] = useState('');
  const [modal, setModal] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [formulario, setFormulario] = useState<FormProveedor>({ nombre: '', telefono: '', direccion: '', email: '' });
  const [mensaje, setMensaje] = useState('');
  const consulta = busqueda.trim().toLocaleLowerCase();
  const proveedoresFiltrados = proveedores.filter((proveedor) =>
    [proveedor.nombre, proveedor.telefono, proveedor.direccion, proveedor.email]
      .some((dato) => dato.toLocaleLowerCase().includes(consulta)),
  );

  const abrirNuevo = () => {
    setEditandoId(null);
    setFormulario({ nombre: '', telefono: '', direccion: '', email: '' });
    setModal(true);
  };

  const editar = (id: number) => {
    const proveedor = proveedores.find((item) => item.id === id);
    if (!proveedor) return;
    setEditandoId(id);
    setFormulario({ nombre: proveedor.nombre, telefono: proveedor.telefono, direccion: proveedor.direccion, email: proveedor.email });
    setModal(true);
  };

  const guardar = async (event: FormEvent) => {
    event.preventDefault();
    const id = editandoId ?? Math.max(0, ...proveedores.map((item) => item.id)) + 1;
    const nuevo = { id, ...formulario };
    try {
      const respuesta = await fetch(editandoId === null ? '/api/suppliers' : `/api/suppliers/${editandoId}`, {
        method: editandoId === null ? 'POST' : 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevo),
      });
      if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => null) as { message?: string } | null;
        throw new Error(error?.message ?? 'No se pudo guardar el proveedor.');
      }
      actualizarBaseDatos((actual) => ({
        ...actual,
        proveedores: editandoId === null
          ? [...actual.proveedores, nuevo]
          : actual.proveedores.map((item) => item.id === editandoId ? nuevo : item),
      }));
      setModal(false);
      setMensaje(editandoId === null ? 'Proveedor creado.' : 'Proveedor actualizado.');
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo guardar el proveedor.');
    }
  };

  const eliminar = async (id: number) => {
    const proveedor = proveedores.find((item) => item.id === id);
    const enUso = baseDatos.productos.some((producto) => producto.proveedor === proveedor?.nombre);
    if (enUso) {
      setMensaje('No puedes eliminar un proveedor asociado a productos o compras.');
      return;
    }
    if (!window.confirm('¿Eliminar este proveedor?')) return;
    try {
      const respuesta = await fetch(`/api/suppliers/${id}`, { method: 'DELETE', credentials: 'same-origin' });
      if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => null) as { message?: string } | null;
        throw new Error(error?.message ?? 'No se pudo eliminar el proveedor.');
      }
      actualizarBaseDatos((actual) => ({ ...actual, proveedores: actual.proveedores.filter((item) => item.id !== id) }));
      setMensaje('Proveedor eliminado.');
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo eliminar el proveedor.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-primary">Compras</p>
          <h1 className="text-2xl font-bold text-text-primary">Proveedores</h1>
          <p className="mt-1 text-sm text-text-secondary">Directorio de contactos de abastecimiento</p>
        </div>
        <button type="button" onClick={abrirNuevo} className="btn-primario inline-flex items-center gap-2">
          <Plus size={18} /> Nuevo proveedor
        </button>
      </div>

      {mensaje && (
        <p role="status" className="mb-4 rounded-lg border border-dark-border bg-white px-4 py-3 text-sm text-text-secondary">
          {mensaje}
        </p>
      )}

      <div className="mb-4 max-w-md">
        <label htmlFor="buscar-proveedor" className="sr-only">Buscar proveedor</label>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            id="buscar-proveedor"
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre, teléfono o correo"
            className="input-grande bg-white pl-10"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-dark-border bg-white shadow-sm">
        <div className="hidden grid-cols-[minmax(190px,1.2fr)_minmax(160px,1fr)_minmax(190px,1.2fr)_minmax(180px,1.2fr)_8rem] gap-4 border-b border-dark-border bg-[#f7f4fa] px-5 py-3 text-xs font-bold uppercase text-text-muted md:grid">
          <span>Proveedor</span>
          <span>Teléfono</span>
          <span>Dirección</span>
          <span>Correo</span>
          <span className="text-right">Acciones</span>
        </div>
        {proveedoresFiltrados.length ? proveedoresFiltrados.map((proveedor) => (
          <div
            key={proveedor.id}
            className="grid gap-3 border-b border-dark-border px-4 py-4 last:border-b-0 md:grid-cols-[minmax(190px,1.2fr)_minmax(160px,1fr)_minmax(190px,1.2fr)_minmax(180px,1.2fr)_8rem] md:items-center md:gap-4 md:px-5"
          >
            <p className="font-semibold text-text-primary">{proveedor.nombre}</p>
            <a href={`tel:${proveedor.telefono}`} className="inline-flex items-center gap-2 text-sm text-text-secondary">
              <Phone size={15} />{proveedor.telefono}
            </a>
            <div className="inline-flex items-center gap-2 text-sm text-text-secondary">
              <MapPin size={15} /><span>{proveedor.direccion}</span>
            </div>
            <a href={`mailto:${proveedor.email}`} className="inline-flex items-center gap-2 break-all text-sm text-primary">
              <Mail size={15} />{proveedor.email}
            </a>
            <div className="flex justify-end gap-1">
              <button
                type="button"
                onClick={() => editar(proveedor.id)}
                aria-label={`Editar ${proveedor.nombre}`}
                className="rounded-lg p-2 text-text-secondary hover:bg-surface hover:text-primary"
              >
                <Pencil size={16} />
              </button>
              <button
                type="button"
                onClick={() => eliminar(proveedor.id)}
                aria-label={`Eliminar ${proveedor.nombre}`}
                className="rounded-lg p-2 text-text-secondary hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        )) : (
          <p className="px-5 py-12 text-center text-sm text-text-secondary">
            No se encontraron proveedores que coincidan con “{busqueda}”.
          </p>
        )}
      </div>

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(false); }}
        >
          <form onSubmit={guardar} className="w-full max-w-lg rounded-xl border border-dark-border bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-text-primary">
                {editandoId === null ? 'Nuevo proveedor' : 'Editar proveedor'}
              </h2>
              <button
                type="button"
                onClick={() => setModal(false)}
                className="rounded-lg p-2 text-text-secondary"
              >
                <X size={20} />
              </button>
            </div>
            <div className="grid gap-3">
              <input
                required
                value={formulario.nombre}
                onChange={(event) => setFormulario({ ...formulario, nombre: event.target.value })}
                className="input-grande"
                placeholder="Nombre"
              />
              <input
                required
                value={formulario.telefono}
                onChange={(event) => setFormulario({ ...formulario, telefono: event.target.value })}
                className="input-grande"
                placeholder="Teléfono"
              />
              <input
                required
                value={formulario.direccion}
                onChange={(event) => setFormulario({ ...formulario, direccion: event.target.value })}
                className="input-grande"
                placeholder="Dirección"
              />
              <input
                required
                type="email"
                value={formulario.email}
                onChange={(event) => setFormulario({ ...formulario, email: event.target.value })}
                className="input-grande"
                placeholder="Correo"
              />
            </div>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setModal(false)}
                className="btn-secundario flex-1"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primario flex-1"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Proveedores;