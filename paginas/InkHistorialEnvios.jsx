import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiSearch, FiTruck, FiCopy, FiCheck, FiMail, FiSend } from 'react-icons/fi';
import clienteAxios from '../config/clienteAxios';
import Descarga from '../components/Descarga';
import TablaEnvios from '../components/tables/TablaEnvios';
import PdfEnvio from '../components/pdf_components/PdfEnvio';

const fecha = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });
const hora = new Intl.DateTimeFormat('en-US', { timeStyle: 'medium', hour12: true });

const InkHistorialEnvios = () => {
  const [texto, setTexto] = useState('');
  const [buscar, setBuscar] = useState('');
  const [pagina, setPagina] = useState(1);
  const [id, setId] = useState(null);
  const [datos, setDatos] = useState(null);
  const [fallo, setFallo] = useState(false);
  const [intento, reintentar] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    const consultar = async () => {
      setFallo(false);
      try {
        const { data } = await clienteAxios.get(id ? '/envios/' + id : '/envios', {
          params: id ? undefined : { pagina, buscar }, signal: control.signal
        });
        if (!control.signal.aborted) setDatos(data);
      } catch {
        if (!control.signal.aborted) setFallo(true);
      }
    };
    consultar();
    return () => control.abort();
  }, [id, pagina, buscar, intento]);

  const [copia, setCopia] = useState('');
  const documento = useMemo(() => datos?.secciones && <PdfEnvio envio={datos} />, [datos]);
  const copiarGuia = async guia => {
    try {
      await navigator.clipboard.writeText(guia);
      setCopia({ guia, mensaje: 'Copied' });
    } catch {
      setCopia({ guia, mensaje: 'Copy the tracking number manually.' });
    }
  };
  const [correo, setCorreo] = useState(null);
  const enviando = correo?.estado === 'enviando';
  const enviarCorreo = async () => {
    if (enviando) return;
    setCorreo({ estado: 'enviando' });
    try {
      const { data } = await clienteAxios.post('/envios/' + id + '/correo', { destinatario: datos.destinatario });
      setCorreo({ estado: 'enviado', mensaje: data.message });
    } catch (error) {
      setCorreo({ estado: 'error', mensaje: error.response?.data?.message || 'Unable to confirm email delivery.' });
    }
  };
  const abrir = valor => { setCopia(''); setCorreo(null); setDatos(null); setId(valor); };
  const filtrar = valor => {
    setDatos(null);
    setBuscar(valor.trim());
    setPagina(1);
    reintentar(n => n + 1);
  };
  return (
    <div className="reporte envios">
      {id ? <>
        <button className="volver-envios" disabled={enviando} onClick={() => abrir(null)}><FiArrowLeft />Back to shipment history</button>
        <div className="titulo-envio">
          <h1>Shipment #{id}</h1>
          {datos && <>
            <span className="tipo-TMEC">Total jobs · {datos.cantidad}</span>
            <div className="acciones acciones-envio">
              <button className="descarga" disabled={enviando} onClick={() => setCorreo({ estado: 'confirmar' })}>
                <FiMail />Send by email
              </button>
              <Descarga documento={documento} archivo={'shipment_' + id + '.pdf'} disponible texto="Download PDF" />
            </div>
          </>}
        </div>
      </> : <div className="encabezado">
        <h1>Shipment history</h1>
        <Link to="/envios"><FiTruck />Prepare shipment</Link>
      </div>}
      {!id && <form className="filtro-envios" onSubmit={e => { e.preventDefault(); filtrar(texto); }}>
        <label className="buscar"><FiSearch /><input aria-label="Job or tracking number" placeholder="Job or tracking number"
          type="search" value={texto} onChange={e => setTexto(e.target.value)} /></label>
        <button className="descarga">Search</button>
        {buscar && <button type="button" onClick={() => { setTexto(''); filtrar(''); }}>Show all</button>}
      </form>}
      {fallo ? <p role="alert">Unable to load the shipment or shipment history. <button onClick={() => reintentar(n => n + 1)}>Retry</button></p> :
        !datos ? <p role="status">Loading…</p> : id ? <>
          {correo && <div className="correo-envio">
            {correo.mensaje ? <p role={correo.estado === 'error' ? 'alert' : 'status'}>{correo.mensaje}</p> :
              <p role="status">{enviando ? 'Sending' : 'Send'} the full PDF for shipment #{id} to <strong>{datos.destinatario}</strong></p>}
            {!enviando && <div className="acciones">
              <button onClick={() => setCorreo(null)}>{correo.mensaje ? 'Close' : 'Cancel'}</button>
              {!correo.mensaje && <button className="descarga" onClick={enviarCorreo}><FiSend />Confirm and send</button>}
            </div>}
          </div>}
          <dl className="ficha-envio">
            {datos.secciones.map(({ tipo, nombre, guia, cantidad }) => (
              <div key={tipo}>
                <dt>{nombre} · {cantidad} {cantidad === 1 ? 'job' : 'jobs'}</dt>
                <dd>{guia ? <>
                  <strong>{guia}</strong>
                  <button onClick={() => copiarGuia(guia)} title="Copy tracking number" aria-label={'Copy tracking number for ' + nombre}>
                    {copia.guia === guia && copia.mensaje === 'Copied' ? <FiCheck /> : <FiCopy />}
                  </button>
                </> : 'No tracking number'}</dd>
                {copia.guia === guia && <dd role="status">{copia.mensaje}</dd>}
              </div>
            ))}
            <div>
              <dt>Shipment date</dt>
              <dd>{fecha.format(new Date(datos.fecha_envio))}</dd>
              <dd>{hora.format(new Date(datos.fecha_envio))}</dd>
            </div>
            <div>
              <dt>Operator</dt>
              <dd>{datos.operador.nombre}</dd>
            </div>
          </dl>
          {datos.secciones.map(item => <TablaEnvios key={item.tipo} datos={item} buscar={buscar} />)}
        </> : datos.total ? <>
          <TablaEnvios datos={datos} abrir={abrir} />
          <div className="paginacion-envios">
            <button disabled={pagina === 1} onClick={() => { setDatos(null); setPagina(pagina - 1); }}>Previous</button>
            Page {pagina} of {Math.ceil(datos.total / 10)}
            <button disabled={pagina * 10 >= datos.total} onClick={() => { setDatos(null); setPagina(pagina + 1); }}>Next</button>
          </div>
        </> : <p className="mermas-vacio">{buscar ? 'No shipments match that job or tracking number.' : 'No shipments have been saved yet.'}</p>}
    </div>
  );
};
export default InkHistorialEnvios;
