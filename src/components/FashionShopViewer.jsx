import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronLeft, ChevronRight, Copy, CreditCard, Maximize2, Menu, Minimize2,
  Minus, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag, Star, Tag, Trash2,
  Truck, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { deliveryCities } from '../data/fashionShopPortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/FashionShopThemes.css'

export default function FashionShopViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [city, setCity] = useState(deliveryCities[0])

  // Discovery filters
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [sizeFilter, setSizeFilter] = useState('All')
  const [colorFilter, setColorFilter] = useState('All')
  const [sortBy, setSortBy] = useState('featured')

  // Product detail modal
  const [detailProduct, setDetailProduct] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [detailQty, setDetailQty] = useState(1)

  // Per-website shopping bag state
  const [cart, setCart] = useState(() => {
    const p = design.products[0]
    return [{
      key: `${p.id}-${p.sizes[0]}-${p.colors[0]?.name || 'Default'}`,
      id: p.id,
      name: p.name,
      image: p.image,
      size: p.sizes[0],
      color: p.colors[0]?.name || 'Default',
      price: p.price,
      mrp: p.mrp,
      qty: 1,
    }]
  })
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [checkoutForm, setCheckoutForm] = useState({
    name: '', phone: '', address: '', pincode: '', payment: 'UPI (Demo)',
  })
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  // Contact demo
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactSent, setContactSent] = useState(false)

  // Toast
  const [toast, setToast] = useState('')
  const toastTimerRef = useRef(null)
  const shellRef = useRef(null)
  const pageScrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const swipeRef = useRef({ x: null, y: null })

  const showToast = useCallback(msg => {
    setToast(msg)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(''), 2500)
  }, [])

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  const goPage = useCallback(idx => {
    const total = design.pages.length
    setPageIdx(((idx % total) + total) % total)
    setMobileNavOpen(false)
  }, [design.pages.length])

  const goToMode = useCallback(mode => {
    const idx = design.pages.findIndex(p => p.mode === mode)
    if (idx >= 0) goPage(idx)
  }, [design.pages, goPage])

  useEffect(() => {
    if (pageScrollRef.current) pageScrollRef.current.scrollTop = 0
    const activeThumb = thumbsRef.current?.querySelector(`[data-slide-idx="${pageIdx}"]`)
    activeThumb?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIdx])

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
      showToast('Fullscreen unavailable in this browser context.')
    }
  }

  const onTouchStart = e => {
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeRef.current.x === null) return
    const dx = e.changedTouches[0].clientX - swipeRef.current.x
    const dy = e.changedTouches[0].clientY - (swipeRef.current.y ?? 0)
    swipeRef.current = { x: null, y: null }
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goPage(pageIdx + 1)
      else goPage(pageIdx - 1)
    }
  }

  // Unique available sizes & colours across this concept's catalog
  const allSizes = useMemo(
    () => ['All', ...new Set(design.products.flatMap(p => p.sizes))],
    [design.products]
  )
  const allColors = useMemo(
    () => ['All', ...new Set(design.products.flatMap(p => p.colors.map(c => c.name)))],
    [design.products]
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = design.products.filter(p => {
      const cOk = activeCategory === 'All' || p.category === activeCategory
      const sOk = sizeFilter === 'All' || p.sizes.includes(sizeFilter)
      const colOk = colorFilter === 'All' || p.colors.some(c => c.name === colorFilter)
      const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.fabric || '').toLowerCase().includes(q)
      return cOk && sOk && colOk && qOk
    })
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'popular') return [...list].sort((a, b) => b.popularity - a.popularity)
    return list
  }, [activeCategory, colorFilter, design.products, searchQuery, sizeFilter, sortBy])

  const openDetails = item => {
    setDetailProduct(item)
    setSelectedSize(item.sizes[0] || 'One Size')
    setSelectedColor(item.colors[0]?.name || 'Default')
    setDetailQty(1)
  }

  const addToBag = (product, size, color, qty = 1) => {
    const sz = size || product.sizes[0] || 'One Size'
    const cl = color || product.colors[0]?.name || 'Default'
    const key = `${product.id}-${sz}-${cl}`
    setCart(prev => {
      const existing = prev.find(i => i.key === key)
      if (existing) return prev.map(i => (i.key === key ? { ...i, qty: i.qty + qty } : i))
      return [...prev, { key, id: product.id, name: product.name, image: product.image, size: sz, color: cl, price: product.price, mrp: product.mrp, qty }]
    })
    showToast(`Added ${qty} × ${product.name} (${sz}, ${cl})`)
  }

  const updateQty = (key, delta) => {
    setCart(prev => prev.map(i => (i.key === key ? { ...i, qty: i.qty + delta } : i)).filter(i => i.qty > 0))
  }
  const removeItem = key => setCart(prev => prev.filter(i => i.key !== key))

  const bagCount = cart.reduce((s, i) => s + i.qty, 0)
  const mrpTotal = cart.reduce((s, i) => s + Math.max(i.mrp, i.price) * i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const mrpSavings = Math.max(0, mrpTotal - subtotal)
  const couponDiscount = appliedCoupon && subtotal > 0 ? Math.min(Math.round(subtotal * 0.12), 1500) : 0
  const afterDiscount = Math.max(0, subtotal - couponDiscount)
  const shippingFee = subtotal === 0 || afterDiscount >= 1999 ? 0 : 99
  const grandTotal = afterDiscount + shippingFee

  const applyCoupon = code => {
    const clean = (code ?? couponInput).trim().toUpperCase()
    if (!clean) { showToast('Enter a coupon code first.'); return }
    const allowed = [design.couponCode, ...design.offers.map(o => o.code), 'SAVE10', 'FREESHIP']
    if (allowed.includes(clean)) {
      setAppliedCoupon(clean)
      setCouponInput(clean)
      showToast(`Demo coupon ${clean} applied!`)
    } else {
      showToast(`Try demo code ${design.couponCode}`)
    }
  }

  const copyCode = async code => {
    try { await navigator.clipboard?.writeText(code) } catch { /* ignore */ }
    showToast(`Copied demo code: ${code}`)
  }

  const handleCheckout = e => {
    e.preventDefault()
    if (cart.length === 0) { showToast('Add at least one item first.'); return }
    const id = `FH-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmedOrder({
      id,
      items: cart.map(i => ({ ...i })),
      total: grandTotal,
      savings: mrpSavings + couponDiscount,
      address: `${checkoutForm.address}${checkoutForm.pincode ? `, ${checkoutForm.pincode}` : ''} · ${city.split('·')[0].trim()}`,
      payment: checkoutForm.payment,
    })
    showToast(`Demo order ${id} placed (frontend only).`)
  }

  const page = design.pages[pageIdx] || design.pages[0]

  const renderProductCard = item => {
    const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
    return (
      <article key={item.id} className="fhv-prod-card">
        <div className="fhv-prod-img" role="button" tabIndex={0} onClick={() => openDetails(item)} onKeyDown={e => e.key === 'Enter' && openDetails(item)}>
          <img src={getCafePhotoUrl(item.image, 620, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
          {off > 0 && <span className="fhv-off-pill">-{off}%</span>}
          {item.badge && <span className="fhv-badge">{item.badge}</span>}
        </div>
        <div className="fhv-prod-body">
          <div className="fhv-prod-top">
            <span>{item.category}</span>
            <em><Star size={11} fill="currentColor" /> {item.rating}</em>
          </div>
          <h4>{item.name}</h4>
          <p>{item.desc}</p>
          <div className="fhv-meta-row">
            <div className="fhv-swatches">
              {item.colors.map(c => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}
            </div>
            <small>{item.sizes.join(' · ')}</small>
          </div>
          <div className="fhv-prod-foot">
            <div className="fhv-price">
              <strong>{formatINR(item.price)}</strong>
              {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
            </div>
            <div className="fhv-prod-btns">
              <button type="button" className="fhv-btn-ghost" onClick={() => openDetails(item)}>Select</button>
              <button type="button" className="fhv-btn-pri" onClick={() => addToBag(item, item.sizes[0], item.colors[0]?.name, 1)}>
                <Plus size={12} /> Bag
              </button>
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

    if (design.heroStyle === 'editorial-full') {
      return (
        <section className="fhv-hero fhv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="fhv-scrim" />
          <div className="fhv-hero-in">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fhv-hero-btns">
              <button type="button" className="fhv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fhv-btn-outline light lg" onClick={() => goToMode('lookbook')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'brutalist') {
      return (
        <section className="fhv-hero fhv-hero-brut">
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <div className="fhv-brut-row">
            <p>{design.hero.subcopy}</p>
            <div className="fhv-hero-btns">
              <button type="button" className="fhv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fhv-btn-outline lg" onClick={() => goToMode('new')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fhv-brut-grid">
            {[p0, p1, p2].map(p => (
              <div key={p.id} className="fhv-brut-tile" onClick={() => openDetails(p)}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span>{p.name} · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'minimal-arch') {
      return (
        <section className="fhv-hero fhv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fhv-hero-btns">
              <button type="button" className="fhv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fhv-btn-outline lg" onClick={() => goToMode('about')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fhv-arch" onClick={() => openDetails(p0)}>
            <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
            <span>{p0.name} · {formatINR(p0.price)}</span>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'asymmetric-drop') {
      return (
        <section className="fhv-hero fhv-hero-asym">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fhv-hero-btns">
              <button type="button" className="fhv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fhv-btn-outline lg" onClick={() => goToMode('offers')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fhv-asym-mosaic">
            <div className="fhv-am-a" onClick={() => openDetails(p0)}>
              <img src={getCafePhotoUrl(p0.image, 760, 82)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
            </div>
            <div className="fhv-am-b">
              <img src={getCafePhotoUrl(p1.image, 500, 80)} alt={p1.name} onClick={() => openDetails(p1)} onError={e => handleCafeImageError(e, p1.name)} />
              <img src={getCafePhotoUrl(p2.image, 500, 80)} alt={p2.name} onClick={() => openDetails(p2)} onError={e => handleCafeImageError(e, p2.name)} />
            </div>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'marketplace-grid') {
      return (
        <section className="fhv-hero fhv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fhv-cat-chips">
              {design.categories.slice(1).map(c => (
                <button key={c} type="button" onClick={() => { setActiveCategory(c); goToMode('shop') }}>{c}</button>
              ))}
            </div>
            <div className="fhv-hero-btns">
              <button type="button" className="fhv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fhv-btn-outline lg" onClick={() => goToMode('new')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fhv-mkt-duo">
            {[p0, p1].map(p => (
              <div key={p.id} className="fhv-mkt-tile" onClick={() => openDetails(p)}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span><b>{p.category}</b> · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    return (
      <section className="fhv-hero fhv-hero-split">
        <div>
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <p>{design.hero.subcopy}</p>
          <div className="fhv-hero-btns">
            <button type="button" className="fhv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="fhv-btn-outline lg" onClick={() => goToMode('new')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className="fhv-split-photo" onClick={() => openDetails(p0)}>
          <img src={getCafePhotoUrl(p0.image, 860, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <div className="fhv-float-cap">
            <span>{p0.badge}</span>
            <strong>{p0.name} · {formatINR(p0.price)}</strong>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="fhv-backdrop" role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="fhv-shell" ref={shellRef}>
        {/* Top Presentation Bar */}
        <header className="fhv-topbar">
          <div className="fhv-id">
            <span className="fhv-num">{design.number}</span>
            <div>
              <strong>{design.name}</strong>
              <span>{design.designCategory} · {design.brand}</span>
            </div>
          </div>

          <div className="fhv-status">
            <span>{page.name}</span>
            <b>{pageIdx + 1} / {design.pages.length}</b>
          </div>

          <div className="fhv-actions">
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <span className="fhv-zoom-txt">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(z => Math.min(1.25, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={14} /></button>
            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button type="button" className="fhv-close" onClick={onClose} aria-label="Close website preview"><X size={16} /></button>
          </div>
        </header>

        {/* Stage */}
        <div className="fhv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button type="button" className="fhv-side-arrow fhv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous slide">
            <ChevronLeft size={20} />
          </button>

          <div className="fhv-viewport" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="fhv-chrome" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="fhv-dots"><i /><i /><i /></div>
              <div className="fhv-url">https://{design.domain}/{page.id === 'home' ? '' : page.id}</div>
              <span className="fhv-demo-chip">Frontend Demo</span>
            </div>

            <div key={page.id} ref={pageScrollRef} className={`fhv-site fhv-theme-${design.palette} fhv-slide-enter`}>
              {/* Promo Strip */}
              <div className="fhv-promo">
                <span><Tag size={11} /> {design.promoStrip}</span>
                <button type="button" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>
                  Use <b>{design.couponCode}</b>
                </button>
              </div>

              {/* Navigation */}
              <nav className="fhv-nav">
                <button type="button" className="fhv-logo" onClick={() => goToMode('home')}>
                  <i className="fhv-logo-dot" />
                  <span>{design.brand}</span>
                </button>

                {design.navStyle === 'mega-search' ? (
                  <div className="fhv-nav-search">
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="Search clothing, shoes, fabrics..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && goToMode('shop')}
                    />
                  </div>
                ) : (
                  <div className={`fhv-nav-links ${mobileNavOpen ? 'open' : ''}`}>
                    {design.pages.slice(0, 6).map((p, i) => (
                      <button key={p.id} type="button" className={i === pageIdx ? 'active' : ''} onClick={() => goPage(i)}>
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="fhv-nav-right">
                  <select className="fhv-city" value={city} onChange={e => setCity(e.target.value)} aria-label="Delivery city">
                    {deliveryCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button type="button" className="fhv-bag-btn" onClick={() => goToMode('cart')}>
                    <ShoppingBag size={14} /> <span>{bagCount}</span> <em>{formatINR(grandTotal)}</em>
                  </button>
                  <button type="button" className="fhv-mob-btn" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle navigation">
                    <Menu size={18} />
                  </button>
                </div>
              </nav>

              <main className="fhv-main">
                {page.mode === 'home' && (
                  <>
                    {renderHero()}

                    <section className="fhv-trust">
                      <div><Truck size={15} /> Free shipping above ₹1,999</div>
                      <div><ShieldCheck size={15} /> 100% authentic curated quality</div>
                      <div><RotateCcw size={14} /> Easy 14-day size exchanges</div>
                    </section>

                    <section className="fhv-section">
                      <div className="fhv-sec-head">
                        <div>
                          <small>CURATED SELECTION</small>
                          <h2>{design.rackTitle}</h2>
                        </div>
                        <button type="button" className="fhv-link-btn" onClick={() => goToMode('shop')}>View All ({design.products.length}) →</button>
                      </div>
                      <div className="fhv-grid-3">{design.products.slice(0, 3).map(renderProductCard)}</div>
                    </section>

                    <section className="fhv-banner">
                      <div>
                        <small>LIMITED OFFER DEMO</small>
                        <h3>{design.offers[0]?.title}</h3>
                        <p>{design.offers[0]?.desc}</p>
                      </div>
                      <button type="button" className="fhv-btn-pri lg" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>
                        Apply {design.couponCode}
                      </button>
                    </section>
                  </>
                )}

                {page.mode === 'shop' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head">
                      <div>
                        <small>ALL STYLES · INR PRICING</small>
                        <h2>{page.name}</h2>
                      </div>
                      <div className="fhv-controls">
                        <div className="fhv-search-in">
                          <Search size={14} />
                          <input type="text" placeholder="Search styles, fabric..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                        </div>
                        <select className="fhv-sel" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort products">
                          <option value="featured">Sort: Featured</option>
                          <option value="popular">Sort: Popularity</option>
                          <option value="price-asc">Price: Low to High</option>
                          <option value="price-desc">Price: High to Low</option>
                        </select>
                      </div>
                    </div>

                    <div className="fhv-filter-stack">
                      <div className="fhv-pills">
                        {design.categories.map(cat => (
                          <button key={cat} type="button" className={activeCategory === cat ? 'active' : ''} onClick={() => setActiveCategory(cat)}>{cat}</button>
                        ))}
                      </div>
                      <div className="fhv-subfilters">
                        <label>Size:
                          <select value={sizeFilter} onChange={e => setSizeFilter(e.target.value)}>
                            {allSizes.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </label>
                        <label>Colour:
                          <select value={colorFilter} onChange={e => setColorFilter(e.target.value)}>
                            {allColors.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </label>
                        {(activeCategory !== 'All' || sizeFilter !== 'All' || colorFilter !== 'All' || searchQuery) && (
                          <button type="button" className="fhv-reset-btn" onClick={() => { setActiveCategory('All'); setSizeFilter('All'); setColorFilter('All'); setSearchQuery('') }}>
                            Reset Filters
                          </button>
                        )}
                      </div>
                    </div>

                    {filteredProducts.length === 0 ? (
                      <div className="fhv-empty">No pieces match your current filters. Try resetting size or colour.</div>
                    ) : (
                      <div className="fhv-grid-3">{filteredProducts.map(renderProductCard)}</div>
                    )}
                  </section>
                )}

                {page.mode === 'categories' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head"><div><small>EXPLORE BY DEPARTMENT</small><h2>{page.name}</h2></div></div>
                    <div className="fhv-grid-2">
                      {design.categories.slice(1).map(cat => {
                        const sample = design.products.find(p => p.category === cat) || design.products[0]
                        const count = design.products.filter(p => p.category === cat).length
                        return (
                          <button key={cat} type="button" className="fhv-cat-card" onClick={() => { setActiveCategory(cat); goToMode('shop') }}>
                            <img src={getCafePhotoUrl(sample.image, 620, 80)} alt={cat} onError={e => handleCafeImageError(e, cat)} />
                            <div><small>{count} Piece{count !== 1 ? 's' : ''}</small><h3>{cat}</h3><span>Shop now →</span></div>
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )}

                {(page.mode === 'new' || page.mode === 'bestsellers') && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head">
                      <div>
                        <small>{page.mode === 'bestsellers' ? 'MOST LOVED' : 'JUST DROPPED'}</small>
                        <h2>{page.name}</h2>
                      </div>
                      <button type="button" className="fhv-link-btn" onClick={() => goToMode('shop')}>All Styles →</button>
                    </div>
                    <div className="fhv-grid-3">
                      {(page.mode === 'bestsellers'
                        ? [...design.products].sort((a, b) => b.popularity - a.popularity)
                        : [...design.products].reverse()
                      ).map(renderProductCard)}
                    </div>
                  </section>
                )}

                {page.mode === 'seasonal' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head"><div><small>CURATED CAPSULES</small><h2>{page.name}</h2></div></div>
                    <div className="fhv-grid-2" style={{ marginBottom: 22 }}>
                      {design.seasonal.map((sc, i) => (
                        <article key={sc.title} className="fhv-season-card">
                          <img src={getCafePhotoUrl(design.products[i]?.image || design.products[0].image, 760, 82)} alt={sc.title} onError={e => handleCafeImageError(e, sc.title)} />
                          <div><small>Capsule 0{i + 1}</small><h3>{sc.title}</h3><p>{sc.subtitle}</p></div>
                        </article>
                      ))}
                    </div>
                    <div className="fhv-grid-3">{design.products.slice(0, 3).map(renderProductCard)}</div>
                  </section>
                )}

                {page.mode === 'lookbook' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head"><div><small>EDITORIAL STORYTELLING</small><h2>{page.name}</h2></div></div>
                    <div className="fhv-grid-3">
                      {(design.lookbook || design.seasonal.map(s => ({ title: s.title, caption: s.subtitle }))).map((frame, i) => (
                        <article key={frame.title} className="fhv-look-card" onClick={() => openDetails(design.products[i] || design.products[0])}>
                          <img src={getCafePhotoUrl(design.products[i]?.image || design.products[0].image, 720, 82)} alt={frame.title} onError={e => handleCafeImageError(e, frame.title)} />
                          <div><small>Look 0{i + 1}</small><h3>{frame.title}</h3><p>{frame.caption}</p></div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'offers' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head"><div><small>EXCLUSIVE CODES & BUNDLES</small><h2>{page.name}</h2></div></div>
                    <div className="fhv-grid-2">
                      {design.offers.map(off => (
                        <article key={off.title} className="fhv-offer-card">
                          <div className="fhv-offer-top">
                            <span>{off.valid}</span>
                            <button type="button" className="fhv-copy-btn" onClick={() => copyCode(off.code)}><Copy size={12} /> {off.code}</button>
                          </div>
                          <h3>{off.title}</h3>
                          <p>{off.desc}</p>
                          <button type="button" className="fhv-btn-pri" onClick={() => { applyCoupon(off.code); goToMode('cart') }}>Apply in Bag Demo</button>
                        </article>
                      ))}
                    </div>
                    <p className="fhv-note">Coupons and promotional offers shown here are frontend demonstrations only.</p>
                  </section>
                )}

                {page.mode === 'about' && (
                  <section className="fhv-section">
                    <div className="fhv-two-col">
                      <div>
                        <small className="fhv-eyebrow">ABOUT {design.brand}</small>
                        <h2 className="fhv-h2-lg">{design.about.title}</h2>
                        <p className="fhv-lead">{design.about.body}</p>
                        <ul className="fhv-checks">{design.about.highlights.map(h => <li key={h}><Check size={15} /> {h}</li>)}</ul>
                      </div>
                      <img className="fhv-about-img" src={getCafePhotoUrl(design.products[3]?.image || design.products[0].image, 860, 82)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
                    </div>
                  </section>
                )}

                {page.mode === 'contact' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head"><div><small>CLIENT CARE</small><h2>Contact {design.brand}</h2></div></div>
                    <div className="fhv-two-col">
                      <div className="fhv-panel">
                        <h3>Flagship & Client Care</h3>
                        <p><strong>Address:</strong> {design.contact.address}</p>
                        <p><strong>Hours:</strong> {design.contact.hours}</p>
                        <p><strong>Phone:</strong> {design.contact.phone}</p>
                        <p><strong>Email:</strong> {design.contact.email}</p>
                      </div>
                      <form className="fhv-form" onSubmit={e => { e.preventDefault(); setContactSent(true); showToast('Demo enquiry captured.') }}>
                        <label>Name<input required value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Kavya Mehta" /></label>
                        <label>Email<input type="email" required value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} placeholder="you@example.com" /></label>
                        <label>Message<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Ask about sizing, styling, or orders..." /></label>
                        <button type="submit" className="fhv-btn-pri full">Send Message (Demo)</button>
                        {contactSent && <div className="fhv-ok"><Check size={14} /> Frontend demo enquiry received.</div>}
                      </form>
                    </div>
                  </section>
                )}

                {page.mode === 'cart' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head">
                      <div><small>SHOPPING BAG</small><h2>Your Bag ({bagCount} {bagCount === 1 ? 'item' : 'items'})</h2></div>
                      <span className="fhv-demo-tag"><ShieldCheck size={13} /> Demo calculations only</span>
                    </div>

                    {cart.length === 0 ? (
                      <div className="fhv-empty">Your shopping bag is empty.<button type="button" className="fhv-btn-pri" onClick={() => goToMode('shop')}>Continue Shopping</button></div>
                    ) : (
                      <div className="fhv-cart-grid">
                        <div>
                          {cart.map(item => (
                            <div key={item.key} className="fhv-cart-row">
                              <img src={getCafePhotoUrl(item.image, 220, 78)} alt={item.name} onError={e => handleCafeImageError(e, item.name)} />
                              <div className="fhv-cart-meta">
                                <strong>{item.name}</strong>
                                <small>Size: {item.size} · Colour: {item.color}</small>
                                <div><em>{formatINR(item.price)}</em>{item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}</div>
                              </div>
                              <div className="fhv-qty">
                                <button type="button" onClick={() => updateQty(item.key, -1)} aria-label="Decrease"><Minus size={12} /></button>
                                <span>{item.qty}</span>
                                <button type="button" onClick={() => updateQty(item.key, 1)} aria-label="Increase"><Plus size={12} /></button>
                              </div>
                              <strong className="fhv-row-tot">{formatINR(item.price * item.qty)}</strong>
                              <button type="button" className="fhv-del" onClick={() => removeItem(item.key)} aria-label="Remove"><Trash2 size={15} /></button>
                            </div>
                          ))}
                        </div>

                        <aside className="fhv-summary">
                          <h3>Order Summary</h3>
                          <div className="fhv-coupon">
                            <input type="text" placeholder={`Coupon (${design.couponCode})`} value={couponInput} onChange={e => setCouponInput(e.target.value)} />
                            <button type="button" onClick={() => applyCoupon()}>Apply</button>
                          </div>
                          <div className="fhv-sum-lines">
                            <div><span>MRP Total</span><span>{formatINR(mrpTotal)}</span></div>
                            {mrpSavings > 0 && <div className="save"><span>Brand Discount</span><strong>−{formatINR(mrpSavings)}</strong></div>}
                            <div><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div><span>Shipping {afterDiscount >= 1999 ? '(Free over ₹1,999)' : ''}</span><strong>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</strong></div>
                            <div className="grand"><span>Total Payable</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                          <button type="button" className="fhv-btn-pri full lg" onClick={() => goToMode('checkout')}>Proceed to Checkout →</button>
                        </aside>
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'checkout' && (
                  <section className="fhv-section">
                    <div className="fhv-sec-head">
                      <div><small>DEMO CHECKOUT</small><h2>Delivery & Payment</h2></div>
                      <span className="fhv-demo-tag"><ShieldCheck size={13} /> No real order or payment</span>
                    </div>

                    {confirmedOrder ? (
                      <div className="fhv-confirmed">
                        <div className="fhv-ok-circle"><Check size={28} /></div>
                        <small>ORDER CONFIRMED (FRONTEND DEMO)</small>
                        <h3>Demo Order #{confirmedOrder.id}</h3>
                        <p>Delivering to <strong>{confirmedOrder.address}</strong> via {confirmedOrder.payment}.</p>
                        <div className="fhv-conf-items">
                          {confirmedOrder.items.map(i => (
                            <div key={i.key}><span>{i.qty} × {i.name} ({i.size}, {i.color})</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                          ))}
                          {confirmedOrder.savings > 0 && <div className="save"><span>Total Demo Savings</span><strong>{formatINR(confirmedOrder.savings)}</strong></div>}
                          <div className="grand"><span>Total Paid (Demo)</span><strong>{formatINR(confirmedOrder.total)}</strong></div>
                        </div>
                        <button type="button" className="fhv-btn-pri" onClick={() => { setConfirmedOrder(null); setCart([]); goToMode('shop') }}>
                          Start New Demo Order
                        </button>
                      </div>
                    ) : (
                      <div className="fhv-cart-grid">
                        <form className="fhv-form" onSubmit={handleCheckout}>
                          <h3><CreditCard size={16} /> Shipping Address (Demo)</h3>
                          <div className="fhv-form-row">
                            <label>Full Name<input required value={checkoutForm.name} onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })} placeholder="Riya Kapoor" /></label>
                            <label>Phone<input required value={checkoutForm.phone} onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
                          </div>
                          <label>Delivery Address<textarea required rows={2} value={checkoutForm.address} onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })} placeholder="Flat 12B, Sea View Heights" /></label>
                          <div className="fhv-form-row">
                            <label>Pincode<input required value={checkoutForm.pincode} onChange={e => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })} placeholder="400050" /></label>
                            <label>Payment Method (Demo)
                              <select value={checkoutForm.payment} onChange={e => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}>
                                <option>UPI (Demo)</option><option>Credit / Debit Card (Demo)</option><option>Cash on Delivery (Demo)</option>
                              </select>
                            </label>
                          </div>
                          <button type="submit" className="fhv-btn-pri full lg" disabled={cart.length === 0}>
                            Confirm Demo Order · {formatINR(grandTotal)}
                          </button>
                          <small className="fhv-note">Frontend showcase only — no real payment is processed.</small>
                        </form>

                        <aside className="fhv-summary">
                          <h3>Bag Summary ({bagCount})</h3>
                          <div className="fhv-sum-lines">
                            {cart.map(i => (
                              <div key={i.key}><span>{i.qty} × {i.name} ({i.size})</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                            ))}
                            <div><span>Shipping</span><strong>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div className="grand"><span>Total</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                        </aside>
                      </div>
                    )}
                  </section>
                )}
              </main>

              <footer className="fhv-footer">
                <div><strong>{design.brand}</strong><p>{design.tagline}</p></div>
                <div><span>{design.contact.hours}</span><span>Free shipping over ₹1,999 · Prices in INR (₹)</span></div>
              </footer>

              {/* Product Details Modal with Size & Colour Pickers */}
              {detailProduct && (
                <div className="fhv-modal-backdrop" onClick={() => setDetailProduct(null)}>
                  <div className="fhv-modal" onClick={e => e.stopPropagation()}>
                    <button type="button" className="fhv-modal-close" onClick={() => setDetailProduct(null)} aria-label="Close"><X size={16} /></button>
                    <div className="fhv-modal-grid">
                      <img src={getCafePhotoUrl(detailProduct.image, 760, 84)} alt={detailProduct.name} onError={e => handleCafeImageError(e, detailProduct.name)} />
                      <div className="fhv-modal-info">
                        <small>{detailProduct.category} · {detailProduct.badge}</small>
                        <h3>{detailProduct.name}</h3>
                        <p>{detailProduct.desc}</p>
                        <div className="fhv-fabric"><strong>Fabric:</strong> {detailProduct.fabric}</div>

                        <div className="fhv-picker">
                          <span>Size: <b>{selectedSize}</b></span>
                          <div className="fhv-size-grid">
                            {detailProduct.sizes.map(sz => (
                              <button key={sz} type="button" className={selectedSize === sz ? 'active' : ''} onClick={() => setSelectedSize(sz)}>{sz}</button>
                            ))}
                          </div>
                        </div>

                        <div className="fhv-picker">
                          <span>Colour: <b>{selectedColor}</b></span>
                          <div className="fhv-color-grid">
                            {detailProduct.colors.map(cl => (
                              <button key={cl.name} type="button" className={selectedColor === cl.name ? 'active' : ''} onClick={() => setSelectedColor(cl.name)}>
                                <i style={{ background: cl.hex }} /> {cl.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="fhv-modal-price">
                          <strong>{formatINR(detailProduct.price)}</strong>
                          {detailProduct.mrp > detailProduct.price && <><s>{formatINR(detailProduct.mrp)}</s><span>Save {formatINR(detailProduct.mrp - detailProduct.price)}</span></>}
                        </div>

                        <div className="fhv-modal-cta">
                          <div className="fhv-qty lg">
                            <button type="button" onClick={() => setDetailQty(q => Math.max(1, q - 1))}><Minus size={13} /></button>
                            <span>{detailQty}</span>
                            <button type="button" onClick={() => setDetailQty(q => q + 1)}><Plus size={13} /></button>
                          </div>
                          <button type="button" className="fhv-btn-pri lg" onClick={() => { addToBag(detailProduct, selectedSize, selectedColor, detailQty); setDetailProduct(null) }}>
                            Add to Bag · {formatINR(detailProduct.price * detailQty)}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button type="button" className="fhv-side-arrow fhv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next slide">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Thumbnail Strip */}
        <footer className="fhv-thumbs-bar">
          <div className="fhv-thumbs" ref={thumbsRef}>
            {design.pages.map((pg, i) => (
              <button key={pg.id} type="button" data-slide-idx={i} className={`fhv-thumb ${i === pageIdx ? 'active' : ''}`} onClick={() => goPage(i)}>
                <span>{String(i + 1).padStart(2, '0')}</span><b>{pg.name}</b>
              </button>
            ))}
          </div>
        </footer>

        {toast && <div className="fhv-toast">{toast}</div>}
      </div>
    </div>
  )
}
