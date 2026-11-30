import { useState, type FormEvent } from "react";
import { Search, Plus, Save, X, ImagePlus, Pencil, Archive, ArchiveRestore } from "lucide-react";
import ProductoCard from "../components/ProductoCard";
import {
    categorias,
    proveedores,
    type Producto,
} from "../data/datosPrueba";
import { useBaseDatos } from "../data/baseDatosStore";

const filtros = [
    { id: "todos", label: "Todos" },
    { id: "verde", label: "Sin vencer" },
    { id: "amarillo", label: "Próximos" },
    { id: "rojo", label: "Urgentes" },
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
    tieneVencimiento: boolean;
    fechaVencimiento: string;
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
    tieneVencimiento: false,
    fechaVencimiento: "",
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
    const productosRegistrados = baseDatos.productos;
    const productosEliminados = baseDatos.productosArchivados;
    const [busqueda, setBusqueda] = useState("");
    const [filtro, setFiltro] = useState("todos");
    const [mostrarArchivados, setMostrarArchivados] = useState(false);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [formulario, setFormulario] = useState<FormularioProducto>(formularioInicial);
    const [productoEditadoId, setProductoEditadoId] = useState<number | null>(null);

    const productosFiltrados = productosRegistrados
        .filter((producto) => productosEliminados.includes(producto.id) === mostrarArchivados)
        .filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
        .filter((p) => filtro === "todos" || p.estado === filtro);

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
            tieneVencimiento: producto.tieneVencimiento,
            fechaVencimiento: producto.fechaVencimiento ?? "",
        });
        setModalAbierto(true);
    };

    const cambiarEstadoArchivado = (id: number) => {
        actualizarBaseDatos((actual) => ({
            ...actual,
            productosArchivados: actual.productosArchivados.includes(id)
                ? actual.productosArchivados.filter((productoId) => productoId !== id)
                : [...actual.productosArchivados, id],
        }));
    };

    const registrarProducto = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const fechaVencida =
            formulario.tieneVencimiento &&
            formulario.fechaVencimiento < new Date().toISOString().split("T")[0];

        if (
            fechaVencida &&
            !window.confirm(
                "La fecha de vencimiento ya pasó. ¿Quieres registrar el producto de todos modos?",
            )
        ) {
            return;
        }

        const costoNumerico = Number(formulario.costo);
        const margenNumerico = Number(formulario.margen);
        const diasParaVencer = formulario.fechaVencimiento
            ? Math.ceil(
                  (new Date(`${formulario.fechaVencimiento}T00:00:00`).getTime() -
                      Date.now()) /
                      86400000,
              )
            : null;
        const estado =
            !formulario.tieneVencimiento || !formulario.fechaVencimiento
                ? "verde"
                : diasParaVencer !== null && diasParaVencer <= 3
                  ? "rojo"
                  : diasParaVencer !== null && diasParaVencer <= 10
                    ? "amarillo"
                    : "verde";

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
            stock: Number(formulario.stock),
            stockMinimo: Number(formulario.stockMinimo),
            tieneVencimiento: formulario.tieneVencimiento,
            fechaVencimiento:
                formulario.tieneVencimiento && formulario.fechaVencimiento
                    ? formulario.fechaVencimiento
                    : null,
            diasParaVencer:
                formulario.tieneVencimiento && formulario.fechaVencimiento
                    ? diasParaVencer
                    : null,
            estado,
            lote: `LOTE-${String(productosRegistrados.length + 1).padStart(5, "0")}`,
            proveedor: formulario.proveedor,
            codigoBarras: formulario.codigoBarras.trim(),
        };

        actualizarBaseDatos((actual) => ({
            ...actual,
            productos: productoEditadoId === null
                ? [...actual.productos, nuevoProducto]
                : actual.productos.map((producto) => producto.id === productoEditadoId ? nuevoProducto : producto),
        }));
        setFormulario(formularioInicial());
        setProductoEditadoId(null);
        setModalAbierto(false);
    };

    return (
        <div>
            <h1 className="titulo-pantalla">Productos</h1>

            <div className="flex gap-2 mb-4">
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

            <div className="mb-4 flex gap-2 border-b border-dark-border">
                <button type="button" onClick={() => setMostrarArchivados(false)} className={`border-b-2 px-3 py-2 text-sm font-semibold ${!mostrarArchivados ? "border-primary text-primary" : "border-transparent text-text-secondary"}`}>
                    Activos
                </button>
                <button type="button" onClick={() => setMostrarArchivados(true)} className={`border-b-2 px-3 py-2 text-sm font-semibold ${mostrarArchivados ? "border-primary text-primary" : "border-transparent text-text-secondary"}`}>
                    Archivados ({productosEliminados.length})
                </button>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {productosFiltrados.length > 0 ? (
                    productosFiltrados.map((producto) => (
                        <div key={producto.id} className="min-w-0">
                            <ProductoCard producto={producto} />
                            <div className="flex border-x border-b border-dark-border bg-white">
                                <button type="button" onClick={() => editarProducto(producto)} className="inline-flex flex-1 items-center justify-center gap-2 border-r border-dark-border px-3 py-2.5 text-sm font-semibold text-text-secondary hover:bg-dark-surface hover:text-primary">
                                    <Pencil size={15} aria-hidden="true" /> Editar
                                </button>
                                <button type="button" onClick={() => cambiarEstadoArchivado(producto.id)} className="inline-flex flex-1 items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-text-secondary hover:bg-dark-surface hover:text-primary">
                                    {mostrarArchivados ? <ArchiveRestore size={15} aria-hidden="true" /> : <Archive size={15} aria-hidden="true" />}
                                    {mostrarArchivados ? "Restaurar" : "Archivar"}
                                </button>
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

                        <form
                            onSubmit={registrarProducto}
                            className="space-y-3"
                        >
                            <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-4 rounded-lg border border-dark-border bg-dark-surface p-3">
                                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-[#f1eee8]">
                                    {formulario.imagen ? (
                                        <img
                                            src={formulario.imagen}
                                            alt="Vista previa del producto"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImagePlus size={30} className="text-text-muted" aria-hidden="true" />
                                    )}
                                </div>
                                <div>
                                    <label
                                        htmlFor="imagen-producto"
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dark-border px-3 py-2 text-sm font-semibold text-text-primary hover:bg-dark-hover"
                                    >
                                        <ImagePlus size={16} aria-hidden="true" />
                                        {formulario.imagen ? "Cambiar foto" : "Agregar foto"}
                                    </label>
                                    <input
                                        id="imagen-producto"
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        className="sr-only"
                                        onChange={async (event) => {
                                            const file = event.target.files?.[0];
                                            if (!file) return;
                                            try {
                                                const imagen = await comprimirImagen(file);
                                                setFormulario((actual) => ({ ...actual, imagen }));
                                            } catch {
                                                window.alert("No se pudo cargar la imagen. Intenta con otro archivo.");
                                            }
                                        }}
                                    />
                                    <p className="mt-2 text-xs text-text-muted">
                                        Foto desde cámara o galería
                                    </p>
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="nombre-producto"
                                    className="mb-1 block text-sm text-text-secondary"
                                >
                                    Nombre del producto *
                                </label>
                                <input
                                    id="nombre-producto"
                                    type="text"
                                    required
                                    value={formulario.nombre}
                                    onChange={(event) =>
                                        setFormulario({
                                            ...formulario,
                                            nombre: event.target.value,
                                        })
                                    }
                                    className="input-grande"
                                    placeholder="Ej: Arroz Roa 1kg"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="codigo-producto"
                                    className="mb-1 block text-sm text-text-secondary"
                                >
                                    Código de barras
                                </label>
                                <input
                                    id="codigo-producto"
                                    type="text"
                                    value={formulario.codigoBarras}
                                    onChange={(event) =>
                                        setFormulario({
                                            ...formulario,
                                            codigoBarras: event.target.value,
                                        })
                                    }
                                    className="input-grande"
                                    placeholder="Ej: 7701201303105"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="categoria-producto"
                                        className="mb-1 block text-sm text-text-secondary"
                                    >
                                        Categoría
                                    </label>
                                    <select
                                        id="categoria-producto"
                                        value={formulario.categoria}
                                        onChange={(event) =>
                                            setFormulario({
                                                ...formulario,
                                                categoria: event.target.value,
                                            })
                                        }
                                        className="input-grande"
                                    >
                                        {baseDatos.categorias.map((item) => (
                                            <option key={item.id}>
                                                {item.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label
                                        htmlFor="proveedor-producto"
                                        className="mb-1 block text-sm text-text-secondary"
                                    >
                                        Proveedor
                                    </label>
                                    <select
                                        id="proveedor-producto"
                                        value={formulario.proveedor}
                                        onChange={(event) =>
                                            setFormulario({
                                                ...formulario,
                                                proveedor: event.target.value,
                                            })
                                        }
                                        className="input-grande"
                                    >
                                        {baseDatos.proveedores.map((item) => (
                                            <option key={item.id}>
                                                {item.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="costo-producto"
                                        className="mb-1 block text-sm text-text-secondary"
                                    >
                                        Costo promedio (Bs.) *
                                    </label>
                                    <input
                                        id="costo-producto"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={formulario.costo}
                                        onChange={(event) =>
                                            setFormulario({
                                                ...formulario,
                                                costo: event.target.value,
                                            })
                                        }
                                        className="input-grande"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="margen-producto"
                                        className="mb-1 block text-sm text-text-secondary"
                                    >
                                        Margen deseado (%)
                                    </label>
                                    <input
                                        id="margen-producto"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={formulario.margen}
                                        onChange={(event) =>
                                            setFormulario({
                                                ...formulario,
                                                margen: event.target.value,
                                            })
                                        }
                                        className="input-grande"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="stock-producto"
                                        className="mb-1 block text-sm text-text-secondary"
                                    >
                                        Stock
                                    </label>
                                    <input
                                        id="stock-producto"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={formulario.stock}
                                        onChange={(event) =>
                                            setFormulario({
                                                ...formulario,
                                                stock: event.target.value,
                                            })
                                        }
                                        className="input-grande"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="stock-minimo-producto"
                                        className="mb-1 block text-sm text-text-secondary"
                                    >
                                        Stock mínimo
                                    </label>
                                    <input
                                        id="stock-minimo-producto"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={formulario.stockMinimo}
                                        onChange={(event) =>
                                            setFormulario({
                                                ...formulario,
                                                stockMinimo: event.target.value,
                                            })
                                        }
                                        className="input-grande"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2 text-sm text-text-primary">
                                <input
                                    type="checkbox"
                                    checked={formulario.tieneVencimiento}
                                    onChange={(event) =>
                                        setFormulario({
                                            ...formulario,
                                            tieneVencimiento: event.target.checked,
                                        })
                                    }
                                    className="h-5 w-5"
                                />
                                Tiene fecha de vencimiento
                            </label>

                            {formulario.tieneVencimiento && (
                                <div>
                                    <label
                                        htmlFor="vencimiento-producto"
                                        className="mb-1 block text-sm text-text-secondary"
                                    >
                                        Fecha de vencimiento
                                    </label>
                                    <input
                                        id="vencimiento-producto"
                                        type="date"
                                        required
                                        value={formulario.fechaVencimiento}
                                        onChange={(event) =>
                                            setFormulario({
                                                ...formulario,
                                                fechaVencimiento: event.target.value,
                                            })
                                        }
                                        className="input-grande"
                                    />
                                </div>
                            )}

                            <div className="mt-6 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setModalAbierto(false)}
                                    className="btn-secundario flex-1"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primario flex-1 flex items-center justify-center gap-2"
                                >
                                    <Save size={20} />
                                    {productoEditadoId === null ? "Guardar producto" : "Guardar cambios"}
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
