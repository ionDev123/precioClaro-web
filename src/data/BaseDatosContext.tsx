import { useEffect, useState, type ReactNode } from 'react';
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

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_BASE_DATOS, JSON.stringify(baseDatos));
    } catch (error) {
      console.error('No se pudo guardar la base de datos local.', error);
    }
  }, [baseDatos]);

  const actualizarBaseDatos = (siguiente: BaseDatos | ((actual: BaseDatos) => BaseDatos)) => {
    setBaseDatos((actual) => typeof siguiente === 'function' ? siguiente(actual) : siguiente);
  };

  const restablecerBaseDatos = () => actualizarBaseDatos(datosIniciales);

  return (
    <Contexto.Provider value={{ baseDatos, actualizarBaseDatos, restablecerBaseDatos }}>
      {children}
    </Contexto.Provider>
  );
}
