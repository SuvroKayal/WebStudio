import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowUpRight, Coffee, Layers, Menu, Monitor, Sparkles, X,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cafeDesigns, cafeFilterGroups } from '../data/cafeDesigns.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import CafeMockupCard from './CafeMockupCard.jsx'
import CafeWebsiteViewer from './CafeWebsiteViewer.jsx'
import CafeLightbox from './CafeLightbox.jsx'
import './CafeCategory.css'

const themeAccents = {
  luxury: ['#d4b06a', '#17120d'],
  urban: ['#f27435', '#1d1f1d'],
  vintage: ['#d7b674', '#1c362c'],
  minimal: ['#6c7260', '#f6f3ed'],
  garden: ['#52734d', '#ecf0e4'],
  bakery: ['#c46e78', '#fdf5f0'],
  aesthetic: ['#9b6093', '#f8ebf0'],
  roastery: ['#d48942', '#141210'],
  specialty: ['#c4612d', '#f3ece2'],
  contemporary: ['#cfb071', '#111c30'],
}

function CafeHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="cafe-topbar">
      <a className="cafe-back" href="/#categories">
        <ArrowLeft size={16} /> Back to Categories
      </a>
      <a className="cafe-wordmark" href="#cafe-designs">
        WEBSTUDIO · CAFÉ
      </a>
      <button
        type="button"
        className="cafe-menu-toggle"
        aria-label="Toggle cafe navigation"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={menuOpen ? 'cafe-nav cafe-nav-open' : 'cafe-nav'}>
        <a href="#cafe-designs" onClick={() => setMenuOpen(false)}>10 Designs</a>
        <a href="#cafe-story" onClick={() => setMenuOpen(false)}>About</a>
        <a className="cafe-contact-link" href="mailto:hello@webstudio.design">
          Start a project <ArrowUpRight size={14} />
        </a>
      </nav>
    </header>
  )
}

function CafeHero() {
  return (
    <section className="cafe-hero">
      <img
        className="cafe-hero-image"
        src={getCafePhotoUrl('photo-1495474472287-4d71bcdd2085', 1800)}
        alt="Cafe design showcase backdrop"
        onError={e => handleCafeImageError(e, 'Cafe Website Portfolio', '#1e1914', '#d4b276')}
      />
      <div className="cafe-hero-tint" />
      <div className="cafe-hero-copy">
        <motion.p className="cafe-overline" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Monitor size={12} /> WebStudio Website Design Portfolio <span>·</span> Cafe Edition
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          Complete Cafe<br /><em>Website Designs.</em>
        </motion.h1>
        <motion.p
          className="cafe-hero-description"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
        >
          Ten distinct, agency-grade cafe website concepts—each crafted with its own layout, typography, multi-page previews, and real interactive flows tailored to the business.
        </motion.p>
        <motion.a
          className="cafe-hero-button"
          href="#cafe-designs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28 }}
        >
          Browse 10 Website Designs <ArrowDown size={15} />
        </motion.a>
      </div>
      <div className="cafe-hero-stats-pill">
        <div><strong>10</strong><span>Unique Websites</span></div>
        <i />
        <div><strong>85+</strong><span>Page Previews</span></div>
        <i />
        <div><strong>80</strong><span>Unique Photos</span></div>
      </div>
    </section>
  )
}

function CafeIntro() {
  return (
    <section className="cafe-intro" id="cafe-story">
      <div className="cafe-intro-mark">
        <Coffee size={24} strokeWidth={1.4} />
        <span>WEBSITE DESIGN<br />SHOWCASE</span>
      </div>
      <div className="cafe-intro-copy">
        <p className="cafe-kicker">Built for real cafe businesses.</p>
        <h2>Click any mockup to inspect the <em>full multi-page website.</em></h2>
      </div>
      <p className="cafe-intro-note">
        Every card below displays a complete desktop homepage layout—navigation, hero, typography, CTAs, and menu previews. Open any concept to explore 8–9 interactive pages with tailored features like ordering carts, table booking, workspace day passes, custom cake enquiries, and fullscreen photo lightboxes.
      </p>
    </section>
  )
}

export default function CafeCategory() {
  const [groupFilter, setGroupFilter] = useState('all')
  const [viewerState, setViewerState] = useState(null) // { design, pageIndex }
  const [lightboxState, setLightboxState] = useState(null) // { design, index }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const visibleCafes = useMemo(() => {
    if (groupFilter === 'all') return cafeDesigns
    return cafeDesigns.filter(cafe => cafe.categoryGroup === groupFilter)
  }, [groupFilter])

  const openWebsite = (design, pageIndex = 0) => {
    setViewerState({ design, pageIndex })
  }

  const openLightbox = (design, index = 0) => {
    setLightboxState({ design, index })
  }

  const lbAccent = lightboxState ? (themeAccents[lightboxState.design.palette]?.[0] || '#d4b06a') : '#d4b06a'
  const lbBg = lightboxState ? (themeAccents[lightboxState.design.palette]?.[1] || '#17120d') : '#17120d'

  return (
    <div className="cafe-page">
      <CafeHeader />
      <main>
        <CafeHero />
        <CafeIntro />

        <section className="cafe-collection" id="cafe-designs">
          <div className="cafe-collection-head">
            <div>
              <p className="cafe-kicker"><Layers size={12} /> Complete Website Showcase</p>
              <h2>Ten unique concepts,<br /><em>ready to launch.</em></h2>
            </div>
            <div className="cc-filter-pills" role="tablist" aria-label="Filter cafe website designs">
              {cafeFilterGroups.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={groupFilter === cat.id}
                  className={groupFilter === cat.id ? 'is-active' : ''}
                  onClick={() => setGroupFilter(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cafe-mockup-grid">
            {visibleCafes.map((design, idx) => (
              <CafeMockupCard
                key={design.id}
                design={design}
                index={idx}
                onViewWebsite={openWebsite}
              />
            ))}
          </div>
        </section>

        <section className="cafe-endnote">
          <span><Sparkles size={12} /> WEBSTUDIO · COMPLETE CAFE WEBSITE DESIGNS</span>
          <a href="/#categories">Back to Categories <ArrowUpRight size={14} /></a>
        </section>
      </main>

      <footer className="cafe-footer">
        <a className="cafe-back" href="/#home"><ArrowLeft size={15} /> WebStudio</a>
        <span>Every concept features unique typography, layouts, and independent photography.</span>
        <span>© 2025 WebStudio</span>
      </footer>

      {/* Full-Width Multi-Page Website Presentation Viewer */}
      {viewerState && (
        <CafeWebsiteViewer
          design={viewerState.design}
          initialPageIndex={viewerState.pageIndex}
          onClose={() => setViewerState(null)}
          onOpenLightbox={openLightbox}
        />
      )}

      {/* Fullscreen Photo Gallery Lightbox (Scoped strictly to clicked cafe) */}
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
    </div>
  )
}
