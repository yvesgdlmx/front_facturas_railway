import { formatoFecha } from '../components/formatoFecha.js';
import { calcularTotales } from '../components/totalesFacturas';
import { useState, useEffect, useMemo } from 'react';
import Periodo from '../components/Periodo';
import { useLocation } from 'react-router-dom';
import DescargaFacturas from '../components/DescargaFacturas';
import clienteAxios from '../config/clienteAxios';
import Totales from '../components/Totales';
import TablaFacturas from '../components/tables/TablaFacturas';
import ListaFacturas from '../components/listas/ListaFacturas';
const InkNoCobrados = () => {
  const [fallo, setFallo] = useState(false);
  const [intento, reintentar] = useState(0);
  const [cargando, setCargando] = useState(true);
  // Estados locales: se calcula el mes anterior al actual por defecto
  const { state } = useLocation();
  const [mes, setMes] = useState(() => {
    if (state?.mes) return state.mes;
    const fechaActual = new Date();
    const mesActual = fechaActual.getMonth() + 1; // getMonth es 0-indexado
    const mesAnterior = mesActual === 1 ? 12 : mesActual - 1;
    return mesAnterior < 10 ? `0${mesAnterior}` : `${mesAnterior}`;
  });
  const [ano, setAno] = useState(() => {
    if (state?.ano) return state.ano;
    const fechaActual = new Date();
    const mesActual = fechaActual.getMonth() + 1;
    const anoActual = fechaActual.getFullYear();
    // Si el mes actual es enero, el mes anterior es diciembre del año pasado
    return mesActual === 1 ? anoActual - 1 : anoActual;
  });
  const [registros, setRegistros] = useState([]);
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [columnaBusqueda, setColumnaBusqueda] = useState("fecha");
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 8;

  // Mapeo de columnas para la búsqueda
  const mapeoColumnas = {
    fecha: "ShipDate",
    patient: "Patient",
    coatingsTotal: "CoatingsPrice",
    tintTotal: "TintPrice",
    poder: "Poder",
    tat: "TAT",
    lensTotal: "LensPrice"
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
  // Función para obtener registros y filtrar únicamente los no cobrados
  useEffect(() => {
    const obtenerRegistros = async (control) => {
      try {
        const { data } = await clienteAxios(`/orders/get-month/${ano}/${mes}`, { signal: control.signal, params: { vista: "facturas" } });
        if (control.signal.aborted) return;
        // Filtrar registros donde LensPrice, CoatingsPrice y TintPrice sean 0
        const registrosNoCobrados = data.filter(registro =>
          parseFloat(registro.LensPrice || 0) === 0 &&
          parseFloat(registro.CoatingsPrice || 0) === 0 &&
          parseFloat(registro.TintPrice || 0) === 0
        );
        // Ordenar los registros (por ejemplo, por Patient)
        const registrosOrdenados = registrosNoCobrados.sort((a, b) => {
          const patientA = parseFloat(a.Patient) || 0;
          const patientB = parseFloat(b.Patient) || 0;
          return patientA - patientB;
        });
        setRegistros(registrosOrdenados);
      } catch (error) {
        if (control.signal.aborted) return;
        setFallo(true);
        console.error("Error al obtener los registros:", error);
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    };
    const control = new AbortController();
    setFallo(false);
    setCargando(true);
    setRegistros([]);
    obtenerRegistros(control);
    return () => control.abort();
  }, [mes, ano, intento]);
  // Filtrado de registros según el texto de búsqueda y la columna seleccionada
  const busqueda = textoBusqueda.toLowerCase();
  const columna = mapeoColumnas[columnaBusqueda];
  const registrosFiltrados = useMemo(() => {
    if (!busqueda.trim()) return registros;
    return registros.filter(r => r[columna] && (String(r[columna]).toLowerCase().includes(busqueda) ||
      (columna === 'ShipDate' && formatoFecha(r[columna]).includes(busqueda))));
  }, [registros, columna, busqueda]);
  // Cálculos de paginación
  const totalPaginas = Math.ceil(registrosFiltrados.length / registrosPorPagina);
  const indiceUltimoRegistro = paginaActual * registrosPorPagina;
  const indicePrimerRegistro = indiceUltimoRegistro - registrosPorPagina;
  const registrosActuales = registrosFiltrados.slice(indicePrimerRegistro, indiceUltimoRegistro);
  const paginar = (nuevaPagina) => {
    if (nuevaPagina > 0 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };
  // Cálculo de totales (en InkNoCobrados)
  const { totalLensPrice, totalCoatingsPrice, totalTintPrice, totalClickFee } = useMemo(
    () => calcularTotales(registros), [registros]
  );
  const totalGeneral = totalLensPrice;
  return (
    <div className="reporte">
      <div className="encabezado">
        <h1>Overview</h1>
        <Periodo mes={mes} ano={ano} onMesChange={manejarCambioMes} onAnoChange={manejarCambioAno} />
      </div>
      {fallo && <p role="alert">Unable to load data for this period. Check your connection and <button onClick={() => reintentar(n => n + 1)}>try again</button>.</p>}
      {/* Sección de Totales */}
      <Totales pendiente={cargando || fallo}
        totalLensPrice={totalLensPrice}
        totalCoatingsPrice={totalCoatingsPrice}
        totalTintPrice={totalTintPrice}
        totalClickFee={totalClickFee}
        totalGeneral={totalGeneral}
      />
      <div className="encabezado">
        <h2>Invoices</h2>
        <div className="acciones">
          <DescargaFacturas tipo="noCobrados" datos={registros} archivo={`unpaid_${ano}_${mes}.pdf`}
            disponible={!cargando && !fallo && registros?.length > 0} texto="Download PDF" />
        </div>
      </div>
      {/* Vista de tabla para pantallas medianas y grandes */}
      <div className="hidden md:block">
        <TablaFacturas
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
          totalRegistros={registrosFiltrados.length}
          indicePrimerRegistro={indicePrimerRegistro}
          indiceUltimoRegistro={indiceUltimoRegistro}
          totalPaginas={totalPaginas}
          paginaActual={paginaActual}
          paginar={paginar}
        />
      </div>
      {/* Vista de lista (cards) para pantallas pequeñas */}
      <div className="block md:hidden">
        <ListaFacturas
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
          totalRegistros={registrosFiltrados.length}
          indicePrimerRegistro={indicePrimerRegistro}
          indiceUltimoRegistro={indiceUltimoRegistro}
          totalPaginas={totalPaginas}
          paginaActual={paginaActual}
          paginar={paginar}
        />
      </div>
    </div>
  );
};
export default InkNoCobrados;