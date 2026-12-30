import { propiedadesResultados } from '../propiedades';
import Filtros from '../Filtros';
import { FaAngleDoubleLeft, FaAngleDoubleRight, FaChevronLeft, FaChevronRight, FaSpinner } from 'react-icons/fa';

const TablaConsumoMaterial = ({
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
          aria-label="Primera página"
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
          aria-label="Página anterior"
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
          aria-label="Página siguiente"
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
          aria-label="Última página"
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
      <Filtros tipo="material" {...{ mes, onMesChange, ano, onAnoChange, textoBusqueda, onBusquedaChange, columnaBusqueda, onColumnaBusquedaChange, totalRegistros }} />
      {cargando ? (
        <div className="flex items-center justify-center py-20">
          <FaSpinner className="animate-spin text-4xl text-blue-500" />
        </div>
      ) : (
        <div className="tabla"><table>
          <thead className="bg-blue-500 text-white">
            <tr>
              <th className="px-4 py-2 border-b border-gray-200 text-center">Material</th>
              <th className="px-4 py-2 border-b border-gray-200 text-center">Capa</th>
              <th className="px-4 py-2 border-b border-gray-200 text-center">SKU</th>
              <th className="px-4 py-2 border-b border-gray-200 text-center">Base</th>
              <th className="px-4 py-2 border-b border-gray-200 text-center">Tipo</th>
              <th className="px-4 py-2 border-b border-gray-200 text-center">Cantidad</th>
              <th className="px-4 py-2 border-b border-gray-200 text-center">Costo</th>
              <th className="px-4 py-2 border-b border-gray-200 text-center">Fecha</th>
            </tr>
          </thead>
          <tbody className="text-center text-gray-600">
            {registrosActuales.length > 0 ? (
              registrosActuales.map((registro) => {
                const cantidad = parseFloat(registro.Cantidad || 0);
                const costo = parseFloat(registro.Costo || 0);
                const base = parseFloat(registro.Base || 0);
                const fecha = new Date(registro.Fecha).toLocaleDateString();
                return (
                  <tr key={registro.id} className="odd:bg-blue-50 even:bg-white hover:bg-blue-100">
                    <td className="px-4 py-2 border-b border-gray-100">{registro.Material || 'N/A'}</td>
                    <td className="px-4 py-2 border-b border-gray-100">{registro.Capa || 'N/A'}</td>
                    <td className="px-4 py-2 border-b border-gray-100">{registro.SKU || 'N/A'}</td>
                    <td className="px-4 py-2 border-b border-gray-100">{base.toFixed(2)}</td>
                    <td className="px-4 py-2 border-b border-gray-100">{registro.Tipo || 'N/A'}</td>
                    <td className="px-4 py-2 border-b border-gray-100">{cantidad.toFixed(2)}</td>
                    <td className="px-4 py-2 border-b border-gray-100">${costo.toFixed(2)}</td>
                    <td className="px-4 py-2 border-b border-gray-100">{fecha}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="py-4 text-gray-500">{fallo ? "Datos no disponibles" : textoBusqueda ? "Sin coincidencias" : "Sin registros para este período"}</td>
              </tr>
            )}
          </tbody>
        </table></div>
      )}
      {/* Información y paginación */}
      {totalPaginas > 0 && <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Mostrando {registrosActuales.length > 0 ? `${indicePrimerRegistro + 1} - ${Math.min(indiceUltimoRegistro, totalRegistros)}` : "0"} de {totalRegistros} registros
        </div>
        <div className="flex items-center space-x-1 text-gray-500">
          {generarBotonesPaginacion()}
        </div>
      </div>}
    </div>
  );
};


TablaConsumoMaterial.propTypes = propiedadesResultados;

export default TablaConsumoMaterial;