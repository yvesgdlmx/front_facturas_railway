import { useState } from 'react';
import PropTypes from 'prop-types';
import { FiArrowRight, FiMail } from 'react-icons/fi';
import clienteAxios from '../config/clienteAxios';
import CampoClave from '../components/CampoClave';

const InkLogin = ({ alEntrar, aviso, token, terminar }) => {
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
    const { correo, password, confirmar } = Object.fromEntries(new FormData(e.currentTarget));
    if (token && password !== confirmar) return setError('The new passwords do not match.');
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
      const { data } = await clienteAxios.post('/usuarios/login', { correo, password });
      alEntrar(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to the server.');
    } finally {
      setEnviando(false);
    }
  };
  return (
    <div className="acceso">
      <section className="panel-acceso">
        <form key={recuperar ? 'recuperar' : 'acceso'} className="formulario-acceso" onSubmit={enviar}>
          <img className="firma-acceso" src="/img/satx-lab.svg" alt="SATX LAB" width="162" height="45" />
          <h1>{recuperar ? 'Reset password' : token ? 'New password' : 'Sign in'}</h1>
          <p>{recuperar ? 'Enter the email address registered by your administrator.' :
            token ? 'Choose a password with at least 12 characters.' :
            'Sign in to your SATX LAB account.'}</p>
          {token ? <>
            <CampoClave nueva etiqueta="New password" />
            <CampoClave nueva nombre="confirmar" etiqueta="Confirm new password" />
          </> : <>
            <label className="campo-acceso">Email address
              <span className="entrada-acceso"><FiMail />
                <input type="email" name="correo" autoComplete="username" autoCapitalize="none"
                  placeholder="name@company.com" maxLength={254} required />
              </span>
            </label>
            {!recuperar && <CampoClave />}
          </>}
          {error && <div role="alert">{error}</div>}
          {!error && (mensaje || (!recuperar && !token && aviso)) &&
            <div role="status" className="aviso-cuenta">{mensaje || aviso}</div>}
          {!mensaje && <button className="primario-acceso" disabled={enviando}>
            {enviando ? 'Processing…' : recuperar ? 'Send reset link' : token ? 'Save password' : 'Sign in'} <FiArrowRight />
          </button>}
          <button type="button" disabled={enviando} className="texto-acceso" onClick={cambiarVista}>
            {recuperar || token ? 'Back to sign in' : 'Forgot your password?'}
          </button>
          {!recuperar && !token && <small>Contact your administrator to request access.</small>}
        </form>
      </section>
    </div>
  );
};

InkLogin.propTypes = {
  token: PropTypes.string, terminar: PropTypes.func.isRequired,
  alEntrar: PropTypes.func.isRequired, aviso: PropTypes.string
};
export default InkLogin;
