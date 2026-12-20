import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronLeft, ChevronRight, Clock, Copy, CreditCard, Flame,
  MapPin, Maximize2, Menu, Minimize2, Minus, Package, Plus, RotateCcw,
  Search, ShieldCheck, ShoppingBag, Star, Trash2, Truck, Utensils, X,
  ZoomIn, ZoomOut,
} from 'lucide-react'
import { deliveryLocations } from '../data/foodDeliveryPortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import FoodCardImageSlider from './FoodCardImageSlider.jsx'
import '../styles/CafeWebsiteViewer.css'
import '../styles/FoodDeliveryThemes.css'

const TRACK_STEPS = [
  { key: 'received', label: 'Order received', note: 'Confirmed by kitchen terminal', eta: 'Just now' },
  { key: 'preparing', label: 'Preparing', note: 'Chefs firing your dishes fresh', eta: '6–10 min' },
  { key: 'ready', label: 'Ready for dispatch', note: 'Sealed in insulated thermal bag', eta: '12–15 min' },
  { key: 'out', label: 'Out for delivery', note: 'Rider en route to your address', eta: '18–24 min' },
  { key: 'delivered', label: 'Delivered', note: 'Dropped safely at your doorstep', eta: 'Complete' },
]

const PIZZA_CRUSTS = [
  { label: 'Sourdough Classic', delta: 0 },
  { label: 'Garlic Herb Thin', delta: 30 },
  { label: 'Cheese-Stuffed Crust', delta: 79 },
]
const PIZZA_TOPPINGS = [
  { label: 'Extra Mozzarella', delta: 59 },
  { label: 'Roasted Mushrooms', delta: 45 },
  { label: 'Jalapeños & Olives', delta: 39 },
  { label: 'Basil Pesto Drizzle', delta: 49 },
]
const BURGER_PATTIES = [
  { label: 'Classic Single', delta: 0 },
  { label: 'Double Smash', delta: 99 },
  { label: 'Crispy Veg/Paneer', delta: 0 },
]
const BURGER_ADDONS = [
  { label: 'Smoked Cheddar', delta: 35 },
  { label: 'Jalapeño Relish', delta: 25 },
  { label: 'Make it a Meal (Fries + Cola)', delta: 119 },
]
const SPICE_LEVELS = ['Mild', 'Medium', 'Hot', 'Extra Hot']

const THALI_OPTIONS = {
  base: [
    { label: 'Basmati Jeera Rice', delta: 0 },
    { label: 'Saffron Pulao', delta: 40 },
    { label: 'Steamed Rice', delta: 0 },
  ],
  main: [
    { label: 'Butter Chicken', delta: 120 },
    { label: 'Paneer Makhani', delta: 95 },
    { label: 'Dal Makhani', delta: 75 },
  ],
  bread: [
    { label: 'Garlic Naan (2)', delta: 45 },
    { label: 'Butter Tandoori Roti (2)', delta: 30 },
    { label: 'Laccha Paratha', delta: 50 },
  ],
  side: [
    { label: 'Mint Raita & Papad', delta: 0 },
    { label: 'Gulab Jamun (2 pc)', delta: 65 },
    { label: 'Masala Chaas', delta: 45 },
  ],
}

export default function FoodDeliveryViewer({
  design,
  initialPageIndex = 0,
  onClose,
  onOpenLightbox,
}) {
  const [pageIdx, setPageIdx] = useState(initialPageIndex)
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [location, setLocation] = useState(deliveryLocations[0])

  // Discovery state
  const [menuCat, setMenuCat] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [restaurantCuisine, setRestaurantCuisine] = useState('All')
  const [restaurantSearch, setRestaurantSearch] = useState('')
  const [defaultSpice, setDefaultSpice] = useState('Medium')

  // Product detail / customizer modal state
  const [detailItem, setDetailItem] = useState(null)
  const [custSize, setCustSize] = useState('Regular')
  const [custCrust, setCustCrust] = useState(PIZZA_CRUSTS[0])
  const [custToppings, setCustToppings] = useState([])
  const [custPatty, setCustPatty] = useState(BURGER_PATTIES[0])
  const [custAddons, setCustAddons] = useState([])
  const [custSpice, setCustSpice] = useState('Medium')
  const [custQty, setCustQty] = useState(1)

  // Thali builder state
  const [thali, setThali] = useState({
    base: THALI_OPTIONS.base[0],
    main: THALI_OPTIONS.main[1],
    bread: THALI_OPTIONS.bread[0],
    side: THALI_OPTIONS.side[0],
    spice: 'Medium',
  })

  // Cake enquiry state
  const [cakeForm, setCakeForm] = useState({
    name: '', occasion: 'Birthday', flavour: 'Belgian Chocolate', servings: '10–12 guests', date: '', notes: '',
  })
  const [cakeConfirm, setCakeConfirm] = useState(null)

  // Cart & checkout demo state
  const [cart, setCart] = useState(() => {
    const first = design.products[0]
    return [{
      key: `${first.id}-default`,
      id: first.id,
      name: first.name,
      image: first.image,
      unitPrice: first.price,
      qty: 1,
      meta: 'Regular',
    }]
  })
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [checkoutForm, setCheckoutForm] = useState({
    name: '', phone: '', address: '', instructions: '', payment: 'UPI (Demo)',
  })
  const [orderConfirmed, setOrderConfirmed] = useState(null)

  // Tracking & contact demo state
  const [trackStep, setTrackStep] = useState(1)
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [contactSent, setContactSent] = useState(false)

  // Toast
  const [toast, setToast] = useState('')
  const toastTimerRef = useRef(null)
  const scrollRef = useRef(null)
  const shellRef = useRef(null)

  const showToast = msg => {
    setToast(msg)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(''), 2600)
  }

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  // Reset scroll when switching pages inside the presentation viewer
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    setMobileNavOpen(false)
  }, [pageIdx])

  // Keyboard navigation (yields cleanly if CafeLightbox or detail modal is open)
  useEffect(() => {
    const onKey = e => {
      if (document.querySelector('.cafe-lightbox')) return
      if (e.key === 'Escape') {
        if (detailItem) {
          setDetailItem(null)
          return
        }
        onClose()
      } else if (e.key === 'ArrowRight' && !detailItem && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        setPageIdx(i => (i + 1) % design.pages.length)
      } else if (e.key === 'ArrowLeft' && !detailItem && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        setPageIdx(i => (i - 1 + design.pages.length) % design.pages.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [design.pages.length, detailItem, onClose])

  // Fullscreen sync
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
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

  const goToMode = mode => {
    const idx = design.pages.findIndex(p => p.mode === mode)
    setPageIdx(idx >= 0 ? idx : 0)
  }

  // Lightbox gallery derived from concept's own unique dishes
  const gallery = useMemo(
    () => design.products.map(p => ({ id: p.image, category: p.category, title: p.name, caption: `${p.desc} — ${formatINR(p.price)}` })),
    [design.products]
  )

  const openPhoto = idx => {
    if (onOpenLightbox) onOpenLightbox(gallery, idx, design)
  }

  // Filtered menu
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return design.products.filter(p => {
      const catOk = menuCat === 'All' || p.category === menuCat
      const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [design.products, menuCat, searchQuery])

  // Filtered partner restaurants (for TABLEHOP)
  const restaurantCuisines = useMemo(
    () => ['All', ...new Set((design.restaurants || []).map(r => r.cuisine))],
    [design.restaurants]
  )
  const filteredRestaurants = useMemo(() => {
    const q = restaurantSearch.trim().toLowerCase()
    return (design.restaurants || []).filter(r => {
      const cOk = restaurantCuisine === 'All' || r.cuisine === restaurantCuisine
      const qOk = !q || r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q)
      return cOk && qOk
    })
  }, [design.restaurants, restaurantCuisine, restaurantSearch])

  // Open product customizer
  const openDetail = item => {
    setDetailItem(item)
    setCustSize('Regular')
    setCustCrust(PIZZA_CRUSTS[0])
    setCustToppings([])
    setCustPatty(BURGER_PATTIES[0])
    setCustAddons([])
    setCustSpice(defaultSpice)
    setCustQty(1)
  }

  const toggleArr = (arr, setArr, val) => {
    setArr(prev => prev.some(x => x.label === val.label) ? prev.filter(x => x.label !== val.label) : [...prev, val])
  }

  const detailUnitPrice = useMemo(() => {
    if (!detailItem) return 0
    let p = detailItem.price
    if (custSize === 'Large') p += Math.round(detailItem.price * 0.35)
    if (design.features.pizzaCustom) {
      p += custCrust.delta + custToppings.reduce((s, t) => s + t.delta, 0)
    }
    if (design.features.burgerCustom) {
      p += custPatty.delta + custAddons.reduce((s, t) => s + t.delta, 0)
    }
    return p
  }, [detailItem, custSize, custCrust, custToppings, custPatty, custAddons, design.features])

  const addToCart = (item, unitPrice = item.price, qty = 1, meta = 'Regular') => {
    const key = `${item.id}-${meta}`
    setCart(prev => {
      const existing = prev.find(c => c.key === key)
      if (existing) return prev.map(c => c.key === key ? { ...c, qty: c.qty + qty } : c)
      return [...prev, { key, id: item.id, name: item.name, image: item.image, unitPrice, qty, meta }]
    })
    showToast(`Added ${qty} × ${item.name} (${formatINR(unitPrice * qty)})`)
  }

  const updateCartQty = (key, delta) => {
    setCart(prev => prev.map(c => c.key === key ? { ...c, qty: c.qty + delta } : c).filter(c => c.qty > 0))
  }

  const removeFromCart = key => {
    setCart(prev => prev.filter(c => c.key !== key))
  }

  // Cart totals (numeric INR calculations)
  const cartCount = cart.reduce((s, c) => s + c.qty, 0)
  const subtotal = cart.reduce((s, c) => s + c.unitPrice * c.qty, 0)
  const discount = appliedCoupon && subtotal > 0 ? Math.min(Math.round(subtotal * 0.12), 200) : 0
  const deliveryFee = subtotal === 0 || subtotal - discount >= 499 ? 0 : 39
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee)

  const applyCoupon = code => {
    const normalized = (code || couponInput).trim().toUpperCase()
    if (!normalized) {
      showToast('Enter a demo coupon code first.')
      return
    }
    if (normalized === design.couponCode || normalized === 'FREE499' || normalized === 'SAVE10') {
      setAppliedCoupon(normalized)
      setCouponInput(normalized)
      showToast(`Demo coupon ${normalized} applied!`)
    } else {
      showToast(`Try demo code ${design.couponCode}`)
    }
  }

  const thaliPrice = 149 + thali.base.delta + thali.main.delta + thali.bread.delta + thali.side.delta

  const handleCheckout = e => {
    e.preventDefault()
    if (cart.length === 0) {
      showToast('Add at least one item to demo checkout.')
      return
    }
    const id = `FD-${Math.floor(1000 + Math.random() * 9000)}`
    setOrderConfirmed({
      id,
      items: cart.map(c => ({ ...c })),
      total: grandTotal,
      address: checkoutForm.address || location,
      payment: checkoutForm.payment,
      eta: design.deliveryEta,
    })
    setTrackStep(0)
    showToast(`Demo order ${id} created (frontend only).`)
  }

  const handleCopyCode = async code => {
    try {
      await navigator.clipboard?.writeText(code)
    } catch { /* ignore clipboard denial */ }
    showToast(`Copied demo code: ${code}`)
  }

  const handleCakeSubmit = e => {
    e.preventDefault()
    const ref = `CK-${Math.floor(100 + Math.random() * 900)}`
    setCakeConfirm(ref)
    showToast(`Custom cake demo enquiry saved (${ref}).`)
  }

  const handleContactSubmit = e => {
    e.preventDefault()
    setContactSent(true)
    showToast('Demo support enquiry received.')
  }

  const page = design.pages[pageIdx] || design.pages[0]

  const renderProductCard = (item, idx) => {
    const prodCount = design.products.length
    const baseIdx = idx >= 0 ? idx : 0
    const cardImages = [0, 1, 2]
      .filter(offset => offset < prodCount)
      .map(offset => {
        const p = design.products[(baseIdx + offset) % prodCount]
        return { id: p.image, alt: p.name }
      })

    return (
    <article key={item.id} className="fds-prod-card">
      <FoodCardImageSlider
        images={cardImages}
        badge={item.badge}
        eta={item.eta}
        label={item.name}
      />
      <div className="fds-prod-body">
        <div className="fds-prod-meta">
          <span>{item.category}</span>
          <em><Star size={11} fill="currentColor" /> {item.rating}</em>
        </div>
        <h4>{item.name}</h4>
        <p>{item.desc}</p>
        {design.features.nutrition && item.macros && (
          <div className="fds-macros">{item.macros}</div>
        )}
        <div className="fds-prod-foot">
          <strong className="fds-price">{formatINR(item.price)}</strong>
          <div className="fds-prod-btns">
            <button type="button" className="fds-btn-ghost" onClick={() => openDetail(item)}>
              {design.features.pizzaCustom || design.features.burgerCustom || design.features.spice ? 'Customize' : 'Details'}
            </button>
            <button
              type="button"
              className="fds-btn-pri"
              onClick={() => addToCart(item, item.price, 1, design.features.spice ? `${defaultSpice} spice` : 'Regular')}
            >
              <Plus size={13} /> Add
            </button>
          </div>
        </div>
      </div>
    </article>
    )
  }

  const renderHomeHero = () => {
    const heroImg = design.products[0]
    const sideImg = design.products[1]
    if (design.heroStyle === 'fullbleed') {
      return (
        <section className="fds-hero fds-hero-fullbleed">
          <img src={getCafePhotoUrl(heroImg.image, 1280, 84)} alt={heroImg.name} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="fds-hero-scrim" />
          <div className="fds-hero-inner">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fds-hero-actions">
              <button type="button" className="fds-btn-pri lg" onClick={() => goToMode('menu')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fds-btn-outline light lg" onClick={() => goToMode('highlights')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }
    if (design.heroStyle === 'typography') {
      return (
        <section className="fds-hero fds-hero-typo">
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <div className="fds-typo-row">
            <p>{design.hero.subcopy}</p>
            <div className="fds-hero-actions">
              <button type="button" className="fds-btn-pri lg" onClick={() => goToMode('offers')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fds-btn-outline lg" onClick={() => goToMode('menu')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fds-typo-gallery">
            {design.products.slice(0, 3).map((p, i) => (
              <div key={p.id} className="fds-typo-tile" onClick={() => openPhoto(i)}>
                <img src={getCafePhotoUrl(p.image, 620, 80)} alt={p.name} onError={e => handleCafeImageError(e, p.name)} />
                <span>{p.name} · {formatINR(p.price)}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }
    if (design.heroStyle === 'marketplace') {
      return (
        <section className="fds-hero fds-hero-mkt">
          <div className="fds-hero-text">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fds-hero-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search biryani, pizza, burgers or restaurants..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && goToMode('menu')}
              />
              <button type="button" onClick={() => goToMode('menu')}>Search</button>
            </div>
            <div className="fds-mkt-pills">
              {design.categories.slice(1).map(c => (
                <button key={c} type="button" onClick={() => { setMenuCat(c); goToMode('menu') }}>{c}</button>
              ))}
            </div>
          </div>
          <div className="fds-mkt-cards">
            {(design.restaurants || []).slice(0, 3).map(r => (
              <button key={r.id} type="button" className="fds-mkt-card" onClick={() => goToMode('restaurants')}>
                <img src={getCafePhotoUrl(r.image, 360, 78)} alt={r.name} onError={e => handleCafeImageError(e, r.name)} />
                <div>
                  <strong>{r.name}</strong>
                  <span>{r.cuisine} · ★ {r.rating} · {r.eta}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )
    }
    if (design.heroStyle === 'asymmetric') {
      return (
        <section className="fds-hero fds-hero-asym">
          <div className="fds-hero-text">
            <small>{design.hero.eyebrow}</small>
            <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
            <p>{design.hero.subcopy}</p>
            <div className="fds-hero-actions">
              <button type="button" className="fds-btn-pri lg" onClick={() => goToMode(design.features.thaliBuilder ? 'thali' : 'menu')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="fds-btn-outline lg" onClick={() => goToMode('menu')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="fds-asym-grid">
            <div className="fds-asym-main" onClick={() => openPhoto(0)}>
              <img src={getCafePhotoUrl(heroImg.image, 840, 82)} alt={heroImg.name} onError={e => handleCafeImageError(e, heroImg.name)} />
              <span className="fds-asym-cap">{heroImg.name} · {formatINR(heroImg.price)}</span>
            </div>
            <div className="fds-asym-sub" onClick={() => openPhoto(1)}>
              <img src={getCafePhotoUrl(sideImg.image, 560, 80)} alt={sideImg.name} onError={e => handleCafeImageError(e, sideImg.name)} />
              <span className="fds-asym-cap">{formatINR(sideImg.price)}</span>
            </div>
          </div>
        </section>
      )
    }
    return (
      <section className={`fds-hero ${design.heroStyle === 'minimal' ? 'fds-hero-min' : 'fds-hero-split'}`}>
        <div className="fds-hero-text">
          <small>{design.hero.eyebrow}</small>
          <h1>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</h1>
          <p>{design.hero.subcopy}</p>
          <div className="fds-hero-actions">
            <button type="button" className="fds-btn-pri lg" onClick={() => goToMode('menu')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="fds-btn-outline lg" onClick={() => goToMode(design.features.cakeEnquiry ? 'cake-enquiry' : 'highlights')}>{design.hero.ctaSecondary}</button>
          </div>
          <div className="fds-hero-stats">
            <div><strong>{design.deliveryEta}</strong><span>Avg delivery</span></div>
            <div><strong>★ {design.rating}</strong><span>Guest rating</span></div>
            <div><strong>{design.couponCode}</strong><span>{design.couponLabel}</span></div>
          </div>
        </div>
        <div className="fds-hero-photo" onClick={() => openPhoto(0)}>
          <img src={getCafePhotoUrl(heroImg.image, 900, 84)} alt={heroImg.name} onError={e => handleCafeImageError(e, heroImg.name)} />
          <div className="fds-hero-float">
            <span>{heroImg.badge || 'Signature'}</span>
            <strong>{heroImg.name}</strong>
            <em>{formatINR(heroImg.price)}</em>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="cwv-backdrop" role="dialog" aria-modal="true" aria-label={`${design.name} website preview`}>
      <div className={`cwv-shell`} ref={shellRef}>
        {/* Presentation Viewer Topbar */}
        <header className="cwv-topbar">
          <div className="cwv-identity">
            <span className="cwv-num">{design.number}</span>
            <div>
              <strong>{design.name}</strong>
              <span>{design.designCategory} · {design.brand}</span>
            </div>
          </div>

          <div className="cwv-page-status">
            <span className="cwv-page-name">{page.name}</span>
            <span className="cwv-counter">{pageIdx + 1} / {design.pages.length}</span>
          </div>

          <div className="cwv-actions">
            <button type="button" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <span className="cwv-zoom-readout">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(z => Math.min(1.25, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={14} /></button>
            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button type="button" className="cwv-close" onClick={onClose} aria-label="Close website preview"><X size={16} /></button>
          </div>
        </header>

        {/* Main Stage */}
        <div className="cwv-stage">
          <button
            type="button"
            className="cwv-side-arrow cwv-side-prev"
            onClick={() => setPageIdx(i => (i - 1 + design.pages.length) % design.pages.length)}
            aria-label="Previous page"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="cwv-viewport" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
            <div className="cwv-browser-chrome">
              <div className="cwv-dots"><i /><i /><i /></div>
              <div className="cwv-url-pill">https://{design.domain}/{page.id === 'home' ? '' : page.id}</div>
              <span className="cwv-demo-tag">Frontend Demo</span>
            </div>

            <div className={`cwv-page-scroll fds-site fds-theme-${design.palette}`} ref={scrollRef}>
              {/* Inside Simulated Website Header */}
              <nav className="fds-nav">
                <button type="button" className="fds-logo" onClick={() => goToMode('home')}>
                  <Utensils size={16} /> <span>{design.brand}</span>
                </button>

                <label className="fds-loc-select" aria-label="Select delivery location">
                  <MapPin size={13} />
                  <select value={location} onChange={e => { setLocation(e.target.value); showToast(`Delivering to ${e.target.value}`) }}>
                    {deliveryLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </label>

                <div className={`fds-nav-links ${mobileNavOpen ? 'open' : ''}`}>
                  {design.pages.slice(0, 6).map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      className={i === pageIdx ? 'active' : ''}
                      onClick={() => setPageIdx(i)}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>

                <div className="fds-nav-right">
                  <button type="button" className="fds-cart-btn" onClick={() => goToMode('cart')}>
                    <ShoppingBag size={14} /> <span>{cartCount}</span> <em>{formatINR(grandTotal)}</em>
                  </button>
                  <button type="button" className="fds-burger-btn" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle mobile navigation">
                    <Menu size={18} />
                  </button>
                </div>
              </nav>

              {/* Simulated Page Content */}
              <main className="fds-main">
                {page.mode === 'home' && (
                  <>
                    {renderHomeHero()}

                    <section className="fds-section">
                      <div className="fds-sec-head">
                        <div>
                          <small>POPULAR RIGHT NOW</small>
                          <h2>Dishes made to travel hot</h2>
                        </div>
                        <button type="button" className="fds-link-btn" onClick={() => goToMode('menu')}>View Full Menu →</button>
                      </div>
                      <div className="fds-grid-3">
                        {design.products.slice(0, 3).map((item, i) => renderProductCard(item, i))}
                      </div>
                    </section>

                    <section className="fds-strip-offer">
                      <div>
                        <small>LIMITED DEMO OFFER</small>
                        <h3>{design.offers[0]?.title}</h3>
                        <p>{design.offers[0]?.desc}</p>
                      </div>
                      <div className="fds-strip-actions">
                        <button type="button" className="fds-btn-pri" onClick={() => { applyCoupon(design.couponCode); goToMode('cart') }}>
                          Apply {design.couponCode}
                        </button>
                        <button type="button" className="fds-btn-outline" onClick={() => goToMode('tracking')}>
                          Track Sample Order
                        </button>
                      </div>
                    </section>
                  </>
                )}

                {page.mode === 'restaurants' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>LOCAL MARKETPLACE</small>
                        <h2>Partner Restaurants Near {location.split(',')[0]}</h2>
                      </div>
                      <div className="fds-search-inline">
                        <Search size={14} />
                        <input
                          type="text"
                          placeholder="Search restaurants..."
                          value={restaurantSearch}
                          onChange={e => setRestaurantSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="fds-pills">
                      {restaurantCuisines.map(c => (
                        <button key={c} type="button" className={restaurantCuisine === c ? 'active' : ''} onClick={() => setRestaurantCuisine(c)}>
                          {c}
                        </button>
                      ))}
                    </div>
                    <div className="fds-grid-2">
                      {filteredRestaurants.map(r => (
                        <article key={r.id} className="fds-rest-card">
                          <img src={getCafePhotoUrl(r.image, 680, 80)} alt={r.name} onError={e => handleCafeImageError(e, r.name)} />
                          <div className="fds-rest-body">
                            <div className="fds-prod-meta">
                              <span>{r.cuisine}</span>
                              <em><Star size={11} fill="currentColor" /> {r.rating}</em>
                            </div>
                            <h3>{r.name}</h3>
                            <p>Delivery in {r.eta} · Min order {formatINR(r.minOrder)}</p>
                            <button type="button" className="fds-btn-pri" onClick={() => { setMenuCat(r.cuisine); goToMode('menu') }}>
                              Browse Menu →
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'menu' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>ORDER ONLINE · INR PRICES</small>
                        <h2>{page.name}</h2>
                      </div>
                      <div className="fds-search-inline">
                        <Search size={14} />
                        <input
                          type="text"
                          placeholder="Search dishes, bowls, flavors..."
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="fds-toolbar">
                      <div className="fds-pills">
                        {design.categories.map(cat => (
                          <button key={cat} type="button" className={menuCat === cat ? 'active' : ''} onClick={() => setMenuCat(cat)}>
                            {cat}
                          </button>
                        ))}
                      </div>
                      {design.features.spice && (
                        <div className="fds-spice-pick">
                          <Flame size={13} />
                          <span>Spice:</span>
                          {SPICE_LEVELS.map(sp => (
                            <button key={sp} type="button" className={defaultSpice === sp ? 'active' : ''} onClick={() => setDefaultSpice(sp)}>
                              {sp}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {filteredProducts.length === 0 ? (
                      <div className="fds-empty">No dishes matched &ldquo;{searchQuery}&rdquo;. Try clearing your search filter.</div>
                    ) : (
                      <div className="fds-grid-3">
                        {filteredProducts.map(item => renderProductCard(item, design.products.indexOf(item)))}
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'thali' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>REGIONAL CUSTOMIZER</small>
                        <h2>Build Your Royal Indian Thali</h2>
                      </div>
                      <strong className="fds-thali-total">{formatINR(thaliPrice)}</strong>
                    </div>
                    <div className="fds-builder-grid">
                      <div className="fds-builder-cols">
                        {Object.entries(THALI_OPTIONS).map(([group, opts]) => (
                          <div key={group} className="fds-builder-group">
                            <h4>{group === 'base' ? '1. Rice Base' : group === 'main' ? '2. Signature Curry' : group === 'bread' ? '3. Tandoor Bread' : '4. Accompaniment'}</h4>
                            <div className="fds-opt-list">
                              {opts.map(opt => (
                                <button
                                  key={opt.label}
                                  type="button"
                                  className={thali[group].label === opt.label ? 'active' : ''}
                                  onClick={() => setThali(t => ({ ...t, [group]: opt }))}
                                >
                                  <span>{opt.label}</span>
                                  <em>{opt.delta === 0 ? 'Included' : `+${formatINR(opt.delta)}`}</em>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                        <div className="fds-builder-group">
                          <h4>5. Spice Preference</h4>
                          <div className="fds-pills">
                            {SPICE_LEVELS.map(sp => (
                              <button key={sp} type="button" className={thali.spice === sp ? 'active' : ''} onClick={() => setThali(t => ({ ...t, spice: sp }))}>
                                {sp}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <aside className="fds-builder-summary">
                        <img src={getCafePhotoUrl(design.products[0].image, 620, 80)} alt="Custom Indian Thali" onError={e => handleCafeImageError(e, 'Custom Thali')} />
                        <h3>Your Custom Thali</h3>
                        <ul>
                          <li><span>Base</span><strong>{thali.base.label}</strong></li>
                          <li><span>Main</span><strong>{thali.main.label}</strong></li>
                          <li><span>Bread</span><strong>{thali.bread.label}</strong></li>
                          <li><span>Side</span><strong>{thali.side.label}</strong></li>
                          <li><span>Spice</span><strong>{thali.spice}</strong></li>
                        </ul>
                        <div className="fds-sum-row"><span>Total</span><strong>{formatINR(thaliPrice)}</strong></div>
                        <button
                          type="button"
                          className="fds-btn-pri full"
                          onClick={() => addToCart(
                            { id: `thali-${thali.main.label}`, name: `Custom Thali (${thali.main.label})`, image: design.products[0].image },
                            thaliPrice,
                            1,
                            `${thali.base.label} · ${thali.bread.label} · ${thali.spice}`
                          )}
                        >
                          Add Custom Thali to Cart
                        </button>
                      </aside>
                    </div>
                  </section>
                )}

                {page.mode === 'cake-enquiry' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>BESPOKE DESSERT STUDIO</small>
                        <h2>Custom Celebration Cake Enquiry</h2>
                      </div>
                    </div>
                    <div className="fds-two-col">
                      <form className="fds-form-card" onSubmit={handleCakeSubmit}>
                        <label>Your Name<input required value={cakeForm.name} onChange={e => setCakeForm({ ...cakeForm, name: e.target.value })} placeholder="Aditi Sharma" /></label>
                        <div className="fds-form-row">
                          <label>Occasion
                            <select value={cakeForm.occasion} onChange={e => setCakeForm({ ...cakeForm, occasion: e.target.value })}>
                              <option>Birthday</option><option>Anniversary</option><option>Wedding</option><option>Corporate</option>
                            </select>
                          </label>
                          <label>Flavour
                            <select value={cakeForm.flavour} onChange={e => setCakeForm({ ...cakeForm, flavour: e.target.value })}>
                              <option>Belgian Chocolate</option><option>Salted Caramel</option><option>Fresh Berry Vanilla</option><option>Red Velvet</option>
                            </select>
                          </label>
                        </div>
                        <div className="fds-form-row">
                          <label>Servings
                            <select value={cakeForm.servings} onChange={e => setCakeForm({ ...cakeForm, servings: e.target.value })}>
                              <option>6–8 guests</option><option>10–12 guests</option><option>20–25 guests</option><option>40+ guests</option>
                            </select>
                          </label>
                          <label>Delivery Date<input type="date" required value={cakeForm.date} onChange={e => setCakeForm({ ...cakeForm, date: e.target.value })} /></label>
                        </div>
                        <label>Design Notes<textarea rows={3} value={cakeForm.notes} onChange={e => setCakeForm({ ...cakeForm, notes: e.target.value })} placeholder="Message on cake, colour palette, dietary needs..." /></label>
                        <button type="submit" className="fds-btn-pri full">Submit Cake Enquiry (Demo)</button>
                        {cakeConfirm && (
                          <div className="fds-confirm-note">
                            <Check size={15} /> Frontend demo enquiry logged — Reference <strong>{cakeConfirm}</strong>. No real order placed.
                          </div>
                        )}
                      </form>
                      <div className="fds-info-panel">
                        <img src={getCafePhotoUrl(design.products[0].image, 700, 80)} alt="Custom cake" onError={e => handleCafeImageError(e, 'Custom Cake')} />
                        <h3>Same-Day & Custom Tiers</h3>
                        <p>Chilled pastry vans deliver across the city with temperature monitoring and personalized handwritten notes.</p>
                        <small>Sample starting price: {formatINR(1299)} / kg</small>
                      </div>
                    </div>
                  </section>
                )}

                {page.mode === 'highlights' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>MOST ORDERED</small>
                        <h2>{page.name}</h2>
                      </div>
                      <button type="button" className="fds-link-btn" onClick={() => goToMode('menu')}>Full Menu →</button>
                    </div>
                    <div className="fds-grid-3">
                      {[...design.products].sort((a, b) => b.rating - a.rating).map((item, i) => renderProductCard(item, i))}
                    </div>
                  </section>
                )}

                {page.mode === 'experience' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>HOW IT WORKS</small>
                        <h2>{page.name}</h2>
                      </div>
                    </div>
                    <div className="fds-grid-3">
                      {design.experienceItems.map((ex, i) => (
                        <article key={ex.title} className="fds-exp-card">
                          <span className="fds-exp-num">0{i + 1}</span>
                          <h3>{ex.title}</h3>
                          <p>{ex.detail}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'offers' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>SAVINGS & DEMO PLANS</small>
                        <h2>{page.name}</h2>
                      </div>
                    </div>
                    <div className="fds-grid-2">
                      {design.offers.map(off => (
                        <article key={off.title} className="fds-offer-card">
                          <div className="fds-offer-top">
                            <span>{off.valid}</span>
                            <button type="button" className="fds-copy-btn" onClick={() => handleCopyCode(off.code)}>
                              <Copy size={12} /> {off.code}
                            </button>
                          </div>
                          <h3>{off.title}</h3>
                          <p>{off.desc}</p>
                          <button type="button" className="fds-btn-pri" onClick={() => { applyCoupon(off.code); goToMode('cart') }}>
                            Apply in Demo Cart
                          </button>
                        </article>
                      ))}
                    </div>
                    <p className="fds-demo-disclaimer">Note: Coupons, combo packs, and weekly subscriptions shown here are frontend demonstrations only.</p>
                  </section>
                )}

                {page.mode === 'about' && (
                  <section className="fds-section">
                    <div className="fds-two-col">
                      <div>
                        <small className="fds-eyebrow">OUR STORY</small>
                        <h2 className="fds-h2-lg">{design.about.title}</h2>
                        <p className="fds-lead">{design.about.body}</p>
                        <ul className="fds-check-list">
                          {design.about.highlights.map(h => <li key={h}><Check size={15} /> {h}</li>)}
                        </ul>
                      </div>
                      <div className="fds-about-img">
                        <img src={getCafePhotoUrl(design.products[2]?.image || design.products[0].image, 800, 82)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
                      </div>
                    </div>
                  </section>
                )}

                {page.mode === 'reviews' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>VERIFIED DINERS</small>
                        <h2>What customers say</h2>
                      </div>
                      <span className="fds-rating-big">★ {design.rating} / 5.0</span>
                    </div>
                    <div className="fds-grid-3">
                      {design.reviews.map(rv => (
                        <article key={rv.author} className="fds-rev-card">
                          <div className="fds-stars">{'★★★★★'}</div>
                          <p>&ldquo;{rv.quote}&rdquo;</p>
                          <strong>{rv.author}</strong>
                          <span>{rv.role}</span>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {page.mode === 'cart' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>FRONTEND ORDERING DEMO</small>
                        <h2>Your Cart & Checkout</h2>
                      </div>
                      <span className="fds-demo-badge"><ShieldCheck size={13} /> Demo only — no real payment</span>
                    </div>

                    {orderConfirmed ? (
                      <div className="fds-order-done">
                        <div className="fds-done-icon"><Check size={28} /></div>
                        <small>ORDER CONFIRMED (FRONTEND DEMO)</small>
                        <h3>Thank you! Demo Order #{orderConfirmed.id}</h3>
                        <p>Estimated sample delivery to <strong>{orderConfirmed.address}</strong> in {orderConfirmed.eta} via {orderConfirmed.payment}.</p>
                        <div className="fds-done-items">
                          {orderConfirmed.items.map(it => (
                            <div key={it.key}>
                              <span>{it.qty} × {it.name} ({it.meta})</span>
                              <strong>{formatINR(it.unitPrice * it.qty)}</strong>
                            </div>
                          ))}
                          <div className="total">
                            <span>Total Paid (Demo)</span>
                            <strong>{formatINR(orderConfirmed.total)}</strong>
                          </div>
                        </div>
                        <div className="fds-hero-actions">
                          <button type="button" className="fds-btn-pri" onClick={() => goToMode('tracking')}>
                            <Truck size={14} /> Open Live Tracking Demo
                          </button>
                          <button type="button" className="fds-btn-outline" onClick={() => { setOrderConfirmed(null); setCart([]) }}>
                            Start New Demo Order
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="fds-cart-grid">
                        {/* Cart Items + Summary */}
                        <div className="fds-cart-col">
                          {cart.length === 0 ? (
                            <div className="fds-empty">
                              Your basket is empty.
                              <button type="button" className="fds-btn-pri" onClick={() => goToMode('menu')}>Browse Menu</button>
                            </div>
                          ) : (
                            cart.map(c => (
                              <div key={c.key} className="fds-cart-item">
                                <img src={getCafePhotoUrl(c.image, 220, 76)} alt={c.name} onError={e => handleCafeImageError(e, c.name)} />
                                <div className="fds-cart-info">
                                  <strong>{c.name}</strong>
                                  <small>{c.meta}</small>
                                  <em>{formatINR(c.unitPrice)} each</em>
                                </div>
                                <div className="fds-qty-ctrl">
                                  <button type="button" onClick={() => updateCartQty(c.key, -1)} aria-label="Decrease"><Minus size={12} /></button>
                                  <span>{c.qty}</span>
                                  <button type="button" onClick={() => updateCartQty(c.key, 1)} aria-label="Increase"><Plus size={12} /></button>
                                </div>
                                <strong className="fds-line-total">{formatINR(c.unitPrice * c.qty)}</strong>
                                <button type="button" className="fds-trash" onClick={() => removeFromCart(c.key)} aria-label="Remove item"><Trash2 size={14} /></button>
                              </div>
                            ))
                          )}

                          <div className="fds-coupon-box">
                            <input
                              type="text"
                              placeholder={`Coupon code (try ${design.couponCode})`}
                              value={couponInput}
                              onChange={e => setCouponInput(e.target.value)}
                            />
                            <button type="button" onClick={() => applyCoupon()}>Apply</button>
                          </div>

                          <div className="fds-totals">
                            <div><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                            <div><span>Delivery Fee {subtotal >= 499 ? '(Free over ₹499)' : ''}</span><strong>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</strong></div>
                            {discount > 0 && <div className="disc"><span>Coupon ({appliedCoupon})</span><strong>−{formatINR(discount)}</strong></div>}
                            <div className="grand"><span>Total Payable (Demo)</span><strong>{formatINR(grandTotal)}</strong></div>
                          </div>
                        </div>

                        {/* Checkout Form */}
                        <form className="fds-form-card" onSubmit={handleCheckout}>
                          <h3><CreditCard size={16} /> Delivery Checkout (Demo)</h3>
                          <label>Full Name<input required value={checkoutForm.name} onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })} placeholder="Rohan Kulkarni" /></label>
                          <label>Phone Number<input required value={checkoutForm.phone} onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
                          <label>Delivery Address<textarea required rows={2} value={checkoutForm.address} onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })} placeholder={`Flat / Building near ${location}`} /></label>
                          <label>Delivery Instructions<input value={checkoutForm.instructions} onChange={e => setCheckoutForm({ ...checkoutForm, instructions: e.target.value })} placeholder="Ring bell once / Leave at gate" /></label>
                          <label>Payment Method (Demo Only)
                            <select value={checkoutForm.payment} onChange={e => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}>
                              <option>UPI (Demo)</option><option>Card (Demo)</option><option>Cash on Delivery (Demo)</option>
                            </select>
                          </label>
                          <button type="submit" className="fds-btn-pri full" disabled={cart.length === 0}>
                            Place Demo Order · {formatINR(grandTotal)}
                          </button>
                          <small className="fds-form-note">No real order or payment is processed.</small>
                        </form>
                      </div>
                    )}
                  </section>
                )}

                {page.mode === 'tracking' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>LIVE DISPATCH DEMONSTRATION</small>
                        <h2>Order Tracking #{orderConfirmed?.id || 'FD-4821'}</h2>
                      </div>
                      <span className="fds-demo-badge"><Package size={13} /> Click any stage to preview</span>
                    </div>

                    <div className="fds-track-card">
                      <div className="fds-track-steps">
                        {TRACK_STEPS.map((st, i) => (
                          <button
                            key={st.key}
                            type="button"
                            className={`fds-track-step ${i <= trackStep ? 'done' : ''} ${i === trackStep ? 'current' : ''}`}
                            onClick={() => setTrackStep(i)}
                          >
                            <span className="fds-step-dot">{i < trackStep ? <Check size={13} /> : i + 1}</span>
                            <strong>{st.label}</strong>
                            <small>{st.eta}</small>
                          </button>
                        ))}
                      </div>
                      <div className="fds-track-detail">
                        <div>
                          <small>CURRENT STATUS</small>
                          <h3>{TRACK_STEPS[trackStep].label}</h3>
                          <p>{TRACK_STEPS[trackStep].note} — Destination: {orderConfirmed?.address || location}</p>
                        </div>
                        <button
                          type="button"
                          className="fds-btn-pri"
                          onClick={() => setTrackStep(s => (s + 1) % TRACK_STEPS.length)}
                        >
                          Simulate Next Stage →
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {page.mode === 'contact' && (
                  <section className="fds-section">
                    <div className="fds-sec-head">
                      <div>
                        <small>SUPPORT & HUBS</small>
                        <h2>Contact {design.brand}</h2>
                      </div>
                    </div>
                    <div className="fds-two-col">
                      <div className="fds-info-panel">
                        <h3>Kitchen & Helpdesk</h3>
                        <p><strong>Address:</strong> {design.contact.address}</p>
                        <p><strong>Hours:</strong> {design.contact.hours}</p>
                        <p><strong>Phone:</strong> {design.contact.phone}</p>
                        <p><strong>Email:</strong> {design.contact.email}</p>
                        <p><strong>Service Zone:</strong> {location}</p>
                      </div>
                      <form className="fds-form-card" onSubmit={handleContactSubmit}>
                        <label>Name<input required value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Your name" /></label>
                        <label>Email<input type="email" required value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} placeholder="you@example.com" /></label>
                        <label>Message<textarea required rows={3} value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Ask about orders, allergies, or catering..." /></label>
                        <button type="submit" className="fds-btn-pri full">Send Message (Demo)</button>
                        {contactSent && <div className="fds-confirm-note"><Check size={14} /> Demo message captured.</div>}
                      </form>
                    </div>
                  </section>
                )}
              </main>

              {/* Simulated Website Footer */}
              <footer className="fds-footer">
                <div>
                  <strong>{design.brand}</strong>
                  <p>{design.tagline}</p>
                </div>
                <div>
                  <span>{design.contact.hours}</span>
                  <span>Free delivery above ₹499 · All prices in INR (₹)</span>
                </div>
              </footer>

              {/* Product Details & Customizer Modal */}
              {detailItem && (
                <div className="cw-customizer-backdrop" onClick={() => setDetailItem(null)}>
                  <div className="cw-customizer fds-cust-modal" onClick={e => e.stopPropagation()}>
                    <button type="button" className="cw-cust-close" onClick={() => setDetailItem(null)} aria-label="Close"><X size={16} /></button>
                    <div className="fds-cust-head">
                      <img src={getCafePhotoUrl(detailItem.image, 420, 80)} alt={detailItem.name} onError={e => handleCafeImageError(e, detailItem.name)} />
                      <div>
                        <small>{detailItem.category} · {detailItem.eta}</small>
                        <h3>{detailItem.name}</h3>
                        <p>{detailItem.desc}</p>
                        {design.features.nutrition && detailItem.macros && <span className="fds-macros">{detailItem.macros}</span>}
                      </div>
                    </div>

                    <div className="fds-cust-group">
                      <label>Size</label>
                      <div className="fds-pills">
                        {['Regular', 'Large'].map(sz => (
                          <button key={sz} type="button" className={custSize === sz ? 'active' : ''} onClick={() => setCustSize(sz)}>
                            {sz} {sz === 'Large' ? `(+${formatINR(Math.round(detailItem.price * 0.35))})` : ''}
                          </button>
                        ))}
                      </div>
                    </div>

                    {design.features.pizzaCustom && (
                      <>
                        <div className="fds-cust-group">
                          <label>Crust Style</label>
                          <div className="fds-pills">
                            {PIZZA_CRUSTS.map(cr => (
                              <button key={cr.label} type="button" className={custCrust.label === cr.label ? 'active' : ''} onClick={() => setCustCrust(cr)}>
                                {cr.label} {cr.delta ? `+${formatINR(cr.delta)}` : ''}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="fds-cust-group">
                          <label>Extra Toppings</label>
                          <div className="fds-pills">
                            {PIZZA_TOPPINGS.map(tp => (
                              <button key={tp.label} type="button" className={custToppings.some(x => x.label === tp.label) ? 'active' : ''} onClick={() => toggleArr(custToppings, setCustToppings, tp)}>
                                {tp.label} +{formatINR(tp.delta)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {design.features.burgerCustom && (
                      <>
                        <div className="fds-cust-group">
                          <label>Patty Choice</label>
                          <div className="fds-pills">
                            {BURGER_PATTIES.map(pt => (
                              <button key={pt.label} type="button" className={custPatty.label === pt.label ? 'active' : ''} onClick={() => setCustPatty(pt)}>
                                {pt.label} {pt.delta ? `+${formatINR(pt.delta)}` : ''}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="fds-cust-group">
                          <label>Add-ons & Combos</label>
                          <div className="fds-pills">
                            {BURGER_ADDONS.map(ad => (
                              <button key={ad.label} type="button" className={custAddons.some(x => x.label === ad.label) ? 'active' : ''} onClick={() => toggleArr(custAddons, setCustAddons, ad)}>
                                {ad.label} +{formatINR(ad.delta)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {design.features.spice && (
                      <div className="fds-cust-group">
                        <label>Spice Level</label>
                        <div className="fds-pills">
                          {SPICE_LEVELS.map(sp => (
                            <button key={sp} type="button" className={custSpice === sp ? 'active' : ''} onClick={() => setCustSpice(sp)}>{sp}</button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="fds-cust-foot">
                      <div className="fds-qty-ctrl lg">
                        <button type="button" onClick={() => setCustQty(q => Math.max(1, q - 1))}><Minus size={14} /></button>
                        <span>{custQty}</span>
                        <button type="button" onClick={() => setCustQty(q => q + 1)}><Plus size={14} /></button>
                      </div>
                      <button
                        type="button"
                        className="fds-btn-pri lg"
                        onClick={() => {
                          const parts = [custSize]
                          if (design.features.pizzaCustom) parts.push(custCrust.label, ...custToppings.map(t => t.label))
                          if (design.features.burgerCustom) parts.push(custPatty.label, ...custAddons.map(a => a.label))
                          if (design.features.spice) parts.push(`${custSpice} spice`)
                          addToCart(detailItem, detailUnitPrice, custQty, parts.join(' · '))
                          setDetailItem(null)
                        }}
                      >
                        Add to Cart · {formatINR(detailUnitPrice * custQty)}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            className="cwv-side-arrow cwv-side-next"
            onClick={() => setPageIdx(i => (i + 1) % design.pages.length)}
            aria-label="Next page"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Bottom Page Thumbnails Strip */}
        <footer className="cwv-thumbs-bar">
          <div className="cwv-thumbs">
            {design.pages.map((pg, i) => (
              <button
                key={pg.id}
                type="button"
                className={`cwv-thumb ${i === pageIdx ? 'active' : ''}`}
                onClick={() => setPageIdx(i)}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                <b>{pg.name}</b>
              </button>
            ))}
          </div>
        </footer>

        {toast && <div className="cw-toast">{toast}</div>}
      </div>
    </div>
  )
}
