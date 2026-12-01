export interface Producto {
  id: number;
  nombre: string;
  imagen?: string;
  categoria: string;
  precio: number;
  precioPromocional?: number | null;
  fechaInicioPromocion?: string | null;
  fechaFinPromocion?: string | null;
  costoPromedio: number;
  margen: number;
  stock: number;
  stockMinimo: number;
  tieneVencimiento: boolean;
  fechaVencimiento: string | null;
  diasParaVencer: number | null;
  estado: 'verde' | 'amarillo' | 'rojo';
  lote: string;
  proveedor: string;
  codigoBarras: string;
}

export interface Proveedor {
  id: number;
  nombre: string;
  telefono: string;
  direccion: string;
  email: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  cantidadProductos: number;
}

export interface Compra {
  id: number;
  productoId: number;
  numeroLote: string;
  fechaCompra: string;
  fechaVencimiento: string | null;
  cantidad: number;
  costoUnitario: number;
  costoTotal: number;
  numeroFactura: string;
  proveedor: string;
}

export interface HistorialPrecio {
  id: number;
  productoId?: number;
  fecha: string;
  precio: number;
  margen: number;
  proveedor: string;
}

export const productos: Producto[] = [
  {
    id: 1,
    nombre: "Arroz Roa 1kg",
    imagen: "/productos/arroz.jpg",
    categoria: "Abarrotes",
    precio: 2.50,
    costoPromedio: 1.85,
    margen: 26,
    stock: 100,
    stockMinimo: 20,
    tieneVencimiento: false,
    fechaVencimiento: null,
    diasParaVencer: null,
    estado: "verde",
    lote: "LOTE-00001",
    proveedor: "Distribuidora Alimenticia",
    codigoBarras: "7701201303105"
  },
  {
    id: 2,
    nombre: "Leche Alpina 1L",
    imagen: "/productos/leche.jpg",
    categoria: "Lácteos",
    precio: 3.80,
    costoPromedio: 2.85,
    margen: 25,
    stock: 50,
    stockMinimo: 10,
    tieneVencimiento: true,
    fechaVencimiento: "2026-09-20",
    diasParaVencer: 3,
    estado: "rojo",
    lote: "LOTE-00002",
    proveedor: "Lácteos La Sierra",
    codigoBarras: "7701001000123"
  },
  {
    id: 3,
    nombre: "Queso Campesino 500g",
    imagen: "/productos/queso.jpg",
    categoria: "Lácteos",
    precio: 8.20,
    costoPromedio: 6.97,
    margen: 15,
    stock: 30,
    stockMinimo: 5,
    tieneVencimiento: true,
    fechaVencimiento: "2026-09-27",
    diasParaVencer: 10,
    estado: "amarillo",
    lote: "LOTE-00003",
    proveedor: "Lácteos La Sierra",
    codigoBarras: "7701001000456"
  },
  {
    id: 4,
    nombre: "Aceite Girasol 900ml",
    imagen: "/productos/aceite.jpg",
    categoria: "Abarrotes",
    precio: 4.10,
    costoPromedio: 2.87,
    margen: 30,
    stock: 80,
    stockMinimo: 15,
    tieneVencimiento: false,
    fechaVencimiento: null,
    diasParaVencer: null,
    estado: "verde",
    lote: "LOTE-00004",
    proveedor: "Distribuidora Alimenticia",
    codigoBarras: "7701201303456"
  },
  {
    id: 5,
    nombre: "Yogurt Alpina Fresa 1L",
    imagen: "/productos/yogur.jpg",
    categoria: "Lácteos",
    precio: 2.80,
    costoPromedio: 1.96,
    margen: 30,
    stock: 60,
    stockMinimo: 12,
    tieneVencimiento: true,
    fechaVencimiento: "2026-10-07",
    diasParaVencer: 20,
    estado: "verde",
    lote: "LOTE-00005",
    proveedor: "Lácteos La Sierra",
    codigoBarras: "7701001000789"
  }
];

export const proveedores: Proveedor[] = [
  {
    id: 1,
    nombre: "Distribuidora Alimenticia",
    telefono: "2-123456",
    direccion: "Calle 45 #23-12",
    email: "ventas@distal.com"
  },
  {
    id: 2,
    nombre: "Lácteos La Sierra",
    telefono: "2-987654",
    direccion: "Carrera 8 #12-34",
    email: "info@lacteoslasierra.com"
  },
  {
    id: 3,
    nombre: "Mayorista del Sur",
    telefono: "2-456789",
    direccion: "Av. 6 de Agosto #100",
    email: "contacto@mayoristasur.com"
  }
];

export const categorias: Categoria[] = [
  { id: 1, nombre: "Abarrotes", descripcion: "Arroz, fideos, enlatados", cantidadProductos: 12 },
  { id: 2, nombre: "Lácteos", descripcion: "Leche, yogur, quesos", cantidadProductos: 8 },
  { id: 3, nombre: "Bebidas", descripcion: "Gaseosas, jugos, aguas", cantidadProductos: 6 },
  { id: 4, nombre: "Tés y Mates", descripcion: "Infusiones, té, mate", cantidadProductos: 4 },
  { id: 5, nombre: "Limpieza", descripcion: "Jabones, detergentes", cantidadProductos: 5 }
];

export const compras: Compra[] = [
  {
    id: 1,
    productoId: 1,
    numeroLote: "LOTE-00001",
    fechaCompra: "2026-06-15",
    fechaVencimiento: null,
    cantidad: 10,
    costoUnitario: 1.80,
    costoTotal: 18.00,
    numeroFactura: "FAC-00001",
    proveedor: "Distribuidora Alimenticia"
  },
  {
    id: 2,
    productoId: 1,
    numeroLote: "LOTE-00002",
    fechaCompra: "2026-07-10",
    fechaVencimiento: null,
    cantidad: 5,
    costoUnitario: 1.90,
    costoTotal: 9.50,
    numeroFactura: "FAC-00002",
    proveedor: "Distribuidora Alimenticia"
  }
];

export const historialPrecios: HistorialPrecio[] = [
  { id: 1, productoId: 1, fecha: "2026-07-15", precio: 2.50, margen: 26, proveedor: "Distribuidora Alimenticia" },
  { id: 2, productoId: 1, fecha: "2026-07-10", precio: 2.30, margen: 22, proveedor: "Distribuidora Alimenticia" },
  { id: 3, productoId: 1, fecha: "2026-07-01", precio: 2.10, margen: 18, proveedor: "Mayorista del Sur" },
  { id: 4, productoId: 1, fecha: "2026-06-20", precio: 1.90, margen: 14, proveedor: "Distribuidora Alimenticia" }
];