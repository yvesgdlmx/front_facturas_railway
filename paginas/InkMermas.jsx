import { useState, useEffect } from 'react';
import { FiDollarSign, FiMinus, FiPercent, FiActivity } from 'react-icons/fi';
import { calcularMerma } from '../components/resumenMensual';
import Periodo from '../components/Periodo';
import Descarga from '../components/Descarga';
import clienteAxios from '../config/clienteAxios';
import PdfInkMermas from '../components/pdf_components/PdfInkMermas';

const formato = new Intl.NumberFormat('es-MX', {
  minimumFractionDigits: 2, maximumFractionDigits: 2
});
const importe = valor => (valor < 0 ? '−$' : '$') + formato.format(Math.abs(valor));
const porcentaje = valor => Number.isFinite(valor) ? formato.format(valor) + '%' : '—';
const referencia = 5;

const InkMermas = () => {
  const hoy = new Date();
  const anterior = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
  const [mes, setMes] = useState(String(anterior.getMonth() + 1).padStart(2, '0'));
  const [ano, setAno] = useState(anterior.getFullYear());
  const [fallo, setFallo] = useState(false);
  const [intento, reintentar] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [registro, setRegistro] = useState(null);

  useEffect(() => {
    const control = new AbortController();
    setFallo(false);
    setCargando(true);
    setRegistro(null);
    const obtenerDatosMermCost = async () => {
      try {
        const { data } = await clienteAxios(`/orders/merm-cost/${ano}/${mes}`, { signal: control.signal });
        if (!control.signal.aborted) setRegistro(data[0] ?? null);
      } catch (error) {
        if (control.signal.aborted) return;
        setFallo(true);
        console.error('Error al obtener las mermas', error);
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    };
    obtenerDatosMermCost();
    return () => control.abort();
  }, [mes, ano, intento]);

  const nombre = new Date(ano, Number(mes) - 1, 1).toLocaleString('es-MX', {month:'long'});
  const selectedMonth = {value: mes, label: nombre.charAt(0).toUpperCase() + nombre.slice(1)};
  const sumaCost = parseFloat(registro?.suma_cost);
  const sumaCostMerm = parseFloat(registro?.suma_cost_merm);
  const disponible = Number.isFinite(sumaCost) && Number.isFinite(sumaCostMerm);
  const fivePercent = sumaCost * (referencia / 100);
  const diferencia = sumaCostMerm - sumaCost;
  const percentDiferencia = (diferencia / sumaCost) * 100;
  const total = calcularMerma(sumaCost, sumaCostMerm);
  const indicadores = [
    ['Costo base', sumaCost],
    ['Costo con merma', sumaCostMerm],
    ['Diferencia', diferencia],
    ['Total ajustado', total]
  ];

  // El arco parte de cero y amplía su escala para incluir el valor del período.
  const minimo = Math.min(0, Math.floor(percentDiferencia / 5) * 5);
  const maximo = Math.max(10, Math.ceil(percentDiferencia / 5) * 5);
  const posicion = valor => (valor - minimo) / (maximo - minimo) * 100;
  const puntos = Number((percentDiferencia - referencia).toFixed(2));

  return (
    <div className="reporte mermas">
      <div className="encabezado">
        <h1>Mermas</h1>
        <Periodo mes={mes} ano={ano} onMesChange={e => setMes(e.target.value)}
          onAnoChange={e => setAno(e.target.value)} />
      </div>
      {fallo && <p role="alert">No se pudo cargar el período. <button onClick={() => reintentar(n => n + 1)}>Volver a intentar</button></p>}
      {cargando && <p role="status">Cargando mermas…</p>}
      {!cargando && !fallo && !disponible && (
        <p className="mermas-vacio" role="status">
          {registro ? 'Faltan datos de costos' : 'No hay registros de mermas'} para {nombre} de {ano}.
        </p>
      )}
      {disponible && <>
        <section className="totales" aria-label="Costos del período">
          {indicadores.map(([titulo, valor]) => (
            <article key={titulo}>
              <strong>{importe(valor)}</strong>
              <span>{titulo}</span>
            </article>
          ))}
        </section>
        <div className="encabezado">
          <h2>Desglose de mermas</h2>
          <Descarga documento={
            <PdfInkMermas {...{ sumaCost, sumaCostMerm, fivePercent, diferencia, percentDiferencia, total, selectedMonth }} />
          } archivo={`mermas_${ano}_${mes}.pdf`} disponible={disponible} texto="Descargar PDF" />
        </div>
        <div className="mermas-detalle">
          <section className="mermas-grafico">
            <h3>Diferencia sobre el costo base</h3>
            {Number.isFinite(percentDiferencia) ? <>
              <div className="mermas-arco">
                <svg viewBox="0 0 240 125" aria-hidden="true">
                  <path d="M15 112a105 105 0 0 1 210 0" stroke="#eff1f4" />
                  <path d="M15 112a105 105 0 0 1 210 0" pathLength="100" stroke="#147c70"
                    strokeDasharray={`0 ${posicion(Math.min(0, percentDiferencia))} ${Math.abs(posicion(percentDiferencia) - posicion(0))} 101`} />
                  <path d="M120 1v13" stroke="#c38e32" strokeWidth="3" transform={`rotate(${posicion(referencia) * 1.8 - 90} 120 112)`} />
                </svg>
                <strong>{porcentaje(percentDiferencia)}</strong>
                <div><span>{minimo}%</span><span>{maximo}%</span></div>
              </div>
              <p><i />Referencia del 5%</p>
              <span className="mermas-estado">{puntos === 0 ? 'Igual a la referencia' :
                `${formato.format(Math.abs(puntos))} puntos porcentuales ${puntos > 0 ? 'por encima' : 'por debajo'}`}</span>
            </> : <p>El porcentaje no se puede calcular con un costo base de cero.</p>}
          </section>
          <table className="mermas-calculo">
            <thead><tr><th>Concepto</th><th>Resultado</th></tr></thead>
            <tbody>
              <tr><th><FiMinus />Diferencia<small>Costo con merma − costo base</small></th><td>{importe(diferencia)}</td></tr>
              <tr><th><FiActivity />Variación<small>Diferencia ÷ costo base × 100</small></th><td>{porcentaje(percentDiferencia)}</td></tr>
              <tr><th><FiPercent />Ajuste del 5%<small>Costo base × 0.05</small></th><td>{importe(fivePercent)}</td></tr>
            </tbody>
            <tfoot><tr><th><FiDollarSign />Total ajustado<small>Diferencia − ajuste del 5%</small></th><td>{importe(total)}</td></tr></tfoot>
          </table>
        </div>
      </>}
    </div>
  );
};
export default InkMermas;
