import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronLeft, ChevronRight, Copy, CreditCard, Maximize2, Menu, Minimize2,
  Minus, PackageCheck, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag,
  Sparkles, Star, Tag, Trash2, Truck, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { deliveryCities } from '../data/foodShopPortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/FoodShopThemes.css'

const DELIVERY_SLOTS = [
  'Today, 2:00 PM – 5:00 PM',
  'Today, 6:00 PM – 9:00 PM',
  'Tomorrow, 7:00 AM – 10:00 AM',
  'Tomorrow, 10:00 AM – 1:00 PM',
]

export default function FoodShopViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [city, setCity] = useState(deliveryCities[0])

  // Shopping discovery state
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [sortBy, setSortBy] = useState('featured')

  // Product detail modal state
  const [detailProduct, setDetailProduct] = useState(null)
  const [detailQty, setDetailQty] = useState(1)

  // Cart & checkout demo state (seeded with first item for instant preview)
  const [cart, setCart] = useState(() => {
    const p = design.products[0]
    return [{ id: p.id, name: p.name, unit: p.unit, image: p.image, price: p.price, mrp: p.mrp, qty: 1 }]
  })
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [checkoutForm, setCheckoutForm] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
    slot: DELIVERY_SLOTS[0],
    payment: 'UPI (Demo)',
  })
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  // Contact form demo state
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactSent, setContactSent] = useState(false)

  // Toast feedback
  const [toast, setToast] = useState('')
  const toastTimerRef = useRef(null)
  const shellRef = useRef(null)
  const pageScrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const swipeStartRef = useRef({ x: null, y: null })

  const showToast = useCallback(msg => {
    setToast(msg)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(''), 2500)
  }, [])

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  const goPage = useCallback(
    idx => {
      const total = design.pages.length
      setPageIdx(((idx % total) + total) % total)
      setMobileNavOpen(false)
    },
    [design.pages.length]
  )

  const goToMode = useCallback(
    mode => {
      const idx = design.pages.findIndex(p => p.mode === mode)
      if (idx >= 0) goPage(idx)
    },
    [design.pages, goPage]
  )

  // Scroll page back to top & center active thumb when switching slides
  useEffect(() => {
    if (pageScrollRef.current) pageScrollRef.current.scrollTop = 0
    const btn = thumbsRef.current?.querySelector(`[data-slide-idx="${pageIdx}"]`)
    btn?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIdx])

  // Keyboard navigation
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (detailProduct) {
          setDetailProduct(null)
          return
        }
        onClose()
      } else if (!detailProduct && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowRight') goPage(pageIdx + 1)
        else if (e.key === 'ArrowLeft') goPage(pageIdx - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailProduct, goPage, onClose, pageIdx])

  // Fullscreen sync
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
      showToast('Fullscreen is unavailable in this browser context.')
    }
  }

  // Mobile touch/swipe between presentation slides (attached to browser chrome & stage margins)
  const onTouchStart = e => {
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeStartRef.current.x === null) return
    const dx = e.changedTouches[0].clientX - swipeStartRef.current.x
    const dy = e.changedTouches[0].clientY - (swipeStartRef.current.y ?? 0)
    swipeStartRef.current = { x: null, y: null }
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goPage(pageIdx + 1)
      else goPage(pageIdx - 1)
    }
  }

  // Filtered & sorted catalog
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = design.products.filter(p => {
      const cOk = activeCategory === 'All' || p.category === activeCategory
      const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      return cOk && qOk
    })
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'popular') return [...list].sort((a, b) => b.popularity - a.popularity)
    return list
  }, [activeCategory, design.products, searchQuery, sortBy])

  // Cart actions & accurate INR math
  const addToCart = (product, qty = 1) => {
    setCart(prev => {
      const found = prev.find(i => i.id === product.id)
      if (found) return prev.map(i => (i.id === product.id ? { ...i, qty: i.qty + qty } : i))
      return [...prev, { id: product.id, name: product.name, unit: product.unit, image: product.image, price: product.price, mrp: product.mrp, qty }]
    })
    showToast(`Added ${qty} × ${product.name} (${formatINR(product.price * qty)})`)
  }

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter(i => i.qty > 0))
  }

  const removeItem = id => {
    setCart(prev => prev.filter(i => i.id !== id))
  }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const mrpTotal = cart.reduce((s, i) => s + Math.max(i.mrp, i.price) * i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const mrpSavings = Math.max(0, mrpTotal - subtotal)
  const couponDiscount = appliedCoupon && subtotal > 0 ? Math.min(Math.round(subtotal * 0.1), 250) : 0
  const afterDiscount = Math.max(0, subtotal - couponDiscount)
  const deliveryFee = subtotal === 0 || afterDiscount >= 799 ? 0 : 49
  const grandTotal = afterDiscount + deliveryFee

  const applyCoupon = code => {
    const clean = (code ?? couponInput).trim().toUpperCase()
    if (!clean) {
      showToast('Enter a demo coupon code first.')
      return
    }
    const validCodes = [design.couponCode, ...design.offers.map(o => o.code), 'SAVE10', 'FREESHIP']
    if (validCodes.includes(clean)) {
      setAppliedCoupon(clean)
      setCouponInput(clean)
      showToast(`Demo coupon ${clean} applied!`)
    } else {
      showToast(`Try demo code ${design.couponCode}`)
    }
  }

  const handleCheckoutSubmit = e => {
    e.preventDefault()
    if (cart.length === 0) {
      showToast('Add at least one product before checkout.')
      return
    }
    const orderId = `FS-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmedOrder({
      id: orderId,
      items: cart.map(i => ({ ...i })),
      total: grandTotal,
      savings: mrpSavings + couponDiscount,
      address: `${checkoutForm.address}${checkoutForm.pincode ? `, ${checkoutForm.pincode}` : ''} · ${city.split('·')[0].trim()}`,
      slot: checkoutForm.slot,
      payment: checkoutForm.payment,
    })
    showToast(`Demo order ${orderId} confirmed (frontend only).`)
  }

  const copyCode = async code => {
    try {
      await navigator.clipboard?.writeText(code)
    } catch { /* ignore clipboard restriction */ }
    showToast(`Copied demo code: ${code}`)
  }

  const page = design.pages[pageIdx] || design.pages[0]

  const renderProductCard = item => {
    const discPct = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
    const inCart = cart.find(c => c.id === item.id)
    return (
      <article key={item.id} className="fsv-prod-card">
        <div
          className="fsv-prod-img"
          role="button"
          tabIndex={0}
          onClick={() => { setDetailProduct(item); setDetailQty(1) }}
          onKeyDown={e => e.key === 'Enter' && (setDetailProduct(item), setDetailQty(1))}
        >
          <img
            src={getCafePhotoUrl(item.image, 620, 80)}
            alt={item.name}
            loading="lazy"
            onError={e => handleCafeImageError(e, item.name)}
          />
          {discPct > 0 && <span className="fsv-off-pill">{discPct}% OFF</span>}
          {item.badge && <span className="fsv-tag-pill">{item.badge}</span>}
        </div>
        <div className="fsv-prod-body">
          <div className="fsv-prod-top">
            <span>{item.category}</span>
            <em><Star size={11} fill="currentColor" /> {item.rating}</em>
          </div>
          <h4>{item.name}</h4>
          <small className="fsv-unit">{item.unit} · {item.origin}</small>
          <p>{item.desc}</p>
          <div className="fsv-prod-foot">
            <div className="fsv-price-box">
              <strong>{formatINR(item.price)}</strong>
              {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
            </div>
            <div className="fsv-prod-actions">
              <button
                type="button"
                className="fsv-btn-ghost"
                onClick={() => { setDetailProduct(item); setDetailQty(1) }}
              >
                Details
              </button>
              {inCart ? (
                <div className="fsv-mini-qty">
                  <button type="button" onClick={() => updateQty(item.id, -1)} aria-label="Decrease quantity"><Minus size={11} /></button>
                  <span>{inCart.qty}</span>
                  <button type="button" onClick={() => updateQty(item.id, 1)} aria-label="Increase quantity"><Plus size={11} /></button>
                </div>
              ) : (
                <button type="button" className="fsv-btn-pri" onClick={() => addToCart(item, 1)}>
                  <Plus size={12} /> Add
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    )
  }

  const renderHero = () => {
    const p0 = design.products[0]
    const p1 = design.products[1]
    const p2 = design.products[2]

    if (design.heroStyle === 'butcher') {
      return (
        <section className="fsv-hero fsv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1280, 84)} alt={p0.name} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="fsv-hero-scrim" />
          <div className="fsv-hero-inner">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fsv-hero-btns">
              <button type="button" className="fsv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fsv-btn-outline light lg" onClick={() => goToMode('categories')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'fresh-grid') {
      return (
        <section className="fsv-hero fsv-hero-fresh">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fsv-hero-btns">
              <button type="button" className="fsv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fsv-btn-outline lg" onClick={() => goToMode('offers')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fsv-fresh-mosaic">
            {[p0, p1, p2].map((p, i) => (
              <div key={p.id} className={`fsv-fm-tile fm-${i}`} onClick={() => { setDetailProduct(p); setDetailQty(1) }}>
                <img src={getCafePhotoUrl(p.image, 680, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span>{p.name} · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'bazaar') {
      return (
        <section className="fsv-hero fsv-hero-bazaar">
          <div className="fsv-bz-head">
            <div>
              <small>{design.hero.eyebrow}</small>
              <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            </div>
            <div className="fsv-bz-side">
              <p>{design.hero.subcopy}</p>
              <div className="fsv-hero-btns">
                <button type="button" className="fsv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
                <button type="button" className="fsv-btn-outline lg" onClick={() => goToMode('offers')}>{design.hero.ctaSecondary}</button>
              </div>
            </div>
          </div>
          <div className="fsv-bz-strip">
            {design.products.slice(0, 3).map(p => (
              <button key={p.id} type="button" className="fsv-bz-tile" onClick={() => { setActiveCategory(p.category); goToMode('shop') }}>
                <img src={getCafePhotoUrl(p.image, 560, 80)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <div><b>{p.category}</b><span>From {formatINR(p.price)}</span></div>
              </button>
            ))}
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'market') {
      return (
        <section className="fsv-hero fsv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fsv-cat-chips">
              {design.categories.slice(1).map(cat => (
                <button key={cat} type="button" onClick={() => { setActiveCategory(cat); goToMode('shop') }}>{cat}</button>
              ))}
            </div>
            <div className="fsv-hero-btns">
              <button type="button" className="fsv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fsv-btn-outline lg" onClick={() => goToMode('categories')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fsv-hero-photo" onClick={() => { setDetailProduct(p0); setDetailQty(1) }}>
            <img src={getCafePhotoUrl(p0.image, 900, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
            <span className="fsv-hero-badge"><Sparkles size={12} /> {design.heroBadge}</span>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'editorial') {
      return (
        <section className="fsv-hero fsv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fsv-hero-btns">
              <button type="button" className="fsv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fsv-btn-outline lg" onClick={() => goToMode('seasonal')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fsv-hero-arch" onClick={() => { setDetailProduct(p0); setDetailQty(1) }}>
            <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
            <div className="fsv-arch-cap">
              <span>{p0.unit}</span>
              <strong>{p0.name} · {formatINR(p0.price)}</strong>
            </div>
          </div>
        </section>
      )
    }

    return (
      <section className="fsv-hero fsv-hero-split">
        <div>
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <p>{design.hero.subcopy}</p>
          <div className="fsv-hero-btns">
            <button type="button" className="fsv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="fsv-btn-outline lg" onClick={() => goToMode('offers')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className="fsv-dual-imgs">
          <img src={getCafePhotoUrl(p0.image, 640, 82)} alt={p0.name} onClick={() => { setDetailProduct(p0); setDetailQty(1) }} onError={e => handleCafeImageError(e, p0.name)} />
          <img src={getCafePhotoUrl(p1.image, 640, 82)} alt={p1.name} onClick={() => { setDetailProduct(p1); setDetailQty(1) }} onError={e => handleCafeImageError(e, p1.name)} />
        </div>
      </section>
    )
  }

  return (
    <div className="fsv-backdrop" role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="fsv-shell" ref={shellRef}>
        {/* Presentation Control Topbar */}
        <header className="fsv-topbar">
          <div className="fsv-id">
            <span className="fsv-num">{design.number}</span>
            <div>
              <strong>{design.name}</strong>
              <span>{design.designCategory} · {design.brand}</span>
            </div>
          </div>

          <div className="fsv-status">
            <span>{page.name}</span>
            <b>{pageIdx + 1} / {design.pages.length}</b>
          </div>

          <div className="fsv-actions">
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <span className="fsv-zoom-txt">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(z => Math.min(1.25, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={14} /></button>
            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button type="button" className="fsv-close" onClick={onClose} aria-label="Close website preview"><X size={16} /></button>
          </div>
        </header>

        {/* Stage with Properly Edge-Anchored Prev/Next Slide Arrows */}
        <div className="fsv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button
            type="button"
            className="fsv-side-arrow fsv-side-prev"
            onClick={() => goPage(pageIdx - 1)}
            aria-label="Previous slide"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="fsv-viewport" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            {/* Simulated Browser Frame Bar */}
            <div className="fsv-chrome" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="fsv-dots"><i /><i /><i /></div>
              <div className="fsv-url">https://{design.domain}/{page.id === 'home' ? '' : page.id}</div>
              <span className="fsv-demo-chip">Frontend Demo</span>
            </div>

            {/* Simulated Food Shop Website */}
            <div
              key={page.id}
              ref={pageScrollRef}
              className={`fsv-site fsv-theme-${design.palette} fsv-slide-enter`}
            >
              {/* Promo Announcement Strip */}
              <div className="fsv-promo-bar">
                <span><Tag size={12} /> {design.promoStrip}</span>
                <button type="button" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>
                  Use Code <b>{design.couponCode}</b>
                </button>
              </div>

              {/* Unique Website Header */}
              <nav className={`fsv-nav fsv-nav-${design.navStyle}`}>
                <button type="button" className="fsv-logo" onClick={() => goToMode('home')}>
                  <i className="fsv-logo-mark" />
                  <span>{design.brand}</span>
                </button>

                {design.navStyle === 'mega-search' ? (
                  <div className="fsv-nav-search-box">
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="Search rice, oil, mangoes, dairy..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && goToMode('shop')}
                    />
                  </div>
                ) : (
                  <div className={`fsv-nav-links ${mobileNavOpen ? 'open' : ''}`}>
                    {design.pages.slice(0, 6).map((p, i) => (
                      <button
                        key={p.id}
                        type="button"
                        className={i === pageIdx ? 'active' : ''}
                        onClick={() => goPage(i)}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="fsv-nav-right">
                  <select className="fsv-city-sel" value={city} onChange={e => setCity(e.target.value)} aria-label="Delivery city">
                    {deliveryCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button type="button" className="fsv-cart-pill" onClick={() => goToMode('cart')}>
                    <ShoppingBag size={14} /> <span>{cartCount}</span> <em>{formatINR(grandTotal)}</em>
                  </button>
                  <button type="button" className="fsv-mob-btn" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle navigation">
                    <Menu size={18} />
                  </button>
                </div>
              </nav>

              {/* Page Content */}
              <main className="fsv-main">
                {page.mode === 'home' && (
                  <>
                    {renderHero()}

                    <section className="fsv-trust-strip">
                      <div><Truck size={16} /> Free delivery above ₹799</div>
                      <div><ShieldCheck size={16} /> Verified quality & freshness</div>
                      <div><PackageCheck size={16} /> Sealed hygienic packaging</div>
                    </section>

                    <section className="fsv-section">
                      <div className="fsv-sec-head">
                        <div>
                          <small>SHOP BY AISLE</small>
                          <h2>{design.shelfTitle}</h2>
                        </div>
                        <button type="button" className="fsv-link-btn" onClick={() => goToMode('shop')}>View All ({design.products.length}) →</button>
                      </div>
                      <div className="fsv-grid-3">
                        {design.products.slice(0, 3).map(renderProductCard)}
                      </div>
                    </section>

                    <section className="fsv-banner">
                      <div>
                        <small>SPECIAL OFFER DEMO</small>
                        <h3>{design.offers[0]?.title}</h3>
                        <p>{design.offers[0]?.desc}</p>
                      </div>
                      <button type="button" className="fsv-btn-pri lg" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>
                        Apply {design.couponCode}
                      </button>
                    </section>
                  </>
                )}

                {page.mode === 'shop' && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>ONLINE STORE · INR PRICING</small>
                        <h2>{page.name}</h2>
                      </div>
                      <div className="fsv-shop-controls">
                        <div className="fsv-search-in">
                          <Search size={14} />
                          <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                          />
                        </div>
                        <select className="fsv-sort-sel" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort products">
                          <option value="featured">Sort: Featured</option>
                          <option value="popular">Sort: Popularity</option>
                          <option value="price-asc">Price: Low to High</option>
                          <option value="price-desc">Price: High to Low</option>
                        </select>
                      </div>
                    </div>

                    <div className="fsv-pills">
                      {design.categories.map(cat => (
                        <button key={cat} type="button" className={activeCategory === cat ? 'active' : ''} onClick={() => setActiveCategory(cat)}>
                          {cat}
                        </button>
                      ))}
                    </div>

                    {filteredProducts.length === 0 ? (
                      <div className="fsv-empty">No products match &ldquo;{searchQuery}&rdquo;. Try resetting your filter.</div>
                    ) : (
                      <div className="fsv-grid-3">
                        {filteredProducts.map(renderProductCard)}
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'categories' && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>BROWSE DEPARTMENTS</small>
                        <h2>{page.name}</h2>
                      </div>
                    </div>
                    <div className="fsv-grid-2">
                      {design.categories.slice(1).map(cat => {
                        const sample = design.products.find(p => p.category === cat) || design.products[0]
                        const count = design.products.filter(p => p.category === cat).length
                        return (
                          <button
                            key={cat}
                            type="button"
                            className="fsv-cat-card"
                            onClick={() => { setActiveCategory(cat); goToMode('shop') }}
                          >
                            <img src={getCafePhotoUrl(sample.image, 620, 80)} alt={cat} onError={e => handleCafeImageError(e, cat)} />
                            <div>
                              <small>{count} Product{count !== 1 ? 's' : ''}</small>
                              <h3>{cat}</h3>
                              <span>Explore aisle →</span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )}

                {(page.mode === 'featured' || page.mode === 'bestsellers' || page.mode === 'new') && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>{page.mode === 'bestsellers' ? 'CUSTOMER FAVOURITES' : page.mode === 'new' ? 'FRESHLY STOCKED' : 'CURATED PICKS'}</small>
                        <h2>{page.name}</h2>
                      </div>
                      <button type="button" className="fsv-link-btn" onClick={() => { setActiveCategory('All'); goToMode('shop') }}>All Products →</button>
                    </div>
                    <div className="fsv-grid-3">
                      {(page.mode === 'bestsellers'
                        ? [...design.products].sort((a, b) => b.popularity - a.popularity)
                        : page.mode === 'new'
                          ? [...design.products].reverse()
                          : design.products
                      ).map(renderProductCard)}
                    </div>
                  </section>
                )}

                {page.mode === 'offers' && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>SAVINGS & DEMO COUPONS</small>
                        <h2>{page.name}</h2>
                      </div>
                    </div>
                    <div className="fsv-grid-2">
                      {design.offers.map(off => (
                        <article key={off.title} className="fsv-offer-card">
                          <div className="fsv-offer-top">
                            <span>{off.valid}</span>
                            <button type="button" className="fsv-copy-btn" onClick={() => copyCode(off.code)}>
                              <Copy size={12} /> {off.code}
                            </button>
                          </div>
                          <h3>{off.title}</h3>
                          <p>{off.desc}</p>
                          <button type="button" className="fsv-btn-pri" onClick={() => { applyCoupon(off.code); goToMode('cart') }}>
                            Apply in Cart Demo
                          </button>
                        </article>
                      ))}
                    </div>
                    <p className="fsv-note-line">Coupons and bundle discounts shown above are frontend demonstrations only.</p>
                  </section>
                )}

                {page.mode === 'seasonal' && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>LIMITED HARVEST & FESTIVE</small>
                        <h2>{page.name}</h2>
                      </div>
                    </div>
                    <div className="fsv-grid-2" style={{ marginBottom: 22 }}>
                      {design.seasonal.map((sc, i) => (
                        <article key={sc.title} className="fsv-season-card">
                          <img src={getCafePhotoUrl(design.products[i]?.image || design.products[0].image, 760, 80)} alt={sc.title} onError={e => handleCafeImageError(e, sc.title)} />
                          <div>
                            <small>Seasonal Edit 0{i + 1}</small>
                            <h3>{sc.title}</h3>
                            <p>{sc.subtitle}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                    <div className="fsv-grid-3">
                      {design.products.slice(0, 3).map(renderProductCard)}
                    </div>
                  </section>
                )}

                {page.mode === 'about' && (
                  <section className="fsv-section">
                    <div className="fsv-two-col">
                      <div>
                        <small className="fsv-eyebrow">ABOUT {design.brand}</small>
                        <h2 className="fsv-h2-lg">{design.about.title}</h2>
                        <p className="fsv-lead">{design.about.body}</p>
                        <ul className="fsv-checks">
                          {design.about.highlights.map(h => <li key={h}><Check size={15} /> {h}</li>)}
                        </ul>
                      </div>
                      <div className="fsv-about-img">
                        <img src={getCafePhotoUrl(design.products[3]?.image || design.products[0].image, 840, 82)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
                      </div>
                    </div>
                  </section>
                )}

                {page.mode === 'contact' && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>STORE & SUPPORT</small>
                        <h2>Contact {design.brand}</h2>
                      </div>
                    </div>
                    <div className="fsv-two-col">
                      <div className="fsv-panel">
                        <h3>Storefront Details</h3>
                        <p><strong>Address:</strong> {design.contact.address}</p>
                        <p><strong>Hours:</strong> {design.contact.hours}</p>
                        <p><strong>Phone:</strong> {design.contact.phone}</p>
                        <p><strong>Email:</strong> {design.contact.email}</p>
                        <p><strong>Delivery Zone:</strong> {city}</p>
                      </div>
                      <form className="fsv-form" onSubmit={e => { e.preventDefault(); setContactSent(true); showToast('Demo enquiry logged.') }}>
                        <label>Your Name<input required value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Priya Nair" /></label>
                        <label>Email<input type="email" required value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} placeholder="you@example.com" /></label>
                        <label>Message<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Ask about bulk orders, delivery slots, or freshness..." /></label>
                        <button type="submit" className="fsv-btn-pri full">Send Enquiry (Demo)</button>
                        {contactSent && <div className="fsv-ok"><Check size={14} /> Frontend demo enquiry received.</div>}
                      </form>
                    </div>
                  </section>
                )}

                {page.mode === 'cart' && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>YOUR GROCERY BASKET</small>
                        <h2>Shopping Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})</h2>
                      </div>
                      <span className="fsv-demo-tag"><ShieldCheck size={13} /> Demo calculations only</span>
                    </div>

                    {cart.length === 0 ? (
                      <div className="fsv-empty">
                        Your shopping cart is empty.
                        <button type="button" className="fsv-btn-pri" onClick={() => goToMode('shop')}>Continue Shopping</button>
                      </div>
                    ) : (
                      <div className="fsv-cart-layout">
                        <div className="fsv-cart-list">
                          {cart.map(item => (
                            <div key={item.id} className="fsv-cart-row">
                              <img src={getCafePhotoUrl(item.image, 220, 76)} alt={item.name} onError={e => handleCafeImageError(e, item.name)} />
                              <div className="fsv-cart-meta">
                                <strong>{item.name}</strong>
                                <small>{item.unit}</small>
                                <div>
                                  <em>{formatINR(item.price)}</em>
                                  {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
                                </div>
                              </div>
                              <div className="fsv-qty-box">
                                <button type="button" onClick={() => updateQty(item.id, -1)} aria-label="Decrease"><Minus size={12} /></button>
                                <span>{item.qty}</span>
                                <button type="button" onClick={() => updateQty(item.id, 1)} aria-label="Increase"><Plus size={12} /></button>
                              </div>
                              <strong className="fsv-row-total">{formatINR(item.price * item.qty)}</strong>
                              <button type="button" className="fsv-del" onClick={() => removeItem(item.id)} aria-label="Remove"><Trash2 size={15} /></button>
                            </div>
                          ))}
                        </div>

                        <aside className="fsv-summary">
                          <h3>Order Summary</h3>
                          <div className="fsv-coupon">
                            <input
                              type="text"
                              placeholder={`Coupon (try ${design.couponCode})`}
                              value={couponInput}
                              onChange={e => setCouponInput(e.target.value)}
                            />
                            <button type="button" onClick={() => applyCoupon()}>Apply</button>
                          </div>
                          <div className="fsv-sum-lines">
                            <div><span>MRP Total</span><span>{formatINR(mrpTotal)}</span></div>
                            {mrpSavings > 0 && <div className="save"><span>Product Discount</span><strong>−{formatINR(mrpSavings)}</strong></div>}
                            <div><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div><span>Delivery Fee {afterDiscount >= 799 ? '(Free over ₹799)' : ''}</span><strong>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</strong></div>
                            <div className="grand"><span>Total Payable</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                          <button type="button" className="fsv-btn-pri full lg" onClick={() => goToMode('checkout')}>
                            Proceed to Checkout (Demo) →
                          </button>
                        </aside>
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'checkout' && (
                  <section className="fsv-section">
                    <div className="fsv-sec-head">
                      <div>
                        <small>FRONTEND CHECKOUT DEMO</small>
                        <h2>Checkout & Delivery Slot</h2>
                      </div>
                      <span className="fsv-demo-tag"><ShieldCheck size={13} /> No real order or payment</span>
                    </div>

                    {confirmedOrder ? (
                      <div className="fsv-confirmed">
                        <div className="fsv-ok-circle"><Check size={28} /></div>
                        <small>ORDER CONFIRMED (FRONTEND DEMO)</small>
                        <h3>Demo Order #{confirmedOrder.id}</h3>
                        <p>Scheduled for <strong>{confirmedOrder.slot}</strong> to {confirmedOrder.address} via {confirmedOrder.payment}.</p>
                        <div className="fsv-conf-items">
                          {confirmedOrder.items.map(i => (
                            <div key={i.id}><span>{i.qty} × {i.name} ({i.unit})</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                          ))}
                          {confirmedOrder.savings > 0 && <div className="save"><span>Total Demo Savings</span><strong>{formatINR(confirmedOrder.savings)}</strong></div>}
                          <div className="grand"><span>Total Payable (Demo)</span><strong>{formatINR(confirmedOrder.total)}</strong></div>
                        </div>
                        <button type="button" className="fsv-btn-pri" onClick={() => { setConfirmedOrder(null); setCart([]); goToMode('shop') }}>
                          Start New Demo Order
                        </button>
                      </div>
                    ) : (
                      <div className="fsv-cart-layout">
                        <form className="fsv-form" onSubmit={handleCheckoutSubmit}>
                          <h3><CreditCard size={16} /> Shipping & Payment (Demo)</h3>
                          <div className="fsv-form-row">
                            <label>Full Name<input required value={checkoutForm.name} onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })} placeholder="Ananya Verma" /></label>
                            <label>Phone Number<input required value={checkoutForm.phone} onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
                          </div>
                          <label>Street Address / Flat<textarea required rows={2} value={checkoutForm.address} onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })} placeholder="Apt 402, Green Park Residency" /></label>
                          <div className="fsv-form-row">
                            <label>Pincode<input required value={checkoutForm.pincode} onChange={e => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })} placeholder="560038" /></label>
                            <label>Delivery Slot
                              <select value={checkoutForm.slot} onChange={e => setCheckoutForm({ ...checkoutForm, slot: e.target.value })}>
                                {DELIVERY_SLOTS.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </label>
                          </div>
                          <label>Payment Method (Demo Only)
                            <select value={checkoutForm.payment} onChange={e => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}>
                              <option>UPI (Demo)</option>
                              <option>Credit / Debit Card (Demo)</option>
                              <option>Cash on Delivery (Demo)</option>
                            </select>
                          </label>
                          <button type="submit" className="fsv-btn-pri full lg" disabled={cart.length === 0}>
                            Confirm Demo Order · {formatINR(grandTotal)}
                          </button>
                          <small className="fsv-note-line">Frontend showcase only — no real payment is processed.</small>
                        </form>

                        <aside className="fsv-summary">
                          <h3>Items ({cartCount})</h3>
                          <div className="fsv-sum-lines">
                            {cart.map(i => (
                              <div key={i.id}><span>{i.qty} × {i.name}</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                            ))}
                            <div><span>Delivery</span><strong>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div className="grand"><span>Total</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                        </aside>
                      </div>
                    )}
                  </section>
                )}
              </main>

              {/* Simulated Storefront Footer */}
              <footer className="fsv-footer">
                <div>
                  <strong>{design.brand}</strong>
                  <p>{design.tagline}</p>
                </div>
                <div>
                  <span>{design.contact.hours}</span>
                  <span>Free delivery over ₹799 · Prices in INR (₹)</span>
                </div>
              </footer>

              {/* Product Details Modal */}
              {detailProduct && (
                <div className="fsv-modal-backdrop" onClick={() => setDetailProduct(null)}>
                  <div className="fsv-modal" onClick={e => e.stopPropagation()}>
                    <button type="button" className="fsv-modal-close" onClick={() => setDetailProduct(null)} aria-label="Close details"><X size={16} /></button>
                    <div className="fsv-modal-grid">
                      <img src={getCafePhotoUrl(detailProduct.image, 700, 82)} alt={detailProduct.name} onError={e => handleCafeImageError(e, detailProduct.name)} />
                      <div className="fsv-modal-info">
                        <small>{detailProduct.category} · {detailProduct.badge}</small>
                        <h3>{detailProduct.name}</h3>
                        <p>{detailProduct.desc}</p>
                        <ul className="fsv-specs">
                          <li><span>Pack Size</span><strong>{detailProduct.unit}</strong></li>
                          <li><span>Origin</span><strong>{detailProduct.origin}</strong></li>
                          <li><span>Shelf Life</span><strong>{detailProduct.shelfLife}</strong></li>
                          <li><span>Rating</span><strong>★ {detailProduct.rating} / 5.0</strong></li>
                        </ul>
                        <div className="fsv-modal-price">
                          <strong>{formatINR(detailProduct.price)}</strong>
                          {detailProduct.mrp > detailProduct.price && (
                            <>
                              <s>{formatINR(detailProduct.mrp)}</s>
                              <span>Save {formatINR(detailProduct.mrp - detailProduct.price)}</span>
                            </>
                          )}
                        </div>
                        <div className="fsv-modal-cta">
                          <div className="fsv-qty-box lg">
                            <button type="button" onClick={() => setDetailQty(q => Math.max(1, q - 1))}><Minus size={13} /></button>
                            <span>{detailQty}</span>
                            <button type="button" onClick={() => setDetailQty(q => q + 1)}><Plus size={13} /></button>
                          </div>
                          <button
                            type="button"
                            className="fsv-btn-pri lg"
                            onClick={() => { addToCart(detailProduct, detailQty); setDetailProduct(null) }}
                          >
                            Add to Cart · {formatINR(detailProduct.price * detailQty)}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            className="fsv-side-arrow fsv-side-next"
            onClick={() => goPage(pageIdx + 1)}
            aria-label="Next slide"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Bottom Thumbnail Strip */}
        <footer className="fsv-thumbs-bar">
          <div className="fsv-thumbs" ref={thumbsRef}>
            {design.pages.map((pg, i) => (
              <button
                key={pg.id}
                type="button"
                data-slide-idx={i}
                className={`fsv-thumb ${i === pageIdx ? 'active' : ''}`}
                onClick={() => goPage(i)}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                <b>{pg.name}</b>
              </button>
            ))}
          </div>
        </footer>

        {toast && <div className="fsv-toast">{toast}</div>}
      </div>
    </div>
  )
}
