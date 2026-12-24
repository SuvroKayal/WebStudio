import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronLeft, ChevronRight, Copy, CreditCard, Maximize2, Menu, Minimize2,
  Minus, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag, Sparkles, Star,
  Trash2, Truck, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { deliveryCities } from '../data/jewelleryPortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/JewelleryThemes.css'

export default function JewelleryViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [city, setCity] = useState(deliveryCities[0])

  // Filters & discovery
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [materialFilter, setMaterialFilter] = useState('All')
  const [sortBy, setSortBy] = useState('featured')

  // Product detail modal
  const [detailItem, setDetailItem] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [detailQty, setDetailQty] = useState(1)

  // Shopping bag state
  const [cart, setCart] = useState(() => {
    const p = design.products[0]
    return [{
      key: `${p.id}-${p.sizes[0]}`,
      id: p.id,
      name: p.name,
      material: p.material,
      purity: p.purity,
      size: p.sizes[0],
      image: p.image,
      price: p.price,
      qty: 1,
    }]
  })
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [checkoutForm, setCheckoutForm] = useState({
    name: '', phone: '', address: '', pincode: '', payment: 'UPI (Demo)',
  })
  const [confirmedOrder, setConfirmedOrder] = useState(null)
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
    if (idx >= 0) {
      goPage(idx)
      return
    }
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

  const materials = useMemo(
    () => ['All', ...new Set(design.products.map(p => p.material))],
    [design.products]
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = design.products.filter(p => {
      const cOk = activeCategory === 'All' || p.category === activeCategory
      const mOk = materialFilter === 'All' || p.material === materialFilter
      const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.material.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      return cOk && mOk && qOk
    })
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'popular') return [...list].sort((a, b) => b.popularity - a.popularity)
    return list
  }, [activeCategory, design.products, materialFilter, searchQuery, sortBy])

  const openDetails = item => {
    setDetailItem(item)
    setSelectedSize(item.sizes[0] || 'Standard')
    setDetailQty(1)
  }

  const addToBag = (item, size, qty = 1) => {
    const sz = size || item.sizes[0] || 'Standard'
    const key = `${item.id}-${sz}`
    setCart(prev => {
      const found = prev.find(c => c.key === key)
      if (found) return prev.map(c => (c.key === key ? { ...c, qty: c.qty + qty } : c))
      return [...prev, { key, id: item.id, name: item.name, material: item.material, purity: item.purity, size: sz, image: item.image, price: item.price, qty }]
    })
    showToast(`Added ${qty} × ${item.name} (${sz})`)
  }

  const updateQty = (key, delta) => {
    setCart(prev => prev.map(c => (c.key === key ? { ...c, qty: c.qty + delta } : c)).filter(c => c.qty > 0))
  }
  const removeItem = key => setCart(prev => prev.filter(c => c.key !== key))

  const bagCount = cart.reduce((s, c) => s + c.qty, 0)
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0)
  const couponDiscount = appliedCoupon && subtotal > 0 ? Math.min(Math.round(subtotal * 0.05), 5000) : 0
  const afterDiscount = Math.max(0, subtotal - couponDiscount)
  const insuredShipping = subtotal === 0 || afterDiscount >= 25000 ? 0 : 299
  const grandTotal = afterDiscount + insuredShipping

  const applyCoupon = code => {
    const clean = (code ?? couponInput).trim().toUpperCase()
    if (!clean) { showToast('Enter a demo coupon code first.'); return }
    if ([design.couponCode, 'GOLD5', 'SHINE5', 'SAVE5', 'FREESHIP'].includes(clean)) {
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
    if (cart.length === 0) { showToast('Add at least one piece before checkout.'); return }
    const id = `JW-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmedOrder({
      id,
      items: cart.map(i => ({ ...i })),
      total: grandTotal,
      address: `${checkoutForm.address}${checkoutForm.pincode ? `, ${checkoutForm.pincode}` : ''} · ${city.split('·')[0].trim()}`,
      payment: checkoutForm.payment,
    })
    showToast(`Demo order ${id} placed (frontend only).`)
  }

  const page = design.pages[pageIdx] || design.pages[0]

  const renderProductCard = item => (
    <article key={item.id} className="jwv-prod-card">
      <div className="jwv-prod-img" role="button" tabIndex={0} onClick={() => openDetails(item)} onKeyDown={e => e.key === 'Enter' && openDetails(item)}>
        <img src={getCafePhotoUrl(item.image, 620, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
        {item.badge && <span className="jwv-badge">{item.badge}</span>}
      </div>
      <div className="jwv-prod-body">
        <div className="jwv-prod-top">
          <span>{item.material}</span>
          <em><Star size={11} fill="currentColor" /> {item.rating}</em>
        </div>
        <h4>{item.name}</h4>
        <small className="jwv-spec-line">{item.purity} · {item.weight}</small>
        <p>{item.desc}</p>
        <div className="jwv-prod-foot">
          <strong className="jwv-price">{formatINR(item.price)}</strong>
          <div className="jwv-prod-btns">
            <button type="button" className="jwv-btn-ghost" onClick={() => openDetails(item)}>Details</button>
            <button type="button" className="jwv-btn-pri" onClick={() => addToBag(item, item.sizes[0], 1)}>
              <Plus size={12} /> Bag
            </button>
          </div>
        </div>
      </div>
    </article>
  )

  const renderHero = () => {
    const p0 = design.products[0]
    const p1 = design.products[1]
    const p2 = design.products[2]

    if (design.heroStyle === 'editorial-full') {
      return (
        <section className="jwv-hero jwv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="jwv-scrim" />
          <div className="jwv-hero-in">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="jwv-hero-btns">
              <button type="button" className="jwv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="jwv-btn-outline light lg" onClick={() => goToMode('care')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'maison-arch') {
      return (
        <section className="jwv-hero jwv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="jwv-hero-btns">
              <button type="button" className="jwv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="jwv-btn-outline lg" onClick={() => goToMode('collections')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="jwv-arch" onClick={() => openDetails(p0)}>
            <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
            <span>{p0.material} · {formatINR(p0.price)}</span>
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'artisan-mosaic') {
      return (
        <section className="jwv-hero jwv-hero-asym">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="jwv-hero-btns">
              <button type="button" className="jwv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="jwv-btn-outline lg" onClick={() => goToMode('about')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="jwv-mos-grid">
            <img className="m-a" src={getCafePhotoUrl(p0.image, 760, 82)} alt={p0.name} onClick={() => openDetails(p0)} onError={e => handleCafeImageError(e, p0.name)} />
            <img src={getCafePhotoUrl(p1.image, 500, 80)} alt={p1.name} onClick={() => openDetails(p1)} onError={e => handleCafeImageError(e, p1.name)} />
            <img src={getCafePhotoUrl(p2.image, 500, 80)} alt={p2.name} onClick={() => openDetails(p2)} onError={e => handleCafeImageError(e, p2.name)} />
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'minimal-gallery') {
      return (
        <section className="jwv-hero jwv-hero-min">
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <div className="jwv-min-bar">
            <p>{design.hero.subcopy}</p>
            <div className="jwv-hero-btns">
              <button type="button" className="jwv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="jwv-btn-outline lg" onClick={() => goToMode('collections')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="jwv-min-strip">
            {[p0, p1, p2].map(p => (
              <div key={p.id} className="jwv-min-tile" onClick={() => openDetails(p)}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span>{p.name} · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (design.heroStyle === 'vault-grid') {
      return (
        <section className="jwv-hero jwv-hero-split">
          <div>
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="jwv-cat-chips">
              {design.categories.slice(1).map(c => (
                <button key={c} type="button" onClick={() => { setActiveCategory(c); goToMode('shop') }}>{c}</button>
              ))}
            </div>
            <div className="jwv-hero-btns">
              <button type="button" className="jwv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="jwv-btn-outline lg" onClick={() => goToMode('bestsellers')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="jwv-vault-duo">
            {[p0, p1].map(p => (
              <div key={p.id} className="jwv-v-tile" onClick={() => openDetails(p)}>
                <img src={getCafePhotoUrl(p.image, 620, 82)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span><b>{p.category}</b> · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    return (
      <section className="jwv-hero jwv-hero-split">
        <div>
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <p>{design.hero.subcopy}</p>
          <div className="jwv-hero-btns">
            <button type="button" className="jwv-btn-pri lg" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="jwv-btn-outline lg" onClick={() => goToMode('collections')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className="jwv-split-photo" onClick={() => openDetails(p0)}>
          <img src={getCafePhotoUrl(p0.image, 860, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <div className="jwv-float-cap">
            <span>{p0.purity}</span>
            <strong>{p0.name} · {formatINR(p0.price)}</strong>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="jwv-backdrop" role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="jwv-shell" ref={shellRef}>
        {/* Presentation Control Bar */}
        <header className="jwv-topbar">
          <div className="jwv-id">
            <span className="jwv-num">{design.number}</span>
            <div>
              <strong>{design.name}</strong>
              <span>{design.designCategory} · {design.brand}</span>
            </div>
          </div>

          <div className="jwv-status">
            <span>{page.name}</span>
            <b>{pageIdx + 1} / {design.pages.length}</b>
          </div>

          <div className="jwv-actions">
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <span className="jwv-zoom-txt">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(z => Math.min(1.25, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={14} /></button>
            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button type="button" className="jwv-close" onClick={onClose} aria-label="Close website preview"><X size={16} /></button>
          </div>
        </header>

        {/* Main Stage */}
        <div className="jwv-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button type="button" className="jwv-side-arrow jwv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous slide">
            <ChevronLeft size={20} />
          </button>

          <div className="jwv-viewport" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="jwv-chrome" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="jwv-dots"><i /><i /><i /></div>
              <div className="jwv-url">https://{design.domain}/{page.id === 'home' ? '' : page.id}</div>
              <span className="jwv-demo-chip">Demo Showcase</span>
            </div>

            <div key={page.id} ref={pageScrollRef} className={`jwv-site jwv-theme-${design.palette} jwv-slide-enter`}>
              {/* Top Strip */}
              <div className="jwv-promo">
                <span><Sparkles size={11} /> {design.promoStrip}</span>
                <button type="button" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>
                  Demo Code: <b>{design.couponCode}</b>
                </button>
              </div>

              {/* Navigation */}
              <nav className="jwv-nav">
                <button type="button" className="jwv-logo" onClick={() => goToMode('home')}>
                  <i className="jwv-gem" />
                  <span>{design.brand}</span>
                </button>

                {design.navStyle === 'mega-search' ? (
                  <div className="jwv-nav-search">
                    <Search size={14} />
                    <input type="text" placeholder="Search gold, diamond, pearls, watches..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && goToMode('shop')} />
                  </div>
                ) : (
                  <div className={`jwv-nav-links ${mobileNavOpen ? 'open' : ''}`}>
                    {design.pages.slice(0, 6).map((p, i) => (
                      <button key={p.id} type="button" className={i === pageIdx ? 'active' : ''} onClick={() => goPage(i)}>{p.name}</button>
                    ))}
                  </div>
                )}

                <div className="jwv-nav-right">
                  <select className="jwv-city" value={city} onChange={e => setCity(e.target.value)} aria-label="Showroom city">
                    {deliveryCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button type="button" className="jwv-bag-btn" onClick={() => goToMode('cart')}>
                    <ShoppingBag size={14} /> <span>{bagCount}</span> <em>{formatINR(grandTotal)}</em>
                  </button>
                  <button type="button" className="jwv-mob-btn" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle navigation"><Menu size={18} /></button>
                </div>
              </nav>

              <main className="jwv-main">
                {page.mode === 'home' && (
                  <>
                    {renderHero()}

                    <section className="jwv-trust">
                      <div><Truck size={15} /> Insured demo shipping above ₹25,000</div>
                      <div><ShieldCheck size={15} /> Sample specs only — not live retail certificates</div>
                      <div><RotateCcw size={14} /> Transparent weight & material preview</div>
                    </section>

                    <section className="jwv-section">
                      <div className="jwv-sec-head">
                        <div><small>CURATED SHOWCASE</small><h2>{design.shelfTitle}</h2></div>
                        <button type="button" className="jwv-link-btn" onClick={() => goToMode('shop')}>View All ({design.products.length}) →</button>
                      </div>
                      <div className="jwv-grid-3">{design.products.slice(0, 3).map(renderProductCard)}</div>
                    </section>
                  </>
                )}

                {(page.mode === 'shop' || page.mode === 'rings' || page.mode === 'necklaces' || page.mode === 'new' || page.mode === 'bestsellers') && (
                  <section className="jwv-section">
                    <div className="jwv-sec-head">
                      <div>
                        <small>SAMPLE SPECIFICATIONS · INR PRICING</small>
                        <h2>{page.name}</h2>
                      </div>
                      <div className="jwv-controls">
                        <div className="jwv-search-in">
                          <Search size={14} />
                          <input type="text" placeholder="Search piece or metal..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                        </div>
                        <select className="jwv-sel" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort jewellery">
                          <option value="featured">Sort: Featured</option>
                          <option value="popular">Sort: Popularity</option>
                          <option value="price-asc">Price: Low to High</option>
                          <option value="price-desc">Price: High to Low</option>
                        </select>
                      </div>
                    </div>

                    <div className="jwv-filter-stack">
                      <div className="jwv-pills">
                        {design.categories.map(cat => (
                          <button key={cat} type="button" className={activeCategory === cat ? 'active' : ''} onClick={() => setActiveCategory(cat)}>{cat}</button>
                        ))}
                      </div>
                      <div className="jwv-subfilters">
                        <label>Material:
                          <select value={materialFilter} onChange={e => setMaterialFilter(e.target.value)}>
                            {materials.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                        </label>
                        {(activeCategory !== 'All' || materialFilter !== 'All' || searchQuery) && (
                          <button type="button" className="jwv-reset-btn" onClick={() => { setActiveCategory('All'); setMaterialFilter('All'); setSearchQuery('') }}>Reset</button>
                        )}
                      </div>
                    </div>

                    {(() => {
                      let items = filteredProducts
                      if (page.mode === 'rings') items = items.filter(p => /ring|band/i.test(`${p.category} ${p.name}`))
                      if (page.mode === 'necklaces') items = items.filter(p => /necklace|pendant|chain|choker|haram/i.test(`${p.category} ${p.name}`))
                      if (page.mode === 'bestsellers') items = [...items].sort((a, b) => b.popularity - a.popularity)
                      if (page.mode === 'new') items = [...items].reverse()
                      if (items.length === 0) items = filteredProducts
                      return items.length === 0
                        ? <div className="jwv-empty">No jewellery pieces match your filters. Try resetting search or material.</div>
                        : <div className="jwv-grid-3">{items.map(renderProductCard)}</div>
                    })()}
                    <p className="jwv-disclaimer">Note: Purity grades, weights, gemstone details, and prices are illustrative demonstration data only — not certified retail appraisals.</p>
                  </section>
                )}

                {page.mode === 'collections' && (
                  <section className="jwv-section">
                    <div className="jwv-sec-head"><div><small>EXCLUSIVE EDITS</small><h2>{page.name}</h2></div></div>
                    <div className="jwv-grid-2" style={{ marginBottom: 22 }}>
                      {design.collections.map((col, i) => (
                        <article key={col.title} className="jwv-col-card">
                          <img src={getCafePhotoUrl(design.products[i]?.image || design.products[0].image, 760, 82)} alt={col.title} onError={e => handleCafeImageError(e, col.title)} />
                          <div><small>Edition 0{i + 1}</small><h3>{col.title}</h3><p>{col.subtitle}</p></div>
                        </article>
                      ))}
                    </div>
                    <div className="jwv-grid-3">{design.products.slice(0, 3).map(renderProductCard)}</div>
                  </section>
                )}

                {page.mode === 'care' && (
                  <section className="jwv-section">
                    <div className="jwv-sec-head"><div><small>PRESERVE LUSTRE</small><h2>{page.name}</h2></div></div>
                    <div className="jwv-grid-3">
                      {design.careTips.map((tip, i) => (
                        <article key={tip.title} className="jwv-care-card">
                          <span>0{i + 1}</span>
                          <h3>{tip.title}</h3>
                          <p>{tip.desc}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'about' && (
                  <section className="jwv-section">
                    <div className="jwv-two-col">
                      <div>
                        <small className="jwv-eyebrow">ABOUT {design.brand}</small>
                        <h2 className="jwv-h2-lg">{design.about.title}</h2>
                        <p className="jwv-lead">{design.about.body}</p>
                        <ul className="jwv-checks">{design.about.highlights.map(h => <li key={h}><Check size={15} /> {h}</li>)}</ul>
                      </div>
                      <img className="jwv-about-img" src={getCafePhotoUrl(design.products[3]?.image || design.products[0].image, 860, 82)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
                    </div>
                  </section>
                )}

                {page.mode === 'contact' && (
                  <section className="jwv-section">
                    <div className="jwv-sec-head"><div><small>BOUTIQUE CONCIERGE</small><h2>Contact {design.brand}</h2></div></div>
                    <div className="jwv-two-col">
                      <div className="jwv-panel">
                        <h3>Flagship Boutique</h3>
                        <p><strong>Address:</strong> {design.contact.address}</p>
                        <p><strong>Hours:</strong> {design.contact.hours}</p>
                        <p><strong>Phone:</strong> {design.contact.phone}</p>
                        <p><strong>Email:</strong> {design.contact.email}</p>
                      </div>
                      <form className="jwv-form" onSubmit={e => { e.preventDefault(); setContactSent(true); showToast('Demo enquiry captured.') }}>
                        <label>Full Name<input required value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Meera Sharma" /></label>
                        <label>Email<input type="email" required value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} placeholder="you@example.com" /></label>
                        <label>Enquiry<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Private viewing, sizing help, or custom gift request..." /></label>
                        <button type="submit" className="jwv-btn-pri full">Submit Enquiry (Demo)</button>
                        {contactSent && <div className="jwv-ok"><Check size={14} /> Frontend demo enquiry received.</div>}
                      </form>
                    </div>
                  </section>
                )}

                {page.mode === 'cart' && (
                  <section className="jwv-section">
                    <div className="jwv-sec-head">
                      <div><small>SHOPPING BAG</small><h2>Your Selection ({bagCount} {bagCount === 1 ? 'piece' : 'pieces'})</h2></div>
                      <span className="jwv-demo-tag"><ShieldCheck size={13} /> Demo calculations only</span>
                    </div>

                    {cart.length === 0 ? (
                      <div className="jwv-empty">Your jewellery bag is empty.<button type="button" className="jwv-btn-pri" onClick={() => goToMode('shop')}>Browse Collection</button></div>
                    ) : (
                      <div className="jwv-cart-grid">
                        <div>
                          {cart.map(c => (
                            <div key={c.key} className="jwv-cart-row">
                              <img src={getCafePhotoUrl(c.image, 220, 78)} alt={c.name} onError={e => handleCafeImageError(e, c.name)} />
                              <div className="jwv-cart-meta">
                                <strong>{c.name}</strong>
                                <small>{c.material} · {c.purity} · Size: {c.size}</small>
                                <em>{formatINR(c.price)} each</em>
                              </div>
                              <div className="jwv-qty">
                                <button type="button" onClick={() => updateQty(c.key, -1)} aria-label="Decrease"><Minus size={12} /></button>
                                <span>{c.qty}</span>
                                <button type="button" onClick={() => updateQty(c.key, 1)} aria-label="Increase"><Plus size={12} /></button>
                              </div>
                              <strong className="jwv-row-tot">{formatINR(c.price * c.qty)}</strong>
                              <button type="button" className="jwv-del" onClick={() => removeItem(c.key)} aria-label="Remove"><Trash2 size={15} /></button>
                            </div>
                          ))}
                        </div>

                        <aside className="jwv-summary">
                          <h3>Bag Summary</h3>
                          <div className="jwv-coupon">
                            <input type="text" placeholder={`Code (${design.couponCode})`} value={couponInput} onChange={e => setCouponInput(e.target.value)} />
                            <button type="button" onClick={() => applyCoupon()}>Apply</button>
                          </div>
                          <div className="jwv-sum-lines">
                            <div><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Demo Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div><span>Insured Delivery {afterDiscount >= 25000 ? '(Free over ₹25,000)' : ''}</span><strong>{insuredShipping === 0 ? 'FREE' : formatINR(insuredShipping)}</strong></div>
                            <div className="grand"><span>Total Payable (Demo)</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                          <button type="button" className="jwv-btn-pri full lg" onClick={() => goToMode('checkout')}>Proceed to Checkout →</button>
                          <button type="button" className="jwv-copy-inline" onClick={() => copyCode(design.couponCode)}>
                            <Copy size={11} /> Copy demo code: {design.couponCode}
                          </button>
                        </aside>
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'checkout' && (
                  <section className="jwv-section">
                    <div className="jwv-sec-head">
                      <div><small>DEMO CHECKOUT</small><h2>Delivery & Payment</h2></div>
                      <span className="jwv-demo-tag"><ShieldCheck size={13} /> No real order or payment</span>
                    </div>

                    {confirmedOrder ? (
                      <div className="jwv-confirmed">
                        <div className="jwv-ok-circle"><Check size={28} /></div>
                        <small>ORDER CONFIRMED (FRONTEND DEMO)</small>
                        <h3>Demo Order #{confirmedOrder.id}</h3>
                        <p>Demo insured shipping to <strong>{confirmedOrder.address}</strong> via {confirmedOrder.payment}.</p>
                        <div className="jwv-conf-items">
                          {confirmedOrder.items.map(i => (
                            <div key={i.key}><span>{i.qty} × {i.name} ({i.size})</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                          ))}
                          <div className="grand"><span>Total Demo Amount</span><strong>{formatINR(confirmedOrder.total)}</strong></div>
                        </div>
                        <button type="button" className="jwv-btn-pri" onClick={() => { setConfirmedOrder(null); setCart([]); goToMode('shop') }}>Start New Demo Order</button>
                      </div>
                    ) : (
                      <div className="jwv-cart-grid">
                        <form className="jwv-form" onSubmit={handleCheckout}>
                          <h3><CreditCard size={16} /> Insured Delivery Details (Demo)</h3>
                          <div className="jwv-form-row">
                            <label>Full Name<input required value={checkoutForm.name} onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })} placeholder="Neha Deshmukh" /></label>
                            <label>Phone<input required value={checkoutForm.phone} onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
                          </div>
                          <label>Delivery Address<textarea required rows={2} value={checkoutForm.address} onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })} placeholder="Apt 8A, Heritage Residency" /></label>
                          <div className="jwv-form-row">
                            <label>Pincode<input required value={checkoutForm.pincode} onChange={e => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })} placeholder="400001" /></label>
                            <label>Payment Method (Demo)
                              <select value={checkoutForm.payment} onChange={e => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}>
                                <option>UPI (Demo)</option><option>Credit / Debit Card (Demo)</option><option>Net Banking (Demo)</option>
                              </select>
                            </label>
                          </div>
                          <button type="submit" className="jwv-btn-pri full lg" disabled={cart.length === 0}>Confirm Demo Order · {formatINR(grandTotal)}</button>
                          <small className="jwv-disclaimer">Frontend showcase only — no real jewellery order or payment is processed.</small>
                        </form>

                        <aside className="jwv-summary">
                          <h3>Selection ({bagCount})</h3>
                          <div className="jwv-sum-lines">
                            {cart.map(i => (
                              <div key={i.key}><span>{i.qty} × {i.name}</span><strong>{formatINR(i.price * i.qty)}</strong></div>
                            ))}
                            <div><span>Insured Delivery</span><strong>{insuredShipping === 0 ? 'FREE' : formatINR(insuredShipping)}</strong></div>
                            {couponDiscount > 0 && <div className="save"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(couponDiscount)}</strong></div>}
                            <div className="grand"><span>Total</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                        </aside>
                      </div>
                    )}
                  </section>
                )}
              </main>

              <footer className="jwv-footer">
                <div><strong>{design.brand}</strong><p>{design.tagline}</p></div>
                <div><span>{design.contact.hours}</span><span>Prices in INR (₹) · Illustrative sample showcase specs</span></div>
              </footer>

              {/* Product Details Modal */}
              {detailItem && (
                <div className="jwv-modal-backdrop" onClick={() => setDetailItem(null)}>
                  <div className="jwv-modal" onClick={e => e.stopPropagation()}>
                    <button type="button" className="jwv-modal-close" onClick={() => setDetailItem(null)} aria-label="Close"><X size={16} /></button>
                    <div className="jwv-modal-grid">
                      <img src={getCafePhotoUrl(detailItem.image, 760, 84)} alt={detailItem.name} onError={e => handleCafeImageError(e, detailItem.name)} />
                      <div className="jwv-modal-info">
                        <small>{detailItem.category} · {detailItem.badge}</small>
                        <h3>{detailItem.name}</h3>
                        <p>{detailItem.desc}</p>
                        <ul className="jwv-specs">
                          <li><span>Metal</span><strong>{detailItem.material}</strong></li>
                          <li><span>Purity (Sample)</span><strong>{detailItem.purity}</strong></li>
                          <li><span>Weight</span><strong>{detailItem.weight}</strong></li>
                          <li><span>Stone / Detail</span><strong>{detailItem.gemstone}</strong></li>
                        </ul>

                        <div className="jwv-picker">
                          <span>Size / Length: <b>{selectedSize}</b></span>
                          <div className="jwv-size-grid">
                            {detailItem.sizes.map(sz => (
                              <button key={sz} type="button" className={selectedSize === sz ? 'active' : ''} onClick={() => setSelectedSize(sz)}>{sz}</button>
                            ))}
                          </div>
                        </div>

                        <div className="jwv-modal-price"><strong>{formatINR(detailItem.price)}</strong></div>

                        <div className="jwv-modal-cta">
                          <div className="jwv-qty lg">
                            <button type="button" onClick={() => setDetailQty(q => Math.max(1, q - 1))}><Minus size={13} /></button>
                            <span>{detailQty}</span>
                            <button type="button" onClick={() => setDetailQty(q => q + 1)}><Plus size={13} /></button>
                          </div>
                          <button type="button" className="jwv-btn-pri lg" onClick={() => { addToBag(detailItem, selectedSize, detailQty); setDetailItem(null) }}>
                            Add to Bag · {formatINR(detailItem.price * detailQty)}
                          </button>
                        </div>
                        <small className="jwv-modal-note">Sample specs only — not a certified retail appraisal.</small>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button type="button" className="jwv-side-arrow jwv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next slide">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Bottom Thumbnail Strip */}
        <footer className="jwv-thumbs-bar">
          <div className="jwv-thumbs" ref={thumbsRef}>
            {design.pages.map((pg, i) => (
              <button key={pg.id} type="button" data-slide-idx={i} className={`jwv-thumb ${i === pageIdx ? 'active' : ''}`} onClick={() => goPage(i)}>
                <span>{String(i + 1).padStart(2, '0')}</span><b>{pg.name}</b>
              </button>
            ))}
          </div>
        </footer>

        {toast && <div className="jwv-toast">{toast}</div>}
      </div>
    </div>
  )
}
