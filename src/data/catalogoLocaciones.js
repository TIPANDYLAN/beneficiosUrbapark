export const LOCACIONES_POR_CUPO = Object.freeze({
  1: 'CC QUICENTRO SUR',
  2: 'Valle - Scala Shopping',
  3: 'Norte - Portal Shopping',
  4: 'C. C Mall del Sol',
  5: 'Centro - Supermaxi 12 de Octubre',
  6: 'C.C Mall del Sur',
  7: 'Valle de los chillos - San luis shopping',
  8: 'C.C Village Plaza',
  9: 'Supermaxi El Vergel',
  10: 'Mall de los andes',
});

export function obtenerNombreLocacion(cupo) {
  if (cupo === null || cupo === undefined || cupo === '') {
    return null;
  }

  const codigo = Number(cupo);

  if (!Number.isInteger(codigo)) {
    return null;
  }

  return LOCACIONES_POR_CUPO[codigo] ?? null;
}
