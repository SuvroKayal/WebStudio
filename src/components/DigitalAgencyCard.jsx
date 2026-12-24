import { ArrowRight, ArrowUpRight, Layers, Lock, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import '../styles/DigitalAgencyCard.css'

/**
 * Desktop Browser Mockup Card for a complete Digital Agency website concept.
 * Renders browser chrome, agency nav, concept-unique hero layout (6 styles),
 * real case study preview cards, and footer strip.
 */
export default function DigitalAgencyCard({ design, onOpen, index = 0 }) {
  const p0 = design.projects[0]
  const p1 = design.projects[1]
  const p2 = design.projects[2]
  const preview = design.projects.slice(0, 3)

  return (
    <motion.article
      className={`dac-card dac-theme-${design.palette} dac-hero-${design.heroStyle}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay: (index % 2) * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="dac-browser"
        onClick={() => onOpen(design, 0)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(design, 0)
          }
        }}
        aria-label={`View complete ${design.name} website (${design.pages.length} pages)`}
      >
        <div className="dac-chrome">
          <div className="dac-dots"><i /><i /><i /></div>
          <div className="dac-url"><Lock size={9} /> <span>https://{design.domain}</span></div>
          <div className="dac-pg-pill"><Layers size={9} /> {design.pages.length} pages</div>
        </div>

        <div className="dac-screen">
          <div className="dac-strip">
            <span><Sparkles size={7} /> {design.promoStrip}</span>
            <b>AGENCY DEMO</b>
          </div>

          <div className="dac-nav">
            <b className="dac-brand"><i className="dac-mark" />{design.brand}</b>
            <div className="dac-links">
              {design.navLinks.slice(0, 4).map(link => <span key={link}>{link}</span>)}
            </div>
            <span className="dac-cta-mini">Book Call</span>
          </div>

          {/* 6 Distinct Hero Compositions */}
          {design.heroStyle === 'reel' ? (
            <div className="dac-h-reel">
              <img src={getCafePhotoUrl(p0.image, 880, 82)} alt={design.brand} loading="lazy" onError={e => handleCafeImageError(e, design.brand)} />
              <div className="dac-scrim" />
              <div className="dac-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="dac-h-btns">
                  <i className="dac-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="dac-b-sec light">{design.hero.ctaSecondary}</i>
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'swiss' ? (
            <div className="dac-h-swiss">
              <div className="dac-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="dac-h-btns">
                  <i className="dac-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="dac-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="dac-swiss-media">
                <img src={getCafePhotoUrl(p0.image, 560, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <div className="dac-swiss-meta"><span>FIG. 01</span><span>{p0.category.toUpperCase()}</span></div>
              </div>
            </div>
          ) : design.heroStyle === 'arch' ? (
            <div className="dac-h-arch">
              <div className="dac-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="dac-h-btns">
                  <i className="dac-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="dac-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="dac-arch-frame">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.category}</span>
              </div>
            </div>
          ) : design.heroStyle === 'cyber' ? (
            <div className="dac-h-cyber">
              <div className="dac-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="dac-h-btns">
                  <i className="dac-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="dac-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="dac-node-card">
                <img src={getCafePhotoUrl(p0.image, 560, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <div className="dac-node-pills">
                  {p0.delivered.slice(0, 3).map(d => <i key={d}>{d}</i>)}
                </div>
              </div>
            </div>
          ) : design.heroStyle === 'mosaic' ? (
            <div className="dac-h-mosaic">
              <div className="dac-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="dac-h-btns">
                  <i className="dac-b-pri">{design.hero.ctaPrimary}</i>
                </div>
              </div>
              <div className="dac-mosaic-grid">
                <img className="m-a" src={getCafePhotoUrl(p0.image, 480, 78)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <img src={getCafePhotoUrl(p1.image, 360, 76)} alt={p1.name} loading="lazy" onError={e => handleCafeImageError(e, p1.name)} />
                <img src={getCafePhotoUrl(p2.image, 360, 76)} alt={p2.name} loading="lazy" onError={e => handleCafeImageError(e, p2.name)} />
              </div>
            </div>
          ) : (
            <div className="dac-h-split">
              <div className="dac-h-copy">
                <small>{design.hero.eyebrow}</small>
                <strong>{design.hero.headline.split('\n').map((l, i) => <span key={i}>{l}</span>)}</strong>
                <p>{design.hero.subcopy}</p>
                <div className="dac-h-btns">
                  <i className="dac-b-pri">{design.hero.ctaPrimary}</i>
                  <i className="dac-b-sec">{design.hero.ctaSecondary}</i>
                </div>
              </div>
              <div className="dac-split-img">
                <img src={getCafePhotoUrl(p0.image, 620, 80)} alt={p0.name} loading="lazy" onError={e => handleCafeImageError(e, p0.name)} />
                <span>{p0.category}</span>
              </div>
            </div>
          )}

          {/* Case Study Shelf inside mockup */}
          <div className="dac-shelf">
            <div className="dac-shelf-head">
              <b>{design.shelfTitle}</b>
              <span>All Cases ({design.projects.length}) <ArrowRight size={7} /></span>
            </div>
            <div className="dac-proj-grid">
              {preview.map(item => (
                <div className="dac-proj" key={item.id}>
                  <div className="dac-proj-img">
                    <img src={getCafePhotoUrl(item.image, 360, 75)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
                    <span className="dac-proj-tag">{item.category}</span>
                  </div>
                  <div className="dac-proj-body">
                    <strong>{item.name}</strong>
                    <span className="dac-proj-meta">{item.client}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dac-foot">
            <span>{design.brand} · {design.domain}</span>
            <span>Fictional agency demo data</span>
          </div>
        </div>
      </div>

      {/* Portfolio Metadata */}
      <div className="dac-meta">
        <div className="dac-meta-top">
          <div>
            <span className="dac-num">CONCEPT {design.number}</span>
            <h3>{design.name}</h3>
          </div>
          <span className="dac-cat-pill">{design.designCategory}</span>
        </div>
        <p>{design.description}</p>
        <div className="dac-tags">
          {design.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <div className="dac-meta-foot">
          <span className="dac-pages-count">{design.pages.length} interactive website previews</span>
          <button type="button" className="dac-open-btn" onClick={() => onOpen(design, 0)}>
            View Website <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
