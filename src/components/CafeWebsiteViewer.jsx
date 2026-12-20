import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Cake, Calendar, Check, ChevronLeft, ChevronRight, Clock,
  Coffee, Copy, Expand, Flame, Instagram, Laptop, Mail, MapPin,
  Maximize2, Menu, Minimize2, Minus, Phone, Plus, RotateCcw, ShoppingBag,
  Snowflake, Sparkles, Star, Trash2, Users, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { beverageOptions } from '../data/cafeDesigns.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/CafeThemes.css'
import '../styles/CafeWebsiteViewer.css'

/**
 * Full-width interactive Cafe Website Presentation Viewer.
 * Displays realistic desktop-proportioned multi-page website designs with
 * Previous/Next page nav, page counter (1/9), zoom, fullscreen, thumbnail strip,
 * concept-specific interactive features, and synced CafeLightbox gallery triggers.
 */
export default function CafeWebsiteViewer({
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

  // Interactive per-website state (only active where concept supports it)
  const [menuCategory, setMenuCategory] = useState('All')
  const [customizing, setCustomizing] = useState(null)
  const [customSize, setCustomSize] = useState('regular')
  const [customTemp, setCustomTemp] = useState('Hot')
  const [customMilk, setCustomMilk] = useState('whole')
  const [customExtras, setCustomExtras] = useState([])
  const [cart, setCart] = useState([])
  const [pickupTime, setPickupTime] = useState('In 15 mins')
  const [orderDone, setOrderDone] = useState(null)
  const [copiedCode, setCopiedCode] = useState(null)
  const [toast, setToast] = useState(null)

  const [reserveForm, setReserveForm] = useState({ name: '', phone: '', date: '2026-12-22', time: '10:30 AM', guests: '2 Guests', seating: 'Window Table' })
  const [reserveDone, setReserveDone] = useState(null)

  const [cakeForm, setCakeForm] = useState({ name: '', occasion: 'Birthday', flavor: 'Vanilla Berry', servings: '8–12 Guests', date: '2026-12-28', notes: '' })
  const [cakeDone, setCakeDone] = useState(null)

  const [deskForm, setDeskForm] = useState({ name: '', zone: 'Quiet Focus Bench', date: '2026-12-22', duration: 'Full Day Pass (₹599)', callPod: 'No pod needed' })
  const [deskDone, setDeskDone] = useState(null)

  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactDone, setContactDone] = useState(false)

  const shellRef = useRef(null)
  const pageScrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const savedWindowScroll = useRef(0)
  const toastTimerRef = useRef(null)

  const activePage = pages[pageIndex] || pages[0]
  const gallery = design.gallery

  const showToast = msg => {
    setToast(msg)
    window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200)
  }

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), [])

  // Preserve exact gallery scroll position when opening/closing
  useEffect(() => {
    savedWindowScroll.current = window.scrollY
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      if (document.fullscreenElement === shellRef.current) {
        document.exitFullscreen?.().catch(() => {})
      }
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedWindowScroll.current, behavior: 'instant' })
      })
    }
  }, [])

  // Reset inner page scroll and mobile nav when switching pages
  useEffect(() => {
    pageScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    setMobileNavOpen(false)
    const activeThumb = thumbsRef.current?.querySelector(`[data-page-thumb="${pageIndex}"]`)
    activeThumb?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIndex])

  // Keyboard shortcuts (Escape / ArrowLeft / ArrowRight) — yields if CafeLightbox is open!
  useEffect(() => {
    const onKeyDown = e => {
      if (document.querySelector('.cafe-lightbox')) return
      if (e.key === 'Escape') {
        if (customizing) setCustomizing(null)
        else onClose?.()
      } else if (e.key === 'ArrowLeft') {
        setPageIndex(i => (i - 1 + pages.length) % pages.length)
        setZoom(1)
      } else if (e.key === 'ArrowRight') {
        setPageIndex(i => (i + 1) % pages.length)
        setZoom(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [customizing, onClose, pages.length])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const goToPage = idx => {
    setPageIndex((idx + pages.length) % pages.length)
    setZoom(1)
  }

  const goToMode = mode => {
    const idx = pages.findIndex(p => p.mode === mode)
    if (idx >= 0) goToPage(idx)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) shellRef.current?.requestFullscreen?.().catch(() => {})
    else document.exitFullscreen?.().catch(() => {})
  }

  const filteredMenu = useMemo(() => {
    if (menuCategory === 'All') return design.menu
    return design.menu.filter(item => item.category === menuCategory)
  }, [design.menu, menuCategory])

  const openCustomizer = item => {
    setCustomizing(item)
    setCustomSize('regular')
    setCustomTemp(item.category?.toLowerCase().includes('cold') ? 'Iced' : 'Hot')
    setCustomMilk('whole')
    setCustomExtras([])
  }

  const customPrice = useMemo(() => {
    if (!customizing) return 0
    const s = beverageOptions.sizes.find(x => x.id === customSize)?.delta || 0
    const m = beverageOptions.milks.find(x => x.id === customMilk)?.delta || 0
    const ex = customExtras.reduce((acc, id) => acc + (beverageOptions.extras.find(x => x.id === id)?.delta || 0), 0)
    return Math.max(2, +(customizing.price + s + m + ex).toFixed(2))
  }, [customExtras, customMilk, customSize, customizing])

  const addToCart = entry => {
    setOrderDone(null)
    setCart(prev => {
      const hit = prev.find(i => i.key === entry.key)
      if (hit) return prev.map(i => (i.key === entry.key ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, { ...entry, qty: 1 }]
    })
    showToast(`Added ${entry.name} to cart`)
  }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + tax

  const handleCopyCode = code => {
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopiedCode(code)
    showToast(`Copied code ${code}`)
    window.setTimeout(() => setCopiedCode(null), 1600)
  }

  const clickGalleryPhoto = idx => {
    onOpenLightbox?.(design, idx)
  }

  return (
    <div
      className="cwv-backdrop"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose?.() }}
    >
      <div
        ref={shellRef}
        className="cwv-shell"
        role="dialog"
        aria-modal="true"
        aria-label={`${design.name} website presentation viewer`}
      >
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
            <button type="button" onClick={() => goToPage(pageIndex - 1)} aria-label="Previous website page" title="Previous page (←)">
              <ChevronLeft size={16} /> <span>Prev</span>
            </button>
            <button type="button" onClick={() => goToPage(pageIndex + 1)} aria-label="Next website page" title="Next page (→)">
              <span>Next</span> <ChevronRight size={16} />
            </button>
            <div className="cwv-divider" />
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out" title="Zoom out">
              <ZoomOut size={15} />
            </button>
            <button type="button" onClick={() => setZoom(z => Math.min(1.3, +(z + 0.1).toFixed(2)))} aria-label="Zoom in" title="Zoom in">
              <ZoomIn size={15} />
            </button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom" title="Reset zoom">
              <RotateCcw size={14} />
            </button>
            <button type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title="Fullscreen">
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button type="button" className="cwv-close" onClick={onClose} aria-label="Close website preview">
              <X size={17} /> <span>Close</span>
            </button>
          </div>
        </header>

        {/* Main Presentation Stage */}
        <div className="cwv-stage">
          <button
            type="button"
            className="cwv-side-arrow cwv-side-prev"
            onClick={() => goToPage(pageIndex - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={24} />
          </button>

          <div
            className={`cwv-viewport cw-theme-${design.palette}`}
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
          >
            {/* Simulated Browser Address Chrome */}
            <div className="cwv-browser-chrome">
              <span className="cw-dots"><i /><i /><i /></span>
              <span className="cwv-url-pill">https://{design.domain}/{activePage.id === 'home' ? '' : activePage.id}</span>
              <span className="cwv-zoom-readout">{Math.round(zoom * 100)}%</span>
            </div>

            {/* Live Interactive Cafe Website Page */}
            <div className="cwv-page-scroll" ref={pageScrollRef}>
              {/* Concept-Specific Website Navbar */}
              <header className="cw-nav cwv-site-nav">
                <button type="button" className="cw-brand" onClick={() => goToPage(0)}>
                  <span className="cw-brand-mark">{design.number}</span>
                  <span>{design.brand}</span>
                </button>

                <nav className={`cw-nav-links ${mobileNavOpen ? 'cwv-mobile-open' : ''}`} aria-label={`${design.brand} pages`}>
                  {pages.map((pg, idx) => (
                    <button
                      key={pg.id}
                      type="button"
                      className={idx === pageIndex ? 'is-active' : ''}
                      onClick={() => goToPage(idx)}
                    >
                      {pg.name}
                    </button>
                  ))}
                </nav>

                <div className="cwv-nav-right">
                  {design.features.cart && (
                    <button type="button" className="cw-cart-trigger" onClick={() => goToMode('order')}>
                      <ShoppingBag size={14} /> <span>Cart</span> {cartCount > 0 && <b>{cartCount}</b>}
                    </button>
                  )}
                  <button
                    type="button"
                    className="cwv-mob-toggle"
                    aria-label="Toggle site mobile navigation"
                    onClick={() => setMobileNavOpen(o => !o)}
                  >
                    {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
                  </button>
                </div>
              </header>

              {/* Active Page Content */}
              <motion.div
                key={`${design.id}-${activePage.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24 }}
                className="cwv-page-body"
              >
                {/* HOME */}
                {activePage.mode === 'home' && (
                  <>
                    <section className="cw-hero">
                      <div className="cw-hero-copy">
                        <span className="cw-eyebrow">{design.hero.eyebrow}</span>
                        <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
                        <p>{design.hero.subcopy}</p>
                        <div className="cw-hero-actions">
                          <button
                            type="button"
                            className="cw-btn-primary"
                            onClick={() => goToMode(design.features.cart ? 'order' : design.features.workspaceBooking ? 'workspace' : design.features.reservation ? 'reservation' : 'menu')}
                          >
                            {design.hero.ctaPrimary} <ArrowRight size={15} />
                          </button>
                          <button type="button" className="cw-btn-ghost" onClick={() => goToMode(design.features.cakeOrder ? 'cake' : 'menu')}>
                            {design.hero.ctaSecondary}
                          </button>
                        </div>
                        <div className="cw-hero-stats">
                          {design.mockupStats.map(([val, lbl]) => (
                            <div key={lbl}><strong>{val}</strong><span>{lbl}</span></div>
                          ))}
                        </div>
                      </div>
                      <div className="cw-hero-media">
                        <button type="button" className="cw-photo-btn cw-hero-main" onClick={() => clickGalleryPhoto(0)}>
                          <img src={getCafePhotoUrl(gallery[0].id, 1100)} alt={gallery[0].title} onError={e => handleCafeImageError(e, gallery[0].title)} />
                          <span className="cw-photo-hint"><Expand size={11} /> 1 / {gallery.length}</span>
                        </button>
                        <button type="button" className="cw-photo-btn cw-hero-sub" onClick={() => clickGalleryPhoto(1)}>
                          <img src={getCafePhotoUrl(gallery[1].id, 650)} alt={gallery[1].title} onError={e => handleCafeImageError(e, gallery[1].title)} />
                          <span className="cw-photo-hint"><Expand size={10} /> 2 / {gallery.length}</span>
                        </button>
                      </div>
                    </section>

                    <section className="cw-section">
                      <div className="cw-sec-head">
                        <div>
                          <span className="cw-kicker">FEATURED FROM {design.brand}</span>
                          <h2>Explore the experience.</h2>
                        </div>
                        <button type="button" className="cw-text-cta" onClick={() => goToMode('menu')}>
                          View full menu <ArrowRight size={14} />
                        </button>
                      </div>
                      <div className="cw-menu-grid">
                        {design.menu.slice(0, 3).map(item => (
                          <article key={item.id} className="cw-menu-card cw-photo-menu-card">
                            <div className="cw-menu-photo-wrap">
                              <img
                                src={getCafePhotoUrl(item.image || gallery[0].id, 680, 82)}
                                alt={item.name}
                                loading="lazy"
                                onError={e => handleCafeImageError(e, item.name)}
                              />
                              <span className="cw-menu-photo-cat">{item.category}</span>
                            </div>
                            <div className="cw-menu-card-body">
                              <div className="cw-menu-card-top">
                                <h3>{item.name}</h3>
                                <strong className="cw-price">{formatINR(item.price)}</strong>
                              </div>
                              <p>{item.desc}</p>
                              <button type="button" className="cw-btn-customize" onClick={() => goToMode('menu')}>Explore item</button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {/* ABOUT / STORY / PHILOSOPHY */}
                {activePage.mode === 'about' && (
                  <section className="cw-section">
                    <div className="cw-about" style={{ padding: 0, border: 0 }}>
                      <div className="cw-about-media">
                        <button type="button" className="cw-photo-btn" onClick={() => clickGalleryPhoto(2)}>
                          <img src={getCafePhotoUrl(gallery[2].id, 950)} alt={gallery[2].title} onError={e => handleCafeImageError(e, gallery[2].title)} />
                          <span className="cw-photo-hint"><Expand size={12} /> 3 / {gallery.length}</span>
                        </button>
                      </div>
                      <div className="cw-about-copy">
                        <span className="cw-kicker">{activePage.kicker}</span>
                        <h2>{design.about.title}</h2>
                        <p>{design.about.body}</p>
                        <ul className="cw-highlights">
                          {design.about.highlights.map(h => <li key={h}><Check size={14} /> <span>{h}</span></li>)}
                        </ul>
                      </div>
                    </div>
                    <div className="cwv-milestones">
                      {design.about.milestones.map(m => (
                        <article key={m.year} className="cwv-milestone-card">
                          <span className="cw-year">{m.year}</span>
                          <h3>{m.title}</h3>
                          <p>{m.text}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* MENU (With Concept-Appropriate Filters / Customizer / Cart) */}
                {activePage.mode === 'menu' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-sec-head">
                      <div>
                        <span className="cw-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                      </div>
                      <div className="cw-filter-bar" role="tablist">
                        {design.menuCategories.map(cat => (
                          <button
                            key={cat}
                            type="button"
                            role="tab"
                            aria-selected={menuCategory === cat}
                            className={menuCategory === cat ? 'is-active' : ''}
                            onClick={() => setMenuCategory(cat)}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={`cw-menu-grid cw-menu-style-${design.palette}`}>
                      {filteredMenu.map(item => (
                        <article key={item.id} className="cw-menu-card cw-photo-menu-card">
                          <div className="cw-menu-photo-wrap">
                            <img
                              src={getCafePhotoUrl(item.image || gallery[0].id, 720, 82)}
                              alt={item.name}
                              loading="lazy"
                              onError={e => handleCafeImageError(e, item.name)}
                            />
                            <span className="cw-menu-photo-cat">{item.category}</span>
                            {item.badge && <em className="cw-menu-photo-badge">{item.badge}</em>}
                          </div>
                          <div className="cw-menu-card-body">
                            <div className="cw-menu-card-top">
                              <h3>{item.name}</h3>
                              <strong className="cw-price">{formatINR(item.price)}</strong>
                            </div>
                            <p>{item.desc}</p>
                            {(design.features.cart || design.features.customizer) ? (
                              <div className="cw-menu-card-actions">
                                {design.features.customizer && item.customizable && (
                                  <button type="button" className="cw-btn-customize" onClick={() => openCustomizer(item)}>
                                    Customize
                                  </button>
                                )}
                                {design.features.cart && (
                                  <button
                                    type="button"
                                    className="cw-btn-add"
                                    onClick={() => addToCart({ key: `${item.id}-std`, name: item.name, price: item.price, options: item.category, image: item.image })}
                                  >
                                    <Plus size={13} /> Add to Cart
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="cwv-menu-note">{item.note || 'Prepared fresh to order'}</div>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* EXPERIENCE / FACILITIES / EVENTS / COLLECTIONS */}
                {activePage.mode === 'experience' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-sec-head">
                      <div>
                        <span className="cw-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                      </div>
                    </div>
                    <div className="cw-sig-grid">
                      {design.experienceItems.map((exp, idx) => {
                        const photoIdx = [3, 4, 5][idx] ?? 0
                        const photo = gallery[photoIdx]
                        return (
                          <article key={exp.title} className="cw-sig-card">
                            <button type="button" className="cw-photo-btn cw-sig-img" onClick={() => clickGalleryPhoto(photoIdx)}>
                              <img src={getCafePhotoUrl(photo.id, 780)} alt={photo.title} onError={e => handleCafeImageError(e, photo.title)} />
                              <span className="cw-photo-hint"><Expand size={11} /> {photoIdx + 1} / {gallery.length}</span>
                            </button>
                            <div className="cw-sig-body">
                              <span>0{idx + 1} · {photo.category}</span>
                              <h3>{exp.title}</h3>
                              <p>{exp.detail}</p>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </section>
                )}

                {/* OFFERS / PASSES / SPECIALS */}
                {activePage.mode === 'offers' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-sec-head">
                      <div>
                        <span className="cw-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                      </div>
                    </div>
                    <div className="cw-offers-grid">
                      {design.offers.map(offer => (
                        <article key={offer.code} className="cw-offer-card">
                          <div>
                            <span className="cw-menu-cat"><Sparkles size={12} /> {offer.valid}</span>
                            <h3>{offer.title}</h3>
                            <p>{offer.desc}</p>
                          </div>
                          <button type="button" className="cw-code-btn" onClick={() => handleCopyCode(offer.code)}>
                            <code>{offer.code}</code>
                            {copiedCode === offer.code ? <Check size={13} /> : <Copy size={13} />}
                          </button>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* GALLERY (8 Independent Photos → Fullscreen CafeLightbox) */}
                {activePage.mode === 'gallery' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-sec-head">
                      <div>
                        <span className="cw-kicker">{activePage.kicker} · {gallery.length} INDEPENDENT PHOTOS</span>
                        <h2>{activePage.title}</h2>
                      </div>
                      <button type="button" className="cw-btn-primary" onClick={() => clickGalleryPhoto(0)}>
                        <Expand size={14} /> Open Fullscreen Lightbox
                      </button>
                    </div>
                    <div className="cw-gallery-grid">
                      {gallery.map((photo, idx) => (
                        <button
                          key={photo.id}
                          type="button"
                          className="cw-gallery-tile"
                          onClick={() => clickGalleryPhoto(idx)}
                          aria-label={`Open photo ${idx + 1} of ${gallery.length}: ${photo.title}`}
                        >
                          <img src={getCafePhotoUrl(photo.id, 720)} alt={photo.title} onError={e => handleCafeImageError(e, photo.title)} />
                          <span className="cw-gallery-overlay">
                            <small>{String(idx + 1).padStart(2, '0')} · {photo.category}</small>
                            <strong>{photo.title}</strong>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* REVIEWS */}
                {activePage.mode === 'reviews' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-sec-head">
                      <div>
                        <span className="cw-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                      </div>
                    </div>
                    <div className="cw-barista-grid">
                      {design.reviews.map(rev => (
                        <blockquote key={rev.author} className="cwv-review-card">
                          <div className="cwv-stars"><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /></div>
                          <p>“{rev.quote}”</p>
                          <footer><strong>{rev.author}</strong><span>{rev.role}</span></footer>
                        </blockquote>
                      ))}
                    </div>
                  </section>
                )}

                {/* ONLINE ORDERING CART */}
                {activePage.mode === 'order' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-sec-head">
                      <div>
                        <span className="cw-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                      </div>
                    </div>
                    <div className="cw-order-grid">
                      <div className="cw-cart-panel">
                        {orderDone ? (
                          <div className="cw-confirm-box">
                            <Check size={28} />
                            <h3>Order Confirmed — #{orderDone.id}</h3>
                            <p>{orderDone.count} item(s) · Total <strong>{formatINR(orderDone.total)}</strong> · Pickup {orderDone.pickupTime}</p>
                            <button type="button" className="cw-btn-ghost" onClick={() => setOrderDone(null)}>New order</button>
                          </div>
                        ) : cart.length === 0 ? (
                          <div className="cw-empty-cart">
                            <Coffee size={28} />
                            <p>Your bag is empty. Add items from the menu to test the live cart.</p>
                            <button type="button" className="cw-btn-primary" onClick={() => goToMode('menu')}>Go to Menu</button>
                          </div>
                        ) : (
                          <div className="cw-cart-list">
                            {cart.map(item => (
                              <div key={item.key} className="cw-cart-row">
                                <div className="cw-cart-info"><strong>{item.name}</strong><small>{item.options}</small></div>
                                <div className="cw-qty-controls">
                                  <button type="button" onClick={() => setCart(prev => prev.map(i => i.key === item.key ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0))}><Minus size={12} /></button>
                                  <span>{item.qty}</span>
                                  <button type="button" onClick={() => setCart(prev => prev.map(i => i.key === item.key ? { ...i, qty: i.qty + 1 } : i))}><Plus size={12} /></button>
                                </div>
                                <b className="cw-cart-line-price">{formatINR(item.price * item.qty)}</b>
                                <button type="button" className="cw-trash-btn" onClick={() => setCart(prev => prev.filter(i => i.key !== item.key))}><Trash2 size={14} /></button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <aside className="cw-summary-panel">
                        <h3>Order Summary</h3>
                        <label className="cw-field">
                          <span>Pickup Window</span>
                          <select value={pickupTime} onChange={e => setPickupTime(e.target.value)}>
                            <option>In 10 mins</option><option>In 15 mins</option><option>In 30 mins</option><option>In 1 hour</option>
                          </select>
                        </label>
                        <div className="cw-totals">
                          <div><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
                          <div><span>GST (5%)</span><span>{formatINR(tax)}</span></div>
                          <div className="cw-total-row"><strong>Total</strong><strong>{formatINR(total)}</strong></div>
                        </div>
                        <button
                          type="button"
                          className="cw-btn-primary cw-full-btn"
                          disabled={!cart.length}
                          onClick={() => {
                            const id = `${design.number}-${Math.floor(1000 + Math.random() * 9000)}`
                            setOrderDone({ id, count: cartCount, total, pickupTime })
                            setCart([])
                            showToast(`Demo order #${id} placed`)
                          }}
                        >
                          Place Demo Order <ArrowRight size={15} />
                        </button>
                      </aside>
                    </div>
                  </section>
                )}

                {/* TABLE RESERVATION */}
                {activePage.mode === 'reservation' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-form-card cwv-single-form">
                      <span className="cw-kicker"><Calendar size={12} /> {activePage.kicker}</span>
                      <h3>{activePage.title}</h3>
                      {reserveDone ? (
                        <div className="cw-confirm-box">
                          <Check size={24} />
                          <strong>Reservation Confirmed — {reserveDone.code}</strong>
                          <p>{reserveDone.guests} · {reserveDone.date} at {reserveDone.time} ({reserveDone.seating})</p>
                          <button type="button" className="cw-btn-ghost" onClick={() => setReserveDone(null)}>Book another table</button>
                        </div>
                      ) : (
                        <form onSubmit={e => { e.preventDefault(); const code = `TBL-${Math.floor(1000 + Math.random() * 9000)}`; setReserveDone({ ...reserveForm, code }); showToast(`Booked ${code}`) }}>
                          <div className="cw-field-row">
                            <label className="cw-field"><span>Name</span><input required value={reserveForm.name} onChange={e => setReserveForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" /></label>
                            <label className="cw-field"><span>Phone</span><input required value={reserveForm.phone} onChange={e => setReserveForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1 555-0140" /></label>
                          </div>
                          <div className="cw-field-row">
                            <label className="cw-field"><span>Date</span><input type="date" value={reserveForm.date} onChange={e => setReserveForm(f => ({ ...f, date: e.target.value }))} /></label>
                            <label className="cw-field"><span>Time</span><select value={reserveForm.time} onChange={e => setReserveForm(f => ({ ...f, time: e.target.value }))}><option>8:30 AM</option><option>10:30 AM</option><option>1:00 PM</option><option>3:30 PM</option><option>6:00 PM</option><option>8:00 PM</option></select></label>
                          </div>
                          <div className="cw-field-row">
                            <label className="cw-field"><span><Users size={11} /> Party Size</span><select value={reserveForm.guests} onChange={e => setReserveForm(f => ({ ...f, guests: e.target.value }))}><option>1 Guest</option><option>2 Guests</option><option>4 Guests</option><option>6 Guests</option></select></label>
                            <label className="cw-field"><span>Seating Preference</span><select value={reserveForm.seating} onChange={e => setReserveForm(f => ({ ...f, seating: e.target.value }))}><option>Window Table</option><option>Garden / Patio</option><option>Private Booth</option><option>Tasting Bar</option></select></label>
                          </div>
                          <button type="submit" className="cw-btn-primary cw-full-btn">Confirm Reservation</button>
                        </form>
                      )}
                    </div>
                  </section>
                )}

                {/* CUSTOM CAKE ENQUIRY (Bakery Cafe) */}
                {activePage.mode === 'cake' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-form-card cwv-single-form">
                      <span className="cw-kicker"><Cake size={12} /> {activePage.kicker}</span>
                      <h3>{activePage.title}</h3>
                      {cakeDone ? (
                        <div className="cw-confirm-box">
                          <Check size={24} />
                          <strong>Enquiry Received — {cakeDone.code}</strong>
                          <p>{cakeDone.occasion} · {cakeDone.flavor} ({cakeDone.servings}) for {cakeDone.date}</p>
                          <button type="button" className="cw-btn-ghost" onClick={() => setCakeDone(null)}>Submit another</button>
                        </div>
                      ) : (
                        <form onSubmit={e => { e.preventDefault(); const code = `CAKE-${Math.floor(1000 + Math.random() * 9000)}`; setCakeDone({ ...cakeForm, code }); showToast('Cake enquiry sent!') }}>
                          <div className="cw-field-row">
                            <label className="cw-field"><span>Your Name</span><input required value={cakeForm.name} onChange={e => setCakeForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" /></label>
                            <label className="cw-field"><span>Occasion</span><select value={cakeForm.occasion} onChange={e => setCakeForm(f => ({ ...f, occasion: e.target.value }))}><option>Birthday</option><option>Anniversary</option><option>Bridal Shower</option><option>Corporate Event</option></select></label>
                          </div>
                          <div className="cw-field-row">
                            <label className="cw-field"><span>Flavor</span><select value={cakeForm.flavor} onChange={e => setCakeForm(f => ({ ...f, flavor: e.target.value }))}><option>Vanilla Berry</option><option>Dark Valrhona Espresso</option><option>Pistachio Rose</option><option>Lemon Elderflower</option></select></label>
                            <label className="cw-field"><span>Servings</span><select value={cakeForm.servings} onChange={e => setCakeForm(f => ({ ...f, servings: e.target.value }))}><option>6–8 Guests</option><option>8–12 Guests</option><option>16–20 Guests</option></select></label>
                          </div>
                          <label className="cw-field"><span>Notes &amp; Inscription</span><input value={cakeForm.notes} onChange={e => setCakeForm(f => ({ ...f, notes: e.target.value }))} placeholder="e.g. Soft blush frosting, Happy Birthday" /></label>
                          <button type="submit" className="cw-btn-primary cw-full-btn">Send Custom Cake Enquiry</button>
                        </form>
                      )}
                    </div>
                  </section>
                )}

                {/* WORKSPACE BOOKING (Industrial Workspace Cafe) */}
                {activePage.mode === 'workspace' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-form-card cwv-single-form">
                      <span className="cw-kicker"><Laptop size={12} /> {activePage.kicker}</span>
                      <h3>{activePage.title}</h3>
                      {deskDone ? (
                        <div className="cw-confirm-box">
                          <Check size={24} />
                          <strong>Workspace Pass Issued — {deskDone.code}</strong>
                          <p>{deskDone.zone} · {deskDone.date} · {deskDone.duration} ({deskDone.callPod})</p>
                          <button type="button" className="cw-btn-ghost" onClick={() => setDeskDone(null)}>Book another desk</button>
                        </div>
                      ) : (
                        <form onSubmit={e => { e.preventDefault(); const code = `DESK-${Math.floor(1000 + Math.random() * 9000)}`; setDeskDone({ ...deskForm, code }); showToast(`Desk booked (${code})`) }}>
                          <div className="cw-field-row">
                            <label className="cw-field"><span>Your Name</span><input required value={deskForm.name} onChange={e => setDeskForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" /></label>
                            <label className="cw-field"><span>Date</span><input type="date" value={deskForm.date} onChange={e => setDeskForm(f => ({ ...f, date: e.target.value }))} /></label>
                          </div>
                          <div className="cw-field-row">
                            <label className="cw-field"><span>Desk Zone</span><select value={deskForm.zone} onChange={e => setDeskForm(f => ({ ...f, zone: e.target.value }))}><option>Quiet Focus Bench</option><option>Team Timber Table</option><option>Monitor Dock Seat</option></select></label>
                            <label className="cw-field"><span>Access Type</span><select value={deskForm.duration} onChange={e => setDeskForm(f => ({ ...f, duration: e.target.value }))}><option>Full Day Pass (₹599)</option><option>Half Day Pass (₹349)</option><option>Monthly Resident (₹4,999)</option></select></label>
                          </div>
                          <label className="cw-field"><span>Add Video Call Pod</span><select value={deskForm.callPod} onChange={e => setDeskForm(f => ({ ...f, callPod: e.target.value }))}><option>No pod needed</option><option>10:00 AM Pod (Free 1 hr)</option><option>2:00 PM Pod (Free 1 hr)</option></select></label>
                          <button type="submit" className="cw-btn-primary cw-full-btn">Reserve Workspace Desk</button>
                        </form>
                      )}
                    </div>
                  </section>
                )}

                {/* CONTACT */}
                {activePage.mode === 'contact' && (
                  <section className="cw-section" style={{ border: 0 }}>
                    <div className="cw-forms-grid">
                      <div className="cw-form-card">
                        <span className="cw-kicker">{activePage.kicker}</span>
                        <h3>{activePage.title}</h3>
                        <div className="cwv-contact-details">
                          <span><MapPin size={15} /> {design.contact.address}</span>
                          <span><Clock size={15} /> {design.contact.hours}</span>
                          <span><Phone size={15} /> {design.contact.phone}</span>
                          <span><Mail size={15} /> {design.contact.email}</span>
                          <span><Instagram size={15} /> @{design.brand.toLowerCase().replace(/[^a-z0-9]/g, '')}</span>
                        </div>
                        <p className="cwv-contact-note">{design.contact.note}</p>
                      </div>
                      <div className="cw-form-card">
                        <span className="cw-kicker">SEND A MESSAGE</span>
                        <h3>Get in touch.</h3>
                        {contactDone ? (
                          <div className="cw-confirm-box compact">
                            <Check size={22} />
                            <strong>Message sent!</strong>
                            <p>Thank you, {contactForm.name || 'guest'}. We’ll respond shortly.</p>
                            <button type="button" className="cw-btn-ghost" onClick={() => setContactDone(false)}>Send another</button>
                          </div>
                        ) : (
                          <form onSubmit={e => { e.preventDefault(); setContactDone(true); showToast('Message sent!') }}>
                            <label className="cw-field"><span>Name</span><input required value={contactForm.name} onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" /></label>
                            <label className="cw-field"><span>Email</span><input required type="email" value={contactForm.email} onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" /></label>
                            <label className="cw-field"><span>Message</span><textarea rows={3} required value={contactForm.message} onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))} placeholder="How can we help?" /></label>
                            <button type="submit" className="cw-btn-primary cw-full-btn">Send Enquiry</button>
                          </form>
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </motion.div>

              {/* Website Footer */}
              <footer className="cw-footer">
                <div className="cw-footer-bottom" style={{ paddingTop: 0 }}>
                  <span>© 2025 {design.brand} · {design.established}</span>
                  <span>{activePage.name} · Page {pageIndex + 1} of {pages.length}</span>
                </div>
              </footer>
            </div>

            {/* Beverage Customizer inside Website Viewport */}
            {customizing && (
              <div className="cw-customizer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setCustomizing(null) }}>
                <div className="cw-customizer" role="dialog" aria-modal="true" aria-label={`Customize ${customizing.name}`}>
                  <button type="button" className="cw-cust-close" onClick={() => setCustomizing(null)}><X size={17} /></button>
                  <span className="cw-kicker">CUSTOMIZE DRINK</span>
                  <h3>{customizing.name}</h3>
                  <p>{customizing.desc}</p>
                  <div className="cw-cust-group">
                    <label>Temperature</label>
                    <div className="cw-pill-row">
                      {beverageOptions.temps.map(t => (
                        <button key={t} type="button" className={customTemp === t ? 'is-active' : ''} onClick={() => setCustomTemp(t)}>
                          {t === 'Hot' ? <Flame size={12} /> : <Snowflake size={12} />} {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="cw-cust-group">
                    <label>Size</label>
                    <div className="cw-pill-row">
                      {beverageOptions.sizes.map(s => (
                        <button key={s.id} type="button" className={customSize === s.id ? 'is-active' : ''} onClick={() => setCustomSize(s.id)}>{s.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="cw-cust-group">
                    <label>Milk</label>
                    <div className="cw-pill-row">
                      {beverageOptions.milks.map(m => (
                        <button key={m.id} type="button" className={customMilk === m.id ? 'is-active' : ''} onClick={() => setCustomMilk(m.id)}>{m.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="cw-cust-group">
                    <label>Extras</label>
                    <div className="cw-pill-row">
                      {beverageOptions.extras.map(ex => (
                        <button
                          key={ex.id}
                          type="button"
                          className={customExtras.includes(ex.id) ? 'is-active' : ''}
                          onClick={() => setCustomExtras(p => p.includes(ex.id) ? p.filter(i => i !== ex.id) : [...p, ex.id])}
                        >
                          {ex.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cw-btn-primary cw-full-btn"
                    onClick={() => {
                      const s = beverageOptions.sizes.find(x => x.id === customSize)?.label.split(' ')[0]
                      const m = beverageOptions.milks.find(x => x.id === customMilk)?.label
                      addToCart({
                        key: `${customizing.id}-${customTemp}-${customSize}-${customMilk}-${customExtras.join(',')}`,
                        name: customizing.name,
                        price: customPrice,
                        options: `${customTemp} · ${s} · ${m}`,
                      })
                      setCustomizing(null)
                    }}
                  >
                    Add to Cart · {formatINR(customPrice)}
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="cwv-side-arrow cwv-side-next"
            onClick={() => goToPage(pageIndex + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Synchronized Page Thumbnail Navigation Strip */}
        <footer className="cwv-thumbs-bar" aria-label="Website page thumbnails">
          <div className="cwv-thumbs" ref={thumbsRef}>
            {pages.map((pg, idx) => (
              <button
                key={pg.id}
                type="button"
                data-page-thumb={idx}
                className={idx === pageIndex ? 'cwv-thumb is-active' : 'cwv-thumb'}
                onClick={() => goToPage(idx)}
              >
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
