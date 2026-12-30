import React from 'react';
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

const empresa = 'ESTACIONAMIENTOS URBANOS URBAPARK S.A.';
const formatearFecha = fecha => fecha ? fecha.split('-').reverse().join('/') : '';

function formatearFechaEmision(fecha) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const nombreMes = new Date(anio, mes - 1, dia).toLocaleDateString('es-EC', { month: 'long' });
  return `${dia} de ${nombreMes} del ${anio}`;
}

const styles = StyleSheet.create({
  page: {
    paddingVertical: 45,
    paddingHorizontal: 50,
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.5,
  },
  fechaEmision: { textAlign: 'right', marginBottom: 14 },
  destinatario: { marginBottom: 17 },
  asunto: { fontFamily: 'Times-Bold', marginBottom: 16 },
  saludo: { marginBottom: 14 },
  parrafo: { textAlign: 'justify', marginBottom: 14 },
  firma: { marginTop: 60, alignItems: 'flex-start', fontFamily: 'Times-Bold' },
  lineaFirma: { width: 220, borderBottomWidth: 1, marginBottom: 6 },
});

export default function RenunciaVoluntaria({ empleado, fechaEmision, fechaUltimoDia }) {
  const nombre = empleado?.nombreCompleto || [empleado?.nombre, empleado?.apellido].filter(Boolean).join(' ');
  const cedula = empleado?.cedula || empleado?.numCedula || empleado?.identificacion || '';
  const cargo = empleado?.cargo || '';
  const fecha = formatearFecha(fechaUltimoDia);
  const ciudad = empleado?.ciudad || '';

  return (
    <Document title="Carta de renuncia voluntaria">
      <Page size="A4" style={styles.page}>
        {fechaEmision && <Text style={styles.fechaEmision}>{formatearFechaEmision(fechaEmision)}</Text>}
        <View style={styles.destinatario}>
          <Text>Señores</Text>
          <Text>{empresa}</Text>
          <Text>{ciudad}</Text>
        </View>

        <Text style={styles.asunto}>Asunto: Renuncia voluntaria</Text>
        <Text style={styles.saludo}>De mi consideración:</Text>

        <Text style={styles.parrafo}>
          Yo, {nombre}, portador/a de la cédula de ciudadanía No. {cedula}, quien me desempeño como {cargo}, comunico de manera libre y voluntaria mi decisión de dar por terminada la relación laboral con {empresa}, siendo mi último día efectivo de trabajo el {fecha}.
        </Text>
        <Text style={styles.parrafo}>
          Solicito que se realice la liquidación de los valores que legalmente correspondan y se elabore el acta de finiquito respectiva. Me comprometo a entregar los bienes, documentos, valores, uniformes, credenciales y demás elementos bajo mi responsabilidad.
        </Text>

        <Text>Atentamente,</Text>
        <View style={styles.firma} wrap={false}>
          <View style={styles.lineaFirma} />
          <Text>{nombre}</Text>
          <Text>C.C. {cedula}</Text>
          <Text>{cargo}</Text>
        </View>
      </Page>
    </Document>
  );
}
