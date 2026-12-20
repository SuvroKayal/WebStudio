import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Cake, Check, ChevronLeft, ChevronRight, Clock, Copy, Expand,
  Mail, MapPin, Maximize2, Menu, Minimize2, Minus, Phone, Plus, RotateCcw,
  Search, ShoppingBag, Sparkles, Star, Trash2, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/BakeryThemes.css'
import '../styles/CafeWebsiteViewer.css'

const cakeSizes = [['0.5 kg (Serves 4–6)', 999], ['1 kg (Serves 8–10)', 1499], ['2 kg Two-Tier (Serves 18)', 3299], ['3 kg Grand Tier (Serves 30)', 4999]]
const cakeFlavours = [['Vanilla Bean Berry', 0], ['Belgian Dark Chocolate', 200], ['Pistachio Rose', 300], ['Lemon Elderflower', 150], ['Salted Caramel Crunch', 250]]
const cakeOccasions = ['Birthday', 'Wedding', 'Anniversary', 'Baby Shower', 'Corporate Event']

export default function BakeryWebsiteViewer({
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

  const [catFilter, setCatFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState([])
  const [orderDone, setOrderDone] = useState(null)

  // Custom Cake Builder state
  const [cakeSize, setCakeSize] = useState(cakeSizes[1][0])
  const [cakeFlavour, setCakeFlavour] = useState(cakeFlavours[0][0])
  const [cakeOccasion, setCakeOccasion] = useState('Birthday')
  const [cakeDate, setCakeDate] = useState('2026-12-28')
  const [cakeNote, setCakeNote] = useState('')
  const [cakeBuiltDone, setCakeBuiltDone] = useState(null)

  // Enquiry & Contact forms
  const [enqForm, setEnqForm] = useState({ name: '', occasion: 'Birthday', servings: '8–12 Guests', date: '2026-12-28', notes: '' })
  const [enqDone, setEnqDone] = useState(null)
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
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    setMobileNavOpen(false)
    thumbsRef.current?.querySelector(`[data-bthumb="${pageIndex}"]`)?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIndex])

  useEffect(() => {
    const onKey = e => {
      if (document.querySelector('.cafe-lightbox')) return
      if (e.key === 'Escape') onClose?.()
      else if (e.key === 'ArrowLeft') { setPageIndex(i => (i - 1 + pages.length) % pages.length); setZoom(1) }
      else if (e.key === 'ArrowRight') { setPageIndex(i => (i + 1) % pages.length); setZoom(1) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, pages.length])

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

  const filteredProducts = useMemo(() => {
    return design.products.filter(item => {
      const catOk = catFilter === 'All' || item.category === catFilter
      const q = searchQuery.trim().toLowerCase()
      const qOk = !q || item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [catFilter, design.products, searchQuery])

  const customCakeTotal = useMemo(() => {
    const base = cakeSizes.find(x => x[0] === cakeSize)?.[1] || 1499
    const add = cakeFlavours.find(x => x[0] === cakeFlavour)?.[1] || 0
    return base + add
  }, [cakeFlavour, cakeSize])

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const gst = Math.round(subtotal * 0.05)
  const total = subtotal + gst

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

          <div className={`cwv-viewport bwv-theme-${design.palette}`} style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="cwv-browser-chrome">
              <span className="cw-dots"><i /><i /><i /></span>
              <span className="cwv-url-pill">https://{design.domain}/{activePage.id === 'home' ? '' : activePage.id}</span>
              <span className="cwv-zoom-readout">{Math.round(zoom * 100)}%</span>
            </div>

            <div className="cwv-page-scroll" ref={scrollRef}>
              <header className="bwv-nav">
                <button type="button" className="bwv-brand" onClick={() => goTo(0)}>
                  <span className="bwv-brand-mark">{design.number}</span>
                  <span>{design.brand}</span>
                </button>
                <nav className={`bwv-links ${mobileNavOpen ? 'is-open' : ''}`}>
                  {pages.map((pg, idx) => (
                    <button key={pg.id} type="button" className={idx === pageIndex ? 'is-active' : ''} onClick={() => goTo(idx)}>{pg.name}</button>
                  ))}
                </nav>
                <div className="cwv-nav-right">
                  {design.features.cart && (
                    <button type="button" className="bwv-cart-btn" onClick={() => goToMode('order')}>
                      <ShoppingBag size={14} /> <span>Cart</span> {cartCount > 0 && <b>{cartCount}</b>}
                    </button>
                  )}
                  <button type="button" className="bwv-mob-btn" aria-label="Toggle mobile menu" onClick={() => setMobileNavOpen(o => !o)}>
                    {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
                  </button>
                </div>
              </header>

              <motion.div key={`${design.id}-${activePage.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }} className="bwv-body">
                {/* HOME */}
                {activePage.mode === 'home' && (
                  <>
                    <section className="bwv-hero">
                      <div className="bwv-hero-copy">
                        <span className="bwv-kicker">{design.hero.eyebrow}</span>
                        <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
                        <p>{design.hero.subcopy}</p>
                        <div className="bwv-hero-btns">
                          <button type="button" className="bwv-btn-pri" onClick={() => goToMode(design.features.cakeBuilder ? 'builder-cake' : design.features.cart ? 'menu' : design.features.cakeEnquiry ? 'cake-enquiry' : 'menu')}>
                            {design.hero.ctaPrimary} <ArrowRight size={15} />
                          </button>
                          <button type="button" className="bwv-btn-sec" onClick={() => goToMode(design.features.cakeBuilder ? 'gallery' : 'about')}>
                            {design.hero.ctaSecondary}
                          </button>
                        </div>
                        <div className="bwv-stats">
                          {design.mockupStats.map(([v, l]) => <div key={l}><strong>{v}</strong><span>{l}</span></div>)}
                        </div>
                      </div>
                      <div className="bwv-hero-media">
                        <button type="button" className="bwv-photo-btn bwv-main-photo" onClick={() => onOpenLightbox?.(design, 0)}>
                          <img src={getCafePhotoUrl(gallery[0].id, 1100)} alt={gallery[0].title} onError={e => handleCafeImageError(e, gallery[0].title)} />
                          <span className="bwv-photo-hint"><Expand size={11} /> 1 / {gallery.length}</span>
                        </button>
                        <button type="button" className="bwv-photo-btn bwv-sub-photo" onClick={() => onOpenLightbox?.(design, 1)}>
                          <img src={getCafePhotoUrl(gallery[1].id, 650)} alt={gallery[1].title} onError={e => handleCafeImageError(e, gallery[1].title)} />
                          <span className="bwv-photo-hint"><Expand size={10} /> 2 / {gallery.length}</span>
                        </button>
                      </div>
                    </section>

                    <section className="bwv-sec">
                      <div className="bwv-sec-head">
                        <div><span className="bwv-kicker">FRESH FROM THE OVEN</span><h2>Signature products.</h2></div>
                        <button type="button" className="bwv-link-cta" onClick={() => goToMode('menu')}>View full menu <ArrowRight size={14} /></button>
                      </div>
                      <div className="bwv-grid-3">
                        {design.products.slice(0, 3).map(item => (
                          <article key={item.id} className="bwv-prod-card">
                            <div className="bwv-prod-img">
                              <img src={getCafePhotoUrl(item.image, 680, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                              <span className="bwv-prod-cat">{item.category}</span>
                            </div>
                            <div className="bwv-prod-body">
                              <div className="bwv-prod-top"><h3>{item.name}</h3><b>{formatINR(item.price)}</b></div>
                              <p>{item.desc}</p>
                              <button type="button" className="bwv-btn-sec" onClick={() => goToMode('menu')}>Explore item</button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {/* ABOUT */}
                {activePage.mode === 'about' && (
                  <section className="bwv-sec">
                    <div className="bwv-split">
                      <button type="button" className="bwv-photo-btn bwv-tall-photo" onClick={() => onOpenLightbox?.(design, 3)}>
                        <img src={getCafePhotoUrl(gallery[3].id, 900)} alt={gallery[3].title} onError={e => handleCafeImageError(e, gallery[3].title)} />
                        <span className="bwv-photo-hint"><Expand size={12} /> 4 / {gallery.length}</span>
                      </button>
                      <div>
                        <span className="bwv-kicker">{activePage.kicker}</span>
                        <h2>{design.about.title}</h2>
                        <p className="bwv-lead">{design.about.body}</p>
                        <ul className="bwv-check-list">{design.about.highlights.map(h => <li key={h}><Check size={14} /> <span>{h}</span></li>)}</ul>
                      </div>
                    </div>
                    <div className="bwv-grid-3" style={{ marginTop: 26 }}>
                      {design.about.milestones.map(m => (
                        <article key={m.year} className="bwv-card"><span className="bwv-kicker">{m.year}</span><h3>{m.title}</h3><p>{m.text}</p></article>
                      ))}
                    </div>
                  </section>
                )}

                {/* MENU / PRODUCT COLLECTION (Always with relevant product photographs + INR) */}
                {activePage.mode === 'menu' && (
                  <section className="bwv-sec">
                    <div className="bwv-sec-head">
                      <div><span className="bwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div>
                      <div className="bwv-filters">
                        {design.productCategories.map(cat => (
                          <button key={cat} type="button" className={catFilter === cat ? 'is-active' : ''} onClick={() => setCatFilter(cat)}>{cat}</button>
                        ))}
                      </div>
                    </div>

                    {design.features.search && (
                      <div className="bwv-search-bar">
                        <Search size={15} />
                        <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search cakes, croissants, breads, brownies..." />
                        {searchQuery && <button type="button" onClick={() => setSearchQuery('')}><X size={14} /></button>}
                      </div>
                    )}

                    <div className={`bwv-grid-3 bwv-menu-style-${design.palette}`}>
                      {filteredProducts.map(item => (
                        <article key={item.id} className="bwv-prod-card">
                          <div className="bwv-prod-img">
                            <img src={getCafePhotoUrl(item.image, 720, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                            <span className="bwv-prod-cat">{item.category}</span>
                            {item.badge && <em className="bwv-prod-badge">{item.badge}</em>}
                          </div>
                          <div className="bwv-prod-body">
                            <div className="bwv-prod-top"><h3>{item.name}</h3><b>{formatINR(item.price)}</b></div>
                            <p>{item.desc}</p>
                            {design.features.cart && (
                              <button type="button" className="bwv-btn-pri bwv-full" onClick={() => addToCart({ key: item.id, name: item.name, price: item.price, options: item.category, image: item.image })}>
                                <Plus size={13} /> Add to Cart
                              </button>
                            )}
                          </div>
                        </article>
                      ))}
                      {filteredProducts.length === 0 && <p className="bwv-empty">No bakes match “{searchQuery}”. Try another filter.</p>}
                    </div>
                  </section>
                )}

                {/* HIGHLIGHTS / SIGNATURE PRODUCTS */}
                {activePage.mode === 'highlights' && (
                  <section className="bwv-sec">
                    <div className="bwv-sec-head">
                      <div><span className="bwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div>
                      <button type="button" className="bwv-link-cta" onClick={() => goToMode('menu')}>Full collection <ArrowRight size={14} /></button>
                    </div>
                    <div className="bwv-grid-3">
                      {design.products.slice(0, 3).map(item => (
                        <article key={item.id} className="bwv-prod-card">
                          <div className="bwv-prod-img">
                            <img src={getCafePhotoUrl(item.image, 760, 82)} alt={item.name} onError={e => handleCafeImageError(e, item.name)} />
                            <span className="bwv-prod-cat">{item.category}</span>
                          </div>
                          <div className="bwv-prod-body">
                            <div className="bwv-prod-top"><h3>{item.name}</h3><b>{formatINR(item.price)}</b></div>
                            <p>{item.desc}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* EXPERIENCE / PROCESS / SEASONAL */}
                {activePage.mode === 'experience' && (
                  <section className="bwv-sec">
                    <div className="bwv-sec-head"><div><span className="bwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="bwv-grid-3">
                      {design.experienceItems.map((exp, idx) => (
                        <article key={exp.title} className="bwv-prod-card">
                          <button type="button" className="bwv-photo-btn bwv-prod-img" onClick={() => onOpenLightbox?.(design, idx % gallery.length)}>
                            <img src={getCafePhotoUrl(gallery[idx % gallery.length].id, 760)} alt={exp.title} onError={e => handleCafeImageError(e, exp.title)} />
                            <span className="bwv-photo-hint"><Expand size={11} /></span>
                          </button>
                          <div className="bwv-prod-body">
                            <span className="bwv-kicker">0{idx + 1}</span>
                            <h3>{exp.title}</h3>
                            <p>{exp.detail}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* OFFERS */}
                {activePage.mode === 'offers' && (
                  <section className="bwv-sec">
                    <div className="bwv-sec-head"><div><span className="bwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="bwv-grid-2">
                      {design.offers.map(o => (
                        <article key={o.code} className="bwv-offer-card">
                          <div><span className="bwv-kicker"><Sparkles size={12} /> {o.valid}</span><h3>{o.title}</h3><p>{o.desc}</p></div>
                          <button type="button" className="bwv-code-btn" onClick={() => { navigator.clipboard?.writeText(o.code).catch(() => {}); setCopiedCode(o.code); showToast(`Copied ${o.code}`); window.setTimeout(() => setCopiedCode(null), 1600) }}>
                            <code>{o.code}</code> {copiedCode === o.code ? <Check size={13} /> : <Copy size={13} />}
                          </button>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* INTERACTIVE CUSTOM CAKE BUILDER */}
                {activePage.mode === 'builder-cake' && (
                  <section className="bwv-sec">
                    <div className="bwv-builder-card">
                      <span className="bwv-kicker"><Cake size={12} /> {activePage.kicker}</span>
                      <h2>{activePage.title}</h2>
                      {cakeBuiltDone ? (
                        <div className="bwv-confirm">
                          <Check size={28} />
                          <h3>Cake Request Saved — #{cakeBuiltDone.code}</h3>
                          <p>{cakeBuiltDone.occasion} · {cakeBuiltDone.size} · {cakeBuiltDone.flavour} for <strong>{formatINR(cakeBuiltDone.total)}</strong> (Pickup: {cakeBuiltDone.date})</p>
                          <button type="button" className="bwv-btn-sec" onClick={() => setCakeBuiltDone(null)}>Design another cake</button>
                        </div>
                      ) : (
                        <>
                          <div className="bwv-builder-group"><label>1. Cake Size &amp; Servings</label><div className="bwv-pill-row">{cakeSizes.map(([n, p]) => <button key={n} type="button" className={cakeSize === n ? 'is-active' : ''} onClick={() => setCakeSize(n)}>{n} · {formatINR(p)}</button>)}</div></div>
                          <div className="bwv-builder-group"><label>2. Flavour Pairing</label><div className="bwv-pill-row">{cakeFlavours.map(([n, d]) => <button key={n} type="button" className={cakeFlavour === n ? 'is-active' : ''} onClick={() => setCakeFlavour(n)}>{n} {d ? `(+${formatINR(d)})` : ''}</button>)}</div></div>
                          <div className="bwv-builder-group"><label>3. Occasion</label><div className="bwv-pill-row">{cakeOccasions.map(o => <button key={o} type="button" className={cakeOccasion === o ? 'is-active' : ''} onClick={() => setCakeOccasion(o)}>{o}</button>)}</div></div>
                          <div className="bwv-form-row">
                            <label>Pickup Date<input type="date" value={cakeDate} onChange={e => setCakeDate(e.target.value)} /></label>
                            <label>Inscription / Notes<input value={cakeNote} onChange={e => setCakeNote(e.target.value)} placeholder="e.g. Happy Birthday Riya" /></label>
                          </div>
                          <button type="button" className="bwv-btn-pri bwv-full" onClick={() => { const code = `CAKE-${Math.floor(1000 + Math.random() * 9000)}`; setCakeBuiltDone({ code, size: cakeSize, flavour: cakeFlavour, occasion: cakeOccasion, date: cakeDate, total: customCakeTotal }); showToast(`Saved request ${code}`) }}>
                            Request Custom Cake · {formatINR(customCakeTotal)} <ArrowRight size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </section>
                )}

                {/* CUSTOM ORDER ENQUIRY */}
                {activePage.mode === 'cake-enquiry' && (
                  <section className="bwv-sec">
                    <div className="bwv-panel bwv-form-wrap">
                      <span className="bwv-kicker"><Cake size={12} /> {activePage.kicker}</span>
                      <h2>{activePage.title}</h2>
                      {enqDone ? (
                        <div className="bwv-confirm"><Check size={26} /><strong>Enquiry Sent — {enqDone.code}</strong><p>{enqDone.occasion} · {enqDone.servings} on {enqDone.date}</p><button type="button" className="bwv-btn-sec" onClick={() => setEnqDone(null)}>Send another</button></div>
                      ) : (
                        <form onSubmit={e => { e.preventDefault(); const code = `ENQ-${Math.floor(1000 + Math.random() * 9000)}`; setEnqDone({ ...enqForm, code }); showToast(`Enquiry ${code} sent`) }}>
                          <div className="bwv-form-row"><label>Your Name<input required value={enqForm.name} onChange={e => setEnqForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" /></label><label>Occasion<select value={enqForm.occasion} onChange={e => setEnqForm(f => ({ ...f, occasion: e.target.value }))}><option>Birthday</option><option>Wedding</option><option>Anniversary</option><option>Corporate Gift Boxes</option></select></label></div>
                          <div className="bwv-form-row"><label>Servings / Quantity<select value={enqForm.servings} onChange={e => setEnqForm(f => ({ ...f, servings: e.target.value }))}><option>6–8 Guests</option><option>8–12 Guests</option><option>20–30 Guests</option><option>50+ Boxes</option></select></label><label>Target Date<input type="date" value={enqForm.date} onChange={e => setEnqForm(f => ({ ...f, date: e.target.value }))} /></label></div>
                          <label>Design &amp; Flavour Notes<textarea rows={3} value={enqForm.notes} onChange={e => setEnqForm(f => ({ ...f, notes: e.target.value }))} placeholder="Colours, flavours, plaque text..." /></label>
                          <button type="submit" className="bwv-btn-pri bwv-full">Submit Custom Enquiry</button>
                        </form>
                      )}
                    </div>
                  </section>
                )}

                {/* GALLERY */}
                {activePage.mode === 'gallery' && (
                  <section className="bwv-sec">
                    <div className="bwv-sec-head">
                      <div><span className="bwv-kicker">{activePage.kicker} · {gallery.length} UNIQUE PHOTOS</span><h2>{activePage.title}</h2></div>
                      <button type="button" className="bwv-btn-pri" onClick={() => onOpenLightbox?.(design, 0)}><Expand size={14} /> Open Lightbox</button>
                    </div>
                    <div className="bwv-grid-3">
                      {gallery.map((ph, i) => (
                        <button key={ph.id} type="button" className="bwv-photo-btn bwv-gal-tile" onClick={() => onOpenLightbox?.(design, i)}>
                          <img src={getCafePhotoUrl(ph.id, 780)} alt={ph.title} onError={e => handleCafeImageError(e, ph.title)} />
                          <span className="bwv-gal-cap"><small>{String(i + 1).padStart(2, '0')} · {ph.category}</small><strong>{ph.title}</strong></span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* REVIEWS */}
                {activePage.mode === 'reviews' && (
                  <section className="bwv-sec">
                    <div className="bwv-sec-head"><div><span className="bwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="bwv-grid-3">
                      {design.reviews.map(r => (
                        <blockquote key={r.author} className="bwv-review-card">
                          <div className="bwv-stars"><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /><Star size={13} /></div>
                          <p>“{r.quote}”</p>
                          <footer><strong>{r.author}</strong><span>{r.role}</span></footer>
                        </blockquote>
                      ))}
                    </div>
                  </section>
                )}

                {/* ONLINE ORDERING CART */}
                {activePage.mode === 'order' && (
                  <section className="bwv-sec">
                    <div className="bwv-sec-head"><div><span className="bwv-kicker">{activePage.kicker}</span><h2>{activePage.title}</h2></div></div>
                    <div className="bwv-order-grid">
                      <div className="bwv-panel">
                        {orderDone ? (
                          <div className="bwv-confirm"><Check size={28} /><h3>Order Confirmed — #{orderDone.id}</h3><p>{orderDone.count} item(s) · Total <strong>{formatINR(orderDone.total)}</strong></p><button type="button" className="bwv-btn-sec" onClick={() => setOrderDone(null)}>New order</button></div>
                        ) : cart.length === 0 ? (
                          <div className="bwv-confirm"><ShoppingBag size={28} /><p>Your bakery basket is empty. Add products from the collection.</p><button type="button" className="bwv-btn-pri" onClick={() => goToMode('menu')}>Browse Products</button></div>
                        ) : cart.map(item => (
                          <div key={item.key} className="bwv-cart-row">
                            <div className="bwv-cart-item-meta">
                              {item.image && <img src={getCafePhotoUrl(item.image, 160, 72)} alt={item.name} onError={e => handleCafeImageError(e, item.name)} />}
                              <div><strong>{item.name}</strong><small>{item.options}</small></div>
                            </div>
                            <div className="bwv-qty">
                              <button type="button" onClick={() => setCart(p => p.map(i => i.key === item.key ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0))}><Minus size={12} /></button>
                              <span>{item.qty}</span>
                              <button type="button" onClick={() => setCart(p => p.map(i => i.key === item.key ? { ...i, qty: i.qty + 1 } : i))}><Plus size={12} /></button>
                            </div>
                            <b>{formatINR(item.price * item.qty)}</b>
                            <button type="button" className="bwv-trash" onClick={() => setCart(p => p.filter(i => i.key !== item.key))}><Trash2 size={14} /></button>
                          </div>
                        ))}
                      </div>
                      <aside className="bwv-panel">
                        <h3>Order Summary</h3>
                        <div className="bwv-totals"><div><span>Subtotal</span><span>{formatINR(subtotal)}</span></div><div><span>GST (5%)</span><span>{formatINR(gst)}</span></div><div className="is-bold"><strong>Total</strong><strong>{formatINR(total)}</strong></div></div>
                        <button type="button" className="bwv-btn-pri bwv-full" disabled={!cart.length} onClick={() => { const id = `${design.number}-${Math.floor(1000 + Math.random() * 9000)}`; setOrderDone({ id, count: cartCount, total }); setCart([]); showToast(`Order #${id} confirmed`) }}>Place Demo Order</button>
                      </aside>
                    </div>
                  </section>
                )}

                {/* CONTACT & DELIVERY */}
                {activePage.mode === 'contact' && (
                  <section className="bwv-sec">
                    <div className="bwv-grid-2">
                      <div className="bwv-panel">
                        <span className="bwv-kicker">{activePage.kicker}</span>
                        <h2>{activePage.title}</h2>
                        <div className="bwv-contact-list">
                          <span><MapPin size={14} /> {design.contact.address}</span>
                          <span><Clock size={14} /> {design.contact.hours}</span>
                          <span><Phone size={14} /> {design.contact.phone}</span>
                          <span><Mail size={14} /> {design.contact.email}</span>
                        </div>
                        <p className="bwv-note">{design.contact.note}</p>
                      </div>
                      <div className="bwv-panel">
                        <span className="bwv-kicker">CONTACT FORM</span>
                        <h3>Send us a message.</h3>
                        {contactDone ? (
                          <div className="bwv-confirm"><Check size={24} /><strong>Message received!</strong><p>We’ll get back to you shortly.</p><button type="button" className="bwv-btn-sec" onClick={() => setContactDone(false)}>Send another</button></div>
                        ) : (
                          <form onSubmit={e => { e.preventDefault(); setContactDone(true); showToast('Message sent!') }}>
                            <label>Name<input required value={contactForm.name} onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))} /></label>
                            <label>Email<input required type="email" value={contactForm.email} onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))} /></label>
                            <label>Message<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))} /></label>
                            <button type="submit" className="bwv-btn-pri bwv-full">Send Message</button>
                          </form>
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </motion.div>

              <footer className="bwv-foot">
                <span>© 2025 {design.brand} · {design.established}</span>
                <span>{activePage.name} · Page {pageIndex + 1} of {pages.length}</span>
              </footer>
            </div>
          </div>

          <button type="button" className="cwv-side-arrow cwv-side-next" onClick={() => goTo(pageIndex + 1)} aria-label="Next page"><ChevronRight size={24} /></button>
        </div>

        <footer className="cwv-thumbs-bar">
          <div className="cwv-thumbs" ref={thumbsRef}>
            {pages.map((pg, idx) => (
              <button key={pg.id} type="button" data-bthumb={idx} className={idx === pageIndex ? 'cwv-thumb is-active' : 'cwv-thumb'} onClick={() => goTo(idx)}>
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
