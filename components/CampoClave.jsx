import { useState } from 'react';
import PropTypes from 'prop-types';
import { FiEye, FiEyeOff, FiLock } from 'react-icons/fi';

const CampoClave = ({ nombre = 'password', etiqueta = 'Contraseña', nueva = false }) => {
  const [visible, mostrar] = useState(false);
  return (
    <div className="campo-acceso">
      <label htmlFor={nombre}>{etiqueta}</label>
      <div className="entrada-acceso">
        <FiLock />
        <input id={nombre} name={nombre} required type={visible ? 'text' : 'password'}
          minLength={nueva ? 12 : undefined} autoComplete={nueva ? 'new-password' : 'current-password'}
          placeholder={nueva ? 'Mínimo 12 caracteres' : 'Ingresa tu contraseña'} />
        <button type="button" aria-label={(visible ? 'Ocultar ' : 'Mostrar ') + etiqueta.toLowerCase()}
          onClick={() => mostrar(!visible)}>{visible ? <FiEyeOff /> : <FiEye />}</button>
      </div>
    </div>
  );
};
CampoClave.propTypes = { nombre: PropTypes.string, etiqueta: PropTypes.string, nueva: PropTypes.bool };
export default CampoClave;
