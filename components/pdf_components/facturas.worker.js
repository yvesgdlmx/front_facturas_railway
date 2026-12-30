import { pdf } from '@react-pdf/renderer';
import crearPdfCobrados from './PdfCobrados';
import crearPdfNoCobrados from './PdfNoCobrados';
import crearPdf from '../Pdf';
import crearPdf2 from '../Pdf2';

const documentos = {
  cobrados: crearPdfCobrados,
  noCobrados: crearPdfNoCobrados,
  detallado: crearPdf,
  global: crearPdf2
};

self.onmessage = async ({ data: { tipo, datos } }) => {
  try {
    const documento = documentos[tipo](datos);
    self.postMessage(await pdf(documento).toBlob());
  } catch (error) {
    console.error('Error al generar el PDF de facturas', error.name, error.message);
    self.postMessage(null);
  }
};
