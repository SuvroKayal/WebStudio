import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, Monitor, Shirt, Sparkles } from 'lucide-react'
import { fashionShopFilterGroups, fashionShopPortfolio } from '../data/fashionShopPortfolio.js'
import FashionShopCard from './FashionShopCard.jsx'
import FashionShopViewer from './FashionShopViewer.jsx'
import '../styles/FashionShopShowcase.css'

export default function FashionShopShowcase() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const savedScrollY = useRef(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  // Lock background scroll while presentation viewer is open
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
    if (groupFilter === 'all') return fashionShopPortfolio
    return fashionShopPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => fashionShopPortfolio.reduce((s, d) => s + d.pages.length, 0), [])
  const totalProducts = useMemo(() => fashionShopPortfolio.reduce((s, d) => s + d.products.length, 0), [])

  return (
    <main className="fhp-page">
      <header className="fhp-nav">
        <a className="fhp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="fhp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="fhp-note"><Sparkles size={13} /> Fashion Shop Portfolio</span>
      </header>

      <section className="fhp-hero">
        <div className="fhp-hero-copy">
          <div className="fhp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE FASHION WEBSITES</div>
          <h1>Ten complete<br /><em>fashion stores.</em></h1>
          <p>
            Explore ten genuinely distinct fashion e-commerce websites—from luxury editorial boutiques and bold streetwear drops to Indian ethnic wear, sneaker stores, sportswear, kidswear, and multi-brand marketplaces. Priced in ₹ INR with working size/colour selection, filtering, sorting, cart math, and checkout demos.
          </p>
        </div>

        <div className="fhp-hero-stats">
          <div><strong>10</strong><span>Unique Brands</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProducts}</strong><span>Unique Products</span></div>
        </div>
      </section>

      <section className="fhp-collection" aria-label="Fashion Shop website concepts">
        <div className="fhp-head">
          <div>
            <span><Layers size={12} /> FASHION E-COMMERCE SHOWCASE</span>
            <h2>Editorial storytelling built to convert lookbooks into orders.</h2>
          </div>
          <div className="fhp-filters" role="tablist" aria-label="Filter fashion concepts">
            {fashionShopFilterGroups.map(group => (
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

        <div className="fhp-grid">
          {visibleStores.map((design, idx) => (
            <FashionShopCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="fhp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Shirt size={12} /> WebStudio · Fashion Shop Collection</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <FashionShopViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
