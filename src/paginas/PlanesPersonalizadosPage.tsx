import { Block, Button, List, ListInput, ListItem, Preloader } from 'konsta/react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/cliente'
import { personalizadoApi } from '../api/personalizado'
import type { PlanPersonalizadoResumenDto } from '../tipos/api'
import { linkRouter } from '../ui/konstaRouter'
import { MarcoPagina } from '../ui/MarcoPagina'

export function PlanesPersonalizadosPage() {
  const [planes, setPlanes] = useState<PlanPersonalizadoResumenDto[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [nombre, setNombre] = useState('')
  const [creando, setCreando] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      setPlanes(await personalizadoApi.listarPlanes())
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudieron cargar los planes.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  async function crear() {
    const limpio = nombre.trim()
    if (!limpio) {
      setError('Escribí un nombre para el plan.')
      return
    }
    setCreando(true)
    setError(null)
    try {
      await personalizadoApi.crearPlan({ nombre: limpio })
      setNombre('')
      await cargar()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo crear el plan.')
    } finally {
      setCreando(false)
    }
  }

  return (
    <MarcoPagina titulo="Planes personalizados" subtitulo="Armá rutinas y asignalas a atletas.">
      <Block strong inset className="space-y-3">
        <List strong inset>
          <ListInput
            label="Nuevo plan"
            type="text"
            placeholder="Ej. Fuerza 4 días"
            value={nombre}
            onChange={(e) => setNombre((e.target as HTMLInputElement).value)}
          />
        </List>
        <Button onClick={() => void crear()} disabled={creando || !nombre.trim()}>
          {creando ? 'Creando…' : 'Crear plan'}
        </Button>
        {error && <p className="error">{error}</p>}
      </Block>

      {cargando ? (
        <Block className="flex justify-center py-8">
          <Preloader />
        </Block>
      ) : (
        <List strong inset>
          {planes.length === 0 && (
            <ListItem title="Todavía no hay planes." text="Creá el primero arriba." />
          )}
          {planes.map((plan) => (
            <ListItem
              key={plan.id}
              title={plan.nombre}
              text={`${plan.cantidadDias} días · ${plan.cantidadAsignacionesActivas} asignaciones${
                plan.activo ? '' : ' · inactivo'
              }`}
              link
              linkComponent={linkRouter(Link)}
              linkProps={{ to: `/personalizado/planes/${plan.id}` }}
            />
          ))}
        </List>
      )}
    </MarcoPagina>
  )
}
