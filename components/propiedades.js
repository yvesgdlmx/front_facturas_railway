import PropTypes from 'prop-types';

export const numeroOTexto = PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired;
export const registros = PropTypes.arrayOf(PropTypes.object).isRequired;
export const filtros = {
  mes: numeroOTexto,
  ano: numeroOTexto,
  textoBusqueda: PropTypes.string.isRequired,
  columnaBusqueda: PropTypes.string.isRequired,
  onMesChange: PropTypes.func.isRequired,
  onAnoChange: PropTypes.func.isRequired,
  onBusquedaChange: PropTypes.func.isRequired,
  onColumnaBusquedaChange: PropTypes.func.isRequired,
  totalRegistros: PropTypes.number.isRequired
};
export const propiedadesResultados = {
  ...filtros,
  fallo: PropTypes.bool.isRequired,
  cargando: PropTypes.bool.isRequired,
  registrosActuales: registros,
  indicePrimerRegistro: PropTypes.number.isRequired,
  indiceUltimoRegistro: PropTypes.number.isRequired,
  totalPaginas: PropTypes.number.isRequired,
  paginaActual: PropTypes.number.isRequired,
  paginar: PropTypes.func.isRequired
};
