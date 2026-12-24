import { ArrowRight, ArrowUpRight, Layers, Lock, Search, ShoppingBag, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/JewelleryCard.css'

/**
 * Desktop Browser Mockup Card for a complete Jewellery Store e-commerce concept.
 * Renders browser chrome, luxury nav bar, concept-unique hero layout,
 * real jewellery product tiles with metal/purity & INR pricing, and footer strip.
 */
export default function JewelleryCard({ design, onOpen, index = 0 }) {
  const p0 = design.products[0]
  const p1 = design.products[1]
  const p2 = design.products[2]
  const preview = design.products.slice(0, 3)

  return (
    <motion.article
      className={`jwc-card jwc-theme-${design.palette} jwc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="jwc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="jwc-chrome">
          <div className="jwc-dots"><i /><i /><i /></div>
          <div className="jwc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="jwc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="jwc-screen">
          <div className="jwc-promo">
            <span><Sparkles size={7} /> {design.promoStrip}</span>
            <b>{design.couponCode}</b>
          </div>

          <div className="jwc-nav">
            <b className="jwc-brand">
              <i className="jwc-gem" />
              {design.brand}
            </b>
            {design.navStyle === 'mega-search' ? (
              <div className="jwc-nav-search">
                <Search size={7} /> <span>Search rings, necklaces, watches, pearls...</span>
              </div>
            ) : (
              <div className="jwc-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="jwc-bag"><ShoppingBag size={8} /> Bag</span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'editorial-full' ? (
            <div className="jwc-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="jwc-scrim" />
              <div className="jwc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="jwc-h-btns">
                  <i className="jwc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="jwc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'maison-arch' ? (
            <div className="jwc-h-arch-grid">
              <div className="jwc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="jwc-h-btns">
                  <i className="jwc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="jwc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="jwc-arch">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.material}</span>
              </div>
            </div>
          ) : design.heroStyle === 'artisan-mosaic' ? (
            <div className="jwc-h-mosaic">
              <div className="jwc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="jwc-h-btns">
                  <i className="jwc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="jwc-mos-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : design.heroStyle === 'minimal-gallery' ? (
            <div className="jwc-h-min">
              <div className="jwc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="jwc-min-bar">
                  <p>{design.hero.subcopy}</p>
                  <i className="jwc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="jwc-min-strip">
                {preview.map(p => (
                  <img key={p.id} src={getCafePhotoUrl(p.image, 360, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'vault-grid' ? (
            <div className="jwc-h-vault">
              <div className="jwc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="jwc-v-chips">
                  {design.categories.slice(1, 5).map(c => <span key={c}>{c}</span>)}
                </div>
                <div className="jwc-h-btns">
                  <i className="jwc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="jwc-v-pair">
                {[p0, p1].map(p => (
                  <div key={p.id} className="jwc-v-tile">
                    <img src={getCafePhotoUrl(p.image, 420, 76)} alt={p.name} loading="lazy" onError={e => handleCafeImageError(e, p.name)} />
                    <span>{p.category}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="jwc-h-split">
              <div className="jwc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="jwc-h-btns">
                  <i className="jwc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="jwc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="jwc-split-photo">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <em>{p0.badge || 'Signature'}</em>
              </div>
            </div>
          )}

          {/* Product Preview Showcase */}
          <div className="jwc-shelf">
            <div className="jwc-shelf-head">
              <span>{design.shelfTitle}</span>
              <i>Explore ({design.products.length}) →</i>
            </div>
            <div className="jwc-shelf-grid">
              {preview.map(item => (
                <div key={item.id} className="jwc-item">
                  <img src={getCafePhotoUrl(item.image, 320, 76)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                  <div>
                    <span>{item.purity || item.material}</span>
                    <b>{item.name}</b>
                    <em>{formatINR(item.price)}</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="jwc-mini-foot">
            <span>© {design.brand} · {design.contact.city}</span>
            <span>Sample showcase specs · INR</span>
          </div>

          <div className="jwc-hover-veil">
            <span>View Complete Store <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Info */}
      <div className="jwc-info">
        <div className="jwc-info-top">
          <div>
            <div className="jwc-cat-row">
              <span className="jwc-num">{design.number}</span>
              <span className="jwc-cat">{design.designCategory}</span>
              <span className="jwc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button type="button" className="jwc-view-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="jwc-desc">{design.description}</p>

        <div className="jwc-bottom">
          <div className="jwc-pages">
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
          <div className="jwc-tags">
            {design.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
