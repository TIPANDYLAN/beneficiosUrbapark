import React, { useEffect, useRef, useState } from 'react';
import { condicionesPrenda, normalizarTexto } from './catalogoPrendas.js';

const tiposActa = [
  { clave: 'entrega', etiqueta: 'Entrega' },
  { clave: 'recepcion', etiqueta: 'Devolución' },
];

export function cantidadPrendaValida(valor) {
  return /^[1-9]$/.test(valor);
}

export default function ModalPrendas({ consulta, grupos, tipoActa, onTipoActa, seleccionadas, onTogglePrenda, onCondicion, onTalla, onCantidad, onRetry, onClose }) {
  const dialogo = useRef(null);
  const [busqueda, setBusqueda] = useState('');
  const esDevolucion = tipoActa === 'recepcion';
  const textoBuscado = normalizarTexto(busqueda);
  const gruposVisibles = grupos.filter(({ nombre }) => normalizarTexto(nombre).includes(textoBuscado));

  useEffect(() => {
    const dialog = dialogo.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={dialogo} className="modal-prendas" aria-labelledby="titulo-modal-prendas" onClose={onClose}>
      <header className="modal-prendas-encabezado">
        <h2 id="titulo-modal-prendas">Acta de uniformes</h2>
        <button
          type="button"
          className="modal-prendas-cerrar"
          aria-label="Cerrar modal de prendas"
          onClick={() => dialogo.current.close()}
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className="modal-prendas-filtros">
        <div className="modal-prendas-tipos" role="group" aria-label="Tipo de acta de uniformes">
          {tiposActa.map(({ clave, etiqueta }) => (
            <button
              key={clave}
              type="button"
              className="modal-prendas-tipo"
              aria-pressed={tipoActa === clave}
              onClick={() => onTipoActa(clave)}
            >
              {etiqueta}
            </button>
          ))}
        </div>
        <div className="modal-prendas-buscador">
          <input
            className="modal-prendas-busqueda"
            type="search"
            aria-label="Buscar prendas"
            placeholder="Buscar prendas…"
            value={busqueda}
            onChange={event => setBusqueda(event.target.value)}
          />
        </div>
      </div>
      {esDevolucion && consulta.estado === 'lista' && gruposVisibles.length > 0 && (
        <p className="modal-prendas-ayuda">Pulsa la prenda para alternar entre Devuelve, Descuenta y sin selección.</p>
      )}
      {consulta.estado === 'cargando' && <p role="status">Cargando prendas…</p>}
      {consulta.estado === 'error' && (
        <>
          <p role="alert">{consulta.mensaje || 'No se pudo cargar la lista de prendas.'}</p>
          <button type="button" className="btn" onClick={onRetry}>Reintentar</button>
        </>
      )}
      {consulta.estado === 'lista' && (
        gruposVisibles.length === 0 ? (
          <p role="status">{grupos.length ? 'No hay prendas que coincidan con la búsqueda.' : 'No hay prendas disponibles.'}</p>
        ) : (
          <ul className="modal-prendas-lista" aria-label="Prendas disponibles">
            {gruposVisibles.map(({ idGrupo, nombre, condiciones, condicion, variantes }) => {
              const seleccion = seleccionadas.get(idGrupo);
              const estadoRecepcion = esDevolucion ? seleccion?.estadoRecepcion : undefined;
              const errorCantidad = seleccion && !cantidadPrendaValida(seleccion.cantidad);
              const alternarSeleccion = () => onTogglePrenda(idGrupo);
              return (
                <li key={idGrupo}>
                  <div
                    className="checklist-box tarjeta-prenda"
                    data-estado-recepcion={estadoRecepcion}
                    onClick={event => {
                      if (!event.target.closest('label, input, select, option')) alternarSeleccion();
                    }}
                  >
                    <div className="tarjeta-prenda-cabecera">
                      <label className="tarjeta-prenda-opcion">
                        <input
                          type="checkbox"
                          checked={Boolean(seleccion)}
                          onChange={alternarSeleccion}
                        />
                        <span className="tarjeta-prenda-contenido">
                          <strong>{nombre}</strong>
                          {esDevolucion && <small>Usado</small>}
                          {estadoRecepcion && (
                            <small className="tarjeta-prenda-movimiento">
                              {estadoRecepcion === 'devuelve' ? 'Devuelve' : 'Descuenta'}
                            </small>
                          )}
                        </span>
                      </label>
                      {seleccion && (
                        <div className="tarjeta-prenda-controles">
                          <select
                            className="tarjeta-prenda-select"
                            aria-label={`Talla de ${nombre}`}
                            aria-describedby={!seleccion.talla ? `error-talla-prenda-${idGrupo}` : undefined}
                            value={seleccion.talla}
                            onChange={event => onTalla(idGrupo, event.target.value)}
                            required
                          >
                            <option value="" disabled>Talla</option>
                            {variantes.map(({ talla }) => <option key={talla} value={talla}>{talla}</option>)}
                          </select>
                          <input
                            className="tarjeta-prenda-cantidad"
                            type="number"
                            inputMode="numeric"
                            min="1"
                            max="9"
                            step="1"
                            required
                            value={seleccion.cantidad}
                            aria-label={`Cantidad de ${nombre}`}
                            title="Cantidad total de la prenda"
                            aria-invalid={errorCantidad}
                            aria-describedby={errorCantidad ? `error-cantidad-prenda-${idGrupo}` : undefined}
                            onChange={event => onCantidad(idGrupo, event.target.value)}
                          />
                        </div>
                      )}
                    </div>
                    {!esDevolucion && (
                      <select
                        className="tarjeta-prenda-select tarjeta-prenda-condicion"
                        aria-label={`Condición de ${nombre}`}
                        value={condicion}
                        onChange={event => onCondicion(idGrupo, event.target.value)}
                      >
                        {!condicion && <option value="" disabled>Sin condición</option>}
                        {condicionesPrenda.map(({ clave, etiqueta }) => (
                          <option key={clave} value={clave} disabled={!condiciones.has(clave)}>{etiqueta}</option>
                        ))}
                      </select>
                    )}
                    {seleccion && !seleccion.talla && <small id={`error-talla-prenda-${idGrupo}`}>Selecciona una talla.</small>}
                    {errorCantidad && <small id={`error-cantidad-prenda-${idGrupo}`}>Ingresa una cantidad del 1 al 9.</small>}
                  </div>
                </li>
              );
            })}
          </ul>
        )
      )}
    </dialog>
  );
}
