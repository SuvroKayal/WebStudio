import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'

/**
 * Independent inline image slider rendered strictly inside a single
 * Food Delivery food card's image area (.fds-prod-img).
 * - Own isolated slide state (never affects any other card)
 * - Previous / Next buttons (hover on desktop, always accessible on mobile/touch)
 * - Small bottom-center navigation dots
 * - Smooth horizontal sliding track + touch/mouse swipe support
 */
export default function FoodCardImageSlider({ images = [], badge, eta, label }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragOffsetPx, setDragOffsetPx] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const viewportRef = useRef(null)
  const pointerRef = useRef({ active: false, id: null, startX: 0, startY: 0, dx: 0, axisLocked: null })

  const total = images.length
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0

  const goTo = next => {
    if (total <= 1) return
    const resolved = ((next % total) + total) % total
    setActiveIndex(resolved)
    setDragOffsetPx(0)
  }

  const goPrev = event => {
    event.stopPropagation()
    goTo(safeIndex - 1)
  }

  const goNext = event => {
    event.stopPropagation()
    goTo(safeIndex + 1)
  }

  const handleDotClick = (event, idx) => {
    event.stopPropagation()
    goTo(idx)
  }

  const handlePointerDown = event => {
    if (total <= 1) return
    if (event.target.closest('button')) return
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

    p.dx = dx
    setDragOffsetPx(dx)
  }

  const finishDrag = event => {
    const p = pointerRef.current
    if (!p.active || (event.pointerId !== undefined && p.id !== event.pointerId)) return

    p.active = false
    setIsDragging(false)

    const width = viewportRef.current?.clientWidth || 280
    const threshold = Math.max(36, Math.min(72, width * 0.16))
    const dx = p.dx
    p.dx = 0
    p.axisLocked = null

    if (event.currentTarget?.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (dx <= -threshold) {
      goTo(safeIndex + 1)
    } else if (dx >= threshold) {
      goTo(safeIndex - 1)
    } else {
      setDragOffsetPx(0)
    }
  }

  if (total === 0) return null

  return (
    <div
      ref={viewportRef}
      className={`fds-prod-img fds-card-slider ${isDragging ? 'is-dragging' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} photos`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      {/* Horizontal Sliding Track */}
      <div
        className="fds-card-track"
        style={{
          transform: `translate3d(calc(${-safeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
          transition: isDragging ? 'none' : 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {images.map((img, idx) => (
          <div key={`${img.id}-${idx}`} className="fds-card-slide" aria-hidden={idx !== safeIndex}>
            <img
              src={getCafePhotoUrl(img.id, 620, 80)}
              alt={img.alt}
              loading="lazy"
              draggable={false}
              onError={e => handleCafeImageError(e, label)}
            />
          </div>
        ))}
      </div>

      {/* Existing Card Badges (unchanged position/design) */}
      {badge && <span className="fds-badge">{badge}</span>}
      {eta && <span className="fds-eta-tag"><Clock size={10} /> {eta}</span>}

      {/* Independent Per-Card Controls */}
      {total > 1 && (
        <>
          <button
            type="button"
            className="fds-card-arrow fds-card-prev"
            onClick={goPrev}
            aria-label={`Previous photo of ${label}`}
          >
            <ChevronLeft size={15} />
          </button>

          <button
            type="button"
            className="fds-card-arrow fds-card-next"
            onClick={goNext}
            aria-label={`Next photo of ${label}`}
          >
            <ChevronRight size={15} />
          </button>

          <div className="fds-card-dots" role="tablist" aria-label={`${label} photo selector`}>
            {images.map((img, idx) => (
              <button
                key={`dot-${img.id}-${idx}`}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-current={idx === safeIndex ? 'true' : undefined}
                aria-label={`Show photo ${idx + 1} of ${total}`}
                className={`fds-card-dot ${idx === safeIndex ? 'is-active' : ''}`}
                onClick={event => handleDotClick(event, idx)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
