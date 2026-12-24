import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronDown, ChevronLeft, ChevronRight, Mail, MapPin, Maximize2, Menu,
  Minimize2, Phone, RotateCcw, Send, Sparkles, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/DigitalAgencyThemes.css'

const VIEW_MODES = [
  { label: 'Full Showcase', pos: 'center center', scale: 1 },
  { label: 'Detail Crop', pos: '30% 25%', scale: 1.42 },
  { label: 'Visual Accent', pos: '75% 75%', scale: 1.5 },
]

export default function DigitalAgencyViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Portfolio filtering & FAQ accordion
  const [catFilter, setCatFilter] = useState('All')
  const [openFaq, setOpenFaq] = useState(0)

  // Project Detail modal (same-project framing gallery)
  const [detailCase, setDetailCase] = useState(null)
  const [viewIdx, setViewIdx] = useState(0)

  // Consultation booking / contact form with validation
  const [form, setForm] = useState({
    name: '',
    email: '',
    service: design.services[0]?.name || '',
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [confirmId, setConfirmId] = useState(null)

  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const shellRef = useRef(null)
  const scrollRef = useRef(null)
  const thumbsRef = useRef(null)
  const swipeRef = useRef({ x: null, y: null })

  const showToast = useCallback(msg => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }, [])

  const goPage = useCallback(idx => {
    const total = design.pages.length
    setPageIdx(((idx % total) + total) % total)
    setMobileNavOpen(false)
  }, [design.pages.length])

  const goToMode = useCallback(mode => {
    const idx = design.pages.findIndex(p => p.mode === mode)
    goPage(idx >= 0 ? idx : 0)
  }, [design.pages, goPage])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    const activeThumb = thumbsRef.current?.querySelector(`[data-slide-idx="${pageIdx}"]`)
    activeThumb?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [pageIdx])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (detailCase) { setDetailCase(null); return }
        onClose()
      } else if (!detailCase && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowRight') goPage(pageIdx + 1)
        else if (e.key === 'ArrowLeft') goPage(pageIdx - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailCase, goPage, onClose, pageIdx])

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await shellRef.current?.requestFullscreen?.()
      else await document.exitFullscreen?.()
    } catch {
      showToast('Fullscreen unavailable in this browser.')
    }
  }

  const onTouchStart = e => {
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeRef.current.x === null || detailCase) return
    const dx = e.changedTouches[0].clientX - swipeRef.current.x
    const dy = e.changedTouches[0].clientY - swipeRef.current.y
    swipeRef.current = { x: null, y: null }
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goPage(dx < 0 ? pageIdx + 1 : pageIdx - 1)
    }
  }

  const categories = useMemo(() => ['All', ...new Set(design.projects.map(p => p.category))], [design.projects])
  const filteredCases = useMemo(() => (
    catFilter === 'All' ? design.projects : design.projects.filter(p => p.category === catFilter)
  ), [catFilter, design.projects])

  const submitForm = e => {
    e.preventDefault()
    const nextErr = {}
    if (!form.name.trim()) nextErr.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErr.email = 'Enter a valid email address.'
    if (form.notes.trim().length < 8) nextErr.notes = 'Share a short project brief (8+ characters).'
    setErrors(nextErr)
    if (Object.keys(nextErr).length > 0) return
    setConfirmId(`#DA-${Math.floor(1000 + Math.random() * 8999)}`)
    showToast('Demo consultation request submitted')
  }

  const currentPage = design.pages[pageIdx]

  const renderCaseCard = item => (
    <article className="dav-card" key={item.id}>
      <div className="dav-card-media" onClick={() => { setDetailCase(item); setViewIdx(0) }}>
        <img src={getCafePhotoUrl(item.image, 620, 82)} alt={item.name} loading="lazy" onError={e => handleCafeImageError(e, item.name)} />
        <span className="dav-card-badge">{item.category}</span>
      </div>
      <div className="dav-card-body">
        <span className="dav-card-type">{item.client}</span>
        <h3>{item.name}</h3>
        <p className="dav-card-desc">{item.desc}</p>
        <div className="dav-tags">
          {item.delivered.map(d => <i key={d}>{d}</i>)}
        </div>
        <button type="button" className="dav-btn primary" style={{ marginTop: 6 }} onClick={() => { setDetailCase(item); setViewIdx(0) }}>
          View Case Study
        </button>
      </div>
    </article>
  )

  const renderHero = () => {
    const p0 = design.projects[0]
    const p1 = design.projects[1]
    const p2 = design.projects[2]

    if (design.heroStyle === 'reel') {
      return (
        <section className="dav-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="dav-hero-scrim" />
          <div className="dav-hero-full-copy">
            <span className="dav-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p>{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="dav-btn primary" onClick={() => goToMode('portfolio')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="dav-btn light" onClick={() => goToMode('contact')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }
    if (design.heroStyle === 'mosaic') {
      return (
        <section className="dav-hero-mosaic">
          <div>
            <span className="dav-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p className="dav-sub">{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              <button type="button" className="dav-btn primary" onClick={() => goToMode('portfolio')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="dav-btn" onClick={() => goToMode('contact')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="dav-mosaic-grid">
            <img className="m-a" src={getCafePhotoUrl(p0.image, 760, 82)} alt={p0.name} onClick={() => { setDetailCase(p0); setViewIdx(0) }} onError={e => handleCafeImageError(e, p0.name)} />
            <img src={getCafePhotoUrl(p1.image, 520, 80)} alt={p1.name} onClick={() => { setDetailCase(p1); setViewIdx(0) }} onError={e => handleCafeImageError(e, p1.name)} />
            <img src={getCafePhotoUrl(p2.image, 520, 80)} alt={p2.name} onClick={() => { setDetailCase(p2); setViewIdx(0) }} onError={e => handleCafeImageError(e, p2.name)} />
          </div>
        </section>
      )
    }
    return (
      <section className="dav-hero-split">
        <div>
          <span className="dav-eyebrow">{design.hero.eyebrow}</span>
          <h1>{design.hero.headline.replace('\n', ' ')}</h1>
          <p>{design.hero.subcopy}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="dav-btn primary" onClick={() => goToMode('portfolio')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="dav-btn" onClick={() => goToMode('services')}>Services</button>
          </div>
        </div>
        <div className={`dav-hero-split-img ${design.heroStyle === 'arch' ? 'arch' : ''}`}>
          <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <span>{p0.name} · {p0.category}</span>
        </div>
      </section>
    )
  }

  const renderPageContent = () => {
    const mode = currentPage.mode

    if (mode === 'home') {
      return (
        <>
          {renderHero()}
          <section>
            <div className="dav-section-head" style={{ marginBottom: 14 }}>
              <div>
                <span className="dav-eyebrow">SELECTED CASE STUDIES (DEMO)</span>
                <h2 className="dav-h2">{design.shelfTitle}</h2>
              </div>
              <button type="button" className="dav-btn" onClick={() => goToMode('portfolio')}>Explore All ({design.projects.length})</button>
            </div>
            <div className="dav-grid">{design.projects.slice(0, 6).map(renderCaseCard)}</div>
          </section>
        </>
      )
    }

    if (mode === 'portfolio') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="dav-section-head">
            <div>
              <span className="dav-eyebrow">{design.brand} · DEMO PORTFOLIO</span>
              <h2 className="dav-h2">Featured Case Studies</h2>
              <p className="dav-sub">All clients, objectives, and project visuals are fictional demonstration data.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {categories.map(c => (
                <button key={c} type="button" className={`dav-btn ${catFilter === c ? 'primary' : ''}`} style={{ padding: '6px 12px', fontSize: 11.5 }} onClick={() => setCatFilter(c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="dav-grid">{filteredCases.map(renderCaseCard)}</div>
        </section>
      )
    }

    if (mode === 'services') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="dav-eyebrow">AGENCY CAPABILITIES</span>
            <h2 className="dav-h2">Core Services & Disciplines</h2>
          </div>
          <div className="dav-two-col">
            {design.services.map((s, i) => (
              <div className="dav-panel" key={s.name}>
                <span className="dav-eyebrow">SERVICE {String(i + 1).padStart(2, '0')}</span>
                <h3>{s.name}</h3>
                <p className="dav-sub" style={{ margin: 0 }}>{s.desc}</p>
                <button
                  type="button"
                  className="dav-btn primary"
                  style={{ alignSelf: 'flex-start', marginTop: 6 }}
                  onClick={() => {
                    setForm(f => ({ ...f, service: s.name }))
                    showToast(`Selected "${s.name}"`)
                    goToMode('contact')
                  }}
                >
                  Enquire About {s.name}
                </button>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'process') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="dav-eyebrow">OPERATING MODEL</span>
            <h2 className="dav-h2">How We Deliver Work</h2>
          </div>
          <div className="dav-four-col">
            {design.process.map(st => (
              <div className="dav-panel" key={st.step}>
                <span className="dav-eyebrow">PHASE {st.step}</span>
                <h3>{st.title}</h3>
                <p className="dav-sub" style={{ margin: 0, fontSize: 12.5 }}>{st.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'packages') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="dav-eyebrow">INDICATIVE INR PRICING · DEMO</span>
            <h2 className="dav-h2">Service Packages</h2>
            <p className="dav-sub">Sample frontend pricing in Indian Rupees (₹) — illustrative demonstration figures only.</p>
          </div>
          <div className="dav-three-col">
            {design.packages.map((pkg, i) => (
              <div className="dav-panel" key={pkg.name} style={i === 1 ? { borderColor: 'var(--da-accent)' } : undefined}>
                <span className="dav-eyebrow">{i === 1 ? 'MOST POPULAR DEMO' : `TIER 0${i + 1}`}</span>
                <h3>{pkg.name}</h3>
                <strong style={{ fontSize: 26, fontFamily: 'var(--da-font)' }}>{formatINR(pkg.price)}</strong>
                <span style={{ fontSize: 11.5, color: 'var(--da-muted)' }}>per {pkg.period}</span>
                <ul style={{ margin: '6px 0 8px', paddingLeft: 18, fontSize: 13, lineHeight: 1.85 }}>
                  {pkg.items.map(it => <li key={it}>{it}</li>)}
                </ul>
                <button type="button" className="dav-btn primary" onClick={() => { setForm(f => ({ ...f, notes: `Interested in the ${pkg.name} demo package.` })); goToMode('contact') }}>
                  Select {pkg.name}
                </button>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'team') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="dav-eyebrow">FICTIONAL LEADERSHIP</span>
            <h2 className="dav-h2">Meet Our Team</h2>
          </div>
          <div className="dav-three-col">
            {design.team.map(t => (
              <div className="dav-panel" key={t.name}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="dav-avatar">{t.initials}</div>
                  <div>
                    <strong style={{ display: 'block', fontSize: 15 }}>{t.name}</strong>
                    <span style={{ fontSize: 11.5, color: 'var(--da-muted)' }}>{t.role}</span>
                  </div>
                </div>
                <span className="dav-card-type">Focus: {t.focus}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'testimonials') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="dav-eyebrow">CLIENT PERSPECTIVES (DEMO)</span>
            <h2 className="dav-h2">What Partners Say</h2>
          </div>
          <div className="dav-two-col">
            {design.testimonials.map(tm => (
              <div className="dav-panel" key={tm.client}>
                <Sparkles size={16} color="var(--da-accent)" />
                <p style={{ margin: 0, fontFamily: 'var(--da-font)', fontSize: 19, lineHeight: 1.45 }}>“{tm.quote}”</p>
                <span style={{ fontSize: 12, color: 'var(--da-muted)', fontWeight: 700 }}>{tm.client}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'faq') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="dav-eyebrow">FREQUENTLY ASKED QUESTIONS</span>
            <h2 className="dav-h2">Answers Before We Start</h2>
          </div>
          <div className="dav-faq-list">
            {design.faqs.map((item, idx) => (
              <div className="dav-faq-item" key={item.q}>
                <button type="button" className="dav-faq-q" aria-expanded={openFaq === idx} onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}>
                  <span>{item.q}</span>
                  <ChevronDown size={16} style={{ transform: openFaq === idx ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }} />
                </button>
                {openFaq === idx && <div className="dav-faq-a">{item.a}</div>}
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'about') {
      return (
        <section className="dav-two-col">
          <div className="dav-panel">
            <span className="dav-eyebrow">ABOUT {design.brand}</span>
            <h2 className="dav-h2">{design.about.title}</h2>
            <p className="dav-sub">{design.about.body}</p>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.9 }}>
              {design.about.highlights.map(h => <li key={h}>{h}</li>)}
            </ul>
            <div style={{ display: 'grid', gap: 8, marginTop: 8, fontSize: 12.5, color: 'var(--da-muted)' }}>
              <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
              <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
              <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
            </div>
          </div>
          <div className="dav-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <img src={getCafePhotoUrl(design.projects[0].image, 840, 82)} alt={design.brand} style={{ width: '100%', height: '100%', minHeight: 280, objectFit: 'cover' }} onError={e => handleCafeImageError(e, design.brand)} />
          </div>
        </section>
      )
    }

    // contact / consultation booking
    return (
      <section className="dav-two-col">
        <div className="dav-panel">
          <span className="dav-eyebrow">BOOK A CONSULTATION · DEMO</span>
          <h2 className="dav-h2">Start a Project With {design.brand}</h2>
          <p className="dav-sub">Validated frontend contact form. Submissions stay local and display a demo confirmation ID.</p>
          <div style={{ display: 'grid', gap: 8, fontSize: 12.5, color: 'var(--da-muted)' }}>
            <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
            <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
            <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
          </div>
          <div className="dav-disclaimer">{design.contact.hours} · Frontend showcase demo only — no real message is sent.</div>
        </div>
        <div className="dav-panel">
          {confirmId ? (
            <div className="dav-confirm">
              <strong><Check size={15} /> Consultation Request Logged (Demo · {confirmId})</strong>
              <div>Name: {form.name}<br />Service: {form.service}<br />Email: {form.email}</div>
              <button type="button" className="dav-btn" style={{ marginTop: 10 }} onClick={() => { setConfirmId(null); setForm({ name: '', email: '', service: design.services[0]?.name || '', notes: '' }) }}>
                Submit Another Demo
              </button>
            </div>
          ) : (
            <form className="dav-form" onSubmit={submitForm} noValidate>
              <div className="dav-form-row">
                <div className="dav-field">
                  <label>Full Name</label>
                  <input value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} placeholder="Your name" />
                  {errors.name && <span className="dav-err">{errors.name}</span>}
                </div>
                <div className="dav-field">
                  <label>Work Email</label>
                  <input type="email" value={form.email} onChange={e => setForm(v => ({ ...v, email: e.target.value }))} placeholder="you@company.com" />
                  {errors.email && <span className="dav-err">{errors.email}</span>}
                </div>
              </div>
              <div className="dav-field">
                <label>Service Focus</label>
                <select value={form.service} onChange={e => setForm(v => ({ ...v, service: e.target.value }))}>
                  {design.services.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                </select>
              </div>
              <div className="dav-field">
                <label>Project Brief</label>
                <textarea rows={4} value={form.notes} onChange={e => setForm(v => ({ ...v, notes: e.target.value }))} placeholder="Goals, timeline, scope..." />
                {errors.notes && <span className="dav-err">{errors.notes}</span>}
              </div>
              <button type="submit" className="dav-btn primary"><Send size={13} /> Send Demo Brief</button>
            </form>
          )}
        </div>
      </section>
    )
  }

  return (
    <div className={`dav-overlay dav-theme-${design.palette}`} role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="dav-shell" ref={shellRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* Toolbar */}
        <header className="dav-bar">
          <div className="dav-bar-left">
            <strong>{design.brand}</strong>
            <span>— {design.name} · {currentPage.name}</span>
            <i className="dav-demo-tag">FICTIONAL DEMO DATA</i>
          </div>

          <div className="dav-bar-mid">
            <button type="button" className="dav-icon-btn" onClick={() => goPage(pageIdx - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button>
            <span className="dav-counter">{pageIdx + 1} / {design.pages.length}</span>
            <button type="button" className="dav-icon-btn" onClick={() => goPage(pageIdx + 1)} aria-label="Next page"><ChevronRight size={15} /></button>
          </div>

          <div className="dav-bar-right">
            <button type="button" className="dav-icon-btn" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="dav-icon-btn" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={12} /> {Math.round(zoom * 100)}%</button>
            <button type="button" className="dav-icon-btn" onClick={() => setZoom(z => Math.min(1.2, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="dav-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="dav-icon-btn dav-close" onClick={onClose} aria-label="Close presentation"><X size={14} /> Close</button>
          </div>
        </header>

        {/* Stage */}
        <div className="dav-stage">
          <button type="button" className="dav-side-nav dav-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous website page"><ChevronLeft size={20} /></button>
          <button type="button" className="dav-side-nav dav-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next website page"><ChevronRight size={20} /></button>

          <div className="dav-scroll" ref={scrollRef}>
            <div className="dav-canvas" style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
              <div className="dav-site-strip">
                <span>{design.promoStrip}</span>
                <span>Sample Demo Showcase</span>
              </div>

              <nav className="dav-site-nav">
                <button type="button" className="dav-site-brand" onClick={() => goPage(0)}>
                  <i /> {design.brand}
                </button>
                <div className={`dav-site-links ${mobileNavOpen ? 'open' : ''}`}>
                  {design.pages.slice(0, 7).map((p, i) => (
                    <button key={p.id} type="button" className={i === pageIdx ? 'on' : ''} onClick={() => goPage(i)}>
                      {p.name}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="dav-pill-btn" onClick={() => goToMode('contact')}>Book Call</button>
                  <button type="button" className="dav-mob-toggle" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle site navigation">
                    <Menu size={16} />
                  </button>
                </div>
              </nav>

              <div className="dav-body">{renderPageContent()}</div>

              <footer className="dav-site-footer">
                <span>© {design.brand} ({design.domain}) — WebStudio Concept {design.number}</span>
                <span>Fictional digital agency demo data only</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Thumbnails */}
        <div className="dav-thumbs" ref={thumbsRef} role="tablist" aria-label="Website page previews">
          {design.pages.map((p, i) => (
            <button
              key={p.id}
              data-slide-idx={i}
              type="button"
              role="tab"
              aria-selected={i === pageIdx}
              className={`dav-thumb ${i === pageIdx ? 'on' : ''}`}
              onClick={() => goPage(i)}
            >
              <b>{String(i + 1).padStart(2, '0')}</b> {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Case Study Details Modal */}
      {detailCase && (
        <div className="dav-modal-bg" onClick={() => setDetailCase(null)}>
          <div className="dav-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={`${detailCase.name} case study`}>
            <div className="dav-modal-top">
              <div>
                <span className="dav-eyebrow">{detailCase.category} · {detailCase.client}</span>
                <h2 className="dav-h2">{detailCase.name}</h2>
              </div>
              <button type="button" className="dav-icon-btn dav-close" onClick={() => setDetailCase(null)} aria-label="Close case study"><X size={14} /></button>
            </div>

            <div className="dav-modal-grid">
              <div>
                <div className="dav-gallery-main">
                  <img
                    src={getCafePhotoUrl(detailCase.image, 1080, 84)}
                    alt={`${detailCase.name} — ${VIEW_MODES[viewIdx].label}`}
                    style={{ objectPosition: VIEW_MODES[viewIdx].pos, transform: `scale(${VIEW_MODES[viewIdx].scale})` }}
                    onError={e => handleCafeImageError(e, detailCase.name)}
                  />
                  <button type="button" className="dav-gallery-nav prev" onClick={() => setViewIdx(i => (i - 1 + VIEW_MODES.length) % VIEW_MODES.length)} aria-label="Previous view"><ChevronLeft size={16} /></button>
                  <button type="button" className="dav-gallery-nav next" onClick={() => setViewIdx(i => (i + 1) % VIEW_MODES.length)} aria-label="Next view"><ChevronRight size={16} /></button>
                  <span className="dav-gallery-label">{VIEW_MODES[viewIdx].label}</span>
                </div>
                <div className="dav-gallery-thumbs">
                  {VIEW_MODES.map((m, i) => (
                    <button key={m.label} type="button" className={i === viewIdx ? 'on' : ''} onClick={() => setViewIdx(i)}>
                      <img
                        src={getCafePhotoUrl(detailCase.image, 280, 72)}
                        alt={m.label}
                        style={{ objectPosition: m.pos, transform: `scale(${m.scale})` }}
                        onError={e => handleCafeImageError(e, m.label)}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="dav-panel">
                  <span className="dav-eyebrow">OBJECTIVE</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{detailCase.objective}</p>
                  <span className="dav-eyebrow" style={{ marginTop: 4 }}>CREATIVE APPROACH</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--da-muted)' }}>{detailCase.approach}</p>
                </div>
                <div className="dav-panel">
                  <span className="dav-eyebrow">SERVICES DELIVERED (DEMO)</span>
                  <div className="dav-tags">
                    {detailCase.delivered.map(d => <i key={d}>{d}</i>)}
                  </div>
                  <div className="dav-disclaimer">Fictional client & sample case study — no real-world achievements claimed.</div>
                  <button type="button" className="dav-btn primary" onClick={() => {
                    setForm(f => ({ ...f, notes: `Interested in work similar to ${detailCase.name}.` }))
                    setDetailCase(null)
                    goToMode('contact')
                  }}>
                    Request Similar Project
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="dav-toast" role="status">{toast}</div>}
    </div>
  )
}
