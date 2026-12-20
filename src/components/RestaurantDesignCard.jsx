import { ArrowRight, ArrowUpRight, Layers, Lock } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/RestaurantMockupCard.css'

/**
 * Displays a realistic desktop website screenshot mockup card for the
 * WebStudio Restaurant portfolio — showing full website layout structure
 * (browser chrome, nav, hero, buttons, intro stats, menu preview & footer).
 */
export default function RestaurantDesignCard({ design, onOpen, index = 0 }) {
  const heroPhoto = design.gallery[0]
  const previewDishes = design.menu.slice(0, 3)

  return (
    <motion.article
      className={`rmc-card rmc-theme-${design.palette}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      {/* Desktop Browser Mockup */}
      <div
        role="button"
        tabIndex={0}
        className="rmc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="rmc-chrome">
          <div className="rmc-dots"><i /><i /><i /></div>
          <div className="rmc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="rmc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="rmc-screen">
          {/* Restaurant Website Navbar */}
          <div className="rmc-nav">
            <b className="rmc-brand">{design.brand}</b>
            <div className="rmc-links">
              {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
            </div>
            <span className="rmc-nav-cta">
              {design.features.cart ? 'Order' : 'Reserve'}
            </span>
          </div>

          {/* Unique Hero Layout */}
          <div className="rmc-hero">
            <div className="rmc-hero-copy">
              <small>{design.hero.eyebrow}</small>
              <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
              <p>{design.hero.subcopy}</p>
              <div className="rmc-hero-btns">
                <i className="rmc-btn-pri">{design.hero.ctaPrimary}</i>
                <i className="rmc-btn-sec">{design.hero.ctaSecondary}</i>
              </div>
            </div>
            <div className="rmc-hero-visual">
              <img
                src={getCafePhotoUrl(heroPhoto.id, 720, 80)}
                alt={`${design.brand} website hero preview`}
                loading="lazy"
                onError={e => handleCafeImageError(e, design.brand)}
              />
              <span className="rmc-est">{design.established}</span>
            </div>
          </div>

          {/* Restaurant Stats / Intro Bar */}
          <div className="rmc-stats">
            {design.mockupStats.map(([val, lbl]) => (
              <div key={lbl}><b>{val}</b><span>{lbl}</span></div>
            ))}
          </div>

          {/* Menu Preview Band */}
          <div className="rmc-band">
            <div className="rmc-band-head">
              <span>{design.pages[3]?.name || 'Menu Preview'}</span>
              <i>Explore all →</i>
            </div>
            <div className="rmc-band-grid">
              {previewDishes.map(item => (
                <div key={item.id} className="rmc-dish">
                  {item.image && (
                    <img
                      className="rmc-dish-img"
                      src={getCafePhotoUrl(item.image, 360, 72)}
                      alt={item.name}
                      loading="lazy"
                      onError={e => handleCafeImageError(e, item.name)}
                    />
                  )}
                  <div className="rmc-dish-text">
                    <span>{item.category}</span>
                    <b>{item.name}</b>
                    <em>{formatINR(item.price)}</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Website Footer Bar */}
          <div className="rmc-mini-foot">
            <span>© {design.brand} · {design.contact.hours.split('·')[0].trim()}</span>
            <span>{design.features.cart ? 'Online Ordering' : 'Table Reservations'}</span>
          </div>

          <div className="rmc-hover-veil">
            <span>View Complete Website <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Details */}
      <div className="rmc-info">
        <div className="rmc-info-top">
          <div>
            <div className="rmc-cat-row">
              <span className="rmc-num">{design.number}</span>
              <span className="rmc-cat">{design.designCategory}</span>
              <span className="rmc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button type="button" className="rmc-view-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="rmc-desc">{design.description}</p>

        <div className="rmc-bottom">
          <div className="rmc-pages">
            <Layers size={12} />
            <strong>{design.pages.length} Pages:</strong>
            {design.pages.slice(0, 5).map((pg, idx) => (
              <button key={pg.id} type="button" onClick={() => onOpen(design, idx)}>
                {pg.name}
              </button>
            ))}
          </div>
          <div className="rmc-tags">
            {design.tags.map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
