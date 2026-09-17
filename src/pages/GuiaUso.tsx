import { Package, DollarSign, Camera, Save } from 'lucide-react';

function GuiaUso() {
  const secciones = [
    {
      icon: Package,
      titulo: 'Registro',
      descripcion: 'Agrega productos con nombre, precio, categoría y foto.'
    },
    {
      icon: DollarSign,
      titulo: 'Costos',
      descripcion: 'Registra compras y el sistema calcula el costo promedio.'
    },
    {
      icon: Camera,
      titulo: 'Consulta',
      descripcion: 'Escanea el código de barras para ver el precio al instante.'
    },
    {
      icon: Save,
      titulo: 'Respaldo',
      descripcion: 'Exporta tus datos para tener una copia de seguridad.'
    },
  ];

  return (
    <div>
      <h1 className="titulo-pantalla">Guía de Uso</h1>

      <div className="space-y-3">
        {secciones.map((sec, i) => {
          const Icon = sec.icon;
          return (
            <div key={i} className="card flex gap-4">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1">
                  {sec.titulo}
                </h3>
                <p className="text-sm text-text-secondary">
                  {sec.descripcion}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn-primario w-full mt-6">
        ENTENDIDO
      </button>
    </div>
  );
}

export default GuiaUso;