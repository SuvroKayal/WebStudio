import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bike, Layers, Monitor, Sparkles } from 'lucide-react'
import { foodDeliveryFilterGroups, foodDeliveryPortfolio } from '../data/foodDeliveryPortfolio.js'
import FoodDeliveryCard from './FoodDeliveryCard.jsx'
import FoodDeliveryViewer from './FoodDeliveryViewer.jsx'
import FoodDeliverySlideshow from './FoodDeliverySlideshow.jsx'
import '../styles/FoodDeliveryShowcase.css'

const themeAccents = {
  premium: ['#b85334', '#261b14'],
  marketplace: ['#e85d2a', '#122136'],
  cloud: ['#b8f23d', '#0f1113'],
  healthy: ['#3d7a47', '#1d2f20'],
  pizza: ['#c53022', '#2b120e'],
  burger: ['#d9480f', '#1f1712'],
  indian: ['#a6321f', '#3a1f16'],
  dessert: ['#c44572', '#361d28'],
  asian: ['#d94f40', '#15171b'],
  grocery: ['#1d7a46', '#183022'],
}

export default function FoodDeliveryShowcase() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const [lightboxState, setLightboxState] = useState(null) // { gallery, index, design }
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

  const visibleConcepts = useMemo(() => {
    if (groupFilter === 'all') return foodDeliveryPortfolio
    return foodDeliveryPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => foodDeliveryPortfolio.reduce((s, d) => s + d.pages.length, 0), [])
  const totalDishes = useMemo(() => foodDeliveryPortfolio.reduce((s, d) => s + d.products.length, 0), [])

  const lbAccent = lightboxState ? (themeAccents[lightboxState.design.palette]?.[0] || '#c8553d') : '#c8553d'
  const lbBg = lightboxState ? (themeAccents[lightboxState.design.palette]?.[1] || '#1c1917') : '#1c1917'

  return (
    <main className="fdp-page">
      <header className="fdp-nav">
        <a className="fdp-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="fdp-mark" href="/"><span>W</span> WebStudio</a>
        <span className="fdp-note"><Sparkles size={13} /> Food Delivery Portfolio</span>
      </header>

      <section className="fdp-hero">
        <div className="fdp-hero-copy">
          <div className="fdp-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE FOOD DELIVERY WEBSITES</div>
          <h1>Ten complete<br /><em>delivery websites.</em></h1>
          <p>
            Explore ten distinct commercial food delivery businesses—from multi-restaurant marketplaces and cloud kitchens to pizza customizers, Indian thali builders, healthy meal plans, and 15-minute grocery express. Every card previews a full website interface priced in ₹ INR with working cart, checkout, and order tracking demos.
          </p>
        </div>

        <div className="fdp-hero-stats">
          <div><strong>10</strong><span>Unique Websites</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalDishes}</strong><span>Unique Dishes</span></div>
        </div>
      </section>

      <section className="fdp-collection" aria-label="Food delivery website concepts">
        <div className="fdp-head">
          <div>
            <span><Layers size={12} /> COMPLETE WEBSITE SHOWCASE</span>
            <h2>Built to convert hungry browsers into repeat orders.</h2>
          </div>
          <div className="fdp-filters" role="tablist" aria-label="Filter food delivery website concepts">
            {foodDeliveryFilterGroups.map(group => (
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

        <div className="fdp-grid">
          {visibleConcepts.map((design, idx) => (
            <FoodDeliveryCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="fdp-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Bike size={12} /> WebStudio · Food Delivery Website Collection</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <FoodDeliveryViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={closeViewer}
          onOpenLightbox={(gallery, index, design) => setLightboxState({ gallery, index, design })}
        />
      )}

      {lightboxState && (
        <FoodDeliverySlideshow
          gallery={lightboxState.gallery}
          currentIndex={lightboxState.index}
          onIndexChange={index => setLightboxState(prev => (prev ? { ...prev, index } : null))}
          title={`${lightboxState.design.name} Menu`}
          brand={lightboxState.design.brand}
          accent={lbAccent}
          themeBg={lbBg}
          loop
          onClose={() => setLightboxState(null)}
        />
      )}
    </main>
  )
}
