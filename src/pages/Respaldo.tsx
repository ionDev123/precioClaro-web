import { useRef, useState, type ChangeEvent } from 'react';
import { Database, Download, RotateCcw, Upload } from 'lucide-react';
import { useBaseDatos, type BaseDatos } from '../data/baseDatosStore';

function Respaldo() {
  const { baseDatos, actualizarBaseDatos, restablecerBaseDatos } = useBaseDatos();
  const inputArchivo = useRef<HTMLInputElement>(null);
  const [mensaje, setMensaje] = useState('');
  const activos = baseDatos.productos.length - baseDatos.productosArchivados.length;

  const exportar = () => {
    const archivo = new Blob([JSON.stringify(baseDatos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `precio-claro-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    enlace.click();
    URL.revokeObjectURL(url);
    setMensaje('Respaldo exportado correctamente.');
  };

  const importar = async (event: ChangeEvent<HTMLInputElement>) => {
    const archivo = event.target.files?.[0];
    event.target.value = '';
    if (!archivo) return;

    try {
      const datos: unknown = JSON.parse(await archivo.text());
      if (!datos || typeof datos !== 'object') throw new Error('Formato inválido');
      const candidato = datos as Partial<BaseDatos>;
      const tablas = ['productos', 'proveedores', 'categorias', 'compras', 'historialPrecios', 'productosArchivados'] as const;
      if (!tablas.every((tabla) => Array.isArray(candidato[tabla]))) throw new Error('Faltan tablas');
      actualizarBaseDatos(candidato as BaseDatos);
      setMensaje('Respaldo importado correctamente.');
    } catch {
      setMensaje('No se pudo importar: el archivo no tiene un formato de Precio Claro válido.');
    }
  };

  const restablecer = () => {
    if (!window.confirm('Se reemplazarán los datos actuales por los datos de demostración. ¿Continuar?')) return;
    restablecerBaseDatos();
    setMensaje('Se restauraron los datos de demostración.');
  };

  return (
    <main className="mx-auto max-w-3xl">
      <h1 className="titulo-pantalla">Respaldo de Datos</h1>

      <section className="card">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-white">
            <Database size={24} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Base de datos de demostración</p>
            <p className="font-bold text-text-primary">Guardado automático en este dispositivo</p>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ['Productos activos', activos],
            ['Compras', baseDatos.compras.length],
            ['Proveedores', baseDatos.proveedores.length],
            ['Categorías', baseDatos.categorias.length],
            ['Historiales', baseDatos.historialPrecios.length],
            ['Archivados', baseDatos.productosArchivados.length],
          ].map(([etiqueta, cantidad]) => (
            <div key={etiqueta} className="rounded-lg border border-dark-border bg-surface p-3">
              <p className="text-xs text-text-secondary">{etiqueta}</p>
              <p className="mt-1 text-xl font-bold text-text-primary">{cantidad}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <button type="button" onClick={exportar} className="btn-primario flex w-full items-center justify-center gap-2">
            <Download size={19} aria-hidden="true" /> Exportar respaldo JSON
          </button>
          <button type="button" onClick={() => inputArchivo.current?.click()} className="btn-secundario flex w-full items-center justify-center gap-2">
            <Upload size={19} aria-hidden="true" /> Importar respaldo JSON
          </button>
          <input ref={inputArchivo} type="file" accept="application/json,.json" className="sr-only" onChange={importar} />
          <button type="button" onClick={restablecer} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dark-border px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-surface">
            <RotateCcw size={17} aria-hidden="true" /> Restablecer datos de demostración
          </button>
        </div>
        {mensaje && <p role="status" className="mt-4 text-sm text-text-secondary">{mensaje}</p>}
      </section>
    </main>
  );
}

export default Respaldo;