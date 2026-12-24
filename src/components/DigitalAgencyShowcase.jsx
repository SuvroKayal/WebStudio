import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, Monitor, Sparkles, WandSparkles } from 'lucide-react'
import { agencyFilterGroups, digitalAgencyPortfolio } from '../data/digitalAgencyPortfolio.js'
import DigitalAgencyCard from './DigitalAgencyCard.jsx'
import DigitalAgencyViewer from './DigitalAgencyViewer.jsx'
import '../styles/DigitalAgencyShowcase.css'

export default function DigitalAgencyShowcase() {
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

  const visibleAgencies = useMemo(() => {
    if (groupFilter === 'all') return digitalAgencyPortfolio
    return digitalAgencyPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => digitalAgencyPortfolio.reduce((sum, d) => sum + d.pages.length, 0), [])
  const totalCases = useMemo(() => digitalAgencyPortfolio.reduce((sum, d) => sum + d.projects.length, 0), [])

  return (
    <main className="dap-page">
      <header className="dap-nav">
        <a className="dap-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="dap-mark" href="/"><span>W</span> WebStudio</a>
        <span className="dap-note"><Sparkles size={13} /> Digital Agency Portfolio</span>
      </header>

      <section className="dap-hero">
        <div className="dap-hero-copy">
          <div className="dap-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE DIGITAL AGENCY WEBSITES</div>
          <h1>Ten complete<br /><em>digital agencies.</em></h1>
          <p>
            Explore ten genuinely distinct agency website demos—from corporate full-service partners, editorial branding studios, and dark-mode engineering labs to marketing pods, social media agencies, Swiss UI/UX studios, SEO consultancies, film houses, AI automation agencies, and flagship multi-service collectives.
          </p>
        </div>

        <div className="dap-hero-stats">
          <div><strong>10</strong><span>Unique Agencies</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalCases}</strong><span>Case Studies</span></div>
        </div>
      </section>

      <section className="dap-collection" aria-label="Digital Agency website concepts">
        <div className="dap-head">
          <div>
            <span><Layers size={12} /> AGENCY DESIGN SHOWCASE</span>
            <h2>Distinct identities, real case study flows, and working demo UI.</h2>
          </div>
          <div className="dap-filters" role="tablist" aria-label="Filter digital agencies">
            {agencyFilterGroups.map(group => (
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

        <div className="dap-grid">
          {visibleAgencies.map((design, idx) => (
            <DigitalAgencyCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="dap-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><WandSparkles size={12} /> WebStudio · Digital Agency Collection (Fictional Demo Data Only)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <DigitalAgencyViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
