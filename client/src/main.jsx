
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root was not found.')
}

// Read the exact project data injected by the SSR server.
const initialProjects = Array.isArray(window.__INITIAL_PROJECTS__)
  ? window.__INITIAL_PROJECTS__
  : []

const app = (
  <StrictMode>
    <App initialProjects={initialProjects} />
  </StrictMode>
)

const hasServerRenderedContent =
  rootElement.children.length > 0 ||
  rootElement.textContent.trim().length > 0

if (hasServerRenderedContent) {
  hydrateRoot(rootElement, app)
} else {
  createRoot(rootElement).render(app)
}
