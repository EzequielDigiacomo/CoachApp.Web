import { Block, Button, List, ListInput, ListItem, Preloader } from 'konsta/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError, mensajeApi } from '../api/cliente'
import { personalizadoApi } from '../api/personalizado'
import { NombreAtleta, textoAtleta } from '../componentes/NombreAtleta'
import type { AgendaEntrenamientoDto, AtletaDto, RegistroCargaDto } from '../tipos/api'
import { MarcoPagina } from '../ui/MarcoPagina'

const DIAS = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mié' },
  { id: 4, label: 'Jue' },
  { id: 5, label: 'Vie' },
  { id: 6, label: 'Sáb' },
  { id: 0, label: 'Dom' },
] as const

function hoyIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fechaCorta(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-')
  return y && m && d ? `${d}/${m}/${y}` : iso
}

export function AlumnoSeguimientoPage() {
  const { id } = useParams()
  const atletaId = Number(id)
  const [params] = useSearchParams()
  const navegar = useNavigate()
  const tabInicial = params.get('tab') === 'agenda' ? 'agenda' : 'cargas'

  const [tab, setTab] = useState<'cargas' | 'agenda'>(tabInicial)
  const [alumno, setAlumno] = useState<AtletaDto | null>(null)
  const [cargas, setCargas] = useState<RegistroCargaDto[]>([])
  const [agenda, setAgenda] = useState<AgendaEntrenamientoDto | null>(null)
  const [diasSemana, setDiasSemana] = useState<number[]>([])
  const [fechasExtra, setFechasExtra] = useState<string[]>([])
  const [fechasExcluidas, setFechasExcluidas] = useState<string[]>([])
  const [fechaNueva, setFechaNueva] = useState(hoyIso())
  const [cargando, setCargando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    if (!Number.isFinite(atletaId)) return
    setCargando(true)
    setError(null)
    try {
      const [a, regs, ag] = await Promise.all([
        api.get<AtletaDto>(`/api/atletas/${atletaId}`),
        personalizadoApi.listarCargas({ atletaId }),
        personalizadoApi.obtenerAgenda(atletaId),
      ])
      setAlumno(a)
      setCargas(regs)
      setAgenda(ag)
      setDiasSemana(ag.diasSemana ?? [])
      setFechasExtra(ag.fechasExtra ?? [])
      setFechasExcluidas(ag.fechasExcluidas ?? [])
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo cargar el seguimiento.')
    } finally {
      setCargando(false)
    }
  }, [atletaId])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const cargasPorDia = useMemo(() => {
    const mapa = new Map<string, RegistroCargaDto[]>()
    for (const c of cargas) {
      const clave = c.fecha.slice(0, 10)
      const lista = mapa.get(clave) ?? []
      lista.push(c)
      mapa.set(clave, lista)
    }
    return [...mapa.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [cargas])

  function toggleDia(d: number) {
    setDiasSemana((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => a - b),
    )
  }

  function agregarExtra() {
    const f = fechaNueva.slice(0, 10)
    if (!f) return
    setFechasExcluidas((prev) => prev.filter((x) => x !== f))
    setFechasExtra((prev) => (prev.includes(f) ? prev : [...prev, f].sort()))
  }

  function quitarExtra(f: string) {
    setFechasExtra((prev) => prev.filter((x) => x !== f))
  }

  function toggleExclusion(f: string) {
    setFechasExtra((prev) => prev.filter((x) => x !== f))
    setFechasExcluidas((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f].sort(),
    )
  }

  async function guardarAgenda() {
    setOcupado(true)
    setError(null)
    setAviso(null)
    try {
      const guardada = await personalizadoApi.guardarAgenda(atletaId, {
        diasSemana,
        fechasExtra,
        fechasExcluidas,
      })
      setAgenda(guardada)
      setAviso('Agenda guardada.')
    } catch (e) {
      setError(mensajeApi(e, 'No se pudo guardar la agenda.'))
    } finally {
      setOcupado(false)
    }
  }

  if (cargando) {
    return (
      <MarcoPagina titulo="Seguimiento" atras="/atletas">
        <Block className="text-center py-8">
          <Preloader />
        </Block>
      </MarcoPagina>
    )
  }

  if (!alumno) {
    return (
      <MarcoPagina titulo="Seguimiento" atras="/atletas">
        <Block>
          <p className="text-red-500">{error ?? 'Alumno no encontrado.'}</p>
        </Block>
      </MarcoPagina>
    )
  }

  return (
    <MarcoPagina
      titulo="Seguimiento"
      atras="/atletas"
      right={
        <Button inline small rounded tonal onClick={() => navegar('/atletas')}>
          Volver
        </Button>
      }
    >
      <Block strong inset className="!my-3">
        <div className="text-[15px] font-semibold">
          <NombreAtleta
            nombre={textoAtleta(alumno.apellido, alumno.nombre)}
            color={alumno.color}
          />
        </div>
        <p className="text-[13px] opacity-60 mt-1">
          Cargas día a día y días en que le toca entrenar.
        </p>
      </Block>

      <Block className="flex gap-2 !py-0">
        <Button small rounded tonal={tab !== 'cargas'} onClick={() => setTab('cargas')}>
          Cargas
        </Button>
        <Button small rounded tonal={tab !== 'agenda'} onClick={() => setTab('agenda')}>
          Agenda
        </Button>
      </Block>

      {(error || aviso) && (
        <Block>
          {error && <p className="text-red-500">{error}</p>}
          {aviso && <p className="text-green-500">{aviso}</p>}
        </Block>
      )}

      {tab === 'cargas' && (
        <>
          {cargasPorDia.length === 0 ? (
            <Block>
              <p className="opacity-60">Todavía no cargó kg ningún día.</p>
            </Block>
          ) : (
            cargasPorDia.map(([fecha, regs]) => (
              <Block key={fecha} strong inset className="!my-2">
                <h3 className="text-[14px] font-semibold mb-2">{fechaCorta(fecha)}</h3>
                <List strong inset className="!mx-0 !my-0">
                  {regs.map((r) => (
                    <ListItem
                      key={r.id}
                      title={r.nombreEjercicio || `Ejercicio #${r.planEjercicioId}`}
                      text={`Serie ${r.serie} · ${r.kg} kg${r.reps != null ? ` · ${r.reps} reps` : ''}`}
                    />
                  ))}
                </List>
              </Block>
            ))
          )}
        </>
      )}

      {tab === 'agenda' && (
        <>
          <Block strong inset>
            <p className="text-[13px] opacity-70 mb-3">
              Días de la semana recurrentes (mientras tenga plan activo):
            </p>
            <div className="flex flex-wrap gap-2">
              {DIAS.map((d) => (
                <Button
                  key={d.id}
                  type="button"
                  small
                  rounded
                  tonal={!diasSemana.includes(d.id)}
                  onClick={() => toggleDia(d.id)}
                >
                  {d.label}
                </Button>
              ))}
            </div>
          </Block>

          <Block strong inset>
            <p className="text-[13px] opacity-70 mb-2">Sumar fecha suelta:</p>
            <div className="flex flex-wrap gap-2 items-end">
              <List strong inset className="!m-0 flex-1 min-w-[160px]">
                <ListInput
                  label="Fecha"
                  type="date"
                  value={fechaNueva}
                  onChange={(e) => setFechaNueva((e.target as HTMLInputElement).value)}
                />
              </List>
              <Button type="button" small rounded onClick={agregarExtra}>
                Agregar
              </Button>
            </div>
            {fechasExtra.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {fechasExtra.map((f) => (
                  <Button
                    key={f}
                    type="button"
                    small
                    rounded
                    tonal
                    onClick={() => quitarExtra(f)}
                  >
                    {fechaCorta(f)} ×
                  </Button>
                ))}
              </div>
            )}
          </Block>

          <Block strong inset>
            <p className="text-[13px] opacity-70 mb-2">
              Excluir una fecha del patrón semanal (ej. feriado):
            </p>
            <div className="flex flex-wrap gap-2 items-end">
              <List strong inset className="!m-0 flex-1 min-w-[160px]">
                <ListInput
                  label="Fecha a excluir"
                  type="date"
                  value={fechaNueva}
                  onChange={(e) => setFechaNueva((e.target as HTMLInputElement).value)}
                />
              </List>
              <Button
                type="button"
                small
                rounded
                tonal
                onClick={() => toggleExclusion(fechaNueva.slice(0, 10))}
              >
                Excluir
              </Button>
            </div>
            {fechasExcluidas.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {fechasExcluidas.map((f) => (
                  <Button
                    key={f}
                    type="button"
                    small
                    rounded
                    outline
                    colors={{ outlineBorderIos: 'border-red-500', textIos: 'text-red-500' }}
                    onClick={() => toggleExclusion(f)}
                  >
                    {fechaCorta(f)} ×
                  </Button>
                ))}
              </div>
            )}
          </Block>

          {agenda && (
            <Block>
              <p className="text-[12px] opacity-50">
                Guardado: {agenda.diasSemana.length} día(s) semanales · {agenda.fechasExtra.length}{' '}
                extra · {agenda.fechasExcluidas.length} exclusión(es)
              </p>
            </Block>
          )}

          <Block className="flex justify-end">
            <Button inline rounded disabled={ocupado} onClick={() => void guardarAgenda()}>
              {ocupado ? 'Guardando…' : 'Guardar agenda'}
            </Button>
          </Block>
        </>
      )}
    </MarcoPagina>
  )
}
