import { useMemo, useState } from 'react'
import { Compass, Expand, Hotel, Info, MapPin, Navigation } from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/DestinationMap.css'

/**
 * Interactive Destination Map showcasing the property at center and clickable
 * nearby attractions/landmarks surrounding it. Clearly labeled as an
 * illustrative schematic frontend map (not live GPS routing).
 */
export default function DestinationMap({ design, destination, onOpenLightbox, activeAttractionId, onSelectAttraction }) {
  const [filter, setFilter] = useState('All')

  const hqMarker = useMemo(() => ({
    id: 'hq',
    kind: 'property',
    name: design.brand,
    category: design.name,
    distance: 'Your Stay (0 km)',
    travel: design.locationShort,
    x: 50,
    y: 48,
    image: design.gallery[0].id,
    desc: design.tagline,
  }), [design])

  const allMarkers = useMemo(() => [
    hqMarker,
    ...destination.attractions.map(a => ({ ...a, kind: 'attraction' })),
  ], [destination.attractions, hqMarker])

  const visibleMarkers = useMemo(() => {
    if (filter === 'All') return allMarkers
    if (filter === 'Property') return [hqMarker]
    return allMarkers.filter(m => m.kind === 'attraction')
  }, [allMarkers, filter, hqMarker])

  const currentMarker = useMemo(() => {
    if (activeAttractionId) {
      return allMarkers.find(m => m.id === activeAttractionId) || hqMarker
    }
    return destination.attractions[0] || hqMarker
  }, [activeAttractionId, allMarkers, destination.attractions, hqMarker])

  const handlePick = marker => {
    onSelectAttraction?.(marker.id)
  }

  return (
    <div className="dmap-wrap">
      <div className="dmap-toolbar">
        <div className="dmap-title">
          <Compass size={15} />
          <span>Interactive Destination Map · {design.locationShort}</span>
        </div>
        <div className="dmap-filters" role="tablist" aria-label="Filter map markers">
          {['All', 'Attractions', 'Property'].map(f => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className={filter === f ? 'is-active' : ''}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="dmap-grid">
        {/* Schematic Topographic / Coastal / City Canvas */}
        <div className={`dmap-canvas dmap-terrain-${destination.terrain}`} role="region" aria-label={`${design.brand} surrounding destination map`}>
          {/* Decorative route lines connecting property HQ to each visible attraction */}
          <svg className="dmap-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <pattern id={`grid-${design.id}`} width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeOpacity="0.09" strokeWidth="0.35" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill={`url(#grid-${design.id})`} />
            <circle cx="50" cy="48" r="24" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeDasharray="1.5 1.5" strokeWidth="0.4" />
            <circle cx="50" cy="48" r="39" fill="none" stroke="currentColor" strokeOpacity="0.09" strokeDasharray="2 2" strokeWidth="0.35" />
            {destination.attractions.map(a => (
              <line
                key={a.id}
                x1="50"
                y1="48"
                x2={a.x}
                y2={a.y}
                stroke="currentColor"
                strokeOpacity={currentMarker.id === a.id ? '0.68' : '0.24'}
                strokeWidth={currentMarker.id === a.id ? '0.7' : '0.4'}
                strokeDasharray="1.4 1.2"
              />
            ))}
          </svg>

          {/* Clickable Markers */}
          {visibleMarkers.map((marker, i) => {
            const isActive = currentMarker.id === marker.id
            const isHQ = marker.kind === 'property'
            return (
              <button
                key={marker.id}
                type="button"
                className={`dmap-pin ${isHQ ? 'is-hq' : ''} ${isActive ? 'is-active' : ''}`}
                style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                onClick={() => handlePick(marker)}
                aria-label={`Select ${marker.name} (${marker.category})`}
              >
                <span className="dmap-pin-dot">
                  {isHQ ? <Hotel size={13} /> : <MapPin size={12} />}
                </span>
                <span className="dmap-pin-label">
                  {isHQ ? design.brand : `${i}. ${marker.name}`}
                </span>
              </button>
            )
          })}

          <div className="dmap-compass">N ↑</div>
          <div className="dmap-legend">
            <Info size={11} />
            <span>{destination.mapNote}</span>
          </div>
        </div>

        {/* Selected Marker Info Panel */}
        <aside className="dmap-panel">
          <div className="dmap-panel-img">
            <img
              src={getCafePhotoUrl(currentMarker.image, 760, 82)}
              alt={currentMarker.name}
              onError={e => handleCafeImageError(e, currentMarker.name)}
            />
            <span className="dmap-panel-cat">{currentMarker.category}</span>
            {currentMarker.kind === 'property' && (
              <button
                type="button"
                className="dmap-panel-zoom"
                onClick={() => onOpenLightbox?.(design, 0)}
                aria-label="Open property photo in lightbox"
              >
                <Expand size={12} /> Gallery
              </button>
            )}
          </div>

          <div className="dmap-panel-body">
            <span className="hwv-kicker">
              {currentMarker.kind === 'property' ? 'YOUR PROPERTY' : 'NEARBY ATTRACTION'}
            </span>
            <h3>{currentMarker.name}</h3>
            <p>{currentMarker.desc}</p>

            <div className="dmap-panel-meta">
              <div>
                <MapPin size={13} />
                <span><strong>Distance:</strong> {currentMarker.distance}</span>
              </div>
              <div>
                <Navigation size={13} />
                <span><strong>Access:</strong> {currentMarker.travel}</span>
              </div>
            </div>

            <div className="dmap-quick-list">
              {allMarkers.map(m => (
                <button
                  key={m.id}
                  type="button"
                  className={currentMarker.id === m.id ? 'is-active' : ''}
                  onClick={() => handlePick(m)}
                >
                  {m.kind === 'property' ? design.brand : m.name}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
