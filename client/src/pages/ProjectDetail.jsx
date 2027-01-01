
import { useEffect, useRef, useState } from 'react'
import { ArrowIcon } from '../components/Icons.jsx'
import { mapPublicProject } from '../lib/projects.js'
import { useRouter } from '../lib/router.jsx'

function projectImages(project) {
  const gallery = Array.isArray(project.gallery) ? project.gallery : []
  const cover = project.image || project.coverImage

  return [...new Set([cover, ...gallery].filter(Boolean))]
}

function websiteHref(value) {
  const website = String(value || '').trim()

  if (!website) return ''

  return /^https?:\/\//i.test(website)
    ? website
    : `https://${website}`
}

export default function ProjectDetail() {
  const { path, navigate } = useRouter()
  const slug = path.split('/')[2]

  const [cmsProjects, setCmsProjects] = useState(null)
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  const activeThumbnailRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()

    fetch('/api/projects', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((rows) => {
        if (!controller.signal.aborted) {
          setCmsProjects(Array.isArray(rows) ? rows : [])
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError' && !controller.signal.aborted) {
          setCmsProjects([])
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setProjectsLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const cmsProject = Array.isArray(cmsProjects)
    ? cmsProjects.find((item) => item.slug === slug)
    : null

  const project = mapPublicProject(cmsProject)
  const images = project ? projectImages(project) : []
  const activeImage = images[activeImageIndex] || images[0]
  const website = websiteHref(project?.websiteUrl)

  useEffect(() => {
    setActiveImageIndex(0)
  }, [slug])

  useEffect(() => {
    activeThumbnailRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    })
  }, [activeImageIndex])

  useEffect(() => {
    if (!project) {
      document.title = 'Project Not Found | 46Spaces'
      return
    }

    document.title = `${project.title} | 46Spaces`

    let meta = document.querySelector('meta[name="description"]')

    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }

    meta.content = project.summary || project.description || ''
  }, [project])

  function showPreviousImage() {
    setActiveImageIndex((current) =>
      current === 0 ? images.length - 1 : current - 1
    )
  }

  function showNextImage() {
    setActiveImageIndex((current) =>
      current === images.length - 1 ? 0 : current + 1
    )
  }

  function goBack() {
    if (window.history.length > 1) {
      window.history.back()
      return
    }

    navigate('/#projects')
  }

  if (projectsLoading || cmsProjects === null) {
    return (
      <main className="project-detail">
        <section className="section project-detail-main">
          <div className="container">
            <p className="body-copy">Loading project...</p>
          </div>
        </section>
      </main>
    )
  }

  if (!project) {
    return (
      <main className="blog-not-found">
        <p className="eyebrow">404 — PROJECT NOT FOUND</p>
        <h1>This project isn’t here.</h1>

        <button
          className="page-back"
          type="button"
          onClick={() => navigate('/#projects')}
        >
          Return to projects
        </button>
      </main>
    )
  }

  const summary = project.summary || ''
  const description = project.description || ''

  return (
    <main className="project-detail">
      <section className="section project-detail-main">
        <div className="container">
          <button className="page-back" type="button" onClick={goBack}>
            ← Back
          </button>

          <div className="project-detail-layout">

            {/* Left: Project image gallery */}
            {images.length > 0 && (
              <div className="project-image-gallery">
                <div className="project-main-image">
                  <img
                    src={activeImage}
                    alt={`${project.alt || project.title} - Image ${activeImageIndex + 1}`}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />

                  {images.length > 1 && (
                    <>
                      <button
                        className="project-main-arrow project-main-arrow--prev"
                        type="button"
                        onClick={showPreviousImage}
                        aria-label="Previous image"
                      >
                        &#10094;
                      </button>

                      <button
                        className="project-main-arrow project-main-arrow--next"
                        type="button"
                        onClick={showNextImage}
                        aria-label="Next image"
                      >
                        &#10095;
                      </button>
                    </>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="project-thumbnail-gallery">
                    <button
                      className="project-thumbnail-arrow"
                      type="button"
                      onClick={showPreviousImage}
                      aria-label="Previous thumbnails"
                    >
                      &#10094;
                    </button>

                    <div className="project-thumbnail-viewport">
                      <div className="project-thumbnail-track">
                        {images.map((src, index) => (
                          <button
                            key={`${src}-${index}`}
                            ref={
                              activeImageIndex === index
                                ? activeThumbnailRef
                                : null
                            }
                            className={`project-thumbnail ${
                              activeImageIndex === index ? 'is-active' : ''
                            }`}
                            type="button"
                            onClick={() => setActiveImageIndex(index)}
                            aria-label={`Show image ${index + 1}`}
                            aria-pressed={activeImageIndex === index}
                          >
                            <img
                              src={src}
                              alt={`${project.title} thumbnail ${index + 1}`}
                              loading="lazy"
                              decoding="async"
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      className="project-thumbnail-arrow"
                      type="button"
                      onClick={showNextImage}
                      aria-label="Next thumbnails"
                    >
                      &#10095;
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Right: Project information */}
            <div className="project-detail-content">
              <header className="project-detail-header">
                <p className="eyebrow">PROJECT DETAILS</p>

                <h1>{project.title}</h1>

                {project.location ? (
                  <p className="project-detail-location">
                    {project.location}
                  </p>
                ) : null}
              </header>

              {summary ? (
                <p
                  className="project-detail-summary"
                  style={{ whiteSpace: 'pre-line' }}
                >
                  {summary}
                </p>
              ) : null}

              {description && description !== summary ? (
                <p
                  className="project-detail-description"
                  style={{ whiteSpace: 'pre-line' }}
                >
                  {description}
                </p>
              ) : null}

              {website ? (
                <p className="project-detail-website">
                  <a href={website} target="_blank" rel="noreferrer">
                    {String(project.websiteUrl).replace(/^https?:\/\//i, '')}
                  </a>
                </p>
              ) : null}

              <div className="project-detail-end">
                <button
                  className="button"
                  type="button"
                  onClick={() => navigate('/#contact')}
                >
                  Enquire about this project

                  <span className="button-arrow" aria-hidden="true">
                    <ArrowIcon />
                  </span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>
    </main>
  )
}
