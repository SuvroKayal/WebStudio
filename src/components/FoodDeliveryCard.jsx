import { ArrowRight, ArrowUpRight, Clock, Layers, Lock, MapPin, Search, ShoppingBag, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/FoodDeliveryCard.css'

/**
 * Desktop Browser Mockup Card for a complete Food Delivery Website concept.
 * Shows browser chrome, brand nav with delivery pin & search pill, distinct hero
 * composition driven by `design.heroStyle` (split, marketplace, typography,
 * minimal, fullbleed, asymmetric), product thumbnails in INR, and footer strip.
 */
export default function FoodDeliveryCard({ design, onOpen, index = 0 }) {
  const heroItem = design.products[0]
  const sideItem = design.products[1]
  const previewProducts = design.products.slice(0, 3)

  return (
    <motion.article
      className={`fdc-card fdc-theme-${design.palette} fdc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="fdc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        {/* Browser Chrome */}
        <div className="fdc-chrome">
          <div className="fdc-dots"><i /><i /><i /></div>
          <div className="fdc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="fdc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        {/* Complete Miniature Website Homepage */}
        <div className="fdc-screen">
          {/* Unique Navbar */}
          <div className="fdc-nav">
            <div className="fdc-nav-left">
              <b className="fdc-brand">{design.brand}</b>
              <span className="fdc-loc-chip"><MapPin size={7} /> Bengaluru</span>
            </div>
            <div className="fdc-links">
              {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
            </div>
            <span className="fdc-nav-cta">
              <ShoppingBag size={8} /> Order
            </span>
          </div>

          {/* Concept-Specific Hero Layout */}
          {design.heroStyle === 'fullbleed' ? (
            <div className="fdc-hero fdc-hero-fullbleed-box">
              <img
                src={getCafePhotoUrl(heroItem.image, 860, 82)}
                alt={`${design.brand} full-bleed hero`}
                loading="lazy"
                onError={e => handleCafeImageError(e, design.brand)}
              />
              <div className="fdc-fb-scrim" />
              <div className="fdc-hero-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fdc-hero-btns">
                  <i className="fdc-btn-pri">{design.hero.ctaPrimary}</i>
                  <i className="fdc-btn-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <span className="fdc-float-pill"><Clock size={8} /> {design.deliveryEta} · ★ {design.rating}</span>
            </div>
          ) : design.heroStyle === 'typography' ? (
            <div className="fdc-hero fdc-hero-typo-box">
              <div className="fdc-hero-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="fdc-typo-bottom">
                  <p>{design.hero.subcopy}</p>
                  <div className="fdc-hero-btns">
                    <i className="fdc-btn-pri">{design.hero.ctaPrimary}</i>
                  </div>
                </div>
              </div>
              <div className="fdc-typo-strip">
                {previewProducts.map(item => (
                  <img
                    key={item.id}
                    src={getCafePhotoUrl(item.image, 360, 76)}
                    alt={item.name}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, item.name)}
                  />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'marketplace' ? (
            <div className="fdc-hero fdc-hero-mkt-box">
              <div className="fdc-hero-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="fdc-search-bar">
                  <Search size={8} /> <span>Search biryani, pizza, burgers or restaurants...</span>
                  <em>Find</em>
                </div>
                <div className="fdc-mkt-chips">
                  {design.categories.slice(1, 5).map(cat => <span key={cat}>{cat}</span>)}
                </div>
              </div>
              <div className="fdc-mkt-stack">
                {(design.restaurants || previewProducts).slice(0, 2).map(r => (
                  <div key={r.id} className="fdc-mkt-mini">
                    <img
                      src={getCafePhotoUrl(r.image, 360, 76)}
                      alt={r.name}
                      loading="lazy"
                      onError={e => handleCafeImageError(e, r.name)}
                    />
                    <div>
                      <b>{r.name}</b>
                      <span>★ {r.rating} · {r.eta}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'asymmetric' ? (
            <div className="fdc-hero fdc-hero-asym-box">
              <div className="fdc-hero-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fdc-hero-btns">
                  <i className="fdc-btn-pri">{design.hero.ctaPrimary}</i>
                  <i className="fdc-btn-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fdc-asym-mosaic">
                <div className="fdc-asym-big">
                  <img
                    src={getCafePhotoUrl(heroItem.image, 600, 80)}
                    alt={heroItem.name}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, heroItem.name)}
                  />
                  <span>{heroItem.badge || design.deliveryEta}</span>
                </div>
                <div className="fdc-asym-sm">
                  <img
                    src={getCafePhotoUrl(sideItem.image, 360, 76)}
                    alt={sideItem.name}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, sideItem.name)}
                  />
                  <em>{formatINR(sideItem.price)}</em>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'minimal' ? (
            <div className="fdc-hero fdc-hero-min-box">
              <div className="fdc-hero-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fdc-hero-btns">
                  <i className="fdc-btn-pri">{design.hero.ctaPrimary}</i>
                  <i className="fdc-btn-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fdc-min-frame">
                <img
                  src={getCafePhotoUrl(heroItem.image, 640, 80)}
                  alt={`${design.brand} minimal hero`}
                  loading="lazy"
                  onError={e => handleCafeImageError(e, design.brand)}
                />
                <div className="fdc-min-caption">
                  <span>{heroItem.name}</span>
                  <b>{formatINR(heroItem.price)}</b>
                </div>
              </div>
            </div>
          ) : (
            <div className="fdc-hero fdc-hero-split-box">
              <div className="fdc-hero-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fdc-hero-btns">
                  <i className="fdc-btn-pri">{design.hero.ctaPrimary}</i>
                  <i className="fdc-btn-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fdc-hero-visual">
                <img
                  src={getCafePhotoUrl(heroItem.image, 720, 80)}
                  alt={`${design.brand} hero dish`}
                  loading="lazy"
                  onError={e => handleCafeImageError(e, design.brand)}
                />
                <span className="fdc-est"><Clock size={7} /> {design.deliveryEta}</span>
              </div>
            </div>
          )}

          {/* Meta / Offer Strip */}
          <div className="fdc-meta-bar">
            <span><Clock size={8} /> {design.deliveryEta}</span>
            <span><Star size={8} fill="currentColor" /> {design.rating} Rated</span>
            <span className="fdc-code">Code: <b>{design.couponCode}</b></span>
          </div>

          {/* Product Preview Band with Real Photographs + INR Prices */}
          <div className="fdc-band">
            <div className="fdc-band-head">
              <span>Popular Menu</span>
              <i>View all ({design.products.length}) →</i>
            </div>
            <div className="fdc-band-grid">
              {previewProducts.map(item => (
                <div key={item.id} className="fdc-prod">
                  <img
                    src={getCafePhotoUrl(item.image, 320, 74)}
                    alt={item.name}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, item.name)}
                  />
                  <div>
                    <span>{item.category}</span>
                    <b>{item.name}</b>
                    <em>{formatINR(item.price)}</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Footer Strip */}
          <div className="fdc-mini-foot">
            <span>© {design.brand} · {design.contact.hours}</span>
            <span>Free delivery over ₹499</span>
          </div>

          <div className="fdc-hover-veil">
            <span>View Complete Website <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Card Details */}
      <div className="fdc-info">
        <div className="fdc-info-top">
          <div>
            <div className="fdc-cat-row">
              <span className="fdc-num">{design.number}</span>
              <span className="fdc-cat">{design.designCategory}</span>
              <span className="fdc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button
            type="button"
            className="fdc-view-btn"
            onClick={() => onOpen(design, 0)}
          >
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="fdc-desc">{design.description}</p>

        <div className="fdc-bottom">
          <div className="fdc-pages">
            <strong>{design.pages.length} Pages:</strong>
            {design.pages.slice(0, 5).map((pg, i) => (
              <button key={pg.id} type="button" onClick={() => onOpen(design, i)}>
                {pg.name}
              </button>
            ))}
            {design.pages.length > 5 && (
              <button type="button" onClick={() => onOpen(design, 5)}>
                +{design.pages.length - 5} more
              </button>
            )}
          </div>
          <div className="fdc-tags">
            {design.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
