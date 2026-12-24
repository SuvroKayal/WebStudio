import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Calendar, Check, ChevronLeft, ChevronRight, Mail, MapPin, Maximize2, Menu,
  Minimize2, Minus, Phone, Plus, RotateCcw, Search, Send, ShoppingBag, Trash2,
  X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/MarbleTilesThemes.css'

export default function MarbleTilesViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Discovery filters
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('All')
  const [sortBy, setSortBy] = useState('featured')
  const [calcProductId, setCalcProductId] = useState(design.products[0]?.id || '')
  const [calcArea, setCalcArea] = useState('100')

  // Product detail modal
  const [detailItem, setDetailItem] = useState(null)
  const [angleIdx, setAngleIdx] = useState(0)
  const [orderMode, setOrderMode] = useState('full') // 'full' | 'sample'

  // Cart & demo checkout
  const [cart, setCart] = useState(() => {
    const p = design.products[0]
    return [{
      key: `${p.id}-full`,
      id: p.id,
      name: p.name,
      variant: p.unit === 'unit' ? 'Standard Unit' : '100 sq. ft. lot (demo)',
      image: p.image,
      price: p.unit === 'unit' ? p.price : p.price * 100,
      qty: 1,
    }]
  })
  const [checkoutForm, setCheckoutForm] = useState({ name: '', phone: '', address: '', payment: 'UPI (Demo)' })
  const [orderConfirm, setOrderConfirm] = useState(null)

  // Bulk enquiry & Showroom visit demo forms
  const [bulkForm, setBulkForm] = useState({ company: '', phone: '', material: design.products[0]?.name || '', area: '2500', notes: '' })
  const [bulkConfirm, setBulkConfirm] = useState(null)

  const [visitForm, setVisitForm] = useState({ name: '', phone: '', date: '2026-12-29', slot: '11:30 AM' })
  const [visitConfirm, setVisitConfirm] = useState(null)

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
    goPage(idx >= 0 ? idx : 0)
  }, [design.pages, goPage])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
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
      showToast('Fullscreen unavailable in this browser.')
    }
  }

  const onTouchStart = e => {
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeRef.current.x === null || detailItem) return
    const dx = e.changedTouches[0].clientX - swipeRef.current.x
    const dy = e.changedTouches[0].clientY - swipeRef.current.y
    swipeRef.current = { x: null, y: null }
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goPage(dx < 0 ? pageIdx + 1 : pageIdx - 1)
    }
  }

  const addToCart = (item, mode = 'full') => {
    const isSample = mode === 'sample'
    const unitPrice = isSample ? 499 : (item.unit === 'unit' ? item.price : item.price * 100)
    const variant = isSample ? 'Physical Sample Swatch (Demo)' : (item.unit === 'unit' ? 'Standard Unit' : '100 sq. ft. lot (demo)')
    const key = `${item.id}-${mode}`
    setCart(prev => {
      const exists = prev.find(x => x.key === key)
      if (exists) return prev.map(x => x.key === key ? { ...x, qty: x.qty + 1 } : x)
      return [...prev, { key, id: item.id, name: item.name, variant, image: item.image, price: unitPrice, qty: 1 }]
    })
    showToast(`Added ${item.name} (${isSample ? 'Sample' : 'Lot'}) to cart`)
  }

  const updateQty = (key, delta) => {
    setCart(prev => prev.map(x => x.key === key ? { ...x, qty: x.qty + delta } : x).filter(x => x.qty > 0))
  }

  const filteredProducts = useMemo(() => {
    let list = [...design.products]
    if (catFilter !== 'All') list = list.filter(p => p.category === catFilter)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.finish.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    else list.sort((a, b) => Number(b.featured) - Number(a.featured))
    return list
  }, [catFilter, design.products, query, sortBy])

  const cartCount = useMemo(() => cart.reduce((s, x) => s + x.qty, 0), [cart])
  const subtotal = useMemo(() => cart.reduce((s, x) => s + x.price * x.qty, 0), [cart])
  const deliveryFee = subtotal === 0 || subtotal >= 25000 ? 0 : 799
  const totalAmount = subtotal + deliveryFee

  const currentPage = design.pages[pageIdx]
  const detailIndex = detailItem ? Math.max(0, design.products.findIndex(product => product.id === detailItem.id)) : 0
  const moveDetail = delta => { setDetailItem(design.products[(detailIndex + delta + design.products.length) % design.products.length]); setAngleIdx(0) }

  const renderProductCard = item => (
    <article className="mtv-card" key={item.id}>
      <div className="mtv-card-media" onClick={() => { setDetailItem(item); setAngleIdx(0); setOrderMode('full') }}>
        <img src={getCafePhotoUrl(item.image, 620, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
        <span className="mtv-card-badge">{item.badge}</span>
      </div>
      <div className="mtv-card-body">
        <span className="mtv-card-type">{item.category} · {item.material}</span>
        <span className="mtv-card-type">{item.color} · {item.pattern}</span>
        <h3>{item.name}</h3>
        <div className="mtv-specs">
          <i>{item.size}</i>
          <i>{item.thickness}</i>
          <i>{item.finish}</i>
        </div>
        <p className="mtv-card-desc">{item.desc}</p>
        <div className="mtv-card-foot">
          <div className="mtv-price">
            <strong>{formatINR(item.price)} <span style={{ fontSize: 11, fontWeight: 500 }}>/ {item.unit}</span></strong>
            <small>Demo sample rate</small>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="mtv-btn" style={{ padding: '7px 10px' }} onClick={() => { setDetailItem(item); setAngleIdx(0); setOrderMode('full') }}>Specs</button>
            <button type="button" className="mtv-btn primary" style={{ padding: '7px 10px' }} onClick={() => addToCart(item, 'full')}>Add</button>
          </div>
        </div>
      </div>
    </article>
  )

  const renderInspiration = (title, description, photos) => (
    <section>
      <div className="mtv-section-head">
        <div>
          <span className="mtv-eyebrow">{design.brand} · {title.toUpperCase()}</span>
          <h2 className="mtv-h2">{title}</h2>
          <p className="mtv-sub">{description}</p>
        </div>
      </div>
      <div className="mtv-inspiration-grid">
        {photos.map((photo, index) => (
          <article className="mtv-inspiration-card" key={`${photo.id}-${index}`}>
            <img src={getCafePhotoUrl(photo.id, 900, 84)} alt={photo.caption} loading="lazy" onError={e => handleCafeImageError(e, photo.caption)} />
            <span>{photo.caption}</span>
          </article>
        ))}
      </div>
    </section>
  )

  const renderHero = () => {
    const p0 = design.products[0]
    if (design.heroStyle === 'full') {
      return (
        <section className="mtv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="mtv-hero-scrim" />
          <div className="mtv-hero-full-copy">
            <span className="mtv-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p>{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="mtv-btn primary" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="mtv-btn light" onClick={() => goToMode('visit')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }
    return (
      <section className="mtv-hero-split">
        <div>
          <span className="mtv-eyebrow">{design.hero.eyebrow}</span>
          <h1>{design.hero.headline.replace('\n', ' ')}</h1>
          <p>{design.hero.subcopy}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="mtv-btn primary" onClick={() => goToMode('shop')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="mtv-btn" onClick={() => goToMode('bulk')}>{design.hero.ctaSecondary}</button>
          </div>
        </div>
        <div className={`mtv-hero-split-img ${design.heroStyle === 'arch' ? 'arch' : ''}`}>
          <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <span>{p0.name} · {formatINR(p0.price)}/{p0.unit}</span>
        </div>
      </section>
    )
  }

  const renderFilterBar = () => (
    <div className="mtv-filter-bar" role="search">
      <div className="mtv-input-wrap">
        <Search size={14} />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search stone, finish, category..." />
      </div>
      <select className="mtv-select" value={catFilter} onChange={e => setCatFilter(e.target.value)} aria-label="Category filter">
        {design.categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
      </select>
      <select className="mtv-select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort products">
        <option value="featured">Featured First</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>
      <button type="button" className="mtv-btn" onClick={() => { setQuery(''); setCatFilter('All'); setSortBy('featured') }}>Reset</button>
    </div>
  )

  const renderPageContent = () => {
    const mode = currentPage.mode

    if (mode === 'home') {
      return (
        <>
          {renderHero()}
          {renderFilterBar()}
          <section>
            <div className="mtv-section-head" style={{ marginBottom: 14 }}>
              <div><span className="mtv-eyebrow">SIGNATURE MARBLE &amp; STONE</span><h2 className="mtv-h2">Featured Marble Collection</h2></div>
              <button type="button" className="mtv-btn" onClick={() => goToMode('marble')}>Explore Collection</button>
            </div>
            <div className="mtv-grid">{design.products.filter(product => product.group !== 'Tiles').slice(0, 3).map(renderProductCard)}</div>
          </section>
          <section>
            <div className="mtv-section-head" style={{ marginBottom: 14 }}>
              <div><span className="mtv-eyebrow">SURFACE, COLOUR &amp; TEXTURE</span><h2 className="mtv-h2">Designer Tiles Collection</h2></div>
              <button type="button" className="mtv-btn" onClick={() => goToMode('tiles')}>Explore Tiles</button>
            </div>
            <div className="mtv-grid">{design.products.filter(product => product.group === 'Tiles').slice(0, 3).map(renderProductCard)}</div>
          </section>
          {renderInspiration('Room Inspiration', 'Installed surfaces for living rooms, bedrooms, bathrooms and kitchens.', design.roomGallery)}
          {renderInspiration('Premium Projects', 'Residential and hospitality settings featuring this showroom’s material palette.', design.projectGallery)}
        </>
      )
    }

    if (mode === 'marble' || mode === 'tiles') {
      const isTile = mode === 'tiles'
      const items = filteredProducts.filter(product => isTile ? product.group === 'Tiles' : product.group !== 'Tiles')
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="mtv-section-head">
            <div>
              <span className="mtv-eyebrow">{design.brand} · {(isTile ? 'DESIGNER TILES' : 'MARBLE & NATURAL STONE')}</span>
              <h2 className="mtv-h2">{isTile ? 'Designer Tiles Collection' : 'Featured Marble Collection'}</h2>
              <p className="mtv-sub">Explore distinctive patterns, colours, finishes and sample sizes. Select a design to view its image gallery and specifications.</p>
            </div>
          </div>
          {renderFilterBar()}
          <div className="mtv-grid">{items.map(renderProductCard)}</div>
        </section>
      )
    }

    if (mode === 'rooms') return renderInspiration('Room Inspiration', 'Installed marble and tile palettes for living spaces, bedrooms, bathrooms and kitchens.', design.roomGallery)
    if (mode === 'projects') return renderInspiration('Premium Projects', 'Residential and hospitality spaces finished with this showroom’s surface collection.', design.projectGallery)

    if (mode === 'shop' || mode === 'featured') {
      const items = mode === 'featured' ? filteredProducts.filter(p => p.featured) : filteredProducts
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="mtv-section-head">
            <div>
              <span className="mtv-eyebrow">{design.brand} · DEMO STORE</span>
              <h2 className="mtv-h2">{mode === 'featured' ? 'Featured Signature Surfaces' : 'All Marble, Stone & Tiles'}</h2>
              <p className="mtv-sub">Click any card to inspect specs, thickness, finish, and add full lots or physical samples (demo).</p>
            </div>
          </div>
          {renderFilterBar()}
          {items.length === 0 ? (
            <div className="mtv-panel" style={{ alignItems: 'center', padding: 32 }}>
              <h3>No matching products found</h3>
              <button type="button" className="mtv-btn primary" onClick={() => { setQuery(''); setCatFilter('All') }}>Clear Filters</button>
            </div>
          ) : (
            <div className="mtv-grid">{items.map(renderProductCard)}</div>
          )}
          {mode === 'shop' && (
            <div className="mtv-panel" style={{ display: 'grid', gap: 10 }}>
              <div><span className="mtv-eyebrow">QUICK MATERIAL ESTIMATE · DEMO</span><h3 style={{ margin: '4px 0' }}>Surface Price Calculator</h3></div>
              <div className="mtv-form-row">
                <div className="mtv-field"><label htmlFor="surface-calc-product">Product</label><select id="surface-calc-product" value={calcProductId} onChange={e => setCalcProductId(e.target.value)}>{design.products.map(product => <option key={product.id} value={product.id}>{product.name} — {formatINR(product.price)}/sq. ft.</option>)}</select></div>
                <div className="mtv-field"><label htmlFor="surface-calc-area">Required area (sq. ft.)</label><input id="surface-calc-area" type="number" min="0" step="0.1" value={calcArea} onChange={e => setCalcArea(e.target.value)} /></div>
              </div>
              <strong>Estimated material cost: {formatINR((design.products.find(product => product.id === calcProductId)?.price || 0) * (Number(calcArea) || 0))}</strong>
              <small className="mtv-sub" style={{ margin: 0 }}>Demo estimate excludes installation, transportation, taxes and additional charges.</small>
            </div>
          )}
        </section>
      )
    }

    if (mode === 'specs') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="mtv-eyebrow">TECHNICAL & CARE GUIDE</span>
            <h2 className="mtv-h2">Finish, Installation & Maintenance Notes</h2>
          </div>
          <div className="mtv-three-col">
            {design.careTips.map((c, i) => (
              <div className="mtv-panel" key={c.title}>
                <span className="mtv-eyebrow">NOTE 0{i + 1}</span>
                <h3>{c.title}</h3>
                <p className="mtv-sub" style={{ margin: 0, fontSize: 13 }}>{c.note}</p>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'bulk') {
      return (
        <section className="mtv-two-col">
          <div className="mtv-panel">
            <span className="mtv-eyebrow">BUILDER & CONTRACTOR TRADE · DEMO</span>
            <h2 className="mtv-h2">Bulk Order & Dealer Enquiry</h2>
            <p className="mtv-sub">Request sample lot quotes for residential towers, offices, or hospitality projects. Frontend demo confirmation only.</p>
            <div className="mtv-disclaimer">Demo notice: no trade quotes or dealer prices are legally binding.</div>
          </div>
          <div className="mtv-panel">
            {bulkConfirm ? (
              <div className="mtv-confirm">
                <strong><Check size={15} /> Bulk Trade Request Logged (Demo · {bulkConfirm})</strong>
                <div>Firm: {bulkForm.company}<br />Material: {bulkForm.material} (~{bulkForm.area} sq. ft.)</div>
                <button type="button" className="mtv-btn" style={{ marginTop: 10 }} onClick={() => setBulkConfirm(null)}>New Trade Enquiry</button>
              </div>
            ) : (
              <form className="mtv-form" onSubmit={e => { e.preventDefault(); setBulkConfirm(`#MT-B2B-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo bulk enquiry submitted') }}>
                <div className="mtv-form-row">
                  <div className="mtv-field"><label>Company / Contractor Name</label><input required value={bulkForm.company} onChange={e => setBulkForm(v => ({ ...v, company: e.target.value }))} placeholder="Your firm name" /></div>
                  <div className="mtv-field"><label>Phone Number</label><input required value={bulkForm.phone} onChange={e => setBulkForm(v => ({ ...v, phone: e.target.value }))} placeholder="+91 98XXX XXXXX" /></div>
                </div>
                <div className="mtv-form-row">
                  <div className="mtv-field">
                    <label>Surface Material</label>
                    <select value={bulkForm.material} onChange={e => setBulkForm(v => ({ ...v, material: e.target.value }))}>
                      {design.products.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="mtv-field"><label>Approx. Area (sq. ft.)</label><input type="number" min="100" value={bulkForm.area} onChange={e => setBulkForm(v => ({ ...v, area: e.target.value }))} /></div>
                </div>
                <div className="mtv-field"><label>Delivery City / Timeline Notes</label><textarea rows={3} value={bulkForm.notes} onChange={e => setBulkForm(v => ({ ...v, notes: e.target.value }))} placeholder="Site location, preferred finish, batch timing..." /></div>
                <button type="submit" className="mtv-btn primary"><Send size={13} /> Submit Trade Enquiry</button>
              </form>
            )}
          </div>
        </section>
      )
    }

    if (mode === 'visit') {
      return (
        <section className="mtv-two-col">
          <div className="mtv-panel">
            <span className="mtv-eyebrow"><Calendar size={12} /> SHOWROOM VISIT DEMO</span>
            <h2 className="mtv-h2">Book a Slab Inspection</h2>
            <p className="mtv-sub">Choose a date and slot to inspect full-size slabs and finish swatches in person (simulated confirmation).</p>
            <div style={{ display: 'grid', gap: 8, fontSize: 12.5, color: 'var(--mt-muted)' }}>
              <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
              <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
            </div>
          </div>
          <div className="mtv-panel">
            {visitConfirm ? (
              <div className="mtv-confirm">
                <strong><Check size={15} /> Showroom Slot Reserved (Demo · {visitConfirm})</strong>
                <div>Visitor: {visitForm.name}<br />Date: {visitForm.date} at {visitForm.slot}</div>
                <button type="button" className="mtv-btn" style={{ marginTop: 10 }} onClick={() => setVisitConfirm(null)}>Book Another</button>
              </div>
            ) : (
              <form className="mtv-form" onSubmit={e => { e.preventDefault(); setVisitConfirm(`#MT-VS-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo showroom visit scheduled') }}>
                <div className="mtv-form-row">
                  <div className="mtv-field"><label>Full Name</label><input required value={visitForm.name} onChange={e => setVisitForm(v => ({ ...v, name: e.target.value }))} placeholder="Your name" /></div>
                  <div className="mtv-field"><label>Phone</label><input required value={visitForm.phone} onChange={e => setVisitForm(v => ({ ...v, phone: e.target.value }))} placeholder="+91 98XXX XXXXX" /></div>
                </div>
                <div className="mtv-form-row">
                  <div className="mtv-field"><label>Preferred Date</label><input type="date" value={visitForm.date} onChange={e => setVisitForm(v => ({ ...v, date: e.target.value }))} /></div>
                  <div className="mtv-field"><label>Time Slot</label><select value={visitForm.slot} onChange={e => setVisitForm(v => ({ ...v, slot: e.target.value }))}><option>10:30 AM</option><option>11:30 AM</option><option>3:00 PM</option><option>5:30 PM</option></select></div>
                </div>
                <button type="submit" className="mtv-btn primary"><Calendar size={13} /> Confirm Demo Visit</button>
              </form>
            )}
          </div>
        </section>
      )
    }

    if (mode === 'cart') {
      return (
        <section className="mtv-two-col">
          <div className="mtv-panel">
            <span className="mtv-eyebrow">SHOPPING CART ({cartCount})</span>
            <h2 className="mtv-h2">Your Surface Selections</h2>
            {cart.length === 0 ? (
              <div style={{ padding: '24px 0', color: 'var(--mt-muted)' }}>
                Your cart is empty. <button type="button" className="mtv-btn primary" style={{ marginLeft: 8 }} onClick={() => goToMode('shop')}>Browse Store</button>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {cart.map(item => (
                  <div className="mtv-cart-row" key={item.key}>
                    <img src={getCafePhotoUrl(item.image, 220, 72)} alt={item.name} onError={e => handleCafeImageError(e, item.name)} />
                    <div>
                      <strong style={{ display: 'block', fontSize: 13.5 }}>{item.name}</strong>
                      <span style={{ display: 'block', fontSize: 11, color: 'var(--mt-muted)' }}>{item.variant}</span>
                      <em style={{ fontStyle: 'normal', fontSize: 13, fontWeight: 700, color: 'var(--mt-accent)' }}>{formatINR(item.price)}</em>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="mtv-qty">
                        <button type="button" onClick={() => updateQty(item.key, -1)} aria-label="Decrease quantity"><Minus size={12} /></button>
                        <span style={{ fontSize: 12, fontWeight: 700, minWidth: 18, textAlign: 'center' }}>{item.qty}</span>
                        <button type="button" onClick={() => updateQty(item.key, 1)} aria-label="Increase quantity"><Plus size={12} /></button>
                      </div>
                      <button type="button" className="mtv-btn" style={{ padding: 6 }} onClick={() => updateQty(item.key, -item.qty)} aria-label="Remove item"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mtv-panel">
            <h3>Order Summary (Demo)</h3>
            <div className="mtv-sum-row"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
            <div className="mtv-sum-row"><span>Crate Delivery Fee</span><span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span></div>
            <div className="mtv-sum-row total"><span>Total (Sample)</span><span>{formatINR(totalAmount)}</span></div>
            <div className="mtv-disclaimer">Free crate delivery demo on orders above ₹25,000. Frontend demo only.</div>
            <button type="button" className="mtv-btn primary" disabled={cart.length === 0} onClick={() => goToMode('checkout')}>Proceed to Demo Checkout</button>
          </div>
        </section>
      )
    }

    if (mode === 'checkout') {
      return (
        <section className="mtv-two-col">
          <div className="mtv-panel">
            <span className="mtv-eyebrow">DEMO CHECKOUT</span>
            <h2 className="mtv-h2">Sample Order Details</h2>
            {orderConfirm ? (
              <div className="mtv-confirm">
                <strong><Check size={15} /> Demo Order Placed ({orderConfirm})</strong>
                <div>Thank you, {checkoutForm.name}. Total: {formatINR(totalAmount)}.<br />No real payment or shipment was initiated.</div>
                <button type="button" className="mtv-btn" style={{ marginTop: 10 }} onClick={() => { setOrderConfirm(null); goToMode('shop') }}>Back to Store</button>
              </div>
            ) : (
              <form className="mtv-form" onSubmit={e => { e.preventDefault(); setOrderConfirm(`#MT-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo order confirmed!') }}>
                <div className="mtv-form-row">
                  <div className="mtv-field"><label>Customer Name</label><input required value={checkoutForm.name} onChange={e => setCheckoutForm(v => ({ ...v, name: e.target.value }))} placeholder="Your name" /></div>
                  <div className="mtv-field"><label>Phone Number</label><input required value={checkoutForm.phone} onChange={e => setCheckoutForm(v => ({ ...v, phone: e.target.value }))} placeholder="+91 98XXX XXXXX" /></div>
                </div>
                <div className="mtv-field"><label>Delivery Site Address</label><textarea rows={3} required value={checkoutForm.address} onChange={e => setCheckoutForm(v => ({ ...v, address: e.target.value }))} placeholder="Street, landmark, city, pincode..." /></div>
                <div className="mtv-field"><label>Payment Method (Demo)</label><select value={checkoutForm.payment} onChange={e => setCheckoutForm(v => ({ ...v, payment: e.target.value }))}><option>UPI (Demo)</option><option>Bank Transfer / RTGS (Demo)</option><option>Card (Demo)</option></select></div>
                <button type="submit" className="mtv-btn primary" disabled={cart.length === 0}>Place Demo Order ({formatINR(totalAmount)})</button>
              </form>
            )}
          </div>
          <div className="mtv-panel">
            <h3>Items ({cartCount})</h3>
            {cart.map(it => (
              <div className="mtv-sum-row" key={it.key}>
                <span>{it.name} × {it.qty}</span>
                <span>{formatINR(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="mtv-sum-row total"><span>Total Payable (Demo)</span><span>{formatINR(totalAmount)}</span></div>
          </div>
        </section>
      )
    }

    // about / contact
    return (
      <section className="mtv-two-col">
        <div className="mtv-panel">
          <span className="mtv-eyebrow">ABOUT & CONTACT · {design.brand}</span>
          <h2 className="mtv-h2">{design.about.title}</h2>
          <p className="mtv-sub">{design.about.body}</p>
          <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.9 }}>
            {design.about.highlights.map(h => <li key={h}>{h}</li>)}
          </ul>
          <div style={{ display: 'grid', gap: 8, marginTop: 6, fontSize: 12.5, color: 'var(--mt-muted)' }}>
            <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
            <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
            <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
          </div>
          <div className="mtv-disclaimer">{design.contact.hours} · Fictional showroom demo data only.</div>
        </div>
        <div className="mtv-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <img src={getCafePhotoUrl(design.products[0].image, 840, 82)} alt={design.brand} style={{ width: '100%', height: '100%', minHeight: 280, objectFit: 'cover' }} onError={e => handleCafeImageError(e, design.brand)} />
        </div>
      </section>
    )
  }

  return (
    <div className={`mtv-overlay mtv-theme-${design.palette}`} role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="mtv-shell" ref={shellRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <header className="mtv-bar">
          <div className="mtv-bar-left">
            <strong>{design.brand}</strong>
            <span>— {design.name} · {currentPage.name}</span>
            <i className="mtv-demo-tag">DEMO PRICING</i>
          </div>

          <div className="mtv-bar-mid">
            <button type="button" className="mtv-icon-btn" onClick={() => goPage(pageIdx - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button>
            <span className="mtv-counter">{pageIdx + 1} / {design.pages.length}</span>
            <button type="button" className="mtv-icon-btn" onClick={() => goPage(pageIdx + 1)} aria-label="Next page"><ChevronRight size={15} /></button>
          </div>

          <div className="mtv-bar-right">
            <button type="button" className="mtv-icon-btn" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="mtv-icon-btn" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={12} /> {Math.round(zoom * 100)}%</button>
            <button type="button" className="mtv-icon-btn" onClick={() => setZoom(z => Math.min(1.2, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="mtv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="mtv-icon-btn mtv-close" onClick={onClose} aria-label="Close presentation"><X size={14} /> Close</button>
          </div>
        </header>

        <div className="mtv-stage">
          <button type="button" className="mtv-side-nav mtv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous website page"><ChevronLeft size={20} /></button>
          <button type="button" className="mtv-side-nav mtv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next website page"><ChevronRight size={20} /></button>

          <div className="mtv-scroll" ref={scrollRef}>
            <div className="mtv-canvas" style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
              <div className="mtv-site-strip">
                <span>{design.promoStrip}</span>
                <span>Prices in ₹ INR (Demo)</span>
              </div>

              <nav className="mtv-site-nav">
                <button type="button" className="mtv-site-brand" onClick={() => goPage(0)}>
                  <i /> {design.brand}
                </button>
                <div className={`mtv-site-links ${mobileNavOpen ? 'open' : ''}`}>
                  {design.pages.slice(0, 7).map((p, i) => (
                    <button key={p.id} type="button" className={i === pageIdx ? 'on' : ''} onClick={() => goPage(i)}>
                      {p.name}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="mtv-pill-btn" onClick={() => goToMode('cart')}>
                    <ShoppingBag size={12} /> {cartCount}
                  </button>
                  <button type="button" className="mtv-mob-toggle" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle site navigation">
                    <Menu size={16} />
                  </button>
                </div>
              </nav>

              <div className="mtv-body">{renderPageContent()}</div>

              <footer className="mtv-site-footer">
                <span>© {design.brand} ({design.domain}) — WebStudio Concept {design.number}</span>
                <span>Fictional marble & tiles demo data only</span>
              </footer>
            </div>
          </div>
        </div>

        <div className="mtv-thumbs" ref={thumbsRef} role="tablist" aria-label="Website page previews">
          {design.pages.map((p, i) => (
            <button
              key={p.id}
              data-slide-idx={i}
              type="button"
              role="tab"
              aria-selected={i === pageIdx}
              className={`mtv-thumb ${i === pageIdx ? 'on' : ''}`}
              onClick={() => goPage(i)}
            >
              <b>{String(i + 1).padStart(2, '0')}</b> {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product Detail Modal */}
      {detailItem && (
        <div className="mtv-modal-bg" onClick={() => setDetailItem(null)}>
          <div className="mtv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={`${detailItem.name} specifications`}>
            <div className="mtv-modal-top">
              <div>
                <span className="mtv-eyebrow">{detailItem.category} · {detailItem.material}</span>
                <h2 className="mtv-h2">{detailItem.name}</h2>
              </div>
              <button type="button" className="mtv-icon-btn mtv-close" onClick={() => setDetailItem(null)} aria-label="Close specifications"><X size={14} /></button>
            </div>

            <div className="mtv-modal-grid">
              <div>
                <div className="mtv-gallery-main">
                  <img
                    src={getCafePhotoUrl(detailItem.image, 1080, 84)}
                    alt={`${detailItem.name} — image ${angleIdx + 1}`}
                    onError={e => handleCafeImageError(e, detailItem.name)}
                  />
                  <button type="button" className="mtv-gallery-nav prev" onClick={() => moveDetail(-1)} aria-label="Previous image"><ChevronLeft size={16} /></button>
                  <button type="button" className="mtv-gallery-nav next" onClick={() => moveDetail(1)} aria-label="Next image"><ChevronRight size={16} /></button>
                  <span className="mtv-gallery-label">Product {detailIndex + 1} / {design.products.length}</span>
                </div>
                <div className="mtv-gallery-thumbs">
                  {design.products.map((product, i) => (
                    <button key={product.id} type="button" className={i === detailIndex ? 'on' : ''} onClick={() => { setDetailItem(product); setAngleIdx(0) }}>
                      <img src={getCafePhotoUrl(product.image, 260, 72)} alt={product.name} onError={e => handleCafeImageError(e, product.name)} />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="mtv-panel">
                  <strong style={{ fontSize: 22 }}>{formatINR(detailItem.price)} <span style={{ fontSize: 12, fontWeight: 500 }}>/ {detailItem.unit}</span></strong>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--mt-muted)' }}>{detailItem.desc}</p>
                  <table className="mtv-spec-table">
                    <tbody>
                      <tr><td>Dimensions / Size</td><td>{detailItem.size}</td></tr>
                      <tr><td>Thickness</td><td>{detailItem.thickness}</td></tr>
                      <tr><td>Surface Finish</td><td>{detailItem.finish}</td></tr>
                      <tr><td>Material Type</td><td>{detailItem.material}</td></tr>
                      <tr><td>Colour & Pattern</td><td>{detailItem.color} · {detailItem.pattern}</td></tr>
                      <tr><td>Available Sizes</td><td>{detailItem.availableSizes?.join(' · ') || detailItem.size}</td></tr>
                    </tbody>
                  </table>
                </div>

                <div className="mtv-panel">
                  <span className="mtv-eyebrow">SELECT ORDER OPTION (DEMO)</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className={`mtv-btn ${orderMode === 'full' ? 'primary' : ''}`} onClick={() => setOrderMode('full')}>
                      {detailItem.unit === 'unit' ? 'Standard Unit' : '100 sq. ft. Lot'}
                    </button>
                    <button type="button" className={`mtv-btn ${orderMode === 'sample' ? 'primary' : ''}`} onClick={() => setOrderMode('sample')}>
                      Physical Sample (₹499)
                    </button>
                  </div>
                  <button type="button" className="mtv-btn" onClick={() => { setBulkForm(value => ({ ...value, material: detailItem.name })); setDetailItem(null); goToMode('bulk') }}>Enquire About This Product</button>
                  <button type="button" className="mtv-btn primary" onClick={() => { addToCart(detailItem, orderMode); setDetailItem(null) }}>
                    <ShoppingBag size={13} /> Add {orderMode === 'sample' ? 'Sample Swatch' : 'Selection'} to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="mtv-toast" role="status">{toast}</div>}
    </div>
  )
}
