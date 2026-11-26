import { createContext, useContext } from 'react';
import type { Categoria, Compra, HistorialPrecio, Producto, Proveedor } from './datosPrueba';

export interface BaseDatos {
  productos: Producto[];
  proveedores: Proveedor[];
  categorias: Categoria[];
  compras: Compra[];
  historialPrecios: HistorialPrecio[];
  productosArchivados: number[];
}

export interface ContextoBaseDatos {
  baseDatos: BaseDatos;
  actualizarBaseDatos: (siguiente: BaseDatos | ((actual: BaseDatos) => BaseDatos)) => void;
  restablecerBaseDatos: () => void;
}

export const Contexto = createContext<ContextoBaseDatos | null>(null);

export function useBaseDatos() {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error('useBaseDatos debe utilizarse dentro de BaseDatosProvider.');
  }
  return contexto;
}
