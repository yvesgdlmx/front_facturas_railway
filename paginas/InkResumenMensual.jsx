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
        const conDatos = resumen.filter(m => m.estado !== 'Sin datos');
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
  const filas = meses.filter(m => m.estado !== 'Sin datos');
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
        <h1>Resumen mensual</h1>
        <label className="periodo"><FiCalendar />Año
          <select value={ano} onChange={e => setAno(Number(e.target.value))}>
            {anos.map(a => <option key={a}>{a}</option>)}
          </select>
        </label>
      </div>
      {estado === 'cargando' && <p role="status">Cargando el resumen de {ano}…</p>}
      {estado === 'fallo' && <p role="alert">No se pudo consultar el año. <button onClick={() => reintentar(n => n + 1)}>Reintentar</button></p>}
      {estado === 'vacio' && <p className="mermas-vacio" role="status">Sin registros de cobros ni mermas en {ano}.</p>}
      {estado === 'listo' && <>
        <section className="totales" aria-label="Acumulado de meses completos">
          <article><strong>{importe(anual.bruto)}</strong><span>Cobrado antes de merma</span></article>
          <article><strong className="descuento">{importe(anual.merma)}</strong><span>Breakage · Merma ajustada</span></article>
          <article><strong>{importe(anual.neto)}</strong><span>Neto acumulado</span></article>
        </section>
        <p className="alcance">El acumulado incluye {anual.completos} de {filas.length} meses con registros. Solo se suman meses con cobros y merma disponibles.</p>
        <div className="vista-mensual">
          <section className="tendencia">
            <h2>Neto por mes</h2>
            <p>Selecciona un mes para consultar sus importes.</p>
            <div className="barras">
              {meses.map(m => (
                <button key={m.mes} aria-pressed={m.mes === seleccionado}
                  disabled={m.estado === 'Sin datos'} onClick={() => seleccionar(m.mes)}
                  title={m.nombre + ' · ' + (m.estado || importe(m.neto))}
                  aria-label={m.nombre + ' ' + (m.estado || importe(m.neto))}>
                  <span className="eje">
                    <i style={{ bottom: posicion(0) }} />
                    {m.neto !== null ? <b className={m.neto < 0 ? 'negativo' : ''}
                      style={{bottom: posicion(Math.min(0, m.neto)), height: Math.abs(m.neto) / escala * 100 + '%'}} />
                      : m.estado !== 'Sin datos' && <em style={{ bottom: posicion(0) }} />}
                  </span>
                  {m.nombre.slice(0, 3)}
                </button>
              ))}
            </div>
            <div className="leyenda"><span>Neto</span>{minimo < 0 && <span>Negativo</span>}
              {filas.length > anual.completos && <span className="incompleto">Pendiente</span>}
            </div>
          </section>
          <section ref={detalle} className="ficha-mes" aria-live="polite">
            <div className="encabezado">
              <h2>{mes.nombre} {ano}</h2>
              {mes.bruto !== null && <Link to="/" state={{ mes: String(mes.mes).padStart(2,'0'), ano }}>Ver cobrados <FiArrowUpRight /></Link>}
            </div>
            <table>
              <thead><tr><th>Concepto</th><th>Importe</th></tr></thead>
              <tbody>
                {conceptos.map(([clave, nombre]) => (
                  <tr key={clave}><th>{nombre}</th><td>{importe(mes[clave])}</td></tr>
                ))}
                <tr className="descuento"><th>Breakage</th><td>{importe(mes.merma)}</td></tr>
              </tbody>
              <tfoot><tr><th>Total neto</th><td>{mes.estado || importe(mes.neto)}</td></tr></tfoot>
            </table>
            <p>Breakage corresponde al total ajustado de Mermas.</p>
          </section>
        </div>
        <div className="encabezado"><h2>Comparativo de {ano}</h2><p>Total neto = Lens + Coatings + Click Fee + Tint − Breakage</p></div>
        <TablaResumenMensual meses={filas} seleccionado={seleccionado} elegir={abrirMes} />
      </>}
    </div>
  );
};

export default InkResumenMensual;
