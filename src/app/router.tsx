import { createBrowserRouter } from 'react-router'
import { routes } from './routes'

/*
 * `BASE_URL` is whatever Vite was built with, so the same bundle works at the
 * domain root and under a GitHub Pages project path without a second config.
 */
export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
})
