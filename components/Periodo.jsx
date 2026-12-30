import { FiCalendar } from 'react-icons/fi';
import { filtros } from './propiedades';

const meses = 'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
const anos = Array.from({length: Math.max(2027, new Date().getFullYear()) - 2022}, (_, i) => 2023 + i);

const Periodo = ({mes, ano, onMesChange, onAnoChange}) => (
  <div className="periodo">
    <FiCalendar />
    <select aria-label="Mes" value={mes} onChange={onMesChange}>
      {meses.map((m,i) => <option key={m} value={String(i+1).padStart(2,'0')}>{m}</option>)}
    </select>
    <select aria-label="Año" value={ano} onChange={onAnoChange}>
      {anos.map(a => <option key={a}>{a}</option>)}
    </select>
  </div>
);

Periodo.propTypes = {
  mes: filtros.mes, ano: filtros.ano,
  onMesChange: filtros.onMesChange, onAnoChange: filtros.onAnoChange
};
export default Periodo;
