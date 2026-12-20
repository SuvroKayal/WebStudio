import { ArrowLeft, ArrowRight, UtensilsCrossed, Sparkles, X, ZoomIn, ZoomOut, Maximize2, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { restaurantDesigns } from '../data/restaurantDesigns.js'
import RestaurantDesignCard from './RestaurantDesignCard.jsx'
import RestaurantPagePreview from './RestaurantPagePreview.jsx'
import { getRestaurantPages } from '../data/restaurantPages.js'
import { getRestaurantPagePhotos } from '../data/restaurantMedia.js'
import '../styles/RestaurantGallery.css'
import '../styles/RestaurantWebsite.css'
import '../styles/RestaurantPagePreview.css'

const thumbFallback = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 140"><rect width="300" height="140" fill="#534b40"/><circle cx="220" cy="35" r="28" fill="#fff" opacity=".15"/></svg>')}`

function RestaurantPageThumbnail({ design, index }) {
  const id = getRestaurantPagePhotos(design, index, 1)[0]
  return <img src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=320&q=70`} alt="" loading="lazy" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = thumbFallback }}/>
}

export default function RestaurantGallery() {
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [selectedPage, setSelectedPage] = useState(0)
  const [zoom, setZoom] = useState(1)
  const stageRef = useRef(null)
  const shellRef = useRef(null)
  const viewerOpen = Boolean(selectedRestaurant)
  const selectedPages = viewerOpen ? getRestaurantPages(selectedRestaurant) : []
  const openViewer = design => {
    if (!design?.pages?.home) return
    window.history.pushState({ ...(window.history.state || {}), restaurantPreviewViewer: true }, '', window.location.href)
    setSelectedRestaurant(design)
    setSelectedPage(0)
    setZoom(1)
  }
  const closeViewer = () => {
    if (window.history.state?.restaurantPreviewViewer) window.history.back()
    else setSelectedRestaurant(null)
  }
  const changePage = step => {
    setSelectedPage(index => (index + step + 10) % 10)
    setZoom(1)
  }
  useEffect(() => {
    const onPopState = () => {
      setSelectedRestaurant(null)
      setSelectedPage(0)
      setZoom(1)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
  useEffect(() => {
    if (!viewerOpen) return
    const key = e => {
      if (e.key === 'Escape') closeViewer()
      if (e.key === 'ArrowLeft') changePage(-1)
      if (e.key === 'ArrowRight') changePage(1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [viewerOpen])
  const toggleFull = () => { if (!document.fullscreenElement) shellRef.current?.requestFullscreen?.(); else document.exitFullscreen?.() }
  return <main className="restaurant-gallery">
    <header className="restaurant-gallery-nav">
      <a className="restaurant-back" href="/#categories"><ArrowLeft size={16}/> Back to Categories</a>
      <a className="restaurant-studio-mark" href="/"><span>W</span> WebStudio</a>
      <span className="restaurant-nav-note"><Sparkles size={14}/> Curated concepts</span>
    </header>
    <section className="restaurant-intro">
      <div className="restaurant-intro-copy">
        <div className="restaurant-eyebrow"><UtensilsCrossed size={14}/> THE RESTAURANT COLLECTION</div>
        <h1>Where every table<br/><em>has a story.</em></h1>
        <p>Ten distinct restaurant identities, each imagined as a complete digital experience. Explore ten thoughtfully designed pages for every concept.</p>
      </div>
      <div className="restaurant-intro-meta"><strong>10</strong><span>Complete website concepts</span><i/><strong>26</strong><span>Photos per collection</span></div>
    </section>
    <section className="restaurant-collection" aria-label="Restaurant website concepts">
      <div className="restaurant-collection-heading"><div><span>THE FULL COLLECTION</span><h2>Designed to make you linger.</h2></div><span className="restaurant-count">01 â€” 10</span></div>
      <div className="restaurant-design-grid">{restaurantDesigns.map((design, i) => <motion.div key={design.number} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .08 }} transition={{ duration: .45, delay: (i % 2) * .08 }}><RestaurantDesignCard design={design} onOpen={openViewer}/></motion.div>)}</div>
    </section>
    <footer className="restaurant-gallery-footer"><a href="/#categories"><ArrowLeft size={15}/> Explore all WebStudio categories</a><span>WebStudio Â· Restaurant collection</span><a href="/">Back to WebStudio <ArrowRight size={15}/></a></footer>
    {viewerOpen && <div className="restaurant-viewer restaurant-page-viewer" role="dialog" aria-modal="true" aria-label={`${selectedRestaurant.name} page previews`}>
      <div className="restaurant-viewer-shell restaurant-page-shell" ref={shellRef}>
        <header className="restaurant-showcase-bar">
          <div className="restaurant-viewer-identity"><strong>{selectedRestaurant.name}</strong><span>{selectedRestaurant.brand}</span></div>
          <div className="restaurant-viewer-current"><strong>{selectedPages[selectedPage].name}</strong><span>{selectedPage + 1} / {selectedPages.length}</span></div>
          <div className="restaurant-viewer-actions">
            <button aria-label="Previous page" onClick={() => changePage(-1)}><ChevronLeft/> Prev</button>
            <button aria-label="Next page" onClick={() => changePage(1)}>Next <ChevronRight/></button>
            <button aria-label="Zoom out" onClick={() => setZoom(z => Math.max(.7, +(z - .1).toFixed(2)))}><ZoomOut/></button>
            <button aria-label="Zoom in" onClick={() => setZoom(z => Math.min(1.5, +(z + .1).toFixed(2)))}><ZoomIn/></button>
            <button aria-label="Reset zoom" onClick={() => setZoom(1)}><RotateCcw/></button>
            <button aria-label="Fullscreen" onClick={toggleFull}><Maximize2/></button>
            <button aria-label="Close viewer" onClick={closeViewer}><X/></button>
          </div>
        </header>
        <div className="restaurant-page-stage" ref={stageRef} onTouchStart={e => { stageRef.current.touchX = e.touches[0].clientX }} onTouchEnd={e => { const dx = e.changedTouches[0].clientX - stageRef.current.touchX; if (Math.abs(dx) > 48) changePage(dx < 0 ? 1 : -1) }} onWheel={e => { if (e.ctrlKey) { e.preventDefault(); setZoom(z => Math.max(.7, Math.min(1.5, +(z + (e.deltaY < 0 ? .08 : -.08)).toFixed(2)))) } }}>
          <button className="restaurant-page-arrow page-arrow-left" aria-label="Previous page" onClick={() => changePage(-1)}><ChevronLeft/></button>
          <div key={`${selectedRestaurant.number}-${selectedPage}`} className={`restaurant-page-frame restaurant-page-slide ${zoom !== 1 ? 'is-zoomed' : ''}`} style={{ transform: `scale(${zoom})` }}><RestaurantPagePreview design={selectedRestaurant} pageIndex={selectedPage} onNavigate={index=>{setSelectedPage(index);setZoom(1)}}/></div>
          <button className="restaurant-page-arrow page-arrow-right" aria-label="Next page" onClick={() => changePage(1)}><ChevronRight/></button>
        </div>
        <nav className="restaurant-page-thumbnails" aria-label="Choose a restaurant page">{selectedPages.map((page,index)=><button key={page.id} className={selectedPage===index?'active':''} aria-label={`Open ${page.name} preview`} onClick={()=>{setSelectedPage(index);setZoom(1)}}><RestaurantPageThumbnail design={selectedRestaurant} index={index}/><span className="restaurant-thumb-number">{String(index+1).padStart(2,'0')}</span><span className="restaurant-thumb-name">{page.name}</span></button>)}</nav>
      </div>
    </div>}
  </main>
}

