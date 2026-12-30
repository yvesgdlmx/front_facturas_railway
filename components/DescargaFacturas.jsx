import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { FiDownload, FiLoader } from 'react-icons/fi';

const DescargaFacturas = ({ tipo, datos, archivo, texto, disponible }) => {
  const proceso = useRef(null);
  const [generando, generar] = useState(false);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    generar(false);
    setFallo(false);
    return () => {
      proceso.current?.terminate();
      proceso.current = null;
    };
  }, [archivo, datos]);

  const descargar = () => {
    if (proceso.current) return;
    generar(true);
    setFallo(false);
    const terminar = blob => {
      proceso.current?.terminate();
      proceso.current = null;
      generar(false);
      if (!blob) return setFallo(true);
      const enlace = document.createElement('a');
      enlace.href = URL.createObjectURL(blob);
      enlace.download = archivo;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 30000);
    };
    try {
      const worker = new Worker(new URL('./pdf_components/facturas.worker.js', import.meta.url), { type: 'module' });
      proceso.current = worker;
      worker.onmessage = evento => terminar(evento.data);
      worker.onerror = worker.onmessageerror = () => terminar(null);
      worker.postMessage({ tipo, datos });
    } catch {
      terminar(null);
    }
  };

  return (
    <button type="button" className="descarga" disabled={!disponible || generando} onClick={descargar} aria-live="polite">
      {generando ? <><FiLoader className="animate-spin" />Preparando PDF</> :
        <><FiDownload />{fallo ? 'Error · Reintentar ' + texto : texto}</>}
    </button>
  );
};

DescargaFacturas.propTypes = {
  tipo: PropTypes.string.isRequired, datos: PropTypes.array.isRequired,
  archivo: PropTypes.string.isRequired, texto: PropTypes.string.isRequired, disponible: PropTypes.bool.isRequired
};

export default DescargaFacturas;
