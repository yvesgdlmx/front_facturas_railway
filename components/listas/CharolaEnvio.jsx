import PropTypes from 'prop-types';
import { FiCheck, FiX, FiSend, FiLock } from 'react-icons/fi';
import { PiBarcode } from 'react-icons/pi';

const CharolaEnvio = ({ nombre, charola, activa, capturando, ocupada, elegir, pedirGuia, retirar, guardar }) => {
  const { trabajos, guia } = charola;
  return (
    <section className={'charola' + (activa ? ' seleccionada' : '')}>
      <button className="elegir-charola" type="button" aria-pressed={activa} onClick={elegir} disabled={ocupada}>
        <svg className="tapa-caja" viewBox="0 0 500 62" preserveAspectRatio="none" aria-hidden="true">
          {guia ? <>
            <path fill="var(--pliegue)" d="M0 62 40 23H460L500 62Z" />
            <path stroke="currentColor" strokeOpacity=".4" d="M20 43H480" />
            <path fill="currentColor" opacity=".76" d="M224 23H276L280 62H220Z" />
          </> : <>
            <path fill="var(--pliegue)" d="M44 28 28 4Q26 0 31 0H469Q474 0 472 4L456 28Z" />
            <path fill="currentColor" d="M0 62 44 27H456L500 62Z" />
            <path fill="#14243c" opacity=".3" d="M44 27H456V62H44Z" />
            <path fill="var(--pliegue)" d="M44 27 0 62H-14Q-19 62-16 58L16 30Q19 27 23 27ZM456 27 500 62H514Q519 62 516 58L484 30Q481 27 477 27Z" />
            <path stroke="currentColor" opacity=".35" strokeDasharray="4 4" d="M46 23H454" />
          </>}
        </svg>
        {guia ? <FiLock /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 20H21M7 16V4M3 8L7 4 11 8M17 16V4M13 8L17 4 21 8" />
        </svg>}
        <strong>{nombre}</strong>
        <span>{trabajos.length} {trabajos.length === 1 ? 'trabajo' : 'trabajos'}</span>
        {activa && <FiCheck />}
      </button>
      <div className="lista-trabajos">
        {!trabajos.length ? <button type="button" className="charola-vacia" onClick={elegir} disabled={ocupada}>
          <PiBarcode />{activa ? 'Escanea el primer trabajo' : 'Seleccionar caja ' + nombre}
        </button> :
          <ol reversed>
            {[...trabajos].reverse().map(({ trabajo, fecha_escaneo }, i) => (
              <li key={trabajo}>
                <span>{trabajos.length - i}</span><strong>{trabajo}</strong>
                <time>{new Date(fecha_escaneo).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</time>
                {!guia && <button type="button" aria-label={'Retirar trabajo ' + trabajo}
                  disabled={ocupada} onClick={() => retirar(trabajo)}><FiX /></button>}
              </li>
            ))}
          </ol>}
      </div>
      <div className="acciones-charola">
        {guia ? <>
          <div className="guia-asignada"><div>Guía<strong>{guia}</strong></div>
            <button type="button" disabled={ocupada} onClick={() => retirar(null)}>Quitar guía</button>
          </div>
          <button type="button" className="guardar-envio" disabled={ocupada} onClick={guardar}>
            <FiSend />Guardar envío {nombre}
          </button>
        </> : <button type="button" disabled={ocupada || !trabajos.length} onClick={pedirGuia}>
          {!capturando && <PiBarcode />}
          {capturando ? 'Volver a trabajos' : 'Escanear guía de ' + nombre}
        </button>}
      </div>
    </section>
  );
};

CharolaEnvio.propTypes = {
  nombre: PropTypes.string.isRequired,
  charola: PropTypes.shape({ trabajos: PropTypes.array.isRequired, guia: PropTypes.string }).isRequired,
  activa: PropTypes.bool.isRequired, capturando: PropTypes.bool.isRequired, ocupada: PropTypes.bool.isRequired,
  elegir: PropTypes.func.isRequired, pedirGuia: PropTypes.func.isRequired,
  retirar: PropTypes.func.isRequired, guardar: PropTypes.func.isRequired
};

export default CharolaEnvio;
