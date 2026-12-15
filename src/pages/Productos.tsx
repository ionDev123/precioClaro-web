import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Plus, Save, X, Pencil, Archive, ArchiveRestore, Printer, Minus, FileText, ScanLine } from "lucide-react";
import ProductoCard from "../components/ProductoCard";
import type { Categoria, Producto, Proveedor } from "../data/datosPrueba";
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
    precioNormal: string;
    precioPromocional: string;
    margen: string;
    fechaInicioPromocion: string;
    fechaFinPromocion: string;
    stock: string;
    stockMinimo: string;
    tieneVencimiento: boolean;
    fechaVencimiento: string;
};

const formularioInicial = (categorias: Categoria[], proveedores: Proveedor[]): FormularioProducto => ({
    nombre: "",
    imagen: "",
    codigoBarras: "",
    categoria: categorias[0]?.nombre ?? "",
    proveedor: proveedores[0]?.nombre ?? "",
    costo: "",
    precioNormal: "",
    precioPromocional: "",
    margen: "30",
    fechaInicioPromocion: "",
    fechaFinPromocion: "",
    stock: "0",
    stockMinimo: "0",
    tieneVencimiento: false,
    fechaVencimiento: "",
});

interface LectorCamara {
    decodeFromConstraints(
        constraints: MediaStreamConstraints,
        video: HTMLVideoElement,
        callback: (resultado: { getText(): string } | undefined, error: Error | undefined) => void,
    ): Promise<unknown>;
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
    const [modoCamara, setModoCamara] = useState(false);
    const videoCamaraRef = useRef<HTMLVideoElement>(null);
    const lectorCamaraRef = useRef<LectorCamara | null>(null);
    const controlesCamaraRef = useRef<{ stop(): void } | null>(null);
    const bufferUsbRef = useRef("");
    const temporizadorUsbRef = useRef<number | null>(null);
    const [cantidadesTicket, setCantidadesTicket] = useState<Record<number, number>>({});
    const [formulario, setFormulario] = useState<FormularioProducto>(() => formularioInicial([], []));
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
            precioNormal: String(producto.precio),
            precioPromocional: producto.precioPromocional != null ? String(producto.precioPromocional) : '',
            margen: String(producto.margen),
            stock: String(producto.stock),
            stockMinimo: String(producto.stockMinimo),
            fechaInicioPromocion: producto.fechaInicioPromocion ?? '',
            fechaFinPromocion: producto.fechaFinPromocion ?? '',
            tieneVencimiento: producto.tieneVencimiento,
            fechaVencimiento: producto.fechaVencimiento ?? '',
        });
        setModalAbierto(true);
    };

    const abrirNuevoProducto = () => {
        setProductoEditadoId(null);
        setFormulario(formularioInicial(baseDatos.categorias, baseDatos.proveedores));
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

    const manejarCambioImagen = async (event: ChangeEvent<HTMLInputElement>) => {
        const archivo = event.target.files?.[0];
        if (!archivo) return;
        if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(archivo.type)) {
            window.alert("Selecciona una imagen JPG, PNG, WEBP o GIF.");
            return;
        }
        if (archivo.size > 8 * 1024 * 1024) {
            window.alert("La imagen original supera el máximo de 8 MB.");
            return;
        }
        const urlTemporal = URL.createObjectURL(archivo);
        try {
            const imagen = new Image();
            imagen.src = urlTemporal;
            await imagen.decode();

            const escala = Math.min(1, 1600 / Math.max(imagen.naturalWidth, imagen.naturalHeight));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(imagen.naturalWidth * escala));
            canvas.height = Math.max(1, Math.round(imagen.naturalHeight * escala));
            const contexto = canvas.getContext("2d");
            if (!contexto) throw new Error("No se pudo preparar la imagen.");
            contexto.fillStyle = "#ffffff";
            contexto.fillRect(0, 0, canvas.width, canvas.height);
            contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);

            let calidad = 0.86;
            let imagenJpeg = canvas.toDataURL("image/jpeg", calidad);
            while (imagenJpeg.length > 7_500_000 && calidad > 0.5) {
                calidad -= 0.08;
                imagenJpeg = canvas.toDataURL("image/jpeg", calidad);
            }
            if (!imagenJpeg.startsWith("data:image/jpeg;base64,/9j/")) {
                throw new Error("El navegador no pudo convertir la imagen a JPEG.");
            }
            if (imagenJpeg.length > 7_500_000) {
                throw new Error("La imagen convertida aún es demasiado grande.");
            }
            setFormulario((actual) => ({ ...actual, imagen: imagenJpeg }));
        } catch {
            window.alert("No se pudo convertir la imagen. Prueba con otro archivo JPG, PNG, WEBP o GIF.");
        } finally {
            URL.revokeObjectURL(urlTemporal);
            event.target.value = "";
        }
    };

    const registrarProducto = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nombre = formulario.nombre.trim();
        const costoNumerico = Number(formulario.costo);
        const precioNormalNumerico = Number(formulario.precioNormal);
        const precioPromocionalNumerico = formulario.precioPromocional.trim()
            ? Number(formulario.precioPromocional)
            : null;
        const stockNuevo = Number(formulario.stock);
        const stockMinimoNuevo = Number(formulario.stockMinimo);
        const productoExistente = productoEditadoId == null
            ? undefined
            : productosRegistrados.find((producto) => producto.id === productoEditadoId);

        if (!nombre) {
            window.alert('El nombre del producto es obligatorio.');
            return;
        }
        if (!formulario.categoria || (!baseDatos.categorias.some((item) => item.nombre === formulario.categoria)
            && productoExistente?.categoria !== formulario.categoria)) {
            window.alert('Selecciona una categoría existente del catálogo.');
            return;
        }
        if (!formulario.proveedor || (!baseDatos.proveedores.some((item) => item.nombre === formulario.proveedor)
            && productoExistente?.proveedor !== formulario.proveedor)) {
            window.alert('Selecciona un proveedor existente del catálogo.');
            return;
        }
        if (!Number.isFinite(costoNumerico) || costoNumerico < 0 || !Number.isInteger(stockNuevo) || stockNuevo < 0
            || !Number.isInteger(stockMinimoNuevo) || stockMinimoNuevo < 0) {
            window.alert('Costo y stock deben ser valores válidos no negativos; el stock debe ser entero.');
            return;
        }
        if (!Number.isFinite(precioNormalNumerico) || precioNormalNumerico < costoNumerico) {
            window.alert('El precio normal debe ser igual o mayor que el costo promedio.');
            return;
        }
        if (precioPromocionalNumerico != null && (!Number.isFinite(precioPromocionalNumerico) || precioPromocionalNumerico <= 0)) {
            window.alert('El precio promocional debe ser mayor que cero.');
            return;
        }
        if (precioPromocionalNumerico != null && precioPromocionalNumerico >= precioNormalNumerico) {
            window.alert('El precio promocional debe ser menor que el precio normal.');
            return;
        }
        if (formulario.tieneVencimiento && !formulario.fechaVencimiento) {
            window.alert('Indica la fecha de vencimiento del producto.');
            return;
        }
        if (formulario.fechaInicioPromocion && formulario.fechaFinPromocion
            && formulario.fechaFinPromocion < formulario.fechaInicioPromocion) {
            window.alert('La fecha final de promoción debe ser posterior a la fecha inicial.');
            return;
        }

        const margenNumerico = precioNormalNumerico > 0
            ? ((precioNormalNumerico - costoNumerico) / precioNormalNumerico) * 100
            : 0;
        const fechaLote = new Date().toISOString();
        const loteNuevo = `LOTE-${fechaLote.slice(0, 4)}${fechaLote.slice(5, 7)}${fechaLote.slice(8, 10)}${fechaLote.slice(11, 13)}${fechaLote.slice(14, 16)}${fechaLote.slice(17, 19)}`;

        const payload = {
            nombre,
            imagen: formulario.imagen.trim() || null,
            categoria: formulario.categoria,
            precio: precioNormalNumerico,
            precioPromocional: precioPromocionalNumerico,
            fechaInicioPromocion: precioPromocionalNumerico == null ? null : formulario.fechaInicioPromocion || null,
            fechaFinPromocion: precioPromocionalNumerico == null ? null : formulario.fechaFinPromocion || null,
            costoPromedio: costoNumerico,
            margen: margenNumerico,
            stock: stockNuevo,
            stockMinimo: stockMinimoNuevo,
            tieneVencimiento: formulario.tieneVencimiento,
            fechaVencimiento: formulario.tieneVencimiento ? formulario.fechaVencimiento : null,
            diasParaVencer: formulario.tieneVencimiento
                ? Math.ceil((new Date(`${formulario.fechaVencimiento}T00:00:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000)
                : null,
            lote: productoExistente?.lote ?? loteNuevo,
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
                body: JSON.stringify(payload),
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
            setFormulario(formularioInicial(baseDatos.categorias, baseDatos.proveedores));
            setProductoEditadoId(null);
            setModalAbierto(false);
        } catch (error) {
            window.alert(error instanceof Error ? error.message : 'No se pudo registrar el producto.');
        }
    };

    const normalizarCodigo = (codigo: string) => codigo
        .replace(/^[^0-9A-Za-z]+/, '')
        .replace(/[^0-9A-Za-z_-]/g, '')
        .trim();

    const buscarCodigo = (codigoLeido: string) => {
        const codigo = normalizarCodigo(codigoLeido);
        if (!codigo) return;
        setCodigoRapido(codigo);
        const existente = productosRegistrados.find((producto) => normalizarCodigo(producto.codigoBarras) === codigo);
        if (existente) {
            setCodigoRapidoAbierto(false);
            setModoCamara(false);
            controlesCamaraRef.current?.stop();
            controlesCamaraRef.current = null;
            navigate(`/productos/${existente.id}`);
            return;
        }
        setMensajeCodigo(`Código ${codigo} no registrado. Puedes crear un producto nuevo.`);
    };

    useEffect(() => {
        if (!codigoRapidoAbierto) return undefined;
        const capturarUsb = (event: KeyboardEvent) => {
            if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
            if (event.key === 'Enter') {
                if (bufferUsbRef.current) buscarCodigo(bufferUsbRef.current);
                bufferUsbRef.current = '';
                return;
            }
            if (event.key.length === 1) {
                bufferUsbRef.current += event.key;
                if (temporizadorUsbRef.current) window.clearTimeout(temporizadorUsbRef.current);
                temporizadorUsbRef.current = window.setTimeout(() => { bufferUsbRef.current = ''; }, 80);
            }
        };
        window.addEventListener('keydown', capturarUsb);
        return () => {
            window.removeEventListener('keydown', capturarUsb);
            if (temporizadorUsbRef.current) window.clearTimeout(temporizadorUsbRef.current);
        };
    }, [codigoRapidoAbierto, productosRegistrados]);

    const iniciarCamara = async () => {
        setMensajeCodigo('Abriendo cámara…');
        setModoCamara(true);
        try {
            await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
            await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
            if (!videoCamaraRef.current) throw new Error('No se pudo preparar el visor de cámara.');
            if (!navigator.mediaDevices?.getUserMedia) throw new Error('La cámara no está disponible en este navegador.');

            const { BrowserMultiFormatReader } = await import('@zxing/browser');
            lectorCamaraRef.current = new BrowserMultiFormatReader();
            const controles = await lectorCamaraRef.current.decodeFromConstraints(
                {
                    audio: false,
                    video: {
                        facingMode: { ideal: 'environment' },
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    },
                },
                videoCamaraRef.current,
                (resultado, error) => {
                    if (resultado) buscarCodigo(resultado.getText());
                    else if (error && error.name !== 'NotFoundException') setMensajeCodigo('Enfoca el código dentro del recuadro.');
                },
            );
            controlesCamaraRef.current = controles as unknown as { stop(): void };
            setMensajeCodigo('Cámara activa. Enfoca el código dentro del recuadro.');
        } catch (error) {
            setModoCamara(false);
            const mensaje = error instanceof DOMException && error.name === 'NotAllowedError'
                ? 'Permiso de cámara denegado. Actívalo en la configuración del navegador.'
                : error instanceof DOMException && error.name === 'NotFoundError'
                    ? 'No se encontró una cámara disponible.'
                    : error instanceof Error ? error.message : 'No se pudo iniciar la cámara.';
            setMensajeCodigo(mensaje);
        }
    };

    const detenerCamara = () => {
        controlesCamaraRef.current?.stop();
        controlesCamaraRef.current = null;
        lectorCamaraRef.current = null;
        const stream = videoCamaraRef.current?.srcObject as MediaStream | null;
        stream?.getTracks().forEach((track) => track.stop());
        if (videoCamaraRef.current) videoCamaraRef.current.srcObject = null;
        setModoCamara(false);
    };

    const buscarCodigoEscaneado = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const codigo = normalizarCodigo(codigoRapido);
        if (!codigo) return;
        buscarCodigo(codigo);
    };

    useEffect(() => {
        if (searchParams.get("nuevo") !== "1") return;
        setFormulario(formularioInicial(baseDatos.categorias, baseDatos.proveedores));
        setProductoEditadoId(null);
        setModalAbierto(true);
        setSearchParams({}, { replace: true });
    }, [searchParams, setSearchParams, baseDatos.categorias, baseDatos.proveedores]);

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
                onClick={abrirNuevoProducto}
                aria-label="Registrar producto"
                className="fixed bottom-6 right-6 w-16 h-16 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark flex items-center justify-center"
            >
                <Plus size={32} />
            </button>

            {codigoRapidoAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) { detenerCamara(); setCodigoRapidoAbierto(false); }
                }}>
                    <section role="dialog" aria-modal="true" aria-labelledby="codigo-rapido-titulo" className="w-full max-w-md rounded-xl border border-dark-border bg-white p-5 shadow-2xl">
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                                <h2 id="codigo-rapido-titulo" className="text-lg font-bold text-text-primary">Buscar o registrar código</h2>
                                <p className="mt-1 text-sm text-text-secondary">Usa un lector USB, escribe manualmente o activa la cámara.</p>
                            </div>
                            <button type="button" onClick={() => { detenerCamara(); setCodigoRapidoAbierto(false); }} aria-label="Cerrar escaneo" className="rounded-lg p-2 text-text-secondary hover:bg-surface"><X size={20} /></button>
                        </div>
                        {modoCamara && (
                            <div className="relative mb-3 overflow-hidden rounded-xl border border-primary/30 bg-black">
                                <video ref={videoCamaraRef} muted playsInline className="h-64 w-full object-cover" />
                                <div className="pointer-events-none absolute inset-10 rounded-lg border-2 border-dashed border-white/80" />
                            </div>
                        )}
                        {!modoCamara && (
                            <button type="button" onClick={() => void iniciarCamara()} className="btn-secundario mb-3 flex w-full items-center justify-center gap-2"><ScanLine size={18} />Activar cámara</button>
                        )}
                        {modoCamara && (
                            <button type="button" onClick={detenerCamara} className="btn-secundario mb-3 flex w-full items-center justify-center gap-2">Detener cámara</button>
                        )}
                        <form onSubmit={buscarCodigoEscaneado} className="space-y-3">
                            <label htmlFor="codigo-rapido" className="block text-sm font-semibold text-text-secondary">Código de barras</label>
                            <input id="codigo-rapido" type="text" inputMode="numeric" autoComplete="off" autoFocus={!modoCamara} value={codigoRapido} onChange={(event) => setCodigoRapido(normalizarCodigo(event.target.value))} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} className="input-grande text-lg" placeholder="Lector USB, cámara o escritura manual" />
                            <p className="text-xs text-text-muted">El lector USB debe terminar con Enter. El código se limpia automáticamente.</p>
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
                                onClick={() => { setModalAbierto(false); setProductoEditadoId(null); setFormulario(formularioInicial(baseDatos.categorias, baseDatos.proveedores)); }}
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

                            <div>
                                <label htmlFor="imagen-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Imagen del producto</label>
                                {formulario.imagen && (
                                    <div className="mb-2 flex items-center gap-3">
                                        <img
                                            src={formulario.imagen}
                                            alt={`Vista previa de ${formulario.nombre}`}
                                            className="w-24 h-24 rounded-lg object-cover border border-dark-border bg-surface"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setFormulario({ ...formulario, imagen: "" })}
                                            aria-label="Eliminar imagen"
                                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>
                                )}
                                <input
                                    id="imagen-producto"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    onChange={manejarCambioImagen}
                                    className="block w-full text-sm text-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-dark"
                                />
                                <p className="mt-1 text-xs text-text-muted">Se convierte y guarda como JPEG Base64. Máximo original: 8 MB.</p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="categoria-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Categoría *</label>
                                    <select id="categoria-producto" required value={formulario.categoria} onChange={(event) => setFormulario({ ...formulario, categoria: event.target.value })} className="input-grande">
                                        <option value="">Selecciona una categoría</option>
                                        {formulario.categoria && !baseDatos.categorias.some((item) => item.nombre === formulario.categoria) && <option value={formulario.categoria}>{formulario.categoria} (actual)</option>}
                                        {baseDatos.categorias.map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="proveedor-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Proveedor *</label>
                                    <select id="proveedor-producto" required value={formulario.proveedor} onChange={(event) => setFormulario({ ...formulario, proveedor: event.target.value })} className="input-grande">
                                        <option value="">Selecciona un proveedor</option>
                                        {formulario.proveedor && !baseDatos.proveedores.some((item) => item.nombre === formulario.proveedor) && <option value={formulario.proveedor}>{formulario.proveedor} (actual)</option>}
                                        {baseDatos.proveedores.map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="costo-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Costo de compra *</label>
                                    <input id="costo-producto" type="number" min="0" step="0.01" required value={formulario.costo} onChange={(event) => setFormulario({ ...formulario, costo: event.target.value })} className="input-grande" placeholder="0.00" />
                                </div>
                                <div>
                                    <label htmlFor="precio-normal-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Precio de venta fijo *</label>
                                    <input id="precio-normal-producto" type="number" min="0.01" step="0.01" required value={formulario.precioNormal} onChange={(event) => setFormulario({ ...formulario, precioNormal: event.target.value })} className="input-grande" placeholder="Ej: 12.50" />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="codigo-barras-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Código de barras</label>
                                <input id="codigo-barras-producto" type="text" maxLength={100} value={formulario.codigoBarras} onChange={(event) => setFormulario({ ...formulario, codigoBarras: event.target.value })} className="input-grande" placeholder="Opcional" />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="stock-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Stock inicial *</label>
                                    <input id="stock-producto" type="number" min="0" max="1000000" step="1" required value={formulario.stock} onChange={(event) => setFormulario({ ...formulario, stock: event.target.value })} className="input-grande" />
                                </div>
                                <div>
                                    <label htmlFor="stock-minimo-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Stock mínimo *</label>
                                    <input id="stock-minimo-producto" type="number" min="0" max="1000000" step="1" required value={formulario.stockMinimo} onChange={(event) => setFormulario({ ...formulario, stockMinimo: event.target.value })} className="input-grande" />
                                </div>
                            </div>

                            <div className="rounded-lg border border-[#d9c9ee] bg-[#f7f2fc] px-4 py-3">
                                <p className="text-xs font-bold uppercase text-[#7046a6]">Sugerencias redondeadas</p>
                                <div className="mt-2 grid grid-cols-3 gap-2">
                                    {[20, 30, 40].map((porcentaje) => {
                                        const sugerencia = Math.ceil((Number(formulario.costo || 0) * (1 + porcentaje / 100)) * 2) / 2;
                                        return (
                                            <button key={porcentaje} type="button" onClick={() => setFormulario({ ...formulario, precioNormal: sugerencia.toFixed(2) })} className="rounded-lg border border-[#d9c9ee] bg-white px-2 py-2 text-center hover:border-primary">
                                                <span className="block text-[10px] text-text-muted">+{porcentaje}%</span>
                                                <strong className="block text-sm text-primary">Bs. {sugerencia.toFixed(2)}</strong>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="precio-promocional-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Precio promocional fijo</label>
                                    <input id="precio-promocional-producto" type="number" min="0.01" step="0.01" value={formulario.precioPromocional} onChange={(event) => setFormulario({ ...formulario, precioPromocional: event.target.value })} className="input-grande" placeholder="Opcional" />
                                </div>
                                <div>
                                    <label htmlFor="fecha-inicio-promocion" className="mb-1 block text-sm font-semibold text-text-secondary">Desde</label>
                                    <input id="fecha-inicio-promocion" type="date" value={formulario.fechaInicioPromocion} onChange={(event) => setFormulario({ ...formulario, fechaInicioPromocion: event.target.value })} className="input-grande" />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="fecha-fin-promocion" className="mb-1 block text-sm font-semibold text-text-secondary">Hasta</label>
                                <input id="fecha-fin-promocion" type="date" value={formulario.fechaFinPromocion} onChange={(event) => setFormulario({ ...formulario, fechaFinPromocion: event.target.value })} className="input-grande" />
                            </div>

                            <div className="rounded-lg border border-dark-border p-3">
                                <label htmlFor="tiene-vencimiento-producto" className="flex items-center gap-2 text-sm font-semibold text-text-secondary">
                                    <input id="tiene-vencimiento-producto" type="checkbox" checked={formulario.tieneVencimiento} onChange={(event) => setFormulario({ ...formulario, tieneVencimiento: event.target.checked, fechaVencimiento: event.target.checked ? formulario.fechaVencimiento : '' })} className="h-4 w-4 accent-primary" />
                                    El producto tiene vencimiento
                                </label>
                                {formulario.tieneVencimiento && (
                                    <div className="mt-3">
                                        <label htmlFor="fecha-vencimiento-producto" className="mb-1 block text-sm font-semibold text-text-secondary">Fecha de vencimiento *</label>
                                        <input id="fecha-vencimiento-producto" type="date" required value={formulario.fechaVencimiento} onChange={(event) => setFormulario({ ...formulario, fechaVencimiento: event.target.value })} className="input-grande" />
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button type="button" onClick={() => { setModalAbierto(false); setProductoEditadoId(null); setFormulario(formularioInicial(baseDatos.categorias, baseDatos.proveedores)); }} className="btn-secundario flex-1">Cancelar</button>
                                <button type="submit" disabled={!baseDatos.categorias.length || !baseDatos.proveedores.length} className="btn-primario inline-flex flex-1 items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">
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
