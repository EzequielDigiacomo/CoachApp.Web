import {
  Block,
  BlockFooter,
  List,
  ListItem,
  Navbar,
  Page,
  Panel,
} from 'konsta/react'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { garminApi } from '../api/garmin'
import { useAuth } from '../auth/contextoAuth'
import { etiquetaModulo } from '../auth/moduloActivo'
import {
  esStaff,
  MODULO_DEPORTIVO,
  MODULO_PERSONALIZADO,
  type EstadoGarminDto,
  type ModuloApp,
} from '../tipos/api'
import { linkRouter } from '../ui/konstaRouter'
import { NavbarLink } from '../ui/NavbarLink'
import { BotonTema } from './BotonTema'
import { ModalVincularGarmin } from './ModalVincularGarmin'

interface ItemNav {
  to: string
  label: string
  staff?: boolean
  /** Si falta, el ítem aparece en ambos módulos. */
  modulo?: ModuloApp
}

function IconoSalir() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  )
}

/** Marco Konsta: Navbar + panel lateral de navegación. */
export function Layout({ children }: { children: React.ReactNode }) {
  const { sesion, cerrarSesion, moduloActivo: moduloSesion } = useAuth()
  const staff = esStaff(sesion?.usuario.rol)
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [garmin, setGarmin] = useState<EstadoGarminDto>({ vinculada: false, nombre: null })
  const [vinculando, setVinculando] = useState(false)

  const moduloActivo = moduloSesion ?? MODULO_DEPORTIVO

  const items: ItemNav[] = [
    { to: '/', label: 'Inicio' },
    { to: '/entrenamientos', label: 'Entrenamientos', modulo: MODULO_DEPORTIVO },
    { to: '/controles', label: 'Controles', modulo: MODULO_DEPORTIVO },
    { to: '/atletas', label: 'Atletas', staff: true },
    { to: '/colores', label: 'Colores atletas', staff: true, modulo: MODULO_DEPORTIVO },
    { to: '/equipos', label: 'K2 / K4', staff: true, modulo: MODULO_DEPORTIVO },
    { to: '/anotaciones', label: 'Anotaciones', staff: true, modulo: MODULO_DEPORTIVO },
    { to: '/cuentas', label: 'Cuentas', staff: true },
    { to: '/avisos', label: 'Avisos', modulo: MODULO_DEPORTIVO },
    {
      to: staff ? '/anotacion-atleta' : '/anotacion',
      label: staff ? 'Anotación atleta' : 'Anotación',
      modulo: MODULO_DEPORTIVO,
    },
    { to: '/sensaciones', label: 'Sensaciones', modulo: MODULO_DEPORTIVO },
    { to: '/garmin', label: 'GarCalendar', modulo: MODULO_DEPORTIVO },
    {
      to: '/personalizado/planes',
      label: 'Planes',
      staff: true,
      modulo: MODULO_PERSONALIZADO,
    },
    {
      to: '/personalizado/mi-plan',
      label: 'Mi plan',
      modulo: MODULO_PERSONALIZADO,
    },
  ]

  useEffect(() => {
    if (!staff || moduloActivo !== MODULO_DEPORTIVO) {
      return
    }

    void garminApi.estado().then(setGarmin).catch(() => setGarmin({ vinculada: false, nombre: null }))

    function alVincular(evento: Event) {
      const estado = (evento as CustomEvent<EstadoGarminDto>).detail
      if (estado) {
        setGarmin(estado)
      }
    }

    window.addEventListener('coachapp:garmin', alVincular)
    return () => window.removeEventListener('coachapp:garmin', alVincular)
  }, [staff, moduloActivo])

  // Cierra el menú al cambiar de ruta.
  useEffect(() => {
    setMenuAbierto(false)
  }, [ubicacion.pathname])

  function salir() {
    cerrarSesion()
    navegar('/login', { replace: true })
  }

  const visibles = items.filter(
    (item) =>
      (!item.staff || staff) &&
      (item.modulo == null || item.modulo === moduloActivo) &&
      !(item.to === '/personalizado/mi-plan' && staff),
  )

  return (
    <Page>
      <Navbar
        title={sesion?.usuario.rol ?? 'CoachApp'}
        subtitle={etiquetaModulo(moduloActivo)}
        left={
          <div className="flex items-center gap-0.5 pl-1">
            <NavbarLink onClick={() => setMenuAbierto(true)}>Menú</NavbarLink>
            <NavbarLink
              onClick={() => navegar('/')}
              aria-label="Ir al inicio"
              title="Inicio"
            >
              <img
                src="/favicon.svg"
                width={20}
                height={20}
                alt=""
                className="block rounded-[5px]"
              />
            </NavbarLink>
          </div>
        }
        right={
          <div className="flex items-center gap-0.5 pr-1">
            {staff && moduloActivo === MODULO_DEPORTIVO && !garmin.vinculada && (
              <NavbarLink
                onClick={() => setVinculando(true)}
                aria-label="Vincular Garmin"
                title="Vincular Garmin"
                className="max-[410px]:hidden"
              >
                Garmin
              </NavbarLink>
            )}
            <BotonTema />
            <NavbarLink onClick={salir} aria-label="Salir" title="Salir">
              <IconoSalir />
            </NavbarLink>
          </div>
        }
      />

      <Panel
        side="left"
        opened={menuAbierto}
        onBackdropClick={() => setMenuAbierto(false)}
        floating
      >
        <Page>
          <Navbar
            title="Menú"
            right={
              <NavbarLink onClick={() => setMenuAbierto(false)}>Cerrar</NavbarLink>
            }
          />
          <Block strong inset className="!my-3">
            <div className="text-[15px] font-semibold">
              {sesion?.usuario.nombre} {sesion?.usuario.apellido}
            </div>
            <div className="text-[13px] opacity-60">{sesion?.usuario.rol}</div>
            {staff && garmin.vinculada && (
              <div className="text-[13px] text-primary mt-1">
                Garmin{garmin.nombre ? `: ${garmin.nombre}` : ''}
              </div>
            )}
          </Block>
          <List strong inset>
            {visibles.map((item) => {
              const activo =
                item.to === '/'
                  ? ubicacion.pathname === '/'
                  : ubicacion.pathname.startsWith(item.to)
              return (
                <ListItem
                  key={item.to}
                  title={item.label}
                  link
                  linkComponent={linkRouter(RouterLink)}
                  linkProps={{ to: item.to }}
                  className={activo ? 'k-color-brand-primary' : undefined}
                />
              )
            })}
          </List>
          <BlockFooter>CoachApp · Konsta UI</BlockFooter>
        </Page>
      </Panel>

      <div className="coach-contenido">{children}</div>

      {vinculando && (
        <ModalVincularGarmin
          onCerrar={() => setVinculando(false)}
          onVinculada={(estado) => {
            setGarmin(estado)
            setVinculando(false)
            window.dispatchEvent(new CustomEvent('coachapp:garmin', { detail: estado }))
          }}
        />
      )}
    </Page>
  )
}
