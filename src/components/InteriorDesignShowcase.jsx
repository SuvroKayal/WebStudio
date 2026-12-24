import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, Lightbulb, Monitor, Sparkles } from 'lucide-react'
import { interiorDesignPortfolio, interiorFilterGroups } from '../data/interiorDesignPortfolio.js'
import InteriorDesignCard from './InteriorDesignCard.jsx'
import InteriorDesignViewer from './InteriorDesignViewer.jsx'
import '../styles/InteriorDesignShowcase.css'

export default function InteriorDesignShowcase() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const savedScrollY = useRef(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (!viewerState) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [viewerState])

  const openViewer = (design, pageIndex = 0) => {
    savedScrollY.current = window.scrollY
    setViewerState({ design, pageIndex })
  }

  const closeViewer = () => {
    const y = savedScrollY.current
    setViewerState(null)
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }))
  }

  const visibleStudios = useMemo(() => {
    if (groupFilter === 'all') return interiorDesignPortfolio
    return interiorDesignPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => interiorDesignPortfolio.reduce((sum, d) => sum + d.pages.length, 0), [])
  const totalProjects = useMemo(() => interiorDesignPortfolio.reduce((sum, d) => sum + d.projects.length, 0), [])

  return (
    <main className="idp-page">
      <header className="idp-nav">
        <a className="idp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="idp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="idp-note"><Sparkles size={13} /> Interior Design Portfolio</span>
      </header>

      <section className="idp-hero">
        <div className="idp-hero-copy">
          <div className="idp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE INTERIOR DESIGN WEBSITES</div>
          <h1>Ten complete<br /><em>interior studios.</em></h1>
          <p>
            Explore ten distinct interior design and architecture agency websites—from luxury residential ateliers and Scandinavian minimalism to modular kitchens, sanctuary bedrooms, commercial workplaces, heritage Indian homes, hospitality spaces, architecture practices, and multi-service collectives. Includes interactive Before & After sliders, colour/material indices, project details, and consultation demos in ₹ INR.
          </p>
        </div>

        <div className="idp-hero-stats">
          <div><strong>10</strong><span>Unique Studios</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProjects}</strong><span>Demo Projects</span></div>
        </div>
      </section>

      <section className="idp-collection" aria-label="Interior Design website concepts">
        <div className="idp-head">
          <div>
            <span><Layers size={12} /> ARCHITECTURE & INTERIORS SHOWCASE</span>
            <h2>Crafted around space planning, texture, light, and transformation.</h2>
          </div>
          <div className="idp-filters" role="tablist" aria-label="Filter interior studios">
            {interiorFilterGroups.map(group => (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={groupFilter === group.id}
                className={groupFilter === group.id ? 'is-active' : ''}
                onClick={() => setGroupFilter(group.id)}
              >
                {group.label}
              </button>
            ))}
          </div>
        </div>

        <div className="idp-grid">
          {visibleStudios.map((design, idx) => (
            <InteriorDesignCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="idp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Lightbulb size={12} /> WebStudio · Interior Design Collection (Fictional Demo Data Only)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <InteriorDesignViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
