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
      .catch(() => { if (!control.signal.aborted) setError('No se pudieron cargar los usuarios.'); })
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
      setError(err.response?.data?.message || 'No se pudo completar la operación.');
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
    }, 'Cuenta creada. El usuario deberá cambiar su contraseña al entrar.');
  };

  const cambiarEstado = cuenta => {
    if (cuenta.activo && !window.confirm('¿Desactivar a ' + cuenta.correo + ' y cerrar su sesión?')) return;
    modificar(() => clienteAxios.patch('/usuarios/' + cuenta.id + '/estado', { activo: !cuenta.activo }),
      cuenta.activo ? 'Cuenta desactivada.' : 'Cuenta activada.');
  };

  return (
    <section className="reporte">
      <div className="encabezado"><h1>Usuarios</h1></div>
      {error && <div role="alert">{error} <button onClick={() => reintentar(n => n + 1)}>Actualizar lista</button></div>}
      {mensaje && <p role="status" className="aviso-cuenta">{mensaje}</p>}
      <div className="gestion-usuarios">
        <form className="alta-usuario" onSubmit={registrar} autoComplete="off">
          <h2>Nueva cuenta</h2>
          <label className="campo-acceso">Nombre<input name="nombre" required maxLength={100} placeholder="Nombre completo" /></label>
          <label className="campo-acceso">Correo electrónico<input name="correo" type="email" required maxLength={254}
            autoCapitalize="none" placeholder="nombre@empresa.com" /></label>
          <label className="campo-acceso">Rol<select name="rol">
            <option value="usuario">Usuario</option><option value="admin">Administrador</option>
          </select></label>
          <CampoClave nueva etiqueta="Contraseña temporal" />
          <small>Solo los administradores pueden gestionar cuentas.</small>
          <button className="primario-acceso" disabled={guardando}><FiUserPlus />Crear usuario</button>
        </form>
        <section className="cuentas">
          <h2>Cuentas registradas</h2>
          {cargando ? <p>Cargando…</p> : usuarios.map(cuenta => (
            <div className="fila-cuenta" key={cuenta.id}>
              <div><strong>{cuenta.nombre}</strong><p>{cuenta.correo} · {cuenta.rol === 'admin' ? 'Administrador' : 'Usuario'}</p></div>
              <span>{!cuenta.activo ? 'Inactivo' : cuenta.temporal ? 'Primer acceso pendiente' : 'Activo'}</span>
              {cuenta.id === idActual ? <span>Tu cuenta</span> :
                <button disabled={guardando} onClick={() => cambiarEstado(cuenta)}>{cuenta.activo ? 'Desactivar' : 'Activar'}</button>}
            </div>
          ))}
        </section>
      </div>
    </section>
  );
};
InkUsuarios.propTypes = { idActual: PropTypes.number.isRequired };
export default InkUsuarios;
