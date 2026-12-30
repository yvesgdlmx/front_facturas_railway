import { NavLink } from 'react-router-dom';
import PropTypes from 'prop-types';
import { filtros } from './propiedades';
import { FiSearch, FiSliders } from 'react-icons/fi';

const columnas = {
  facturas: {fecha:'Fecha', patient:'Patient', coatingsTotal:'Coatings Total', tintTotal:'Tint Total', poder:'Poder', tat:'TAT', lensTotal:'Lens Total'},
  diario: {fecha:'Fecha', coatingsTotal:'Coatings Total', tintTotal:'Tint Total', lensTotal:'Lens Total'},
  material: {material:'Material', capa:'Capa', sku:'SKU', base:'Base', tipo:'Tipo', cantidad:'Cantidad', costo:'Costo'}
};
const Filtros = ({ tipo, mes, ano, textoBusqueda, onBusquedaChange, columnaBusqueda, onColumnaBusquedaChange, totalRegistros }) => (
  <div className="filtros">
    <div className="campos">
      <div className="pestanas">
        {tipo === "material" ? <strong>Materiales</strong> : [
          ['/', 'Cobrados'], ['/facturacion-ink-nocobrados', 'No cobrados'],
          ['/facturacion-ink-agrupacion-diaria', 'Por día']
        ].map(([ruta, nombre]) => (
          <NavLink key={ruta} to={ruta} state={{ mes, ano }}>{nombre}</NavLink>
        ))}
        <span>{totalRegistros} {totalRegistros === 1 ? "registro" : "registros"}</span>
      </div>
      <div className="consulta">
        <label className="buscar"><FiSearch /><input type="search" aria-label="Buscar" placeholder="Buscar..." value={textoBusqueda} onChange={onBusquedaChange} /></label>
        <label className="columna"><FiSliders /><select aria-label="Buscar por columna" value={columnaBusqueda} onChange={onColumnaBusquedaChange}>
          {Object.entries(columnas[tipo]).map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
        </select></label>
      </div>
    </div>
  </div>
);

Filtros.propTypes = {
  ...filtros,
  tipo: PropTypes.string.isRequired
};

export default Filtros;
