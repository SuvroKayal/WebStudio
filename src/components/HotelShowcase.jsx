import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BedDouble, Layers, Monitor, Sparkles } from 'lucide-react'
import { hotelFilterGroups, hotelPortfolio } from '../data/hotelPortfolio.js'
import HotelDesignCard from './HotelDesignCard.jsx'
import HotelWebsiteViewer from './HotelWebsiteViewer.jsx'
import CafeLightbox from './CafeLightbox.jsx'
import '../styles/HotelShowcase.css'

const themeAccents = {
  luxury: ['#cfb072', '#131110'],
  beach: ['#0f7e8e', '#0f3b4c'],
  mountain: ['#c98f52', '#1e2620'],
  boutique: ['#9c4b52', '#382528'],
  eco: ['#4e7346', '#273826'],
  spa: ['#8d755a', '#3a342e'],
  heritage: ['#d49d35', '#471c22'],
  business: ['#38bdf8', '#111827'],
  family: ['#d96b34', '#3c2d1f'],
  villa: ['#c5a87a', '#0f161b'],
}

export default function HotelShowcase() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const [lightboxState, setLightboxState] = useState(null) // { design, index }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const visibleHotels = useMemo(() => {
    if (groupFilter === 'all') return hotelPortfolio
    return hotelPortfolio.filter(item => item.categoryGroup === groupFilter)
  }, [groupFilter])

  const totalPages = useMemo(() => hotelPortfolio.reduce((s, h) => s + h.pages.length, 0), [])
  const totalPhotos = useMemo(() => hotelPortfolio.reduce((s, h) => s + h.gallery.length, 0), [])

  const lbAccent = lightboxState ? (themeAccents[lightboxState.design.palette]?.[0] || '#cfb072') : '#cfb072'
  const lbBg = lightboxState ? (themeAccents[lightboxState.design.palette]?.[1] || '#131110') : '#131110'

  return (
    <main className="ht-page">
      <header className="ht-nav">
        <a className="ht-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
        <a className="ht-mark" href="/"><span>W</span> WebStudio</a>
        <span className="ht-note"><Sparkles size={13} /> Hospitality Portfolio</span>
      </header>

      <section className="ht-hero">
        <div className="ht-hero-copy">
          <div className="ht-eyebrow"><Monitor size={13} /> WEBSTUDIO · COMPLETE HOTEL &amp; RESORT WEBSITES</div>
          <h1>Ten complete<br /><em>hospitality websites.</em></h1>
          <p>
            Explore ten distinct, destination-focused hotel and resort websites—complete with property storytelling, scenic viewpoints, nearby tourist attractions, interactive destination maps, room details, and demo booking flows in ₹ INR.
          </p>
        </div>

        <div className="ht-hero-stats">
          <div><strong>10</strong><span>Unique Websites</span></div>
          <i />
          <div><strong>{totalPages}</strong><span>Designed Pages</span></div>
          <i />
          <div><strong>{totalPhotos}</strong><span>Unique Photos</span></div>
        </div>
      </section>

      <section className="ht-collection" aria-label="Hotel and resort website concepts">
        <div className="ht-head">
          <div>
            <span><Layers size={12} /> COMPLETE WEBSITE SHOWCASE</span>
            <h2>Designed to turn browsers into direct bookings.</h2>
          </div>
          <div className="ht-filters" role="tablist" aria-label="Filter hotel website concepts">
            {hotelFilterGroups.map(group => (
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

        <div className="ht-grid">
          {visibleHotels.map((design, idx) => (
            <HotelDesignCard
              key={design.id}
              design={design}
              index={idx}
              onOpen={(d, pageIndex = 0) => setViewerState({ design: d, pageIndex })}
            />
          ))}
        </div>
      </section>

      <footer className="ht-footer">
        <a href="/#categories"><ArrowLeft size={15} /> Explore all WebStudio categories</a>
        <span><BedDouble size={12} /> WebStudio · Hotel &amp; Resort Collection (Sample Demo Data)</span>
        <a href="/">Back to WebStudio <ArrowRight size={15} /></a>
      </footer>

      {viewerState && (
        <HotelWebsiteViewer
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
