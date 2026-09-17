import { useEffect, useState, type FormEvent } from "react";
import { Search, Plus, Save, X } from "lucide-react";
import ProductoCard from "../components/ProductoCard";
import {
    categorias,
    productos,
    proveedores,
    type Producto,
} from "../data/datosPrueba";

const filtros = [
    { id: "todos", label: "Todos" },
    { id: "verde", label: "Sin vencer" },
    { id: "amarillo", label: "Próximos" },
    { id: "rojo", label: "Urgentes" },
];

type FormularioProducto = {
    nombre: string;
    codigoBarras: string;
    categoria: string;
    proveedor: string;
    costo: string;
    margen: string;
    tieneVencimiento: boolean;
    fechaVencimiento: string;
};

const formularioInicial = (): FormularioProducto => ({
    nombre: "",
    codigoBarras: "",
    categoria: categorias[0]?.nombre ?? "",
    proveedor: proveedores[0]?.nombre ?? "",
    costo: "",
    margen: "30",
    tieneVencimiento: false,
    fechaVencimiento: "",
});

function Productos() {
    const [productosRegistrados, setProductosRegistrados] = useState<Producto[]>(() => {
        const guardados = localStorage.getItem("productos-registrados");
        return guardados
            ? [...productos, ...(JSON.parse(guardados) as Producto[])]
            : productos;
    });
    const [busqueda, setBusqueda] = useState("");
    const [filtro, setFiltro] = useState("todos");
    const [modalAbierto, setModalAbierto] = useState(false);
    const [formulario, setFormulario] = useState<FormularioProducto>(formularioInicial);

    useEffect(() => {
        const productosNuevos = productosRegistrados.filter(
            (producto) => !productos.some((base) => base.id === producto.id),
        );
        localStorage.setItem(
            "productos-registrados",
            JSON.stringify(productosNuevos),
        );
    }, [productosRegistrados]);


    const productosFiltrados = productosRegistrados
        .filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
        .filter((p) => filtro === "todos" || p.estado === filtro);

    const cambiarEstadoProducto = (id: number) => {
        setProductosRegistrados((productosActuales) =>
            productosActuales.map((producto) => {
                if (producto.id !== id) return producto;

                const nuevoEstado =
                    producto.estado === "verde"
                        ? "amarillo"
                        : producto.estado === "amarillo"
                          ? "rojo"
                          : "verde";

                return { ...producto, estado: nuevoEstado };
            }),
        );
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
            id:
                Math.max(
                    ...productosRegistrados.map((producto) => producto.id),
                    0,
                ) + 1,
            nombre: formulario.nombre.trim(),
            categoria: formulario.categoria,
            precio: costoNumerico * (1 + margenNumerico / 100),
            costoPromedio: costoNumerico,
            margen: margenNumerico,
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

        setProductosRegistrados((productosActuales) => [
            ...productosActuales,
            nuevoProducto,
        ]);
        setFormulario(formularioInicial());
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {productosFiltrados.length > 0 ? (
                    productosFiltrados.map((producto) => (
                        <ProductoCard
                            key={producto.id}
                            producto={producto}
                            onCambiarEstado={cambiarEstadoProducto}
                        />
                    ))
                ) : (
                    <p className="col-span-full rounded-lg border border-dashed border-dark-border p-8 text-center text-text-secondary">
                        No hay productos para este filtro.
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
                                    Registrar producto
                                </h2>
                                <p className="mt-1 text-sm text-text-muted">
                                    Añade los datos básicos del producto.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalAbierto(false)}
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
                                        {categorias.map((item) => (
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
                                        {proveedores.map((item) => (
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
                                    Guardar producto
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
