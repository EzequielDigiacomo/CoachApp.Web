import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProveedorAuth } from './auth/ProveedorAuth'
import { RutaModulo } from './auth/RutaModulo'
import { RutaProtegida, RutaStaff } from './auth/RutaProtegida'
import { CargaPagina } from './componentes/CargaPagina'
import { ProveedorConfirmacion } from './componentes/Confirmacion'
import { Layout } from './componentes/Layout'
import { MODULO_DEPORTIVO, MODULO_PERSONALIZADO } from './tipos/api'
import { ProveedorKonsta } from './ui/ProveedorKonsta'

const LoginPage = lazy(() =>
  import('./paginas/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const DashboardPage = lazy(() =>
  import('./paginas/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const AtletasPage = lazy(() =>
  import('./paginas/AtletasPage').then((m) => ({ default: m.AtletasPage })),
)
const ColoresAtletasPage = lazy(() =>
  import('./paginas/ColoresAtletasPage').then((m) => ({ default: m.ColoresAtletasPage })),
)
const AtletaHistorialPage = lazy(() =>
  import('./paginas/AtletaHistorialPage').then((m) => ({ default: m.AtletaHistorialPage })),
)
const CuestionarioAlumnoPage = lazy(() =>
  import('./paginas/CuestionarioAlumnoPage').then((m) => ({ default: m.CuestionarioAlumnoPage })),
)
const AlumnoSeguimientoPage = lazy(() =>
  import('./paginas/AlumnoSeguimientoPage').then((m) => ({ default: m.AlumnoSeguimientoPage })),
)
const CalendarioAlumnoPage = lazy(() =>
  import('./paginas/CalendarioAlumnoPage').then((m) => ({ default: m.CalendarioAlumnoPage })),
)
const ControlesPage = lazy(() =>
  import('./paginas/ControlesPage').then((m) => ({ default: m.ControlesPage })),
)
const EntrenamientosPage = lazy(() =>
  import('./paginas/EntrenamientosPage').then((m) => ({ default: m.EntrenamientosPage })),
)
const EntrenamientoDetallePage = lazy(() =>
  import('./paginas/EntrenamientoDetallePage').then((m) => ({
    default: m.EntrenamientoDetallePage,
  })),
)
const AnotacionesPage = lazy(() =>
  import('./paginas/AnotacionesPage').then((m) => ({ default: m.AnotacionesPage })),
)
const CuentasPage = lazy(() =>
  import('./paginas/CuentasPage').then((m) => ({ default: m.CuentasPage })),
)
const EquiposPage = lazy(() =>
  import('./paginas/EquiposPage').then((m) => ({ default: m.EquiposPage })),
)
const AnotacionAtletaPage = lazy(() =>
  import('./paginas/AnotacionAtletaPage').then((m) => ({ default: m.AnotacionAtletaPage })),
)
const AvisosPage = lazy(() =>
  import('./paginas/AvisosPage').then((m) => ({ default: m.AvisosPage })),
)
const SensacionesPage = lazy(() =>
  import('./paginas/SensacionesPage').then((m) => ({ default: m.SensacionesPage })),
)
const GarCalendarPage = lazy(() =>
  import('./paginas/GarCalendarPage').then((m) => ({ default: m.GarCalendarPage })),
)
const PlanesPersonalizadosPage = lazy(() =>
  import('./paginas/PlanesPersonalizadosPage').then((m) => ({
    default: m.PlanesPersonalizadosPage,
  })),
)
const PlanPersonalizadoDetallePage = lazy(() =>
  import('./paginas/PlanPersonalizadoDetallePage').then((m) => ({
    default: m.PlanPersonalizadoDetallePage,
  })),
)
const MiPlanPersonalizadoPage = lazy(() =>
  import('./paginas/MiPlanPersonalizadoPage').then((m) => ({
    default: m.MiPlanPersonalizadoPage,
  })),
)

/** Envuelve una pagina con el marco y la proteccion de sesion. */
function Pagina({ children }: { children: React.ReactNode }) {
  return (
    <RutaProtegida>
      <Layout>{children}</Layout>
    </RutaProtegida>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ProveedorKonsta>
        <ProveedorAuth>
          <ProveedorConfirmacion>
            <Suspense fallback={<CargaPagina />}>
              <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route
                path="/"
                element={
                  <Pagina>
                    <DashboardPage />
                  </Pagina>
                }
              />

              <Route
                path="/atletas"
                element={
                  <Pagina>
                    <RutaStaff>
                      <AtletasPage />
                    </RutaStaff>
                  </Pagina>
                }
              />

              <Route
                path="/colores"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <RutaStaff>
                        <ColoresAtletasPage />
                      </RutaStaff>
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/atletas/:id/cuestionario"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_PERSONALIZADO}>
                      <RutaStaff>
                        <CuestionarioAlumnoPage />
                      </RutaStaff>
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/atletas/:id/seguimiento"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_PERSONALIZADO}>
                      <RutaStaff>
                        <AlumnoSeguimientoPage />
                      </RutaStaff>
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/atletas/:id"
                element={
                  <Pagina>
                    <RutaStaff>
                      <AtletaHistorialPage />
                    </RutaStaff>
                  </Pagina>
                }
              />

              <Route
                path="/controles"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <Navigate to="/controles/gimnasio" replace />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/controles/:tipo"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <ControlesPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/entrenamientos"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <EntrenamientosPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/entrenamientos/:id"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <EntrenamientoDetallePage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/anotaciones"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <RutaStaff>
                        <AnotacionesPage />
                      </RutaStaff>
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/cuentas"
                element={
                  <Pagina>
                    <RutaStaff>
                      <CuentasPage />
                    </RutaStaff>
                  </Pagina>
                }
              />

              <Route
                path="/equipos"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <RutaStaff>
                        <EquiposPage />
                      </RutaStaff>
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/anotacion"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <AnotacionAtletaPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/anotacion-atleta"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <AnotacionAtletaPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/avisos"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <AvisosPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/sensaciones"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <SensacionesPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/garmin"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_DEPORTIVO}>
                      <GarCalendarPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/personalizado/planes"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_PERSONALIZADO}>
                      <RutaStaff>
                        <PlanesPersonalizadosPage />
                      </RutaStaff>
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/personalizado/planes/:id"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_PERSONALIZADO}>
                      <RutaStaff>
                        <PlanPersonalizadoDetallePage />
                      </RutaStaff>
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/personalizado/mi-plan"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_PERSONALIZADO}>
                      <MiPlanPersonalizadoPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

              <Route
                path="/personalizado/calendario"
                element={
                  <Pagina>
                    <RutaModulo modulo={MODULO_PERSONALIZADO}>
                      <CalendarioAlumnoPage />
                    </RutaModulo>
                  </Pagina>
                }
              />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ProveedorConfirmacion>
        </ProveedorAuth>
      </ProveedorKonsta>
    </BrowserRouter>
  )
}
