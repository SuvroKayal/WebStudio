import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Gem, Layers, Monitor, Sparkles } from 'lucide-react'
import { jewelleryFilterGroups, jewelleryPortfolio } from '../data/jewelleryPortfolio.js'
import JewelleryCard from './JewelleryCard.jsx'
import JewelleryViewer from './JewelleryViewer.jsx'
import '../styles/JewelleryShowcase.css'

export default function JewelleryShowcase() {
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
    if (groupFilter === 'all') return jewelleryPortfolio
    return jewelleryPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => jewelleryPortfolio.reduce((s, d) => s + d.pages.length, 0), [])
  const totalProducts = useMemo(() => jewelleryPortfolio.reduce((s, d) => s + d.products.length, 0), [])

  return (
    <main className="jwp-page">
      <header className="jwp-nav">
        <a className="jwp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="jwp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="jwp-note"><Sparkles size={13} /> Jewellery Portfolio</span>
      </header>

      <section className="jwp-hero">
        <div className="jwp-hero-copy">
          <div className="jwp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE JEWELLERY WEBSITES</div>
          <h1>Ten complete<br /><em>jewellery stores.</em></h1>
          <p>
            Explore ten luxury fine jewellery e-commerce concepts—from 22K gold houses, solitaire boutiques, and royal bridal trousseaus to contemporary silver, heritage Kundan/Temple, pearls, artisan craft, and luxury watches. Priced in ₹ INR with working material/size filters, cart math, and checkout demos.
          </p>
        </div>

        <div className="jwp-hero-stats">
          <div><strong>10</strong><span>Unique Houses</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProducts}</strong><span>Unique Pieces</span></div>
        </div>
      </section>

      <section className="jwp-collection" aria-label="Jewellery Store website concepts">
        <div className="jwp-head">
          <div>
            <span><Layers size={12} /> LUXURY E-COMMERCE SHOWCASE</span>
            <h2>Crafted for trust, brilliance, and effortless discovery.</h2>
          </div>
          <div className="jwp-filters" role="tablist" aria-label="Filter jewellery concepts">
            {jewelleryFilterGroups.map(group => (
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

        <div className="jwp-grid">
          {visibleStores.map((design, idx) => (
            <JewelleryCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="jwp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Gem size={12} /> WebStudio · Jewellery Store Collection (Sample Demo Data)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <JewelleryViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
