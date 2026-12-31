import { formatoFecha } from '../formatoFecha.js';
import { formatoImporte } from '../formatoImporte';
import { propiedadesResultados } from '../propiedades';
import Filtros from '../Filtros';
import { FaAngleDoubleLeft, FaAngleDoubleRight, FaChevronLeft, FaChevronRight, FaSpinner } from 'react-icons/fa';
const TablaFacturas = ({
  mes,
  onMesChange,
  ano,
  onAnoChange,
  textoBusqueda,
  onBusquedaChange,
  columnaBusqueda,
  onColumnaBusquedaChange,
  fallo,
  cargando,
  registrosActuales,
  totalRegistros,
  indicePrimerRegistro,
  indiceUltimoRegistro,
  totalPaginas,
  paginaActual,
  paginar
}) => {
  // Número máximo de botones a mostrar a cada lado de la página actual
  const maxBotonesAlrededor = 2;
  // Función para generar los botones de paginación
  const generarBotonesPaginacion = () => {
    let botones = [];
    // Botón ir a la primera página
    if (paginaActual > 1 + maxBotonesAlrededor) {
      botones.push(
        <button
          key="first"
          aria-label="First page"
          onClick={() => paginar(1)}
          className="px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 hover:bg-blue-500 hover:text-white"
        >
          <FaAngleDoubleLeft />
        </button>
      );
    }
    // Botón de página "anterior"
    botones.push(
      <button
        key="prev"
          aria-label="Previous page"
        onClick={() => paginar(paginaActual - 1)}
        className={`px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 ${
          paginaActual === 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-500 hover:text-white"
        }`}
        disabled={paginaActual === 1}
      >
        <FaChevronLeft />
      </button>
    );
    // Determina el rango de páginas a mostrar
    const desde = Math.max(1, paginaActual - maxBotonesAlrededor);
    const hasta = Math.min(totalPaginas, paginaActual + maxBotonesAlrededor);
    // Si existe un salto entre la primera página y el rango
    if (desde > 1) {
      botones.push(
        <span key="ellipsis-left" className="px-2">...</span>
      );
    }
    for (let idx = desde; idx <= hasta; idx++) {
      botones.push(
        <button
          key={idx}
          onClick={() => paginar(idx)}
          className={`px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 ${
            paginaActual === idx ? "bg-blue-500 text-white" : "hover:bg-blue-500 hover:text-white"
          }`}
        >
          {idx}
        </button>
      );
    }
    // Si existe un salto entre el rango y la última página
    if (hasta < totalPaginas) {
      botones.push(
        <span key="ellipsis-right" className="px-2">...</span>
      );
    }
    // Botón de página "siguiente"
    botones.push(
      <button
        key="next"
          aria-label="Next page"
        onClick={() => paginar(paginaActual + 1)}
        className={`px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 ${
          paginaActual >= totalPaginas ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-500 hover:text-white"
        }`}
        disabled={paginaActual >= totalPaginas}
      >
        <FaChevronRight />
      </button>
    );
    // Botón ir a la última página
    if (paginaActual < totalPaginas - maxBotonesAlrededor) {
      botones.push(
        <button
          key="last"
          aria-label="Last page"
          onClick={() => paginar(totalPaginas)}
          className="px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 hover:bg-blue-500 hover:text-white"
        >
          <FaAngleDoubleRight />
        </button>
      );
    }
    return botones;
  };
  return (
    <div className="panel">
      <Filtros tipo="facturas" {...{ mes, onMesChange, ano, onAnoChange, textoBusqueda, onBusquedaChange, columnaBusqueda, onColumnaBusquedaChange, totalRegistros }} />
      {cargando ? (
        <div className="flex items-center justify-center py-20">
          <FaSpinner className="animate-spin text-4xl text-blue-500" />
        </div>
      ) : (
        <div className="tabla"><table>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col" className="paciente">Patient</th>
              <th scope="col">Coatings Total</th>
              <th scope="col">Tint Total</th>
              <th scope="col">Power</th>
              <th scope="col">TAT</th>
              <th scope="col">Lens Total</th>
              <th scope="col">Click Fee</th>
            </tr>
          </thead>
          <tbody>
            {registrosActuales.length > 0 ? (
              registrosActuales.map((registro, indice) => {
                const precioCoatings = parseFloat(registro.CoatingsPrice || 0);
                const precioTint = parseFloat(registro.TintPrice || 0);
                const precioLens = parseFloat(registro.LensPrice || 0);
                const clickFee = parseFloat(registro.click_fee || 0);
                return (
                  <tr key={indice}>
                    <td>{formatoFecha(registro.ShipDate)}</td>
                    <td className="paciente">{registro.Patient || 'N/A'}</td>
                    <td>{formatoImporte(precioCoatings)}</td>
                    <td>{formatoImporte(precioTint)}</td>
                    <td>{registro.Poder || 'N/A'}</td>
                    <td>{parseFloat(registro.TAT || 0).toFixed(2)}</td>
                    <td>{formatoImporte(precioLens)}</td>
                    <td><span className="cuota">{formatoImporte(clickFee)}</span></td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="py-4 text-gray-500">{fallo ? "Data unavailable" : textoBusqueda ? "No matches" : "No records for this period"}</td>
              </tr>
            )}
          </tbody>
        </table></div>
      )}
      {/* Información y paginación */}
      {totalPaginas > 0 && <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {registrosActuales.length > 0 ? `${indicePrimerRegistro + 1} - ${Math.min(indiceUltimoRegistro, totalRegistros)}` : "0"} of {totalRegistros} records
        </div>
        <div className="flex items-center space-x-1 text-gray-500">
          {generarBotonesPaginacion()}
        </div>
      </div>}
    </div>
  );
};

TablaFacturas.propTypes = propiedadesResultados;

export default TablaFacturas;