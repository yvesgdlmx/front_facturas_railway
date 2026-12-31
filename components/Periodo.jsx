import { FiCalendar } from 'react-icons/fi';
import { filtros } from './propiedades';

const meses = 'January February March April May June July August September October November December'.split(' ');
const anos = Array.from({length: Math.max(2027, new Date().getFullYear()) - 2022}, (_, i) => 2023 + i);

const Periodo = ({mes, ano, onMesChange, onAnoChange}) => (
  <div className="periodo">
    <FiCalendar />
    <select aria-label="Month" value={mes} onChange={onMesChange}>
      {meses.map((m,i) => <option key={m} value={String(i+1).padStart(2,'0')}>{m}</option>)}
    </select>
    <select aria-label="Year" value={ano} onChange={onAnoChange}>
      {anos.map(a => <option key={a}>{a}</option>)}
    </select>
  </div>
);

Periodo.propTypes = {
  mes: filtros.mes, ano: filtros.ano,
  onMesChange: filtros.onMesChange, onAnoChange: filtros.onAnoChange
};
export default Periodo;
