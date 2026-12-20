import { ArrowRight, ArrowUpRight, Calendar, Layers, Lock, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/HotelMockupCard.css'

/**
 * Displays a realistic desktop Hotel & Resort Website Design Mockup card —
 * browser chrome, unique navigation, atmospheric hero, inline booking search
 * bar, room cards with INR / night rates, and footer bar.
 */
export default function HotelDesignCard({ design, onOpen, index = 0 }) {
  const heroPhoto = design.gallery[0]
  const previewRooms = design.rooms.slice(0, 2)

  return (
    <motion.article
      className={`hmc-card hmc-theme-${design.palette}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="hmc-browser"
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
        <div className="hmc-chrome">
          <div className="hmc-dots"><i /><i /><i /></div>
          <div className="hmc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="hmc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        {/* Complete Miniature Hotel Website Homepage */}
        <div className="hmc-screen">
          <div className="hmc-nav">
            <b className="hmc-brand">{design.brand}</b>
            <div className="hmc-links">
              {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
            </div>
            <span className="hmc-nav-cta">
              {design.features.spaEnquiry ? 'Book Spa' : design.features.corporateEnquiry ? 'Enquire' : 'Book Stay'}
            </span>
          </div>

          <div className="hmc-hero">
            <div className="hmc-hero-copy">
              <small>{design.hero.eyebrow}</small>
              <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
              <p>{design.hero.subcopy}</p>
              <div className="hmc-hero-btns">
                <i className="hmc-btn-pri">{design.hero.ctaPrimary}</i>
                <i className="hmc-btn-sec">{design.hero.ctaSecondary}</i>
              </div>
            </div>
            <div className="hmc-hero-visual">
              <img
                src={getCafePhotoUrl(heroPhoto.id, 720, 80)}
                alt={`${design.brand} property hero`}
                loading="lazy"
                onError={e => handleCafeImageError(e, design.brand)}
              />
              <span className="hmc-est">{design.locationShort}</span>
            </div>
          </div>

          {/* Inline Booking Search Bar Preview */}
          <div className="hmc-book-strip">
            <span><Calendar size={9} /> Check-in · Check-out</span>
            <span><Users size={9} /> 2 Guests · 1 Room</span>
            <b>Check Availability</b>
          </div>

          {/* Rooms Preview Band */}
          <div className="hmc-band">
            <div className="hmc-band-head">
              <span>Featured Suites &amp; Stays</span>
              <i>From {formatINR(previewRooms[0]?.price || 4500)} / night</i>
            </div>
            <div className="hmc-band-grid">
              {previewRooms.map(room => (
                <div key={room.id} className="hmc-room">
                  <img
                    src={getCafePhotoUrl(room.image, 360, 72)}
                    alt={room.name}
                    loading="lazy"
                    onError={e => handleCafeImageError(e, room.name)}
                  />
                  <div>
                    <span>{room.category}</span>
                    <b>{room.name}</b>
                    <em>{formatINR(room.price)} / night</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hmc-mini-foot">
            <span>© {design.brand} · {design.rating}</span>
            <span>Demo Sample Pricing (INR)</span>
          </div>

          <div className="hmc-hover-veil">
            <span>View Complete Website <ArrowUpRight size={15} /></span>
          </div>
        </div>
      </div>

      {/* Portfolio Details */}
      <div className="hmc-info">
        <div className="hmc-info-top">
          <div>
            <div className="hmc-cat-row">
              <span className="hmc-num">{design.number}</span>
              <span className="hmc-cat">{design.designCategory}</span>
              <span className="hmc-btag">{design.brand}</span>
            </div>
            <h3>{design.name}</h3>
          </div>
          <button type="button" className="hmc-view-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowRight size={14} />
          </button>
        </div>

        <p className="hmc-desc">{design.description}</p>

        <div className="hmc-bottom">
          <div className="hmc-pages">
            <Layers size={12} />
            <strong>{design.pages.length} Pages:</strong>
            {design.pages.filter(p => ['home', 'rooms', 'viewpoints', 'destination', 'booking'].includes(p.mode)).slice(0, 5).map(pg => {
              const targetIdx = design.pages.findIndex(x => x.id === pg.id)
              return (
                <button key={pg.id} type="button" onClick={() => onOpen(design, targetIdx)}>
                  {pg.name}
                </button>
              )
            })}
          </div>
          <div className="hmc-tags">
            {design.tags.map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
