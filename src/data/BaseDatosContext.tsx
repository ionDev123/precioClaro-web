import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  categorias as categoriasIniciales,
  compras as comprasIniciales,
  historialPrecios as historialPreciosIniciales,
  productos as productosIniciales,
  proveedores as proveedoresIniciales,
  type Producto,
} from './datosPrueba';
import { Contexto, type BaseDatos } from './baseDatosStore';

const CLAVE_BASE_DATOS = 'precio-claro-base-datos-v1';

const datosIniciales: BaseDatos = {
  productos: productosIniciales,
  proveedores: proveedoresIniciales,
  categorias: categoriasIniciales,
  compras: comprasIniciales,
  historialPrecios: historialPreciosIniciales,
  movimientosStock: [],
  productosArchivados: [],
};

function cargarBaseDatos(): BaseDatos {
  try {
    const guardados = localStorage.getItem(CLAVE_BASE_DATOS);
    if (guardados) {
      const parseados = JSON.parse(guardados) as Partial<BaseDatos>;
      return {
        ...datosIniciales,
        ...parseados,
        productos: Array.isArray(parseados.productos) ? parseados.productos : datosIniciales.productos,
        proveedores: Array.isArray(parseados.proveedores) ? parseados.proveedores : datosIniciales.proveedores,
        categorias: Array.isArray(parseados.categorias) ? parseados.categorias : datosIniciales.categorias,
        compras: Array.isArray(parseados.compras) ? parseados.compras : datosIniciales.compras,
        historialPrecios: Array.isArray(parseados.historialPrecios) ? parseados.historialPrecios : datosIniciales.historialPrecios,
        movimientosStock: Array.isArray(parseados.movimientosStock) ? parseados.movimientosStock : [],
        productosArchivados: Array.isArray(parseados.productosArchivados) ? parseados.productosArchivados : [],
      };
    }

    const productosGuardados = localStorage.getItem('productos-registrados');
    const archivados = localStorage.getItem('productos-eliminados');
    return {
      ...datosIniciales,
      productos: productosGuardados
        ? [...productosIniciales, ...(JSON.parse(productosGuardados) as Producto[])]
        : productosIniciales,
      productosArchivados: archivados ? (JSON.parse(archivados) as number[]) : [],
    };
  } catch {
    return datosIniciales;
  }
}

export function BaseDatosProvider({ children }: { children: ReactNode }) {
  const [baseDatos, setBaseDatos] = useState<BaseDatos>(cargarBaseDatos);
  const [estadoBackend, setEstadoBackend] = useState<'conectando' | 'conectado' | 'sin-conexion' | 'conflicto'>('conectando');
  const [sincronizacionLista, setSincronizacionLista] = useState(false);
  const revisionRef = useRef(0);
  const snapshotGuardadoRef = useRef('');
  const colaSincronizacionRef = useRef(Promise.resolve());

  useEffect(() => {
    let activo = true;
    const conectar = async () => {
      try {
        const respuesta = await fetch('/api/data');
        if (!respuesta.ok) throw new Error('No se pudo leer la base de datos del servidor.');
        const remoto = await respuesta.json() as { initialized: boolean; revision: number; data: BaseDatos };
        if (!activo) return;

        if (remoto.initialized) {
          revisionRef.current = remoto.revision;
          snapshotGuardadoRef.current = JSON.stringify(remoto.data);
          setBaseDatos(remoto.data);
        } else {
          const inicial = cargarBaseDatos();
          const guardado = await fetch('/api/data', {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', 'If-Match': String(remoto.revision) },
            body: JSON.stringify(inicial),
          });
          if (!guardado.ok) throw new Error('No se pudieron guardar los datos iniciales.');
          const resultado = await guardado.json() as { revision: number };
          revisionRef.current = resultado.revision;
          snapshotGuardadoRef.current = JSON.stringify(inicial);
          setBaseDatos(inicial);
        }
        setEstadoBackend('conectado');
      } catch (error) {
        if (activo) {
          console.warn('Precio Claro continúa en modo local:', error);
          setEstadoBackend('sin-conexion');
        }
      } finally {
        if (activo) setSincronizacionLista(true);
      }
    };

    void conectar();
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    if (!sincronizacionLista) return;
    try {
      localStorage.setItem(CLAVE_BASE_DATOS, JSON.stringify(baseDatos));
    } catch (error) {
      console.error('No se pudo guardar la base de datos local.', error);
    }

    const snapshot = JSON.stringify(baseDatos);
    if (estadoBackend !== 'conectado' || snapshot === snapshotGuardadoRef.current) return;
    colaSincronizacionRef.current = colaSincronizacionRef.current.then(async () => {
      const respuesta = await fetch('/api/data', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'If-Match': String(revisionRef.current) },
        body: snapshot,
      });
      if (respuesta.status === 401) {
        window.dispatchEvent(new Event('precio-claro-sesion-expirada'));
        throw new Error('La sesión expiró. Vuelve a iniciar sesión.');
      }
      if (respuesta.status === 409) {
        window.dispatchEvent(new Event('precio-claro-conflicto-datos'));
        setEstadoBackend('conflicto');
        return;
      }
      if (!respuesta.ok) throw new Error('No se pudo sincronizar la base de datos.');
      const resultado = await respuesta.json() as { revision: number };
      revisionRef.current = resultado.revision;
      snapshotGuardadoRef.current = snapshot;
    }).catch((error: unknown) => {
      console.error('No se pudo sincronizar con SQLite:', error);
      if (!(error instanceof Error && error.message.includes('sesión expiró'))) setEstadoBackend('sin-conexion');
    });
    return undefined;
  }, [baseDatos, estadoBackend, sincronizacionLista]);

  const actualizarBaseDatos = (siguiente: BaseDatos | ((actual: BaseDatos) => BaseDatos)) => {
    setBaseDatos((actual) => typeof siguiente === 'function' ? siguiente(actual) : siguiente);
  };

  const restablecerBaseDatos = () => actualizarBaseDatos(datosIniciales);

  return (
    <Contexto.Provider value={{ baseDatos, estadoBackend, actualizarBaseDatos, restablecerBaseDatos }}>
      {children}
    </Contexto.Provider>
  );
}
