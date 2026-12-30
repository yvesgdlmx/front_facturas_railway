import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArchive, FiCheckCircle, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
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
        setAviso({ error: true, texto: 'No se pudieron cargar las charolas. Pulsa Actualizar.' });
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
      const actual = datos.current[lectura.tipo];
      const { id, revision, trabajos, guia } = actual;
      const ruta = '/envios/' + id;
      let siguiente;
      try {
        if (lectura.accion === 'trabajo') {
          const { data } = await clienteAxios.post('/envios/trabajos', {
            tipo: lectura.tipo, trabajo: lectura.codigo, id, revision
          });
          siguiente = { ...actual, id: data.id, revision: data.revision, trabajos: [...trabajos, data.detalle] };
          notificar('Trabajo ' + lectura.codigo + ' agregado a ' + categorias[lectura.tipo] + '.');
        } else if (lectura.accion === 'retirar') {
          const { data } = await clienteAxios.delete(ruta + '/trabajos/' + lectura.codigo, { data: { revision } });
          siguiente = { ...actual, revision: data.revision, trabajos: trabajos.filter(t => t.trabajo !== lectura.codigo) };
          notificar('Trabajo ' + lectura.codigo + ' retirado.');
        } else if (lectura.accion === 'guia') {
          const { data } = await clienteAxios.put(ruta + '/guia', { guia: lectura.codigo, revision });
          siguiente = { ...actual, ...data };
          setCapturaGuia(false);
          notificar(data.guia ? 'Guía asignada. Revisa la lista antes de guardar.' : 'Guía retirada.');
        } else {
          const { data } = await clienteAxios.post(ruta + '/guardar', { revision, guia });
          siguiente = vacia;
          setActiva('');
          setCapturaGuia(false);
          notificar('Envío #' + data.id + ' guardado · ' + categorias[data.tipo] + ' · Guía ' + data.guia);
        }
        datos.current = { ...datos.current, [lectura.tipo]: siguiente };
        setCharolas(datos.current);
      } catch (error) {
        const sinProcesar = cola.current.map(item => item.codigo).join(', ');
        cola.current = [];
        const mensaje = error.response?.data?.message || 'No se pudo confirmar la operación. Actualiza las charolas.';
        notificar(mensaje + (sinProcesar ? ' Vuelve a escanear los códigos pendientes: ' + sinProcesar : ''), true);
      }
      setPendientes(cola.current.length);
    }
    procesando.current = false;
    setBloqueado(false);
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
    if (!activa) return notificar('Selecciona T-MEC o NO T-MEC antes de escanear.', true);
    const actual = charolas[activa];
    if (capturaGuia) {
      registrar(activa, 'guia', codigo);
    } else if (actual.guia) {
      if (comando === 'GUARDAR' && !ocupada) registrar(activa, 'guardar');
      else notificar('Ya hay una guía. Guarda el envío o quita la guía para agregar trabajos.', true);
    } else if (comando === 'GUIA' && (actual.trabajos.length || ocupada)) {
      elegir(activa, true);
    } else if (/^\d{1,50}$/.test(codigo)) {
      registrar(activa, 'trabajo', codigo);
    } else {
      notificar('Se espera un trabajo numérico. Para una guía, selecciona Escanear guía.', true);
    }
    entrada.current.focus();
  };

  const retirar = (tipo, trabajo) => {
    if (window.confirm('¿Retirar ' + (trabajo ? 'el trabajo ' + trabajo : 'la guía') + ' de ' + categorias[tipo] + '?')) {
      elegir(tipo);
      registrar(tipo, trabajo ? 'retirar' : 'guia', trabajo);
    }
  };

  const lista = charolas[activa];
  const indicacion = !activa ? 'Elige una charola' : capturaGuia ? 'Escanea la guía' :
    lista?.guia ? 'Revisa y guarda el envío' : 'Escanea un trabajo';
  return (
    <div className="reporte envios">
      <div className="encabezado">
        <h1>Preparar envío</h1>
        <Link to="/envios/historial"><FiArchive />Historial de envíos</Link>
      </div>
      <form className="lector" onSubmit={leer}>
        <label htmlFor="codigo">{indicacion} {activa && '· ' + categorias[activa]}</label>
        <div>
          <PiBarcode />
          <input id="codigo" ref={entrada} autoComplete="off" disabled={!disponible} readOnly={bloqueado}
            placeholder={capturaGuia ? 'Número de guía' : lista?.guia ? 'Escanea GUARDAR o usa el botón de la charola' : 'Escanea o escribe el código y presiona Enter'}
            onKeyDown={e => { if (e.key === 'Enter' || (e.key === 'Tab' && e.currentTarget.value)) leer(e); }} />
          <button disabled={!disponible || bloqueado || !activa || !!lista?.guia || (ocupada && capturaGuia)}>
            {capturaGuia ? 'Asignar guía' : 'Agregar'}
          </button>
        </div>
      </form>
      <div className="estado-lector">
        <p role={aviso?.error ? 'alert' : 'status'}>
          {aviso?.error ? <FiAlertCircle /> : aviso && <FiCheckCircle />}
          {cargando ? 'Recuperando charolas…' : ocupada ? 'Guardando lecturas…' : aviso?.texto || 'El avance se guarda automáticamente por usuario.'}
        </p>
        <button disabled={ocupada || cargando} onClick={() => { setCapturaGuia(false); recargar(n => n + 1); }}>
          <FiRefreshCw />Actualizar
        </button>
      </div>
      {disponible && <div className="charolas">
        {Object.entries(categorias).map(([tipo, nombre]) => (
          <CharolaEnvio key={tipo} nombre={nombre} charola={charolas[tipo]} activa={tipo === activa}
            capturando={tipo === activa && capturaGuia} ocupada={ocupada} elegir={() => elegir(tipo)}
            pedirGuia={() => elegir(tipo, !(tipo === activa && capturaGuia))}
            retirar={trabajo => retirar(tipo, trabajo)} guardar={() => registrar(tipo, 'guardar')} />
        ))}
      </div>}
      <details className="ayuda-lector">
        <summary>Cómo usar el escáner USB</summary>
        <p>Selecciona una charola y escanea cada trabajo con el cursor en el lector. Usa Enter o Tab al final de cada código.</p>
        <p>También puedes escanear los comandos TMEC o NO-TMEC para elegir la charola, GUIA antes de la guía y GUARDAR para confirmar. Espera la confirmación de cada paso.</p>
      </details>
    </div>
  );
};
export default InkEnvios;
