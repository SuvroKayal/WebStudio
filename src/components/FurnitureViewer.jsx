import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronLeft, ChevronRight, Copy, CreditCard, Maximize2, Menu, Minimize2,
  Minus, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag, Star, Tag, Trash2,
  Truck, Wrench, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { deliveryCities } from '../data/furniturePortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/FurnitureThemes.css'

export default function FurnitureViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [city, setCity] = useState(deliveryCities[0])

  // Discovery filters
  const [searchQuery, setSearchQuery] = useState('')
  const [roomFilter, setRoomFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [materialFilter, setMaterialFilter] = useState('All')
  const [colorFilter, setColorFilter] = useState('All')
  const [sortBy, setSortBy] = useState('featured')

  // Product detail modal + independent multi-angle image gallery
  const [detailItem, setDetailItem] = useState(null)
  const [detailImgIdx, setDetailImgIdx] = useState(0)
  const [selectedConfig, setSelectedConfig] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [detailQty, setDetailQty] = useState(1)

  // Custom furniture request demo
  const [customForm, setCustomForm] = useState({ name: '', piece: '3-Seater Sofa', dimensions: '', finish: 'Warm Walnut', notes: '' })
  const [customConfirm, setCustomConfirm] = useState(null)

  // Cart & checkout demo state
  const [cart, setCart] = useState(() => {
    const p = design.products[0]
    return [{
      key: `${p.id}-${p.configs[0]}-${p.colors[0]?.name || 'Default'}`,
      id: p.id,
      name: p.name,
      config: p.configs[0],
      color: p.colors[0]?.name || 'Default',
      dimensions: p.dimensions,
      image: p.image,
      price: p.price,
      mrp: p.mrp,
      qty: 1,
    }]
  })
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [checkoutForm, setCheckoutForm] = useState({ name: '', phone: '', address: '', pincode: '', payment: 'UPI (Demo)' })
  const [confirmedOrder, setConfirmedOrder] = useState(null)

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

  const materials = useMemo(() => ['All', ...new Set(design.products.map(p => p.material))], [design.products])
  const allColors = useMemo(() => ['All', ...new Set(design.products.flatMap(p => p.colors.map(c => c.name)))], [design.products])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = design.products.filter(p => {
      const rOk = roomFilter === 'All' || p.room === roomFilter
      const tOk = typeFilter === 'All' || p.type === typeFilter
      const mOk = materialFilter === 'All' || p.material === materialFilter
      const cOk = colorFilter === 'All' || p.colors.some(c => c.name === colorFilter)
      const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.material.toLowerCase().includes(q) || p.room.toLowerCase().includes(q) || p.type.toLowerCase().includes(q)
      return rOk && tOk && mOk && cOk && qOk
    })
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'popular') return [...list].sort((a, b) => b.popularity - a.popularity)
    return list
  }, [colorFilter, design.products, materialFilter, roomFilter, searchQuery, sortBy, typeFilter])

  const openDetails = item => {
    setDetailItem(item)
    setDetailImgIdx(0)
    setSelectedConfig(item.configs[0] || 'Standard')
    setSelectedColor(item.colors[0]?.name || 'Default')
    setDetailQty(1)
  }

  // Multi-angle product gallery derived from the same concept's verified photos
  const detailAngles = useMemo(() => {
    if (!detailItem) return []
    const idx = design.products.findIndex(p => p.id === detailItem.id)
    const count = design.products.length
    return [
      { id: detailItem.image, label: 'Main View' },
      { id: design.products[(idx + 1) % count].image, label: 'Room Context' },
      { id: design.products[(idx + 2) % count].image, label: 'Finish Pairing' },
    ]
  }, [design.products, detailItem])

  const addToCart = (item, config, color, qty = 1) => {
    const cfg = config || item.configs[0] || 'Standard'
    const cl = color || item.colors[0]?.name || 'Default'
    const key = `${item.id}-${cfg}-${cl}`
    setCart(prev => {
      const found = prev.find(c => c.key === key)
      if (found) return prev.map(c => (c.key === key ? { ...c, qty: c.qty + qty } : c))
      return [...prev, { key, id: item.id, name: item.name, config: cfg, color: cl, dimensions: item.dimensions, image: item.image, price: item.price, mrp: item.mrp, qty }]
    })
    showToast(`Added ${qty} × ${item.name} (${cfg})`)
  }
  const updateQty = (key, delta) => setCart(prev => prev.map(c => (c.key === key ? { ...c, qty: c.qty + delta } : c)).filter(c => c.qty > 0))
  const removeItem = key => setCart(prev => prev.filter(c => c.key !== key))

  const cartCount = cart.reduce((s, c) => s + c.qty, 0)
  const mrpTotal = cart.reduce((s, c) => s + Math.max(c.mrp, c.price) * c.qty, 0)
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0)
  const mrpSavings = Math.max(0, mrpTotal - subtotal)
  const couponDiscount = appliedCoupon && subtotal > 0 ? Math.min(Math.round(subtotal * 0.1), 8000) : 0
  const afterDiscount = Math.max(0, subtotal - couponDiscount)
  const deliveryFee = subtotal === 0 || afterDiscount >= 25000 ? 0 : 499
  const grandTotal = afterDiscount + deliveryFee

  const applyCoupon = code => {
    const clean = (code ?? couponInput).trim().toUpperCase()
    if (!clean) { showToast('Enter a demo coupon code first.'); return }
    if ([design.couponCode, 'MAISON10', 'SAVE10', 'FREESHIP'].includes(clean)) {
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
    if (cart.length === 0) { showToast('Add at least one piece first.'); return }
    const id = `FN-${Math.floor(1000 + Math.random() * 9000)}`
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
    return (
      <article key={item.id} className="fnv-prod-card">
        <div className="fnv-prod-img" role="button" tabIndex={0} onClick={() => openDetails(item)} onKeyDown={e => e.key === 'Enter' && openDetails(item)}>
          <img src={getCafePhotoUrl(item.image, 620, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
          {off > 0 && <span className="fnv-off-pill">-{off}%</span>}
          {item.badge && <span className="fnv-badge">{item.badge}</span>}
        </div>
        <div className="fnv-prod-body">
          <div className="fnv-prod-top">
            <span>{item.room} · {item.type}</span>
            <em><Star size={11} fill="currentColor" /> {item.rating}</em>
          </div>
          <h4>{item.name}</h4>
          <small className="fnv-dim">{item.dimensions} · {item.material}</small>
          <p>{item.desc}</p>
          <div className="fnv-swatches">
            {item.colors.map(c => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}
            <span>{item.assembly}</span>
          </div>
          <div className="fnv-prod-foot">
            <div className="fnv-price">
              <strong>{formatINR(item.price)}</strong>
              {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
            </div>
            <div className="fnv-prod-btns">
              <button type="button" className="fnv-btn-ghost" onClick={() => openDetails(item)}>Details</button>
              <button type="button" className="fnv-btn-pri" onClick={() => addToCart(item, item.configs[0], item.colors[0]?.name, 1)}>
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

    if (design.heroStyle === 'room-full') {
      return (
        <section className="fnv-hero fnv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="fnv-scrim" />
          <div className="fnv-hero-in">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fnv-hero-btns">
              <button type="button" className="fnv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fnv-btn-outline light lg" onClick={() => goToMode('inspiration')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'arch-editorial') {
      return (
        <section className="fnv-hero fnv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fnv-hero-btns">
              <button type="button" className="fnv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fnv-btn-outline lg" onClick={() => goToMode('materials')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fnv-arch" onClick={() => openDetails(p0)}>
            <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
            <span>{p0.dimensions} · {formatINR(p0.price)}</span>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'timber-strip') {
      return (
        <section className="fnv-hero fnv-hero-strip">
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <div className="fnv-strip-row">
            <p>{design.hero.subcopy}</p>
            <div className="fnv-hero-btns">
              <button type="button" className="fnv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fnv-btn-outline lg" onClick={() => goToMode('custom')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fnv-strip-grid">
            {[p0, p1, p2].map(p => (
              <div key={p.id} className="fnv-strip-tile" onClick={() => openDetails(p)}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span>{p.name} · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'living-mosaic') {
      return (
        <section className="fnv-hero fnv-hero-asym">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fnv-hero-btns">
              <button type="button" className="fnv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fnv-btn-outline lg" onClick={() => goToMode('inspiration')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fnv-mos-grid">
            <img className="m-a" src={getCafePhotoUrl(p0.image, 760, 82)} alt={p0.name} onClick={() => openDetails(p0)} onError={e => handleCafeImageError(e, p0.name)} />
            <img src={getCafePhotoUrl(p1.image, 500, 80)} alt={p1.name} onClick={() => openDetails(p1)} onError={e => handleCafeImageError(e, p1.name)} />
            <img src={getCafePhotoUrl(p2.image, 500, 80)} alt={p2.name} onClick={() => openDetails(p2)} onError={e => handleCafeImageError(e, p2.name)} />
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'room-hub') {
      return (
        <section className="fnv-hero fnv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fnv-cat-chips">
              {design.rooms.slice(1).map(r => (
                <button key={r} type="button" onClick={() => { setRoomFilter(r); goToMode('shop') }}>{r}</button>
              ))}
            </div>
            <div className="fnv-hero-btns">
              <button type="button" className="fnv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fnv-btn-outline lg" onClick={() => goToMode('inspiration')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fnv-hub-duo">
            {[p0, p1].map(p => (
              <div key={p.id} className="fnv-h-tile" onClick={() => openDetails(p)}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span><b>{p.room}</b> · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    return (
      <section className="fnv-hero fnv-hero-split">
        <div>
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <p>{design.hero.subcopy}</p>
          <div className="fnv-hero-btns">
            <button type="button" className="fnv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="fnv-btn-outline lg" onClick={() => goToMode('inspiration')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className="fnv-split-photo" onClick={() => openDetails(p0)}>
          <img src={getCafePhotoUrl(p0.image, 860, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <div className="fnv-float-cap"><span>{p0.material}</span><strong>{p0.name} · {formatINR(p0.price)}</strong></div>
        </div>
      </section>
    )
  }

  return (
    <div className="fnv-backdrop" role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="fnv-shell" ref={shellRef}>
        <header className="fnv-topbar">
          <div className="fnv-id">
            <span className="fnv-num">{design.number}</span>
            <div>
              <strong>{design.name}</strong>
              <span>{design.designCategory} · {design.brand}</span>
            </div>
          </div>

          <div className="fnv-status">
            <span>{page.name}</span>
            <b>{pageIdx + 1} / {design.pages.length}</b>
          </div>

          <div className="fnv-actions">
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <span className="fnv-zoom-txt">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(z => Math.min(1.25, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={14} /></button>
            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">{isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
            <button type="button" className="fnv-close" onClick={onClose} aria-label="Close website preview"><X size={16} /></button>
          </div>
        </header>

        <div className="fnv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button type="button" className="fnv-side-arrow fnv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous slide"><ChevronLeft size={20} /></button>

          <div className="fnv-viewport" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="fnv-chrome" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="fnv-dots"><i /><i /><i /></div>
              <div className="fnv-url">https://{design.domain}/{page.id === 'home' ? '' : page.id}</div>
              <span className="fnv-demo-chip">Demo Showcase</span>
            </div>

            <div key={page.id} ref={pageScrollRef} className={`fnv-site fnv-theme-${design.palette} fnv-slide-enter`}>
              <div className="fnv-promo">
                <span><Tag size={11} /> {design.promoStrip}</span>
                <button type="button" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>Code: <b>{design.couponCode}</b></button>
              </div>

              <nav className="fnv-nav">
                <button type="button" className="fnv-logo" onClick={() => goToMode('home')}>
                  <i className="fnv-mark" /><span>{design.brand}</span>
                </button>

                {design.navStyle === 'mega-search' ? (
                  <div className="fnv-nav-search">
                    <Search size={14} />
                    <input type="text" placeholder="Search sofas, beds, desks, wood..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && goToMode('shop')} />
                  </div>
                ) : (
                  <div className={`fnv-nav-links ${mobileNavOpen ? 'open' : ''}`}>
                    {design.pages.slice(0, 6).map((p, i) => (
                      <button key={p.id} type="button" className={i === pageIdx ? 'active' : ''} onClick={() => goPage(i)}>{p.name}</button>
                    ))}
                  </div>
                )}

                <div className="fnv-nav-right">
                  <select className="fnv-city" value={city} onChange={e => setCity(e.target.value)} aria-label="Delivery city">
                    {deliveryCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button type="button" className="fnv-cart-btn" onClick={() => goToMode('cart')}>
                    <ShoppingBag size={14} /> <span>{cartCount}</span> <em>{formatINR(grandTotal)}</em>
                  </button>
                  <button type="button" className="fnv-mob-btn" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle navigation"><Menu size={18} /></button>
                </div>
              </nav>

              <main className="fnv-main">
                {page.mode === 'home' && (
                  <>
                    {renderHero()}

                    <section className="fnv-trust">
                      <div><Truck size={15} /> Free white-glove demo delivery above ₹25,000</div>
                      <div><Wrench size={15} /> Assembly details on every item</div>
                      <div><ShieldCheck size={15} /> Sample specs — fictional demo brand</div>
                    </section>

                    <section className="fnv-section">
                      <div className="fnv-sec-head">
                        <div><small>CURATED FURNITURE</small><h2>{design.shelfTitle}</h2></div>
                        <button type="button" className="fnv-link-btn" onClick={() => goToMode('shop')}>View All ({design.products.length}) →</button>
                      </div>
                      <div className="fnv-grid-3">{design.products.slice(0, 3).map(renderProductCard)}</div>
                    </section>
                  </>
                )}

                {(page.mode === 'shop' || page.mode === 'living' || page.mode === 'bedroom' || page.mode === 'dining' || page.mode === 'bestsellers') && (
                  <section className="fnv-section">
                    <div className="fnv-sec-head">
                      <div><small>SAMPLE SPECIFICATIONS · INR</small><h2>{page.name}</h2></div>
                      <div className="fnv-controls">
                        <div className="fnv-search-in">
                          <Search size={14} />
                          <input type="text" placeholder="Search furniture or wood..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                        </div>
                        <select className="fnv-sel" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort furniture">
                          <option value="featured">Sort: Featured</option>
                          <option value="popular">Sort: Popularity</option>
                          <option value="price-asc">Price: Low to High</option>
                          <option value="price-desc">Price: High to Low</option>
                        </select>
                      </div>
                    </div>

                    <div className="fnv-filter-stack">
                      <div className="fnv-pills">
                        {design.rooms.map(r => (
                          <button key={r} type="button" className={roomFilter === r ? 'active' : ''} onClick={() => setRoomFilter(r)}>{r}</button>
                        ))}
                      </div>
                      <div className="fnv-subfilters">
                        <label>Type:
                          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                            {design.types.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </label>
                        <label>Material:
                          <select value={materialFilter} onChange={e => setMaterialFilter(e.target.value)}>
                            {materials.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                        </label>
                        <label>Colour:
                          <select value={colorFilter} onChange={e => setColorFilter(e.target.value)}>
                            {allColors.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </label>
                        <button type="button" className="fnv-reset-btn" onClick={() => { setRoomFilter('All'); setTypeFilter('All'); setMaterialFilter('All'); setColorFilter('All'); setSearchQuery('') }}>Reset</button>
                      </div>
                    </div>

                    {(() => {
                      let list = filteredProducts
                      if (page.mode === 'living') list = list.filter(p => /living|lounge|loft/i.test(p.room))
                      if (page.mode === 'bedroom') list = list.filter(p => /bedroom|dressing|nursery|kids/i.test(p.room))
                      if (page.mode === 'dining') list = list.filter(p => /dining/i.test(p.room))
                      if (page.mode === 'bestsellers') list = [...list].sort((a, b) => b.popularity - a.popularity)
                      if (list.length === 0) list = filteredProducts
                      return list.length === 0
                        ? <div className="fnv-empty">No furniture pieces match your filters.</div>
                        : <div className="fnv-grid-3">{list.map(renderProductCard)}</div>
                    })()}
                    <p className="fnv-disclaimer">Note: Dimensions, finishes, assembly notes, and prices are illustrative fictional demo data.</p>
                  </section>
                )}

                {page.mode === 'inspiration' && (
                  <section className="fnv-section">
                    <div className="fnv-sec-head"><div><small>STYLED INTERIORS</small><h2>{page.name}</h2></div></div>
                    <div className="fnv-grid-2">
                      {design.inspiration.map((ins, i) => (
                        <article key={ins.title} className="fnv-insp-card" onClick={() => openDetails(design.products[i] || design.products[0])}>
                          <img src={getCafePhotoUrl(design.products[i]?.image || design.products[0].image, 820, 82)} alt={ins.title} onError={e => handleCafeImageError(e, ins.title)} />
                          <div><small>Room Look 0{i + 1}</small><h3>{ins.title}</h3><p>{ins.caption}</p></div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'materials' && (
                  <section className="fnv-section">
                    <div className="fnv-sec-head"><div><small>TEXTURES & CARE</small><h2>{page.name}</h2></div></div>
                    <div className="fnv-grid-3">
                      {design.materialsGuide.map((mg, i) => (
                        <article key={mg.name} className="fnv-info-card">
                          <span>0{i + 1}</span>
                          <h3>{mg.name}</h3>
                          <p>{mg.detail}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'custom' && (
                  <section className="fnv-section">
                    <div className="fnv-sec-head"><div><small>MADE TO MEASURE (DEMO)</small><h2>{page.name}</h2></div></div>
                    <div className="fnv-two-col">
                      <form className="fnv-form" onSubmit={e => { e.preventDefault(); setCustomConfirm(`CF-${Math.floor(100 + Math.random() * 900)}`); showToast('Custom request saved (demo).') }}>
                        <label>Your Name<input required value={customForm.name} onChange={e => setCustomForm({ ...customForm, name: e.target.value })} placeholder="Aditi Rao" /></label>
                        <div className="fnv-form-row">
                          <label>Furniture Piece
                            <select value={customForm.piece} onChange={e => setCustomForm({ ...customForm, piece: e.target.value })}>
                              <option>3-Seater Sofa</option><option>Solid Wood Dining Table</option><option>King Size Bed</option><option>Modular Wardrobe</option><option>Study Desk</option>
                            </select>
                          </label>
                          <label>Preferred Finish
                            <select value={customForm.finish} onChange={e => setCustomForm({ ...customForm, finish: e.target.value })}>
                              <option>Warm Walnut</option><option>Natural Ash</option><option>Honey Teak</option><option>Matte Charcoal</option>
                            </select>
                          </label>
                        </div>
                        <label>Approximate Dimensions<input value={customForm.dimensions} onChange={e => setCustomForm({ ...customForm, dimensions: e.target.value })} placeholder="e.g. 210 × 90 × 76 cm" /></label>
                        <label>Room Notes<textarea rows={3} value={customForm.notes} onChange={e => setCustomForm({ ...customForm, notes: e.target.value })} placeholder="Fabric tone, storage compartments, or doorway access..." /></label>
                        <button type="submit" className="fnv-btn-pri full">Request Custom Quote (Demo)</button>
                        {customConfirm && <div className="fnv-ok"><Check size={14} /> Demo custom request logged — Ref {customConfirm}.</div>}
                      </form>
                      <img className="fnv-about-img" src={getCafePhotoUrl(design.products[1]?.image || design.products[0].image, 840, 82)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
                    </div>
                  </section>
                )}

                {page.mode === 'about' && (
                  <section className="fnv-section">
                    <div className="fnv-two-col">
                      <div>
                        <small className="fnv-eyebrow">ABOUT {design.brand}</small>
                        <h2 className="fnv-h2-lg">{design.about.title}</h2>
                        <p className="fnv-lead">{design.about.body}</p>
                        <ul className="fnv-checks">{design.about.highlights.map(h => <li key={h}><Check size={15} /> {h}</li>)}</ul>
                      </div>
                      <img className="fnv-about-img" src={getCafePhotoUrl(design.products[2]?.image || design.products[0].image, 860, 82)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
                    </div>
                  </section>
                )}

                {page.mode === 'cart' && (
                  <section className="fnv-section">
                    <div className="fnv-sec-head">
                      <div><small>SHOPPING CART</small><h2>Your Home Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})</h2></div>
                      <span className="fnv-demo-tag"><ShieldCheck size={13} /> Demo calculations only</span>
                    </div>

                    {cart.length === 0 ? (
                      <div className="fnv-empty">Your cart is empty.<button type="button" className="fnv-btn-pri" onClick={() => goToMode('shop')}>Browse Furniture</button></div>
                    ) : (
                      <div className="fnv-cart-grid">
                        <div>
                          {cart.map(c => (
                            <div key={c.key} className="fnv-cart-row">
                              <img src={getCafePhotoUrl(c.image, 220, 78)} alt={c.name} onError={e => handleCafeImageError(e, c.name)} />
                              <div className="fnv-cart-meta">
                                <strong>{c.name}</strong>
                                <small>{c.config} · {c.color} · {c.dimensions}</small>
                                <div><em>{formatINR(c.price)}</em>{c.mrp > c.price && <s>{formatINR(c.mrp)}</s>}</div>
                              </div>
                              <div className="fnv-qty">
                                <button type="button" onClick={() => updateQty(c.key, -1)} aria-label="Decrease"><Minus size={12} /></button>
                                <span>{c.qty}</span>
                                <button type="button" onClick={() => updateQty(c.key, 1)} aria-label="Increase"><Plus size={12} /></button>
                              </div>
                              <strong className="fnv-row-tot">{formatINR(c.price * c.qty)}</strong>
                              <button type="button" className="fnv-del" onClick={() => removeItem(c.key)} aria-label="Remove"><Trash2 size={15} /></button>
                            </div>
                          ))}
                        </div>

                        <aside className="fnv-summary">
                          <h3>Order Summary</h3>
                          <div className="fnv-coupon">
                            <input type="text" placeholder={`Code (${design.couponCode})`} value={couponInput} onChange={e => setCouponInput(e.target.value)} />
                            <button type="button" onClick={() => applyCoupon()}>Apply</button>
                          </div>
                          <div className="fnv-sum-lines">
                            <div><span>MRP Total</span><span>{formatINR(mrpTotal)}</span></div>
                            {mrpSavings > 0 && <div className="save"><span>Discount</span><strong>−{formatINR(mrpSavings)}</strong></div>}
                            <div><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div><span>Delivery {afterDiscount >= 25000 ? '(Free over ₹25,000)' : ''}</span><strong>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</strong></div>
                            <div className="grand"><span>Total Payable</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                          <button type="button" className="fnv-btn-pri full lg" onClick={() => goToMode('checkout')}>Proceed to Checkout →</button>
                          <button type="button" className="fnv-copy-inline" onClick={() => copyCode(design.couponCode)}>
                            <Copy size={11} /> Copy demo code: {design.couponCode}
                          </button>
                        </aside>
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'checkout' && (
                  <section className="fnv-section">
                    <div className="fnv-sec-head">
                      <div><small>DEMO CHECKOUT</small><h2>Delivery & Assembly</h2></div>
                      <span className="fnv-demo-tag"><ShieldCheck size={13} /> No real order or payment</span>
                    </div>

                    {confirmedOrder ? (
                      <div className="fnv-confirmed">
                        <div className="fnv-ok-circle"><Check size={28} /></div>
                        <small>ORDER CONFIRMED (FRONTEND DEMO)</small>
                        <h3>Demo Order #{confirmedOrder.id}</h3>
                        <p>Sample room delivery to <strong>{confirmedOrder.address}</strong> via {confirmedOrder.payment}.</p>
                        <div className="fnv-conf-items">
                          {confirmedOrder.items.map(i => (
                            <div key={i.key}><span>{i.qty} × {i.name} ({i.config}, {i.color})</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                          ))}
                          {confirmedOrder.savings > 0 && <div className="save"><span>Total Demo Savings</span><strong>{formatINR(confirmedOrder.savings)}</strong></div>}
                          <div className="grand"><span>Total Demo Amount</span><strong>{formatINR(confirmedOrder.total)}</strong></div>
                        </div>
                        <button type="button" className="fnv-btn-pri" onClick={() => { setConfirmedOrder(null); setCart([]); goToMode('shop') }}>Start New Demo Order</button>
                      </div>
                    ) : (
                      <div className="fnv-cart-grid">
                        <form className="fnv-form" onSubmit={handleCheckout}>
                          <h3><CreditCard size={16} /> Shipping Address (Demo)</h3>
                          <div className="fnv-form-row">
                            <label>Full Name<input required value={checkoutForm.name} onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })} placeholder="Vikram Joshi" /></label>
                            <label>Phone<input required value={checkoutForm.phone} onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
                          </div>
                          <label>Delivery Address<textarea required rows={2} value={checkoutForm.address} onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })} placeholder="Villa 14, Oakwood Lane" /></label>
                          <div className="fnv-form-row">
                            <label>Pincode<input required value={checkoutForm.pincode} onChange={e => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })} placeholder="560038" /></label>
                            <label>Payment Method (Demo)
                              <select value={checkoutForm.payment} onChange={e => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}>
                                <option>UPI (Demo)</option><option>Credit / Debit Card (Demo)</option><option>No-Cost EMI (Demo)</option>
                              </select>
                            </label>
                          </div>
                          <button type="submit" className="fnv-btn-pri full lg" disabled={cart.length === 0}>Confirm Demo Order · {formatINR(grandTotal)}</button>
                          <small className="fnv-disclaimer">Frontend showcase only — no real order or payment is processed.</small>
                        </form>
                        <aside className="fnv-summary">
                          <h3>Items ({cartCount})</h3>
                          <div className="fnv-sum-lines">
                            {cart.map(i => <div key={i.key}><span>{i.qty} × {i.name}</span><strong>{formatINR(i.price * i.qty)}</strong></div>)}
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

              <footer className="fnv-footer">
                <div><strong>{design.brand}</strong><p>{design.tagline}</p></div>
                <div><span>{design.contact.hours}</span><span>Prices in INR (₹) · Fictional demo specs & dimensions</span></div>
              </footer>

              {/* Product Details Modal with Multi-Angle Image Gallery */}
              {detailItem && (
                <div className="fnv-modal-backdrop" onClick={() => setDetailItem(null)}>
                  <div className="fnv-modal" onClick={e => e.stopPropagation()}>
                    <button type="button" className="fnv-modal-close" onClick={() => setDetailItem(null)} aria-label="Close"><X size={16} /></button>
                    <div className="fnv-modal-grid">
                      <div className="fnv-gallery-col">
                        <div className="fnv-main-shot">
                          <img src={getCafePhotoUrl(detailAngles[detailImgIdx]?.id || detailItem.image, 780, 84)} alt={detailItem.name} onError={e => handleCafeImageError(e, detailItem.name)} />
                          <span>{detailAngles[detailImgIdx]?.label}</span>
                        </div>
                        <div className="fnv-angle-thumbs">
                          {detailAngles.map((ang, i) => (
                            <button key={ang.label} type="button" className={i === detailImgIdx ? 'active' : ''} onClick={() => setDetailImgIdx(i)}>
                              <img src={getCafePhotoUrl(ang.id, 180, 72)} alt={ang.label} onError={e => handleCafeImageError(e, ang.label)} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="fnv-modal-info">
                        <small>{detailItem.room} · {detailItem.type} · {detailItem.badge}</small>
                        <h3>{detailItem.name}</h3>
                        <p>{detailItem.desc}</p>
                        <ul className="fnv-specs">
                          <li><span>Dimensions</span><strong>{detailItem.dimensions}</strong></li>
                          <li><span>Material</span><strong>{detailItem.material}</strong></li>
                          <li><span>Finish</span><strong>{detailItem.finish}</strong></li>
                          <li><span>Assembly</span><strong>{detailItem.assembly}</strong></li>
                        </ul>

                        <div className="fnv-picker">
                          <span>Configuration / Size: <b>{selectedConfig}</b></span>
                          <div className="fnv-cfg-grid">
                            {detailItem.configs.map(cf => (
                              <button key={cf} type="button" className={selectedConfig === cf ? 'active' : ''} onClick={() => setSelectedConfig(cf)}>{cf}</button>
                            ))}
                          </div>
                        </div>

                        <div className="fnv-picker">
                          <span>Colour / Finish: <b>{selectedColor}</b></span>
                          <div className="fnv-color-grid">
                            {detailItem.colors.map(cl => (
                              <button key={cl.name} type="button" className={selectedColor === cl.name ? 'active' : ''} onClick={() => setSelectedColor(cl.name)}>
                                <i style={{ background: cl.hex }} /> {cl.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="fnv-modal-price">
                          <strong>{formatINR(detailItem.price)}</strong>
                          {detailItem.mrp > detailItem.price && <><s>{formatINR(detailItem.mrp)}</s><span>Save {formatINR(detailItem.mrp - detailItem.price)}</span></>}
                        </div>

                        <div className="fnv-modal-cta">
                          <div className="fnv-qty lg">
                            <button type="button" onClick={() => setDetailQty(q => Math.max(1, q - 1))}><Minus size={13} /></button>
                            <span>{detailQty}</span>
                            <button type="button" onClick={() => setDetailQty(q => q + 1)}><Plus size={13} /></button>
                          </div>
                          <button type="button" className="fnv-btn-pri lg" onClick={() => { addToCart(detailItem, selectedConfig, selectedColor, detailQty); setDetailItem(null) }}>
                            Add to Cart · {formatINR(detailItem.price * detailQty)}
                          </button>
                        </div>
                        <small className="fnv-modal-note">Sample specs only — fictional furniture showcase data.</small>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button type="button" className="fnv-side-arrow fnv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next slide"><ChevronRight size={20} /></button>
        </div>

        <footer className="fnv-thumbs-bar">
          <div className="fnv-thumbs" ref={thumbsRef}>
            {design.pages.map((pg, i) => (
              <button key={pg.id} type="button" data-slide-idx={i} className={`fnv-thumb ${i === pageIdx ? 'active' : ''}`} onClick={() => goPage(i)}>
                <span>{String(i + 1).padStart(2, '0')}</span><b>{pg.name}</b>
              </button>
            ))}
          </div>
        </footer>

        {toast && <div className="fnv-toast">{toast}</div>}
      </div>
    </div>
  )
}
