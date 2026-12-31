import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSend, FiArchive, FiCheckCircle, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import { PiBarcode } from 'react-icons/pi';
import clienteAxios from '../config/clienteAxios';
import CharolaEnvio from '../components/listas/CharolaEnvio';

const categorias = { TMEC: 'T-MEC', NO_TMEC: 'NO T-MEC' };
const vacia = { id: null, revision: 0, trabajos: [], guia: null };

const InkEnvios = () => {
  const [charolas, setCharolas] = useState({});
  const [activa, setActiva] = useState('');
  const [capturaGuia, setCapturaGuia] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [pendientes, setPendientes] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);
  const [intento, recargar] = useState(0);
  const entrada = useRef(null);
  const audio = useRef(null);
  const cola = useRef([]);
  const procesando = useRef(false);
  const datos = useRef({});
  const disponible = !cargando && !!charolas.TMEC;
  const ocupada = pendientes > 0;
  const cajas = Object.values(charolas);
  const total = cajas.reduce((suma, caja) => suma + caja.trabajos.length, 0);
  const faltantes = cajas.filter(caja => caja.trabajos.length && !caja.guia).map(caja => categorias[caja.tipo]);
  const listo = total > 0 && !faltantes.length && !ocupada && !capturaGuia;

  useEffect(() => {
    const control = new AbortController();
    const cargar = async () => {
      setCargando(true);
      setAviso(null);
      try {
        const { data } = await clienteAxios.get('/envios/charolas', { signal: control.signal });
        if (control.signal.aborted) return;
        datos.current = { TMEC: vacia, NO_TMEC: vacia };
        for (const item of data) datos.current[item.tipo] = item;
        setCharolas(datos.current);
      } catch {
        if (control.signal.aborted) return;
        setCharolas({});
        setAviso({ error: true, texto: 'Unable to load the boxes. Select Refresh.' });
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    };
    cargar();
    return () => control.abort();
  }, [intento]);

  useEffect(() => () => { audio.current?.close(); }, []);
  useEffect(() => {
    if (!ocupada && disponible) entrada.current?.focus();
  }, [ocupada, disponible, activa, capturaGuia]);

  const notificar = (texto, error = false) => {
    setAviso({ texto, error });
    const contexto = audio.current;
    if (contexto?.state !== 'running') return;
    const tono = contexto.createOscillator();
    const volumen = contexto.createGain();
    tono.frequency.value = error ? 215 : 880;
    volumen.gain.value = 0.055;
    tono.connect(volumen).connect(contexto.destination);
    tono.start();
    tono.stop(contexto.currentTime + (error ? 0.24 : 0.09));
  };

  const elegir = (tipo, guia = false) => {
    setActiva(tipo);
    setCapturaGuia(guia);
    setAviso(null);
    entrada.current.value = '';
    entrada.current.focus();
  };

  // Conserva el orden de lectura aunque llegue el siguiente código antes de la respuesta.
  const registrar = async (tipo, accion, codigo) => {
    if (accion !== 'trabajo') setBloqueado(true);
    cola.current.push({ tipo, accion, codigo });
    setPendientes(n => n + 1);
    if (procesando.current) return;
    procesando.current = true;
    while (cola.current.length) {
      const lectura = cola.current.shift();
      const actual = datos.current[lectura.tipo] ?? vacia;
      const { id, revision, trabajos } = actual;
      const ruta = '/envios/' + id;
      let siguiente;
      try {
        if (lectura.accion === 'trabajo') {
          const { data } = await clienteAxios.post('/envios/trabajos', {
            tipo: lectura.tipo, trabajo: lectura.codigo, id, revision
          });
          siguiente = { ...actual, tipo: lectura.tipo, id: data.id, revision: data.revision, trabajos: [...trabajos, data.detalle] };
          notificar('Job ' + lectura.codigo + ' added to ' + categorias[lectura.tipo] + '.');
        } else if (lectura.accion === 'retirar') {
          const { data } = await clienteAxios.delete(ruta + '/trabajos/' + lectura.codigo, { data: { revision } });
          siguiente = { ...actual, revision: data.revision, trabajos: trabajos.filter(t => t.trabajo !== lectura.codigo) };
          notificar('Job ' + lectura.codigo + ' removed.');
        } else if (lectura.accion === 'guia') {
          const { data } = await clienteAxios.put(ruta + '/guia', { guia: lectura.codigo, revision });
          siguiente = { ...actual, ...data };
          setCapturaGuia(false);
          notificar(data.guia ? 'Tracking number assigned. Review the jobs before saving.' : 'Tracking number removed.');
        } else {
          const charolas = {};
          for (const [tipo, caja] of Object.entries(datos.current)) {
            charolas[tipo] = { id: caja.id, revision: caja.revision, guia: caja.guia };
          }
          const { data } = await clienteAxios.post('/envios/guardar', { charolas });
          datos.current = Object.fromEntries(Object.entries(datos.current).map(([tipo, caja]) =>
            [tipo, caja.trabajos.length ? vacia : caja]));
          setActiva('');
          setCapturaGuia(false);
          notificar('Shipment #' + data.id + ' saved · Total jobs: ' + data.cantidad);
        }
        if (siguiente) datos.current = { ...datos.current, [lectura.tipo]: siguiente };
        setCharolas(datos.current);
      } catch (error) {
        const sinProcesar = cola.current.map(item => item.codigo).join(', ');
        cola.current = [];
        const mensaje = error.response?.data?.message || 'Unable to confirm the action. Refresh the boxes.';
        notificar(mensaje + (sinProcesar ? ' Scan these pending codes again: ' + sinProcesar : ''), true);
      }
      setPendientes(cola.current.length);
    }
    procesando.current = false;
    setBloqueado(false);
  };

  const estado = !total ? 'Add jobs to one or both boxes.' :
    faltantes.length ? 'Tracking number needed for ' + faltantes.join(' and ') :
      cajas.some(caja => !caja.trabajos.length) ? 'The empty box will be included without a tracking number.' : 'Both tracking numbers are ready.';
  const guardar = () => {
    if (!listo) return notificar(ocupada ? 'Wait for all scans to finish.' : estado, true);
    registrar(null, 'guardar');
  };

  const leer = e => {
    e.preventDefault();
    const codigo = entrada.current.value.trim();
    entrada.current.value = '';
    if (!codigo) return;
    if (bloqueado) return;
    try {
      if (window.AudioContext && !audio.current) audio.current = new AudioContext();
    } catch { /* El aviso visual funciona sin audio. */ }
    const comando = codigo.toUpperCase().replace(/[\s-]/g, '');
    if (!capturaGuia && ['TMEC', 'NOTMEC'].includes(comando)) {
      elegir(comando === 'TMEC' ? 'TMEC' : 'NO_TMEC');
      return;
    }
    if (!capturaGuia && ['SAVE', 'GUARDAR'].includes(comando)) return guardar();
    if (!activa) return notificar('Select T-MEC or NO T-MEC before scanning.', true);
    const actual = charolas[activa];
    if (capturaGuia) {
      registrar(activa, 'guia', codigo);
    } else if (actual.guia) {
      notificar('This box has a tracking number. Save the shipment or remove the tracking number to add jobs.', true);
    } else if (['TRACKING', 'GUIA'].includes(comando) && (actual.trabajos.length || ocupada)) {
      elegir(activa, true);
    } else if (/^\d{1,50}$/.test(codigo)) {
      registrar(activa, 'trabajo', codigo);
    } else {
      notificar('Enter a numeric job number. To scan a tracking number, select Scan tracking number.', true);
    }
    entrada.current.focus();
  };

  const retirar = (tipo, trabajo) => {
    if (window.confirm('Remove ' + (trabajo ? 'job ' + trabajo : 'the tracking number') + ' from ' + categorias[tipo] + '?')) {
      elegir(tipo);
      registrar(tipo, trabajo ? 'retirar' : 'guia', trabajo);
    }
  };

  const lista = charolas[activa];
  const indicacion = !activa ? 'Select a box' : capturaGuia ? 'Scan the tracking number' :
    lista?.guia ? 'Tracking number assigned' : 'Scan a job';
  return (
    <div className="reporte envios">
      <div className="encabezado">
        <h1>Prepare shipment</h1>
        <Link to="/envios/historial"><FiArchive />Shipment history</Link>
      </div>
      <form className="lector" onSubmit={leer}>
        <label htmlFor="codigo">{indicacion} {activa && '· ' + categorias[activa]}</label>
        <div>
          <PiBarcode />
          <input id="codigo" ref={entrada} autoComplete="off" disabled={!disponible} readOnly={bloqueado}
            placeholder={capturaGuia ? 'Tracking number' : lista?.guia ? 'Switch boxes or scan SAVE' : 'Scan or type a code and press Enter'}
            onKeyDown={e => { if (e.key === 'Enter' || (e.key === 'Tab' && e.currentTarget.value)) leer(e); }} />
          <button disabled={!disponible || bloqueado || !activa || !!lista?.guia || (ocupada && capturaGuia)}>
            {capturaGuia ? 'Assign tracking number' : 'Add'}
          </button>
        </div>
      </form>
      <div className="estado-lector">
        <p role={aviso?.error ? 'alert' : 'status'}>
          {aviso?.error ? <FiAlertCircle /> : aviso && <FiCheckCircle />}
          {cargando ? 'Loading boxes…' : ocupada ? 'Saving scans…' : aviso?.texto || 'Your progress is saved automatically to your account.'}
        </p>
        <button disabled={ocupada || cargando} onClick={() => { setCapturaGuia(false); recargar(n => n + 1); }}>
          <FiRefreshCw />Refresh
        </button>
      </div>
      {disponible && <div className="charolas">
        {Object.entries(categorias).map(([tipo, nombre]) => (
          <CharolaEnvio key={tipo} nombre={nombre} charola={charolas[tipo]} activa={tipo === activa}
            capturando={tipo === activa && capturaGuia} ocupada={ocupada} elegir={() => elegir(tipo)}
            pedirGuia={() => elegir(tipo, !(tipo === activa && capturaGuia))}
            retirar={trabajo => retirar(tipo, trabajo)} />
        ))}
      </div>}
      {disponible && <div className="cierre-envio">
        <div><strong>Shipment total · {total} {total === 1 ? 'job' : 'jobs'}</strong>
          <p>{estado}</p>
        </div>
        <button className="guardar-envio" disabled={!listo} onClick={guardar}><FiSend />Save shipment</button>
      </div>}
      <details className="ayuda-lector">
        <summary>How to use the USB scanner</summary>
        <p>Select a box and scan each job with the cursor in the input field. End each scan with Enter or Tab.</p>
        <p>Scan TMEC or NO-TMEC to select a box. Scan TRACKING before each tracking number, then scan SAVE once to save the entire shipment. Wait for confirmation after each step.</p>
      </details>
    </div>
  );
};
export default InkEnvios;
