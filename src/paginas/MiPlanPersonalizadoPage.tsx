import { Block, Button, List, ListInput, ListItem, Preloader } from 'konsta/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ApiError } from '../api/cliente'
import { personalizadoApi } from '../api/personalizado'
import type { MiPlanPersonalizadoDto, PlanEjercicioDto, RegistroCargaDto } from '../tipos/api'
import { MarcoPagina } from '../ui/MarcoPagina'

function hoyIso(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function MiPlanPersonalizadoPage() {
  const [params] = useSearchParams()
  const fechaInicial = params.get('fecha')?.slice(0, 10) || hoyIso()
  const [plan, setPlan] = useState<MiPlanPersonalizadoDto | null>(null)
  const [cargas, setCargas] = useState<RegistroCargaDto[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fecha, setFecha] = useState(fechaInicial)
  const [editando, setEditando] = useState<PlanEjercicioDto | null>(null)
  const [serie, setSerie] = useState('1')
  const [kg, setKg] = useState('')
  const [reps, setReps] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const mio = await personalizadoApi.miPlan()
      setPlan(mio)
      const regs = await personalizadoApi.listarCargas({ fecha })
      setCargas(regs)
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setPlan(null)
        setError(null)
      } else {
        setError(e instanceof ApiError ? e.message : 'No se pudo cargar tu plan.')
      }
    } finally {
      setCargando(false)
    }
  }, [fecha])

  useEffect(() => {
    void cargar()
  }, [cargar])

  useEffect(() => {
    const desdeUrl = params.get('fecha')?.slice(0, 10)
    if (desdeUrl) {
      setFecha(desdeUrl)
    }
  }, [params])

  const cargasPorEjercicio = useMemo(() => {
    const mapa = new Map<number, RegistroCargaDto[]>()
    for (const c of cargas) {
      const lista = mapa.get(c.planEjercicioId) ?? []
      lista.push(c)
      mapa.set(c.planEjercicioId, lista)
    }
    return mapa
  }, [cargas])

  async function guardarCarga() {
    if (!editando) {
      return
    }
    const kgNum = Number(kg.replace(',', '.'))
    if (!Number.isFinite(kgNum) || kgNum < 0) {
      setError('Indicá kg válidos.')
      return
    }
    setGuardando(true)
    setError(null)
    try {
      await personalizadoApi.registrarCarga({
        planEjercicioId: editando.id,
        fecha,
        serie: Number(serie) || 1,
        kg: kgNum,
        reps: reps.trim() ? Number(reps) : null,
      })
      setEditando(null)
      setKg('')
      setReps('')
      setSerie('1')
      const regs = await personalizadoApi.listarCargas({ fecha })
      setCargas(regs)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo guardar la carga.')
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) {
    return (
      <MarcoPagina titulo="Mi plan">
        <Block className="flex justify-center py-8">
          <Preloader />
        </Block>
      </MarcoPagina>
    )
  }

  if (!plan) {
    return (
      <MarcoPagina titulo="Mi plan">
        <Block strong inset>
          <p className="sutil">Todavía no tenés un plan asignado. Pedile uno a tu entrenador.</p>
          {error && <p className="error">{error}</p>}
        </Block>
      </MarcoPagina>
    )
  }

  return (
    <MarcoPagina titulo={plan.nombre} subtitulo={plan.notas ?? 'Tu plan personalizado'}>
      <Block strong inset className="space-y-2">
        <List strong inset>
          <ListInput
            label="Fecha"
            type="date"
            value={fecha}
            onChange={(e) => setFecha((e.target as HTMLInputElement).value)}
          />
        </List>
        {error && <p className="error">{error}</p>}
      </Block>

      {plan.dias.map((dia) => (
        <Block key={dia.id} strong inset>
          <h3 className="text-[15px] font-semibold mb-2">{dia.etiqueta}</h3>
          <List strong inset>
            {dia.ejercicios.map((ej) => {
              const regs = (cargasPorEjercicio.get(ej.id) ?? []).sort(
                (a, b) => a.serie - b.serie,
              )
              const resumen =
                regs.length > 0
                  ? regs.map((r) => `S${r.serie}: ${r.kg}kg`).join(' · ')
                  : [ej.seriesObjetivo, ej.repsObjetivo ? `${ej.repsObjetivo} reps` : null]
                      .filter(Boolean)
                      .join(' × ') + ' (objetivo)'

              return (
                <ListItem
                  key={ej.id}
                  title={ej.nombre}
                  text={resumen}
                  after={
                    <Button small onClick={() => setEditando(ej)}>
                      Cargar kg
                    </Button>
                  }
                />
              )
            })}
          </List>
        </Block>
      ))}

      {editando && (
        <Block strong inset className="space-y-3">
          <h3 className="text-[15px] font-semibold">Cargar · {editando.nombre}</h3>
          <List strong inset>
            <ListInput
              label="Serie"
              type="number"
              value={serie}
              onChange={(e) => setSerie((e.target as HTMLInputElement).value)}
            />
            <ListInput
              label="Kg"
              type="number"
              value={kg}
              onChange={(e) => setKg((e.target as HTMLInputElement).value)}
            />
            <ListInput
              label="Reps hechas"
              type="number"
              value={reps}
              onChange={(e) => setReps((e.target as HTMLInputElement).value)}
            />
          </List>
          <div className="flex gap-2">
            <Button onClick={() => void guardarCarga()} disabled={guardando || !kg}>
              {guardando ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button tonal onClick={() => setEditando(null)}>
              Cancelar
            </Button>
          </div>
        </Block>
      )}
    </MarcoPagina>
  )
}
