import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Laptop, Layers, Monitor, Sparkles } from 'lucide-react'
import { electronicsFilterGroups, electronicsPortfolio } from '../data/electronicsPortfolio.js'
import ElectronicsCard from './ElectronicsCard.jsx'
import ElectronicsViewer from './ElectronicsViewer.jsx'
import '../styles/ElectronicsShowcase.css'

export default function ElectronicsShowcase() {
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
    if (groupFilter === 'all') return electronicsPortfolio
    return electronicsPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => electronicsPortfolio.reduce((s, d) => s + d.pages.length, 0), [])
  const totalProducts = useMemo(() => electronicsPortfolio.reduce((s, d) => s + d.products.length, 0), [])

  return (
    <main className="elp-page">
      <header className="elp-nav">
        <a className="elp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="elp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="elp-note"><Sparkles size={13} /> Electronics Portfolio</span>
      </header>

      <section className="elp-hero">
        <div className="elp-hero-copy">
          <div className="elp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE ELECTRONICS WEBSITES</div>
          <h1>Ten complete<br /><em>electronics stores.</em></h1>
          <p>
            Explore ten distinct technology e-commerce platforms—from flagship smartphones, creator laptops, and gaming rigs to studio audio, cameras, smart home hubs, TVs, appliances, and multi-brand marketplaces. Priced in ₹ INR with working brand/price filters, side-by-side spec comparison, cart math, and checkout demos.
          </p>
        </div>

        <div className="elp-hero-stats">
          <div><strong>10</strong><span>Unique Stores</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProducts}</strong><span>Unique Products</span></div>
        </div>
      </section>

      <section className="elp-collection" aria-label="Electronics Store website concepts">
        <div className="elp-head">
          <div>
            <span><Layers size={12} /> TECHNOLOGY E-COMMERCE SHOWCASE</span>
            <h2>Built for crisp specs, comparisons, and confident checkout.</h2>
          </div>
          <div className="elp-filters" role="tablist" aria-label="Filter electronics concepts">
            {electronicsFilterGroups.map(group => (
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

        <div className="elp-grid">
          {visibleStores.map((design, idx) => (
            <ElectronicsCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="elp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Laptop size={12} /> WebStudio · Electronics Store Collection (Sample Demo Data)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <ElectronicsViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
