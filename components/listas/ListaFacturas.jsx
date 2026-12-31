import { formatoFecha } from '../formatoFecha.js';
import { formatoImporte } from '../formatoImporte';
import { propiedadesResultados } from '../propiedades';
import Filtros from '../Filtros';
import { FaSpinner } from 'react-icons/fa';
const ListaFacturas = ({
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
      <Filtros tipo="facturas" {...{ mes, onMesChange, ano, onAnoChange, textoBusqueda, onBusquedaChange, columnaBusqueda, onColumnaBusquedaChange, totalRegistros }} />
      {cargando ? (
        <div className="flex items-center justify-center py-10">
          <FaSpinner className="animate-spin text-3xl text-blue-500" />
        </div>
      ) : (
        <div className="space-y-4">
          {registrosActuales.length > 0 ? (
            registrosActuales.map((registro, indice) => {
              const precioCoatings = parseFloat(registro.CoatingsPrice || 0);
              const precioTint = parseFloat(registro.TintPrice || 0);
              const precioLens = parseFloat(registro.LensPrice || 0);
              const clickFee = parseFloat(registro.click_fee || 0);
              return (
                <div key={indice} className="registro-movil">
                  {/* Encabezado con fecha */}
                  <h2>{formatoFecha(registro.ShipDate)}</h2>
                  {/* Cuerpo del card en dos columnas */}
                  <div className="p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="etiqueta">Patient:</span>
                        <span className="valor">{registro.Patient || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="etiqueta">Coatings:</span>
                        <span className="valor">{formatoImporte(precioCoatings)}</span>
                      </div>
                      <div>
                        <span className="etiqueta">Tint:</span>
                        <span className="valor">{formatoImporte(precioTint)}</span>
                      </div>
                      <div>
                        <span className="etiqueta">Power:</span>
                        <span className="valor">{registro.Poder || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="etiqueta">TAT:</span>
                        <span className="valor">{parseFloat(registro.TAT || 0).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="etiqueta">Lens:</span>
                        <span className="valor">{formatoImporte(precioLens)}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="etiqueta">Click Fee:</span>
                        <span className="valor">{formatoImporte(clickFee)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center text-gray-500 py-4">
              {fallo ? "Data unavailable" : textoBusqueda ? "No matches" : "No records for this period"}
            </div>
          )}
        </div>
      )}
      {totalPaginas > 0 && <div className="mt-4 flex flex-col items-center">
        <div className="text-sm text-gray-600 mb-2">
          Showing {registrosActuales.length > 0 ? `${indicePrimerRegistro + 1} - ${Math.min(indiceUltimoRegistro, totalRegistros)}` : "0"} of {totalRegistros} records
        </div>
        {/* Paginación simplificada para mobile */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => paginar(paginaActual - 1)}
            disabled={paginaActual === 1}
            className={`px-3 py-1 border rounded text-sm ${paginaActual === 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-500 hover:text-white"}`}
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {paginaActual} of {totalPaginas}
          </span>
          <button
            onClick={() => paginar(paginaActual + 1)}
            disabled={paginaActual >= totalPaginas}
            className={`px-3 py-1 border rounded text-sm ${paginaActual >= totalPaginas ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-500 hover:text-white"}`}
          >
            Next
          </button>
        </div>
      </div>}
    </div>
  );
};

ListaFacturas.propTypes = propiedadesResultados;

export default ListaFacturas;