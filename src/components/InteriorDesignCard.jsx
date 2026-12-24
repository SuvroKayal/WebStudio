import { ArrowRight, ArrowUpRight, Layers, Lock, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/InteriorDesignCard.css'

/**
 * Desktop Browser Mockup Card for a complete Interior Design & Architecture Studio concept.
 * Shows browser chrome, studio brand nav, concept-unique hero layout,
 * real interior project cards with colour palette swatches, materials, and sample ₹ budget.
 */
export default function InteriorDesignCard({ design, onOpen, index = 0 }) {
  const p0 = design.projects[0]
  const p1 = design.projects[1]
  const p2 = design.projects[2]
  const preview = design.projects.slice(0, 3)

  return (
    <motion.article
      className={`idc-card idc-theme-${design.palette} idc-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="idc-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="idc-chrome">
          <div className="idc-dots"><i /><i /><i /></div>
          <div className="idc-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="idc-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="idc-screen">
          <div className="idc-strip">
            <span><Sparkles size={7} /> {design.promoStrip}</span>
            <b>STUDIO PORTFOLIO</b>
          </div>

          <div className="idc-nav">
            <b className="idc-brand"><i className="idc-mark" />{design.brand}</b>
            <div className="idc-links">
              {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
            </div>
            <span className="idc-cta-mini">Consult</span>
          </div>

          {/* 5 Distinct Hero Layouts */}
          {design.heroStyle === 'full-editorial' ? (
            <div className="idc-h-full">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="idc-scrim" />
              <div className="idc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="idc-h-btns">
                  <i className="idc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="idc-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'arch-split' ? (
            <div className="idc-h-arch">
              <div className="idc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="idc-h-btns">
                  <i className="idc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="idc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="idc-arch-frame">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.roomType}</span>
              </div>
            </div>
          ) : design.heroStyle === 'mosaic-editorial' ? (
            <div className="idc-h-mosaic">
              <div className="idc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="idc-h-btns">
                  <i className="idc-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="idc-mosaic-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : design.heroStyle === 'grid-studio' ? (
            <div className="idc-h-grid">
              <div className="idc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="idc-h-btns">
                  <i className="idc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="idc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="idc-grid-imgs">
                <img src={getCafePhotoUrl(p0.image, 560, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : (
            <div className="idc-h-split">
              <div className="idc-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="idc-h-btns">
                  <i className="idc-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="idc-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="idc-split-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.concept}</span>
              </div>
            </div>
          )}

          {/* Project Shelf inside mockup */}
          <div className="idc-shelf">
            <div className="idc-shelf-head">
              <b>{design.shelfTitle}</b>
              <span>All Projects ({design.projects.length}) <ArrowRight size={7} /></span>
            </div>
            <div className="idc-proj-grid">
              {preview.map(item => (
                <div className="idc-proj" key={item.id}>
                  <div className="idc-proj-img">
                    <img src={getCafePhotoUrl(item.image, 360, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                    <span className="idc-proj-tag">{item.roomType}</span>
                  </div>
                  <div className="idc-proj-body">
                    <strong>{item.name}</strong>
                    <span className="idc-proj-meta">{item.concept} · {item.area}</span>
                    <div className="idc-swatches">
                      <div>
                        {item.palette.map(hex => <i key={hex} style={{ background: hex }} />)}
                      </div>
                      <em>{formatINR(item.budget)}</em>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="idc-foot">
            <span>{design.brand} · {design.domain}</span>
            <span>Sample project portfolio (demo)</span>
          </div>
        </div>
      </div>

      {/* Portfolio Metadata */}
      <div className="idc-meta">
        <div className="idc-meta-top">
          <div>
            <span className="idc-num">CONCEPT {design.number}</span>
            <h3>{design.name}</h3>
          </div>
          <span className="idc-cat-pill">{design.designCategory}</span>
        </div>
        <p>{design.description}</p>
        <div className="idc-tags">
          {design.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <div className="idc-meta-foot">
          <span className="idc-pages-count">{design.pages.length} interactive website previews</span>
          <button type="button" className="idc-open-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
