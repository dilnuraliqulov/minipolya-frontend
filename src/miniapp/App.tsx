import { createBrowserRouter, RouterProvider } from 'react-router'
import { EnvBadge } from './components/EnvBadge'
import { ToastProvider } from './components/ToastProvider'
import { routes } from './routes'
import { getStartParam } from './telegram'
import { consumeStartRoute } from './telegram/startRoute'
import { WelcomeGate } from './welcome/Welcome'

// A launch from an invite link (startapp=team_<code>) opens its screen first — once per launch.
const start = consumeStartRoute(getStartParam())
if (start && window.location.pathname === '/') window.history.replaceState(null, '', start)

const router = createBrowserRouter(routes)

export function App() {
  return (
    <ToastProvider>
      <EnvBadge />
      <WelcomeGate>
        <RouterProvider router={router} />
      </WelcomeGate>
    </ToastProvider>
  )
}
