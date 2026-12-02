import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  categorias as categoriasIniciales,
  compras as comprasIniciales,
  historialPrecios as historialPreciosIniciales,
  productos as productosIniciales,
  proveedores as proveedoresIniciales,
  type Producto,
} from './datosPrueba';
import { Contexto, type BaseDatos, type EstadoBackend } from './baseDatosStore';

const CLAVE_BASE_DATOS = 'precio-claro-base-datos-v1';

class ErrorRespuestaApi extends Error {
  constructor(readonly status: number) {
    super(`La API respondió HTTP ${status}.`);
    this.name = 'ErrorRespuestaApi';
  }
}

async function leerSnapshotRemoto(): Promise<{ initialized: boolean; revision: number; data: BaseDatos }> {
  const respuesta = await fetch('/api/data', { credentials: 'same-origin' });
  if (!respuesta.ok) throw new ErrorRespuestaApi(respuesta.status);
  return await respuesta.json() as { initialized: boolean; revision: number; data: BaseDatos };
}

function mensajeErrorConexion(error: unknown) {
  if (error instanceof ErrorRespuestaApi) {
    if (error.status === 401) return 'La API no recibió una sesión válida. Inicia sesión de nuevo.';
    if (error.status === 403) return 'La API rechazó esta sesión o el origen de la solicitud.';
    if (error.status === 429) return 'La API limitó temporalmente las solicitudes. Espera un momento.';
    if (error.status >= 500) return `La API respondió con error ${error.status}. Intenta de nuevo más tarde.`;
    return `La API respondió con error ${error.status}.`;
  }
  return 'No se pudo conectar con la API. Comprueba tu conexión e inténtalo de nuevo.';
}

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
  const [estadoBackend, setEstadoBackend] = useState<EstadoBackend>('conectando');
  const [revisionLocal, setRevisionLocal] = useState(0);
  const [revisionRemota, setRevisionRemota] = useState<number | null>(null);
  const [detalleConexion, setDetalleConexion] = useState('Conectando con la API...');
  const [sincronizacionLista, setSincronizacionLista] = useState(false);
  const revisionRef = useRef(0);
  const snapshotGuardadoRef = useRef('');
  const colaSincronizacionRef = useRef(Promise.resolve());

  const recargarDatosRemotos = async () => {
    setEstadoBackend('conectando');
    setDetalleConexion('Consultando el servidor PostgreSQL...');
    try {
      const remoto = await leerSnapshotRemoto();
      revisionRef.current = remoto.revision;
      setRevisionLocal(remoto.revision);
      setRevisionRemota(remoto.revision);

      if (remoto.initialized) {
        setDetalleConexion('Conectado correctamente.');
        snapshotGuardadoRef.current = JSON.stringify(remoto.data);
        setBaseDatos(remoto.data);
        setEstadoBackend('conectado');
        try {
          localStorage.setItem(CLAVE_BASE_DATOS, JSON.stringify(remoto.data));
        } catch (error) {
          console.error('No se pudo actualizar la caché local.', error);
        }
      } else {
        setEstadoBackend('sin-conexion');
      }
    } catch (error) {
      console.warn('No se pudieron recargar los datos remotos:', error);
      setDetalleConexion(mensajeErrorConexion(error));
      if (error instanceof ErrorRespuestaApi && error.status === 401) {
        window.dispatchEvent(new Event('precio-claro-sesion-expirada'));
      }
      setEstadoBackend('sin-conexion');
    }
  };

  useEffect(() => {
    const solicitarRecarga = () => { void recargarDatosRemotos(); };
    window.addEventListener('precio-claro-recargar-datos', solicitarRecarga);
    return () => window.removeEventListener('precio-claro-recargar-datos', solicitarRecarga);
  }, []);

  useEffect(() => {
    let activo = true;
    const conectar = async () => {
      try {
        const remoto = await leerSnapshotRemoto();
        if (!activo) return;

        revisionRef.current = remoto.revision;
        setRevisionLocal(remoto.revision);
        setRevisionRemota(remoto.revision);

        if (remoto.initialized) {
          setDetalleConexion('Conectado correctamente.');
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
          setRevisionLocal(resultado.revision);
          setRevisionRemota(resultado.revision);
          snapshotGuardadoRef.current = JSON.stringify(inicial);
          setBaseDatos(inicial);
        }
        setEstadoBackend('conectado');
      } catch (error) {
        if (activo) {
          console.warn('Precio Claro continúa en modo local:', error);
          setDetalleConexion(mensajeErrorConexion(error));
          if (error instanceof ErrorRespuestaApi && error.status === 401) {
            window.dispatchEvent(new Event('precio-claro-sesion-expirada'));
          }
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
    if (estadoBackend === 'conflicto' || estadoBackend === 'sincronizando') return;
    if (estadoBackend !== 'conectado' || snapshot === snapshotGuardadoRef.current) return;

    colaSincronizacionRef.current = colaSincronizacionRef.current.then(async () => {
      setEstadoBackend('sincronizando');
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
        let remota = revisionRef.current;
        try {
          const detalle = await respuesta.json() as { revision?: number };
          if (typeof detalle.revision === 'number') remota = detalle.revision;
        } catch {
          // Se conservará la revisión conocida hasta que el usuario recargue.
        }
        setRevisionRemota(remota);
        setEstadoBackend('conflicto');
        window.dispatchEvent(new CustomEvent('precio-claro-conflicto-datos', {
          detail: { revisionLocal: revisionRef.current, revisionRemota: remota },
        }));
        return;
      }
      if (!respuesta.ok) throw new Error('No se pudo sincronizar la base de datos.');
      const resultado = await respuesta.json() as { revision: number };
      revisionRef.current = resultado.revision;
      setRevisionLocal(resultado.revision);
      setRevisionRemota(resultado.revision);
      snapshotGuardadoRef.current = snapshot;
      setEstadoBackend('conectado');
    }).catch((error: unknown) => {
      console.error('No se pudo sincronizar con PostgreSQL:', error);
      if (!(error instanceof Error && error.message.includes('sesión expiró'))) setEstadoBackend('sin-conexion');
    });
    return undefined;
  }, [baseDatos, estadoBackend, sincronizacionLista]);

  const actualizarBaseDatos = (siguiente: BaseDatos | ((actual: BaseDatos) => BaseDatos)) => {
    if (estadoBackend === 'conflicto') {
      window.dispatchEvent(new CustomEvent('precio-claro-conflicto-datos', {
        detail: { revisionLocal: revisionRef.current, revisionRemota: revisionRemota },
      }));
      return;
    }
    setBaseDatos((actual) => typeof siguiente === 'function' ? siguiente(actual) : siguiente);
  };

  const restablecerBaseDatos = () => {
    if (estadoBackend === 'conflicto') return;
    actualizarBaseDatos(datosIniciales);
  };

  return (
    <Contexto.Provider value={{
      baseDatos,
      estadoBackend,
      revisionLocal,
      revisionRemota,
      detalleConexion,
      actualizarBaseDatos,
      restablecerBaseDatos,
      recargarDatosRemotos,
    }}>
      {children}
    </Contexto.Provider>
  );
}
