import { ArrowRight, ArrowUpRight, Layers, Lock, MapPin, Maximize, Search, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/RealEstateCard.css'

/**
 * Desktop Browser Mockup Card for a complete Real Estate website concept.
 * Shows browser chrome, brand navigation, concept-unique hero composition,
 * inline property search/mode cues, realistic property listing cards in INR,
 * area in sq. ft., BHK/amenity badges, and a footer strip.
 */
export default function RealEstateCard({ design, onOpen, index = 0 }) {
  const p0 = design.properties[0]
  const p1 = design.properties[1]
  const p2 = design.properties[2]
  const preview = design.properties.slice(0, 3)

  const formatPriceShort = prop => {
    const base = formatINR(prop.price)
    return prop.txType === 'Rent' ? `${base}/mo` : base
  }

  return (
    <motion.article
      className={`rec-card rec-theme-${design.palette} rec-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="rec-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="rec-chrome">
          <div className="rec-dots"><i /><i /><i /></div>
          <div className="rec-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="rec-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="rec-screen">
          <div className="rec-strip">
            <span><Sparkles size={7} /> {design.promoStrip}</span>
            <b>DEMO LISTINGS</b>
          </div>

          <div className="rec-nav">
            <b className="rec-brand"><i className="rec-mark" />{design.brand}</b>
            {design.navStyle === 'mega-search' ? (
              <div className="rec-nav-search">
                <Search size={7} /> <span>Search city, BHK, villas, plots...</span>
              </div>
            ) : (
              <div className="rec-links">
                {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
              </div>
            )}
            <span className="rec-cta-mini">Schedule Visit</span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'full-estate' ? (
            <div className="rec-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="rec-scrim" />
              <div className="rec-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="rec-h-btns">
                  <i className="rec-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="rec-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'search-hub' ? (
            <div className="rec-h-search">
              <div className="rec-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <div className="rec-mode-pills">
                  <i className="on">Buy</i><i>Rent</i><i>Plots</i><i>Commercial</i>
                </div>
                <div className="rec-search-box">
                  <span><MapPin size={7} /> Bengaluru · Mumbai · Pune</span>
                  <b>Search</b>
                </div>
              </div>
              <div className="rec-hub-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.title} loading="lazy" onError={e => handleCafeImageError(e, p0.title)} />
                <span>{p0.areaSqFt.toLocaleString('en-IN')} sq. ft. · {p0.txType}</span>
              </div>
            </div>
          ) : design.heroStyle === 'arch-editorial' ? (
            <div className="rec-h-arch">
              <div className="rec-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="rec-h-btns">
                  <i className="rec-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="rec-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="rec-arch-frame">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.title} loading="lazy" onError={e => handleCafeImageError(e, p0.title)} />
                <span>{p0.bedrooms ? `${p0.bedrooms} BHK · ` : ''}{p0.areaSqFt.toLocaleString('en-IN')} sq. ft.</span>
              </div>
            </div>
          ) : design.heroStyle === 'corp-grid' ? (
            <div className="rec-h-corp">
              <div className="rec-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="rec-corp-stats">
                  <div><b>Grade-A</b><span>Offices</span></div>
                  <div><b>6,500+</b><span>Max Sq. Ft.</span></div>
                  <div><b>Demo</b><span>Listings</span></div>
                </div>
              </div>
              <div className="rec-corp-imgs">
                <img src={getCafePhotoUrl(p0.image, 560, 80)} alt={p0.title} loading="lazy" onError={e => handleCafeImageError(e, p0.title)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.title} loading="lazy" onError={e => handleCafeImageError(e, p1.title)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.title} loading="lazy" onError={e => handleCafeImageError(e, p2.title)} />
              </div>
            </div>
          ) : design.heroStyle === 'tower-strip' ? (
            <div className="rec-h-strip">
              <div className="rec-strip-top">
                <div className="rec-h-copy">
                  <small>{design.hero.eyebrow}</small>
                  <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                </div>
                <i className="rec-b-pri">{design.hero.ctaPrimary}</i>
              </div>
              <div className="rec-strip-grid">
                {preview.map(p => (
                  <img key={p.id} src={getCafePhotoUrl(p.image, 380, 76)} alt={p.title} loading="lazy" onError={e => handleCafeImageError(e, p.title)} />
                ))}
              </div>
            </div>
          ) : design.heroStyle === 'mosaic-split' ? (
            <div className="rec-h-mosaic">
              <div className="rec-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="rec-h-btns">
                  <i className="rec-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="rec-mosaic-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.title} loading="lazy" onError={e => handleCafeImageError(e, p0.title)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.title} loading="lazy" onError={e => handleCafeImageError(e, p1.title)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.title} loading="lazy" onError={e => handleCafeImageError(e, p2.title)} />
              </div>
            </div>
          ) : (
            <div className="rec-h-split">
              <div className="rec-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="rec-h-btns">
                  <i className="rec-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="rec-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="rec-split-media">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.title} loading="lazy" onError={e => handleCafeImageError(e, p0.title)} />
                <span>{p0.badge}</span>
              </div>
            </div>
          )}

          {/* Property Shelf inside mockup */}
          <div className="rec-shelf">
            <div className="rec-shelf-head">
              <b>{design.shelfTitle}</b>
              <span>View All ({design.properties.length}) <ArrowRight size={7} /></span>
            </div>
            <div className="rec-prop-grid">
              {preview.map(item => (
                <div className="rec-prop" key={item.id}>
                  <div className="rec-prop-img">
                    <img src={getCafePhotoUrl(item.image, 360, 75)} alt={item.title} loading="lazy" onError={e => handleCafeImageError(e, item.title)} />
                    <span className="rec-prop-tag">{item.txType} · {item.badge}</span>
                  </div>
                  <div className="rec-prop-body">
                    <strong>{item.title}</strong>
                    <span className="rec-prop-meta"><MapPin size={6} /> {item.city}</span>
                    <div className="rec-prop-foot">
                      <em>{formatPriceShort(item)}</em>
                      <i><Maximize size={5.5} /> {item.areaSqFt.toLocaleString('en-IN')} sf</i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rec-foot">
            <span>{design.brand} · {design.domain}</span>
            <span>Interactive demo data only</span>
          </div>
        </div>
      </div>

      {/* Portfolio Metadata */}
      <div className="rec-meta">
        <div className="rec-meta-top">
          <div>
            <span className="rec-num">CONCEPT {design.number}</span>
            <h3>{design.name}</h3>
          </div>
          <span className="rec-cat-pill">{design.designCategory}</span>
        </div>
        <p>{design.description}</p>
        <div className="rec-tags">
          {design.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <div className="rec-meta-foot">
          <span className="rec-pages-count">{design.pages.length} interactive website previews</span>
          <button type="button" className="rec-open-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
