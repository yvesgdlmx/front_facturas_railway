import { useState, useEffect } from 'react';
import Descarga from '../components/Descarga';
import Periodo from '../components/Periodo';
import clienteAxios from '../config/clienteAxios';
import TablaConsumoMaterial from '../components/tables/TablaConsumoMaterial';
import PdfConsumoMaterial from '../components/pdf_components/PdfConsumoMaterial';

const InkConsumoMaterial = () => {
  const [fallo, setFallo] = useState(false);
  const [intento, reintentar] = useState(0);
  const [cargando, setCargando] = useState(true);
  // Estados locales: se calcula el mes anterior al actual por defecto
  const [mes, setMes] = useState(() => {
    const fechaActual = new Date();
    const mesAnterior = fechaActual.getMonth();
    return (mesAnterior + 1).toString().padStart(2, '0');
  });

  const [ano, setAno] = useState(() => {
    const fechaActual = new Date();
    let anoAnterior = fechaActual.getFullYear();
    if (fechaActual.getMonth() === 0) {
      anoAnterior = fechaActual.getFullYear() - 1;
    }
    return anoAnterior.toString();
  });

  const [registros, setRegistros] = useState([]);
  const [datosPdf, setDatosPdf] = useState([]);
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [columnaBusqueda, setColumnaBusqueda] = useState("material");
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 20;


  // Mapeo de columnas para la búsqueda
  const mapeoColumnas = {
    material: "Material",
    capa: "Capa",
    sku: "SKU",
    base: "Base",
    tipo: "Tipo",
    cantidad: "Cantidad",
    costo: "Costo"
  };

  // Manejadores para los select y el input de búsqueda
  const manejarCambioMes = (e) => {
    setMes(e.target.value);
    setPaginaActual(1);
  };

  const manejarCambioAno = (e) => {
    setAno(e.target.value);
    setPaginaActual(1);
  };

  const manejarCambioBusqueda = (e) => {
    setTextoBusqueda(e.target.value);
    setPaginaActual(1);
  };

  const manejarCambioColumnaBusqueda = (e) => {
    setColumnaBusqueda(e.target.value);
    setPaginaActual(1);
  };

  // Función para obtener registros del consumo de material
  useEffect(() => {
    const obtenerRegistros = async (control) => {
      try {
        const { data } = await clienteAxios(`/consumo-material/get-month/${mes}/${ano}`, { signal: control.signal });
        if (control.signal.aborted) return;
        setRegistros(data);
        setDatosPdf(data);
      } catch (error) {
        if (control.signal.aborted) return;
        setFallo(true);
        console.error('Error al obtener registros:', error);
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    };
    const control = new AbortController();
    setFallo(false);
    setCargando(true);
    setRegistros([]);
    setDatosPdf([]);
    obtenerRegistros(control);
    return () => control.abort();
  }, [mes, ano, intento]);

  // Filtrado de registros según el texto de búsqueda y la columna seleccionada
  const registrosFiltrados = registros.filter((registro) => {
    const columnaSeleccionada = mapeoColumnas[columnaBusqueda];
    const valorColumna = registro[columnaSeleccionada];

    if (valorColumna === null || valorColumna === undefined) return false;

    return valorColumna.toString().toLowerCase().includes(textoBusqueda.toLowerCase());
  });

  // Cálculos de paginación
  const totalRegistros = registrosFiltrados.length;
  const totalPaginas = Math.ceil(registrosFiltrados.length / registrosPorPagina);
  const indiceUltimoRegistro = paginaActual * registrosPorPagina;
  const indicePrimerRegistro = indiceUltimoRegistro - registrosPorPagina;
  const registrosActuales = registrosFiltrados.slice(indicePrimerRegistro, indiceUltimoRegistro);

  const paginar = (nuevaPagina) => {
    setPaginaActual(nuevaPagina);
  };



  return (
    <div className="reporte">
      <div className="encabezado">
        <h1>Consumo de material</h1>
        <Periodo mes={mes} ano={ano} onMesChange={manejarCambioMes} onAnoChange={manejarCambioAno} />
      </div>
      {fallo && <p role="alert">No se pudo cargar el período. Revisa la conexión y <button onClick={() => reintentar(n => n + 1)}>vuelve a intentarlo</button>.</p>}
      <div className="encabezado">
        <h2>Consumos</h2>
        <div className="acciones">
          <Descarga documento={<PdfConsumoMaterial data={datosPdf} mes={mes} ano={ano} />} archivo={`consumo_material_${mes}_${ano}.pdf`}
            disponible={!cargando && !fallo && datosPdf?.length > 0} texto="Descargar PDF" />
        </div>
      </div>
      <TablaConsumoMaterial
        mes={mes}
        onMesChange={manejarCambioMes}
        ano={ano}
        onAnoChange={manejarCambioAno}
        textoBusqueda={textoBusqueda}
        onBusquedaChange={manejarCambioBusqueda}
        columnaBusqueda={columnaBusqueda}
        onColumnaBusquedaChange={manejarCambioColumnaBusqueda}
        fallo={fallo}
        cargando={cargando}
        registrosActuales={registrosActuales}
        totalRegistros={totalRegistros}
        indicePrimerRegistro={indicePrimerRegistro}
        indiceUltimoRegistro={indiceUltimoRegistro}
        totalPaginas={totalPaginas}
        paginaActual={paginaActual}
        paginar={paginar}
      />
    </div>
  );
};

export default InkConsumoMaterial;