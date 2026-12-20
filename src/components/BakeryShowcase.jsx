import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Croissant, Layers, Monitor, Sparkles } from 'lucide-react'
import { bakeryFilterGroups, bakeryPortfolio } from '../data/bakeryPortfolio.js'
import BakeryDesignCard from './BakeryDesignCard.jsx'
import BakeryWebsiteViewer from './BakeryWebsiteViewer.jsx'
import CafeLightbox from './CafeLightbox.jsx'
import '../styles/BakeryShowcase.css'

const themeAccents = {
  artisan: ['#a65732', '#3c291d'],
  patisserie: ['#d9a773', '#171315'],
  modern: ['#efc152', '#1f242c'],
  rustic: ['#8f3e26', '#4a2d1d'],
  'cake-studio': ['#b7647f', '#472936'],
  french: ['#b3383b', '#1e2a45'],
  chocolate: ['#d38d4c', '#1d1411'],
  organic: ['#4e7346', '#2c3d29'],
  japanese: ['#7f6c53', '#2a2824'],
  'bakery-cafe': ['#9f5a2c', '#2a1d14'],
}

export default function BakeryShowcase() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const [lightboxState, setLightboxState] = useState(null) // { design, index }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const visibleBakeries = useMemo(() => {
    if (groupFilter === 'all') return bakeryPortfolio
    return bakeryPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => bakeryPortfolio.reduce((s, b) => s + b.pages.length, 0), [])
  const totalPhotos = useMemo(() => bakeryPortfolio.reduce((s, b) => s + b.gallery.length, 0), [])

  const lbAccent = lightboxState ? (themeAccents[lightboxState.design.palette]?.[0] || '#d9a773') : '#d9a773'
  const lbBg = lightboxState ? (themeAccents[lightboxState.design.palette]?.[1] || '#1d1411') : '#1d1411'

  return (
    <main className="bk-page">
      <header className="bk-nav">
        <a className="bk-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="bk-mark" href="/"><span>W</span> WebStudio</a>
        <span className="bk-note"><Sparkles size={13} /> Bakery Portfolio</span>
      </header>

      <section className="bk-hero">
        <div className="bk-hero-copy">
          <div className="bk-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE BAKERY WEBSITES</div>
          <h1>Ten complete<br /><em>bakery websites.</em></h1>
          <p>
            Explore ten distinct, agency-grade bakery website designs—from sourdough artisans and Parisian boulangeries to custom cake studios and healthy organic bakeries, each priced in ₹ INR with working interactive flows.
          </p>
        </div>

        <div className="bk-hero-stats">
          <div><strong>10</strong><span>Unique Websites</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalPhotos}</strong><span>Unique Photos</span></div>
        </div>
      </section>

      <section className="bk-collection" aria-label="Bakery website concepts">
        <div className="bk-head">
          <div>
            <span><Layers size={12} /> COMPLETE WEBSITE SHOWCASE</span>
            <h2>Designed to sell out every oven drop.</h2>
          </div>
          <div className="bk-filters" role="tablist" aria-label="Filter bakery website concepts">
            {bakeryFilterGroups.map(group => (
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

        <div className="bk-grid">
          {visibleBakeries.map((design, idx) => (
            <BakeryDesignCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={(d, pageIndex = 0) => setViewerState({ design: d, pageIndex })}
            />
          ))}
        </div>
      </section>

      <footer className="bk-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><Croissant size={12} /> WebStudio · Bakery Website Collection</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <BakeryWebsiteViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={() => setViewerState(null)}
          onOpenLightbox={(d, index = 0) => setLightboxState({ design: d, index })}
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
