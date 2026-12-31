import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { FiUserPlus } from 'react-icons/fi';
import clienteAxios from '../config/clienteAxios';
import CampoClave from '../components/CampoClave';

const InkUsuarios = ({ idActual }) => {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [intento, reintentar] = useState(0);
  const [guardando, guardar] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, informar] = useState('');
  useEffect(() => {
    const control = new AbortController();
    setCargando(true);
    setError('');
    clienteAxios.get('/usuarios', { signal: control.signal })
      .then(({ data }) => setUsuarios(data))
      .catch(() => { if (!control.signal.aborted) setError('Unable to load users.'); })
      .finally(() => { if (!control.signal.aborted) setCargando(false); });
    return () => control.abort();
  }, [intento]);

  const modificar = async (operacion, aviso) => {
    if (guardando) return;
    guardar(true);
    setError('');
    informar('');
    try {
      await operacion();
      informar(aviso);
      reintentar(n => n + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to complete the operation.');
    } finally {
      guardar(false);
    }
  };

  const registrar = e => {
    e.preventDefault();
    const formulario = e.currentTarget;
    const datos = Object.fromEntries(new FormData(formulario));
    modificar(async () => {
      await clienteAxios.post('/usuarios', datos);
      formulario.reset();
    }, 'Account created. The user can now sign in.');
  };

  const cambiarEstado = cuenta => {
    if (cuenta.activo && !window.confirm('Deactivate ' + cuenta.correo + ' and sign them out?')) return;
    modificar(() => clienteAxios.patch('/usuarios/' + cuenta.id + '/estado', { activo: !cuenta.activo }),
      cuenta.activo ? 'Account deactivated.' : 'Account activated.');
  };

  return (
    <section className="reporte">
      <div className="encabezado"><h1>Users</h1></div>
      {error && <div role="alert">{error} <button onClick={() => reintentar(n => n + 1)}>Refresh list</button></div>}
      {mensaje && <p role="status" className="aviso-cuenta">{mensaje}</p>}
      <div className="gestion-usuarios">
        <form className="alta-usuario" onSubmit={registrar} autoComplete="off">
          <h2>New account</h2>
          <label className="campo-acceso">Name<input name="nombre" required maxLength={100} placeholder="Full name" /></label>
          <label className="campo-acceso">Email address<input name="correo" type="email" required maxLength={254}
            autoCapitalize="none" placeholder="name@company.com" /></label>
          <CampoClave nueva etiqueta="Password" />
          <button className="primario-acceso" disabled={guardando}><FiUserPlus />Create user</button>
        </form>
        <section className="cuentas">
          <h2>Registered accounts</h2>
          {cargando ? <p>Loading…</p> : usuarios.map(cuenta => (
            <div className="fila-cuenta" key={cuenta.id}>
              <div><strong>{cuenta.nombre}</strong><p>{cuenta.correo} · {cuenta.rol === 'admin' ? 'Administrator' : 'User'}</p></div>
              <span>{cuenta.activo ? 'Active' : 'Inactive'}</span>
              {cuenta.id === idActual ? <span>Your account</span> :
                <button disabled={guardando} onClick={() => cambiarEstado(cuenta)}>{cuenta.activo ? 'Deactivate' : 'Activate'}</button>}
            </div>
          ))}
        </section>
      </div>
    </section>
  );
};
InkUsuarios.propTypes = { idActual: PropTypes.number.isRequired };
export default InkUsuarios;
