import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, Monitor, Sparkles } from 'lucide-react'
import { marbleTilesPortfolio } from '../data/marbleTilesPortfolio.js'
import MarbleTilesCard from './MarbleTilesCard.jsx'
import MarbleTilesViewer from './MarbleTilesViewer.jsx'
import '../styles/MarbleTilesShowcase.css'

export default function MarbleTilesShowcase() {
  const [viewerState, setViewerState] = useState(null)
  const savedScrollY = useRef(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (!viewerState) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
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

  const totalPages = useMemo(() => marbleTilesPortfolio.reduce((sum, design) => sum + design.pages.length, 0), [])

  return (
    <main className="mtp-page">
      <header className="mtp-nav">
        <a className="mtp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="mtp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="mtp-note"><Sparkles size={13} /> Marble & Tiles Showroom</span>
      </header>

      <section className="mtp-hero">
        <div className="mtp-hero-copy">
          <div className="mtp-eyebrow"><Monitor size={13} /> WEBSTUDIO Â· MARBLE &amp; TILES COLLECTION</div>
          <h1>Ten distinct<br /><em>surface houses.</em></h1>
          <p>Explore ten independent company websites with unique identities, complete product collections, varied marble and tile artwork, installed-room inspiration, project galleries, and working frontend demo interactions.</p>
        </div>
        <div className="mtp-hero-stats">
          <div><strong>{marbleTilesPortfolio.length}</strong><span>Unique Companies</span></div>
          <i />
          <div><strong>{marbleTilesPortfolio.reduce((sum, design) => sum + design.products.length, 0)}</strong><span>Surface Designs</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Website Screens</span></div>
        </div>
      </section>

      <section className="mtp-collection" aria-label="10 Marble & Tiles website concepts">
        <div className="mtp-head">
          <div>
            <span><Layers size={12} /> COMPLETE WEBSITE CONCEPTS</span>
            <h2>Distinct marble, stone and tile showrooms.</h2>
          </div>
        </div>
        <div className="mtp-grid">
          {marbleTilesPortfolio.map((design, index) => (
            <MarbleTilesCard key={design.id} design={design} index={index} onOpen={openViewer} />
          ))}
        </div>
      </section>

      <footer className="mtp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Layers size={12} /> WebStudio Â· Marble &amp; Tiles Showroom (Demo)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && <MarbleTilesViewer design={viewerState.design} initialPageIndex={viewerState.pageIndex} onClose={closeViewer} />}
    </main>
  )
}

