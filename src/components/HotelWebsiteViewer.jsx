import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Calendar, Check, ChevronLeft, ChevronRight, Clock, Compass, Copy,
  Expand, Info, Mail, MapPin, Maximize2, Menu, Minimize2, Navigation, Phone,
  RotateCcw, Sparkles, Star, Sun, Users, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { hotelDestinations } from '../data/hotelDestinations.js'
import { formatINR } from '../utils/currency.js'
import DestinationMap from './DestinationMap.jsx'
import '../styles/HotelThemes.css'
import '../styles/CafeWebsiteViewer.css'

export default function HotelWebsiteViewer({
  design,
  initialPageIndex = 0,
  onClose,
  onOpenLightbox,
}) {
  const pages = design.pages
  const [pageIndex, setPageIndex] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Availability search demo state
  const [checkIn, setCheckIn] = useState('2026-12-24')
  const [checkOut, setCheckOut] = useState('2026-12-26')
  const [guests, setGuests] = useState(2)
  const [roomsCount, setRoomsCount] = useState(1)
  const [roomFilter, setRoomFilter] = useState('All')
  const [selectedRoom, setSelectedRoom] = useState(null)

  // Booking enquiry demo state
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    phone: '',
    roomName: design.rooms[0]?.name || 'Standard Suite',
    requestType: design.features.spaEnquiry ? 'Stay + Spa Ritual' : design.features.corporateEnquiry ? 'Corporate / Event Block' : 'Room Reservation Enquiry',
    notes: '',
  })
  const [bookingDone, setBookingDone] = useState(null)

  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactDone, setContactDone] = useState(false)
  const [copiedCode, setCopiedCode] = useState(null)
  const [toast, setToast] = useState(null)

  const shellRef = useRef(null)
  const scrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const savedScrollY = useRef(0)
  const toastTimer = useRef(null)

  const activePage = pages[pageIndex] || pages[0]
  const gallery = design.gallery
  const destination = hotelDestinations[design.id]
  const [activeAttractionId, setActiveAttractionId] = useState(destination?.attractions[0]?.id || 'hq')
  const [attrCat, setAttrCat] = useState('All')

  useEffect(() => {
    setActiveAttractionId(hotelDestinations[design.id]?.attractions[0]?.id || 'hq')
    setAttrCat('All')
  }, [design.id])

  const attractionCats = useMemo(() => {
    if (!destination) return ['All']
    return ['All', ...new Set(destination.attractions.map(a => a.category))]
  }, [destination])

  const filteredAttractions = useMemo(() => {
    if (!destination) return []
    if (attrCat === 'All') return destination.attractions
    return destination.attractions.filter(a => a.category === attrCat)
  }, [attrCat, destination])

  const showToast = msg => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  useEffect(() => {
    savedScrollY.current = window.scrollY
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      if (document.fullscreenElement === shellRef.current) document.exitFullscreen?.().catch(() => {})
      requestAnimationFrame(() => window.scrollTo({ top: savedScrollY.current, behavior: 'instant' }))
    }
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    setMobileNavOpen(false)
    thumbsRef.current?.querySelector(`[data-hthumb="${pageIndex}"]`)?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIndex])

  useEffect(() => {
    const onKey = e => {
      if (document.querySelector('.cafe-lightbox')) return
      if (e.key === 'Escape') {
        if (selectedRoom) setSelectedRoom(null)
        else onClose?.()
      } else if (e.key === 'ArrowLeft') { setPageIndex(i => (i - 1 + pages.length) % pages.length); setZoom(1) }
      else if (e.key === 'ArrowRight') { setPageIndex(i => (i + 1) % pages.length); setZoom(1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, pages.length, selectedRoom])

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const goTo = idx => { setPageIndex((idx + pages.length) % pages.length); setZoom(1) }
  const goToMode = mode => { const i = pages.findIndex(p => p.mode === mode); if (i >= 0) goTo(i) }
  const toggleFs = () => {
    if (!document.fullscreenElement) shellRef.current?.requestFullscreen?.().catch(() => {})
    else document.exitFullscreen?.().catch(() => {})
  }

  const nights = useMemo(() => {
    const d1 = new Date(checkIn)
    const d2 = new Date(checkOut)
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24))
    return Number.isFinite(diff) && diff > 0 ? diff : 1
  }, [checkIn, checkOut])

  const filteredRooms = useMemo(() => {
    if (roomFilter === 'All') return design.rooms
    return design.rooms.filter(r => r.category === roomFilter)
  }, [design.rooms, roomFilter])

  const chosenRoomObj = useMemo(
    () => design.rooms.find(r => r.name === bookingForm.roomName) || design.rooms[0],
    [bookingForm.roomName, design.rooms]
  )
  const estimateTotal = (chosenRoomObj?.price || 4500) * nights * roomsCount

  const startBookingForRoom = room => {
    setBookingForm(f => ({ ...f, roomName: room.name }))
    setSelectedRoom(null)
    goToMode('booking')
  }

  return (
    <div className="cwv-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose?.() }}>
      <div ref={shellRef} className="cwv-shell" role="dialog" aria-modal="true" aria-label={`${design.name} presentation viewer`}>
        {/* Presentation Control Bar */}
        <header className="cwv-topbar">
          <div className="cwv-identity">
            <span className="cwv-num">{design.number}</span>
            <div>
              <strong>{design.name}</strong>
              <span>{design.brand} · {design.domain}</span>
            </div>
          </div>

          <div className="cwv-page-status" aria-live="polite">
            <span className="cwv-page-name">{activePage.name}</span>
            <span className="cwv-counter">{pageIndex + 1} / {pages.length}</span>
          </div>

          <div className="cwv-actions">
            <button type="button" onClick={() => goTo(pageIndex - 1)} aria-label="Previous page"><ChevronLeft size={16} /> <span>Prev</span></button>
            <button type="button" onClick={() => goTo(pageIndex + 1)} aria-label="Next page"><span>Next</span> <ChevronRight size={16} /></button>
            <div className="cwv-divider" />
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <button type="button" onClick={() => setZoom(z => Math.min(1.3, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={14} /></button>
            <button type="button" onClick={toggleFs} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>{isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
            <button type="button" className="cwv-close" onClick={onClose} aria-label="Close website preview"><X size={17} /> <span>Close</span></button>
          </div>
        </header>

        {/* Stage */}
        <div className="cwv-stage">
          <button type="button" className="cwv-side-arrow cwv-side-prev" onClick={() => goTo(pageIndex - 1)} aria-label="Previous page"><ChevronLeft size={24} /></button>

          <div className={`cwv-viewport hwv-theme-${design.palette}`} style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="cwv-browser-chrome">
              <span className="cw-dots"><i /><i /><i /></span>
              <span className="cwv-url-pill">https://{design.domain}/{activePage.id === 'home' ? '' : activePage.id}</span>
              <span className="cwv-zoom-readout">{Math.round(zoom * 100)}%</span>
            </div>

            <div className="cwv-page-scroll" ref={scrollRef}>
              <header className="hwv-nav">
                <button type="button" className="hwv-brand" onClick={() => goTo(0)}>
                  <span className="hwv-brand-mark">{design.number}</span>
                  <span>{design.brand}</span>
                </button>
                <nav className={`hwv-links ${mobileNavOpen ? 'is-open' : ''}`}>
                  {pages.map((pg, idx) => (
                    <button key={pg.id} type="button" className={idx === pageIndex ? 'is-active' : ''} onClick={() => goTo(idx)}>{pg.name}</button>
                  ))}
                </nav>
                <div className="cwv-nav-right">
                  <button type="button" className="hwv-nav-book" onClick={() => goToMode('booking')}>Book</button>
                  <button type="button" className="hwv-mob-btn" aria-label="Toggle mobile menu" onClick={() => setMobileNavOpen(o => !o)}>
                    {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
                  </button>
                </div>
              </header>

              <motion.div key={`${design.id}-${activePage.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }} className="hwv-body">
                {/* HOME */}
                {activePage.mode === 'home' && (
                  <>
                    <section className="hwv-hero">
                      <div className="hwv-hero-copy">
                        <span className="hwv-kicker">{design.hero.eyebrow}</span>
                        <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
                        <p>{design.hero.subcopy}</p>
                        <div className="hwv-hero-btns">
                          <button type="button" className="hwv-btn-pri" onClick={() => goToMode('booking')}>
                            {design.hero.ctaPrimary} <ArrowRight size={15} />
                          </button>
                          <button type="button" className="hwv-btn-sec" onClick={() => goToMode('rooms')}>
                            {design.hero.ctaSecondary}
                          </button>
                        </div>
                      </div>
                      <div className="hwv-hero-media">
                        <button type="button" className="hwv-photo-btn hwv-main-photo" onClick={() => onOpenLightbox?.(design, 0)}>
                          <img src={getCafePhotoUrl(gallery[0].id, 1100)} alt={gallery[0].title} onError={e => handleCafeImageError(e, gallery[0].title)} />
                          <span className="hwv-photo-hint"><Expand size={11} /> 1 / {gallery.length}</span>
                        </button>
                        <button type="button" className="hwv-photo-btn hwv-sub-photo" onClick={() => onOpenLightbox?.(design, 1)}>
                          <img src={getCafePhotoUrl(gallery[1].id, 650)} alt={gallery[1].title} onError={e => handleCafeImageError(e, gallery[1].title)} />
                          <span className="hwv-photo-hint"><Expand size={10} /> 2 / {gallery.length}</span>
                        </button>
                      </div>
                    </section>

                    {/* Interactive Availability Search Strip */}
                    <section className="hwv-search-strip" aria-label="Check sample availability">
                      <label><Calendar size={12} /> Check-in<input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} /></label>
                      <label><Calendar size={12} /> Check-out<input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} /></label>
                      <label><Users size={12} /> Guests<select value={guests} onChange={e => setGuests(Number(e.target.value))}>{[1, 2, 3, 4, 6].map(n => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}</select></label>
                      <label>Rooms<select value={roomsCount} onChange={e => setRoomsCount(Number(e.target.value))}>{[1, 2, 3].map(n => <option key={n} value={n}>{n} Room{n > 1 ? 's' : ''}</option>)}</select></label>
                      <button type="button" className="hwv-btn-pri" onClick={() => { showToast(`${design.rooms.length} room types open for ${nights} night(s) (demo)`); goToMode('rooms') }}>
                        Search ({nights} night{nights > 1 ? 's' : ''})
                      </button>
                    </section>

                    {/* Rooms Preview */}
                    <section className="hwv-sec">
                      <div className="hwv-sec-head">
                        <div><span className="hwv-kicker">FEATURED STAYS · SAMPLE INR TARIFFS</span><h2>Rooms &amp; suites.</h2></div>
                        <button type="button" className="hwv-link-cta" onClick={() => goToMode('rooms')}>View all rooms <ArrowRight size={14} /></button>
                      </div>
                      <div className="hwv-grid-3">
                        {design.rooms.map(room => (
                          <article key={room.id} className="hwv-room-card">
                            <div className="hwv-room-img">
                              <img src={getCafePhotoUrl(room.image, 720, 82)} alt={room.name} loading="lazy" onError={e => handleCafeImageError(e, room.name)} />
                              <span className="hwv-room-cat">{room.category}</span>
                            </div>
                            <div className="hwv-room-body">
                              <div className="hwv-room-top"><h3>{room.name}</h3><b>{formatINR(room.price)}<small>/night</small></b></div>
                              <p>{room.desc}</p>
                              <div className="hwv-room-meta"><span><Users size={11} /> Up to {room.guests}</span><span>{room.size}</span></div>
                              <button type="button" className="hwv-btn-sec hwv-full" onClick={() => setSelectedRoom(room)}>View Details</button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>

                    {destination && (
                      <section className="hwv-sec hwv-dest-teaser">
                        <div className="hwv-sec-head">
                          <div>
                            <span className="hwv-kicker"><Compass size={12} /> EXPLORE {design.locationShort.toUpperCase()}</span>
                            <h2>{destination.viewpointsTitle} &amp; nearby highlights.</h2>
                          </div>
                          <button type="button" className="hwv-link-cta" onClick={() => goToMode('destination')}>
                            Open Interactive Map <ArrowRight size={14} />
                          </button>
                        </div>
                        <div className="hwv-grid-3">
                          {destination.viewpoints.slice(0, 3).map(vp => (
                            <article key={vp.id} className="hwv-room-card">
                              <div className="hwv-room-img">
                                <img src={getCafePhotoUrl(vp.image, 680, 80)} alt={vp.name} loading="lazy" onError={e => handleCafeImageError(e, vp.name)} />
                                <span className="hwv-room-cat">{vp.category}</span>
                              </div>
                              <div className="hwv-room-body">
                                <h3>{vp.name}</h3>
                                <p>{vp.desc}</p>
                                <div className="hwv-room-meta"><span><Sun size={11} /> Best: {vp.bestTime}</span></div>
                              </div>
                            </article>
                          ))}
                        </div>
                      </section>
                    )}
                  </>
                )}

                {/* ABOUT */}
                {activePage.mode === 'about' && (
                  <section className="hwv-sec">
                    <div className="hwv-split">
                      <button type="button" className="hwv-photo-btn hwv-tall-photo" onClick={() => onOpenLightbox?.(design, 1)}>
                        <img src={getCafePhotoUrl(gallery[1].id, 900)} alt={gallery[1].title} onError={e => handleCafeImageError(e, gallery[1].title)} />
                        <span className="hwv-photo-hint"><Expand size={12} /> 2 / {gallery.length}</span>
                      </button>
                      <div>
                        <span className="hwv-kicker">{activePage.kicker}</span>
                        <h2>{design.about.title}</h2>
                        <p className="hwv-lead">{design.about.body}</p>
                        <ul className="hwv-check-list">{design.about.highlights.map(h => <li key={h}><Check size={14} /> <span>{h}</span></li>)}</ul>
                      </div>
                    </div>
                  </section>
                )}

                {/* ROOMS & SUITES */}
                {activePage.mode === 'rooms' && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head">
                      <div>
                        <span className="hwv-kicker">{activePage.kicker} · DEMO FOR {nights} NIGHT{nights > 1 ? 'S' : ''}</span>
                        <h2>{activePage.title}</h2>
                      </div>
                      <div className="hwv-filters">
                        {design.roomCategories.map(cat => (
                          <button key={cat} type="button" className={roomFilter === cat ? 'is-active' : ''} onClick={() => setRoomFilter(cat)}>{cat}</button>
                        ))}
                      </div>
                    </div>
                    <div className="hwv-grid-3">
                      {filteredRooms.map(room => (
                        <article key={room.id} className="hwv-room-card">
                          <div className="hwv-room-img">
                            <img src={getCafePhotoUrl(room.image, 760, 82)} alt={room.name} loading="lazy" onError={e => handleCafeImageError(e, room.name)} />
                            <span className="hwv-room-cat">{room.category}</span>
                          </div>
                          <div className="hwv-room-body">
                            <div className="hwv-room-top"><h3>{room.name}</h3><b>{formatINR(room.price)}<small>/night</small></b></div>
                            <p>{room.desc}</p>
                            <div className="hwv-amenity-chips">{room.amenities.map(a => <span key={a}>{a}</span>)}</div>
                            <div className="hwv-room-meta"><span><Users size={11} /> Max {room.guests} guests</span><span>{room.size}</span></div>
                            <div className="hwv-room-actions">
                              <button type="button" className="hwv-btn-sec" onClick={() => setSelectedRoom(room)}>Details</button>
                              <button type="button" className="hwv-btn-pri" onClick={() => startBookingForRoom(room)}>Select Stay</button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* AMENITIES */}
                {activePage.mode === 'amenities' && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head"><div><span className="hwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="hwv-grid-3">
                      {design.amenities.map((a, i) => (
                        <article key={a} className="hwv-amenity-card">
                          <span className="hwv-kicker">0{i + 1} · FACILITY</span>
                          <h3>{a}</h3>
                          <p>Included for staying guests with attentive concierge support throughout your visit.</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* EXPERIENCES / DINING / SPA / MEETINGS / KIDS */}
                {activePage.mode === 'experience' && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head"><div><span className="hwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="hwv-grid-3">
                      {design.experienceItems.map((exp, idx) => (
                        <article key={exp.title} className="hwv-room-card">
                          <button type="button" className="hwv-photo-btn hwv-room-img" onClick={() => onOpenLightbox?.(design, idx % gallery.length)}>
                            <img src={getCafePhotoUrl(gallery[idx % gallery.length].id, 760)} alt={exp.title} onError={e => handleCafeImageError(e, exp.title)} />
                            <span className="hwv-photo-hint"><Expand size={11} /></span>
                          </button>
                          <div className="hwv-room-body">
                            <span className="hwv-kicker">0{idx + 1}</span>
                            <h3>{exp.title}</h3>
                            <p>{exp.detail}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* OFFERS / PACKAGES */}
                {activePage.mode === 'offers' && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head"><div><span className="hwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="hwv-grid-2">
                      {design.offers.map(o => (
                        <article key={o.code} className="hwv-offer-card">
                          <div><span className="hwv-kicker"><Sparkles size={12} /> {o.valid}</span><h3>{o.title}</h3><p>{o.desc}</p></div>
                          <button type="button" className="hwv-code-btn" onClick={() => { navigator.clipboard?.writeText(o.code).catch(() => {}); setCopiedCode(o.code); showToast(`Copied ${o.code}`); window.setTimeout(() => setCopiedCode(null), 1600) }}>
                            <code>{o.code}</code> {copiedCode === o.code ? <Check size={13} /> : <Copy size={13} />}
                          </button>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* GALLERY */}
                {activePage.mode === 'gallery' && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head">
                      <div><span className="hwv-kicker">{activePage.kicker} · {gallery.length} UNIQUE PHOTOS</span><h2>{activePage.title}</h2></div>
                      <button type="button" className="hwv-btn-pri" onClick={() => onOpenLightbox?.(design, 0)}><Expand size={14} /> Open Lightbox</button>
                    </div>
                    <div className="hwv-grid-3">
                      {gallery.map((ph, i) => (
                        <button key={ph.id} type="button" className="hwv-photo-btn hwv-gal-tile" onClick={() => onOpenLightbox?.(design, i)}>
                          <img src={getCafePhotoUrl(ph.id, 780)} alt={ph.title} onError={e => handleCafeImageError(e, ph.title)} />
                          <span className="hwv-gal-cap"><small>{String(i + 1).padStart(2, '0')} · {ph.category}</small><strong>{ph.title}</strong></span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* SCENIC VIEWPOINTS */}
                {activePage.mode === 'viewpoints' && destination && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head">
                      <div>
                        <span className="hwv-kicker"><Sun size={12} /> {activePage.kicker}</span>
                        <h2>{destination.viewpointsTitle}</h2>
                      </div>
                      <button type="button" className="hwv-btn-sec" onClick={() => goToMode('destination')}>
                        <Compass size={14} /> Interactive Map
                      </button>
                    </div>
                    <div className="hwv-grid-3">
                      {destination.viewpoints.map((vp, idx) => (
                        <article key={vp.id} className="hwv-room-card">
                          <div className="hwv-room-img">
                            <img src={getCafePhotoUrl(vp.image, 760, 82)} alt={vp.name} onError={e => handleCafeImageError(e, vp.name)} />
                            <span className="hwv-room-cat">{vp.category}</span>
                          </div>
                          <div className="hwv-room-body">
                            <span className="hwv-kicker">0{idx + 1} · {vp.bestTime}</span>
                            <h3>{vp.name}</h3>
                            <p>{vp.desc}</p>
                            <button type="button" className="hwv-btn-sec hwv-full" onClick={() => goToMode('destination')}>
                              Explore Nearby Map <ArrowRight size={13} />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* NEARBY ATTRACTIONS & INTERACTIVE DESTINATION MAP */}
                {activePage.mode === 'destination' && destination && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head">
                      <div>
                        <span className="hwv-kicker"><Compass size={12} /> {activePage.kicker}</span>
                        <h2>{destination.attractionsTitle}</h2>
                      </div>
                      <div className="hwv-filters">
                        {attractionCats.map(cat => (
                          <button key={cat} type="button" className={attrCat === cat ? 'is-active' : ''} onClick={() => setAttrCat(cat)}>{cat}</button>
                        ))}
                      </div>
                    </div>

                    <DestinationMap
                      design={design}
                      destination={destination}
                      activeAttractionId={activeAttractionId}
                      onSelectAttraction={setActiveAttractionId}
                      onOpenLightbox={onOpenLightbox}
                    />

                    <div className="hwv-grid-2" style={{ marginTop: 22 }}>
                      {filteredAttractions.map(attr => (
                        <article key={attr.id} className={`hwv-attr-card ${activeAttractionId === attr.id ? 'is-focused' : ''}`}>
                          <img src={getCafePhotoUrl(attr.image, 520, 80)} alt={attr.name} loading="lazy" onError={e => handleCafeImageError(e, attr.name)} />
                          <div className="hwv-attr-body">
                            <span className="hwv-kicker">{attr.category}</span>
                            <h3>{attr.name}</h3>
                            <p>{attr.desc}</p>
                            <div className="hwv-attr-meta">
                              <span><MapPin size={11} /> {attr.distance}</span>
                              <span><Navigation size={11} /> {attr.travel}</span>
                            </div>
                            <button
                              type="button"
                              className="hwv-btn-sec"
                              onClick={() => {
                                setActiveAttractionId(attr.id)
                                scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
                              }}
                            >
                              Focus on Map
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* REVIEWS */}
                {activePage.mode === 'reviews' && (
                  <section className="hwv-sec">
                    <div className="hwv-sec-head"><div><span className="hwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="hwv-grid-3">
                      {design.reviews.map(r => (
                        <blockquote key={r.author} className="hwv-review-card">
                          <div className="hwv-stars"><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /></div>
                          <p>“{r.quote}”</p>
                          <footer><strong>{r.author}</strong><span>{r.role}</span></footer>
                        </blockquote>
                      ))}
                    </div>
                  </section>
                )}

                {/* BOOKING ENQUIRY DEMO */}
                {activePage.mode === 'booking' && (
                  <section className="hwv-sec">
                    <div className="hwv-demo-banner">
                      <Info size={15} />
                      <span><strong>Frontend Demo Mode:</strong> Submitting sends a simulated confirmation preview only. No real room is reserved and no payment is processed.</span>
                    </div>
                    <div className="hwv-order-grid">
                      <div className="hwv-panel">
                        <span className="hwv-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                        {bookingDone ? (
                          <div className="hwv-confirm">
                            <Check size={28} />
                            <h3>Demo Enquiry Confirmed — #{bookingDone.code}</h3>
                            <p>{bookingDone.name} · {bookingDone.roomName} ({bookingDone.nights} night{bookingDone.nights > 1 ? 's' : ''}, {bookingDone.guests} guest{bookingDone.guests > 1 ? 's' : ''})</p>
                            <p>Sample Estimate: <strong>{formatINR(bookingDone.total)}</strong> (no real booking or payment made)</p>
                            <button type="button" className="hwv-btn-sec" onClick={() => setBookingDone(null)}>Submit another demo enquiry</button>
                          </div>
                        ) : (
                          <form onSubmit={e => {
                            e.preventDefault()
                            const code = `DEMO-${Math.floor(1000 + Math.random() * 9000)}`
                            setBookingDone({ ...bookingForm, code, nights, guests, total: estimateTotal })
                            showToast(`Demo enquiry ${code} recorded`)
                          }}>
                            <div className="hwv-form-row">
                              <label>Full Name<input required value={bookingForm.name} onChange={e => setBookingForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" /></label>
                              <label>Phone<input required value={bookingForm.phone} onChange={e => setBookingForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98000 00000" /></label>
                            </div>
                            <div className="hwv-form-row">
                              <label>Select Room / Villa<select value={bookingForm.roomName} onChange={e => setBookingForm(f => ({ ...f, roomName: e.target.value }))}>{design.rooms.map(r => <option key={r.id}>{r.name}</option>)}</select></label>
                              <label>Enquiry Type<select value={bookingForm.requestType} onChange={e => setBookingForm(f => ({ ...f, requestType: e.target.value }))}><option>Room Reservation Enquiry</option>{design.features.spaEnquiry && <option>Stay + Spa Ritual</option>}{design.features.corporateEnquiry && <option>Corporate / Event Block</option>}<option>Special Occasion / Celebration</option></select></label>
                            </div>
                            <div className="hwv-form-row">
                              <label>Check-in<input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} /></label>
                              <label>Check-out<input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} /></label>
                            </div>
                            <div className="hwv-form-row">
                              <label>Guests<select value={guests} onChange={e => setGuests(Number(e.target.value))}>{[1, 2, 3, 4, 6, 8].map(n => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}</select></label>
                              <label>Rooms<select value={roomsCount} onChange={e => setRoomsCount(Number(e.target.value))}>{[1, 2, 3].map(n => <option key={n} value={n}>{n} Room{n > 1 ? 's' : ''}</option>)}</select></label>
                            </div>
                            <label>Special Requests<textarea rows={2} value={bookingForm.notes} onChange={e => setBookingForm(f => ({ ...f, notes: e.target.value }))} placeholder="Airport transfer, early check-in, celebrations..." /></label>
                            <button type="submit" className="hwv-btn-pri hwv-full">Submit Demo Booking Enquiry</button>
                          </form>
                        )}
                      </div>
                      <aside className="hwv-panel">
                        <span className="hwv-kicker">SAMPLE ESTIMATE</span>
                        <h3>{chosenRoomObj?.name}</h3>
                        <img className="hwv-sum-img" src={getCafePhotoUrl(chosenRoomObj?.image || gallery[0].id, 600, 78)} alt={chosenRoomObj?.name} onError={e => handleCafeImageError(e, chosenRoomObj?.name)} />
                        <div className="hwv-totals">
                          <div><span>Rate / night</span><span>{formatINR(chosenRoomObj?.price || 4500)}</span></div>
                          <div><span>Stay length</span><span>{nights} night{nights > 1 ? 's' : ''}</span></div>
                          <div><span>Rooms</span><span>{roomsCount}</span></div>
                          <div className="is-bold"><strong>Est. Total</strong><strong>{formatINR(estimateTotal)}</strong></div>
                        </div>
                        <small className="hwv-demo-note">Sample tariff shown for website preview only. Taxes excluded.</small>
                      </aside>
                    </div>
                  </section>
                )}

                {/* CONTACT */}
                {activePage.mode === 'contact' && (
                  <section className="hwv-sec">
                    <div className="hwv-grid-2">
                      <div className="hwv-panel">
                        <span className="hwv-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                        <div className="hwv-contact-list">
                          <span><MapPin size={14} /> {design.contact.address}</span>
                          <span><Clock size={14} /> {design.contact.hours}</span>
                          <span><Phone size={14} /> {design.contact.phone}</span>
                          <span><Mail size={14} /> {design.contact.email}</span>
                        </div>
                        <p className="hwv-note">{design.contact.note}</p>
                      </div>
                      <div className="hwv-panel">
                        <span className="hwv-kicker">CONCIERGE ENQUIRY</span>
                        <h3>Send a message.</h3>
                        {contactDone ? (
                          <div className="hwv-confirm"><Check size={24} /><strong>Demo message received!</strong><p>Thank you for testing this hospitality contact form.</p><button type="button" className="hwv-btn-sec" onClick={() => setContactDone(false)}>Send another</button></div>
                        ) : (
                          <form onSubmit={e => { e.preventDefault(); setContactDone(true); showToast('Demo message sent!') }}>
                            <label>Name<input required value={contactForm.name} onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))} /></label>
                            <label>Email<input required type="email" value={contactForm.email} onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))} /></label>
                            <label>Message<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))} /></label>
                            <button type="submit" className="hwv-btn-pri hwv-full">Send Enquiry</button>
                          </form>
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </motion.div>

              <footer className="hwv-foot">
                <span>© 2025 {design.brand} · {design.locationShort}</span>
                <span>{activePage.name} · Page {pageIndex + 1} of {pages.length} · Sample Demo</span>
              </footer>
            </div>

            {/* Room Details Sub-Modal */}
            {selectedRoom && (
              <div className="cw-customizer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setSelectedRoom(null) }}>
                <div className="hwv-detail-modal" role="dialog" aria-modal="true" aria-label={selectedRoom.name}>
                  <button type="button" className="cw-cust-close" onClick={() => setSelectedRoom(null)} aria-label="Close room details"><X size={17} /></button>
                  <img src={getCafePhotoUrl(selectedRoom.image, 900, 84)} alt={selectedRoom.name} onError={e => handleCafeImageError(e, selectedRoom.name)} />
                  <div className="hwv-detail-body">
                    <span className="hwv-kicker">{selectedRoom.category} · {selectedRoom.size}</span>
                    <h3>{selectedRoom.name}</h3>
                    <p>{selectedRoom.desc}</p>
                    <div className="hwv-amenity-chips">{selectedRoom.amenities.map(a => <span key={a}>{a}</span>)}</div>
                    <div className="hwv-detail-foot">
                      <div><strong>{formatINR(selectedRoom.price)}</strong><span> / night (sample INR rate)</span></div>
                      <button type="button" className="hwv-btn-pri" onClick={() => startBookingForRoom(selectedRoom)}>Request This Stay <ArrowRight size={14} /></button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button type="button" className="cwv-side-arrow cwv-side-next" onClick={() => goTo(pageIndex + 1)} aria-label="Next page"><ChevronRight size={24} /></button>
        </div>

        <footer className="cwv-thumbs-bar">
          <div className="cwv-thumbs" ref={thumbsRef}>
            {pages.map((pg, idx) => (
              <button key={pg.id} type="button" data-hthumb={idx} className={idx === pageIndex ? 'cwv-thumb is-active' : 'cwv-thumb'} onClick={() => goTo(idx)}>
                <span className="cwv-thumb-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="cwv-thumb-label">{pg.name}</span>
              </button>
            ))}
          </div>
        </footer>

        {toast && <div className="cw-toast" role="status">{toast}</div>}
      </div>
    </div>
  )
}
