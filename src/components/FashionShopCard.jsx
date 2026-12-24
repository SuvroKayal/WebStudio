import { ArrowRight, ArrowUpRight, Layers, Lock, Search, ShoppingBag, Tag } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/FashionShopCard.css'

/**
 * Desktop Browser Mockup Card for a complete Fashion Shop e-commerce concept.
 * Renders a realistic storefront homepage preview inside a browser frame with
 * unique navigation, hero layout, color swatches, INR pricing, and MRP discounts.
 */
export default function FashionShopCard({ design, onOpen, index = 0 }) {
  const p0 = design.products[0]
  const p1 = design.products[1]
  const p2 = design.products[2]
  const preview = design.products.slice(0, 3)

  return (
    <motion.article
      className={`fhc-card fhc-theme-${design.palette} fhc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="fhc-browser"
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
        <div className="fhc-chrome">
          <div className="fhc-dots"><i /><i /><i /></div>
          <div className="fhc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="fhc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        {/* Storefront Screen Preview */}
        <div className="fhc-screen">
          <div className="fhc-promo">
            <span><Tag size={7} /> {design.promoStrip}</span>
            <b>{design.couponCode}</b>
          </div>

          <div className={`fhc-nav fhc-nav-${design.navStyle}`}>
            <b className="fhc-brand">
              <i className="fhc-brand-dot" />
              {design.brand}
            </b>
            {design.navStyle === 'mega-search' ? (
              <div className="fhc-nav-search">
                <Search size={7} /> <span>Search kurtas, sneakers, denim, dresses...</span>
              </div>
            ) : (
              <div className="fhc-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="fhc-bag"><ShoppingBag size={8} /> Bag</span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'editorial-full' ? (
            <div className="fhc-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="fhc-scrim" />
              <div className="fhc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fhc-h-btns">
                  <i className="fhc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fhc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'brutalist' ? (
            <div className="fhc-h-brut">
              <div className="fhc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="fhc-brut-row">
                  <p>{design.hero.subcopy}</p>
                  <i className="fhc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fhc-brut-strip">
                {preview.map(p => (
                  <img key={p.id} src={getCafePhotoUrl(p.image, 360, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'minimal-arch' ? (
            <div className="fhc-h-arch-grid">
              <div className="fhc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fhc-h-btns">
                  <i className="fhc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fhc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fhc-arch-frame">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{formatINR(p0.price)}</span>
              </div>
            </div>
          ) : design.heroStyle === 'asymmetric-drop' ? (
            <div className="fhc-h-asym">
              <div className="fhc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fhc-h-btns">
                  <i className="fhc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fhc-asym-grid">
                <div className="fhc-asym-a">
                  <img src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                </div>
                <div className="fhc-asym-b">
                  <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                  <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'marketplace-grid' ? (
            <div className="fhc-h-mkt">
              <div className="fhc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="fhc-mkt-chips">
                  {design.categories.slice(1, 5).map(cat => <span key={cat}>{cat}</span>)}
                </div>
                <div className="fhc-h-btns">
                  <i className="fhc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fhc-mkt-pair">
                {[p0, p1].map(p => (
                  <div key={p.id} className="fhc-mkt-card">
                    <img src={getCafePhotoUrl(p.image, 400, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                    <span>{p.category}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="fhc-h-split">
              <div className="fhc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fhc-h-btns">
                  <i className="fhc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fhc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fhc-split-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <em>{p0.badge || 'New Drop'}</em>
              </div>
            </div>
          )}

          {/* Product Grid Preview with Swatches & INR */}
          <div className="fhc-rack">
            <div className="fhc-rack-head">
              <span>{design.rackTitle}</span>
              <i>Shop all ({design.products.length}) →</i>
            </div>
            <div className="fhc-rack-grid">
              {preview.map(item => {
                const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
                return (
                  <div key={item.id} className="fhc-item">
                    <div className="fhc-item-img">
                      <img src={getCafePhotoUrl(item.image, 320, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                      {off > 0 && <span>-{off}%</span>}
                    </div>
                    <div className="fhc-item-meta">
                      <b>{item.name}</b>
                      <div className="fhc-swatches">
                        {item.colors.slice(0, 3).map(c => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}
                      </div>
                      <div className="fhc-price-line">
                        <em>{formatINR(item.price)}</em>
                        {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="fhc-mini-foot">
            <span>© {design.brand} · {design.contact.city}</span>
            <span>Free shipping above ₹1,999</span>
          </div>

          <div className="fhc-hover-veil">
            <span>View Complete Store <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Info */}
      <div className="fhc-info">
        <div className="fhc-info-top">
          <div>
            <div className="fhc-cat-row">
              <span className="fhc-num">{design.number}</span>
              <span className="fhc-cat">{design.designCategory}</span>
              <span className="fhc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button type="button" className="fhc-view-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="fhc-desc">{design.description}</p>

        <div className="fhc-bottom">
          <div className="fhc-pages">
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
          <div className="fhc-tags">
            {design.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
