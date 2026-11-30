import { createContext, useContext } from 'react';
import type { Categoria, Compra, HistorialPrecio, Producto, Proveedor } from './datosPrueba';

export interface MovimientoStock {
  id: number;
  productoId: number;
  tipo: 'entrada' | 'salida' | 'ajuste' | 'perdida';
  cantidad: number;
  stockAnterior: number;
  stockNuevo: number;
  motivo: string;
  usuario: string;
  fecha: string;
}

export interface BaseDatos {
  productos: Producto[];
  proveedores: Proveedor[];
  categorias: Categoria[];
  compras: Compra[];
  historialPrecios: HistorialPrecio[];
  movimientosStock: MovimientoStock[];
  productosArchivados: number[];
}

export interface ContextoBaseDatos {
  baseDatos: BaseDatos;
  estadoBackend: 'conectando' | 'conectado' | 'sin-conexion' | 'conflicto';
  actualizarBaseDatos: (siguiente: BaseDatos | ((actual: BaseDatos) => BaseDatos)) => void;
  restablecerBaseDatos: () => void;
}

export const Contexto = createContext<ContextoBaseDatos | null>(null);

export function useBaseDatos() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useBaseDatos debe utilizarse dentro de BaseDatosProvider.');
  return contexto;
}
