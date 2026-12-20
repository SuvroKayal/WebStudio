import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers, Monitor, Sparkles, UtensilsCrossed } from 'lucide-react'
import { restaurantFilterGroups, restaurantPortfolio } from '../data/restaurantPortfolio.js'
import RestaurantDesignCard from './RestaurantDesignCard.jsx'
import RestaurantWebsiteViewer from './RestaurantWebsiteViewer.jsx'
import CafeLightbox from './CafeLightbox.jsx'
import '../styles/RestaurantGallery.css'

const themeAccents = {
  'fine-dining': ['#c9a768', '#141311'],
  bengali: ['#d49a2a', '#4f1726'],
  'modern-indian': ['#e06a38', '#201a17'],
  family: ['#5e7f52', '#faf0e4'],
  rooftop: ['#e69d55', '#10192b'],
  italian: ['#b84231', '#f4eddc'],
  asian: ['#d94b38', '#181413'],
  seafood: ['#148286', '#e5f3f2'],
  rustic: ['#7a3342', '#ebe2ce'],
  contemporary: ['#d18c54', '#151c2d'],
}

export default function RestaurantGallery() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const [lightboxState, setLightboxState] = useState(null) // { design, index }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const visibleRestaurants = useMemo(() => {
    if (groupFilter === 'all') return restaurantPortfolio
    return restaurantPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const openViewer = (design, pageIndex = 0) => {
    setViewerState({ design, pageIndex })
  }

  const openLightbox = (design, index = 0) => {
    setLightboxState({ design, index })
  }

  const lbAccent = lightboxState ? (themeAccents[lightboxState.design.palette]?.[0] || '#c9a768') : '#c9a768'
  const lbBg = lightboxState ? (themeAccents[lightboxState.design.palette]?.[1] || '#141311') : '#141311'

  return (
    <main className="rg-page">
      <header className="rg-nav">
        <a className="rg-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="rg-mark" href="/"><span>W</span> WebStudio</a>
        <span className="rg-note"><Sparkles size={13} /> Restaurant Portfolio</span>
      </header>

      <section className="rg-hero">
        <div className="rg-hero-copy">
          <div className="rg-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE RESTAURANT WEBSITES</div>
          <h1>Ten complete<br /><em>restaurant websites.</em></h1>
          <p>
            Explore ten distinct, agency-grade restaurant website designs—each showcasing full homepage architecture, ten tailored pages, unique typography, and real interactive flows built for the specific dining concept.
          </p>
        </div>

        <div className="rg-hero-stats">
          <div><strong>10</strong><span>Unique Websites</span></div>
          <i />
          <div><strong>100</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>60</strong><span>Unique Photos</span></div>
        </div>
      </section>

      <section className="rg-collection" aria-label="Restaurant website concepts">
        <div className="rg-head">
          <div>
            <span><Layers size={12} /> COMPLETE WEBSITE SHOWCASE</span>
            <h2>Built to convert diners into guests.</h2>
          </div>
          <div className="rg-filters" role="tablist" aria-label="Filter restaurant website concepts">
            {restaurantFilterGroups.map(group => (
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

        <div className="rg-grid">
          {visibleRestaurants.map((design, idx) => (
            <RestaurantDesignCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={openViewer}
            />
          ))}
        </div>
      </section>

      <footer className="rg-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><UtensilsCrossed size={12} /> WebStudio · Restaurant Website Collection</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <RestaurantWebsiteViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={() => setViewerState(null)}
          onOpenLightbox={openLightbox}
        />
      )}

      {lightboxState && (
        <CafeLightbox
          gallery={lightboxState.design.gallery}
          currentIndex={lightboxState.index}
          onIndexChange={index => setLightboxState(prev => (prev ? { ...prev, index } : null))}
          cafeName={lightboxState.design.name}
          cafeBrand={lightboxState.design.brand}
          accent={lbAccent}
          themeBg={lbBg}
          loop
          onClose={() => setLightboxState(null)}
        />
      )}
    </main>
  )
}
