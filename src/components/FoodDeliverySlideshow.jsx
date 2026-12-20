import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/FoodDeliverySlideshow.css'

/**
 * Dedicated smooth horizontal photo slideshow for the Food Delivery section.
 * Uses a single GPU-accelerated flex track with uniform slide aspect ratio,
 * live mouse/touch pointer dragging, clickable navigation dots, Prev/Next
 * buttons, keyboard navigation, zoom, and fullscreen.
 */
export default function FoodDeliverySlideshow({
  gallery = [],
  initialIndex = 0,
  currentIndex: controlledIndex,
  onIndexChange,
  title = 'Menu Gallery',
  brand = '',
  accent = '#c8553d',
  themeBg = '#1c1917',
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
  const [dragOffsetPx, setDragOffsetPx] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const shellRef = useRef(null)
  const viewportRef = useRef(null)
  const pointerRef = useRef({ active: false, id: null, startX: 0, startY: 0, dx: 0, axisLocked: null })
  const savedScrollY = useRef(0)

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
      setDragOffsetPx(0)
    },
    [isControlled, loop, onIndexChange, total]
  )

  const goPrev = useCallback(() => setIndex(activeIndex - 1), [activeIndex, setIndex])
  const goNext = useCallback(() => setIndex(activeIndex + 1), [activeIndex, setIndex])

  // Preserve exact scroll position and lock background scroll while open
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

  // Keyboard navigation (ArrowLeft, ArrowRight, Escape, +, -)
  useEffect(() => {
    const onKey = event => {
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
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [goNext, goPrev, onClose])

  // Track native fullscreen changes
  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  // Unified pointer dragging (works for mouse drag & mobile touch swipe)
  const handlePointerDown = event => {
    if (zoom > 1 || total <= 1) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointerRef.current = {
      active: true,
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      axisLocked: null,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setIsDragging(true)
  }

  const handlePointerMove = event => {
    const p = pointerRef.current
    if (!p.active || p.id !== event.pointerId) return
    const dx = event.clientX - p.startX
    const dy = event.clientY - p.startY

    if (!p.axisLocked && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      p.axisLocked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
    }
    if (p.axisLocked !== 'x') return

    // Soft resistance when dragging past non-looping edges
    const atEdge = (!loop && activeIndex === 0 && dx > 0) || (!loop && activeIndex === total - 1 && dx < 0)
    const dampedDx = atEdge ? dx * 0.28 : dx
    p.dx = dampedDx
    setDragOffsetPx(dampedDx)
  }

  const finishDrag = event => {
    const p = pointerRef.current
    if (!p.active || (event.pointerId !== undefined && p.id !== event.pointerId)) return
    p.active = false
    setIsDragging(false)

    const width = viewportRef.current?.clientWidth || 600
    const threshold = Math.min(90, Math.max(45, width * 0.14))
    const dx = p.dx
    p.dx = 0
    p.axisLocked = null

    if (event.currentTarget?.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (dx <= -threshold) {
      goNext()
    } else if (dx >= threshold) {
      goPrev()
    } else {
      setDragOffsetPx(0)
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
      className="cafe-lightbox fd-ss-overlay"
      style={{ '--ss-accent': accent, '--ss-bg': themeBg }}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo slideshow`}
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      {/* Top Toolbar */}
      <header className="fd-ss-bar">
        <div className="fd-ss-meta">
          <span className="fd-ss-brand">{brand || title}</span>
          <span className="fd-ss-sep">·</span>
          <span className="fd-ss-title">{title}</span>
        </div>

        <div className="fd-ss-counter" aria-live="polite" aria-atomic="true">
          <strong>{activeIndex + 1}</strong>
          <span>/</span>
          <span>{total}</span>
        </div>

        <div className="fd-ss-controls">
          <button
            type="button"
            onClick={() => setZoom(z => Math.max(1, +(z - 0.25).toFixed(2)))}
            disabled={zoom <= 1}
            aria-label="Zoom out"
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(z => Math.min(2.5, +(z + 0.25).toFixed(2)))}
            disabled={zoom >= 2.5}
            aria-label="Zoom in"
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            aria-label="Reset zoom"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={15} />}
          </button>
          <button
            type="button"
            className="fd-ss-close"
            onClick={onClose}
            aria-label="Close photo slideshow"
          >
            <X size={19} />
          </button>
        </div>
      </header>

      {/* Main Horizontal Sliding Stage */}
      <div
        className="fd-ss-stage"
        onMouseDown={event => {
          if (event.target === event.currentTarget) onClose?.()
        }}
      >
        <button
          type="button"
          className="fd-ss-arrow fd-ss-prev"
          onClick={goPrev}
          disabled={atStart}
          aria-label="Previous photo"
        >
          <ChevronLeft size={26} />
        </button>

        <div className="fd-ss-center">
          <div
            ref={viewportRef}
            className={`fd-ss-viewport ${isDragging ? 'is-dragging' : ''} ${zoom > 1 ? 'is-zoomed' : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <div
              className="fd-ss-track"
              style={{
                transform: `translate3d(calc(${-activeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
                transition: isDragging ? 'none' : 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {gallery.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="fd-ss-slide" aria-hidden={idx !== activeIndex}>
                  <img
                    src={getCafePhotoUrl(item.id, 1400, 88)}
                    alt={`${title} — ${item.title || item.category}`}
                    draggable={false}
                    style={{
                      transform: idx === activeIndex ? `scale(${zoom})` : 'scale(1)',
                    }}
                    onDoubleClick={() => setZoom(z => (z > 1 ? 1 : 1.75))}
                    onError={e => handleCafeImageError(e, item.title || title, themeBg, accent)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Caption for Active Slide */}
          <div className="fd-ss-caption" aria-live="polite">
            <div className="fd-ss-caption-top">
              <span className="fd-ss-badge">{current.category || 'Menu'}</span>
              <strong>{current.title}</strong>
            </div>
            {current.caption && <p>{current.caption}</p>}
          </div>
        </div>

        <button
          type="button"
          className="fd-ss-arrow fd-ss-next"
          onClick={goNext}
          disabled={atEnd}
          aria-label="Next photo"
        >
          <ChevronRight size={26} />
        </button>
      </div>

      {/* Navigation Dots Footer */}
      <footer className="fd-ss-footer">
        <div className="fd-ss-dots" role="tablist" aria-label="Slide navigation dots">
          {gallery.map((item, idx) => (
            <button
              key={`dot-${item.id}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-current={idx === activeIndex ? 'true' : undefined}
              aria-label={`Go to photo ${idx + 1}: ${item.title || item.category}`}
              className={`fd-ss-dot ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => setIndex(idx)}
            />
          ))}
        </div>
        <div className="fd-ss-hint">
          Drag or swipe to slide · Click dots or use ← / → keys · Esc to close
        </div>
      </footer>
    </div>
  )
}
