import PropTypes from 'prop-types';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const estilos = StyleSheet.create({
  pagina: { padding: 40, paddingBottom: 55, fontSize: 11, color: '#25385f' },
  titulo: { fontSize: 21, fontFamily: 'Helvetica-Bold', marginBottom: 12 },
  guia: { marginTop: 12, marginBottom: 12, padding: 10, backgroundColor: '#eef3fc' },
  fila: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#e3e9f1', padding: 7 },
  pie: { position: 'absolute', bottom: 22, right: 40, fontSize: 9 }
});

const PdfEnvio = ({ envio }) => (
  <Document>
    <Page size="LETTER" style={estilos.pagina}>
      <Text style={estilos.titulo}>SATX LAB · Envío #{envio.id}</Text>
      <Text>{envio.tipo === 'TMEC' ? 'T-MEC' : 'NO T-MEC'}   |   {envio.trabajos.length} trabajos   |   {new Date(envio.fecha_envio).toLocaleString('es-MX')}</Text>
      <Text style={{marginTop: 7}}>Operador: {envio.operador.nombre}</Text>
      <Text style={estilos.guia}>Guía: {envio.guia.match(/.{1,42}/g).join('\n')}</Text>
      <View fixed style={[estilos.fila, {fontFamily: 'Helvetica-Bold'}]}>
        <Text style={{width:'10%'}}>#</Text><Text style={{width:'55%'}}>Trabajo</Text><Text>Fecha de escaneo</Text>
      </View>
      {envio.trabajos.map((item, i) => (
        <View wrap={false} style={estilos.fila} key={item.id}>
          <Text style={{width:'10%'}}>{i + 1}</Text>
          <Text style={{width:'55%'}}>{item.trabajo.match(/.{1,40}/g).join('\n')}</Text>
          <Text>{new Date(item.fecha_escaneo).toLocaleString('es-MX')}</Text>
        </View>
      ))}
      <Text fixed style={estilos.pie} render={({ pageNumber, totalPages }) => 'Envío #' + envio.id + '   ·   ' + pageNumber + ' / ' + totalPages} />
    </Page>
  </Document>
);
PdfEnvio.propTypes = {
  envio: PropTypes.shape({
    id: PropTypes.number, tipo: PropTypes.string, guia: PropTypes.string, fecha_envio: PropTypes.string,
    trabajos: PropTypes.array, operador: PropTypes.shape({ nombre: PropTypes.string })
  }).isRequired
};
export default PdfEnvio;
