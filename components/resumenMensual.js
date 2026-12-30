import { formatoImporte } from './formatoImporte.js';

export const conceptos = [
  ['lens', 'Lens'], ['coatings', 'Coatings'], ['clickFee', 'Click Fee'], ['tint', 'Tint']
];
const nombres = 'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');

// Acumular los importes mensuales en centavos evita diferencias entre el detalle y el año.
export const importe = valor => valor == null ? '—' :
  (valor < 0 ? '−' : '') + formatoImporte(Math.abs(valor) / 100);

export const calcularMerma = (base, costo) => costo - base - base * 0.05;

export function resumirMeses({ cobrados, mermas }) {
  return nombres.map((nombre, indice) => {
    const mes = indice + 1;
    const fila = cobrados.find(item => Number(item.mes) === mes);
    const costos = mermas.filter(item => Number(item.mes) === mes);
    const datos = {};
    let bruto = null;
    if (fila) {
      bruto = 0;
      for (const [clave] of conceptos) {
        const valor = Math.round(Number(fila[clave]) * 100);
        if (!Number.isSafeInteger(valor)) throw new Error('Importe mensual no válido');
        datos[clave] = valor;
        bruto += valor;
      }
    }
    let merma = null;
    if (costos.length === 1) {
      const valor = calcularMerma(parseFloat(costos[0].suma_cost), parseFloat(costos[0].suma_cost_merm));
      if (Number.isFinite(valor)) merma = Math.round(Number(valor.toFixed(2)) * 100);
    }
    const estado = !fila && !costos.length ? 'Sin datos' :
      costos.length > 1 ? 'Mermas duplicadas' : !fila ? 'Faltan cobros' :
      merma === null ? 'Falta merma' : '';
    return { nombre, mes, ...datos, bruto, merma, estado, neto: estado ? null : bruto - merma };
  });
}

export function acumular(meses) {
  const completos = meses.filter(m => m.neto !== null);
  const sumar = clave => completos.length ? completos.reduce((suma, m) => suma + m[clave], 0) : null;
  return { completos: completos.length, bruto: sumar('bruto'), merma: sumar('merma'), neto: sumar('neto') };
}
