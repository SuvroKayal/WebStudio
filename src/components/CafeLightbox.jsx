import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/CafeLightbox.css'

/**
 * Reusable, accessible fullscreen photo gallery lightbox.
 * Strictly scoped to the passed `gallery` array so navigation never leaks across cafes.
 */
export default function CafeLightbox({
  gallery = [],
  initialIndex = 0,
  currentIndex: controlledIndex,
  onIndexChange,
  cafeName = 'Cafe Gallery',
  cafeBrand = '',
  accent = '#d4b276',
  themeBg = '#15120f',
  loop = true,
  onClose,
}) {
  const isControlled = typeof controlledIndex === 'number'
  const [internalIndex, setInternalIndex] = useState(
    Math.min(Math.max(0, initialIndex), Math.max(0, gallery.length - 1))
  )
  const activeIndex = isControlled ? controlledIndex : internalIndex

  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const touchStartX = useRef(null)
  const touchStartY = useRef(null)
  const shellRef = useRef(null)
  const savedScrollY = useRef(0)
  const thumbsRef = useRef(null)

  const total = gallery.length
  const current = gallery[activeIndex] || gallery[0]

  const setIndex = useCallback(
    next => {
      if (total <= 0) return
      const resolved = loop
        ? (next + total) % total
        : Math.max(0, Math.min(total - 1, next))
      if (!isControlled) setInternalIndex(resolved)
      onIndexChange?.(resolved)
      setZoom(1)
    },
    [isControlled, loop, onIndexChange, total]
  )

  const goPrev = useCallback(() => setIndex(activeIndex - 1), [activeIndex, setIndex])
  const goNext = useCallback(() => setIndex(activeIndex + 1), [activeIndex, setIndex])

  // Sync when initialIndex changes in uncontrolled mode
  useEffect(() => {
    if (!isControlled) {
      setInternalIndex(Math.min(Math.max(0, initialIndex), Math.max(0, gallery.length - 1)))
      setZoom(1)
    }
  }, [initialIndex, gallery, isControlled])

  // Preserve exact scroll position on mount/unmount without jumping
  useEffect(() => {
    savedScrollY.current = window.scrollY
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = prevOverflow
      if (document.fullscreenElement === shellRef.current) {
        document.exitFullscreen?.().catch(() => {})
      }
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollY.current, behavior: 'instant' })
      })
    }
  }, [])

  // Keyboard navigation (ArrowLeft, ArrowRight, Escape)
  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose?.()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        event.stopPropagation()
        goPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        event.stopPropagation()
        goNext()
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        setZoom(z => Math.min(2.5, +(z + 0.25).toFixed(2)))
      } else if (event.key === '-') {
        event.preventDefault()
        setZoom(z => Math.max(1, +(z - 0.25).toFixed(2)))
      }
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [goNext, goPrev, onClose])

  // Track native fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Keep active thumbnail visible in horizontal strip
  useEffect(() => {
    const activeBtn = thumbsRef.current?.querySelector(`[data-thumb-index="${activeIndex}"]`)
    activeBtn?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [activeIndex])

  const handleTouchStart = event => {
    if (zoom > 1) return
    touchStartX.current = event.touches[0].clientX
    touchStartY.current = event.touches[0].clientY
  }

  const handleTouchEnd = event => {
    if (zoom > 1 || touchStartX.current === null) return
    const dx = event.changedTouches[0].clientX - touchStartX.current
    const dy = event.changedTouches[0].clientY - (touchStartY.current ?? 0)
    touchStartX.current = null
    touchStartY.current = null
    // Trigger only on intentional horizontal swipe
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext()
      else goPrev()
    }
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      shellRef.current?.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  if (!current || total === 0) return null

  const atStart = !loop && activeIndex === 0
  const atEnd = !loop && activeIndex === total - 1

  return (
    <div
      ref={shellRef}
      className="cafe-lightbox"
      style={{ '--lb-accent': accent, '--lb-bg': themeBg }}
      role="dialog"
      aria-modal="true"
      aria-label={`${cafeName} photo gallery viewer`}
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      {/* Top Toolbar */}
      <header className="cafe-lb-bar">
        <div className="cafe-lb-meta">
          <span className="cafe-lb-brand">{cafeBrand || cafeName}</span>
          <span className="cafe-lb-sep">·</span>
          <span className="cafe-lb-name">{cafeName}</span>
        </div>

        <div className="cafe-lb-counter" aria-live="polite" aria-atomic="true">
          <strong>{activeIndex + 1}</strong>
          <span>/</span>
          <span>{total}</span>
        </div>

        <div className="cafe-lb-controls">
          <button
            type="button"
            onClick={() => setZoom(z => Math.max(1, +(z - 0.25).toFixed(2)))}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            title="Zoom out (-)"
          >
            <ZoomOut size={17} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(z => Math.min(2.5, +(z + 0.25).toFixed(2)))}
            disabled={zoom >= 2.5}
            aria-label="Zoom in"
            title="Zoom in (+)"
          >
            <ZoomIn size={17} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            aria-label="Reset zoom"
            title="Reset zoom"
          >
            <RotateCcw size={16} />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={16} />}
          </button>
          <button
            type="button"
            className="cafe-lb-close"
            onClick={onClose}
            aria-label="Close photo viewer"
            title="Close (Esc)"
          >
            <X size={20} />
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <div
        className="cafe-lb-stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseDown={event => {
          if (event.target === event.currentTarget) onClose?.()
        }}
      >
        <button
          type="button"
          className="cafe-lb-nav cafe-lb-prev"
          onClick={goPrev}
          disabled={atStart}
          aria-label="Previous photo"
          title="Previous (←)"
        >
          <ChevronLeft size={28} />
        </button>

        <div className="cafe-lb-figure-wrap">
          <AnimatePresence mode="wait">
            <motion.figure
              key={`${cafeName}-${current.id}-${activeIndex}`}
              className="cafe-lb-figure"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className={`cafe-lb-img-frame ${zoom > 1 ? 'is-zoomed' : ''}`}>
                <img
                  src={getCafePhotoUrl(current.id, 1600, 90)}
                  alt={`${cafeName} — ${current.title || current.category}`}
                  style={{ transform: `scale(${zoom})` }}
                  draggable={false}
                  onDoubleClick={() => setZoom(z => (z > 1 ? 1 : 1.75))}
                  onError={e => handleCafeImageError(e, current.title || cafeName, themeBg, accent)}
                />
              </div>
              <figcaption className="cafe-lb-caption">
                <div className="cafe-lb-caption-top">
                  <span className="cafe-lb-badge">{current.category || 'Gallery'}</span>
                  <strong>{current.title}</strong>
                </div>
                {current.caption && <p>{current.caption}</p>}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <button
          type="button"
          className="cafe-lb-nav cafe-lb-next"
          onClick={goNext}
          disabled={atEnd}
          aria-label="Next photo"
          title="Next (→)"
        >
          <ChevronRight size={28} />
        </button>
      </div>

      {/* Synchronized Thumbnail Strip */}
      <footer className="cafe-lb-footer">
        <div className="cafe-lb-thumbs" ref={thumbsRef} role="tablist" aria-label="Gallery thumbnails">
          {gallery.map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              data-thumb-index={idx}
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`View image ${idx + 1}: ${item.title || item.category}`}
              className={idx === activeIndex ? 'cafe-lb-thumb is-active' : 'cafe-lb-thumb'}
              onClick={() => setIndex(idx)}
            >
              <img
                src={getCafePhotoUrl(item.id, 240, 75)}
                alt=""
                loading="lazy"
                onError={e => handleCafeImageError(e, item.category || 'Photo', themeBg, accent)}
              />
              <span className="cafe-lb-thumb-idx">{idx + 1}</span>
            </button>
          ))}
        </div>
        <div className="cafe-lb-hint">
          Use ← / → keys or swipe to browse · Esc to close · Double-click to zoom
        </div>
      </footer>
    </div>
  )
}
