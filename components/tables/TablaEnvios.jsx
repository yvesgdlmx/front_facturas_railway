import { useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import PropTypes from 'prop-types';

const fecha = valor => new Date(valor).toLocaleString('es-MX');

const dia = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
const hora = new Intl.DateTimeFormat('es-MX', { timeStyle: 'medium', hour12: false });

const TablaEnvios = ({ datos, buscar, abrir }) => {
  const [filtro, setFiltro] = useState('');
  if (datos.trabajos) {
    const total = datos.trabajos.length;
    if (!total) return (
      <section className="trabajos-envio">
        <div className="cabecera-trabajos"><h2>{datos.nombre} <span>0</span></h2>Sin trabajos</div>
      </section>
    );
    const visibles = datos.trabajos.map((t, i) => ({ ...t, orden: i + 1 }))
      .filter(t => t.trabajo.includes(filtro.trim()));
    return (
      <section className="trabajos-envio">
        <div className="cabecera-trabajos">
          <h2>{datos.nombre} <span>{filtro.trim() ? visibles.length + ' de ' + total : total}</span></h2>
          <label className="buscar"><FiSearch />
            <input type="search" placeholder="Buscar trabajo" aria-label={'Buscar trabajo en ' + datos.nombre}
              value={filtro} onChange={e => setFiltro(e.target.value)} />
          </label>
        </div>
        <div className="tabla"><table>
          <thead><tr><th>#</th><th>Número de trabajo</th><th>Fecha de escaneo</th><th>Hora</th></tr></thead>
          <tbody>{visibles.map(t => (
            <tr key={t.id} className={t.trabajo === buscar ? 'encontrado' : ''}>
              <td>{t.orden}</td><td>{t.trabajo}</td>
              <td>{dia.format(new Date(t.fecha_escaneo))}</td>
              <td>{hora.format(new Date(t.fecha_escaneo))}</td>
            </tr>
          ))}</tbody>
        </table></div>
        {!visibles.length && <p role="status">No hay trabajos que coincidan con tu búsqueda.</p>}
      </section>
    );
  }
  return (
    <div className="tabla historial"><table>
      <thead><tr><th>Envío</th><th>Fecha</th><th>T-MEC</th><th>NO T-MEC</th><th>Total de trabajos</th><th>Operador</th><th>Detalle</th></tr></thead>
      <tbody>{datos.envios.map(envio => (
        <tr key={envio.id}>
          <td>#{envio.id}</td><td>{fecha(envio.fecha_envio)}</td>
          {envio.secciones.map(item => (
            <td key={item.tipo}>
              <b>{item.nombre} · </b>{item.guia || 'Sin guía'}
              <small>{item.cantidad} {item.cantidad === 1 ? 'trabajo' : 'trabajos'}</small>
            </td>
          ))}
          <td>{envio.cantidad}</td><td>{envio.operador.nombre}</td>
          <td><button onClick={() => abrir(envio.id)}>Ver envío</button></td>
        </tr>
      ))}</tbody>
    </table></div>
  );
};

TablaEnvios.propTypes = {
  datos: PropTypes.shape({ nombre: PropTypes.string, trabajos: PropTypes.array, envios: PropTypes.array }).isRequired,
  buscar: PropTypes.string,
  abrir: PropTypes.func
};

export default TablaEnvios;
