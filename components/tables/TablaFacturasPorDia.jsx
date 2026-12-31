import { formatoFecha } from '../formatoFecha.js';
import { formatoImporte } from '../formatoImporte';
import { propiedadesResultados } from '../propiedades';
import Filtros from '../Filtros';
import { FaSpinner } from 'react-icons/fa';
const TablaFacturasPorDia = ({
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
  return (
    <div className="panel">
      <Filtros tipo="diario" {...{ mes, onMesChange, ano, onAnoChange, textoBusqueda, onBusquedaChange, columnaBusqueda, onColumnaBusquedaChange, totalRegistros }} />
      {cargando ? (
        <div className="flex items-center justify-center py-20">
          <FaSpinner className="animate-spin text-4xl text-blue-500" />
        </div>
      ) : (
        <div className="tabla"><table>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Coatings Total</th>
              <th scope="col">Tint Total</th>
              <th scope="col">Lens Total</th>
              <th scope="col">Click Fee</th>
            </tr>
          </thead>
          <tbody>
            {registrosActuales.length > 0 ? (
              registrosActuales.map((registro, indice) => {
                const coatingsTotal = parseFloat(registro.CoatingsPrice || 0);
                const tintTotal = parseFloat(registro.TintPrice || 0);
                const lensTotal = parseFloat(registro.LensPrice || 0);
                const clickFeeTotal = parseFloat(registro.click_fee || 0);
                return (
                  <tr
                    key={indice}>
                    <td>{formatoFecha(registro.fecha)}</td>
                    <td>{formatoImporte(coatingsTotal)}</td>
                    <td>{formatoImporte(tintTotal)}</td>
                    <td>{formatoImporte(lensTotal)}</td>
                    <td><span className="cuota">{formatoImporte(clickFeeTotal)}</span></td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="5" className="py-4 text-gray-500">
                  {fallo ? "Data unavailable" : textoBusqueda ? "No matches" : "No records for this period"}
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      )}
      {totalPaginas > 0 && <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing{" "}
          {registrosActuales.length > 0
            ? `${indicePrimerRegistro + 1} - ${Math.min(
                indiceUltimoRegistro,
                totalRegistros
              )}`
            : "0"}{" "}
          of {totalRegistros} records
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => paginar(paginaActual - 1)}
            disabled={paginaActual === 1}
            className={`px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 ${
              paginaActual === 1
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-blue-500 hover:text-white"
            }`}
          >
            Back
          </button>
          {Array.from({ length: totalPaginas }, (_, idx) => (
            <button
              key={idx}
              onClick={() => paginar(idx + 1)}
              className={`px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 ${
                paginaActual === idx + 1
                  ? "bg-blue-500 text-white"
                  : "hover:bg-blue-500 hover:text-white"
              }`}
            >
              {idx + 1}
            </button>
          ))}
          <button
            onClick={() => paginar(paginaActual + 1)}
            disabled={paginaActual >= totalPaginas}
            className={`px-3 py-1 border border-gray-300 rounded text-sm transition duration-500 ${
              paginaActual >= totalPaginas
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-blue-500 hover:text-white"
            }`}
          >
            Next
          </button>
        </div>
      </div>}
    </div>
  );
};

TablaFacturasPorDia.propTypes = propiedadesResultados;

export default TablaFacturasPorDia;