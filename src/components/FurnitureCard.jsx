import { ArrowRight, ArrowUpRight, Layers, Lock, Search, ShoppingBag, Tag } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/FurnitureCard.css'

/**
 * Desktop Browser Mockup Card for a complete Furniture Store website concept.
 * Displays browser chrome, brand nav bar, concept-unique hero layout,
 * real interior/furniture product cards with colour swatches, material notes,
 * INR pricing & MRP discounts, and footer strip.
 */
export default function FurnitureCard({ design, onOpen, index = 0 }) {
  const p0 = design.products[0]
  const p1 = design.products[1]
  const p2 = design.products[2]
  const preview = design.products.slice(0, 3)

  return (
    <motion.article
      className={`fnc-card fnc-theme-${design.palette} fnc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="fnc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="fnc-chrome">
          <div className="fnc-dots"><i /><i /><i /></div>
          <div className="fnc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="fnc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="fnc-screen">
          <div className="fnc-promo">
            <span><Tag size={7} /> {design.promoStrip}</span>
            <b>{design.couponCode}</b>
          </div>

          <div className="fnc-nav">
            <b className="fnc-brand">
              <i className="fnc-mark" />
              {design.brand}
            </b>
            {design.navStyle === 'mega-search' ? (
              <div className="fnc-nav-search">
                <Search size={7} /> <span>Search sofas, beds, desks, chairs...</span>
              </div>
            ) : (
              <div className="fnc-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="fnc-cart"><ShoppingBag size={8} /> Cart</span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'room-full' ? (
            <div className="fnc-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="fnc-scrim" />
              <div className="fnc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fnc-h-btns">
                  <i className="fnc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fnc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'arch-editorial' ? (
            <div className="fnc-h-arch">
              <div className="fnc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fnc-h-btns">
                  <i className="fnc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fnc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fnc-arch-frame">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.dimensions}</span>
              </div>
            </div>
          ) : design.heroStyle === 'timber-strip' ? (
            <div className="fnc-h-strip">
              <div className="fnc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="fnc-strip-row">
                  <p>{design.hero.subcopy}</p>
                  <i className="fnc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fnc-strip-grid">
                {preview.map(p => (
                  <img key={p.id} src={getCafePhotoUrl(p.image, 360, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'living-mosaic' ? (
            <div className="fnc-h-mosaic">
              <div className="fnc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fnc-h-btns">
                  <i className="fnc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fnc-mos-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : design.heroStyle === 'room-hub' ? (
            <div className="fnc-h-hub">
              <div className="fnc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="fnc-hub-chips">
                  {design.rooms.slice(1, 5).map(r => <span key={r}>{r}</span>)}
                </div>
                <div className="fnc-h-btns">
                  <i className="fnc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="fnc-hub-pair">
                {[p0, p1].map(p => (
                  <div key={p.id} className="fnc-hub-tile">
                    <img src={getCafePhotoUrl(p.image, 420, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                    <span>{p.room}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="fnc-h-split">
              <div className="fnc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="fnc-h-btns">
                  <i className="fnc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="fnc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="fnc-split-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <em>{p0.material}</em>
              </div>
            </div>
          )}

          {/* Furniture Product Rack */}
          <div className="fnc-rack">
            <div className="fnc-rack-head">
              <span>{design.shelfTitle}</span>
              <i>Shop all ({design.products.length}) →</i>
            </div>
            <div className="fnc-rack-grid">
              {preview.map(item => {
                const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
                return (
                  <div key={item.id} className="fnc-item">
                    <div className="fnc-item-img">
                      <img src={getCafePhotoUrl(item.image, 320, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                      {off > 0 && <span>-{off}%</span>}
                    </div>
                    <div className="fnc-item-meta">
                      <b>{item.name}</b>
                      <div className="fnc-swatches">
                        {item.colors.slice(0, 3).map(c => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}
                      </div>
                      <div className="fnc-price-row">
                        <em>{formatINR(item.price)}</em>
                        {item.mrp > item.price && <s>{formatINR(item.mrp)}</s>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="fnc-mini-foot">
            <span>© {design.brand} · Fictional Demo Brand</span>
            <span>INR Pricing · White-glove delivery demo</span>
          </div>

          <div className="fnc-hover-veil">
            <span>View Complete Store <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Info */}
      <div className="fnc-info">
        <div className="fnc-info-top">
          <div>
            <div className="fnc-cat-row">
              <span className="fnc-num">{design.number}</span>
              <span className="fnc-cat">{design.designCategory}</span>
              <span className="fnc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button type="button" className="fnc-view-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="fnc-desc">{design.description}</p>

        <div className="fnc-bottom">
          <div className="fnc-pages">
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
          <div className="fnc-tags">
            {design.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
