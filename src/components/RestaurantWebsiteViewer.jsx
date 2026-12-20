import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Calendar, Check, ChefHat, ChevronLeft, ChevronRight, Clock,
  Copy, Expand, Flame, Mail, MapPin, Maximize2, Menu, Minimize2, Minus,
  Phone, Plus, RotateCcw, Search, ShoppingBag, Sparkles, Star, Trash2,
  Users, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/RestaurantThemes.css'
import '../styles/CafeWebsiteViewer.css'

const spiceLevels = ['Mild', 'Medium', 'Bold', 'Fiery']
const thaliBases = [['Jeera Basmati', 0], ['Saffron Pulao', 60], ['Millet Khichdi', 40]]
const thaliCurries = [['Smoked Butter Chicken', 0], ['Malabar Jackfruit', -40], ['Dal Makhani', -60], ['Goan Prawn Curry', 110]]
const thaliBreads = [['Garlic Naan', 0], ['Truffle Naan', 80], ['Laccha Paratha', 40]]
const thaliSides = ['Mint Raita', 'Charred Papad', 'Mango Chutney', 'Pickled Onions']

const pizzaCrusts = [['Classic Neapolitan', 0], ['Crispy Roman', 40], ['Gluten-Free', 90]]
const pizzaSauces = [['San Marzano Tomato', 0], ['Roasted Garlic Bianca', 40], ['Basil Pesto', 60]]
const pizzaToppings = [['Buffalo Mozzarella', 80], ['Spicy Pepperoni', 110], ['Wild Mushrooms', 70], ['Fresh Basil', 30], ['Truffle Oil', 120], ['Kalamata Olives', 60]]

/**
 * Full-screen interactive multi-page Restaurant Website Presentation Viewer.
 * Reuses the polished presentation chrome & adds cuisine-specific interactive
 * builders (Custom Thali, Custom Pizza, Spice Level, Live Search, Sushi options).
 */
export default function RestaurantWebsiteViewer({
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

  // Menu & Ordering state
  const [menuCat, setMenuCat] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [spiceChoice, setSpiceChoice] = useState('Medium')
  const [cart, setCart] = useState([])
  const [orderDone, setOrderDone] = useState(null)
  const [sushiModal, setSushiModal] = useState(null)
  const [sushiAddons, setSushiAddons] = useState([])

  // Thali builder state
  const [thaliBase, setThaliBase] = useState('Jeera Basmati')
  const [thaliCurry, setThaliCurry] = useState('Smoked Butter Chicken')
  const [thaliBread, setThaliBread] = useState('Garlic Naan')
  const [thaliSide, setThaliSide] = useState('Mint Raita')

  // Pizza builder state
  const [pizzaCrust, setPizzaCrust] = useState('Classic Neapolitan')
  const [pizzaSauce, setPizzaSauce] = useState('San Marzano Tomato')
  const [pizzaTops, setPizzaTops] = useState(['Buffalo Mozzarella', 'Fresh Basil'])

  // Forms
  const [reserveForm, setReserveForm] = useState({ name: '', phone: '', date: '2026-12-23', time: '7:30 PM', guests: '2 Guests', zone: 'Main Dining Room' })
  const [reserveDone, setReserveDone] = useState(null)
  const [eventForm, setEventForm] = useState({ name: '', occasion: 'Private Dinner', guests: '10 Guests', date: '2026-12-30', notes: '' })
  const [eventDone, setEventDone] = useState(null)
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactDone, setContactDone] = useState(false)
  const [copiedCode, setCopiedCode] = useState(null)
  const [toast, setToast] = useState(null)

  const shellRef = useRef(null)
  const pageScrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const savedScrollY = useRef(0)
  const toastTimer = useRef(null)

  const activePage = pages[pageIndex] || pages[0]
  const gallery = design.gallery

  const showToast = msg => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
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
    pageScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    setMobileNavOpen(false)
    thumbsRef.current?.querySelector(`[data-rthumb="${pageIndex}"]`)?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIndex])

  useEffect(() => {
    const onKey = e => {
      if (document.querySelector('.cafe-lightbox')) return
      if (e.key === 'Escape') {
        if (sushiModal) setSushiModal(null)
        else onClose?.()
      } else if (e.key === 'ArrowLeft') {
        setPageIndex(i => (i - 1 + pages.length) % pages.length)
        setZoom(1)
      } else if (e.key === 'ArrowRight') {
        setPageIndex(i => (i + 1) % pages.length)
        setZoom(1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, pages.length, sushiModal])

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

  const addToCart = entry => {
    setOrderDone(null)
    setCart(prev => {
      const hit = prev.find(i => i.key === entry.key)
      if (hit) return prev.map(i => (i.key === entry.key ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, { ...entry, qty: 1 }]
    })
    showToast(`Added ${entry.name}`)
  }

  const filteredMenu = useMemo(() => {
    return design.menu.filter(item => {
      const catOk = menuCat === 'All' || item.category === menuCat
      const q = searchQuery.trim().toLowerCase()
      const qOk = !q || item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [design.menu, menuCat, searchQuery])

  const thaliPrice = useMemo(() => {
    const b = thaliBases.find(x => x[0] === thaliBase)?.[1] || 0
    const c = thaliCurries.find(x => x[0] === thaliCurry)?.[1] || 0
    const br = thaliBreads.find(x => x[0] === thaliBread)?.[1] || 0
    return Math.round(420 + b + c + br)
  }, [thaliBase, thaliBread, thaliCurry])

  const pizzaPrice = useMemo(() => {
    const cr = pizzaCrusts.find(x => x[0] === pizzaCrust)?.[1] || 0
    const sa = pizzaSauces.find(x => x[0] === pizzaSauce)?.[1] || 0
    const tp = pizzaTops.reduce((s, name) => s + (pizzaToppings.find(x => x[0] === name)?.[1] || 0), 0)
    return Math.round(350 + cr + sa + tp)
  }, [pizzaCrust, pizzaSauce, pizzaTops])

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + tax

  return (
    <div className="cwv-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose?.() }}>
      <div ref={shellRef} className="cwv-shell" role="dialog" aria-modal="true" aria-label={`${design.name} presentation viewer`}>
        {/* Top Presentation Controls */}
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

          <div className={`cwv-viewport rwv-theme-${design.palette}`} style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="cwv-browser-chrome">
              <span className="cw-dots"><i /><i /><i /></span>
              <span className="cwv-url-pill">https://{design.domain}/{activePage.id === 'home' ? '' : activePage.id}</span>
              <span className="cwv-zoom-readout">{Math.round(zoom * 100)}%</span>
            </div>

            <div className="cwv-page-scroll" ref={pageScrollRef}>
              <header className="rwv-nav">
                <button type="button" className="rwv-brand" onClick={() => goTo(0)}>
                  <span className="rwv-brand-mark">{design.number}</span>
                  <span>{design.brand}</span>
                </button>
                <nav className={`rwv-links ${mobileNavOpen ? 'is-open' : ''}`}>
                  {pages.map((pg, idx) => (
                    <button key={pg.id} type="button" className={idx === pageIndex ? 'is-active' : ''} onClick={() => goTo(idx)}>{pg.name}</button>
                  ))}
                </nav>
                <div className="cwv-nav-right">
                  {design.features.cart && (
                    <button type="button" className="rwv-cart-btn" onClick={() => goToMode('order')}>
                      <ShoppingBag size={14} /> <span>Cart</span> {cartCount > 0 && <b>{cartCount}</b>}
                    </button>
                  )}
                  <button type="button" className="rwv-mob-btn" aria-label="Toggle mobile menu" onClick={() => setMobileNavOpen(o => !o)}>
                    {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
                  </button>
                </div>
              </header>

              <motion.div key={`${design.id}-${activePage.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }} className="rwv-body">
                {/* HOME */}
                {activePage.mode === 'home' && (
                  <>
                    <section className="rwv-hero">
                      <div className="rwv-hero-copy">
                        <span className="rwv-kicker">{design.hero.eyebrow}</span>
                        <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
                        <p>{design.hero.subcopy}</p>
                        <div className="rwv-hero-btns">
                          <button type="button" className="rwv-btn-pri" onClick={() => goToMode(design.features.thaliBuilder ? 'builder-thali' : design.features.pizzaBuilder ? 'builder-pizza' : design.features.cart ? 'order' : 'reservation')}>
                            {design.hero.ctaPrimary} <ArrowRight size={15} />
                          </button>
                          <button type="button" className="rwv-btn-sec" onClick={() => goToMode(design.features.eventEnquiry && design.id === 'family' ? 'event' : 'menu')}>
                            {design.hero.ctaSecondary}
                          </button>
                        </div>
                        <div className="rwv-stats">
                          {design.mockupStats.map(([v, l]) => <div key={l}><strong>{v}</strong><span>{l}</span></div>)}
                        </div>
                      </div>
                      <div className="rwv-hero-media">
                        <button type="button" className="rwv-photo-btn rwv-main-photo" onClick={() => onOpenLightbox?.(design, 0)}>
                          <img src={getCafePhotoUrl(gallery[0].id, 1100)} alt={gallery[0].title} onError={e => handleCafeImageError(e, gallery[0].title)} />
                          <span className="rwv-photo-hint"><Expand size={11} /> 1 / {gallery.length}</span>
                        </button>
                        <button type="button" className="rwv-photo-btn rwv-sub-photo" onClick={() => onOpenLightbox?.(design, 1)}>
                          <img src={getCafePhotoUrl(gallery[1].id, 650)} alt={gallery[1].title} onError={e => handleCafeImageError(e, gallery[1].title)} />
                          <span className="rwv-photo-hint"><Expand size={10} /> 2 / {gallery.length}</span>
                        </button>
                      </div>
                    </section>

                    <section className="rwv-sec">
                      <div className="rwv-sec-head">
                        <div><span className="rwv-kicker">SIGNATURE HIGHLIGHTS</span><h2>From {design.brand}’s kitchen.</h2></div>
                        <button type="button" className="rwv-link-cta" onClick={() => goToMode('menu')}>Explore full menu <ArrowRight size={14} /></button>
                      </div>
                      <div className="rwv-grid-3">
                        {design.menu.slice(0, 3).map(item => (
                          <article key={item.id} className="rwv-card rwv-food-card">
                            <div className="rwv-food-img">
                              <img src={getCafePhotoUrl(item.image || gallery[0].id, 680, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                              <span className="rwv-food-cat">{item.category}</span>
                            </div>
                            <div className="rwv-food-body">
                              <div className="rwv-card-top"><h3>{item.name}</h3><b>{formatINR(item.price)}</b></div>
                              <p>{item.desc}</p>
                              <button type="button" className="rwv-btn-sec" onClick={() => goToMode('menu')}>View details</button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {/* ABOUT / STORY / PHILOSOPHY */}
                {activePage.mode === 'about' && (
                  <section className="rwv-sec">
                    <div className="rwv-split">
                      <button type="button" className="rwv-photo-btn rwv-tall-photo" onClick={() => onOpenLightbox?.(design, 4)}>
                        <img src={getCafePhotoUrl(gallery[4].id, 900)} alt={gallery[4].title} onError={e => handleCafeImageError(e, gallery[4].title)} />
                        <span className="rwv-photo-hint"><Expand size={12} /> 5 / {gallery.length}</span>
                      </button>
                      <div>
                        <span className="rwv-kicker">{activePage.kicker}</span>
                        <h2>{design.about.title}</h2>
                        <p className="rwv-lead">{design.about.body}</p>
                        <ul className="rwv-check-list">{design.about.highlights.map(h => <li key={h}><Check size={14} /> <span>{h}</span></li>)}</ul>
                      </div>
                    </div>
                    <div className="rwv-grid-3" style={{ marginTop: 28 }}>
                      {design.about.milestones.map(m => (
                        <article key={m.year} className="rwv-card"><span className="rwv-kicker">{m.year}</span><h3>{m.title}</h3><p>{m.text}</p></article>
                      ))}
                    </div>
                  </section>
                )}

                {/* CHEF / TEAM */}
                {activePage.mode === 'chef' && (
                  <section className="rwv-sec">
                    <div className="rwv-split">
                      <div>
                        <span className="rwv-kicker"><ChefHat size={12} /> {activePage.kicker}</span>
                        <h2>{design.chef.name}</h2>
                        <p className="rwv-role">{design.chef.role}</p>
                        <p className="rwv-lead">{design.chef.bio}</p>
                        <blockquote className="rwv-quote">{design.chef.signature}</blockquote>
                      </div>
                      <button type="button" className="rwv-photo-btn rwv-tall-photo" onClick={() => onOpenLightbox?.(design, 3)}>
                        <img src={getCafePhotoUrl(gallery[3].id, 900)} alt={gallery[3].title} onError={e => handleCafeImageError(e, gallery[3].title)} />
                        <span className="rwv-photo-hint"><Expand size={12} /> 4 / {gallery.length}</span>
                      </button>
                    </div>
                    <div className="rwv-grid-3" style={{ marginTop: 26 }}>
                      {design.chef.team.map(([name, role], i) => (
                        <article key={name} className="rwv-card"><span className="rwv-kicker">0{i + 1} · TEAM</span><h3>{name}</h3><p>{role}</p></article>
                      ))}
                    </div>
                  </section>
                )}

                {/* MENU (With Category Filters, Live Search, Spice Level & Cart/Sushi Customizer) */}
                {activePage.mode === 'menu' && (
                  <section className="rwv-sec">
                    <div className="rwv-sec-head">
                      <div><span className="rwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div>
                      <div className="rwv-filters">
                        {design.menuCategories.map(cat => (
                          <button key={cat} type="button" className={menuCat === cat ? 'is-active' : ''} onClick={() => setMenuCat(cat)}>{cat}</button>
                        ))}
                      </div>
                    </div>

                    {design.features.search && (
                      <div className="rwv-search-bar">
                        <Search size={15} />
                        <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search Indian, Chinese, Italian, Continental dishes..." />
                        {searchQuery && <button type="button" onClick={() => setSearchQuery('')}><X size={14} /></button>}
                      </div>
                    )}

                    {design.features.spice && (
                      <div className="rwv-spice-bar">
                        <span><Flame size={13} /> Spice Level:</span>
                        {spiceLevels.map(lvl => (
                          <button key={lvl} type="button" className={spiceChoice === lvl ? 'is-active' : ''} onClick={() => setSpiceChoice(lvl)}>{lvl}</button>
                        ))}
                      </div>
                    )}

                    <div className={`rwv-grid-3 rwv-menu-style-${design.palette}`}>
                      {filteredMenu.map(item => (
                        <article key={item.id} className="rwv-card rwv-food-card">
                          <div className="rwv-food-img">
                            <img src={getCafePhotoUrl(item.image || gallery[0].id, 720, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                            <span className="rwv-food-cat">{item.category}</span>
                            {item.badge && <em className="rwv-food-badge">{item.badge}</em>}
                          </div>
                          <div className="rwv-food-body">
                            <div className="rwv-card-top">
                              <h3>{item.name}</h3>
                              <b>{formatINR(item.price)}</b>
                            </div>
                            <p>{item.desc}</p>
                            {design.features.cart && (
                              <div className="rwv-card-actions">
                                {design.features.sushiCustom && item.category === 'Sushi Rolls' && (
                                  <button type="button" className="rwv-btn-sec" onClick={() => { setSushiModal(item); setSushiAddons([]) }}>Customize</button>
                                )}
                                <button
                                  type="button"
                                  className="rwv-btn-pri"
                                  onClick={() => addToCart({
                                    key: `${item.id}-${design.features.spice ? spiceChoice : 'std'}`,
                                    name: item.name,
                                    price: item.price,
                                    options: design.features.spice ? `Spice: ${spiceChoice}` : item.category,
                                  })}
                                >
                                  <Plus size={13} /> Add to Cart
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      ))}
                      {filteredMenu.length === 0 && <p className="rwv-empty">No dishes match “{searchQuery}”. Try another cuisine or keyword.</p>}
                    </div>
                  </section>
                )}

                {/* HIGHLIGHTS / FISH / PASTA / DRINKS */}
                {activePage.mode === 'highlights' && (
                  <section className="rwv-sec">
                    <div className="rwv-sec-head">
                      <div><span className="rwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div>
                      <button type="button" className="rwv-link-cta" onClick={() => goToMode('menu')}>Full menu <ArrowRight size={14} /></button>
                    </div>
                    <div className="rwv-grid-3">
                      {design.menu.slice(1, 4).map((item, idx) => {
                        const photo = item.image || gallery[(idx + 2) % gallery.length].id
                        return (
                          <article key={item.id} className="rwv-media-card">
                            <button type="button" className="rwv-photo-btn rwv-card-img" onClick={() => onOpenLightbox?.(design, (idx + 2) % gallery.length)}>
                              <img src={getCafePhotoUrl(photo, 760)} alt={item.name} onError={e => handleCafeImageError(e, item.name)} />
                              <span className="rwv-photo-hint"><Expand size={11} /></span>
                            </button>
                            <div className="rwv-media-body">
                              <div className="rwv-card-top"><span>{item.category}</span><b>{formatINR(item.price)}</b></div>
                              <h3>{item.name}</h3>
                              <p>{item.desc}</p>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </section>
                )}

                {/* EXPERIENCE / LIVE MUSIC / CATCH OF THE DAY */}
                {activePage.mode === 'experience' && (
                  <section className="rwv-sec">
                    <div className="rwv-sec-head"><div><span className="rwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="rwv-grid-3">
                      {design.experienceItems.map((exp, idx) => (
                        <article key={exp.title} className="rwv-media-card">
                          <button type="button" className="rwv-photo-btn rwv-card-img" onClick={() => onOpenLightbox?.(design, idx % gallery.length)}>
                            <img src={getCafePhotoUrl(gallery[idx % gallery.length].id, 760)} alt={exp.title} onError={e => handleCafeImageError(e, exp.title)} />
                            <span className="rwv-photo-hint"><Expand size={11} /></span>
                          </button>
                          <div className="rwv-media-body">
                            <span className="rwv-kicker">0{idx + 1}</span>
                            <h3>{exp.title}</h3>
                            <p>{exp.detail}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* OFFERS / PACKAGES / PLATTERS */}
                {activePage.mode === 'offers' && (
                  <section className="rwv-sec">
                    <div className="rwv-sec-head"><div><span className="rwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="rwv-grid-2">
                      {design.offers.map(o => (
                        <article key={o.code} className="rwv-offer-card">
                          <div><span className="rwv-kicker"><Sparkles size={12} /> {o.valid}</span><h3>{o.title}</h3><p>{o.desc}</p></div>
                          <button type="button" className="rwv-code-btn" onClick={() => { navigator.clipboard?.writeText(o.code).catch(() => {}); setCopiedCode(o.code); showToast(`Copied ${o.code}`); window.setTimeout(() => setCopiedCode(null), 1600) }}>
                            <code>{o.code}</code> {copiedCode === o.code ? <Check size={13} /> : <Copy size={13} />}
                          </button>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* CUSTOM THALI BUILDER (Modern Indian) */}
                {activePage.mode === 'builder-thali' && (
                  <section className="rwv-sec">
                    <div className="rwv-builder-card">
                      <span className="rwv-kicker">{activePage.kicker}</span>
                      <h2>{activePage.title}</h2>
                      <div className="rwv-builder-group"><label>1. Rice Base</label><div className="rwv-pill-row">{thaliBases.map(([n, d]) => <button key={n} type="button" className={thaliBase === n ? 'is-active' : ''} onClick={() => setThaliBase(n)}>{n} {d ? `(+${formatINR(d)})` : ''}</button>)}</div></div>
                      <div className="rwv-builder-group"><label>2. Main Curry</label><div className="rwv-pill-row">{thaliCurries.map(([n, d]) => <button key={n} type="button" className={thaliCurry === n ? 'is-active' : ''} onClick={() => setThaliCurry(n)}>{n} {d > 0 ? `(+${formatINR(d)})` : d < 0 ? `(-${formatINR(Math.abs(d))})` : ''}</button>)}</div></div>
                      <div className="rwv-builder-group"><label>3. Hearth Bread</label><div className="rwv-pill-row">{thaliBreads.map(([n, d]) => <button key={n} type="button" className={thaliBread === n ? 'is-active' : ''} onClick={() => setThaliBread(n)}>{n} {d ? `(+${formatINR(d)})` : ''}</button>)}</div></div>
                      <div className="rwv-builder-group"><label>4. Accompaniment &amp; Spice</label><div className="rwv-pill-row">{thaliSides.map(s => <button key={s} type="button" className={thaliSide === s ? 'is-active' : ''} onClick={() => setThaliSide(s)}>{s}</button>)}</div><div className="rwv-pill-row" style={{ marginTop: 8 }}>{spiceLevels.map(s => <button key={s} type="button" className={spiceChoice === s ? 'is-active' : ''} onClick={() => setSpiceChoice(s)}><Flame size={11} /> {s}</button>)}</div></div>
                      <button type="button" className="rwv-btn-pri" onClick={() => { addToCart({ key: `thali-${thaliBase}-${thaliCurry}-${thaliBread}-${spiceChoice}`, name: 'Custom Modern Thali', price: thaliPrice, options: `${thaliBase} · ${thaliCurry} · ${thaliBread} · ${spiceChoice}` }); goToMode('order') }}>
                        Add Custom Thali to Cart · {formatINR(thaliPrice)} <ArrowRight size={14} />
                      </button>
                    </div>
                  </section>
                )}

                {/* CUSTOM PIZZA BUILDER (Italian) */}
                {activePage.mode === 'builder-pizza' && (
                  <section className="rwv-sec">
                    <div className="rwv-builder-card">
                      <span className="rwv-kicker">{activePage.kicker}</span>
                      <h2>{activePage.title}</h2>
                      <div className="rwv-builder-group"><label>1. Dough / Crust</label><div className="rwv-pill-row">{pizzaCrusts.map(([n, d]) => <button key={n} type="button" className={pizzaCrust === n ? 'is-active' : ''} onClick={() => setPizzaCrust(n)}>{n} {d ? `(+${formatINR(d)})` : ''}</button>)}</div></div>
                      <div className="rwv-builder-group"><label>2. Base Sauce</label><div className="rwv-pill-row">{pizzaSauces.map(([n, d]) => <button key={n} type="button" className={pizzaSauce === n ? 'is-active' : ''} onClick={() => setPizzaSauce(n)}>{n} {d ? `(+${formatINR(d)})` : ''}</button>)}</div></div>
                      <div className="rwv-builder-group"><label>3. Toppings (pick any)</label><div className="rwv-pill-row">{pizzaToppings.map(([n, d]) => <button key={n} type="button" className={pizzaTops.includes(n) ? 'is-active' : ''} onClick={() => setPizzaTops(p => p.includes(n) ? p.filter(x => x !== n) : [...p, n])}>{n} (+{formatINR(d)})</button>)}</div></div>
                      <button type="button" className="rwv-btn-pri" onClick={() => { addToCart({ key: `pizza-${pizzaCrust}-${pizzaSauce}-${pizzaTops.sort().join(',')}`, name: 'Custom Wood-Fired Pizza', price: pizzaPrice, options: `${pizzaCrust} · ${pizzaSauce} · ${pizzaTops.join(', ') || 'No toppings'}` }); goToMode('order') }}>
                        Add Custom Pizza to Cart · {formatINR(pizzaPrice)} <ArrowRight size={14} />
                      </button>
                    </div>
                  </section>
                )}

                {/* GALLERY (6 Unique Cuisine Photos → Fullscreen CafeLightbox) */}
                {activePage.mode === 'gallery' && (
                  <section className="rwv-sec">
                    <div className="rwv-sec-head">
                      <div><span className="rwv-kicker">{activePage.kicker} · {gallery.length} UNIQUE PHOTOS</span><h2>{activePage.title}</h2></div>
                      <button type="button" className="rwv-btn-pri" onClick={() => onOpenLightbox?.(design, 0)}><Expand size={14} /> Open Lightbox</button>
                    </div>
                    <div className="rwv-grid-3">
                      {gallery.map((ph, i) => (
                        <button key={ph.id} type="button" className="rwv-photo-btn rwv-gal-tile" onClick={() => onOpenLightbox?.(design, i)}>
                          <img src={getCafePhotoUrl(ph.id, 780)} alt={ph.title} onError={e => handleCafeImageError(e, ph.title)} />
                          <span className="rwv-gal-cap"><small>{String(i + 1).padStart(2, '0')} · {ph.category}</small><strong>{ph.title}</strong></span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* REVIEWS */}
                {activePage.mode === 'reviews' && (
                  <section className="rwv-sec">
                    <div className="rwv-sec-head"><div><span className="rwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="rwv-grid-3">
                      {(design.reviews || [
                        { quote: 'Thoughtful cooking, welcoming room, and hospitality that feels genuinely effortless.', author: 'Mira S.', role: 'Dinner Guest' },
                        { quote: 'Every course arrived beautifully timed. Already booked our return visit.', author: 'Daniel P.', role: 'Local Regular' },
                        { quote: 'Warm lighting, standout flavors, and the exact atmosphere we wanted.', author: 'Leah K.', role: 'Guest' },
                      ]).map(r => (
                        <blockquote key={r.author} className="cwv-review-card">
                          <div className="cwv-stars"><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /></div>
                          <p>“{r.quote}”</p>
                          <footer><strong>{r.author}</strong><span>{r.role}</span></footer>
                        </blockquote>
                      ))}
                    </div>
                  </section>
                )}

                {/* ORDERING CART */}
                {activePage.mode === 'order' && (
                  <section className="rwv-sec">
                    <div className="rwv-sec-head"><div><span className="rwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="rwv-order-grid">
                      <div className="rwv-panel">
                        {orderDone ? (
                          <div className="rwv-confirm"><Check size={28} /><h3>Order Confirmed — #{orderDone.id}</h3><p>{orderDone.count} item(s) · Total <strong>{formatINR(orderDone.total)}</strong></p><button type="button" className="rwv-btn-sec" onClick={() => setOrderDone(null)}>New order</button></div>
                        ) : cart.length === 0 ? (
                          <div className="rwv-confirm"><ShoppingBag size={28} /><p>Your cart is empty. Add items from the menu or custom builder.</p><button type="button" className="rwv-btn-pri" onClick={() => goToMode('menu')}>Browse Menu</button></div>
                        ) : cart.map(item => (
                          <div key={item.key} className="rwv-cart-row">
                            <div><strong>{item.name}</strong><small>{item.options}</small></div>
                            <div className="rwv-qty">
                              <button type="button" onClick={() => setCart(p => p.map(i => i.key === item.key ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0))}><Minus size={12} /></button>
                              <span>{item.qty}</span>
                              <button type="button" onClick={() => setCart(p => p.map(i => i.key === item.key ? { ...i, qty: i.qty + 1 } : i))}><Plus size={12} /></button>
                            </div>
                            <b>{formatINR(item.price * item.qty)}</b>
                            <button type="button" className="rwv-trash" onClick={() => setCart(p => p.filter(i => i.key !== item.key))}><Trash2 size={14} /></button>
                          </div>
                        ))}
                      </div>
                      <aside className="rwv-panel">
                        <h3>Order Summary</h3>
                        <div className="rwv-totals"><div><span>Subtotal</span><span>{formatINR(subtotal)}</span></div><div><span>GST (5%)</span><span>{formatINR(tax)}</span></div><div className="is-bold"><strong>Total</strong><strong>{formatINR(total)}</strong></div></div>
                        <button type="button" className="rwv-btn-pri rwv-full" disabled={!cart.length} onClick={() => { const id = `${design.number}-${Math.floor(1000 + Math.random() * 9000)}`; setOrderDone({ id, count: cartCount, total }); setCart([]); showToast(`Order #${id} confirmed`) }}>Place Demo Order</button>
                      </aside>
                    </div>
                  </section>
                )}

                {/* RESERVATION */}
                {activePage.mode === 'reservation' && (
                  <section className="rwv-sec">
                    <div className="rwv-panel rwv-form-wrap">
                      <span className="rwv-kicker"><Calendar size={12} /> {activePage.kicker}</span>
                      <h2>{activePage.title}</h2>
                      {reserveDone ? (
                        <div className="rwv-confirm"><Check size={26} /><strong>Table Reserved — {reserveDone.code}</strong><p>{reserveDone.guests} · {reserveDone.date} at {reserveDone.time} ({reserveDone.zone})</p><button type="button" className="rwv-btn-sec" onClick={() => setReserveDone(null)}>Book another</button></div>
                      ) : (
                        <form onSubmit={e => { e.preventDefault(); const code = `RES-${Math.floor(1000 + Math.random() * 9000)}`; setReserveDone({ ...reserveForm, code }); showToast(`Reserved ${code}`) }}>
                          <div className="rwv-form-row"><label>Name<input required value={reserveForm.name} onChange={e => setReserveForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" /></label><label>Phone<input required value={reserveForm.phone} onChange={e => setReserveForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1 555-0100" /></label></div>
                          <div className="rwv-form-row"><label>Date<input type="date" value={reserveForm.date} onChange={e => setReserveForm(f => ({ ...f, date: e.target.value }))} /></label><label>Time<select value={reserveForm.time} onChange={e => setReserveForm(f => ({ ...f, time: e.target.value }))}><option>12:30 PM</option><option>6:00 PM</option><option>7:30 PM</option><option>9:00 PM</option></select></label></div>
                          <div className="rwv-form-row"><label><Users size={11} /> Party Size<select value={reserveForm.guests} onChange={e => setReserveForm(f => ({ ...f, guests: e.target.value }))}><option>2 Guests</option><option>4 Guests</option><option>6 Guests</option><option>8+ Guests</option></select></label><label>Seating Area<select value={reserveForm.zone} onChange={e => setReserveForm(f => ({ ...f, zone: e.target.value }))}><option>Main Dining Room</option><option>Terrace / Patio</option><option>Private Booth</option><option>Window Seat</option></select></label></div>
                          <button type="submit" className="rwv-btn-pri rwv-full">Confirm Reservation</button>
                        </form>
                      )}
                    </div>
                  </section>
                )}

                {/* SPECIAL EVENT / PRIVATE DINING / BIRTHDAY ENQUIRY */}
                {activePage.mode === 'event' && (
                  <section className="rwv-sec">
                    <div className="rwv-panel rwv-form-wrap">
                      <span className="rwv-kicker"><Sparkles size={12} /> {activePage.kicker}</span>
                      <h2>{activePage.title}</h2>
                      {eventDone ? (
                        <div className="rwv-confirm"><Check size={26} /><strong>Enquiry Sent — {eventDone.code}</strong><p>{eventDone.occasion} for {eventDone.guests} on {eventDone.date}</p><button type="button" className="rwv-btn-sec" onClick={() => setEventDone(null)}>Submit another</button></div>
                      ) : (
                        <form onSubmit={e => { e.preventDefault(); const code = `EVT-${Math.floor(1000 + Math.random() * 9000)}`; setEventDone({ ...eventForm, code }); showToast('Event enquiry submitted') }}>
                          <div className="rwv-form-row"><label>Your Name<input required value={eventForm.name} onChange={e => setEventForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" /></label><label>Occasion<select value={eventForm.occasion} onChange={e => setEventForm(f => ({ ...f, occasion: e.target.value }))}><option>Private Dinner</option><option>Birthday Celebration</option><option>Anniversary</option><option>Corporate Gathering</option></select></label></div>
                          <div className="rwv-form-row"><label>Guests<select value={eventForm.guests} onChange={e => setEventForm(f => ({ ...f, guests: e.target.value }))}><option>6–10 Guests</option><option>10–18 Guests</option><option>20–30 Guests</option><option>Full Buyout</option></select></label><label>Preferred Date<input type="date" value={eventForm.date} onChange={e => setEventForm(f => ({ ...f, date: e.target.value }))} /></label></div>
                          <label>Special Requests<textarea rows={3} value={eventForm.notes} onChange={e => setEventForm(f => ({ ...f, notes: e.target.value }))} placeholder="Cake, live music, custom menu notes..." /></label>
                          <button type="submit" className="rwv-btn-pri rwv-full">Send Event Enquiry</button>
                        </form>
                      )}
                    </div>
                  </section>
                )}

                {/* CONTACT */}
                {activePage.mode === 'contact' && (
                  <section className="rwv-sec">
                    <div className="rwv-grid-2">
                      <div className="rwv-panel">
                        <span className="rwv-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                        <div className="rwv-contact-list">
                          <span><MapPin size={14} /> {design.contact.address}</span>
                          <span><Clock size={14} /> {design.contact.hours}</span>
                          <span><Phone size={14} /> {design.contact.phone}</span>
                          <span><Mail size={14} /> {design.contact.email}</span>
                        </div>
                        <p className="rwv-note">{design.contact.note}</p>
                      </div>
                      <div className="rwv-panel">
                        <span className="rwv-kicker">CONTACT FORM</span>
                        <h3>Send us a note.</h3>
                        {contactDone ? (
                          <div className="rwv-confirm"><Check size={24} /><strong>Message received!</strong><p>We’ll get back to you shortly.</p><button type="button" className="rwv-btn-sec" onClick={() => setContactDone(false)}>Send another</button></div>
                        ) : (
                          <form onSubmit={e => { e.preventDefault(); setContactDone(true); showToast('Message sent!') }}>
                            <label>Name<input required value={contactForm.name} onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))} /></label>
                            <label>Email<input required type="email" value={contactForm.email} onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))} /></label>
                            <label>Message<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))} /></label>
                            <button type="submit" className="rwv-btn-pri rwv-full">Send Message</button>
                          </form>
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </motion.div>

              <footer className="rwv-foot">
                <span>© 2025 {design.brand} · {design.established}</span>
                <span>{activePage.name} · Page {pageIndex + 1} of {pages.length}</span>
              </footer>
            </div>

            {sushiModal && (
              <div className="cw-customizer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setSushiModal(null) }}>
                <div className="cw-customizer" role="dialog" aria-modal="true" style={{ background: 'var(--rw-surface)', color: 'var(--rw-ink)', borderColor: 'var(--rw-line)' }}>
                  <button type="button" className="cw-cust-close" onClick={() => setSushiModal(null)}><X size={17} /></button>
                  <span className="rwv-kicker">CUSTOMIZE ROLL</span>
                  <h3>{sushiModal.name}</h3>
                  <div className="rwv-pill-row" style={{ margin: '14px 0 18px' }}>
                    {[['Spicy Mayo (+₹40)', 40], ['Extra Avocado (+₹80)', 80], ['GF Tamari (Free)', 0], ['Crispy Tempura Flakes (+₹40)', 40]].map(([lbl, cost]) => (
                      <button key={lbl} type="button" className={sushiAddons.includes(lbl) ? 'is-active' : ''} onClick={() => setSushiAddons(a => a.includes(lbl) ? a.filter(x => x !== lbl) : [...a, lbl])}>{lbl}</button>
                    ))}
                  </div>
                  <button type="button" className="rwv-btn-pri rwv-full" onClick={() => {
                    const extraCost = sushiAddons.reduce((s, lbl) => s + (lbl.includes('₹80') ? 80 : lbl.includes('₹40') ? 40 : 0), 0)
                    addToCart({ key: `${sushiModal.id}-${sushiAddons.join(',')}`, name: sushiModal.name, price: sushiModal.price + extraCost, options: sushiAddons.join(' · ') || 'Standard Roll' })
                    setSushiModal(null)
                  }}>Add Customized Roll</button>
                </div>
              </div>
            )}
          </div>

          <button type="button" className="cwv-side-arrow cwv-side-next" onClick={() => goTo(pageIndex + 1)} aria-label="Next page"><ChevronRight size={24} /></button>
        </div>

        <footer className="cwv-thumbs-bar">
          <div className="cwv-thumbs" ref={thumbsRef}>
            {pages.map((pg, idx) => (
              <button key={pg.id} type="button" data-rthumb={idx} className={idx === pageIndex ? 'cwv-thumb is-active' : 'cwv-thumb'} onClick={() => goTo(idx)}>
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
