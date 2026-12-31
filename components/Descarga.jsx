import PropTypes from 'prop-types';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { FiDownload, FiLoader } from 'react-icons/fi';

const Descarga = ({ documento, archivo, texto, disponible }) => disponible ? (
  <PDFDownloadLink document={documento} fileName={archivo} className="descarga">
    {({loading, error}) => error ? 'Unable to generate PDF' : loading
      ? <><FiLoader className="animate-spin" />Preparing PDF</>
      : <><FiDownload />{texto}</>}
  </PDFDownloadLink>
) : <button className="descarga" disabled><FiDownload />{texto}</button>;


Descarga.propTypes = {
  documento: PropTypes.element.isRequired,
  archivo: PropTypes.string.isRequired,
  texto: PropTypes.string.isRequired,
  disponible: PropTypes.bool.isRequired
};

export default Descarga;
