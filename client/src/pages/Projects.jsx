
import { useEffect, useState } from 'react'
import PageHero from '../components/PageHero.jsx'
import {
  getCachedProjects,
  getPublicProjects,
  subscribeToProjects
} from '../lib/projects.js'
import { Link, useRouter } from '../lib/router.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import useReveal from '../hooks/useReveal.js'

const FILTERS = [
  { id: 'all', label: 'All projects' },
  { id: 'ongoing', label: 'Ongoing' },
  { id: 'launching', label: 'Launching soon' },
  { id: 'completed', label: 'Completed' }
]

const STATUS_ORDER = {
  ongoing: 1,
  launching: 2,
  completed: 3
}

export default function Projects() {
  const { path } = useRouter()

  const [filter, setFilter] = useState('all')

  const [cmsProjects, setCmsProjects] = useState(
    () => getCachedProjects()
  )

  const [loading, setLoading] = useState(
    () => !getCachedProjects()
  )

  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    const unsubscribe = subscribeToProjects((projects) => {
      if (active) {
        setCmsProjects(projects)
        setLoading(false)
        setLoadError('')
      }
    })

    getPublicProjects()
      .then((projects) => {
        if (active) {
          setCmsProjects(projects)
          setLoading(false)
          setLoadError('')
        }
      })
      .catch((error) => {
        if (active && !getCachedProjects()) {
          setLoadError(
            error.message || 'Projects could not be loaded. Please try again later.'
          )
          setCmsProjects([])
          setLoading(false)
        }
      })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useReveal(path)

  const sortedProjects = [...(cmsProjects || [])].sort((a, b) => {
    const priorityA = STATUS_ORDER[a.status] ?? 99
    const priorityB = STATUS_ORDER[b.status] ?? 99

    return priorityA - priorityB
  })

  const visibleProjects = sortedProjects.filter(
    (project) => filter === 'all' || project.status === filter
  )

  return (
    <main>
      <PageHero
        eyebrow="Projects — 02"
        title="Where things stand, right now."
        lede="Selected land and living opportunities. Status labels and descriptions below are dummy placeholders — replace them with live project details when you have them."
      />

      <section className="section projects-section">
        <div className="container">
          <div className="section-topline reveal">
            <div>
              <h2 className="section-heading">
                A considered shortlist.
              </h2>
            </div>

            <div
              className="project-filters"
              role="group"
              aria-label="Filter projects"
            >
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  className={`filter-btn ${
                    filter === item.id ? 'is-active' : ''
                  }`}
                  type="button"
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {loading && !cmsProjects ? (
            <p className="projects-loading" role="status">
              Loading projects...
            </p>
          ) : loadError ? (
            <p className="projects-error" role="alert">
              {loadError}
            </p>
          ) : visibleProjects.length ? (
            <div className="projects-grid">
              {visibleProjects.map((project, index) => (
                <Link
                  className="project-card reveal"
                  to={`/projects/${project.slug}`}
                  key={project.slug}
                >
                  <div className="media project-image">
                    <img
                      src={project.image}
                      alt={project.alt || project.title}
                      loading={index < 2 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      decoding="async"
                    />
                  </div>

                  <div className="project-meta">
                    <div>
                      <h3 className="project-title">
                        {project.title}
                      </h3>

                      <p className="project-location">
                        {project.location}
                      </p>
                    </div>

                    <span className="project-status">
                      {project.label}
                    </span>

                    <span className="project-arrow" aria-hidden="true">
                      <ArrowIcon />
                    </span>

                    {project.summary ? (
                      <p className="project-card-summary">
                        {project.summary}
                      </p>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="projects-empty" role="status">
              No projects found in this category.
            </p>
          )}

          <div className="mt-10 reveal">
            <Link className="button" to="/contact">
              Discuss a project

              <span className="button-arrow" aria-hidden="true">
                <ArrowIcon />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
