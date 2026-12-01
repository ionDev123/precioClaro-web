import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Plus, Save, X, ImagePlus, Pencil, Archive, ArchiveRestore, Printer, Minus, FileText, ScanLine } from "lucide-react";
import ProductoCard from "../components/ProductoCard";
import {
    categorias,
    proveedores,
    type Producto,
} from "../data/datosPrueba";
import { useBaseDatos } from "../data/baseDatosStore";
import { useRole } from "../components/RoleAccess";

const filtros = [
    { id: "todos", label: "Todos" },
    { id: "normal", label: "Stock suficiente" },
    { id: "bajo", label: "Stock bajo" },
];

type FormularioProducto = {
    nombre: string;
    imagen: string;
    codigoBarras: string;
    categoria: string;
    proveedor: string;
    costo: string;
    margen: string;
    stock: string;
    stockMinimo: string;
};

const formularioInicial = (): FormularioProducto => ({
    nombre: "",
    imagen: "",
    codigoBarras: "",
    categoria: categorias[0]?.nombre ?? "",
    proveedor: proveedores[0]?.nombre ?? "",
    costo: "",
    margen: "30",
    stock: "0",
    stockMinimo: "0",
});

async function comprimirImagen(file: File): Promise<string> {
    const bitmap = await createImageBitmap(file);
    const escala = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    const contexto = canvas.getContext("2d");

    if (!contexto) {
        bitmap.close();
        throw new Error("No se pudo procesar la imagen.");
    }

    contexto.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.75);
}

function Productos() {
    const { baseDatos, actualizarBaseDatos } = useBaseDatos();
    const role = useRole();
    const navigate = useNavigate();
    const productosRegistrados = baseDatos.productos;
    const productosEliminados = baseDatos.productosArchivados;
    const [busqueda, setBusqueda] = useState("");
    const [filtro, setFiltro] = useState("todos");
    const [mostrarArchivados, setMostrarArchivados] = useState(false);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const [ticketAbierto, setTicketAbierto] = useState(false);
    const [codigoRapidoAbierto, setCodigoRapidoAbierto] = useState(false);
    const [codigoRapido, setCodigoRapido] = useState("");
    const [mensajeCodigo, setMensajeCodigo] = useState("");
    const [cantidadesTicket, setCantidadesTicket] = useState<Record<number, number>>({});
    const [formulario, setFormulario] = useState<FormularioProducto>(formularioInicial);
    const [productoEditadoId, setProductoEditadoId] = useState<number | null>(null);

    const productosFiltrados = productosRegistrados
        .filter((producto) => productosEliminados.includes(producto.id) === mostrarArchivados)
        .filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
        .filter((p) => filtro === "todos" || (filtro === "bajo" ? p.stock <= p.stockMinimo : p.stock > p.stockMinimo));

    const productosStockBajo = productosRegistrados.filter((producto) =>
        !productosEliminados.includes(producto.id) && producto.stock <= producto.stockMinimo,
    );

    const editarProducto = (producto: Producto) => {
        setProductoEditadoId(producto.id);
        setFormulario({
            nombre: producto.nombre,
            imagen: producto.imagen ?? "",
            codigoBarras: producto.codigoBarras,
            categoria: producto.categoria,
            proveedor: producto.proveedor,
            costo: String(producto.costoPromedio),
            margen: String(producto.margen),
            stock: String(producto.stock),
            stockMinimo: String(producto.stockMinimo),
        });
        setModalAbierto(true);
    };

    const cambiarEstadoArchivado = async (id: number) => {
        const estabaArchivado = baseDatos.productosArchivados.includes(id);
        try {
            const respuesta = await fetch(`/api/inventory/products/${id}/${estabaArchivado ? 'restore' : 'archive'}`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
            });
            if (!respuesta.ok) {
                const error = await respuesta.json().catch(() => null) as { message?: string } | null;
                throw new Error(error?.message ?? 'No se pudo cambiar el estado del producto.');
            }
            actualizarBaseDatos((actual) => ({
                ...actual,
                productosArchivados: estabaArchivado
                    ? actual.productosArchivados.filter((productoId) => productoId !== id)
                    : [...actual.productosArchivados.filter((productoId) => productoId !== id), id],
            }));
        } catch (error) {
            window.alert(error instanceof Error ? error.message : 'No se pudo cambiar el estado del producto.');
        }
    };

    const cambiarCantidadTicket = (id: number, cantidad: number) => {
        setCantidadesTicket((actual) => {
            if (cantidad <= 0) {
                const siguiente = { ...actual };
                delete siguiente[id];
                return siguiente;
            }
            return { ...actual, [id]: Math.floor(cantidad) };
        });
    };

    const imprimirTicket = async () => {
        const lineas = productosRegistrados
            .filter((producto) => cantidadesTicket[producto.id] > 0)
            .map((producto) => ({ producto, cantidad: cantidadesTicket[producto.id] }));
        if (!lineas.length) return;

        const total = lineas.reduce((suma, linea) => suma + linea.producto.precio * linea.cantidad, 0);
        const alto = Math.max(100, 72 + lineas.length * 11);
        const { jsPDF } = await import("jspdf");
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, alto] });
        const ancho = 80;
        let y = 10;

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(14);
        pdf.text("PRECIO CLARO", ancho / 2, y, { align: "center" });
        y += 7;
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.text("LISTADO DE PRODUCTOS", ancho / 2, y, { align: "center" });
        y += 6;
        pdf.text(new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" }).format(new Date()), ancho / 2, y, { align: "center" });
        y += 5;
        pdf.setLineWidth(0.3);
        pdf.line(5, y, 75, y);
        y += 6;

        for (const { producto, cantidad } of lineas) {
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(9);
            const nombre = pdf.splitTextToSize(producto.nombre, 68) as string[];
            pdf.text(nombre, 5, y);
            y += nombre.length * 4;
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.text(`${cantidad} x Bs. ${producto.precio.toFixed(2)}`, 5, y);
            pdf.text(`Bs. ${(producto.precio * cantidad).toFixed(2)}`, 75, y, { align: "right" });
            y += 6;
        }

        pdf.line(5, y, 75, y);
        y += 7;
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(11);
        pdf.text("TOTAL", 5, y);
        pdf.text(`Bs. ${total.toFixed(2)}`, 75, y, { align: "right" });
        y += 8;
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.text(`${lineas.length} productos · ${lineas.reduce((suma, linea) => suma + linea.cantidad, 0)} unidades`, ancho / 2, y, { align: "center" });
        pdf.save(`listado-productos-${new Date().toISOString().slice(0, 10)}.pdf`);
    };

    const registrarProducto = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const costoNumerico = Number(formulario.costo);
        const margenNumerico = Number(formulario.margen);
                const stockNuevo = Number(formulario.stock);
                const stockMinimoNuevo = Number(formulario.stockMinimo);

        const nuevoProducto: Producto = {
            id: productoEditadoId ?? Math.max(
                    ...productosRegistrados.map((producto) => producto.id),
                    0,
                ) + 1,
            nombre: formulario.nombre.trim(),
            imagen: formulario.imagen,
            categoria: formulario.categoria,
            precio: costoNumerico * (1 + margenNumerico / 100),
            costoPromedio: costoNumerico,
            margen: margenNumerico,
            stock: stockNuevo,
            stockMinimo: stockMinimoNuevo,
            tieneVencimiento: false,
            fechaVencimiento: null,
            diasParaVencer: null,
            estado: stockNuevo <= stockMinimoNuevo ? "rojo" : "verde",
            lote: `LOTE-${String(productosRegistrados.length + 1).padStart(5, "0")}`,
            proveedor: formulario.proveedor,
            codigoBarras: formulario.codigoBarras.trim(),
        };

        try {
            const respuesta = await fetch(productoEditadoId === null
                ? '/api/inventory/products'
                : `/api/inventory/products/${productoEditadoId}`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nuevoProducto),
            });
            if (!respuesta.ok) {
                const error = await respuesta.json().catch(() => null) as { message?: string } | null;
                throw new Error(error?.message ?? 'No se pudo registrar el producto.');
            }
            const productoGuardado = await respuesta.json() as Producto;
            actualizarBaseDatos((actual) => ({
                ...actual,
                productos: productoEditadoId === null
                    ? [...actual.productos, productoGuardado]
                    : actual.productos.map((producto) => producto.id === productoEditadoId ? productoGuardado : producto),
            }));
            setFormulario(formularioInicial());
            setProductoEditadoId(null);
            setModalAbierto(false);
        } catch (error) {
            window.alert(error instanceof Error ? error.message : 'No se pudo registrar el producto.');
        }
    };

    const buscarCodigoEscaneado = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const codigo = codigoRapido.trim();
        if (!codigo) return;
        const existente = productosRegistrados.find((producto) => producto.codigoBarras === codigo);
        if (existente) {
            setCodigoRapidoAbierto(false);
            setCodigoRapido("");
            navigate(`/productos/${existente.id}`);
            return;
        }
        setFormulario({ ...formularioInicial(), codigoBarras: codigo });
        setProductoEditadoId(null);
        setCodigoRapidoAbierto(false);
        setModalAbierto(true);
        setCodigoRapido("");
        setMensajeCodigo("");
    };

    useEffect(() => {
        if (searchParams.get("nuevo") !== "1") return;
        setFormulario(formularioInicial());
        setProductoEditadoId(null);
        setModalAbierto(true);
        setSearchParams({}, { replace: true });
    }, [searchParams, setSearchParams]);

    return (
        <div>
            <h1 className="titulo-pantalla">Productos</h1>

            {productosStockBajo.length > 0 && !mostrarArchivados && (
                <section role="status" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
                    <div>
                        <p className="font-bold text-rose-900">{productosStockBajo.length} productos necesitan reposición</p>
                        <p className="mt-0.5 text-sm text-rose-800">El stock está en el mínimo o por debajo.</p>
                    </div>
                    <button type="button" onClick={() => setFiltro(filtro === "bajo" ? "todos" : "bajo")} className="rounded-md border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-900 hover:bg-rose-100">
                        {filtro === "bajo" ? "Ver todos" : "Ver stock bajo"}
                    </button>
                </section>
            )}

            <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                <div className="flex-1 relative">
                    <Search
                        size={20}
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"
                    />
                    <input
                        type="text"
                        placeholder="Buscar producto..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="input-grande pl-10"
                    />
                </div>
                <button type="button" onClick={() => setTicketAbierto(true)} className="btn-secundario inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap">
                    <Printer size={18} aria-hidden="true" /> Imprimir listado
                </button>
                <button type="button" onClick={() => { setMensajeCodigo(""); setCodigoRapidoAbierto(true); }} className="btn-secundario inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap">
                    <ScanLine size={18} aria-hidden="true" /> Leer código
                </button>
            </div>

            <div className="flex gap-2 mb-4 overflow-x-auto">
                {filtros.map((f) => (
                    <button
                        key={f.id}
                        onClick={() => setFiltro(f.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                            filtro === f.id
                                ? "bg-primary text-white"
                                : "bg-surface text-text-secondary hover:bg-border"
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {role !== 'staff' && <div className="mb-4 flex gap-2 border-b border-dark-border">
                <button type="button" onClick={() => setMostrarArchivados(false)} className={`border-b-2 px-3 py-2 text-sm font-semibold ${!mostrarArchivados ? "border-primary text-primary" : "border-transparent text-text-secondary"}`}>
                    Activos
                </button>
                <button type="button" onClick={() => setMostrarArchivados(true)} className={`border-b-2 px-3 py-2 text-sm font-semibold ${mostrarArchivados ? "border-primary text-primary" : "border-transparent text-text-secondary"}`}>
                    Archivados ({productosEliminados.length})
                </button>
            </div>}

            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {productosFiltrados.length > 0 ? (
                    productosFiltrados.map((producto) => (
                        <div key={producto.id} className="min-w-0">
                            <ProductoCard producto={producto} />
                            <div className="flex border-x border-b border-dark-border bg-white">
                                {role !== 'staff' && <>
                                    <button type="button" onClick={() => editarProducto(producto)} className="inline-flex flex-1 items-center justify-center gap-2 border-r border-dark-border px-3 py-2.5 text-sm font-semibold text-text-secondary hover:bg-dark-surface hover:text-primary">
                                        <Pencil size={15} aria-hidden="true" /> Editar
                                    </button>
                                    <button type="button" onClick={() => cambiarEstadoArchivado(producto.id)} className="inline-flex flex-1 items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-text-secondary hover:bg-dark-surface hover:text-primary">
                                        {mostrarArchivados ? <ArchiveRestore size={15} aria-hidden="true" /> : <Archive size={15} aria-hidden="true" />}
                                        {mostrarArchivados ? "Restaurar" : "Archivar"}
                                    </button>
                                </>}
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="col-span-full rounded-lg border border-dashed border-dark-border p-8 text-center text-text-secondary">
                        {mostrarArchivados ? "No hay productos archivados." : "No hay productos para este filtro."}
                    </p>
                )}
            </div>

            <button
                type="button"
                onClick={() => setModalAbierto(true)}
                aria-label="Registrar producto"
                className="fixed bottom-6 right-6 w-16 h-16 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark flex items-center justify-center"
            >
                <Plus size={32} />
            </button>

            {codigoRapidoAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setCodigoRapidoAbierto(false);
                }}>
                    <section role="dialog" aria-modal="true" aria-labelledby="codigo-rapido-titulo" className="w-full max-w-md rounded-xl border border-dark-border bg-white p-5 shadow-2xl">
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                                <h2 id="codigo-rapido-titulo" className="text-lg font-bold text-text-primary">Alta por código de barras</h2>
                                <p className="mt-1 text-sm text-text-secondary">Escanea con un lector conectado o escribe el código y presiona Enter.</p>
                            </div>
                            <button type="button" onClick={() => setCodigoRapidoAbierto(false)} aria-label="Cerrar escaneo" className="rounded-lg p-2 text-text-secondary hover:bg-surface"><X size={20} /></button>
                        </div>
                        <form onSubmit={buscarCodigoEscaneado} className="space-y-3">
                            <label htmlFor="codigo-rapido" className="block text-sm font-semibold text-text-secondary">Código de barras</label>
                            <input id="codigo-rapido" type="text" inputMode="numeric" autoComplete="off" autoFocus value={codigoRapido} onChange={(event) => setCodigoRapido(event.target.value)} className="input-grande text-lg" placeholder="Escanea aquí" />
                            {mensajeCodigo && <p role="alert" className="text-sm text-rose-700">{mensajeCodigo}</p>}
                            <div className="flex gap-2 pt-2">
                                <button type="button" onClick={() => setCodigoRapidoAbierto(false)} className="btn-secundario flex-1">Cancelar</button>
                                <button type="submit" disabled={!codigoRapido.trim()} className="btn-primario inline-flex flex-1 items-center justify-center gap-2 disabled:opacity-50"><ScanLine size={17} /> Buscar / continuar</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {ticketAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setTicketAbierto(false);
                }}>
                    <section role="dialog" aria-modal="true" aria-labelledby="ticket-titulo" className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-dark-border bg-dark-card shadow-2xl">
                        <header className="flex items-start justify-between border-b border-dark-border px-5 py-4">
                            <div>
                                <h2 id="ticket-titulo" className="text-xl font-bold text-text-primary">Listado para imprimir</h2>
                                <p className="mt-1 text-sm text-text-muted">Selecciona productos y cantidades para el ticket.</p>
                            </div>
                            <button type="button" onClick={() => setTicketAbierto(false)} aria-label="Cerrar listado" className="rounded-lg p-2 text-text-secondary hover:bg-dark-hover"><X size={20} /></button>
                        </header>

                        <div className="min-h-0 flex-1 overflow-y-auto divide-y divide-dark-border">
                            {productosRegistrados.filter((producto) => !productosEliminados.includes(producto.id)).map((producto) => {
                                const cantidad = cantidadesTicket[producto.id] ?? 0;
                                return (
                                    <div key={producto.id} className="flex items-center gap-3 px-5 py-3">
                                        <input type="checkbox" aria-label={`Incluir ${producto.nombre}`} checked={cantidad > 0} onChange={(event) => cambiarCantidadTicket(producto.id, event.target.checked ? 1 : 0)} className="h-5 w-5 accent-primary" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-text-primary">{producto.nombre}</p>
                                            <p className="text-xs text-text-muted">Bs. {producto.precio.toFixed(2)} c/u</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button type="button" aria-label={`Quitar una unidad de ${producto.nombre}`} disabled={cantidad === 0} onClick={() => cambiarCantidadTicket(producto.id, cantidad - 1)} className="rounded-md border border-dark-border p-1.5 text-text-secondary disabled:opacity-40"><Minus size={15} /></button>
                                            <input aria-label={`Cantidad de ${producto.nombre}`} type="number" min="0" step="1" value={cantidad} onChange={(event) => cambiarCantidadTicket(producto.id, Number(event.target.value))} className="w-14 rounded-md border border-dark-border bg-white px-2 py-1.5 text-center text-sm text-text-primary" />
                                            <button type="button" aria-label={`Agregar una unidad de ${producto.nombre}`} onClick={() => cambiarCantidadTicket(producto.id, cantidad + 1)} className="rounded-md border border-dark-border p-1.5 text-text-secondary"><Plus size={15} /></button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <footer className="border-t border-dark-border bg-dark-surface px-5 py-4">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="text-sm text-text-secondary">Total del listado</span>
                                <strong className="text-xl text-text-primary">Bs. {productosRegistrados.reduce((suma, producto) => suma + producto.precio * (cantidadesTicket[producto.id] ?? 0), 0).toFixed(2)}</strong>
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setTicketAbierto(false)} className="btn-secundario flex-1">Cerrar</button>
                                <button type="button" disabled={!Object.values(cantidadesTicket).some((cantidad) => cantidad > 0)} onClick={() => void imprimirTicket()} className="btn-primario inline-flex flex-1 items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">
                                    <FileText size={17} aria-hidden="true" /> Descargar PDF
                                </button>
                            </div>
                        </footer>
                    </section>
                </div>
            )}

            {modalAbierto && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget)
                            setModalAbierto(false);
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="registro-producto-titulo"
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-dark-border bg-dark-card p-5 shadow-2xl"
                    >
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2
                                    id="registro-producto-titulo"
                                    className="text-xl font-bold text-text-primary"
                                >
                                    {productoEditadoId === null ? "Registrar producto" : "Editar producto"}
                                </h2>
                                <p className="mt-1 text-sm text-text-muted">
                                    Añade los datos básicos del producto.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => { setModalAbierto(false); setProductoEditadoId(null); setFormulario(formularioInicial()); }}
                                aria-label="Cerrar ventana"
                                className="rounded-lg p-2 text-text-secondary hover:bg-dark-hover hover:text-text-primary"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={registrarProducto} className="space-y-4">
                            <div>
                                <label htmlFor="nombre-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Nombre del producto *</label>
                                <input id="nombre-producto" type="text" required autoFocus value={formulario.nombre} onChange={(event) => setFormulario({ ...formulario, nombre: event.target.value })} className="input-grande" placeholder="Ej.: Arroz Roa 1 kg" />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="costo-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Costo de compra *</label>
                                    <input id="costo-producto" type="number" min="0" step="0.01" required value={formulario.costo} onChange={(event) => setFormulario({ ...formulario, costo: event.target.value })} className="input-grande" placeholder="0.00" />
                                </div>
                                <div>
                                    <label htmlFor="margen-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Margen %</label>
                                    <input id="margen-producto" type="number" min="0" step="1" value={formulario.margen} onChange={(event) => setFormulario({ ...formulario, margen: event.target.value })} className="input-grande" />
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border border-[#d9c9ee] bg-[#f7f2fc] px-4 py-3">
                                <span className="text-sm font-semibold text-text-secondary">Precio de venta sugerido</span>
                                <strong className="text-xl text-primary">Bs. {(Number(formulario.costo || 0) * (1 + Number(formulario.margen || 0) / 100)).toFixed(2)}</strong>
                            </div>

                            <div>
                                <label htmlFor="stock-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Stock inicial</label>
                                <input id="stock-producto" type="number" min="0" step="1" value={formulario.stock} onChange={(event) => setFormulario({ ...formulario, stock: event.target.value })} className="input-grande" />
                            </div>

                            <details className="rounded-lg border border-dark-border bg-dark-surface">
                                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-text-secondary">Más detalles (foto, código, categoría, proveedor y vencimiento)</summary>
                                <div className="space-y-4 border-t border-dark-border p-4">
                                    <div className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3">
                                        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-white">
                                            {formulario.imagen ? <img src={formulario.imagen} alt="Vista previa del producto" className="h-full w-full object-cover" /> : <ImagePlus size={26} className="text-text-muted" aria-hidden="true" />}
                                        </div>
                                        <div>
                                            <label htmlFor="imagen-producto" className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dark-border px-3 py-2 text-sm font-semibold text-text-primary hover:bg-dark-hover">
                                                <ImagePlus size={16} aria-hidden="true" /> {formulario.imagen ? "Cambiar foto" : "Agregar foto"}
                                            </label>
                                            <input id="imagen-producto" type="file" accept="image/*" capture="environment" className="sr-only" onChange={async (event) => {
                                                const file = event.target.files?.[0];
                                                if (!file) return;
                                                try {
                                                    const imagen = await comprimirImagen(file);
                                                    setFormulario((actual) => ({ ...actual, imagen }));
                                                } catch {
                                                    window.alert("No se pudo cargar la imagen. Intenta con otro archivo.");
                                                }
                                            }} />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="codigo-producto" className="mb-1 block text-sm text-text-secondary">Código de barras</label>
                                        <input id="codigo-producto" type="text" value={formulario.codigoBarras} onChange={(event) => setFormulario({ ...formulario, codigoBarras: event.target.value })} className="input-grande" placeholder="Escanea o escribe el código" />
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="categoria-producto" className="mb-1 block text-sm text-text-secondary">Categoría</label>
                                            <select id="categoria-producto" value={formulario.categoria} onChange={(event) => setFormulario({ ...formulario, categoria: event.target.value })} className="input-grande">
                                                {baseDatos.categorias.map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label htmlFor="proveedor-producto" className="mb-1 block text-sm text-text-secondary">Proveedor</label>
                                            <select id="proveedor-producto" value={formulario.proveedor} onChange={(event) => setFormulario({ ...formulario, proveedor: event.target.value })} className="input-grande">
                                                {baseDatos.proveedores.map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="stock-minimo-producto" className="mb-1 block text-sm text-text-secondary">Avisar cuando el stock llegue a</label>
                                        <input id="stock-minimo-producto" type="number" min="0" step="1" value={formulario.stockMinimo} onChange={(event) => setFormulario({ ...formulario, stockMinimo: event.target.value })} className="input-grande" />
                                    </div>

                                </div>
                            </details>

                            <div className="flex gap-2 pt-2">
                                <button type="button" onClick={() => { setModalAbierto(false); setProductoEditadoId(null); setFormulario(formularioInicial()); }} className="btn-secundario flex-1">Cancelar</button>
                                <button type="submit" className="btn-primario inline-flex flex-1 items-center justify-center gap-2">
                                    <Save size={18} aria-hidden="true" /> {productoEditadoId === null ? "Guardar producto" : "Guardar cambios"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Productos;
