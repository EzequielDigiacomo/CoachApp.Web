import {
  Block,
  Button,
  List,
  ListInput,
  ListItem,
  Preloader,
} from 'konsta/react'
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ApiError } from '../api/cliente'
import { personalizadoApi } from '../api/personalizado'
import { atletasApi } from '../api/entrenamientos'
import {
  MODULO_PERSONALIZADO,
  type AtletaDto,
  type EjercicioCatalogoDto,
  type GrupoMuscularDto,
  type PlanPersonalizadoDetalleDto,
} from '../tipos/api'
import { Modal } from '../componentes/Modal'
import { MarcoPagina } from '../ui/MarcoPagina'

const ETIQUETAS_GRUPO_ES: Record<string, string> = {
  chest: 'Pecho',
  back: 'Espalda',
  shoulders: 'Hombros',
  'upper arms': 'Brazos',
  'lower arms': 'Antebrazos',
  forearms: 'Antebrazos',
  'upper legs': 'Piernas',
  'lower legs': 'Pantorrillas',
  calves: 'Pantorrillas',
  waist: 'Abdomen',
  abs: 'Abdomen',
  'abdomen / cintura': 'Abdomen',
  cardio: 'Cardio',
  neck: 'Cuello',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  quadriceps: 'Cuádriceps',
  hamstrings: 'Isquiotibiales',
  thighs: 'Muslos',
  hips: 'Caderas',
  glutes: 'Glúteos',
  face: 'Cara',
  feet: 'Pies',
  hands: 'Manos',
  'full body': 'Cuerpo completo',
  fullbody: 'Cuerpo completo',
}

function etiquetaGrupoEs(id: string, nombre: string): string {
  const clave = id.trim().toLowerCase()
  return ETIQUETAS_GRUPO_ES[clave] ?? ETIQUETAS_GRUPO_ES[nombre.trim().toLowerCase()] ?? nombre
}

function formatoSerieReps(series: string, reps: string | null): string {
  const s = series.trim()
  const r = reps?.trim()
  if (s && r) return `${s} × ${r} reps`
  if (s) return s
  if (r) return `${r} reps`
  return 'Sin objetivo'
}

export function PlanPersonalizadoDetallePage() {
  const { id } = useParams()
  const planId = Number(id)
  const [plan, setPlan] = useState<PlanPersonalizadoDetalleDto | null>(null)
  const [atletas, setAtletas] = useState<AtletaDto[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [etiquetaDia, setEtiquetaDia] = useState('')
  const [atletaId, setAtletaId] = useState('')
  const [diaParaEjercicio, setDiaParaEjercicio] = useState<number | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [grupos, setGrupos] = useState<GrupoMuscularDto[]>([])
  const [grupoActivo, setGrupoActivo] = useState<string | null>(null)
  const [resultados, setResultados] = useState<EjercicioCatalogoDto[]>([])
  const [nombreManual, setNombreManual] = useState('')
  const [series, setSeries] = useState('3')
  const [reps, setReps] = useState('10')
  const [ocupado, setOcupado] = useState(false)
  const [preview, setPreview] = useState<EjercicioCatalogoDto | null>(null)

  const cargar = useCallback(async () => {
    if (!Number.isFinite(planId)) {
      return
    }
    setCargando(true)
    setError(null)
    try {
      const [detalle, listaAtletas] = await Promise.all([
        personalizadoApi.obtenerPlan(planId),
        atletasApi.listar(undefined, undefined, MODULO_PERSONALIZADO),
      ])
      setPlan(detalle)
      setAtletas(listaAtletas.filter((a) => a.activo))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo cargar el plan.')
    } finally {
      setCargando(false)
    }
  }, [planId])

  useEffect(() => {
    void cargar()
  }, [cargar])

  async function agregarDia() {
    if (!etiquetaDia.trim()) {
      return
    }
    setOcupado(true)
    setError(null)
    try {
      await personalizadoApi.crearDia(planId, { etiqueta: etiquetaDia.trim() })
      setEtiquetaDia('')
      await cargar()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo agregar el día.')
    } finally {
      setOcupado(false)
    }
  }

  async function asignar() {
    const idAtleta = Number(atletaId)
    if (!Number.isFinite(idAtleta)) {
      setError('Elegí un alumno.')
      return
    }
    setOcupado(true)
    setError(null)
    try {
      await personalizadoApi.asignar(planId, idAtleta)
      setAtletaId('')
      await cargar()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo asignar.')
    } finally {
      setOcupado(false)
    }
  }

  useEffect(() => {
    if (diaParaEjercicio == null) {
      return
    }

    let cancelado = false
    void (async () => {
      try {
        const lista = await personalizadoApi.listarGrupos()
        if (cancelado) {
          return
        }
        setGrupos(lista)
        setError(null)
        const preferido =
          lista.find((g) => g.id.toUpperCase() === 'CHEST') ?? lista[0]
        if (preferido) {
          setGrupoActivo(preferido.id)
          setOcupado(true)
          try {
            const ejercicios = await personalizadoApi.buscarEjercicios({
              grupo: preferido.id,
            })
            if (!cancelado) {
              setResultados(ejercicios)
            }
          } catch (e) {
            if (!cancelado) {
              setResultados([])
              setError(
                e instanceof ApiError ? e.message : 'No se pudo cargar el catálogo.',
              )
            }
          } finally {
            if (!cancelado) {
              setOcupado(false)
            }
          }
        }
      } catch (e) {
        if (!cancelado) {
          setGrupos([])
          setResultados([])
          setError(
            e instanceof ApiError
              ? e.message
              : 'No se pudieron cargar los grupos. ¿La API está corriendo?',
          )
        }
      }
    })()

    return () => {
      cancelado = true
    }
  }, [diaParaEjercicio])

  async function cargarPorGrupo(grupoId: string) {
    setGrupoActivo(grupoId)
    setOcupado(true)
    setError(null)
    try {
      setResultados(
        await personalizadoApi.buscarEjercicios({
          grupo: grupoId,
          q: busqueda.trim() || undefined,
        }),
      )
    } catch (e) {
      setResultados([])
      setError(e instanceof ApiError ? e.message : 'No se pudo cargar el grupo.')
    } finally {
      setOcupado(false)
    }
  }

  async function buscarEjercicios() {
    const q = busqueda.trim()
    if (!q && !grupoActivo) {
      setError('Elegí un grupo o escribí un nombre para buscar.')
      return
    }
    setOcupado(true)
    setError(null)
    try {
      setResultados(
        await personalizadoApi.buscarEjercicios({
          q: q || undefined,
          grupo: grupoActivo ?? undefined,
        }),
      )
    } catch (e) {
      setResultados([])
      setError(e instanceof ApiError ? e.message : 'No se pudo buscar ejercicios.')
    } finally {
      setOcupado(false)
    }
  }

  async function agregarEjercicio(opcion?: EjercicioCatalogoDto) {
    if (diaParaEjercicio == null) {
      return
    }
    const nombre = opcion?.nombre ?? nombreManual.trim()
    if (!nombre) {
      setError('Indicá un nombre de ejercicio.')
      return
    }
    setOcupado(true)
    setError(null)
    try {
      await personalizadoApi.crearEjercicio(diaParaEjercicio, {
        ejercicioExternoId: opcion?.id ?? null,
        nombre,
        seriesObjetivo: series.trim() || '3',
        repsObjetivo: reps.trim() || null,
      })
      setNombreManual('')
      setResultados([])
      setBusqueda('')
      setGrupoActivo(null)
      setDiaParaEjercicio(null)
      await cargar()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo agregar el ejercicio.')
    } finally {
      setOcupado(false)
    }
  }

  if (cargando) {
    return (
      <MarcoPagina titulo="Plan" atras="/personalizado/planes">
        <Block className="flex justify-center py-8">
          <Preloader />
        </Block>
      </MarcoPagina>
    )
  }

  if (!plan) {
    return (
      <MarcoPagina titulo="Plan" atras="/personalizado/planes">
        <Block>
          <p className="error">{error ?? 'Plan no encontrado.'}</p>
        </Block>
      </MarcoPagina>
    )
  }

  return (
    <MarcoPagina
      titulo={plan.nombre}
      subtitulo={plan.notas ?? 'Detalle del plan personalizado'}
      atras="/personalizado/planes"
    >
      {error && (
        <Block>
          <p className="error">{error}</p>
        </Block>
      )}

      <Block strong inset className="space-y-3">
        <h3 className="text-[15px] font-semibold">Días</h3>
        <List strong inset>
          <ListInput
            label="Etiqueta del día"
            type="text"
            placeholder="Día A"
            value={etiquetaDia}
            onChange={(e) => setEtiquetaDia((e.target as HTMLInputElement).value)}
          />
        </List>
        <Button onClick={() => void agregarDia()} disabled={ocupado || !etiquetaDia.trim()}>
          Agregar día
        </Button>
      </Block>

      {plan.dias.map((dia) => (
        <Block key={dia.id} strong inset className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <strong>{dia.etiqueta}</strong>
            <Button small onClick={() => setDiaParaEjercicio(dia.id)}>
              + Ejercicio
            </Button>
          </div>
          <List strong inset>
            {dia.ejercicios.length === 0 && (
              <ListItem title="Sin ejercicios" text="Agregá uno desde el catálogo o a mano." />
            )}
            {dia.ejercicios.map((ej) => (
              <ListItem
                key={ej.id}
                title={ej.nombre}
                text={formatoSerieReps(ej.seriesObjetivo, ej.repsObjetivo)}
                after={
                  <Button
                    small
                    tonal
                    onClick={() =>
                      void personalizadoApi.eliminarEjercicio(ej.id).then(cargar)
                    }
                  >
                    Quitar
                  </Button>
                }
              />
            ))}
          </List>
          <Button
            small
            tonal
            onClick={() => void personalizadoApi.eliminarDia(dia.id).then(cargar)}
          >
            Eliminar día
          </Button>
        </Block>
      ))}

      {diaParaEjercicio != null && (
        <Block strong inset className="space-y-3">
          <h3 className="text-[15px] font-semibold">Agregar ejercicio</h3>

          {error && <p className="error">{error}</p>}

          <p className="sutil text-[13px]">Grupo muscular</p>
          {grupos.length === 0 && !ocupado && (
            <p className="sutil text-[13px]">
              Sin grupos. Arrancá la API en Visual Studio y volvé a abrir “+ Ejercicio”.
            </p>
          )}
          <div className="grid grid-cols-3 gap-1.5">
            {grupos.map((g) => {
              const activo = grupoActivo === g.id
              return (
                <button
                  key={g.id}
                  type="button"
                  disabled={ocupado}
                  onClick={() => void cargarPorGrupo(g.id)}
                  className={[
                    'rounded-lg px-1.5 py-2 text-[11px] leading-tight text-center transition-colors',
                    'border border-[var(--borde)] disabled:opacity-50',
                    activo
                      ? 'bg-[var(--acento)] text-white border-transparent'
                      : 'bg-[var(--superficie)] text-[var(--texto)]',
                  ].join(' ')}
                >
                  {etiquetaGrupoEs(g.id, g.nombre)}
                </button>
              )
            })}
          </div>

          <List strong inset>
            <ListInput
              label="Buscar en catálogo (GIF)"
              type="text"
              placeholder="bench press…"
              value={busqueda}
              onChange={(e) => setBusqueda((e.target as HTMLInputElement).value)}
            />
            <ListInput
              label="Series / %"
              type="text"
              placeholder="3 · 80 90 100 · s1 80 s2 90"
              value={series}
              onChange={(e) => setSeries((e.target as HTMLInputElement).value)}
            />
            <ListInput
              label="Reps"
              type="text"
              placeholder="10 · 8-12"
              value={reps}
              onChange={(e) => setReps((e.target as HTMLInputElement).value)}
            />
            <ListInput
              label="O nombre manual"
              type="text"
              value={nombreManual}
              onChange={(e) => setNombreManual((e.target as HTMLInputElement).value)}
            />
          </List>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void buscarEjercicios()} disabled={ocupado}>
              Buscar
            </Button>
            <Button
              tonal
              onClick={() => void agregarEjercicio()}
              disabled={ocupado || !nombreManual.trim()}
            >
              Agregar manual
            </Button>
            <Button
              tonal
              onClick={() => {
                setDiaParaEjercicio(null)
                setGrupoActivo(null)
                setResultados([])
              }}
            >
              Cancelar
            </Button>
          </div>

          {grupoActivo != null && (
            <p className="sutil text-[13px]">
              {grupos.find((g) => g.id === grupoActivo)?.nombre ?? 'Grupo'}
              {ocupado ? ' · cargando…' : ` · ${resultados.length} ejercicios`}
            </p>
          )}

          {resultados.length === 0 && grupoActivo != null && !ocupado && (
            <List strong inset>
              <ListItem title="Sin ejercicios en este grupo." />
            </List>
          )}

          <div className="space-y-2">
            {resultados.map((r) => (
              <div
                key={r.id}
                role={r.imagenUrl ? 'button' : undefined}
                tabIndex={r.imagenUrl ? 0 : undefined}
                className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-[var(--borde)] bg-[var(--superficie)] p-2.5"
                onClick={() => {
                  if (r.imagenUrl || r.videoUrl) {
                    setPreview(r)
                  }
                }}
                onKeyDown={(e) => {
                  if (
                    (r.imagenUrl || r.videoUrl) &&
                    (e.key === 'Enter' || e.key === ' ')
                  ) {
                    e.preventDefault()
                    setPreview(r)
                  }
                }}
              >
                {r.imagenUrl ? (
                  <img
                    src={r.imagenUrl}
                    alt={r.nombre}
                    className="h-16 w-16 rounded-lg object-cover bg-black/20"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-lg bg-black/25 flex items-center justify-center text-[11px] opacity-50">
                    {r.videoUrl ? 'Video' : 'Sin foto'}
                  </div>
                )}
                <div className="min-w-0 overflow-hidden">
                  <div className="text-[14px] font-semibold leading-snug truncate">{r.nombre}</div>
                  <div className="sutil text-[12px] mt-0.5 line-clamp-2">
                    {[r.categoria, r.musculos, r.equipamiento].filter(Boolean).join(' · ')}
                  </div>
                </div>
                <div
                  className="shrink-0"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <Button
                    inline
                    small
                    rounded
                    className="!w-auto !min-w-0"
                    onClick={() => void agregarEjercicio(r)}
                  >
                    Usar
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {preview?.imagenUrl && (
            <Modal
              titulo={preview.nombre}
              subtitulo={[preview.categoria, preview.musculos, preview.equipamiento]
                .filter(Boolean)
                .join(' · ')}
              cerrarConFondo
              onCerrar={() => setPreview(null)}
            >
              <div className="flex flex-col items-center gap-3 p-2">
                <img
                  key={preview.imagenUrl}
                  src={preview.imagenUrl}
                  alt={preview.nombre}
                  className="max-h-[70vh] w-full max-w-lg rounded-lg object-contain bg-black/20"
                  referrerPolicy="no-referrer"
                />
                <Button
                  rounded
                  onClick={() => {
                    const elegido = preview
                    setPreview(null)
                    void agregarEjercicio(elegido)
                  }}
                >
                  Usar este ejercicio
                </Button>
              </div>
            </Modal>
          )}
        </Block>
      )}

      <Block strong inset className="space-y-3">
        <h3 className="text-[15px] font-semibold">Asignar a alumno</h3>
        <List strong inset>
          <ListInput
            label="Alumno"
            type="select"
            value={atletaId}
            onChange={(e) => setAtletaId((e.target as HTMLSelectElement).value)}
          >
            <option value="">Elegí…</option>
            {atletas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.apellido}, {a.nombre}
              </option>
            ))}
          </ListInput>
        </List>
        <Button onClick={() => void asignar()} disabled={ocupado || !atletaId}>
          Asignar plan
        </Button>
        <List strong inset>
          {plan.asignaciones.filter((a) => a.activa).map((a) => (
            <ListItem
              key={a.id}
              title={`${a.apellidoAtleta}, ${a.nombreAtleta}`}
              text={`Desde ${a.fechaAsignacion.slice(0, 10)}`}
              after={
                <Button
                  small
                  tonal
                  onClick={() =>
                    void personalizadoApi.desactivarAsignacion(a.id).then(cargar)
                  }
                >
                  Quitar
                </Button>
              }
            />
          ))}
        </List>
      </Block>
    </MarcoPagina>
  )
}
