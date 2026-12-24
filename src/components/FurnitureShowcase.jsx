import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, Monitor, Sofa, Sparkles } from 'lucide-react'
import { furnitureFilterGroups, furniturePortfolio } from '../data/furniturePortfolio.js'
import FurnitureCard from './FurnitureCard.jsx'
import FurnitureViewer from './FurnitureViewer.jsx'
import '../styles/FurnitureShowcase.css'

export default function FurnitureShowcase() {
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

  const visibleStores = useMemo(() => {
    if (groupFilter === 'all') return furniturePortfolio
    return furniturePortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => furniturePortfolio.reduce((s, d) => s + d.pages.length, 0), [])
  const totalProducts = useMemo(() => furniturePortfolio.reduce((s, d) => s + d.products.length, 0), [])

  return (
    <main className="fnp-page">
      <header className="fnp-nav">
        <a className="fnp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="fnp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="fnp-note"><Sparkles size={13} /> Furniture Portfolio</span>
      </header>

      <section className="fnp-hero">
        <div className="fnp-hero-copy">
          <div className="fnp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE FURNITURE WEBSITES</div>
          <h1>Ten complete<br /><em>furniture stores.</em></h1>
          <p>
            Explore ten distinct furniture and interior e-commerce stores—from luxury designer showrooms and Scandinavian minimalism to solid-wood artisans, ergonomic offices, outdoor patios, nurseries, industrial lofts, and full marketplaces. Priced in ₹ INR with room/material/colour filters, multi-angle product galleries, dimensions, custom requests, and checkout demos.
          </p>
        </div>

        <div className="fnp-hero-stats">
          <div><strong>10</strong><span>Unique Brands</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProducts}</strong><span>Unique Pieces</span></div>
        </div>
      </section>

      <section className="fnp-collection" aria-label="Furniture Store website concepts">
        <div className="fnp-head">
          <div>
            <span><Layers size={12} /> INTERIOR E-COMMERCE SHOWCASE</span>
            <h2>Designed to turn room inspiration into confident orders.</h2>
          </div>
          <div className="fnp-filters" role="tablist" aria-label="Filter furniture concepts">
            {furnitureFilterGroups.map(group => (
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

        <div className="fnp-grid">
          {visibleStores.map((design, idx) => (
            <FurnitureCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="fnp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Sofa size={12} /> WebStudio · Furniture Store Collection (Sample Demo Data)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <FurnitureViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
