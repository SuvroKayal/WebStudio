import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Building2, Layers, Monitor, Sparkles } from 'lucide-react'
import { realEstateFilterGroups, realEstatePortfolio } from '../data/realEstatePortfolio.js'
import RealEstateCard from './RealEstateCard.jsx'
import RealEstateViewer from './RealEstateViewer.jsx'
import '../styles/RealEstateShowcase.css'

export default function RealEstateShowcase() {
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

  const visibleConcepts = useMemo(() => {
    if (groupFilter === 'all') return realEstatePortfolio
    return realEstatePortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => realEstatePortfolio.reduce((sum, d) => sum + d.pages.length, 0), [])
  const totalProperties = useMemo(() => realEstatePortfolio.reduce((sum, d) => sum + d.properties.length, 0), [])

  return (
    <main className="rep-page">
      <header className="rep-nav">
        <a className="rep-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="rep-mark" href="/"><span>W</span> WebStudio</a>
        <span className="rep-note"><Sparkles size={13} /> Real Estate Portfolio</span>
      </header>

      <section className="rep-hero">
        <div className="rep-hero-copy">
          <div className="rep-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE REAL ESTATE WEBSITES</div>
          <h1>Ten complete<br /><em>property platforms.</em></h1>
          <p>
            Explore ten distinct real estate website concepts—from luxury private brokerages and apartment marketplaces to garden villas, commercial towers, rentals, developer launches, residential plots, holiday retreats, interior-led residences, and unified property hubs. All prices in ₹ INR with demo listings, interactive filters, schematic maps, property detail galleries, favourites, and visit scheduling.
          </p>
        </div>

        <div className="rep-hero-stats">
          <div><strong>10</strong><span>Unique Brands</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProperties}</strong><span>Demo Listings</span></div>
        </div>
      </section>

      <section className="rep-collection" aria-label="Real Estate website concepts">
        <div className="rep-head">
          <div>
            <span><Layers size={12} /> PROPERTY WEB DESIGN SHOWCASE</span>
            <h2>Built to present architecture, locations, and enquiries clearly.</h2>
          </div>
          <div className="rep-filters" role="tablist" aria-label="Filter real estate concepts">
            {realEstateFilterGroups.map(group => (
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

        <div className="rep-grid">
          {visibleConcepts.map((design, idx) => (
            <RealEstateCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="rep-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Building2 size={12} /> WebStudio · Real Estate Collection (Fictional Demo Data Only)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <RealEstateViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
