
import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { ServerLocationProvider } from './lib/router.jsx'
import { mapPublicProjects } from './lib/projects.js'

export function render(url = '/', projects = []) {
  const normalizedUrl = String(url || '/')

  const pathname =
    normalizedUrl.split('?')[0].split('#')[0] || '/'

  const initialProjects = mapPublicProjects(
    Array.isArray(projects) ? projects : []
  )

  const html = renderToString(
    <React.StrictMode>
      <ServerLocationProvider path={pathname}>
        <App initialProjects={initialProjects} />
      </ServerLocationProvider>
    </React.StrictMode>
  )

  return {
    html,
    initialProjects
  }
}
