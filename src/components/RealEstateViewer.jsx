import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Bath, BedDouble, Calendar, Check, ChevronLeft, ChevronRight, Compass, Heart,
  Mail, MapPin, Maximize, Maximize2, Menu, Minimize2, Phone, RotateCcw, Search,
  Send, ShieldAlert, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { detailGalleryPool } from '../data/realEstatePortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/RealEstateThemes.css'

export default function RealEstateViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Search & filter state
  const [locationQuery, setLocationQuery] = useState('')
  const [txFilter, setTxFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [bhkFilter, setBhkFilter] = useState('All')
  const [priceCap, setPriceCap] = useState('all')
  const [minArea, setMinArea] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [showSavedOnly, setShowSavedOnly] = useState(false)

  // Favourites (local React state)
  const [savedIds, setSavedIds] = useState(() => [design.properties[0]?.id].filter(Boolean))

  // Interactive demo map marker selection
  const [activeMapId, setActiveMapId] = useState(design.properties[0]?.id || null)

  // Property detail modal + multi-image gallery
  const [detailProp, setDetailProp] = useState(null)
  const [galleryIdx, setGalleryIdx] = useState(0)

  // Forms (demo only — clearly labeled)
  const [visitForm, setVisitForm] = useState({
    name: '',
    phone: '',
    property: design.properties[0]?.title || '',
    date: '2026-12-28',
    slot: '11:00 AM',
  })
  const [visitConfirm, setVisitConfirm] = useState(null)

  const [enquiryForm, setEnquiryForm] = useState({ name: '', email: '', message: '' })
  const [enquiryConfirm, setEnquiryConfirm] = useState(null)

  const [sellForm, setSellForm] = useState({ owner: '', propType: '3 BHK Flat', location: '', area: '', expectedPrice: '' })
  const [sellConfirm, setSellConfirm] = useState(null)

  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const shellRef = useRef(null)
  const scrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const swipeRef = useRef({ x: null, y: null })

  const showToast = useCallback(msg => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }, [])

  const goPage = useCallback(idx => {
    const total = design.pages.length
    setPageIdx(((idx % total) + total) % total)
    setMobileNavOpen(false)
  }, [design.pages.length])

  const goToMode = useCallback(mode => {
    const idx = design.pages.findIndex(p => p.mode === mode)
    if (idx >= 0) { goPage(idx); return }
    const listIdx = design.pages.findIndex(p => p.mode === 'listings' || p.mode === 'buy' || p.mode === 'rent')
    goPage(listIdx >= 0 ? listIdx : 0)
  }, [design.pages, goPage])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    const activeThumb = thumbsRef.current?.querySelector(`[data-slide-idx="${pageIdx}"]`)
    activeThumb?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIdx])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (detailProp) { setDetailProp(null); return }
        onClose()
      } else if (!detailProp && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowRight') goPage(pageIdx + 1)
        else if (e.key === 'ArrowLeft') goPage(pageIdx - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailProp, goPage, onClose, pageIdx])

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await shellRef.current?.requestFullscreen?.()
      else await document.exitFullscreen?.()
    } catch {
      showToast('Fullscreen unavailable in this browser.')
    }
  }

  const onTouchStart = e => {
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeRef.current.x === null || detailProp) return
    const dx = e.changedTouches[0].clientX - swipeRef.current.x
    const dy = e.changedTouches[0].clientY - swipeRef.current.y
    swipeRef.current = { x: null, y: null }
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goPage(dx < 0 ? pageIdx + 1 : pageIdx - 1)
    }
  }

  const toggleFav = id => {
    setSavedIds(prev => {
      const exists = prev.includes(id)
      showToast(exists ? 'Removed from saved properties' : 'Saved to favourites (demo)')
      return exists ? prev.filter(x => x !== id) : [...prev, id]
    })
  }

  const openDetails = prop => {
    setDetailProp(prop)
    setGalleryIdx(0)
    setVisitForm(v => ({ ...v, property: prop.title }))
  }

  const detailGallery = useMemo(() => {
    if (!detailProp) return []
    const offset = Math.abs(detailProp.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0))
    const extra1 = detailGalleryPool[offset % detailGalleryPool.length]
    const extra2 = detailGalleryPool[(offset + 3) % detailGalleryPool.length]
    return [
      { id: detailProp.image, label: 'Exterior / Main View' },
      { id: extra1, label: 'Interior View (Demo)' },
      { id: extra2, label: 'Living Suite (Demo)' },
    ]
  }, [detailProp])

  const propTypes = useMemo(() => ['All', ...new Set(design.properties.map(p => p.type))], [design.properties])

  const currentPage = design.pages[pageIdx]

  const filteredProps = useMemo(() => {
    let list = [...design.properties]
    if (currentPage.mode === 'buy') list = list.filter(p => p.txType === 'Buy')
    else if (currentPage.mode === 'rent') list = list.filter(p => p.txType === 'Rent')
    else if (currentPage.mode === 'featured') list = list.filter(p => p.featured)

    if (txFilter !== 'All' && currentPage.mode !== 'buy' && currentPage.mode !== 'rent') {
      list = list.filter(p => p.txType === txFilter)
    }
    if (typeFilter !== 'All') list = list.filter(p => p.type === typeFilter)
    if (bhkFilter !== 'All') {
      const n = Number(bhkFilter)
      list = list.filter(p => (n === 4 ? p.bedrooms >= 4 : p.bedrooms === n))
    }
    if (minArea !== 'all') {
      list = list.filter(p => p.areaSqFt >= Number(minArea))
    }
    if (priceCap !== 'all') {
      const cap = Number(priceCap)
      list = list.filter(p => p.price <= cap)
    }
    if (showSavedOnly) {
      list = list.filter(p => savedIds.includes(p.id))
    }
    if (locationQuery.trim()) {
      const q = locationQuery.trim().toLowerCase()
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    else if (sortBy === 'area-desc') list.sort((a, b) => b.areaSqFt - a.areaSqFt)
    else list.sort((a, b) => Number(b.featured) - Number(a.featured))
    return list
  }, [bhkFilter, currentPage.mode, design.properties, locationQuery, minArea, priceCap, savedIds, showSavedOnly, sortBy, txFilter, typeFilter])

  const resetFilters = () => {
    setLocationQuery('')
    setTxFilter('All')
    setTypeFilter('All')
    setBhkFilter('All')
    setPriceCap('all')
    setMinArea('all')
    setSortBy('featured')
    setShowSavedOnly(false)
  }

  const formatPropPrice = prop => prop.txType === 'Rent' ? `${formatINR(prop.price)} / mo` : formatINR(prop.price)
  const activeMapProp = design.properties.find(p => p.id === activeMapId) || design.properties[0]

  const renderPropertyCard = prop => {
    const isSaved = savedIds.includes(prop.id)
    return (
      <article className="rev-card" key={prop.id}>
        <div className="rev-card-media" onClick={() => openDetails(prop)}>
          <img src={getCafePhotoUrl(prop.image, 620, 82)} alt={prop.title} loading="lazy" onError={e => handleCafeImageError(e, prop.title)} />
          <div className="rev-card-badges">
            <span className="tx">{prop.txType}</span>
            <span>{prop.badge}</span>
          </div>
          <button
            type="button"
            className={`rev-fav-btn ${isSaved ? 'saved' : ''}`}
            onClick={e => { e.stopPropagation(); toggleFav(prop.id) }}
            aria-label={isSaved ? `Remove ${prop.title} from favourites` : `Save ${prop.title}`}
          >
            <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="rev-card-body">
          <span className="rev-card-type">{prop.type}</span>
          <h3>{prop.title}</h3>
          <span className="rev-card-loc"><MapPin size={12} /> {prop.location}</span>

          <div className="rev-card-specs">
            <span><Maximize size={12} /> {prop.areaSqFt.toLocaleString('en-IN')} sq. ft.</span>
            {prop.bedrooms > 0 && <span><BedDouble size={12} /> {prop.bedrooms} Bed</span>}
            {prop.bathrooms > 0 && <span><Bath size={12} /> {prop.bathrooms} Bath</span>}
          </div>

          <div className="rev-card-amenities">
            {prop.amenities.slice(0, 3).map(a => <i key={a}>{a}</i>)}
          </div>

          <p className="rev-card-desc">{prop.desc}</p>

          <div className="rev-card-foot">
            <div className="rev-price">
              <strong>{formatPropPrice(prop)}</strong>
              <small>Demo sample price</small>
            </div>
            <button type="button" className="rev-btn primary" onClick={() => openDetails(prop)}>
              View Details
            </button>
          </div>
        </div>
      </article>
    )
  }

  const renderHero = () => {
    const p0 = design.properties[0]
    const p1 = design.properties[1]
    const p2 = design.properties[2]

    if (design.heroStyle === 'full-estate') {
      return (
        <section className="rev-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="rev-hero-scrim" />
          <div className="rev-hero-full-copy">
            <span className="rev-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p>{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="rev-btn primary" onClick={() => goToMode('listings')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="rev-btn light" onClick={() => goToMode('visit')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }
    if (design.heroStyle === 'mosaic-split') {
      return (
        <section className="rev-hero-mosaic">
          <div>
            <span className="rev-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p className="rev-sub">{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              <button type="button" className="rev-btn primary" onClick={() => goToMode('listings')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="rev-btn" onClick={() => goToMode('visit')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="rev-mosaic-grid">
            <img className="m-a" src={getCafePhotoUrl(p0.image, 760, 82)} alt={p0.title} onClick={() => openDetails(p0)} onError={e => handleCafeImageError(e, p0.title)} />
            <img src={getCafePhotoUrl(p1.image, 520, 80)} alt={p1.title} onClick={() => openDetails(p1)} onError={e => handleCafeImageError(e, p1.title)} />
            <img src={getCafePhotoUrl(p2.image, 520, 80)} alt={p2.title} onClick={() => openDetails(p2)} onError={e => handleCafeImageError(e, p2.title)} />
          </div>
        </section>
      )
    }
    return (
      <section className="rev-hero-split">
        <div>
          <span className="rev-eyebrow">{design.hero.eyebrow}</span>
          <h1>{design.hero.headline.replace('\n', ' ')}</h1>
          <p>{design.hero.subcopy}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="rev-btn primary" onClick={() => goToMode('listings')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="rev-btn" onClick={() => goToMode('map')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className={`rev-hero-split-img ${design.heroStyle === 'arch-editorial' ? 'arch' : ''}`}>
          <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.title} onError={e => handleCafeImageError(e, p0.title)} />
          <span>{p0.title} · {formatPropPrice(p0)}</span>
        </div>
      </section>
    )
  }

  const renderSearchBar = () => (
    <div className="rev-search-panel" role="search">
      <div className="rev-input-wrap">
        <Search size={14} />
        <input
          type="text"
          value={locationQuery}
          onChange={e => setLocationQuery(e.target.value)}
          placeholder="Search city, area, or property title..."
        />
      </div>
      <select className="rev-select" value={txFilter} onChange={e => setTxFilter(e.target.value)} aria-label="Buy or Rent filter">
        <option value="All">Buy & Rent</option>
        <option value="Buy">Buy Only</option>
        <option value="Rent">Rent Only</option>
      </select>
      <select className="rev-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} aria-label="Property type filter">
        {propTypes.map(t => <option key={t} value={t}>{t === 'All' ? 'All Types' : t}</option>)}
      </select>
      <select className="rev-select" value={bhkFilter} onChange={e => setBhkFilter(e.target.value)} aria-label="Bedroom filter">
        <option value="All">Any BHK</option>
        <option value="1">1 Bed / Studio</option>
        <option value="2">2 Bedrooms</option>
        <option value="3">3 Bedrooms</option>
        <option value="4">4+ Bedrooms</option>
      </select>
      <select className="rev-select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort listings">
        <option value="featured">Featured First</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="area-desc">Area: Largest First</option>
      </select>
      <button type="button" className="rev-btn" onClick={resetFilters}>Reset</button>
    </div>
  )

  const renderMapSection = () => (
    <section>
      <div className="rev-section-head" style={{ marginBottom: 14 }}>
        <div>
          <span className="rev-eyebrow"><Compass size={12} /> SCHEMATIC DEMO LOCATION MAP</span>
          <h2 className="rev-h2">Explore Sample Property Locations</h2>
          <p className="rev-sub">Schematic visualization only — markers do not represent real geographic coordinates, exact distances, or verified travel times.</p>
        </div>
      </div>
      <div className="rev-map-wrap">
        <div className="rev-map-board" role="region" aria-label="Schematic demo property map">
          <div className="rev-map-banner"><ShieldAlert size={12} /> Demo Map — Fictional Locations</div>
          <span className="rev-map-road" style={{ left: '10%', right: '10%', top: '48%', height: 6, borderRadius: 4 }} />
          <span className="rev-map-road" style={{ top: '12%', bottom: '12%', left: '50%', width: 6, borderRadius: 4 }} />
          <span className="rev-map-zone" style={{ left: '12%', top: '20%' }}>North Sector (Demo)</span>
          <span className="rev-map-zone" style={{ right: '10%', top: '20%' }}>East Ridge (Demo)</span>
          <span className="rev-map-zone" style={{ left: '12%', bottom: '12%' }}>South Belt (Demo)</span>
          <span className="rev-map-zone" style={{ right: '10%', bottom: '12%' }}>West Enclave (Demo)</span>

          {design.properties.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={`rev-marker ${activeMapProp?.id === p.id ? 'on' : ''}`}
              style={{ left: `${p.mapX}%`, top: `${p.mapY}%` }}
              onClick={() => setActiveMapId(p.id)}
              title={`${p.title} (Demo Marker)`}
            >
              <MapPin size={10} /> {i + 1} · {p.city}
            </button>
          ))}
        </div>

        {activeMapProp && (
          <div className="rev-map-panel">
            <img src={getCafePhotoUrl(activeMapProp.image, 620, 80)} alt={activeMapProp.title} onError={e => handleCafeImageError(e, activeMapProp.title)} />
            <div className="rev-map-panel-body">
              <span className="rev-card-type">{activeMapProp.type} · {activeMapProp.txType}</span>
              <h3>{activeMapProp.title}</h3>
              <span className="rev-card-loc"><MapPin size={12} /> {activeMapProp.location}</span>
              <p>{activeMapProp.desc}</p>
              <strong style={{ fontSize: 18 }}>{formatPropPrice(activeMapProp)}</strong>
              <span style={{ fontSize: 11.5, color: 'var(--re-muted)' }}>{activeMapProp.areaSqFt.toLocaleString('en-IN')} sq. ft. (Sample demo location)</span>
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button type="button" className="rev-btn primary" onClick={() => openDetails(activeMapProp)}>View Details</button>
                <button type="button" className="rev-btn" onClick={() => goToMode('visit')}>Schedule Visit</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )

  const renderPageContent = () => {
    const mode = currentPage.mode

    if (mode === 'home') {
      return (
        <>
          {renderHero()}
          {renderSearchBar()}
          <section>
            <div className="rev-section-head" style={{ marginBottom: 14 }}>
              <div>
                <span className="rev-eyebrow">CURATED DEMO PORTFOLIO</span>
                <h2 className="rev-h2">{design.shelfTitle}</h2>
              </div>
              <button type="button" className="rev-btn" onClick={() => goToMode('listings')}>See All ({design.properties.length})</button>
            </div>
            <div className="rev-grid">
              {filteredProps.slice(0, 6).map(renderPropertyCard)}
            </div>
          </section>
          {renderMapSection()}
        </>
      )
    }

    if (mode === 'listings' || mode === 'buy' || mode === 'rent' || mode === 'featured') {
      const headingMap = {
        listings: 'All Property Listings',
        buy: 'Properties for Sale (Buy)',
        rent: 'Properties for Rent / Lease',
        featured: 'Featured Signature Collection',
      }
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="rev-section-head">
            <div>
              <span className="rev-eyebrow">{design.brand} · DEMO DISCOVERY</span>
              <h2 className="rev-h2">{headingMap[mode]}</h2>
              <p className="rev-sub">Showing {filteredProps.length} fictional sample listing(s). All prices formatted in Indian Rupees (₹).</p>
            </div>
            <button
              type="button"
              className={`rev-btn ${showSavedOnly ? 'primary' : ''}`}
              onClick={() => setShowSavedOnly(v => !v)}
            >
              <Heart size={13} fill={showSavedOnly ? 'currentColor' : 'none'} /> Saved ({savedIds.length})
            </button>
          </div>
          {renderSearchBar()}
          <div className="rev-chips">
            <select className="rev-select" value={priceCap} onChange={e => setPriceCap(e.target.value)} aria-label="Price range filter">
              <option value="all">Any Price (₹)</option>
              <option value="100000">Up to ₹1,00,000</option>
              <option value="10000000">Up to ₹1 Cr</option>
              <option value="40000000">Up to ₹4 Cr</option>
              <option value="100000000">Up to ₹10 Cr</option>
            </select>
            <select className="rev-select" value={minArea} onChange={e => setMinArea(e.target.value)} aria-label="Minimum area filter">
              <option value="all">Any Area (sq. ft.)</option>
              <option value="1000">1,000+ sq. ft.</option>
              <option value="2000">2,000+ sq. ft.</option>
              <option value="3500">3,500+ sq. ft.</option>
            </select>
          </div>
          {filteredProps.length === 0 ? (
            <div className="rev-panel" style={{ alignItems: 'center', textAlign: 'center', padding: 36 }}>
              <h3>No demo properties match your filters</h3>
              <p className="rev-sub">Try clearing the location search or switching price/area limits.</p>
              <button type="button" className="rev-btn primary" onClick={resetFilters}>Reset All Filters</button>
            </div>
          ) : (
            <div className="rev-grid">{filteredProps.map(renderPropertyCard)}</div>
          )}
        </section>
      )
    }

    if (mode === 'map') return renderMapSection()

    if (mode === 'neighbourhood') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="rev-eyebrow">NEIGHBOURHOOD & AREA GUIDE · DEMO</span>
            <h2 className="rev-h2">Featured Enclaves & Districts</h2>
            <p className="rev-sub">Qualitative overview of fictional demo enclaves. No real distances or commute durations are asserted.</p>
          </div>
          <div className="rev-three-col">
            {design.neighbourhoods.map(n => (
              <div className="rev-panel" key={n.name}>
                <span className="rev-eyebrow"><MapPin size={11} /> DEMO ENCLAVE</span>
                <h3>{n.name}</h3>
                <p className="rev-sub" style={{ margin: 0 }}>{n.summary}</p>
              </div>
            ))}
          </div>
          {renderMapSection()}
        </section>
      )
    }

    if (mode === 'agents') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="rev-eyebrow">ADVISORY DESK · FICTIONAL TEAM</span>
            <h2 className="rev-h2">Meet Our Property Advisors</h2>
          </div>
          <div className="rev-three-col">
            {design.agents.map(a => (
              <div className="rev-agent-card" key={a.name}>
                <div className="rev-agent-top">
                  <div className="rev-agent-avatar">{a.initials}</div>
                  <div>
                    <strong style={{ display: 'block', fontSize: 15 }}>{a.name}</strong>
                    <span style={{ fontSize: 11.5, color: 'var(--re-muted)' }}>{a.role}</span>
                  </div>
                </div>
                <span className="rev-card-type">Focus: {a.focus}</span>
                <span className="rev-card-loc"><Phone size={12} /> {a.phone} (demo)</span>
                <button type="button" className="rev-btn primary" onClick={() => { showToast(`Opening demo enquiry for ${a.name}`); goToMode('contact') }}>
                  Contact Advisor
                </button>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'sell') {
      return (
        <section className="rev-two-col">
          <div className="rev-panel">
            <span className="rev-eyebrow">LIST YOUR PROPERTY · DEMO</span>
            <h2 className="rev-h2">Submit a Sample Listing</h2>
            <p className="rev-sub">This frontend form simulates a seller onboarding request. No listing is published publicly.</p>
            <div className="rev-disclaimer">Demo only: fictional submission flow — no ownership verification or real listing occurs.</div>
          </div>
          <div className="rev-panel">
            {sellConfirm ? (
              <div className="rev-confirm">
                <strong><Check size={15} /> Demo Listing Request Logged ({sellConfirm})</strong>
                <div>Thank you, {sellForm.owner || 'Owner'}. Sample property ({sellForm.propType} in {sellForm.location || 'Demo Area'}) recorded in local preview state.</div>
                <button type="button" className="rev-btn" style={{ marginTop: 10 }} onClick={() => setSellConfirm(null)}>Submit Another</button>
              </div>
            ) : (
              <form className="rev-form" onSubmit={e => { e.preventDefault(); setSellConfirm(`#RE-SELL-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo sell request submitted') }}>
                <div className="rev-form-row">
                  <div className="rev-field"><label>Owner Name</label><input required value={sellForm.owner} onChange={e => setSellForm(v => ({ ...v, owner: e.target.value }))} placeholder="Your name" /></div>
                  <div className="rev-field"><label>Property Type</label><select value={sellForm.propType} onChange={e => setSellForm(v => ({ ...v, propType: e.target.value }))}><option>2 BHK Apartment</option><option>3 BHK Flat</option><option>Independent House</option><option>Commercial Office</option><option>Residential Plot</option></select></div>
                </div>
                <div className="rev-field"><label>Demo Location / City</label><input required value={sellForm.location} onChange={e => setSellForm(v => ({ ...v, location: e.target.value }))} placeholder="e.g., Indiranagar (Demo), Bengaluru" /></div>
                <div className="rev-form-row">
                  <div className="rev-field"><label>Area (sq. ft.)</label><input value={sellForm.area} onChange={e => setSellForm(v => ({ ...v, area: e.target.value }))} placeholder="e.g., 1650" /></div>
                  <div className="rev-field"><label>Expected Price (₹)</label><input value={sellForm.expectedPrice} onChange={e => setSellForm(v => ({ ...v, expectedPrice: e.target.value }))} placeholder="e.g., 14500000" /></div>
                </div>
                <button type="submit" className="rev-btn primary"><Send size={13} /> Submit Demo Listing</button>
              </form>
            )}
          </div>
        </section>
      )
    }

    if (mode === 'visit') {
      return (
        <section className="rev-two-col">
          <div className="rev-panel">
            <span className="rev-eyebrow"><Calendar size={12} /> PRIVATE TOUR DEMO</span>
            <h2 className="rev-h2">Schedule a Property Visit</h2>
            <p className="rev-sub">Pick a sample property, preferred date, and time slot to preview the scheduling confirmation state.</p>
            <div className="rev-disclaimer">Demo notice: no real appointment is booked or transmitted to an external server.</div>
          </div>
          <div className="rev-panel">
            {visitConfirm ? (
              <div className="rev-confirm">
                <strong><Check size={15} /> Visit Request Confirmed (Demo · {visitConfirm})</strong>
                <div>Property: {visitForm.property}<br />Date: {visitForm.date} at {visitForm.slot}<br />Visitor: {visitForm.name}</div>
                <button type="button" className="rev-btn" style={{ marginTop: 10 }} onClick={() => setVisitConfirm(null)}>Book Another Demo</button>
              </div>
            ) : (
              <form className="rev-form" onSubmit={e => { e.preventDefault(); setVisitConfirm(`#VT-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo visit scheduled!') }}>
                <div className="rev-field">
                  <label>Select Property</label>
                  <select value={visitForm.property} onChange={e => setVisitForm(v => ({ ...v, property: e.target.value }))}>
                    {design.properties.map(p => <option key={p.id} value={p.title}>{p.title} ({p.city})</option>)}
                  </select>
                </div>
                <div className="rev-form-row">
                  <div className="rev-field"><label>Full Name</label><input required value={visitForm.name} onChange={e => setVisitForm(v => ({ ...v, name: e.target.value }))} placeholder="Your name" /></div>
                  <div className="rev-field"><label>Phone Number</label><input required value={visitForm.phone} onChange={e => setVisitForm(v => ({ ...v, phone: e.target.value }))} placeholder="+91 98XXX XXXXX" /></div>
                </div>
                <div className="rev-form-row">
                  <div className="rev-field"><label>Preferred Date</label><input type="date" value={visitForm.date} onChange={e => setVisitForm(v => ({ ...v, date: e.target.value }))} /></div>
                  <div className="rev-field"><label>Time Slot</label><select value={visitForm.slot} onChange={e => setVisitForm(v => ({ ...v, slot: e.target.value }))}><option>10:00 AM</option><option>11:00 AM</option><option>2:30 PM</option><option>5:00 PM</option></select></div>
                </div>
                <button type="submit" className="rev-btn primary"><Calendar size={13} /> Confirm Demo Visit</button>
              </form>
            )}
          </div>
        </section>
      )
    }

    if (mode === 'about') {
      return (
        <section className="rev-two-col">
          <div className="rev-panel">
            <span className="rev-eyebrow">ABOUT {design.brand}</span>
            <h2 className="rev-h2">{design.about.title}</h2>
            <p className="rev-sub">{design.about.body}</p>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: 'var(--re-ink)', fontSize: 13.5, lineHeight: 1.9 }}>
              {design.about.highlights.map(h => <li key={h}>{h}</li>)}
            </ul>
          </div>
          <div className="rev-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <img src={getCafePhotoUrl(design.properties[0].image, 840, 82)} alt={design.brand} style={{ width: '100%', height: '100%', minHeight: 280, objectFit: 'cover' }} onError={e => handleCafeImageError(e, design.brand)} />
          </div>
        </section>
      )
    }

    // contact / enquiry default
    return (
      <section className="rev-two-col">
        <div className="rev-panel">
          <span className="rev-eyebrow">CONTACT & ENQUIRY · DEMO</span>
          <h2 className="rev-h2">Connect with {design.brand}</h2>
          <p className="rev-sub">Demo office details and enquiry form illustrating frontend confirmation feedback.</p>
          <div style={{ display: 'grid', gap: 10, fontSize: 13 }}>
            <span className="rev-card-loc"><MapPin size={14} /> {design.contact.address}</span>
            <span className="rev-card-loc"><Phone size={14} /> {design.contact.phone}</span>
            <span className="rev-card-loc"><Mail size={14} /> {design.contact.email}</span>
          </div>
          <div className="rev-disclaimer">{design.contact.hours} · Fictional demonstration agency.</div>
        </div>
        <div className="rev-panel">
          {enquiryConfirm ? (
            <div className="rev-confirm">
              <strong><Check size={15} /> Enquiry Received (Demo · {enquiryConfirm})</strong>
              <div>Thanks, {enquiryForm.name}. No real email or request has been sent.</div>
              <button type="button" className="rev-btn" style={{ marginTop: 10 }} onClick={() => setEnquiryConfirm(null)}>Send Another</button>
            </div>
          ) : (
            <form className="rev-form" onSubmit={e => { e.preventDefault(); setEnquiryConfirm(`#ENQ-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo enquiry submitted') }}>
              <div className="rev-field"><label>Your Name</label><input required value={enquiryForm.name} onChange={e => setEnquiryForm(v => ({ ...v, name: e.target.value }))} placeholder="Enter your name" /></div>
              <div className="rev-field"><label>Email Address</label><input required type="email" value={enquiryForm.email} onChange={e => setEnquiryForm(v => ({ ...v, email: e.target.value }))} placeholder="you@example.com" /></div>
              <div className="rev-field"><label>Message</label><textarea rows={4} required value={enquiryForm.message} onChange={e => setEnquiryForm(v => ({ ...v, message: e.target.value }))} placeholder="Tell us about your preferred home, budget or location..." /></div>
              <button type="submit" className="rev-btn primary"><Send size={13} /> Send Demo Enquiry</button>
            </form>
          )}
        </div>
      </section>
    )
  }

  return (
    <div className={`rev-overlay rev-theme-${design.palette}`} role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="rev-shell" ref={shellRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* Presentation Toolbar */}
        <header className="rev-bar">
          <div className="rev-bar-left">
            <strong>{design.brand}</strong>
            <span>— {design.name} · {currentPage.name}</span>
            <i className="rev-demo-tag">FICTIONAL DEMO DATA</i>
          </div>

          <div className="rev-bar-mid">
            <button type="button" className="rev-icon-btn" onClick={() => goPage(pageIdx - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button>
            <span className="rev-counter">{pageIdx + 1} / {design.pages.length}</span>
            <button type="button" className="rev-icon-btn" onClick={() => goPage(pageIdx + 1)} aria-label="Next page"><ChevronRight size={15} /></button>
          </div>

          <div className="rev-bar-right">
            <button type="button" className="rev-icon-btn" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="rev-icon-btn" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={12} /> {Math.round(zoom * 100)}%</button>
            <button type="button" className="rev-icon-btn" onClick={() => setZoom(z => Math.min(1.2, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="rev-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="rev-icon-btn rev-close" onClick={onClose} aria-label="Close presentation"><X size={14} /> Close</button>
          </div>
        </header>

        {/* Scrollable Website Canvas */}
        <div className="rev-stage">
          <button type="button" className="rev-side-nav rev-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous website page"><ChevronLeft size={20} /></button>
          <button type="button" className="rev-side-nav rev-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next website page"><ChevronRight size={20} /></button>

          <div className="rev-scroll" ref={scrollRef}>
            <div className="rev-canvas" style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
              <div className="rev-site-strip">
                <span>{design.promoStrip}</span>
                <span>Prices in ₹ INR (Sample Demo)</span>
              </div>

              <nav className="rev-site-nav">
                <button type="button" className="rev-site-brand" onClick={() => goPage(0)}>
                  <i /> {design.brand}
                </button>
                <div className={`rev-site-links ${mobileNavOpen ? 'open' : ''}`}>
                  {design.pages.slice(0, 7).map((p, i) => (
                    <button key={p.id} type="button" className={i === pageIdx ? 'on' : ''} onClick={() => goPage(i)}>
                      {p.name}
                    </button>
                  ))}
                </div>
                <div className="rev-site-actions">
                  <button type="button" className="rev-pill-btn" onClick={() => { setShowSavedOnly(true); goToMode('listings') }}>
                    <Heart size={12} fill={savedIds.length ? 'currentColor' : 'none'} /> {savedIds.length}
                  </button>
                  <button type="button" className="rev-pill-btn primary" onClick={() => goToMode('visit')}>Visit</button>
                  <button type="button" className="rev-mob-toggle" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle site navigation">
                    <Menu size={16} />
                  </button>
                </div>
              </nav>

              <div className="rev-body">{renderPageContent()}</div>

              <footer className="rev-site-footer">
                <span>© {design.brand} ({design.domain}) — WebStudio Concept {design.number}</span>
                <span>Fictional real estate demo data only · No real transactions</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Bottom Thumbnail Navigation */}
        <div className="rev-thumbs" ref={thumbsRef} role="tablist" aria-label="Website page previews">
          {design.pages.map((p, i) => (
            <button
              key={p.id}
              data-slide-idx={i}
              type="button"
              role="tab"
              aria-selected={i === pageIdx}
              className={`rev-thumb ${i === pageIdx ? 'on' : ''}`}
              onClick={() => goPage(i)}
            >
              <b>{String(i + 1).padStart(2, '0')}</b> {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Property Details Modal */}
      {detailProp && (
        <div className="rev-modal-bg" onClick={() => setDetailProp(null)}>
          <div className="rev-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={`${detailProp.title} details`}>
            <div className="rev-modal-top">
              <div>
                <span className="rev-eyebrow">{detailProp.type} · {detailProp.txType} · DEMO</span>
                <h2 className="rev-h2">{detailProp.title}</h2>
                <span className="rev-card-loc"><MapPin size={13} /> {detailProp.location}</span>
              </div>
              <button type="button" className="rev-icon-btn rev-close" onClick={() => setDetailProp(null)} aria-label="Close property details"><X size={14} /></button>
            </div>

            <div className="rev-modal-grid">
              <div>
                <div className="rev-gallery-main">
                  <img
                    src={getCafePhotoUrl(detailGallery[galleryIdx].id, 920, 84)}
                    alt={detailGallery[galleryIdx].label}
                    onError={e => handleCafeImageError(e, detailProp.title)}
                  />
                  <button type="button" className="rev-gallery-nav prev" onClick={() => setGalleryIdx(i => (i - 1 + detailGallery.length) % detailGallery.length)} aria-label="Previous photo"><ChevronLeft size={16} /></button>
                  <button type="button" className="rev-gallery-nav next" onClick={() => setGalleryIdx(i => (i + 1) % detailGallery.length)} aria-label="Next photo"><ChevronRight size={16} /></button>
                </div>
                <div className="rev-gallery-thumbs">
                  {detailGallery.map((g, i) => (
                    <button key={`${g.id}-${i}`} type="button" className={i === galleryIdx ? 'on' : ''} onClick={() => setGalleryIdx(i)}>
                      <img src={getCafePhotoUrl(g.id, 220, 72)} alt={g.label} onError={e => handleCafeImageError(e, g.label)} />
                    </button>
                  ))}
                </div>

                {/* Schematic Floor Plan Placeholder */}
                <div className="rev-floorplan" style={{ marginTop: 14 }}>
                  <span className="rev-eyebrow" style={{ marginBottom: 6 }}>SCHEMATIC FLOOR PLAN PLACEHOLDER (NOT TO SCALE)</span>
                  <svg viewBox="0 0 420 120" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.72">
                    <rect x="6" y="8" width="408" height="104" rx="4" />
                    <line x1="150" y1="8" x2="150" y2="112" />
                    <line x1="290" y1="8" x2="290" y2="112" />
                    <line x1="150" y1="62" x2="414" y2="62" />
                    <text x="48" y="64" fill="currentColor" stroke="none" fontSize="11" fontFamily="IBM Plex Mono, monospace">LIVING / HALL</text>
                    <text x="188" y="38" fill="currentColor" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">{detailProp.bedrooms > 0 ? 'MASTER SUITE' : 'OPEN BAY'}</text>
                    <text x="190" y="90" fill="currentColor" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">KITCHEN / UTILITY</text>
                    <text x="315" y="38" fill="currentColor" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">{detailProp.bedrooms > 1 ? 'BEDROOM / STUDY' : 'LOUNGE DECK'}</text>
                    <text x="312" y="90" fill="currentColor" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">BATH / BALCONY</text>
                  </svg>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="rev-panel">
                  <strong style={{ fontSize: 24 }}>{formatPropPrice(detailProp)}</strong>
                  <span style={{ fontSize: 11, color: 'var(--re-muted)' }}>Fictional sample pricing — not a real offer</span>
                  <div className="rev-card-specs">
                    <span><Maximize size={13} /> {detailProp.areaSqFt.toLocaleString('en-IN')} sq. ft.</span>
                    {detailProp.bedrooms > 0 && <span><BedDouble size={13} /> {detailProp.bedrooms} Bedrooms</span>}
                    {detailProp.bathrooms > 0 && <span><Bath size={13} /> {detailProp.bathrooms} Bathrooms</span>}
                  </div>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--re-muted)' }}>{detailProp.desc}</p>
                  <div className="rev-card-amenities">
                    {detailProp.amenities.map(a => <i key={a}>{a}</i>)}
                  </div>
                </div>

                <div className="rev-panel">
                  <span className="rev-eyebrow">NEIGHBOURHOOD OVERVIEW (DEMO)</span>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--re-muted)', lineHeight: 1.55 }}>
                    Located in {detailProp.location}. No verified distance metrics, travel times, or official land records are implied.
                  </p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    <button type="button" className="rev-btn primary" onClick={() => { setDetailProp(null); goToMode('visit') }}>
                      <Calendar size={13} /> Schedule a Visit
                    </button>
                    <button type="button" className="rev-btn" onClick={() => toggleFav(detailProp.id)}>
                      <Heart size={13} fill={savedIds.includes(detailProp.id) ? 'currentColor' : 'none'} />
                      {savedIds.includes(detailProp.id) ? 'Saved' : 'Save Property'}
                    </button>
                    <button type="button" className="rev-btn" onClick={() => { setDetailProp(null); goToMode('contact') }}>
                      Enquire Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="rev-toast" role="status">{toast}</div>}
    </div>
  )
}
