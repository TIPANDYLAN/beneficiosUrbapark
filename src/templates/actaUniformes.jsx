import React from 'react';
import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

const columnasBase = [
  { titulo: 'NO.', ancho: 33, campo: 'numero' },
  { titulo: 'CENTRO DE COSTO', ancho: 115, anchoConFirma: 107, campo: 'centroCosto' },
  { titulo: 'NOMBRE', ancho: 121, anchoConFirma: 112, campo: 'nombre' },
  { titulo: 'ARTÍCULOS', ancho: 101, anchoConFirma: 95, campo: 'nombre' },
  { titulo: 'TALLA', ancho: 33, campo: 'talla' },
  { titulo: 'CANT', ancho: 30, campo: 'cantidad' },
];
const columnaFirma = { titulo: 'FIRMA', ancho: 118 };
const columnaValor = { titulo: 'VALOR UNITARIO', ancho: 95, campo: 'valorUnitario' };

const paddingTextoCelda = 3;
const tamanoTextoCelda = 9;

function TextoCelda({ ancho, children }) {
  const limiteSinCortes = Math.max(1, Math.floor((ancho - 2 * paddingTextoCelda) / tamanoTextoCelda));

  return (
    <Text
      style={styles.cellText}
      hyphenationCallback={palabra => palabra.length > limiteSinCortes ? Array.from(palabra) : [palabra]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  page: { paddingVertical: 23, paddingHorizontal: 22, fontFamily: 'Helvetica', fontSize: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 19 },
  headerText: { color: '#323E4F', fontWeight: 'bold', paddingHorizontal: 4 },
  headerSubtitle: { fontStyle: 'italic', marginTop: 3 },
  logo: { width: 110, height: 33.4, marginRight: 8 },
  form: { borderWidth: 1, padding: 12 },
  title: { borderWidth: 0.5, textAlign: 'center', padding: 13, fontWeight: 'bold', marginBottom: 12 },
  metadata: { borderTopWidth: 0.5, borderLeftWidth: 0.5, borderRightWidth: 0.5, marginBottom: 12 },
  row: { flexDirection: 'row' },
  metadataRow: { flexDirection: 'row', borderBottomWidth: 0.5 },
  label: { width: 152, padding: 4, backgroundColor: '#F2F2F2', borderRightWidth: 0.5, fontWeight: 'bold', fontSize: 8 },
  value: { padding: 4, fontSize: 9 },
  table: { alignSelf: 'center', borderTopWidth: 0.5, borderLeftWidth: 0.5 },
  cell: { borderRightWidth: 0.5, borderBottomWidth: 0.5, justifyContent: 'center' },
  sharedCell: { paddingVertical: 4 },
  articleRow: { flexDirection: 'row', minHeight: 28 },
  articleRowConFirma: { minHeight: 34 },
  cellText: { paddingHorizontal: paddingTextoCelda, textAlign: 'center', fontSize: tamanoTextoCelda },
  columnHeader: { backgroundColor: '#D9D9D9', minHeight: 19 },
  columnTitle: { fontSize: 8, fontWeight: 'bold' },
  conditions: { borderWidth: 0.5, padding: 6, marginTop: 20 },
  paragraph: { textAlign: 'justify', lineHeight: 1.18, marginBottom: 5 },
  signature: { marginTop: 43, width: 222, alignSelf: 'center', borderTopWidth: 0.5, textAlign: 'center', paddingTop: 4, marginBottom: 12 },
  signatureActa: { marginTop: 55, width: 252 },
});

export function ParrafoActaUniformes({ children }) {
  return <Text style={styles.paragraph}>{children}</Text>;
}

export function FormatoActaUniformes({
  empleado, fechaEmision, titulo, subtitulo, articulos = [], mostrarValor = false,
  recuadro, firma, logo = '/logo156.png',
}) {
  const columnas = mostrarValor
    ? [...columnasBase, columnaValor]
    : [...columnasBase.map(columna => ({ ...columna, ancho: columna.anchoConFirma ?? columna.ancho })), columnaFirma];
  const columnasArticulos = columnas.slice(3, mostrarValor ? columnas.length : -1);
  const [anio, mes, dia] = (fechaEmision || '').split('-');
  const filas = articulos.length > 0 ? articulos : [{}];
  const datos = {
    numero: 1,
    nombre: empleado?.nombreCompleto || [empleado?.nombre, empleado?.apellido].filter(Boolean).join(' '),
    centroCosto: empleado?.centroCosto || empleado?.codCosto || '',
    ciudad: empleado?.ciudad || '',
  };

  return (
    <Document title={titulo}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text>FORMATO</Text>
            <Text style={styles.headerSubtitle}>{subtitulo}</Text>
          </View>
          <Image src={logo} style={styles.logo} />
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>{titulo.toUpperCase()}</Text>
          <View style={styles.metadata}>
            <View style={styles.metadataRow}>
              <Text style={styles.label}>CUSTODIO / RESPONSABLE:</Text>
              <Text style={styles.value}>Diana Salazar</Text>
            </View>
            <View style={styles.metadataRow}>
              <Text style={styles.label}>UNIDAD ADMINISTRATIVA:</Text>
              <Text style={styles.value}>TALENTO HUMANO</Text>
            </View>
            <View style={styles.metadataRow}>
              <Text style={[styles.label, { width: 36 }]}>FECHA/</Text>
              <Text style={[styles.value, { flexGrow: 1 }]}>CIUDAD: {datos.ciudad}</Text>
              <Text style={[styles.value, { flexGrow: 1 }]}>DÍA: {dia}</Text>
              <Text style={[styles.value, { flexGrow: 1 }]}>MES: {mes}</Text>
              <Text style={[styles.value, { flexGrow: 1 }]}>AÑO: {anio}</Text>
            </View>
          </View>

          <View style={styles.table}>
            <View style={styles.row}>
              {columnas.map(({ titulo, ancho }) => (
                <View key={titulo} style={[styles.cell, styles.columnHeader, { width: ancho }]}>
                  <Text style={[styles.cellText, styles.columnTitle]}>{titulo}</Text>
                </View>
              ))}
            </View>
            <View style={styles.row}>
              {columnas.slice(0, 3).map(({ titulo, ancho, campo }) => (
                <View key={titulo} style={[styles.cell, styles.sharedCell, { width: ancho }]}>
                  <TextoCelda ancho={ancho}>{datos[campo]}</TextoCelda>
                </View>
              ))}
              <View>
                {filas.map((articulo, indice) => (
                  <View key={indice} style={[styles.articleRow, !mostrarValor && styles.articleRowConFirma]} wrap={false}>
                    {columnasArticulos.map(({ titulo, ancho, campo }) => (
                      <View key={titulo} style={[styles.cell, { width: ancho }]}>
                        <TextoCelda ancho={ancho}>{articulo[campo] ?? ''}</TextoCelda>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
              {!mostrarValor && <View style={[styles.cell, styles.sharedCell, { width: columnaFirma.ancho }]} />}
            </View>
          </View>

          <View style={styles.conditions}>
            {recuadro}
          </View>

          <View style={[styles.signature, !mostrarValor && styles.signatureActa]} wrap={false}>
            {firma}
          </View>
        </View>
      </Page>
    </Document>
  );
}

export default function ActaUniformes({ empleado, fechaEmision, tipoActa = 'entrega', articulos = [], logo }) {
  const movimiento = tipoActa === 'recepcion' ? 'devolución' : 'entrega';

  return (
    <FormatoActaUniformes
      empleado={empleado}
      fechaEmision={fechaEmision}
      titulo={`Acta ${movimiento} de uniformes`}
      subtitulo={`Acta de ${movimiento} - Operaciones`}
      articulos={articulos}
      logo={logo}
      recuadro={(
        <>
          <ParrafoActaUniformes>Es responsabilidad del/a colaborador/a cuidar y mantener los uniformes extremadamente limpios, presentables y en buen estado, cumpliendo con los estándares de higiene y presentación establecidos por la empresa. El uniforme debe ser utilizado únicamente durante el cumplimiento de la jornada laboral y de acuerdo con las políticas y normativas empresariales vigentes.</ParrafoActaUniformes>
          <ParrafoActaUniformes>Cada colaborador/a es responsable del uso adecuado del uniforme que le ha sido asignado, así como de su conservación. Esto incluye mantenerlo en buenas condiciones, evitar daños intencionales o negligentes, y asegurar que no se extravíe.</ParrafoActaUniformes>
          <ParrafoActaUniformes>En caso de pérdida, deterioro por mal uso o daño atribuible al colaborador/a, este deberá asumir la responsabilidad correspondiente. El costo del uniforme podrá ser descontado directamente de su salario, conforme a las disposiciones legales y a las políticas internas de la empresa.</ParrafoActaUniformes>
        </>
      )}
      firma={<Text>TALENTO HUMANO</Text>}
    />
  );
}
