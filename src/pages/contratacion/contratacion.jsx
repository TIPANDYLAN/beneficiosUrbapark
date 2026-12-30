// src/pages/Contratacion.jsx
import React, { useEffect, useMemo, useState, useRef, Suspense } from 'react';
import { useLoaderData, Await } from 'react-router-dom';
import { getPrendas } from '../../api/getPrendas.js';
import { generarPaquetePdfs } from '../../utils/generarPdfs.js';
import ModalPrendas, { cantidadPrendaValida } from './modalPrendas.jsx';
import { agruparPrendas } from './catalogoPrendas.js';
import './contratacion.css';

const DOCUMENTOS_DISPONIBLES = [
  { id: 'actaReglamentoInterno', nombre: 'Acta de Reglamento Interno' },
  { id: 'consentimientoAlcoholDrogas', nombre: 'Consentimiento Alcohol y Drogas' },
  { id: 'declaracionConsentimientoSSO', nombre: 'Declaración y Consentimiento SSO' },
  { id: 'adendumAcuerdoVoluntades', nombre: 'Adéndum y Acuerdo de Voluntades' },
  { id: 'autorizacionDescuentoSeguro', nombre: 'Autorización Descuento Seguro' },
  { id: 'cartaAcumulacionSueldos', nombre: 'Carta Acumulación de Sueldos' },
  { id: 'consentimientoMediosElectronicos', nombre: 'Consentimiento Medios Electrónicos' },
  { id: 'declaracionDatosBiometricos', nombre: 'Declaración Datos Biométricos' },
  { id: 'composicionRemuneracion', nombre: 'Composición de Remuneración' },
  { id: 'contrato', nombre: 'Contrato Individual de Trabajo' },
  { id: 'actaUniformes', nombre: 'Acta de uniformes' },
  { id: 'renunciaVoluntaria', nombre: 'Renuncia voluntaria' },
];

const hoyFormatted = new Date().toISOString().split('T')[0];
const prendasCargando = { estado: 'cargando', prendas: [] };

export default function Contratacion() {
  const { empleadosData } = useLoaderData();
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState('');
  const [objetoEmpleado, setObjetoEmpleado] = useState(null);
  const [generando, setGenerando] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [montoBono, setMontoBono] = useState('0.00');
  const [documentosMarcados, setDocumentosMarcados] = useState([]);
  const [fechaEmision, setFechaEmision] = useState(hoyFormatted);
  const [fechaUltimoDia, setFechaUltimoDia] = useState('');
  const [modalPrendasAbierto, setModalPrendasAbierto] = useState(false);
  const [tipoActaUniformes, setTipoActaUniformes] = useState('entrega');
  const [consultaPrendas, setConsultaPrendas] = useState(prendasCargando);
  const [intentoPrendas, setIntentoPrendas] = useState(0);
  const [prendasSeleccionadas, setPrendasSeleccionadas] = useState(() => new Map());
  const [condicionesEntrega, setCondicionesEntrega] = useState(() => new Map());
  const catalogoPrendas = useMemo(() => agruparPrendas(consultaPrendas.prendas ?? []), [consultaPrendas.prendas]);
  const esDevolucion = tipoActaUniformes === 'recepcion';
  const gruposPrendas = catalogoPrendas.map(grupo => {
    const condicionEntrega = condicionesEntrega.get(grupo.idGrupo)
      ?? ['nueva', 'usada'].find(condicion => grupo.condiciones.has(condicion)) ?? '';
    return {
      ...grupo,
      condicion: esDevolucion ? 'usada' : condicionEntrega,
      variantes: esDevolucion ? grupo.variantesDevolucion : grupo.condiciones.get(condicionEntrega),
    };
  });
  const gruposPorId = new Map(gruposPrendas.map(grupo => [grupo.idGrupo, grupo]));
  const prendasParaActa = new Map();
  for (const [indice, seleccion] of prendasSeleccionadas) {
    const grupo = gruposPorId.get(indice);
    if (!grupo) continue;
    const { nombre, condicion, variantes } = grupo;
    const variante = variantes.find(({ talla }) => talla.toUpperCase() === seleccion.talla.toUpperCase())
      ?? (variantes.length === 1 ? variantes[0] : null);
    prendasParaActa.set(indice, { ...seleccion, nombre, condicion, talla: variante?.talla ?? '', precio: variante?.precio ?? null });
  }
  const tienePrendas = prendasParaActa.size > 0;
  const documentosSeleccionados = documentosMarcados.filter(id => id !== 'actaUniformes' || tienePrendas);
  const renunciaSeleccionada = documentosSeleccionados.includes('renunciaVoluntaria');
  const documentosSeleccionables = DOCUMENTOS_DISPONIBLES.filter(({ id }) =>
    id !== 'renunciaVoluntaria' && (id !== 'actaUniformes' || tienePrendas)
  );
  const todosSeleccionados = documentosSeleccionables.every(({ id }) => documentosSeleccionados.includes(id));

  useEffect(() => {
    const controlador = new AbortController();

    async function precargarPrendas() {
      // Permitir que React descarte el primer efecto de prueba en StrictMode.
      await Promise.resolve();
      if (controlador.signal.aborted) return;

      try {
        const prendas = await getPrendas({ signal: controlador.signal });
        if (!controlador.signal.aborted) setConsultaPrendas({ estado: 'lista', prendas });
      } catch (error) {
        if (!controlador.signal.aborted) {
          setConsultaPrendas({ estado: 'error', mensaje: error.message });
        }
      }
    }

    precargarPrendas();
    return () => controlador.abort();
  }, [intentoPrendas]);

  const reintentarPrendas = () => {
    setConsultaPrendas(prendasCargando);
    setPrendasSeleccionadas(new Map());
    setCondicionesEntrega(new Map());
    setIntentoPrendas(valor => valor + 1);
  };

  const alternarPrenda = indice => {
    setPrendasSeleccionadas(previas => {
      const seleccionadas = new Map(previas);
      const prenda = seleccionadas.get(indice);
      if (!prenda) {
        seleccionadas.set(indice, {
          talla: '',
          cantidad: '1',
          estadoRecepcion: 'devuelve',
        });
      } else if (esDevolucion && prenda.estadoRecepcion === 'devuelve') {
        seleccionadas.set(indice, { ...prenda, estadoRecepcion: 'descuenta' });
      } else {
        seleccionadas.delete(indice);
      }
      return seleccionadas;
    });
  };

  const cambiarCondicionPrenda = (indice, condicion) => {
    if (gruposPorId.get(indice)?.condiciones.has(condicion)) {
      setCondicionesEntrega(previas => new Map(previas).set(indice, condicion));
    }
  };

  const cambiarTallaPrenda = (indice, talla) => {
    setPrendasSeleccionadas(previas => {
      const prenda = previas.get(indice);
      if (!prenda) return previas;
      return new Map(previas).set(indice, { ...prenda, talla });
    });
  };

  const cambiarCantidadPrenda = (indice, cantidad) => {
    setPrendasSeleccionadas(previas => {
      if (!previas.has(indice)) return previas;
      const seleccionadas = new Map(previas);
      seleccionadas.set(indice, { ...previas.get(indice), cantidad });
      return seleccionadas;
    });
  };

  const handleToggleDocumento = (id) => {
    setDocumentosMarcados((prev) =>
      prev.includes(id) ? prev.filter((docId) => docId !== id) : [...prev, id]
    );
  };

  const handleToggleTodos = () => {
    if (todosSeleccionados) {
      setDocumentosMarcados([]);
      return;
    }
    const seleccion = documentosSeleccionables.map(({ id }) => id);
    if (renunciaSeleccionada) seleccion.push('renunciaVoluntaria');
    setDocumentosMarcados(seleccion);
  };

  const abrirModalPrendas = () => {
    setDocumentosMarcados(prev => prev.includes('actaUniformes') ? prev : [...prev, 'actaUniformes']);
    setModalPrendasAbierto(true);
  };

  const isDraggingBono = useRef(false);

  const handleCardClick = (e, docId) => {
    if (isDraggingBono.current || e.target.closest('.campo-bono-inline input, .campo-renuncia-inline input')) {
      isDraggingBono.current = false;
      return;
    }
    handleToggleDocumento(docId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!objetoEmpleado || (renunciaSeleccionada && !fechaUltimoDia)) return;

    if (documentosSeleccionados.length === 0) {
      alert('Por favor, selecciona al menos un documento para generar.');
      return;
    }

    const articulos = documentosSeleccionados.includes('actaUniformes')
      ? [...prendasParaActa.values()]
      : [];
    if (articulos.some(({ cantidad, talla }) => !cantidadPrendaValida(cantidad) || !talla)) {
      setModalPrendasAbierto(true);
      return;
    }

    setGenerando(true);
    setProgreso(0);

    try {
      await generarPaquetePdfs(
        objetoEmpleado,
        documentosSeleccionados,
        {
          montoBono: parseFloat(montoBono) || 0,
          fechaEmision,
          fechaUltimoDia,
          tipoActaUniformes,
          articulosUniformes: articulos.map(prenda => ({ ...prenda, cantidad: Number(prenda.cantidad) })),
        },
        (porcentaje) => {
          setProgreso(porcentaje);
        }
      );
    } catch (error) {
      console.error('Error al generar documentación:', error);
      alert('Ocurrió un error al generar la documentación.');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="pagina-contratacion">
      <header className="header-seccion">
        <h1>
          <span>Módulo</span> <span>de Contratación</span>
        </h1>
      </header>

      <label htmlFor="empleado-input">
        Seleccione un colaborador para continuar con el proceso.
      </label>

      <form className="form-container" onSubmit={handleSubmit}>
        <Suspense
          fallback={
            <div className="campo-grupo">
              <input
                id="empleado-input-disabled"
                type="text"
                placeholder="Cargando empleados..."
                disabled
              />
              <label htmlFor="fecha-input" style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
                Fecha de emisión de los documentos:
              </label>
              <input
                className="fecha-input"
                type="date"
                value={fechaEmision}
                onChange={(e) => setFechaEmision(e.target.value)}
                disabled
              />
            </div>
          }
        >
          <Await
            resolve={empleadosData}
            errorElement={<p className="error-text" role="alert">No se pudo cargar la lista de empleados de n8n. Recargue la página para intentar nuevamente.</p>}
          >
            {(empleados) => {
              const lista = Array.isArray(empleados) ? empleados : empleados?.empleados || [];

              return (
                <div className="campo-grupo">
                  <input
                    id="empleado-input"
                    type="text"
                    list="empleados-list"
                    value={empleadoSeleccionado}
                    onChange={(e) => {
                      const valor = e.target.value;
                      setEmpleadoSeleccionado(valor);

                      const empEncontrado = lista.find((emp) => {
                        const nombreCompleto = `${emp.nombreCompleto}`.trim();
                        return nombreCompleto.toLowerCase() === valor.trim().toLowerCase();
                      });

                      setObjetoEmpleado(empEncontrado || null);
                    }}
                    placeholder="Escriba para buscar un empleado..."
                    disabled={generando}
                  />
                  {lista.length === 0 && <p role="status">No hay empleados disponibles en la lista de n8n.</p>}
                  <datalist id="empleados-list">
                    {lista.map((emp, index) => {
                      const nombreCompleto = `${emp.nombreCompleto}`.trim() || 'Sin nombre';
                      return <option key={emp.id || emp.cedula || index} value={nombreCompleto} />;
                    })}
                  </datalist>
                  <label htmlFor="fecha-input" style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
                    Fecha de emisión de los documentos:
                  </label>
                  <input
                    className="fecha-input"
                    type="date"
                    value={fechaEmision}
                    onChange={(e) => setFechaEmision(e.target.value)}
                    disabled={generando}
                  />
                </div>
              );
            }}
          </Await>
        </Suspense>

        {/* Sección de Selección de Documentos */}
        <div className="seccion-documentos" style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <span style={{ fontWeight: 'bold' }}>Documentos a incluir:</span>
            <button
              type="button"
              onClick={handleToggleTodos}
              disabled={generando}
              style={{
                background: 'none',
                border: 'none',
                color: '#0056b3',
                cursor: 'pointer',
                fontSize: '0.85rem',
                textDecoration: 'none',
              }}
            >
              {todosSeleccionados ? 'Deseleccionar todos' : 'Seleccionar todos'}
            </button>
          </div>

          <div
            className="grid-documentos"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
            }}
          >
            {DOCUMENTOS_DISPONIBLES.map((doc) => {
              const estaSeleccionado = documentosSeleccionados.includes(doc.id);
              const esComposicion = doc.id === 'composicionRemuneracion';
              const esRenuncia = doc.id === 'renunciaVoluntaria';
              const ocupaDosColumnas = estaSeleccionado && (esComposicion || esRenuncia);

              if (doc.id === 'actaUniformes') {
                return (
                  <div key={doc.id} className="wrapper-documento">
                    <div className="checklist-box tarjeta-acta-uniformes">
                      <input
                        type="checkbox"
                        aria-label="Incluir acta de uniformes"
                        checked={estaSeleccionado}
                        disabled={generando}
                        onChange={e => e.target.checked ? abrirModalPrendas() : handleToggleDocumento(doc.id)}
                      />
                      <button type="button" aria-haspopup="dialog" disabled={generando} onClick={abrirModalPrendas}>
                        {doc.nombre}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={doc.id}
                  className={`wrapper-documento ${ocupaDosColumnas ? 'span-dos-columnas' : ''}`}
                >
                  <div
                    className="checklist-box"
                    onMouseDown={(e) => {
                      if (e.target.closest('.campo-bono-inline input')) {
                        isDraggingBono.current = true;
                      } else {
                        isDraggingBono.current = false;
                      }
                    }}
                    onClick={(e) => handleCardClick(e, doc.id)}
                  >
                    <input
                      type="checkbox"
                      checked={estaSeleccionado}
                      readOnly
                      disabled={generando}
                    />
                    <span className="checklist-texto">{doc.nombre}</span>

                    {esComposicion && estaSeleccionado && (
                      <div className="campo-bono-inline">
                        <span className="bono-label">Monto:</span>

                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={montoBono}
                          onChange={(e) => setMontoBono(e.target.value)}
                          disabled={generando}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            isDraggingBono.current = true;
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        />
                      </div>
                    )}
                    {esRenuncia && estaSeleccionado && (
                      <div className="campo-renuncia-inline">
                        <span id="etiqueta-fecha-ultimo-dia">Último día efectivo de trabajo</span>
                        <input
                          id="fecha-ultimo-dia"
                          aria-labelledby="etiqueta-fecha-ultimo-dia"
                          className="fecha-input"
                          type="date"
                          value={fechaUltimoDia}
                          onChange={event => setFechaUltimoDia(event.target.value)}
                          disabled={generando}
                          required
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="btn"
          disabled={!objetoEmpleado || generando || documentosSeleccionados.length === 0}
        >
          {generando
            ? `Generando... (${progreso}%)`
            : `Generar documentación (${documentosSeleccionados.length})`}
        </button>
      </form>
      {modalPrendasAbierto && (
        <ModalPrendas
          consulta={consultaPrendas}
          grupos={gruposPrendas}
          tipoActa={tipoActaUniformes}
          onTipoActa={setTipoActaUniformes}
          seleccionadas={prendasParaActa}
          onTogglePrenda={alternarPrenda}
          onCondicion={cambiarCondicionPrenda}
          onTalla={cambiarTallaPrenda}
          onCantidad={cambiarCantidadPrenda}
          onRetry={reintentarPrendas}
          onClose={() => setModalPrendasAbierto(false)}
        />
      )}
    </div>
  );
}
