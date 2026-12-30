export const condicionesPrenda = [
  { clave: 'nueva', etiqueta: 'Nuevo' },
  { clave: 'usada', etiqueta: 'Usado' },
];

export const normalizarTexto = texto => texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ordenTallas = ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
const compararTallaNatural = new Intl.Collator('es', { numeric: true, sensitivity: 'base' }).compare;

function posicionTalla(talla) {
  const clave = talla.toUpperCase().replace(/^(X{2,})L$/, (_, equis) => `${equis.length}XL`);
  const posicion = ordenTallas.indexOf(clave);
  if (posicion !== -1) return posicion;
  return clave === 'SIN TALLA' ? ordenTallas.length + 1 : ordenTallas.length;
}

function ordenarVariantes(variantes) {
  return [...variantes].sort((a, b) =>
    posicionTalla(a.talla) - posicionTalla(b.talla) || compararTallaNatural(a.talla, b.talla)
  );
}

function presentarPrenda(prenda) {
  if (typeof prenda === 'string') return { nombre: prenda.trim(), talla: 'Sin talla', condicion: '', precio: null };

  const campos = Object.fromEntries(
    Object.entries(prenda ?? {})
      .filter(([, valor]) => typeof valor === 'string' || typeof valor === 'number')
      .map(([clave, valor]) => [normalizarTexto(clave), String(valor).trim()])
      .filter(([, valor]) => valor)
  );
  const nombre = campos.nomprenda || campos.nombre || campos.descripcion || campos.prenda || campos.articulo || campos.producto;
  const precio = campos.precio === undefined ? NaN : Number(campos.precio);
  const estado = normalizarTexto(campos.condicion || campos.estado || '');
  return {
    nombre: nombre || 'Prenda sin descripción',
    talla: campos.talla || 'Sin talla',
    condicion: estado === 'nueva' || estado === 'nuevo' ? 'nueva' : estado === 'usada' || estado === 'usado' ? 'usada' : '',
    precio: Number.isFinite(precio) && precio >= 0 ? precio : null,
  };
}

export function agruparPrendas(prendas) {
  const grupos = new Map();
  prendas.forEach((prenda, idGrupo) => {
    const { nombre, talla, condicion, precio } = presentarPrenda(prenda);
    const clave = nombre.trim().toUpperCase();
    if (!grupos.has(clave)) grupos.set(clave, { idGrupo, nombre, condiciones: new Map() });
    const { condiciones } = grupos.get(clave);
    if (!condiciones.has(condicion)) condiciones.set(condicion, new Map());
    const variantes = condiciones.get(condicion);
    if (!variantes.has(talla.toUpperCase())) variantes.set(talla.toUpperCase(), { talla, precio });
  });

  return Array.from(grupos.values(), ({ idGrupo, nombre, condiciones }) => {
    const variantesDevolucion = new Map();
    for (const variantes of condiciones.values()) {
      for (const [clave, variante] of variantes) variantesDevolucion.set(clave, { ...variante, precio: null });
    }
    // En devolución solo se utiliza el precio de catálogo de la variante usada.
    for (const [clave, variante] of condiciones.get('usada') ?? []) variantesDevolucion.set(clave, variante);

    return {
      idGrupo,
      nombre,
      condiciones: new Map(Array.from(condiciones, ([condicion, variantes]) => [condicion, ordenarVariantes(variantes.values())])),
      variantesDevolucion: ordenarVariantes(variantesDevolucion.values()),
    };
  });
}
