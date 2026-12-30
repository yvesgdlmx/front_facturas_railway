import { useState } from 'react';
import PropTypes from 'prop-types';
import { FiArrowRight, FiMail } from 'react-icons/fi';
import clienteAxios from '../config/clienteAxios';
import CampoClave from '../components/CampoClave';

const InkLogin = ({ cuenta, alEntrar, salir, aviso, token, terminar }) => {
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [recuperar, mostrarRecuperacion] = useState(false);
  const [mensaje, informar] = useState('');
  const cambiarVista = () => {
    setError('');
    informar('');
    if (token) terminar(false);
    else mostrarRecuperacion(!recuperar);
  };
  const enviar = async e => {
    e.preventDefault();
    if (enviando) return;
    const { correo, actual, password, confirmar } = Object.fromEntries(new FormData(e.currentTarget));
    if ((cuenta || token) && password !== confirmar) return setError('Las contraseñas nuevas no coinciden.');
    setEnviando(true);
    setError('');
    try {
      if (recuperar) {
        const { data } = await clienteAxios.post('/usuarios/recuperar', { correo });
        informar(data.message);
        return;
      }
      if (token) {
        await clienteAxios.put('/usuarios/restablecer', { token, password });
        terminar(true);
        return;
      }
      const { data } = cuenta
        ? await clienteAxios.put('/usuarios/password', { actual, password })
        : await clienteAxios.post('/usuarios/login', { correo, password });
      alEntrar(data);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo conectar con el servidor.');
    } finally {
      setEnviando(false);
    }
  };
  return (
    <div className="acceso">
      <section className="panel-acceso">
        <form key={recuperar ? 'recuperar' : 'acceso'} className="formulario-acceso" onSubmit={enviar}>
          <img className="firma-acceso" src="/img/satx-lab.svg" alt="SATX LAB" width="162" height="45" />
          <h1>{recuperar ? 'Recuperar contraseña' : token ? 'Nueva contraseña' : cuenta ? 'Crea tu contraseña' : 'Iniciar sesión'}</h1>
          <p>{recuperar ? 'Ingresa el correo registrado por tu administrador.' :
            token ? 'Elige una contraseña de al menos 12 caracteres.' : cuenta ? 'Por seguridad, cambia tu contraseña temporal antes de continuar.' :
            'Accede a tu cuenta de Facturación INK.'}</p>
          {cuenta || token ? <>
            {cuenta && <CampoClave nombre="actual" etiqueta="Contraseña temporal" />}
            <CampoClave nueva etiqueta="Nueva contraseña" />
            <CampoClave nueva nombre="confirmar" etiqueta="Confirma la nueva contraseña" />
          </> : <>
            <label className="campo-acceso">Correo electrónico
              <span className="entrada-acceso"><FiMail />
                <input type="email" name="correo" autoComplete="username" autoCapitalize="none"
                  placeholder="nombre@empresa.com" maxLength={254} required />
              </span>
            </label>
            {!recuperar && <CampoClave />}
          </>}
          {error && <div role="alert">{error}</div>}
          {!error && (mensaje || (!recuperar && !token && aviso)) &&
            <div role="status" className="aviso-cuenta">{mensaje || aviso}</div>}
          {!mensaje && <button className="primario-acceso" disabled={enviando}>
            {enviando ? 'Procesando…' : recuperar ? 'Enviar enlace' : token ? 'Guardar contraseña' : cuenta ? 'Guardar y continuar' : 'Iniciar sesión'} <FiArrowRight />
          </button>}
          {cuenta ? <button type="button" className="texto-acceso" onClick={salir}>Cerrar sesión</button> :
            <>
              <button type="button" disabled={enviando} className="texto-acceso" onClick={cambiarVista}>
                {recuperar || token ? 'Volver a iniciar sesión' : '¿Olvidaste tu contraseña?'}
              </button>
              {!recuperar && !token && <small>Para solicitar acceso, contacta al administrador.</small>}
            </>}
        </form>
      </section>
    </div>
  );
};

InkLogin.propTypes = {
  token: PropTypes.string, terminar: PropTypes.func.isRequired,
  cuenta: PropTypes.object, alEntrar: PropTypes.func.isRequired,
  salir: PropTypes.func.isRequired, aviso: PropTypes.string
};
export default InkLogin;
