import { useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useBaseDatos } from '../data/baseDatosStore';

export default function Categorias() {
  const { baseDatos, actualizarBaseDatos } = useBaseDatos();
  const [modal, setModal] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [mensaje, setMensaje] = useState('');
  const categorias = baseDatos.categorias.map((categoria) => ({
    ...categoria,
    cantidadProductos: baseDatos.productos.filter((producto) => producto.categoria === categoria.nombre).length,
  }));

  const abrirNuevo = () => { setEditandoId(null); setNombre(''); setDescripcion(''); setModal(true); };
  const editar = (id: number) => {
    const categoria = categorias.find((item) => item.id === id);
    if (!categoria) return;
    setEditandoId(id); setNombre(categoria.nombre); setDescripcion(categoria.descripcion); setModal(true);
  };

  const guardar = async (event: FormEvent) => {
    event.preventDefault();
    const nombreNormalizado = nombre.trim();
    if (!nombreNormalizado) return;
    if (baseDatos.categorias.some((item) => item.id !== editandoId && item.nombre.toLocaleLowerCase() === nombreNormalizado.toLocaleLowerCase())) {
      setMensaje('Ya existe una categoría con ese nombre.');
      return;
    }

    try {
      const id = editandoId ?? Math.max(0, ...baseDatos.categorias.map((item) => item.id)) + 1;
      const respuesta = await fetch(editandoId === null ? '/api/categories' : `/api/categories/${editandoId}`, {
        method: editandoId === null ? 'POST' : 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, nombre: nombreNormalizado, descripcion: descripcion.trim(), cantidadProductos: 0 }),
      });
      if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => null) as { message?: string } | null;
        throw new Error(error?.message ?? 'No se pudo guardar la categoría.');
      }
      actualizarBaseDatos((actual) => {
        if (editandoId === null) {
          return { ...actual, categorias: [...actual.categorias, { id, nombre: nombreNormalizado, descripcion: descripcion.trim(), cantidadProductos: 0 }] };
        }
        const anterior = actual.categorias.find((item) => item.id === editandoId)?.nombre;
        return {
          ...actual,
          categorias: actual.categorias.map((item) => item.id === editandoId ? { ...item, nombre: nombreNormalizado, descripcion: descripcion.trim() } : item),
          productos: actual.productos.map((producto) => producto.categoria === anterior ? { ...producto, categoria: nombreNormalizado } : producto),
        };
      });
      setModal(false);
      setMensaje(editandoId === null ? 'Categoría creada.' : 'Categoría actualizada.');
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo guardar la categoría.');
    }
  };

  const eliminar = async (id: number) => {
    const categoria = categorias.find((item) => item.id === id);
    if (!categoria) return;
    if (categoria.cantidadProductos > 0) {
      setMensaje('No puedes eliminar una categoría utilizada por productos.');
      return;
    }
    if (!window.confirm('¿Eliminar esta categoría?')) return;
    try {
      const respuesta = await fetch(`/api/categories/${id}`, { method: 'DELETE', credentials: 'same-origin' });
      if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => null) as { message?: string } | null;
        throw new Error(error?.message ?? 'No se pudo eliminar la categoría.');
      }
      actualizarBaseDatos((actual) => ({ ...actual, categorias: actual.categorias.filter((item) => item.id !== id) }));
      setMensaje('Categoría eliminada.');
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : 'No se pudo eliminar la categoría.');
    }
  };

  return (
    <main className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-primary">Inventario</p>
          <h1 className="text-2xl font-bold text-text-primary">Categorías</h1>
          <p className="mt-1 text-sm text-text-secondary">Organización de productos por tipo.</p>
        </div>
        <button type="button" onClick={abrirNuevo} className="btn-primario inline-flex items-center gap-2">
          <Plus size={18} /> Nueva categoría
        </button>
      </div>

      {mensaje && <p role="status" className="mb-4 rounded-lg border border-dark-border bg-white px-4 py-3 text-sm text-text-secondary">{mensaje}</p>}

      <div className="overflow-hidden rounded-xl border border-dark-border bg-white">
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(120px,2fr)_7rem_9rem] gap-4 border-b border-dark-border bg-[#f7f4fa] px-5 py-3 text-xs font-bold uppercase text-text-muted sm:grid">
          <span>Categoría</span><span>Descripción</span><span className="text-right">Productos</span><span className="text-right">Acciones</span>
        </div>
        {categorias.map((categoria) => (
          <div key={categoria.id} className="grid grid-cols-2 gap-2 border-b border-dark-border px-5 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(120px,2fr)_7rem_9rem] sm:items-center sm:gap-4">
            <span className="font-semibold text-text-primary">{categoria.nombre}</span>
            <span className="row-span-2 text-sm text-text-secondary sm:row-span-1">{categoria.descripcion}</span>
            <span className="text-sm font-bold text-text-primary sm:text-right">{categoria.cantidadProductos} productos</span>
            <div className="flex justify-end gap-1">
              <button type="button" onClick={() => editar(categoria.id)} className="rounded-lg p-2 text-text-secondary hover:bg-surface hover:text-primary">
                <Pencil size={16} />
              </button>
              <button type="button" onClick={() => eliminar(categoria.id)} className="rounded-lg p-2 text-text-secondary hover:bg-rose-50 hover:text-rose-700">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(false); }}>
          <form onSubmit={guardar} className="w-full max-w-lg rounded-xl border border-dark-border bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-text-primary">{editandoId === null ? 'Nueva categoría' : 'Editar categoría'}</h2>
              <button type="button" onClick={() => setModal(false)} className="rounded-lg p-2 text-text-secondary">
                <X size={20} />
              </button>
            </div>
            <div className="grid gap-3">
              <input required value={nombre} onChange={(event) => setNombre(event.target.value)} className="input-grande" placeholder="Nombre" />
              <textarea value={descripcion} onChange={(event) => setDescripcion(event.target.value)} className="input-grande min-h-24 resize-y" placeholder="Descripción" />
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setModal(false)} className="btn-secundario flex-1">Cancelar</button>
              <button type="submit" className="btn-primario flex-1">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}