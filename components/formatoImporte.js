const formato = new Intl.NumberFormat('es-MX', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export const formatoImporte = valor => '$' + formato.format(valor);
