import { NavLink } from 'react-router-dom';
import PropTypes from 'prop-types';
import { filtros } from './propiedades';
import { FiSearch, FiSliders } from 'react-icons/fi';

const columnas = {
  facturas: {fecha:'Date', patient:'Patient', coatingsTotal:'Coatings Total', tintTotal:'Tint Total', poder:'Power', tat:'TAT', lensTotal:'Lens Total'},
  diario: {fecha:'Date', coatingsTotal:'Coatings Total', tintTotal:'Tint Total', lensTotal:'Lens Total'},
  material: {material:'Material', capa:'Coating', sku:'SKU', base:'Base', tipo:'Type', cantidad:'Quantity', costo:'Cost'}
};
const Filtros = ({ tipo, mes, ano, textoBusqueda, onBusquedaChange, columnaBusqueda, onColumnaBusquedaChange, totalRegistros }) => (
  <div className="filtros">
    <div className="campos">
      <div className="pestanas">
        {tipo === "material" ? <strong>Materials</strong> : [
          ['/', 'Paid'], ['/facturacion-ink-nocobrados', 'Unpaid'],
          ['/facturacion-ink-agrupacion-diaria', 'Daily']
        ].map(([ruta, nombre]) => (
          <NavLink key={ruta} to={ruta} state={{ mes, ano }}>{nombre}</NavLink>
        ))}
        <span>{totalRegistros} {totalRegistros === 1 ? "record" : "records"}</span>
      </div>
      <div className="consulta">
        <label className="buscar"><FiSearch /><input type="search" aria-label="Search" placeholder="Search..." value={textoBusqueda} onChange={onBusquedaChange} /></label>
        <label className="columna"><FiSliders /><select aria-label="Search by column" value={columnaBusqueda} onChange={onColumnaBusquedaChange}>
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
