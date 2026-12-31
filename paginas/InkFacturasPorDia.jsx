import { formatoFecha } from '../components/formatoFecha.js';
import { useState, useEffect } from 'react';
import Periodo from '../components/Periodo';
import { useLocation } from 'react-router-dom';
import DescargaFacturas from '../components/DescargaFacturas';
import clienteAxios from '../config/clienteAxios';
import TablaFacturasPorDia from '../components/tables/TablaFacturasPorDia';
import ListaFacturasPorDia from '../components/listas/ListaFacturasPorDia';
import Totales from '../components/Totales';
const InkFacturasPorDia = () => {
  const [fallo, setFallo] = useState(false);
  const [intento, reintentar] = useState(0);
  const [cargando, setCargando] = useState(true);
  // Estado para el mes (mes anterior por defecto)
  const { state } = useLocation();
  const [mes, setMes] = useState(() => {
    if (state?.mes) return state.mes;
    const fechaActual = new Date();
    const mesActual = fechaActual.getMonth() + 1;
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
  const [totalesPorDia, setTotalesPorDia] = useState([]);
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [columnaBusqueda, setColumnaBusqueda] = useState("fecha");
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 8;

  // Mapeo de columnas para filtrado
  const mapeoColumnas = {
    fecha: "fecha",
    coatingsTotal: "CoatingsPrice",
    tintTotal: "TintPrice",
    lensTotal: "LensPrice"
  };
  // Manejadores de cambios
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
  // Función para obtener registros y agruparlos por día (incluyendo click_fee)
  useEffect(() => {
    const obtenerYAgruparRegistros = async (control) => {
      try {
        const { data } = await clienteAxios(`/orders/get-month/${ano}/${mes}`, { signal: control.signal, params: { vista: "facturas" } });
        if (control.signal.aborted) return;
        // Agrupar por día utilizando la fecha formateada "yyyy-MM-dd"
        const agrupados = data.reduce((acc, registro) => {
          const fecha = new Date(registro.ShipDate);
          const mesLocal = String(fecha.getMonth() + 1).padStart(2, '0');
          const dia = String(fecha.getDate()).padStart(2, '0');
          const fechaFormateada = [fecha.getFullYear(), mesLocal, dia].join('-');
          if (!acc[fechaFormateada]) {
            acc[fechaFormateada] = {
              CoatingsPrice: 0,
              TintPrice: 0,
              LensPrice: 0,
              click_fee: 0
            };
          }
          acc[fechaFormateada].CoatingsPrice += parseFloat(registro.CoatingsPrice || 0);
          acc[fechaFormateada].TintPrice += parseFloat(registro.TintPrice || 0);
          acc[fechaFormateada].LensPrice += parseFloat(registro.LensPrice || 0);
          acc[fechaFormateada].click_fee += parseFloat(registro.click_fee || 0);
          return acc;
        }, {});
        const totales = Object.keys(agrupados).map(fecha => ({
          fecha,
          ...agrupados[fecha]
        }));
        totales.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
        setTotalesPorDia(totales);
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
    setTotalesPorDia([]);
    obtenerYAgruparRegistros(control);
    return () => control.abort();
  }, [mes, ano, intento]);
  // Filtrado de registros según texto y columna
  const registrosFiltrados = totalesPorDia.filter((registro) => {
    if (textoBusqueda.trim() === "") return true;
    const key = mapeoColumnas[columnaBusqueda];
    if (registro[key] !== undefined) {
      return String(registro[key]).toLowerCase().includes(textoBusqueda.toLowerCase()) ||
        (key === 'fecha' && formatoFecha(registro[key]).includes(textoBusqueda));
    }
    return false;
  });
  // Paginación
  const totalPaginas = Math.ceil(registrosFiltrados.length / registrosPorPagina);
  const indiceUltimoRegistro = paginaActual * registrosPorPagina;
  const indicePrimerRegistro = indiceUltimoRegistro - registrosPorPagina;
  const registrosActuales = registrosFiltrados.slice(indicePrimerRegistro, indiceUltimoRegistro);
  const paginar = (nuevaPagina) => {
    if (nuevaPagina > 0 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };
  // Cálculo de totales generales (incluyendo click_fee)
  const totalCoatingsPrice = totalesPorDia.reduce((acc, item) => acc + item.CoatingsPrice, 0).toFixed(2);
  const totalTintPrice = totalesPorDia.reduce((acc, item) => acc + item.TintPrice, 0).toFixed(2);
  const totalLensPrice = totalesPorDia.reduce((acc, item) => acc + item.LensPrice, 0).toFixed(2);
  const totalClickFee = totalesPorDia.reduce((acc, item) => acc + item.click_fee, 0).toFixed(2);
  const totalGeneral = (parseFloat(totalLensPrice) + parseFloat(totalClickFee)).toFixed(2);
  return (
    <div className="reporte">
      <div className="encabezado">
        <h1>Overview</h1>
        <Periodo mes={mes} ano={ano} onMesChange={manejarCambioMes} onAnoChange={manejarCambioAno} />
      </div>
      {fallo && <p role="alert">Unable to load data for this period. Check your connection and <button onClick={() => reintentar(n => n + 1)}>try again</button>.</p>}
      {/* Totales */}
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
          <DescargaFacturas tipo="detallado" datos={totalesPorDia} archivo={`detailed_sales_${ano}_${mes}.pdf`}
            disponible={!cargando && !fallo && totalesPorDia?.length > 0} texto="Detailed PDF" />
          <DescargaFacturas tipo="global" datos={totalesPorDia} archivo={`sales_summary_${ano}_${mes}.pdf`}
            disponible={!cargando && !fallo && totalesPorDia?.length > 0} texto="Summary PDF" />
        </div>
      </div>
      {/* Vista de tabla para pantallas medianas y grandes */}
      <div className="hidden md:block">
        <TablaFacturasPorDia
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
        <ListaFacturasPorDia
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
export default InkFacturasPorDia;