import { ArrowRight, ArrowUpRight, Layers, Lock, Search, ShoppingCart, Tag } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/ElectronicsCard.css'

/**
 * Desktop Browser Mockup Card for a complete Electronics Store website concept.
 * Displays browser chrome, brand nav bar, concept-unique hero layout,
 * real product cards with brand tags, key specs & INR MRP discounts, and footer strip.
 */
export default function ElectronicsCard({ design, onOpen, index = 0 }) {
  const p0 = design.products[0]
  const p1 = design.products[1]
  const p2 = design.products[2]
  const preview = design.products.slice(0, 3)

  return (
    <motion.article
      className={`elc-card elc-theme-${design.palette} elc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="elc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="elc-chrome">
          <div className="elc-dots"><i /><i /><i /></div>
          <div className="elc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="elc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="elc-screen">
          <div className="elc-promo">
            <span><Tag size={7} /> {design.promoStrip}</span>
            <b>{design.couponCode}</b>
          </div>

          <div className="elc-nav">
            <b className="elc-brand">
              <i className="elc-chip" />
              {design.brand}
            </b>
            {design.navStyle === 'mega-search' ? (
              <div className="elc-nav-search">
                <Search size={7} /> <span>Search phones, laptops, audio, TVs...</span>
              </div>
            ) : (
              <div className="elc-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="elc-cart"><ShoppingCart size={8} /> Cart</span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'arena-full' ? (
            <div className="elc-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="elc-scrim" />
              <div className="elc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="elc-h-btns">
                  <i className="elc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="elc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'acoustic-band' ? (
            <div className="elc-h-band">
              <div className="elc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="elc-band-row">
                  <p>{design.hero.subcopy}</p>
                  <i className="elc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="elc-band-strip">
                {preview.map(p => (
                  <img key={p.id} src={getCafePhotoUrl(p.image, 360, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'spec-deck' ? (
            <div className="elc-h-spec">
              <div className="elc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="elc-spec-pills">
                  {Object.entries(p0.specs).slice(0, 3).map(([k, v]) => <span key={k}><b>{k}:</b> {v}</span>)}
                </div>
                <div className="elc-h-btns">
                  <i className="elc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="elc-spec-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <em>{formatINR(p0.price)}</em>
              </div>
            </div>
          ) : design.heroStyle === 'grid-mosaic' ? (
            <div className="elc-h-mosaic">
              <div className="elc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="elc-h-btns">
                  <i className="elc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="elc-mos-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : design.heroStyle === 'mega-hub' ? (
            <div className="elc-h-mega">
              <div className="elc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="elc-m-chips">
                  {design.categories.slice(1, 5).map(c => <span key={c}>{c}</span>)}
                </div>
                <div className="elc-h-btns">
                  <i className="elc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="elc-m-pair">
                {[p0, p1].map(p => (
                  <div key={p.id} className="elc-m-tile">
                    <img src={getCafePhotoUrl(p.image, 420, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                    <span>{p.category}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="elc-h-split">
              <div className="elc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="elc-h-btns">
                  <i className="elc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="elc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="elc-split-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <em>{p0.brandName}</em>
              </div>
            </div>
          )}

          {/* Product Grid Preview */}
          <div className="elc-rack">
            <div className="elc-rack-head">
              <span>{design.shelfTitle}</span>
              <i>View all ({design.products.length}) →</i>
            </div>
            <div className="elc-rack-grid">
              {preview.map(item => {
                const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
                return (
                  <div key={item.id} className="elc-item">
                    <div className="elc-item-img">
                      <img src={getCafePhotoUrl(item.image, 320, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                      {off > 0 && <span>-{off}%</span>}
                    </div>
                    <div className="elc-item-meta">
                      <small>{item.brandName}</small>
                      <b>{item.name}</b>
                      <div className="elc-price-row">
                        <em>{formatINR(item.price)}</em>
                        {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="elc-mini-foot">
            <span>© {design.brand} · Fictional Demo Brands</span>
            <span>INR Pricing · Free delivery ₹2,999+</span>
          </div>

          <div className="elc-hover-veil">
            <span>View Complete Store <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Card Portfolio Details */}
      <div className="elc-info">
        <div className="elc-info-top">
          <div>
            <div className="elc-cat-row">
              <span className="elc-num">{design.number}</span>
              <span className="elc-cat">{design.designCategory}</span>
              <span className="elc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button type="button" className="elc-view-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="elc-desc">{design.description}</p>

        <div className="elc-bottom">
          <div className="elc-pages">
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
          <div className="elc-tags">
            {design.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
