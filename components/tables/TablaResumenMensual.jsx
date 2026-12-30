import PropTypes from 'prop-types';
import { conceptos, importe } from '../resumenMensual';

const TablaResumenMensual = ({ meses, seleccionado, elegir }) => (
  <div className="tabla comparativo">
    <table aria-label="Comparativo de importes mensuales">
      <thead><tr>
        <th scope="col">Mes</th>
        {conceptos.map(([clave, nombre]) => <th scope="col" key={clave}>{nombre}</th>)}
        <th scope="col">Breakage</th><th scope="col">Total neto</th>
      </tr></thead>
      <tbody>
        {meses.map(m => (
          <tr key={m.mes} className={seleccionado === m.mes ? 'mes-activo' : ''}>
            <td><button aria-pressed={seleccionado === m.mes} onClick={() => elegir(m.mes)}>{m.nombre}</button></td>
            {conceptos.map(([clave]) => <td key={clave}>{importe(m[clave])}</td>)}
            <td className="descuento">{importe(m.merma)}</td>
            <td>{m.estado ? <span className="pendiente">{m.estado}</span> : <strong>{importe(m.neto)}</strong>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

TablaResumenMensual.propTypes = {
  meses: PropTypes.arrayOf(PropTypes.object).isRequired,
  seleccionado: PropTypes.number.isRequired,
  elegir: PropTypes.func.isRequired
};
export default TablaResumenMensual;
