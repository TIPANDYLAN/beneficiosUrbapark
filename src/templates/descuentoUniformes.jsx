import React from 'react';
import { Text } from '@react-pdf/renderer';
import { FormatoActaUniformes, ParrafoActaUniformes } from './actaUniformes';

const moneda = new Intl.NumberFormat('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const negrita = { fontWeight: 'bold' };

export default function DescuentoUniformes({ empleado, fechaEmision, prendas, logo }) {
  const nombre = empleado?.nombreCompleto || [empleado?.nombre, empleado?.apellido].filter(Boolean).join(' ');
  const cedula = empleado?.cedula || empleado?.numCedula || empleado?.identificacion;
  const filas = prendas.map(({ nombre, talla, cantidad, precio }) => {
    const centavos = Number.isFinite(precio) && precio >= 0 ? Math.round(precio * 100) : null;
    return {
      nombre,
      talla,
      cantidad,
      valorUnitario: centavos === null ? 'Sin precio' : `$ ${moneda.format(centavos / 100)}`,
      subtotal: centavos === null ? null : centavos * cantidad,
    };
  });
  const total = filas.every(fila => fila.subtotal !== null)
    ? filas.reduce((suma, fila) => suma + fila.subtotal, 0)
    : null;

  return (
    <FormatoActaUniformes
      empleado={empleado}
      fechaEmision={fechaEmision}
      titulo="Descuento Uniformes"
      subtitulo="Acta de descuento - Operaciones"
      articulos={filas}
      mostrarValor
      logo={logo}
      recuadro={(
        <>
          <ParrafoActaUniformes>El/la trabajador(a) reconoce que mantiene un valor pendiente por concepto de: <Text style={negrita}>Descuento de Uniformes</Text></ParrafoActaUniformes>
          <ParrafoActaUniformes>
            El valor total a descontar asciende a <Text style={negrita}>{total === null ? 'un importe pendiente de confirmar' : `USD $ ${moneda.format(total / 100)}`}</Text>
          </ParrafoActaUniformes>
          <ParrafoActaUniformes>El/la trabajador(a) autoriza de manera libre, voluntaria y expresa a <Text style={negrita}>URBAPARK S.A.</Text> para que el valor antes indicado sea descontado de su remuneración y/o de los valores que le correspondan percibir por concepto de liquidación, de la siguiente manera:</ParrafoActaUniformes>
          <ParrafoActaUniformes>El/la trabajador(a) manifiesta que conoce el motivo del descuento y que otorga la presente autorización sin presión o coacción alguna.</ParrafoActaUniformes>
          <ParrafoActaUniformes>Para constancia de lo actuado, las partes suscriben la presente acta en dos ejemplares del mismo tenor y valor.</ParrafoActaUniformes>
        </>
      )}
      firma={(
        <>
          <Text style={negrita}>{nombre}</Text>
          {cedula && <Text>C.C. {cedula}</Text>}
        </>
      )}
    />
  );
}
