import { RouterProvider } from 'react-router'
import { router } from './router'
import { TooltipProvider } from '@/shared/ui/tooltip'
import '@/shared/i18n'
import './styles/fonts'
import './styles/index.css'

export function App() {
  return (
    <TooltipProvider delayDuration={150}>
      <RouterProvider router={router} />
    </TooltipProvider>
  )
}
