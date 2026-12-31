import { useEffect, useRef, useState } from 'react';
import { FiCalendar, FiArrowUpRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import clienteAxios from '../config/clienteAxios';
import { acumular, conceptos, importe, resumirMeses } from '../components/resumenMensual';
import TablaResumenMensual from '../components/tables/TablaResumenMensual';

const actual = new Date().getFullYear();
const anos = Array.from({ length: Math.max(actual, 2027) - 2022 }, (_, i) => 2023 + i);

const InkResumenMensual = () => {
  const [ano, setAno] = useState(actual);
  const [intento, reintentar] = useState(0);
  const [meses, setMeses] = useState([]);
  const [seleccionado, seleccionar] = useState(1);
  const [estado, setEstado] = useState('cargando');
  const detalle = useRef(null);

  useEffect(() => {
    const control = new AbortController();
    const consultar = async () => {
      setEstado('cargando');
      try {
        const { data } = await clienteAxios('/orders/resumen-mensual/' + ano, { signal: control.signal });
        if (control.signal.aborted) return;
        const resumen = resumirMeses(data);
        const conDatos = resumen.filter(m => m.estado !== 'No data');
        setMeses(resumen);
        seleccionar(conDatos.at(-1)?.mes ?? 1);
        setEstado(conDatos.length ? 'listo' : 'vacio');
      } catch {
        if (!control.signal.aborted) setEstado('fallo');
      }
    };
    consultar();
    return () => control.abort();
  }, [ano, intento]);

  const anual = acumular(meses);
  const mes = meses[seleccionado - 1];
  const filas = meses.filter(m => m.estado !== 'No data');
  const valores = meses.map(m => m.neto ?? 0);
  const minimo = Math.min(0, ...valores);
  const maximo = Math.max(0, ...valores);
  const escala = maximo - minimo || 1;
  const posicion = valor => (valor - minimo) / escala * 100 + '%';
  const abrirMes = numero => {
    seleccionar(numero);
    detalle.current?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <div className="reporte mensual">
      <div className="encabezado">
        <h1>Monthly summary</h1>
        <label className="periodo"><FiCalendar />Year
          <select value={ano} onChange={e => setAno(Number(e.target.value))}>
            {anos.map(a => <option key={a}>{a}</option>)}
          </select>
        </label>
      </div>
      {estado === 'cargando' && <p role="status">Loading summary for {ano}…</p>}
      {estado === 'fallo' && <p role="alert">Unable to load data for this year. <button onClick={() => reintentar(n => n + 1)}>Retry</button></p>}
      {estado === 'vacio' && <p className="mermas-vacio" role="status">No payment or breakage records for {ano}.</p>}
      {estado === 'listo' && <>
        <section className="totales" aria-label="Totals for complete months">
          <article><strong>{importe(anual.bruto)}</strong><span>Payments before breakage</span></article>
          <article><strong className="descuento">{importe(anual.merma)}</strong><span>Adjusted breakage</span></article>
          <article><strong>{importe(anual.neto)}</strong><span>Net total</span></article>
        </section>
        <p className="alcance">Totals include {anual.completos} of {filas.length} months with records. Only months with both payment and breakage data are included.</p>
        <div className="vista-mensual">
          <section className="tendencia">
            <h2>Monthly net</h2>
            <p>Select a month to view its breakdown.</p>
            <div className="barras">
              {meses.map(m => (
                <button key={m.mes} aria-pressed={m.mes === seleccionado}
                  disabled={m.estado === 'No data'} onClick={() => seleccionar(m.mes)}
                  title={m.nombre + ' · ' + (m.estado || importe(m.neto))}
                  aria-label={m.nombre + ' ' + (m.estado || importe(m.neto))}>
                  <span className="eje">
                    <i style={{ bottom: posicion(0) }} />
                    {m.neto !== null ? <b className={m.neto < 0 ? 'negativo' : ''}
                      style={{bottom: posicion(Math.min(0, m.neto)), height: Math.abs(m.neto) / escala * 100 + '%'}} />
                      : m.estado !== 'No data' && <em style={{ bottom: posicion(0) }} />}
                  </span>
                  {m.nombre.slice(0, 3)}
                </button>
              ))}
            </div>
            <div className="leyenda"><span>Net</span>{minimo < 0 && <span>Negative</span>}
              {filas.length > anual.completos && <span className="incompleto">Pending</span>}
            </div>
          </section>
          <section ref={detalle} className="ficha-mes" aria-live="polite">
            <div className="encabezado">
              <h2>{mes.nombre} {ano}</h2>
              {mes.bruto !== null && <Link to="/" state={{ mes: String(mes.mes).padStart(2,'0'), ano }}>View paid invoices <FiArrowUpRight /></Link>}
            </div>
            <table>
              <thead><tr><th>Item</th><th>Amount</th></tr></thead>
              <tbody>
                {conceptos.map(([clave, nombre]) => (
                  <tr key={clave}><th>{nombre}</th><td>{importe(mes[clave])}</td></tr>
                ))}
                <tr className="descuento"><th>Breakage</th><td>{importe(mes.merma)}</td></tr>
              </tbody>
              <tfoot><tr><th>Net total</th><td>{mes.estado || importe(mes.neto)}</td></tr></tfoot>
            </table>
            <p>Breakage is the adjusted total from the Breakage report.</p>
          </section>
        </div>
        <div className="encabezado"><h2>Monthly comparison for {ano}</h2><p>Net total = Lens + Coatings + Click Fee + Tint − Breakage</p></div>
        <TablaResumenMensual meses={filas} seleccionado={seleccionado} elegir={abrirMes} />
      </>}
    </div>
  );
};

export default InkResumenMensual;
