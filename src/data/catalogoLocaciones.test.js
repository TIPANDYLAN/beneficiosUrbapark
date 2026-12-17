import {
  LOCACIONES_POR_CUPO,
  obtenerNombreLocacion,
} from './catalogoLocaciones.js';

test('contiene las diez locaciones configuradas', () => {
  expect(Object.keys(LOCACIONES_POR_CUPO)).toHaveLength(10);
  expect(obtenerNombreLocacion(1)).toBe('CC QUICENTRO SUR');
  expect(obtenerNombreLocacion('10')).toBe('Mall de los andes');
});

test('devuelve null para cupos sin una locacion configurada', () => {
  expect(obtenerNombreLocacion(null)).toBeNull();
  expect(obtenerNombreLocacion('')).toBeNull();
  expect(obtenerNombreLocacion(11)).toBeNull();
  expect(obtenerNombreLocacion('ubicacion')).toBeNull();
});
