import { ArrowRight, ArrowUpRight, Layers, Lock, Search, ShoppingBag, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/MarbleTilesCard.css'

/**
 * Desktop Browser Mockup Card for a complete Marble & Tiles Shop concept.
 * Shows browser chrome, brand nav, concept-unique hero layout, slab/tile products
 * with INR rates (₹ / sq. ft. or unit), specs tags, and footer strip.
 */
export default function MarbleTilesCard({ design, onOpen, index = 0 }) {
  const p0 = design.products[0]
  const p1 = design.products[1]
  const p2 = design.products[2]
  const preview = design.products.slice(0, 3)

  return (
    <motion.article
      className={`mtc-card mtc-theme-${design.palette} mtc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="mtc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="mtc-chrome">
          <div className="mtc-dots"><i /><i /><i /></div>
          <div className="mtc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="mtc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="mtc-screen">
          <div className="mtc-strip">
            <span><Sparkles size={7} /> {design.promoStrip}</span>
            <b>DEMO STORE</b>
          </div>

          <div className="mtc-nav">
            <b className="mtc-brand"><i className="mtc-mark" />{design.brand}</b>
            {design.navStyle === 'mega-search' ? (
              <div className="mtc-nav-search">
                <Search size={7} /> <span>Search marble, granite, tiles...</span>
              </div>
            ) : (
              <div className="mtc-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="mtc-cart"><ShoppingBag size={8} /> Cart</span>
          </div>

          {/* 5 Distinct Hero Compositions */}
          {design.heroStyle === 'full' ? (
            <div className="mtc-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="mtc-scrim" />
              <div className="mtc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="mtc-h-btns">
                  <i className="mtc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="mtc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'slab-grid' ? (
            <div className="mtc-h-slab">
              <div className="mtc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="mtc-h-btns">
                  <i className="mtc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="mtc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="mtc-slab-grid">
                {preview.map(p => (
                  <img key={p.id} src={getCafePhotoUrl(p.image, 360, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'arch' ? (
            <div className="mtc-h-arch">
              <div className="mtc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="mtc-h-btns">
                  <i className="mtc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="mtc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="mtc-arch-frame">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.finish}</span>
              </div>
            </div>
          ) : design.heroStyle === 'mosaic' ? (
            <div className="mtc-h-mosaic">
              <div className="mtc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="mtc-h-btns">
                  <i className="mtc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="mtc-mosaic-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : (
            <div className="mtc-h-split">
              <div className="mtc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="mtc-h-btns">
                  <i className="mtc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="mtc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="mtc-split-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.thickness}</span>
              </div>
            </div>
          )}

          {/* Product Shelf inside mockup */}
          <div className="mtc-shelf">
            <div className="mtc-shelf-head">
              <b>{design.shelfTitle}</b>
              <span>Browse ({design.products.length}) <ArrowRight size={7} /></span>
            </div>
            <div className="mtc-prod-grid">
              {preview.map(item => (
                <div className="mtc-prod" key={item.id}>
                  <div className="mtc-prod-img">
                    <img src={getCafePhotoUrl(item.image, 360, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                    <span className="mtc-prod-tag">{item.badge}</span>
                  </div>
                  <div className="mtc-prod-body">
                    <strong>{item.name}</strong>
                    <span className="mtc-prod-meta">{item.size} · {item.finish}</span>
                    <div className="mtc-prod-foot">
                      <em>{formatINR(item.price)}/{item.unit}</em>
                      <i>{item.thickness}</i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mtc-foot">
            <span>{design.brand} · {design.domain}</span>
            <span>Demo pricing & specs only</span>
          </div>
        </div>
      </div>

      {/* Portfolio Metadata */}
      <div className="mtc-meta">
        <div className="mtc-meta-top">
          <div>
            <span className="mtc-num">CONCEPT {design.number}</span>
            <h3>{design.name}</h3>
          </div>
          <span className="mtc-cat-pill">{design.designCategory}</span>
        </div>
        <p>{design.description}</p>
        <div className="mtc-tags">
          {design.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <div className="mtc-meta-foot">
          <span className="mtc-pages-count">{design.pages.length} interactive website previews</span>
          <button type="button" className="mtc-open-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
