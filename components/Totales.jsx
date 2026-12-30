import PropTypes from 'prop-types';
import { numeroOTexto } from './propiedades';

const Totales = ({ pendiente, totalLensPrice, totalCoatingsPrice, totalTintPrice, totalClickFee, totalGeneral }) => {
  const lens = parseFloat(totalLensPrice) - parseFloat(totalCoatingsPrice) - parseFloat(totalTintPrice);
  const conceptos = [
    ['Total Lens', lens],
    ['Total Coatings', totalCoatingsPrice],
    ['Total Tint', totalTintPrice],
    ['Total Click Fee', totalClickFee],
    ['Total general', totalGeneral]
  ];
  return (
    <section className="totales" aria-label="Totales del período">
      {conceptos.map(([nombre, valor]) => (
        <article key={nombre}>
          <strong>{pendiente ? "—" : <>${Number(valor).toLocaleString('es-MX', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</>}</strong>
          <span>{nombre}</span>
        </article>
      ))}
    </section>
  );
};

Totales.propTypes = {
  pendiente: PropTypes.bool.isRequired,
  totalLensPrice: numeroOTexto,
  totalCoatingsPrice: numeroOTexto,
  totalTintPrice: numeroOTexto,
  totalClickFee: numeroOTexto,
  totalGeneral: numeroOTexto
};

export default Totales;
