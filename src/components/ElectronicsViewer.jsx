import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronLeft, ChevronRight, Copy, CreditCard, GitCompare, Maximize2, Menu,
  Minimize2, Minus, Plus, RotateCcw, Search, ShieldCheck, ShoppingCart, Star,
  Tag, Trash2, Truck, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { deliveryCities } from '../data/electronicsPortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/ElectronicsThemes.css'

export default function ElectronicsViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [city, setCity] = useState(deliveryCities[0])

  // Discovery filters
  const maxCatalogPrice = useMemo(() => Math.max(...design.products.map(p => p.price)), [design.products])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [brandFilter, setBrandFilter] = useState('All')
  const [maxPrice, setMaxPrice] = useState(maxCatalogPrice)
  const [sortBy, setSortBy] = useState('featured')

  // Product comparison (up to 3 products)
  const [compareIds, setCompareIds] = useState(() => design.products.slice(0, 2).map(p => p.id))

  // Details modal
  const [detailItem, setDetailItem] = useState(null)
  const [detailQty, setDetailQty] = useState(1)

  // Cart & checkout demo
  const [cart, setCart] = useState(() => {
    const p = design.products[0]
    return [{ id: p.id, name: p.name, brandName: p.brandName, image: p.image, price: p.price, mrp: p.mrp, qty: 1 }]
  })
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [checkoutForm, setCheckoutForm] = useState({ name: '', phone: '', address: '', pincode: '', payment: 'UPI (Demo)' })
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactSent, setContactSent] = useState(false)

  // Toast & refs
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
    if (idx >= 0) { goPage(idx); return }
    const shopIdx = design.pages.findIndex(p => p.mode === 'shop')
    goPage(shopIdx >= 0 ? shopIdx : 0)
  }, [design.pages, goPage])

  useEffect(() => {
    if (pageScrollRef.current) pageScrollRef.current.scrollTop = 0
    const activeThumb = thumbsRef.current?.querySelector(`[data-slide-idx="${pageIdx}"]`)
    activeThumb?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIdx])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (detailItem) { setDetailItem(null); return }
        onClose()
      } else if (!detailItem && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowRight') goPage(pageIdx + 1)
        else if (e.key === 'ArrowLeft') goPage(pageIdx - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailItem, goPage, onClose, pageIdx])

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await shellRef.current?.requestFullscreen?.()
      else await document.exitFullscreen?.()
    } catch { showToast('Fullscreen unavailable in this browser context.') }
  }

  const onTouchStart = e => { swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }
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

  const brands = useMemo(() => ['All', ...new Set(design.products.map(p => p.brandName))], [design.products])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = design.products.filter(p => {
      const cOk = activeCategory === 'All' || p.category === activeCategory
      const bOk = brandFilter === 'All' || p.brandName === brandFilter
      const pOk = p.price <= maxPrice
      const qOk = !q || p.name.toLowerCase().includes(q) || p.brandName.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      return cOk && bOk && pOk && qOk
    })
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'popular') return [...list].sort((a, b) => b.popularity - a.popularity)
    return list
  }, [activeCategory, brandFilter, design.products, maxPrice, searchQuery, sortBy])

  const toggleCompare = id => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      if (prev.length >= 3) {
        showToast('You can compare up to 3 products at once.')
        return prev
      }
      showToast('Added to comparison list.')
      return [...prev, id]
    })
  }

  const compareProducts = useMemo(
    () => design.products.filter(p => compareIds.includes(p.id)),
    [compareIds, design.products]
  )
  const compareSpecKeys = useMemo(
    () => [...new Set(compareProducts.flatMap(p => Object.keys(p.specs)))],
    [compareProducts]
  )

  const addToCart = (item, qty = 1) => {
    setCart(prev => {
      const found = prev.find(c => c.id === item.id)
      if (found) return prev.map(c => (c.id === item.id ? { ...c, qty: c.qty + qty } : c))
      return [...prev, { id: item.id, name: item.name, brandName: item.brandName, image: item.image, price: item.price, mrp: item.mrp, qty }]
    })
    showToast(`Added ${qty} × ${item.name} (${formatINR(item.price * qty)})`)
  }
  const updateQty = (id, delta) => setCart(prev => prev.map(c => (c.id === id ? { ...c, qty: c.qty + delta } : c)).filter(c => c.qty > 0))
  const removeItem = id => setCart(prev => prev.filter(c => c.id !== id))

  const cartCount = cart.reduce((s, c) => s + c.qty, 0)
  const mrpTotal = cart.reduce((s, c) => s + Math.max(c.mrp, c.price) * c.qty, 0)
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0)
  const mrpSavings = Math.max(0, mrpTotal - subtotal)
  const couponDiscount = appliedCoupon && subtotal > 0 ? Math.min(Math.round(subtotal * 0.05), 3000) : 0
  const afterDiscount = Math.max(0, subtotal - couponDiscount)
  const deliveryFee = subtotal === 0 || afterDiscount >= 2999 ? 0 : 99
  const grandTotal = afterDiscount + deliveryFee

  const applyCoupon = code => {
    const clean = (code ?? couponInput).trim().toUpperCase()
    if (!clean) { showToast('Enter a demo coupon code first.'); return }
    if ([design.couponCode, ...design.offers.map(o => o.code), 'TECH5', 'SAVE5', 'FREESHIP'].includes(clean)) {
      setAppliedCoupon(clean)
      setCouponInput(clean)
      showToast(`Demo coupon ${clean} applied!`)
    } else showToast(`Try demo code ${design.couponCode}`)
  }

  const copyCode = async code => {
    try { await navigator.clipboard?.writeText(code) } catch { /* ignore */ }
    showToast(`Copied demo code: ${code}`)
  }

  const handleCheckout = e => {
    e.preventDefault()
    if (cart.length === 0) { showToast('Add at least one item before checkout.'); return }
    const id = `EL-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmedOrder({
      id,
      items: cart.map(i => ({ ...i })),
      total: grandTotal,
      savings: mrpSavings + couponDiscount,
      address: `${checkoutForm.address}${checkoutForm.pincode ? `, ${checkoutForm.pincode}` : ''} · ${city.split('·')[0].trim()}`,
      payment: checkoutForm.payment,
    })
    showToast(`Demo order ${id} confirmed (frontend only).`)
  }

  const page = design.pages[pageIdx] || design.pages[0]

  const renderProductCard = item => {
    const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
    const isCompared = compareIds.includes(item.id)
    return (
      <article key={item.id} className="elv-prod-card">
        <div className="elv-prod-img" role="button" tabIndex={0} onClick={() => { setDetailItem(item); setDetailQty(1) }} onKeyDown={e => e.key === 'Enter' && (setDetailItem(item), setDetailQty(1))}>
          <img src={getCafePhotoUrl(item.image, 620, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
          {off > 0 && <span className="elv-off-pill">-{off}%</span>}
          <span className={`elv-stock ${item.stock === 'Limited' ? 'lim' : ''}`}>{item.stock}</span>
        </div>
        <div className="elv-prod-body">
          <div className="elv-prod-top">
            <span>{item.brandName} · {item.category}</span>
            <em><Star size={11} fill="currentColor" /> {item.rating}</em>
          </div>
          <h4>{item.name}</h4>
          <p>{item.desc}</p>
          <div className="elv-spec-row">
            {Object.entries(item.specs).slice(0, 2).map(([k, v]) => <span key={k}><b>{k}:</b> {v}</span>)}
          </div>
          <div className="elv-prod-foot">
            <div className="elv-price">
              <strong>{formatINR(item.price)}</strong>
              {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
            </div>
            <div className="elv-prod-btns">
              <button type="button" className={`elv-btn-cmp ${isCompared ? 'active' : ''}`} onClick={() => toggleCompare(item.id)} title="Toggle compare">
                <GitCompare size={12} />
              </button>
              <button type="button" className="elv-btn-pri" onClick={() => addToCart(item, 1)}>
                <Plus size={12} /> Cart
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

    if (design.heroStyle === 'arena-full') {
      return (
        <section className="elv-hero elv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="elv-scrim" />
          <div className="elv-hero-in">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="elv-hero-btns">
              <button type="button" className="elv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="elv-btn-outline light lg" onClick={() => goToMode('compare')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'acoustic-band') {
      return (
        <section className="elv-hero elv-hero-band">
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <div className="elv-band-row">
            <p>{design.hero.subcopy}</p>
            <div className="elv-hero-btns">
              <button type="button" className="elv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="elv-btn-outline lg" onClick={() => goToMode('compare')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="elv-band-grid">
            {[p0, p1, p2].map(p => (
              <div key={p.id} className="elv-band-tile" onClick={() => { setDetailItem(p); setDetailQty(1) }}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span>{p.name} · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'spec-deck') {
      return (
        <section className="elv-hero elv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="elv-spec-deck">
              {Object.entries(p0.specs).map(([k, v]) => (
                <div key={k}><span>{k}</span><strong>{v}</strong></div>
              ))}
            </div>
            <div className="elv-hero-btns">
              <button type="button" className="elv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="elv-btn-outline lg" onClick={() => goToMode('compare')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="elv-split-photo" onClick={() => { setDetailItem(p0); setDetailQty(1) }}>
            <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
            <div className="elv-float-cap"><span>{p0.brandName}</span><strong>{p0.name} · {formatINR(p0.price)}</strong></div>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'grid-mosaic') {
      return (
        <section className="elv-hero elv-hero-asym">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="elv-hero-btns">
              <button type="button" className="elv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="elv-btn-outline lg" onClick={() => goToMode('offers')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="elv-mos-grid">
            <img className="m-a" src={getCafePhotoUrl(p0.image, 760, 82)} alt={p0.name} onClick={() => { setDetailItem(p0); setDetailQty(1) }} onError={e => handleCafeImageError(e, p0.name)} />
            <img src={getCafePhotoUrl(p1.image, 500, 80)} alt={p1.name} onClick={() => { setDetailItem(p1); setDetailQty(1) }} onError={e => handleCafeImageError(e, p1.name)} />
            <img src={getCafePhotoUrl(p2.image, 500, 80)} alt={p2.name} onClick={() => { setDetailItem(p2); setDetailQty(1) }} onError={e => handleCafeImageError(e, p2.name)} />
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'mega-hub') {
      return (
        <section className="elv-hero elv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="elv-cat-chips">
              {design.categories.slice(1).map(c => (
                <button key={c} type="button" onClick={() => { setActiveCategory(c); goToMode('shop') }}>{c}</button>
              ))}
            </div>
            <div className="elv-hero-btns">
              <button type="button" className="elv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="elv-btn-outline lg" onClick={() => goToMode('compare')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="elv-mega-duo">
            {[p0, p1].map(p => (
              <div key={p.id} className="elv-m-tile" onClick={() => { setDetailItem(p); setDetailQty(1) }}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span><b>{p.category}</b> · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    return (
      <section className="elv-hero elv-hero-split">
        <div>
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <p>{design.hero.subcopy}</p>
          <div className="elv-hero-btns">
            <button type="button" className="elv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="elv-btn-outline lg" onClick={() => goToMode('compare')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className="elv-split-photo" onClick={() => { setDetailItem(p0); setDetailQty(1) }}>
          <img src={getCafePhotoUrl(p0.image, 860, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <div className="elv-float-cap"><span>{p0.brandName}</span><strong>{p0.name} · {formatINR(p0.price)}</strong></div>
        </div>
      </section>
    )
  }

  return (
    <div className="elv-backdrop" role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="elv-shell" ref={shellRef}>
        <header className="elv-topbar">
          <div className="elv-id">
            <span className="elv-num">{design.number}</span>
            <div>
              <strong>{design.name}</strong>
              <span>{design.designCategory} · {design.brand}</span>
            </div>
          </div>

          <div className="elv-status">
            <span>{page.name}</span>
            <b>{pageIdx + 1} / {design.pages.length}</b>
          </div>

          <div className="elv-actions">
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <span className="elv-zoom-txt">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(z => Math.min(1.25, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={14} /></button>
            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">{isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
            <button type="button" className="elv-close" onClick={onClose} aria-label="Close website preview"><X size={16} /></button>
          </div>
        </header>

        <div className="elv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button type="button" className="elv-side-arrow elv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous slide"><ChevronLeft size={20} /></button>

          <div className="elv-viewport" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="elv-chrome" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="elv-dots"><i /><i /><i /></div>
              <div className="elv-url">https://{design.domain}/{page.id === 'home' ? '' : page.id}</div>
              <span className="elv-demo-chip">Demo Showcase</span>
            </div>

            <div key={page.id} ref={pageScrollRef} className={`elv-site elv-theme-${design.palette} elv-slide-enter`}>
              <div className="elv-promo">
                <span><Tag size={11} /> {design.promoStrip}</span>
                <button type="button" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>Code: <b>{design.couponCode}</b></button>
              </div>

              <nav className="elv-nav">
                <button type="button" className="elv-logo" onClick={() => goToMode('home')}>
                  <i className="elv-chip" /><span>{design.brand}</span>
                </button>

                {design.navStyle === 'mega-search' ? (
                  <div className="elv-nav-search">
                    <Search size={14} />
                    <input type="text" placeholder="Search gadgets, brands, specs..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && goToMode('shop')} />
                  </div>
                ) : (
                  <div className={`elv-nav-links ${mobileNavOpen ? 'open' : ''}`}>
                    {design.pages.slice(0, 6).map((p, i) => (
                      <button key={p.id} type="button" className={i === pageIdx ? 'active' : ''} onClick={() => goPage(i)}>{p.name}</button>
                    ))}
                  </div>
                )}

                <div className="elv-nav-right">
                  <select className="elv-city" value={city} onChange={e => setCity(e.target.value)} aria-label="Delivery city">
                    {deliveryCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button type="button" className="elv-cart-btn" onClick={() => goToMode('cart')}>
                    <ShoppingCart size={14} /> <span>{cartCount}</span> <em>{formatINR(grandTotal)}</em>
                  </button>
                  <button type="button" className="elv-mob-btn" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle navigation"><Menu size={18} /></button>
                </div>
              </nav>

              <main className="elv-main">
                {page.mode === 'home' && (
                  <>
                    {renderHero()}

                    <section className="elv-trust">
                      <div><Truck size={15} /> Free delivery above ₹2,999</div>
                      <div><GitCompare size={15} /> Compare up to 3 models side by side</div>
                      <div><ShieldCheck size={15} /> Sample demo specs — fictional brands</div>
                    </section>

                    <section className="elv-section">
                      <div className="elv-sec-head">
                        <div><small>FEATURED HARDWARE</small><h2>{design.shelfTitle}</h2></div>
                        <button type="button" className="elv-link-btn" onClick={() => goToMode('shop')}>View All ({design.products.length}) →</button>
                      </div>
                      <div className="elv-grid-3">{design.products.slice(0, 3).map(renderProductCard)}</div>
                    </section>
                  </>
                )}

                {(page.mode === 'shop' || page.mode === 'new' || page.mode === 'bestsellers') && (
                  <section className="elv-section">
                    <div className="elv-sec-head">
                      <div><small>FICTIONAL DEMO CATALOG · INR</small><h2>{page.name}</h2></div>
                      <div className="elv-controls">
                        <div className="elv-search-in">
                          <Search size={14} />
                          <input type="text" placeholder="Search product or brand..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                        </div>
                        <select className="elv-sel" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort products">
                          <option value="featured">Sort: Featured</option>
                          <option value="popular">Sort: Popularity</option>
                          <option value="price-asc">Price: Low to High</option>
                          <option value="price-desc">Price: High to Low</option>
                        </select>
                      </div>
                    </div>

                    <div className="elv-filter-stack">
                      <div className="elv-pills">
                        {design.categories.map(cat => (
                          <button key={cat} type="button" className={activeCategory === cat ? 'active' : ''} onClick={() => setActiveCategory(cat)}>{cat}</button>
                        ))}
                      </div>
                      <div className="elv-subfilters">
                        <label>Brand:
                          <select value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
                            {brands.map(b => <option key={b} value={b}>{b}</option>)}
                          </select>
                        </label>
                        <label>Max: <b>{formatINR(maxPrice)}</b>
                          <input type="range" min={Math.min(...design.products.map(p => p.price))} max={maxCatalogPrice} step={500} value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} />
                        </label>
                        <button type="button" className="elv-reset-btn" onClick={() => { setActiveCategory('All'); setBrandFilter('All'); setMaxPrice(maxCatalogPrice); setSearchQuery('') }}>Reset</button>
                      </div>
                    </div>

                    {(() => {
                      let list = filteredProducts
                      if (page.mode === 'bestsellers') list = [...list].sort((a, b) => b.popularity - a.popularity)
                      if (page.mode === 'new') list = [...list].reverse()
                      return list.length === 0
                        ? <div className="elv-empty">No electronics match your current filters.</div>
                        : <div className="elv-grid-3">{list.map(renderProductCard)}</div>
                    })()}
                    <p className="elv-disclaimer">Note: Brands, specifications, stock states, and prices are illustrative fictional demo data — no real warranty claims apply.</p>
                  </section>
                )}

                {page.mode === 'compare' && (
                  <section className="elv-section">
                    <div className="elv-sec-head">
                      <div><small>SIDE-BY-SIDE SPEC CHECK</small><h2>Product Comparison ({compareProducts.length}/3)</h2></div>
                      <button type="button" className="elv-link-btn" onClick={() => goToMode('shop')}>Add more from catalog →</button>
                    </div>
                    <div className="elv-pills" style={{ marginBottom: 18 }}>
                      {design.products.map(p => (
                        <button key={p.id} type="button" className={compareIds.includes(p.id) ? 'active' : ''} onClick={() => toggleCompare(p.id)}>
                          {compareIds.includes(p.id) ? '✓ ' : '+ '}{p.name}
                        </button>
                      ))}
                    </div>

                    {compareProducts.length === 0 ? (
                      <div className="elv-empty">Select up to 3 products above to compare their specifications side by side.</div>
                    ) : (
                      <div className="elv-table-wrap">
                        <table className="elv-cmp-table">
                          <thead>
                            <tr>
                              <th>Specification</th>
                              {compareProducts.map(p => (
                                <th key={p.id}>
                                  <img src={getCafePhotoUrl(p.image, 260, 76)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                                  <strong>{p.name}</strong>
                                  <span>{p.brandName} · {formatINR(p.price)}</span>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr><td>Availability</td>{compareProducts.map(p => <td key={p.id}>{p.stock}</td>)}</tr>
                            <tr><td>Rating (Demo)</td>{compareProducts.map(p => <td key={p.id}>★ {p.rating}</td>)}</tr>
                            {compareSpecKeys.map(k => (
                              <tr key={k}><td>{k}</td>{compareProducts.map(p => <td key={p.id}>{p.specs[k] || '—'}</td>)}</tr>
                            ))}
                            <tr>
                              <td>Action</td>
                              {compareProducts.map(p => (
                                <td key={p.id}><button type="button" className="elv-btn-pri" onClick={() => addToCart(p, 1)}>Add to Cart</button></td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'offers' && (
                  <section className="elv-section">
                    <div className="elv-sec-head"><div><small>DEMO DEALS & BUNDLES</small><h2>{page.name}</h2></div></div>
                    <div className="elv-grid-2">
                      {design.offers.map(off => (
                        <article key={off.title} className="elv-offer-card">
                          <div className="elv-offer-top">
                            <span>{off.valid}</span>
                            <button type="button" className="elv-copy-btn" onClick={() => copyCode(off.code)}><Copy size={12} /> {off.code}</button>
                          </div>
                          <h3>{off.title}</h3>
                          <p>{off.desc}</p>
                          <button type="button" className="elv-btn-pri" onClick={() => { applyCoupon(off.code); goToMode('cart') }}>Apply in Cart Demo</button>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'support' && (
                  <section className="elv-section">
                    <div className="elv-sec-head"><div><small>HELP & DOCUMENTATION</small><h2>{page.name}</h2></div></div>
                    <div className="elv-grid-3">
                      {design.supportTopics.map((tp, i) => (
                        <article key={tp.title} className="elv-info-card">
                          <span>0{i + 1}</span>
                          <h3>{tp.title}</h3>
                          <p>{tp.desc}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'about' && (
                  <section className="elv-section">
                    <div className="elv-two-col">
                      <div>
                        <small className="elv-eyebrow">ABOUT {design.brand}</small>
                        <h2 className="elv-h2-lg">{design.about.title}</h2>
                        <p className="elv-lead">{design.about.body}</p>
                        <ul className="elv-checks">{design.about.highlights.map(h => <li key={h}><Check size={15} /> {h}</li>)}</ul>
                      </div>
                      <img className="elv-about-img" src={getCafePhotoUrl(design.products[2]?.image || design.products[0].image, 860, 82)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
                    </div>
                  </section>
                )}

                {page.mode === 'contact' && (
                  <section className="elv-section">
                    <div className="elv-sec-head"><div><small>EXPERIENCE CENTER</small><h2>Contact {design.brand}</h2></div></div>
                    <div className="elv-two-col">
                      <div className="elv-panel">
                        <h3>Flagship Hub</h3>
                        <p><strong>Address:</strong> {design.contact.address}</p>
                        <p><strong>Hours:</strong> {design.contact.hours}</p>
                        <p><strong>Phone:</strong> {design.contact.phone}</p>
                        <p><strong>Email:</strong> {design.contact.email}</p>
                      </div>
                      <form className="elv-form" onSubmit={e => { e.preventDefault(); setContactSent(true); showToast('Demo enquiry captured.') }}>
                        <label>Full Name<input required value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Siddharth Rao" /></label>
                        <label>Email<input type="email" required value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} placeholder="you@example.com" /></label>
                        <label>Message<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Ask about specs, bundles, or demo store features..." /></label>
                        <button type="submit" className="elv-btn-pri full">Send Enquiry (Demo)</button>
                        {contactSent && <div className="elv-ok"><Check size={14} /> Frontend demo enquiry received.</div>}
                      </form>
                    </div>
                  </section>
                )}

                {page.mode === 'cart' && (
                  <section className="elv-section">
                    <div className="elv-sec-head">
                      <div><small>SHOPPING CART</small><h2>Your Tech Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})</h2></div>
                      <span className="elv-demo-tag"><ShieldCheck size={13} /> Demo calculations only</span>
                    </div>

                    {cart.length === 0 ? (
                      <div className="elv-empty">Your cart is empty.<button type="button" className="elv-btn-pri" onClick={() => goToMode('shop')}>Browse Electronics</button></div>
                    ) : (
                      <div className="elv-cart-grid">
                        <div>
                          {cart.map(c => (
                            <div key={c.id} className="elv-cart-row">
                              <img src={getCafePhotoUrl(c.image, 220, 78)} alt={c.name} onError={e => handleCafeImageError(e, c.name)} />
                              <div className="elv-cart-meta">
                                <strong>{c.name}</strong>
                                <small>{c.brandName}</small>
                                <div><em>{formatINR(c.price)}</em>{c.mrp > c.price && <s>{formatINR(c.mrp)}</s>}</div>
                              </div>
                              <div className="elv-qty">
                                <button type="button" onClick={() => updateQty(c.id, -1)} aria-label="Decrease"><Minus size={12} /></button>
                                <span>{c.qty}</span>
                                <button type="button" onClick={() => updateQty(c.id, 1)} aria-label="Increase"><Plus size={12} /></button>
                              </div>
                              <strong className="elv-row-tot">{formatINR(c.price * c.qty)}</strong>
                              <button type="button" className="elv-del" onClick={() => removeItem(c.id)} aria-label="Remove"><Trash2 size={15} /></button>
                            </div>
                          ))}
                        </div>

                        <aside className="elv-summary">
                          <h3>Order Summary</h3>
                          <div className="elv-coupon">
                            <input type="text" placeholder={`Code (${design.couponCode})`} value={couponInput} onChange={e => setCouponInput(e.target.value)} />
                            <button type="button" onClick={() => applyCoupon()}>Apply</button>
                          </div>
                          <div className="elv-sum-lines">
                            <div><span>MRP Total</span><span>{formatINR(mrpTotal)}</span></div>
                            {mrpSavings > 0 && <div className="save"><span>MRP Discount</span><strong>−{formatINR(mrpSavings)}</strong></div>}
                            <div><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div><span>Delivery {afterDiscount >= 2999 ? '(Free over ₹2,999)' : ''}</span><strong>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</strong></div>
                            <div className="grand"><span>Total Payable</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                          <button type="button" className="elv-btn-pri full lg" onClick={() => goToMode('checkout')}>Proceed to Checkout →</button>
                        </aside>
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'checkout' && (
                  <section className="elv-section">
                    <div className="elv-sec-head">
                      <div><small>DEMO CHECKOUT</small><h2>Delivery & Payment</h2></div>
                      <span className="elv-demo-tag"><ShieldCheck size={13} /> No real order or payment</span>
                    </div>

                    {confirmedOrder ? (
                      <div className="elv-confirmed">
                        <div className="elv-ok-circle"><Check size={28} /></div>
                        <small>ORDER CONFIRMED (FRONTEND DEMO)</small>
                        <h3>Demo Order #{confirmedOrder.id}</h3>
                        <p>Sample delivery to <strong>{confirmedOrder.address}</strong> via {confirmedOrder.payment}.</p>
                        <div className="elv-conf-items">
                          {confirmedOrder.items.map(i => (
                            <div key={i.id}><span>{i.qty} × {i.name}</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                          ))}
                          {confirmedOrder.savings > 0 && <div className="save"><span>Total Demo Savings</span><strong>{formatINR(confirmedOrder.savings)}</strong></div>}
                          <div className="grand"><span>Total Demo Amount</span><strong>{formatINR(confirmedOrder.total)}</strong></div>
                        </div>
                        <button type="button" className="elv-btn-pri" onClick={() => { setConfirmedOrder(null); setCart([]); goToMode('shop') }}>Start New Demo Order</button>
                      </div>
                    ) : (
                      <div className="elv-cart-grid">
                        <form className="elv-form" onSubmit={handleCheckout}>
                          <h3><CreditCard size={16} /> Shipping Details (Demo)</h3>
                          <div className="elv-form-row">
                            <label>Full Name<input required value={checkoutForm.name} onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })} placeholder="Varun Nair" /></label>
                            <label>Phone<input required value={checkoutForm.phone} onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
                          </div>
                          <label>Address<textarea required rows={2} value={checkoutForm.address} onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })} placeholder="Flat 5C, Skyline Towers" /></label>
                          <div className="elv-form-row">
                            <label>Pincode<input required value={checkoutForm.pincode} onChange={e => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })} placeholder="560001" /></label>
                            <label>Payment Method (Demo)
                              <select value={checkoutForm.payment} onChange={e => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}>
                                <option>UPI (Demo)</option><option>Credit / Debit Card (Demo)</option><option>EMI / Pay Later (Demo)</option>
                              </select>
                            </label>
                          </div>
                          <button type="submit" className="elv-btn-pri full lg" disabled={cart.length === 0}>Confirm Demo Order · {formatINR(grandTotal)}</button>
                          <small className="elv-disclaimer">Frontend showcase only — no real order or payment is processed.</small>
                        </form>
                        <aside className="elv-summary">
                          <h3>Items ({cartCount})</h3>
                          <div className="elv-sum-lines">
                            {cart.map(i => <div key={i.id}><span>{i.qty} × {i.name}</span><strong>{formatINR(i.price * i.qty)}</strong></div>)}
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

              <footer className="elv-footer">
                <div><strong>{design.brand}</strong><p>{design.tagline}</p></div>
                <div><span>{design.contact.hours}</span><span>Prices in INR (₹) · Fictional demo specs & brands</span></div>
              </footer>

              {/* Product Details Modal */}
              {detailItem && (
                <div className="elv-modal-backdrop" onClick={() => setDetailItem(null)}>
                  <div className="elv-modal" onClick={e => e.stopPropagation()}>
                    <button type="button" className="elv-modal-close" onClick={() => setDetailItem(null)} aria-label="Close"><X size={16} /></button>
                    <div className="elv-modal-grid">
                      <img src={getCafePhotoUrl(detailItem.image, 760, 84)} alt={detailItem.name} onError={e => handleCafeImageError(e, detailItem.name)} />
                      <div className="elv-modal-info">
                        <small>{detailItem.brandName} · {detailItem.category} · {detailItem.stock}</small>
                        <h3>{detailItem.name}</h3>
                        <p>{detailItem.desc}</p>
                        <ul className="elv-specs">
                          {Object.entries(detailItem.specs).map(([k, v]) => (
                            <li key={k}><span>{k}</span><strong>{v}</strong></li>
                          ))}
                        </ul>
                        <div className="elv-modal-price">
                          <strong>{formatINR(detailItem.price)}</strong>
                          {detailItem.mrp > detailItem.price && <><s>{formatINR(detailItem.mrp)}</s><span>Save {formatINR(detailItem.mrp - detailItem.price)}</span></>}
                        </div>
                        <div className="elv-modal-cta">
                          <div className="elv-qty lg">
                            <button type="button" onClick={() => setDetailQty(q => Math.max(1, q - 1))}><Minus size={13} /></button>
                            <span>{detailQty}</span>
                            <button type="button" onClick={() => setDetailQty(q => q + 1)}><Plus size={13} /></button>
                          </div>
                          <button type="button" className="elv-btn-pri lg" onClick={() => { addToCart(detailItem, detailQty); setDetailItem(null) }}>
                            Add to Cart · {formatINR(detailItem.price * detailQty)}
                          </button>
                          <button type="button" className="elv-btn-outline" onClick={() => { toggleCompare(detailItem.id); setDetailItem(null); goToMode('compare') }}>
                            <GitCompare size={14} /> Compare
                          </button>
                        </div>
                        <small className="elv-modal-note">Sample specs only — fictional brands & demo data.</small>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button type="button" className="elv-side-arrow elv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next slide"><ChevronRight size={20} /></button>
        </div>

        <footer className="elv-thumbs-bar">
          <div className="elv-thumbs" ref={thumbsRef}>
            {design.pages.map((pg, i) => (
              <button key={pg.id} type="button" data-slide-idx={i} className={`elv-thumb ${i === pageIdx ? 'active' : ''}`} onClick={() => goPage(i)}>
                <span>{String(i + 1).padStart(2, '0')}</span><b>{pg.name}</b>
              </button>
            ))}
          </div>
        </footer>

        {toast && <div className="elv-toast">{toast}</div>}
      </div>
    </div>
  )
}
