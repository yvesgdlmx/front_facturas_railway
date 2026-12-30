import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiSearch, FiTruck, FiCopy, FiCheck, FiMail, FiSend } from 'react-icons/fi';
import clienteAxios from '../config/clienteAxios';
import Descarga from '../components/Descarga';
import TablaEnvios from '../components/tables/TablaEnvios';
import PdfEnvio from '../components/pdf_components/PdfEnvio';

const fecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' });
const hora = new Intl.DateTimeFormat('es-MX', { timeStyle: 'medium', hour12: false });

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
      setCopia({ guia, mensaje: 'Copiada' });
    } catch {
      setCopia({ guia, mensaje: 'Copia la guía manualmente.' });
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
      setCorreo({ estado: 'error', mensaje: error.response?.data?.message || 'No se pudo confirmar el envío del correo.' });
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
        <button className="volver-envios" disabled={enviando} onClick={() => abrir(null)}><FiArrowLeft />Volver al historial</button>
        <div className="titulo-envio">
          <h1>Envío #{id}</h1>
          {datos && <>
            <span className="tipo-TMEC">Total de trabajos · {datos.cantidad}</span>
            <div className="acciones acciones-envio">
              <button className="descarga" disabled={enviando} onClick={() => setCorreo({ estado: 'confirmar' })}>
                <FiMail />Enviar por correo
              </button>
              <Descarga documento={documento} archivo={'envio_' + id + '.pdf'} disponible texto="Descargar PDF" />
            </div>
          </>}
        </div>
      </> : <div className="encabezado">
        <h1>Historial de envíos</h1>
        <Link to="/envios"><FiTruck />Preparar envío</Link>
      </div>}
      {!id && <form className="filtro-envios" onSubmit={e => { e.preventDefault(); filtrar(texto); }}>
        <label className="buscar"><FiSearch /><input aria-label="Trabajo o guía" placeholder="Número de trabajo o guía"
          type="search" value={texto} onChange={e => setTexto(e.target.value)} /></label>
        <button className="descarga">Buscar</button>
        {buscar && <button type="button" onClick={() => { setTexto(''); filtrar(''); }}>Ver todos</button>}
      </form>}
      {fallo ? <p role="alert">No se pudo cargar el envío o historial. <button onClick={() => reintentar(n => n + 1)}>Reintentar</button></p> :
        !datos ? <p role="status">Cargando…</p> : id ? <>
          {correo && <div className="correo-envio">
            {correo.mensaje ? <p role={correo.estado === 'error' ? 'alert' : 'status'}>{correo.mensaje}</p> :
              <p role="status">{enviando ? 'Enviando' : 'Enviar'} el PDF completo del envío #{id} a <strong>{datos.destinatario}</strong></p>}
            {!enviando && <div className="acciones">
              <button onClick={() => setCorreo(null)}>{correo.mensaje ? 'Cerrar' : 'Cancelar'}</button>
              {!correo.mensaje && <button className="descarga" onClick={enviarCorreo}><FiSend />Confirmar envío</button>}
            </div>}
          </div>}
          <dl className="ficha-envio">
            {datos.secciones.map(({ tipo, nombre, guia, cantidad }) => (
              <div key={tipo}>
                <dt>{nombre} · {cantidad} {cantidad === 1 ? 'trabajo' : 'trabajos'}</dt>
                <dd>{guia ? <>
                  <strong>{guia}</strong>
                  <button onClick={() => copiarGuia(guia)} title="Copiar guía" aria-label={'Copiar guía de ' + nombre}>
                    {copia.guia === guia && copia.mensaje === 'Copiada' ? <FiCheck /> : <FiCopy />}
                  </button>
                </> : 'Sin guía'}</dd>
                {copia.guia === guia && <dd role="status">{copia.mensaje}</dd>}
              </div>
            ))}
            <div>
              <dt>Fecha de envío</dt>
              <dd>{fecha.format(new Date(datos.fecha_envio))}</dd>
              <dd>{hora.format(new Date(datos.fecha_envio))} h</dd>
            </div>
            <div>
              <dt>Operador</dt>
              <dd>{datos.operador.nombre}</dd>
            </div>
          </dl>
          {datos.secciones.map(item => <TablaEnvios key={item.tipo} datos={item} buscar={buscar} />)}
        </> : datos.total ? <>
          <TablaEnvios datos={datos} abrir={abrir} />
          <div className="paginacion-envios">
            <button disabled={pagina === 1} onClick={() => { setDatos(null); setPagina(pagina - 1); }}>Anterior</button>
            Página {pagina} de {Math.ceil(datos.total / 10)}
            <button disabled={pagina * 10 >= datos.total} onClick={() => { setDatos(null); setPagina(pagina + 1); }}>Siguiente</button>
          </div>
        </> : <p className="mermas-vacio">{buscar ? 'No hay envíos con ese trabajo o guía.' : 'Aún no hay envíos guardados.'}</p>}
    </div>
  );
};
export default InkHistorialEnvios;
