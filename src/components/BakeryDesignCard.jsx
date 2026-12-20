import { ArrowRight, ArrowUpRight, Layers, Lock } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/BakeryMockupCard.css'

/**
 * Displays a realistic desktop Bakery Website Design Mockup card —
 * browser chrome, unique bakery navbar, hero, typography, CTAs, stats bar,
 * image-led product preview band in INR, and footer strip.
 */
export default function BakeryDesignCard({ design, onOpen, index = 0 }) {
  const heroPhoto = design.gallery[0]
  const previewProducts = design.products.slice(0, 3)

  return (
    <motion.article
      className={`bmc-card bmc-theme-${design.palette}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="bmc-browser"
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
        <div className="bmc-chrome">
          <div className="bmc-dots"><i /><i /><i /></div>
          <div className="bmc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="bmc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        {/* Complete Miniature Bakery Website Homepage */}
        <div className="bmc-screen">
          <div className="bmc-nav">
            <b className="bmc-brand">{design.brand}</b>
            <div className="bmc-links">
              {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
            </div>
            <span className="bmc-nav-cta">
              {design.features.cakeBuilder ? 'Design Cake' : design.features.cart ? 'Order' : 'Visit'}
            </span>
          </div>

          <div className="bmc-hero">
            <div className="bmc-hero-copy">
              <small>{design.hero.eyebrow}</small>
              <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
              <p>{design.hero.subcopy}</p>
              <div className="bmc-hero-btns">
                <i className="bmc-btn-pri">{design.hero.ctaPrimary}</i>
                <i className="bmc-btn-sec">{design.hero.ctaSecondary}</i>
              </div>
            </div>
            <div className="bmc-hero-visual">
              <img
                src={getCafePhotoUrl(heroPhoto.id, 720, 80)}
                alt={`${design.brand} homepage hero`}
                loading="lazy"
                onError={e => handleCafeImageError(e, design.brand)}
              />
              <span className="bmc-est">{design.established}</span>
            </div>
          </div>

          <div className="bmc-stats">
            {design.mockupStats.map(([v, l]) => (
              <div key={l}><b>{v}</b><span>{l}</span></div>
            ))}
          </div>

          <div className="bmc-band">
            <div className="bmc-band-head">
              <span>Fresh Collection</span>
              <i>Shop all →</i>
            </div>
            <div className="bmc-band-grid">
              {previewProducts.map(item => (
                <div key={item.id} className="bmc-prod">
                  <img
                    src={getCafePhotoUrl(item.image, 320, 72)}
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

          <div className="bmc-mini-foot">
            <span>© {design.brand} · {design.contact.hours.split('·')[0].trim()}</span>
            <span>{design.features.cart ? 'Same-day Pickup' : 'Custom Orders Open'}</span>
          </div>

          <div className="bmc-hover-veil">
            <span>View Complete Website <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Details */}
      <div className="bmc-info">
        <div className="bmc-info-top">
          <div>
            <div className="bmc-cat-row">
              <span className="bmc-num">{design.number}</span>
              <span className="bmc-cat">{design.designCategory}</span>
              <span className="bmc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button type="button" className="bmc-view-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="bmc-desc">{design.description}</p>

        <div className="bmc-bottom">
          <div className="bmc-pages">
            <Layers size={12} />
            <strong>{design.pages.length} Pages:</strong>
            {design.pages.slice(0, 5).map((pg, idx) => (
              <button key={pg.id} type="button" onClick={() => onOpen(design, idx)}>
                {pg.name}
              </button>
            ))}
          </div>
          <div className="bmc-tags">
            {design.tags.map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
