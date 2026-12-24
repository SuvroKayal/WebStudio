import { ArrowRight, ArrowUpRight, Layers, Lock, Search, ShoppingBag, Sparkles, Tag } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/FoodShopCard.css'

/**
 * Desktop Browser Mockup Card for a complete Food Shop (e-commerce) website concept.
 * Displays browser chrome, brand navigation + search bar, concept-specific hero layout,
 * promotional ribbon, real product tiles with Indian Rupee (₹) pricing & MRP discounts,
 * and a store footer strip.
 */
export default function FoodShopCard({ design, onOpen, index = 0 }) {
  const heroItem = design.products[0]
  const sideItem = design.products[1]
  const thirdItem = design.products[2]
  const previewProducts = design.products.slice(0, 3)

  return (
    <motion.article
      className={`fsc-card fsc-theme-${design.palette} fsc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="fsc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        {/* Browser Frame Chrome */}
        <div className="fsc-chrome">
          <div className="fsc-dots"><i /><i /><i /></div>
          <div className="fsc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="fsc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        {/* Simulated Storefront Screen */}
        <div className="fsc-screen">
          {/* Announcement / Promo Topbar */}
          <div className="fsc-topbar">
            <span><Tag size={7} /> {design.promoStrip}</span>
            <b>Code: {design.couponCode}</b>
          </div>

          {/* Concept-Unique Navigation Bar */}
          <div className="fsc-nav">
            <b className="fsc-brand">
              <i className="fsc-logo-dot" />
              {design.brand}
            </b>
            {design.navStyle === 'mega-search' ? (
              <div className="fsc-nav-search">
                <Search size={7} /> <span>Search rice, oil, fruit, snacks...</span>
              </div>
            ) : (
              <div className="fsc-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="fsc-nav-cart">
              <ShoppingBag size={8} /> Cart
            </span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'editorial' ? (
            <div className="fsc-hero fsc-h-editorial">
              <div className="fsc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fsc-h-btns">
                  <i className="fsc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fsc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fsc-h-arch">
                <img
                  src={getCafePhotoUrl(heroItem.image, 680, 80)}
                  alt={`${design.brand} editorial showcase`}
                  loading="lazy"
                  onError={e => handleCafeImageError(e, design.brand)}
                />
                <span>{heroItem.unit}</span>
              </div>
            </div>
          ) : design.heroStyle === 'fresh-grid' ? (
            <div className="fsc-hero fsc-h-fresh">
              <div className="fsc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fsc-h-btns">
                  <i className="fsc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fsc-h-trio">
                {[heroItem, sideItem, thirdItem].map((p, i) => (
                  <div key={p.id} className={`fsc-trio-tile t-${i}`}>
                    <img
                      src={getCafePhotoUrl(p.image, 420, 76)}
                      alt={p.name}
                      loading="lazy"
                      onError={e => handleCafeImageError(e, p.name)}
                    />
                    <em>{formatINR(p.price)}</em>
                  </div>
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'butcher' ? (
            <div className="fsc-hero fsc-h-full">
              <img
                src={getCafePhotoUrl(heroItem.image, 860, 82)}
                alt={`${design.brand} fresh cut hero`}
                loading="lazy"
                onError={e => handleCafeImageError(e, design.brand)}
              />
              <div className="fsc-h-scrim" />
              <div className="fsc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fsc-h-btns">
                  <i className="fsc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fsc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'bazaar' ? (
            <div className="fsc-hero fsc-h-bazaar">
              <div className="fsc-h-bazaar-top">
                <div className="fsc-h-copy">
                  <small>{design.hero.eyebrow}</small>
                  <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                </div>
                <div className="fsc-h-bazaar-side">
                  <p>{design.hero.subcopy}</p>
                  <i className="fsc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fsc-h-bazaar-strip">
                {previewProducts.map(p => (
                  <div key={p.id} className="fsc-bz-card">
                    <img src={getCafePhotoUrl(p.image, 360, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                    <span>{p.category}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'market' ? (
            <div className="fsc-hero fsc-h-market">
              <div className="fsc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="fsc-h-cats">
                  {design.categories.slice(1, 5).map(cat => <span key={cat}>{cat}</span>)}
                </div>
                <div className="fsc-h-btns">
                  <i className="fsc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fsc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fsc-h-market-img">
                <img src={getCafePhotoUrl(heroItem.image, 620, 80)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
                <div className="fsc-mkt-badge"><Sparkles size={7} /> {design.heroBadge}</div>
              </div>
            </div>
          ) : (
            <div className="fsc-hero fsc-h-shelf">
              <div className="fsc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fsc-h-btns">
                  <i className="fsc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fsc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fsc-h-dual">
                <img src={getCafePhotoUrl(heroItem.image, 480, 78)} alt={heroItem.name} loading="lazy" onError={e => handleCafeImageError(e, heroItem.name)} />
                <img src={getCafePhotoUrl(sideItem.image, 480, 78)} alt={sideItem.name} loading="lazy" onError={e => handleCafeImageError(e, sideItem.name)} />
              </div>
            </div>
          )}

          {/* Product Shelf Preview with Indian ₹ Pricing & MRP Discounts */}
          <div className="fsc-shelf">
            <div className="fsc-shelf-head">
              <span>{design.shelfTitle}</span>
              <i>Shop all ({design.products.length}) →</i>
            </div>
            <div className="fsc-shelf-grid">
              {previewProducts.map(item => {
                const discPct = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
                return (
                  <div key={item.id} className="fsc-prod">
                    <div className="fsc-prod-thumb">
                      <img src={getCafePhotoUrl(item.image, 320, 74)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                      {discPct > 0 && <span className="fsc-off">{discPct}% OFF</span>}
                    </div>
                    <div className="fsc-prod-meta">
                      <b>{item.name}</b>
                      <small>{item.unit}</small>
                      <div className="fsc-price-row">
                        <em>{formatINR(item.price)}</em>
                        {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Store Footer Strip */}
          <div className="fsc-mini-foot">
            <span>© {design.brand} · {design.contact.city}</span>
            <span>Free delivery over ₹799</span>
          </div>

          <div className="fsc-hover-veil">
            <span>View Complete Website <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Card Details */}
      <div className="fsc-info">
        <div className="fsc-info-top">
          <div>
            <div className="fsc-cat-row">
              <span className="fsc-num">{design.number}</span>
              <span className="fsc-cat">{design.designCategory}</span>
              <span className="fsc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button
            type="button"
            className="fsc-view-btn"
            onClick={() => onOpen(design, 0)}
          >
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="fsc-desc">{design.description}</p>

        <div className="fsc-bottom">
          <div className="fsc-pages">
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
          <div className="fsc-tags">
            {design.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
