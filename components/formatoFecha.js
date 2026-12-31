// Conserva el día del registro sin convertirlo a otra zona horaria.
export const formatoFecha = valor => String(valor ?? '')
  .replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, '$2/$3/$1');
