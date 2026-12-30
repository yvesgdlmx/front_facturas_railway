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
      <Text>Total de trabajos: {envio.cantidad}   |   {new Date(envio.fecha_envio).toLocaleString('es-MX')}</Text>
      <Text style={{marginTop: 7}}>Operador: {envio.operador.nombre}</Text>
      {envio.secciones.map(seccion => (
        <View key={seccion.tipo}>
          <View wrap={false} minPresenceAhead={seccion.cantidad ? 45 : 0}>
            <View style={estilos.guia}>
              <Text style={{ fontFamily: 'Helvetica-Bold' }}>{seccion.nombre}   |   Trabajos: {seccion.cantidad}</Text>
              <Text style={{ marginTop: 5 }}>{seccion.guia ? 'Guía: ' + seccion.guia.match(/.{1,42}/g).join('\n') : 'Sin trabajos · Sin guía'}</Text>
            </View>
            {seccion.cantidad > 0 && <View style={[estilos.fila, { fontFamily: 'Helvetica-Bold' }]}>
              <Text style={{width:'10%'}}>#</Text><Text style={{width:'55%'}}>Trabajo</Text><Text>Fecha de escaneo</Text>
            </View>}
          </View>
          {seccion.trabajos.map((item, i) => (
            <View wrap={false} style={estilos.fila} key={item.id}>
              <Text style={{width:'10%'}}>{i + 1}</Text>
              <Text style={{width:'55%'}}>{item.trabajo.match(/.{1,40}/g).join('\n')}</Text>
              <Text>{new Date(item.fecha_escaneo).toLocaleString('es-MX')}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text fixed style={estilos.pie} render={({ pageNumber, totalPages }) => 'Envío #' + envio.id + '   ·   ' + pageNumber + ' / ' + totalPages} />
    </Page>
  </Document>
);
PdfEnvio.propTypes = {
  envio: PropTypes.shape({
    id: PropTypes.number, cantidad: PropTypes.number, fecha_envio: PropTypes.string,
    secciones: PropTypes.array, operador: PropTypes.shape({ nombre: PropTypes.string })
  }).isRequired
};
export default PdfEnvio;
