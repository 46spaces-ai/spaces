
export const PROJECT_STATUS_LABELS = {
  launching: 'Launching soon',
  ongoing: 'Ongoing',
  completed: 'Completed',
  draft: 'Draft'
}

let projectsCache = null
let projectsRequest = null

const listeners = new Set()

export function mapPublicProject(project) {
  if (!project) return null

  return {
    ...project,
    image: project.coverImage || project.image || '',
    alt: project.alt || project.title,
    label:
      project.statusLabel ||
      PROJECT_STATUS_LABELS[project.status] ||
      project.status ||
      'Project'
  }
}

export function mapPublicProjects(rows) {
  return Array.isArray(rows)
    ? rows.map(mapPublicProject).filter(Boolean)
    : []
}

function saveCache(rows) {
  projectsCache = mapPublicProjects(rows)

  try {
    localStorage.setItem(
      '46spaces_public_projects',
      JSON.stringify(rows)
    )
  } catch {
    // Storage is optional.
  }

  listeners.forEach((listener) => listener(projectsCache))

  return projectsCache
}

export function getCachedProjects() {
  if (projectsCache) return projectsCache

  try {
    const cached = localStorage.getItem('46spaces_public_projects')

    if (cached) {
      projectsCache = mapPublicProjects(JSON.parse(cached))
    }
  } catch {
    projectsCache = null
  }

  return projectsCache
}

export function subscribeToProjects(listener) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export async function getPublicProjects() {
  const cached = getCachedProjects()

  if (cached) return cached

  if (projectsRequest) return projectsRequest

  projectsRequest = fetch('/api/projects')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Projects could not be loaded.')
      }

      return response.json()
    })
    .then((rows) => {
      return saveCache(Array.isArray(rows) ? rows : [])
    })
    .finally(() => {
      projectsRequest = null
    })

  return projectsRequest
}

export function updatePublicProjects(rows) {
  return saveCache(rows)
}
