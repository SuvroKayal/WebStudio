import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, Monitor, ShoppingBag, Sparkles } from 'lucide-react'
import { foodShopFilterGroups, foodShopPortfolio } from '../data/foodShopPortfolio.js'
import FoodShopCard from './FoodShopCard.jsx'
import FoodShopViewer from './FoodShopViewer.jsx'
import '../styles/FoodShopShowcase.css'

export default function FoodShopShowcase() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const savedScrollY = useRef(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  // Lock body scroll while presentation viewer is open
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
    if (groupFilter === 'all') return foodShopPortfolio
    return foodShopPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => foodShopPortfolio.reduce((s, d) => s + d.pages.length, 0), [])
  const totalProducts = useMemo(() => foodShopPortfolio.reduce((s, d) => s + d.products.length, 0), [])

  return (
    <main className="fsp-page">
      <header className="fsp-nav">
        <a className="fsp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="fsp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="fsp-note"><Sparkles size={13} /> Food Shop Portfolio</span>
      </header>

      <section className="fsp-hero">
        <div className="fsp-hero-copy">
          <div className="fsp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE FOOD SHOP WEBSITES</div>
          <h1>Ten complete<br /><em>food shop websites.</em></h1>
          <p>
            Product-based online grocery and specialty food e-commerce stores—distinct from restaurant delivery. Explore organic farm markets, coastal butcher counters, A2 creameries, spice bazaars, dry fruit houses, frozen stores, and full-scale Indian supermarkets priced in ₹ INR with working cart, MRP discounts, sorting, and checkout demos.
          </p>
        </div>

        <div className="fsp-hero-stats">
          <div><strong>10</strong><span>Unique Stores</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalProducts}</strong><span>Unique Products</span></div>
        </div>
      </section>

      <section className="fsp-collection" aria-label="Food Shop website concepts">
        <div className="fsp-head">
          <div>
            <span><Layers size={12} /> E-COMMERCE WEBSITE SHOWCASE</span>
            <h2>Designed to turn browsers into stocked pantries.</h2>
          </div>
          <div className="fsp-filters" role="tablist" aria-label="Filter food shop concepts">
            {foodShopFilterGroups.map(group => (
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

        <div className="fsp-grid">
          {visibleStores.map((design, idx) => (
            <FoodShopCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="fsp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><ShoppingBag size={12} /> WebStudio · Food Shop E-Commerce Collection</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <FoodShopViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
        />
      )}
    </main>
  )
}
