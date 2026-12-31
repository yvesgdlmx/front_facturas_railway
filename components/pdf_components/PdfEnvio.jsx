import PropTypes from 'prop-types';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const fecha = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Mexico_City', month: '2-digit', day: '2-digit', year: 'numeric'
});

const estilos = StyleSheet.create({
  pagina: { padding: 40, paddingBottom: 76, fontSize: 11, color: '#1b2944' },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  etiqueta: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#10665e' },
  titulo: { fontSize: 24, fontFamily: 'Helvetica-Bold', marginTop: 5 },
  datos: { flexDirection: 'row', color: '#425570' },
  seccion: { marginTop: 16, borderRadius: 5, padding: 10, paddingHorizontal: 12, backgroundColor: '#eef2f8' },
  categoria: { flexDirection: 'row', justifyContent: 'space-between', fontFamily: 'Helvetica-Bold', fontSize: 12 },
  guia: { fontFamily: 'Courier', fontSize: 10, marginTop: 5 },
  fila: { flexDirection: 'row', height: 26, alignItems: 'center', fontFamily: 'Courier-Bold', fontSize: 10 },
  pie: { position: 'absolute', bottom: 48, right: 40, fontSize: 9, color: '#64748b' }
});

const listaTrabajos = ({ tipo, nombre, guia, cantidad, trabajos }) => {
  const columnas = trabajos.some(item => item.trabajo.length > 18) ? 1 : 4;
  const filas = [];
  for (let i = 0; i < trabajos.length; i += columnas) {
    filas.push(
      <View key={i} wrap={false} style={[estilos.fila, (i / columnas) % 2 ? { backgroundColor: '#f6f8fb' } : {}]}>
        {trabajos.slice(i, i + columnas).map(item => (
          <Text key={item.id} style={{ width: 100 / columnas + '%', paddingLeft: 12 }}>{item.trabajo}</Text>
        ))}
      </View>
    );
  }
  return (
    <View key={tipo}>
      <View wrap={false}>
        <View style={[estilos.seccion, tipo === 'TMEC' ? { backgroundColor: '#eaf5f2' } : {}]}>
          <View style={[estilos.categoria, tipo === 'TMEC' ? { color: '#10665e' } : {}]}>
            <Text>{nombre}</Text><Text>Jobs: {cantidad}</Text>
          </View>
          <Text style={estilos.guia}>{guia ? 'Tracking number: ' + guia.match(/.{1,60}/g).join('\n') : 'No jobs · No tracking number'}</Text>
        </View>
        {filas[0]}
      </View>
      {filas.slice(1)}
    </View>
  );
};

const PdfEnvio = ({ envio }) => (
  <Document title="SHIPPING">
    <Page size="LETTER" style={estilos.pagina}>
      <View style={estilos.encabezado}>
        <View><Text style={estilos.etiqueta}>SATX LAB</Text><Text style={estilos.titulo}>SHIPPING</Text></View>
        <View style={{ textAlign: 'right' }}>
          <Text style={estilos.etiqueta}>TOTAL JOBS</Text><Text style={estilos.titulo}>{envio.cantidad}</Text>
        </View>
      </View>
      <View style={estilos.datos}>
        <Text style={{ width: 165 }}>Ship date: {fecha.format(new Date(envio.fecha_envio))}</Text>
        <Text style={{ flex: 1 }}>Operator: {envio.operador.nombre}</Text>
      </View>
      {envio.secciones.map(listaTrabajos)}
      <Text fixed style={estilos.pie} render={({ pageNumber }) => 'Page ' + pageNumber} />
    </Page>
  </Document>
);
PdfEnvio.propTypes = {
  envio: PropTypes.shape({
    cantidad: PropTypes.number, fecha_envio: PropTypes.string,
    secciones: PropTypes.array, operador: PropTypes.shape({ nombre: PropTypes.string })
  }).isRequired
};
export default PdfEnvio;
