import { ArrowRight, ArrowUpRight, Layers, Lock } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/CafeMockupCard.css'

/**
 * Renders a realistic desktop website screenshot mockup card for the
 * WebStudio Cafe portfolio gallery — showcasing the full website layout
 * (browser chrome, navbar, hero, buttons, stats & below-the-fold band).
 */
export default function CafeMockupCard({ design, onViewWebsite, index = 0 }) {
  const heroPhoto = design.gallery[0]
  const bandItems = design.menu.slice(0, 3)
  const navPreview = design.navLinks.slice(0, 4)

  return (
    <motion.article
      className={`cmc-card cmc-theme-${design.palette}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      {/* Interactive Desktop Browser Mockup Frame */}
      <div
        role="button"
        tabIndex={0}
        className="cmc-browser"
        onClick={() => onViewWebsite(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onViewWebsite(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website design (${design.pages.length} pages)`}
      >
        {/* Browser Chrome */}
        <div className="cmc-chrome">
          <div className="cmc-win-dots"><i /><i /><i /></div>
          <div className="cmc-address">
            <Lock size={9} />
            <span>https://{design.domain}</span>
          </div>
          <div className="cmc-pages-pill">
            <Layers size={9} /> {design.pages.length} pages
          </div>
        </div>

        {/* Complete Miniature Website Homepage Interface */}
        <div className="cmc-screen">
          {/* Website Navbar */}
          <div className="cmc-site-nav">
            <b className="cmc-site-brand">{design.brand}</b>
            <div className="cmc-site-links">
              {navPreview.map(link => (
                <span key={link}>{link}</span>
              ))}
            </div>
            <span className="cmc-site-nav-cta">
              {design.features.cart ? 'Order' : design.features.workspaceBooking ? 'Book Desk' : 'Reserve'}
            </span>
          </div>

          {/* Website Hero Interface (styled uniquely per cafe theme!) */}
          <div className="cmc-site-hero">
            <div className="cmc-site-hero-copy">
              <small>{design.hero.eyebrow}</small>
              <strong>
                {design.hero.headline.split('\n').map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </strong>
              <p>{design.hero.subcopy}</p>
              <div className="cmc-site-hero-btns">
                <i className="cmc-hbtn-pri">{design.hero.ctaPrimary}</i>
                <i className="cmc-hbtn-sec">{design.hero.ctaSecondary}</i>
              </div>
            </div>

            <div className="cmc-site-hero-visual">
              <img
                src={getCafePhotoUrl(heroPhoto.id, 720, 80)}
                alt={`${design.brand} homepage hero visual`}
                loading="lazy"
                onError={e => handleCafeImageError(e, design.brand)}
              />
              <span className="cmc-visual-badge">{design.established}</span>
            </div>
          </div>

          {/* Below-the-Fold Website Stats Bar */}
          <div className="cmc-site-stats">
            {design.mockupStats.map(([val, label]) => (
              <div key={label}>
                <b>{val}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* Below-the-Fold Website Menu / Section Band */}
          <div className="cmc-site-band">
            <div className="cmc-band-head">
              <span>{design.pages[2]?.name || 'Featured Selection'}</span>
              <i>View all →</i>
            </div>
            <div className="cmc-band-grid">
              {bandItems.map(item => (
                <div key={item.id} className="cmc-band-card">
                  {item.image && (
                    <img
                      className="cmc-band-img"
                      src={getCafePhotoUrl(item.image, 360, 72)}
                      alt={item.name}
                      loading="lazy"
                      onError={e => handleCafeImageError(e, item.name)}
                    />
                  )}
                  <div className="cmc-band-text">
                    <span>{item.category}</span>
                    <b>{item.name}</b>
                    <em>{formatINR(item.price)}</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hover Overlay Prompt */}
          <div className="cmc-hover-veil">
            <span>
              View Complete Website <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </div>

      {/* Card Portfolio Details Footer */}
      <div className="cmc-info">
        <div className="cmc-info-top">
          <div className="cmc-title-block">
            <div className="cmc-cat-row">
              <span className="cmc-num">{design.number}</span>
              <span className="cmc-cat-badge">{design.designCategory}</span>
              <span className="cmc-brand-tag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button
            type="button"
            className="cmc-view-btn"
            onClick={() => onViewWebsite(design, 0)}
          >
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="cmc-desc">{design.description}</p>

        <div className="cmc-meta-bottom">
          <div className="cmc-page-indicator" aria-label={`Jump directly to ${design.name} pages`}>
            <Layers size={12} />
            <span>{design.pages.length} Pages:</span>
            {design.pages.slice(0, 5).map((pg, idx) => (
              <button
                key={pg.id}
                type="button"
                onClick={() => onViewWebsite(design, idx)}
              >
                {pg.name}
              </button>
            ))}
          </div>
          <div className="cmc-tags">
            {design.tags.map(tag => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
