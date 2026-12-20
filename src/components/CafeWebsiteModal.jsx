import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Cake, Calendar, Check, Clock, Coffee, Copy, Expand,
  Flame, Instagram, Mail, MapPin, Minus, Phone, Plus, ShoppingBag,
  Snowflake, Sparkles, Star, Trash2, Users, X,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { beverageOptions } from '../data/cafeDesigns.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/CafeThemes.css'

const sectionNav = [
  ['home', 'Home'],
  ['about', 'About'],
  ['menu', 'Coffee'],
  ['bakery', 'Bakery'],
  ['signature', 'Signature'],
  ['gallery', 'Gallery'],
  ['baristas', 'Baristas'],
  ['story', 'Story'],
  ['offers', 'Offers'],
  ['order', 'Order'],
  ['reserve', 'Reserve'],
  ['contact', 'Contact'],
]

const menuFilterTabs = ['All', 'Espresso', 'Pour Over', 'Cold & Iced', 'Signature', 'Tea & Matcha']

export default function CafeWebsiteModal({ design, initialSection = 'home', onClose, onOpenLightbox }) {
  const scrollRef = useRef(null)
  const savedWindowScroll = useRef(0)

  const [activeSection, setActiveSection] = useState(initialSection)
  const [menuFilter, setMenuFilter] = useState('All')
  const [customizing, setCustomizing] = useState(null)
  const [customSize, setCustomSize] = useState('regular')
  const [customTemp, setCustomTemp] = useState('Hot')
  const [customMilk, setCustomMilk] = useState('whole')
  const [customExtras, setCustomExtras] = useState([])
  const [cart, setCart] = useState([])
  const [orderMode, setOrderMode] = useState('takeaway')
  const [pickupTime, setPickupTime] = useState('In 15 mins')
  const [orderConfirmed, setOrderConfirmed] = useState(null)
  const [copiedCode, setCopiedCode] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  // Table Reservation state
  const [bookingForm, setBookingForm] = useState({
    name: '',
    phone: '',
    date: '2026-12-22',
    time: '10:30 AM',
    guests: '2 Guests',
    seating: 'Window Table',
  })
  const [bookingConfirmed, setBookingConfirmed] = useState(null)

  // Custom Cake / Catering Enquiry state
  const [cakeForm, setCakeForm] = useState({
    name: '',
    occasion: 'Birthday',
    flavor: 'Vanilla Berry',
    servings: '8–12 Guests',
    date: '2026-12-28',
    notes: '',
  })
  const [cakeConfirmed, setCakeConfirmed] = useState(null)

  const showToast = msg => {
    setToast(msg)
    window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200)
  }

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), [])

  // Lock background scroll and restore exact position on close
  useEffect(() => {
    savedWindowScroll.current = window.scrollY
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = prevOverflow
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedWindowScroll.current, behavior: 'instant' })
      })
    }
  }, [])

  // Jump to initial section if opened from a specific page pill
  useEffect(() => {
    if (initialSection && initialSection !== 'home') {
      const target = scrollRef.current?.querySelector(`[data-cafe-section="${initialSection}"]`)
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      }
    }
  }, [initialSection])

  // Escape closes the modal (only when no lightbox dialog is mounted on top)
  useEffect(() => {
    const onKeyDown = event => {
      if (event.key !== 'Escape') return
      if (document.querySelector('.cafe-lightbox')) return
      onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const jumpTo = sectionId => {
    setActiveSection(sectionId)
    const target = scrollRef.current?.querySelector(`[data-cafe-section="${sectionId}"]`)
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const filteredMenu = useMemo(() => {
    if (menuFilter === 'All') return design.menu
    return design.menu.filter(item => item.category === menuFilter)
  }, [design.menu, menuFilter])

  const openCustomizer = item => {
    setCustomizing(item)
    setCustomSize('regular')
    setCustomTemp(item.category === 'Cold & Iced' ? 'Iced' : 'Hot')
    setCustomMilk(item.category === 'Pour Over' ? 'black' : 'whole')
    setCustomExtras([])
  }

  const toggleExtra = extraId => {
    setCustomExtras(prev =>
      prev.includes(extraId) ? prev.filter(id => id !== extraId) : [...prev, extraId]
    )
  }

  const customUnitPrice = useMemo(() => {
    if (!customizing) return 0
    const sizeDelta = beverageOptions.sizes.find(s => s.id === customSize)?.delta || 0
    const milkDelta = beverageOptions.milks.find(m => m.id === customMilk)?.delta || 0
    const extraDelta = customExtras.reduce((sum, id) => {
      return sum + (beverageOptions.extras.find(e => e.id === id)?.delta || 0)
    }, 0)
    return Math.max(2, +(customizing.price + sizeDelta + milkDelta + extraDelta).toFixed(2))
  }, [customExtras, customMilk, customSize, customizing])

  const addToCart = entry => {
    setOrderConfirmed(null)
    setCart(prev => {
      const existing = prev.find(i => i.key === entry.key)
      if (existing) {
        return prev.map(i => (i.key === entry.key ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, { ...entry, qty: 1 }]
    })
    showToast(`Added ${entry.name} to order`)
  }

  const confirmCustomDrink = () => {
    if (!customizing) return
    const sizeObj = beverageOptions.sizes.find(s => s.id === customSize)
    const milkObj = beverageOptions.milks.find(m => m.id === customMilk)
    const extraLabels = customExtras
      .map(id => beverageOptions.extras.find(e => e.id === id)?.label)
      .filter(Boolean)
    const summary = [
      customTemp,
      sizeObj?.label.split(' ')[0],
      milkObj?.label,
      ...extraLabels,
    ].join(' · ')
    addToCart({
      key: `${customizing.id}-${customTemp}-${customSize}-${customMilk}-${customExtras.sort().join(',')}`,
      name: customizing.name,
      price: customUnitPrice,
      options: summary,
      type: 'Drink',
    })
    setCustomizing(null)
  }

  const updateQty = (key, delta) => {
    setCart(prev =>
      prev
        .map(item => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter(item => item.qty > 0)
    )
  }

  const removeItem = key => setCart(prev => prev.filter(item => item.key !== key))

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const tax = +(subtotal * 0.08).toFixed(2)
  const total = +(subtotal + tax).toFixed(2)

  const handlePlaceOrder = () => {
    if (!cart.length) return
    const id = `${design.number}-${Math.floor(1000 + Math.random() * 9000)}`
    setOrderConfirmed({ id, mode: orderMode, pickupTime, total, count: cartCount })
    setCart([])
    showToast('Order placed! Confirmation ready.')
  }

  const handleBookingSubmit = e => {
    e.preventDefault()
    const code = `TBL-${Math.floor(1000 + Math.random() * 9000)}`
    setBookingConfirmed({ ...bookingForm, code })
    showToast(`Table reserved (${code})`)
  }

  const handleCakeSubmit = e => {
    e.preventDefault()
    const code = `CAKE-${Math.floor(1000 + Math.random() * 9000)}`
    setCakeConfirmed({ ...cakeForm, code })
    showToast('Custom cake enquiry received!')
  }

  const handleCopyOffer = code => {
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopiedCode(code)
    showToast(`Copied promo code ${code}`)
    window.setTimeout(() => setCopiedCode(null), 1800)
  }

  const gallery = design.gallery
  const heroPhoto = gallery[0]
  const interiorPhoto = gallery[1]
  const seatingPhoto = gallery[2]
  const coffeePhoto = gallery[3]
  const brewPhoto = gallery[4]
  const pastryPhoto = gallery[5]
  const dessertPhoto = gallery[6]
  const storyPhoto = gallery[7]

  const clickPhoto = (idx, e) => {
    e?.stopPropagation?.()
    onOpenLightbox?.(design, idx)
  }

  return (
    <div
      className="cw-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <div
        className={`cw-shell cw-theme-${design.palette}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${design.name} — ${design.brand} full website preview`}
      >
        {/* Studio Frame Bar (outside the cafe's own nav) */}
        <div className="cw-studio-bar">
          <div className="cw-studio-left">
            <span className="cw-dots"><i /><i /><i /></span>
            <span className="cw-url">
              {design.brand.toLowerCase().replace(/[^a-z0-9]/g, '')}.cafe
            </span>
            <span className="cw-concept-pill">Concept {design.number} / 10</span>
          </div>
          <div className="cw-studio-right">
            <button
              type="button"
              className="cw-studio-gallery-btn"
              onClick={() => onOpenLightbox?.(design, 0)}
            >
              <Expand size={13} /> Slideshow ({gallery.length} photos)
            </button>
            <button
              type="button"
              className="cw-studio-close"
              onClick={onClose}
              aria-label="Close website preview and return to Cafe gallery"
            >
              <X size={16} /> <span>Back to Cafes</span>
            </button>
          </div>
        </div>

        {/* Scrollable Unique Cafe Website */}
        <div className="cw-scroll" ref={scrollRef}>
          {/* 1. UNIQUE CAFE NAVBAR */}
          <header className="cw-nav">
            <button type="button" className="cw-brand" onClick={() => jumpTo('home')}>
              <span className="cw-brand-mark">{design.number}</span>
              <span>{design.brand}</span>
            </button>
            <nav className="cw-nav-links" aria-label={`${design.brand} site navigation`}>
              {sectionNav.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={activeSection === id ? 'is-active' : ''}
                  onClick={() => jumpTo(id)}
                >
                  {label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              className="cw-cart-trigger"
              onClick={() => jumpTo('order')}
              aria-label={`Open order cart (${cartCount} items)`}
            >
              <ShoppingBag size={15} />
              <span>Order</span>
              {cartCount > 0 && <b>{cartCount}</b>}
            </button>
          </header>

          {/* 2. HOME / HERO — Unique layout per cafe via theme CSS */}
          <section className="cw-hero" data-cafe-section="home">
            <div className="cw-hero-copy">
              <span className="cw-eyebrow">{design.hero.eyebrow}</span>
              <h1>
                {design.hero.headline.split('\n').map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </h1>
              <p>{design.hero.subcopy}</p>
              <div className="cw-hero-actions">
                <button type="button" className="cw-btn-primary" onClick={() => jumpTo('reserve')}>
                  {design.hero.ctaPrimary} <ArrowRight size={15} />
                </button>
                <button type="button" className="cw-btn-ghost" onClick={() => jumpTo('menu')}>
                  {design.hero.ctaSecondary}
                </button>
              </div>
              <div className="cw-hero-stats">
                {design.hero.stats.map(([val, lbl]) => (
                  <div key={lbl}>
                    <strong>{val}</strong>
                    <span>{lbl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="cw-hero-media">
              <button
                type="button"
                className="cw-photo-btn cw-hero-main"
                onClick={e => clickPhoto(0, e)}
                aria-label={`View ${heroPhoto.title} fullscreen`}
              >
                <img
                  src={getCafePhotoUrl(heroPhoto.id, 1100)}
                  alt={heroPhoto.title}
                  onError={e => handleCafeImageError(e, heroPhoto.title)}
                />
                <span className="cw-photo-hint"><Expand size={12} /> 1 / {gallery.length}</span>
              </button>
              <button
                type="button"
                className="cw-photo-btn cw-hero-sub"
                onClick={e => clickPhoto(1, e)}
                aria-label={`View ${interiorPhoto.title} fullscreen`}
              >
                <img
                  src={getCafePhotoUrl(interiorPhoto.id, 700)}
                  alt={interiorPhoto.title}
                  onError={e => handleCafeImageError(e, interiorPhoto.title)}
                />
                <span className="cw-photo-hint"><Expand size={11} /> 2 / {gallery.length}</span>
              </button>
            </div>
          </section>

          {/* 3. ABOUT */}
          <section className="cw-section cw-about" data-cafe-section="about">
            <div className="cw-about-media">
              <button
                type="button"
                className="cw-photo-btn"
                onClick={e => clickPhoto(2, e)}
                aria-label={`View ${seatingPhoto.title} fullscreen`}
              >
                <img
                  src={getCafePhotoUrl(seatingPhoto.id, 900)}
                  alt={seatingPhoto.title}
                  loading="lazy"
                  onError={e => handleCafeImageError(e, seatingPhoto.title)}
                />
                <span className="cw-photo-hint"><Expand size={12} /> {seatingPhoto.category}</span>
              </button>
            </div>
            <div className="cw-about-copy">
              <span className="cw-kicker">ABOUT · {design.established}</span>
              <h2>{design.about.title}</h2>
              <p>{design.about.body}</p>
              <ul className="cw-highlights">
                {design.about.highlights.map(item => (
                  <li key={item}><Check size={14} /> <span>{item}</span></li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4. COFFEE MENU (Interactive Filters + Customizer + Cart) */}
          <section className="cw-section cw-menu" data-cafe-section="menu">
            <div className="cw-sec-head">
              <div>
                <span className="cw-kicker">COFFEE &amp; BEVERAGE MENU</span>
                <h2>Crafted to order, cup by cup.</h2>
              </div>
              <div className="cw-filter-bar" role="tablist" aria-label="Filter coffee menu">
                {menuFilterTabs.map(tab => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={menuFilter === tab}
                    className={menuFilter === tab ? 'is-active' : ''}
                    onClick={() => setMenuFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="cw-menu-grid">
              {filteredMenu.map(item => (
                <article key={item.id} className="cw-menu-card">
                  <div className="cw-menu-card-top">
                    <div>
                      <span className="cw-menu-cat">{item.category}</span>
                      {item.badge && <em className="cw-menu-badge">{item.badge}</em>}
                    </div>
                    <strong className="cw-price">${item.price.toFixed(2)}</strong>
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.desc}</p>
                  <div className="cw-menu-card-actions">
                    <button
                      type="button"
                      className="cw-btn-customize"
                      onClick={() => openCustomizer(item)}
                    >
                      Customize
                    </button>
                    <button
                      type="button"
                      className="cw-btn-add"
                      onClick={() =>
                        addToCart({
                          key: `${item.id}-default`,
                          name: item.name,
                          price: item.price,
                          options: `${item.category === 'Cold & Iced' ? 'Iced' : 'Hot'} · Regular`,
                          type: 'Drink',
                        })
                      }
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </article>
              ))}
              {filteredMenu.length === 0 && (
                <p className="cw-empty-msg">No drinks in this filter right now — try “All”.</p>
              )}
            </div>
          </section>

          {/* 5. FOOD & BAKERY */}
          <section className="cw-section cw-bakery" data-cafe-section="bakery">
            <div className="cw-sec-head">
              <div>
                <span className="cw-kicker">FOOD, PASTRIES &amp; PATISSERIE</span>
                <h2>Fresh from the counter.</h2>
              </div>
              <button type="button" className="cw-text-cta" onClick={() => jumpTo('reserve')}>
                Custom cake enquiry <ArrowRight size={14} />
              </button>
            </div>
            <div className="cw-bakery-layout">
              <div className="cw-bakery-photos">
                <button type="button" className="cw-photo-btn" onClick={e => clickPhoto(5, e)}>
                  <img
                    src={getCafePhotoUrl(pastryPhoto.id, 800)}
                    alt={pastryPhoto.title}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, pastryPhoto.title)}
                  />
                  <span className="cw-photo-hint"><Expand size={12} /> {pastryPhoto.title}</span>
                </button>
                <button type="button" className="cw-photo-btn" onClick={e => clickPhoto(6, e)}>
                  <img
                    src={getCafePhotoUrl(dessertPhoto.id, 800)}
                    alt={dessertPhoto.title}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, dessertPhoto.title)}
                  />
                  <span className="cw-photo-hint"><Expand size={12} /> {dessertPhoto.title}</span>
                </button>
              </div>
              <div className="cw-bakery-list">
                {design.bakery.map(item => (
                  <article key={item.id} className="cw-bakery-item">
                    <div>
                      <span className="cw-menu-cat">{item.tag}</span>
                      <h3>{item.name}</h3>
                      <p>{item.desc}</p>
                    </div>
                    <div className="cw-bakery-right">
                      <strong className="cw-price">${item.price.toFixed(2)}</strong>
                      <button
                        type="button"
                        className="cw-btn-add"
                        onClick={() =>
                          addToCart({
                            key: item.id,
                            name: item.name,
                            price: item.price,
                            options: item.tag,
                            type: 'Bakery',
                          })
                        }
                      >
                        <Plus size={14} /> Add
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 6. SIGNATURE COLLECTION */}
          <section className="cw-section cw-signature" data-cafe-section="signature">
            <div className="cw-sec-head">
              <div>
                <span className="cw-kicker">SIGNATURE COLLECTION</span>
                <h2>The pours people cross town for.</h2>
              </div>
            </div>
            <div className="cw-sig-grid">
              {[coffeePhoto, brewPhoto, dessertPhoto].map((photo, i) => {
                const featuredItem = design.menu.filter(m => m.featured)[i] || design.menu[i]
                const photoIdx = i === 0 ? 3 : i === 1 ? 4 : 6
                return (
                  <article key={photo.id} className="cw-sig-card">
                    <button
                      type="button"
                      className="cw-photo-btn cw-sig-img"
                      onClick={e => clickPhoto(photoIdx, e)}
                      aria-label={`Open ${photo.title} in slideshow`}
                    >
                      <img
                        src={getCafePhotoUrl(photo.id, 780)}
                        alt={photo.title}
                        loading="lazy"
                        onError={e => handleCafeImageError(e, photo.title)}
                      />
                      <span className="cw-photo-hint"><Expand size={12} /> {photoIdx + 1} / {gallery.length}</span>
                    </button>
                    <div className="cw-sig-body">
                      <span>0{i + 1} · {featuredItem?.badge || 'Signature'}</span>
                      <h3>{featuredItem?.name || photo.title}</h3>
                      <p>{featuredItem?.desc || photo.caption}</p>
                      <button
                        type="button"
                        className="cw-btn-customize"
                        onClick={() => featuredItem && openCustomizer(featuredItem)}
                      >
                        Customize · ${featuredItem?.price.toFixed(2)}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          {/* 7. INDEPENDENT 8-PHOTO GALLERY (Synced with Fullscreen Lightbox) */}
          <section className="cw-section cw-gallery" data-cafe-section="gallery">
            <div className="cw-sec-head">
              <div>
                <span className="cw-kicker">GALLERY · {gallery.length} INDEPENDENT PHOTOGRAPHS</span>
                <h2>Inside {design.brand}.</h2>
              </div>
              <button
                type="button"
                className="cw-btn-ghost"
                onClick={e => clickPhoto(0, e)}
              >
                <Expand size={14} /> Open Fullscreen Slideshow
              </button>
            </div>
            <div className="cw-gallery-grid">
              {gallery.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  className="cw-gallery-tile"
                  onClick={e => clickPhoto(idx, e)}
                  aria-label={`Open image ${idx + 1} of ${gallery.length}: ${photo.title}`}
                >
                  <img
                    src={getCafePhotoUrl(photo.id, 720)}
                    alt={`${design.name} — ${photo.title}`}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, photo.title)}
                  />
                  <span className="cw-gallery-overlay">
                    <small>{String(idx + 1).padStart(2, '0')} · {photo.category}</small>
                    <strong>{photo.title}</strong>
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* 8. BARISTAS & TEAM */}
          <section className="cw-section cw-baristas" data-cafe-section="baristas">
            <div className="cw-sec-head">
              <div>
                <span className="cw-kicker">THE PEOPLE BEHIND THE BAR</span>
                <h2>Meet our team.</h2>
              </div>
            </div>
            <div className="cw-barista-grid">
              {design.baristas.map((person, idx) => (
                <article key={person.name} className="cw-barista-card">
                  <div className="cw-barista-avatar">
                    {person.name.split(' ').map(w => w[0]).join('')}
                  </div>
                  <span className="cw-menu-cat">0{idx + 1} · {person.role}</span>
                  <h3>{person.name}</h3>
                  <p>{person.bio}</p>
                </article>
              ))}
            </div>
          </section>

          {/* 9. OUR STORY (Timeline) */}
          <section className="cw-section cw-story" data-cafe-section="story">
            <div className="cw-story-grid">
              <div>
                <span className="cw-kicker">OUR STORY</span>
                <h2>Crafted over time.</h2>
                <div className="cw-timeline">
                  {design.story.map(step => (
                    <div key={step.year} className="cw-timeline-step">
                      <span className="cw-year">{step.year}</span>
                      <div>
                        <h3>{step.title}</h3>
                        <p>{step.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="cw-photo-btn cw-story-photo"
                onClick={e => clickPhoto(7, e)}
                aria-label={`View ${storyPhoto.title} fullscreen`}
              >
                <img
                  src={getCafePhotoUrl(storyPhoto.id, 900)}
                  alt={storyPhoto.title}
                  loading="lazy"
                  onError={e => handleCafeImageError(e, storyPhoto.title)}
                />
                <span className="cw-photo-hint"><Expand size={12} /> 8 / {gallery.length}</span>
              </button>
            </div>
          </section>

          {/* 10. SPECIAL OFFERS */}
          <section className="cw-section cw-offers" data-cafe-section="offers">
            <div className="cw-sec-head">
              <div>
                <span className="cw-kicker">SPECIAL OFFERS</span>
                <h2>Little rewards for regulars.</h2>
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
                  <button
                    type="button"
                    className="cw-code-btn"
                    onClick={() => handleCopyOffer(offer.code)}
                  >
                    <code>{offer.code}</code>
                    {copiedCode === offer.code ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* 11. ORDERING & CART SUMMARY (Takeaway / Dine-in) */}
          <section className="cw-section cw-order" data-cafe-section="order">
            <div className="cw-sec-head">
              <div>
                <span className="cw-kicker">ORDERING &amp; TAKEAWAY</span>
                <h2>Your order summary.</h2>
              </div>
              <div className="cw-mode-toggle" role="group" aria-label="Order fulfillment mode">
                <button
                  type="button"
                  className={orderMode === 'takeaway' ? 'is-active' : ''}
                  onClick={() => setOrderMode('takeaway')}
                >
                  Takeaway
                </button>
                <button
                  type="button"
                  className={orderMode === 'dine-in' ? 'is-active' : ''}
                  onClick={() => setOrderMode('dine-in')}
                >
                  Dine-In
                </button>
              </div>
            </div>

            <div className="cw-order-grid">
              <div className="cw-cart-panel">
                {orderConfirmed ? (
                  <div className="cw-confirm-box">
                    <Check size={28} />
                    <h3>Order Confirmed — #{orderConfirmed.id}</h3>
                    <p>
                      {orderConfirmed.count} item(s) · Total <strong>${orderConfirmed.total.toFixed(2)}</strong>
                      {' '}· {orderConfirmed.mode === 'takeaway' ? `Ready for pickup: ${orderConfirmed.pickupTime}` : 'Serving at your table shortly'}
                    </p>
                    <button type="button" className="cw-btn-ghost" onClick={() => setOrderConfirmed(null)}>
                      Start another order
                    </button>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="cw-empty-cart">
                    <Coffee size={28} />
                    <p>Your bag is empty. Add a customized drink or fresh bake from the menu above.</p>
                    <button type="button" className="cw-btn-primary" onClick={() => jumpTo('menu')}>
                      Browse Coffee Menu
                    </button>
                  </div>
                ) : (
                  <div className="cw-cart-list">
                    {cart.map(item => (
                      <div key={item.key} className="cw-cart-row">
                        <div className="cw-cart-info">
                          <strong>{item.name}</strong>
                          <small>{item.options}</small>
                        </div>
                        <div className="cw-qty-controls">
                          <button type="button" aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQty(item.key, -1)}><Minus size={13} /></button>
                          <span>{item.qty}</span>
                          <button type="button" aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQty(item.key, 1)}><Plus size={13} /></button>
                        </div>
                        <b className="cw-cart-line-price">${(item.price * item.qty).toFixed(2)}</b>
                        <button type="button" className="cw-trash-btn" aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.key)}><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <aside className="cw-summary-panel">
                <h3>{orderMode === 'takeaway' ? 'Takeaway Pickup' : 'Table Service'}</h3>
                {orderMode === 'takeaway' && (
                  <label className="cw-field">
                    <span>Pickup Time</span>
                    <select value={pickupTime} onChange={e => setPickupTime(e.target.value)}>
                      <option>In 10 mins</option>
                      <option>In 15 mins</option>
                      <option>In 30 mins</option>
                      <option>In 1 hour</option>
                    </select>
                  </label>
                )}
                <div className="cw-totals">
                  <div><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                  <div><span>Estimated Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                  <div className="cw-total-row"><strong>Total</strong><strong>${total.toFixed(2)}</strong></div>
                </div>
                <button
                  type="button"
                  className="cw-btn-primary cw-full-btn"
                  disabled={cart.length === 0}
                  onClick={handlePlaceOrder}
                >
                  Place Demo Order <ArrowRight size={15} />
                </button>
              </aside>
            </div>
          </section>

          {/* 12. RESERVATION & CUSTOM CAKE ENQUIRY */}
          <section className="cw-section cw-reserve" data-cafe-section="reserve">
            <div className="cw-forms-grid">
              {/* Table Booking */}
              <div className="cw-form-card">
                <span className="cw-kicker"><Calendar size={12} /> TABLE BOOKING</span>
                <h3>Reserve your seat.</h3>
                {bookingConfirmed ? (
                  <div className="cw-confirm-box compact">
                    <Check size={22} />
                    <strong>Reserved: {bookingConfirmed.code}</strong>
                    <p>{bookingConfirmed.guests} · {bookingConfirmed.date} at {bookingConfirmed.time} ({bookingConfirmed.seating})</p>
                    <button type="button" className="cw-btn-ghost" onClick={() => setBookingConfirmed(null)}>Book another table</button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit}>
                    <div className="cw-field-row">
                      <label className="cw-field">
                        <span>Name</span>
                        <input required placeholder="Your name" value={bookingForm.name} onChange={e => setBookingForm(f => ({ ...f, name: e.target.value }))} />
                      </label>
                      <label className="cw-field">
                        <span>Phone</span>
                        <input required placeholder="+1 555-0100" value={bookingForm.phone} onChange={e => setBookingForm(f => ({ ...f, phone: e.target.value }))} />
                      </label>
                    </div>
                    <div className="cw-field-row">
                      <label className="cw-field">
                        <span>Date</span>
                        <input type="date" value={bookingForm.date} onChange={e => setBookingForm(f => ({ ...f, date: e.target.value }))} />
                      </label>
                      <label className="cw-field">
                        <span>Time</span>
                        <select value={bookingForm.time} onChange={e => setBookingForm(f => ({ ...f, time: e.target.value }))}>
                          <option>8:30 AM</option><option>10:30 AM</option><option>1:00 PM</option><option>3:30 PM</option><option>6:00 PM</option><option>8:00 PM</option>
                        </select>
                      </label>
                    </div>
                    <div className="cw-field-row">
                      <label className="cw-field">
                        <span><Users size={11} /> Party Size</span>
                        <select value={bookingForm.guests} onChange={e => setBookingForm(f => ({ ...f, guests: e.target.value }))}>
                          <option>1 Guest</option><option>2 Guests</option><option>4 Guests</option><option>6 Guests</option><option>8 Guests</option>
                        </select>
                      </label>
                      <label className="cw-field">
                        <span>Seating Area</span>
                        <select value={bookingForm.seating} onChange={e => setBookingForm(f => ({ ...f, seating: e.target.value }))}>
                          <option>Window Table</option><option>Quiet Corner</option><option>Garden / Patio</option><option>Work Desk</option><option>Tasting Bar</option>
                        </select>
                      </label>
                    </div>
                    <button type="submit" className="cw-btn-primary cw-full-btn">Confirm Table Request</button>
                  </form>
                )}
              </div>

              {/* Custom Cake Enquiry */}
              <div className="cw-form-card">
                <span className="cw-kicker"><Cake size={12} /> CUSTOM CAKE ENQUIRY</span>
                <h3>Baked for celebrations.</h3>
                {cakeConfirmed ? (
                  <div className="cw-confirm-box compact">
                    <Check size={22} />
                    <strong>Enquiry Sent: {cakeConfirmed.code}</strong>
                    <p>{cakeConfirmed.occasion} · {cakeConfirmed.flavor} ({cakeConfirmed.servings}) for {cakeConfirmed.date}</p>
                    <button type="button" className="cw-btn-ghost" onClick={() => setCakeConfirmed(null)}>Send another enquiry</button>
                  </div>
                ) : (
                  <form onSubmit={handleCakeSubmit}>
                    <div className="cw-field-row">
                      <label className="cw-field">
                        <span>Your Name</span>
                        <input required placeholder="Full name" value={cakeForm.name} onChange={e => setCakeForm(f => ({ ...f, name: e.target.value }))} />
                      </label>
                      <label className="cw-field">
                        <span>Occasion</span>
                        <select value={cakeForm.occasion} onChange={e => setCakeForm(f => ({ ...f, occasion: e.target.value }))}>
                          <option>Birthday</option><option>Anniversary</option><option>Bridal Shower</option><option>Office Event</option>
                        </select>
                      </label>
                    </div>
                    <div className="cw-field-row">
                      <label className="cw-field">
                        <span>Flavor</span>
                        <select value={cakeForm.flavor} onChange={e => setCakeForm(f => ({ ...f, flavor: e.target.value }))}>
                          <option>Vanilla Berry</option><option>Dark Valrhona Espresso</option><option>Matcha Yuzu</option><option>Pistachio Rose</option><option>Salted Caramel</option>
                        </select>
                      </label>
                      <label className="cw-field">
                        <span>Servings</span>
                        <select value={cakeForm.servings} onChange={e => setCakeForm(f => ({ ...f, servings: e.target.value }))}>
                          <option>6–8 Guests</option><option>8–12 Guests</option><option>16–20 Guests</option><option>25+ Guests</option>
                        </select>
                      </label>
                    </div>
                    <label className="cw-field">
                      <span>Notes &amp; Inscription</span>
                      <input placeholder="e.g. Happy Birthday Aria — pastel frosting" value={cakeForm.notes} onChange={e => setCakeForm(f => ({ ...f, notes: e.target.value }))} />
                    </label>
                    <button type="submit" className="cw-btn-primary cw-full-btn">Send Cake Enquiry</button>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* 13. CONTACT & UNIQUE FOOTER */}
          <footer className="cw-footer" data-cafe-section="contact">
            <div className="cw-footer-grid">
              <div>
                <div className="cw-footer-brand">{design.brand}</div>
                <p>{design.tagline}</p>
                <span className="cw-footer-note"><Star size={12} /> {design.contact.note}</span>
              </div>
              <div className="cw-footer-col">
                <strong>Visit Us</strong>
                <span><MapPin size={13} /> {design.contact.address}</span>
                <span><Clock size={13} /> {design.contact.hours}</span>
              </div>
              <div className="cw-footer-col">
                <strong>Contact</strong>
                <span><Phone size={13} /> {design.contact.phone}</span>
                <span><Mail size={13} /> {design.contact.email}</span>
                <span><Instagram size={13} /> @{design.brand.toLowerCase().replace(/[^a-z0-9]/g, '')}</span>
              </div>
            </div>
            <div className="cw-footer-bottom">
              <span>© 2025 {design.brand} · {design.established}</span>
              <span>Concept {design.number} of 10 · WebStudio Cafe Collection</span>
            </div>
          </footer>
        </div>

        {/* Beverage Customizer Overlay */}
        {customizing && (
          <div className="cw-customizer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setCustomizing(null) }}>
            <motion.div
              className="cw-customizer"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              role="dialog"
              aria-modal="true"
              aria-label={`Customize ${customizing.name}`}
            >
              <button type="button" className="cw-cust-close" onClick={() => setCustomizing(null)} aria-label="Close customizer"><X size={18} /></button>
              <span className="cw-kicker">CUSTOMIZE BEVERAGE</span>
              <h3>{customizing.name}</h3>
              <p>{customizing.desc}</p>

              <div className="cw-cust-group">
                <label>Temperature</label>
                <div className="cw-pill-row">
                  {beverageOptions.temps.map(t => (
                    <button key={t} type="button" className={customTemp === t ? 'is-active' : ''} onClick={() => setCustomTemp(t)}>
                      {t === 'Hot' ? <Flame size={13} /> : <Snowflake size={13} />} {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cw-cust-group">
                <label>Size</label>
                <div className="cw-pill-row">
                  {beverageOptions.sizes.map(s => (
                    <button key={s.id} type="button" className={customSize === s.id ? 'is-active' : ''} onClick={() => setCustomSize(s.id)}>
                      {s.label} {s.delta > 0 ? `(+$${s.delta.toFixed(2)})` : s.delta < 0 ? `(-$${Math.abs(s.delta).toFixed(2)})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cw-cust-group">
                <label>Milk Option</label>
                <div className="cw-pill-row">
                  {beverageOptions.milks.map(m => (
                    <button key={m.id} type="button" className={customMilk === m.id ? 'is-active' : ''} onClick={() => setCustomMilk(m.id)}>
                      {m.label} {m.delta > 0 ? `(+$${m.delta.toFixed(2)})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cw-cust-group">
                <label>Extras &amp; Sweetness</label>
                <div className="cw-pill-row">
                  {beverageOptions.extras.map(ex => (
                    <button
                      key={ex.id}
                      type="button"
                      className={customExtras.includes(ex.id) ? 'is-active' : ''}
                      onClick={() => toggleExtra(ex.id)}
                    >
                      {ex.label} {ex.delta > 0 ? `(+$${ex.delta.toFixed(2)})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              <button type="button" className="cw-btn-primary cw-full-btn" onClick={confirmCustomDrink}>
                Add to Order · ${customUnitPrice.toFixed(2)}
              </button>
            </motion.div>
          </div>
        )}

        {toast && <div className="cw-toast" role="status">{toast}</div>}
      </div>
    </div>
  )
}
