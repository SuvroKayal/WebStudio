import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronLeft, ChevronRight, Mail, MapPin, Maximize2, Menu, Minimize2,
  MoveHorizontal, Phone, RotateCcw, Send, Sparkles, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { budgetRangesINR, designStylesList, propertySizes } from '../data/interiorDesignPortfolio.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/InteriorDesignThemes.css'

const VIEW_ANGLES = [
  { label: 'Wide Room View', pos: 'center center', scale: 1 },
  { label: 'Lighting & Upper Detail', pos: '50% 18%', scale: 1.48 },
  { label: 'Material & Joinery Crop', pos: '76% 78%', scale: 1.56 },
]

export default function InteriorDesignViewer({ design, initialPageIndex = 0, onClose }) {
  const [pageIdx, setPageIdx] = useState(
    Math.min(Math.max(0, initialPageIndex), Math.max(0, design.pages.length - 1))
  )
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  // Interactive Before & After slider position (0–100)
  const [sliderPos, setSliderPos] = useState(50)
  const baDragging = useRef(false)
  const baStageRef = useRef(null)

  // Room filter inside projects
  const [roomFilter, setRoomFilter] = useState('All')

  // Project Details modal (same-project framing angles)
  const [detailProject, setDetailProject] = useState(null)
  const [angleIdx, setAngleIdx] = useState(0)

  // Consultation request demo form
  const [consultForm, setConsultForm] = useState({
    name: '',
    phone: '',
    service: design.services[0]?.name || 'Complete Home Interior Design',
    roomType: 'Living Room + Kitchen',
    propertySize: propertySizes[2],
    budget: budgetRangesINR[2],
    style: designStylesList[1],
    notes: '',
  })
  const [consultConfirm, setConsultConfirm] = useState(null)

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
        if (detailProject) { setDetailProject(null); return }
        onClose()
      } else if (!detailProject && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (e.key === 'ArrowRight') goPage(pageIdx + 1)
        else if (e.key === 'ArrowLeft') goPage(pageIdx - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailProject, goPage, onClose, pageIdx])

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
    if (e.target.closest?.('.idv-ba-stage')) return
    swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = e => {
    if (swipeRef.current.x === null || detailProject) return
    const dx = e.changedTouches[0].clientX - swipeRef.current.x
    const dy = e.changedTouches[0].clientY - swipeRef.current.y
    swipeRef.current = { x: null, y: null }
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goPage(dx < 0 ? pageIdx + 1 : pageIdx - 1)
    }
  }

  // Draggable Before & After pointer handling
  const updateSliderFromClientX = useCallback(clientX => {
    const rect = baStageRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0) return
    const pct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    setSliderPos(pct)
  }, [])

  const roomTypes = useMemo(() => ['All', ...new Set(design.projects.map(p => p.roomType))], [design.projects])
  const filteredProjects = useMemo(() => (
    roomFilter === 'All' ? design.projects : design.projects.filter(p => p.roomType === roomFilter)
  ), [design.projects, roomFilter])

  const currentPage = design.pages[pageIdx]

  const renderProjectCard = proj => (
    <article className="idv-card" key={proj.id}>
      <div className="idv-card-media" onClick={() => { setDetailProject(proj); setAngleIdx(0) }}>
        <img src={getCafePhotoUrl(proj.image, 620, 82)} alt={proj.name} loading="lazy" onError={e => handleCafeImageError(e, proj.name)} />
        <span className="idv-card-badge">{proj.roomType}</span>
      </div>
      <div className="idv-card-body">
        <span className="idv-card-type">{proj.concept} · {proj.area}</span>
        <h3>{proj.name}</h3>
        <span className="idv-card-meta"><MapPin size={11} style={{ verticalAlign: -1 }} /> {proj.location}</span>
        <p className="idv-card-desc">{proj.desc}</p>
        <div className="idv-palette-row" aria-label="Project colour palette">
          <span style={{ fontSize: 10, color: 'var(--id-muted)', fontWeight: 700 }}>Palette:</span>
          {proj.palette.map(hex => <i className="idv-swatch" key={hex} style={{ background: hex }} title={hex} />)}
        </div>
        <div className="idv-card-mats">
          {proj.materials.map(m => <i key={m}>{m}</i>)}
        </div>
        <div className="idv-card-foot">
          <div className="idv-budget">
            <strong>{formatINR(proj.budget)}</strong>
            <small>Sample ₹ project budget</small>
          </div>
          <button type="button" className="idv-btn primary" onClick={() => { setDetailProject(proj); setAngleIdx(0) }}>
            Inspect
          </button>
        </div>
      </div>
    </article>
  )

  const renderBeforeAfter = () => {
    const ba = design.beforeAfter
    return (
      <section className="idv-ba-wrap">
        <div className="idv-section-head">
          <div>
            <span className="idv-eyebrow"><MoveHorizontal size={12} /> INTERACTIVE TRANSFORMATION</span>
            <h2 className="idv-h2">{ba.title}</h2>
            <p className="idv-sub">{ba.note}</p>
          </div>
          <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: 'var(--id-accent)', fontWeight: 700 }}>
            {Math.round(sliderPos)}% Before / {Math.round(100 - sliderPos)}% After
          </span>
        </div>

        <div
          ref={baStageRef}
          className="idv-ba-stage"
          onPointerDown={e => {
            baDragging.current = true
            e.currentTarget.setPointerCapture?.(e.pointerId)
            updateSliderFromClientX(e.clientX)
          }}
          onPointerMove={e => {
            if (baDragging.current) updateSliderFromClientX(e.clientX)
          }}
          onPointerUp={() => { baDragging.current = false }}
          onPointerCancel={() => { baDragging.current = false }}
        >
          {/* After (full underneath) */}
          <img src={getCafePhotoUrl(ba.afterImg, 1180, 84)} alt={ba.afterLabel} onError={e => handleCafeImageError(e, ba.afterLabel)} />

          {/* Before (clipped overlay) */}
          <div className="idv-ba-before" style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}>
            <img src={getCafePhotoUrl(ba.beforeImg, 1180, 84)} alt={ba.beforeLabel} style={{ filter: 'grayscale(0.35) contrast(0.95)' }} onError={e => handleCafeImageError(e, ba.beforeLabel)} />
          </div>

          <span className="idv-ba-pill left">{ba.beforeLabel}</span>
          <span className="idv-ba-pill right">{ba.afterLabel}</span>

          <div className="idv-ba-handle" style={{ left: `${sliderPos}%` }}>
            <div className="idv-ba-knob"><MoveHorizontal size={17} /></div>
          </div>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={sliderPos}
          onChange={e => setSliderPos(Number(e.target.value))}
          className="idv-ba-range"
          aria-label="Before and after comparison slider"
        />
      </section>
    )
  }

  const renderHero = () => {
    const p0 = design.projects[0]
    const p1 = design.projects[1]
    const p2 = design.projects[2]

    if (design.heroStyle === 'full-editorial') {
      return (
        <section className="idv-hero-full">
          <img src={getCafePhotoUrl(p0.image, 1320, 84)} alt={design.brand} onError={e => handleCafeImageError(e, design.brand)} />
          <div className="idv-hero-scrim" />
          <div className="idv-hero-full-copy">
            <span className="idv-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p>{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="idv-btn primary" onClick={() => goToMode('projects')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="idv-btn light" onClick={() => goToMode('consult')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
        </section>
      )
    }
    if (design.heroStyle === 'mosaic-editorial' || design.heroStyle === 'grid-studio') {
      return (
        <section className="idv-hero-mosaic">
          <div>
            <span className="idv-eyebrow">{design.hero.eyebrow}</span>
            <h1>{design.hero.headline.replace('\n', ' ')}</h1>
            <p className="idv-sub">{design.hero.subcopy}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              <button type="button" className="idv-btn primary" onClick={() => goToMode('projects')}>{design.hero.ctaPrimary}</button>
              <button type="button" className="idv-btn" onClick={() => goToMode('consult')}>{design.hero.ctaSecondary}</button>
            </div>
          </div>
          <div className="idv-mosaic-grid">
            <img className="m-a" src={getCafePhotoUrl(p0.image, 760, 82)} alt={p0.name} onClick={() => { setDetailProject(p0); setAngleIdx(0) }} onError={e => handleCafeImageError(e, p0.name)} />
            <img src={getCafePhotoUrl(p1.image, 520, 80)} alt={p1.name} onClick={() => { setDetailProject(p1); setAngleIdx(0) }} onError={e => handleCafeImageError(e, p1.name)} />
            <img src={getCafePhotoUrl(p2.image, 520, 80)} alt={p2.name} onClick={() => { setDetailProject(p2); setAngleIdx(0) }} onError={e => handleCafeImageError(e, p2.name)} />
          </div>
        </section>
      )
    }
    return (
      <section className="idv-hero-split">
        <div>
          <span className="idv-eyebrow">{design.hero.eyebrow}</span>
          <h1>{design.hero.headline.replace('\n', ' ')}</h1>
          <p>{design.hero.subcopy}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="idv-btn primary" onClick={() => goToMode('projects')}>{design.hero.ctaPrimary}</button>
            <button type="button" className="idv-btn" onClick={() => goToMode('transform')}>Before & After</button>
          </div>
        </div>
        <div className={`idv-hero-split-img ${design.heroStyle === 'arch-split' ? 'arch' : ''}`}>
          <img src={getCafePhotoUrl(p0.image, 880, 84)} alt={p0.name} onError={e => handleCafeImageError(e, p0.name)} />
          <span>{p0.name} · {p0.area}</span>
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
            <div className="idv-section-head" style={{ marginBottom: 14 }}>
              <div>
                <span className="idv-eyebrow">SELECTED COMMISSIONS</span>
                <h2 className="idv-h2">{design.shelfTitle}</h2>
              </div>
              <button type="button" className="idv-btn" onClick={() => goToMode('projects')}>View All ({design.projects.length})</button>
            </div>
            <div className="idv-grid">{design.projects.slice(0, 6).map(renderProjectCard)}</div>
          </section>
          {renderBeforeAfter()}
        </>
      )
    }

    if (mode === 'projects') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="idv-section-head">
            <div>
              <span className="idv-eyebrow">{design.brand} · PROJECT ARCHIVE</span>
              <h2 className="idv-h2">Featured Interior Projects</h2>
              <p className="idv-sub">Click any project to open multi-view inspection, palette swatches, materials, and design highlights.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {roomTypes.map(r => (
                <button key={r} type="button" className={`idv-btn ${roomFilter === r ? 'primary' : ''}`} style={{ padding: '6px 12px', fontSize: 11.5 }} onClick={() => setRoomFilter(r)}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="idv-grid">{filteredProjects.map(renderProjectCard)}</div>
        </section>
      )
    }

    if (mode === 'transform') return renderBeforeAfter()

    if (mode === 'services') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="idv-eyebrow">STUDIO CAPABILITIES</span>
            <h2 className="idv-h2">Interior Design Services</h2>
            <p className="idv-sub">Select a service below to pre-fill the frontend consultation request form.</p>
          </div>
          <div className="idv-two-col">
            {design.services.map((s, i) => (
              <div className="idv-panel" key={s.name}>
                <span className="idv-eyebrow">SERVICE {String(i + 1).padStart(2, '0')}</span>
                <h3>{s.name}</h3>
                <p className="idv-sub" style={{ margin: 0 }}>{s.desc}</p>
                <button
                  type="button"
                  className="idv-btn primary"
                  style={{ alignSelf: 'flex-start', marginTop: 6 }}
                  onClick={() => {
                    setConsultForm(f => ({ ...f, service: s.name }))
                    showToast(`Selected "${s.name}"`)
                    goToMode('consult')
                  }}
                >
                  Request {s.name}
                </button>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'materials') {
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="idv-eyebrow">SURFACE & TEXTURE LIBRARY</span>
            <h2 className="idv-h2">Materials, Wood & Finishes</h2>
          </div>
          <div className="idv-four-col">
            {design.materials.map(m => (
              <div className="idv-panel" key={m.name}>
                <div className="idv-mat-chip" style={{ background: m.swatch }} />
                <h3 style={{ fontSize: 16 }}>{m.name}</h3>
                <p className="idv-sub" style={{ margin: 0, fontSize: 12.2 }}>{m.note}</p>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 10, color: 'var(--id-accent)' }}>{m.swatch.toUpperCase()}</span>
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
            <span className="idv-eyebrow">STUDIO WORKFLOW</span>
            <h2 className="idv-h2">How We Design Your Space</h2>
          </div>
          <div className="idv-four-col">
            {design.process.map(st => (
              <div className="idv-panel" key={st.step}>
                <span className="idv-eyebrow">STEP {st.step}</span>
                <h3>{st.title}</h3>
                <p className="idv-sub" style={{ margin: 0, fontSize: 12.5 }}>{st.detail}</p>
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
            <span className="idv-eyebrow">DESIGN LEADERSHIP · FICTIONAL TEAM</span>
            <h2 className="idv-h2">Meet the Studio Team</h2>
          </div>
          <div className="idv-three-col">
            {design.team.map(t => (
              <div className="idv-panel" key={t.name}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="idv-avatar">{t.initials}</div>
                  <div>
                    <strong style={{ display: 'block', fontSize: 15 }}>{t.name}</strong>
                    <span style={{ fontSize: 11.5, color: 'var(--id-muted)' }}>{t.role}</span>
                  </div>
                </div>
                <span className="idv-card-type">Specialty: {t.specialty}</span>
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
            <span className="idv-eyebrow">CLIENT VOICES (DEMO)</span>
            <h2 className="idv-h2">Words From Homeowners & Founders</h2>
          </div>
          <div className="idv-two-col">
            {design.testimonials.map(tm => (
              <div className="idv-panel" key={tm.client}>
                <Sparkles size={16} color="var(--id-accent)" />
                <p style={{ margin: 0, fontFamily: 'var(--id-font)', fontSize: 19, lineHeight: 1.45 }}>“{tm.quote}”</p>
                <span style={{ fontSize: 12, color: 'var(--id-muted)', fontWeight: 700 }}>{tm.client} · {tm.project}</span>
              </div>
            ))}
          </div>
        </section>
      )
    }

    if (mode === 'about') {
      return (
        <section className="idv-two-col">
          <div className="idv-panel">
            <span className="idv-eyebrow">ABOUT {design.brand}</span>
            <h2 className="idv-h2">{design.about.title}</h2>
            <p className="idv-sub">{design.about.body}</p>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.9 }}>
              {design.about.highlights.map(h => <li key={h}>{h}</li>)}
            </ul>
            <div style={{ display: 'grid', gap: 8, marginTop: 8, fontSize: 12.5, color: 'var(--id-muted)' }}>
              <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
              <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
              <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
            </div>
          </div>
          <div className="idv-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <img src={getCafePhotoUrl(design.projects[0].image, 840, 82)} alt={design.brand} style={{ width: '100%', height: '100%', minHeight: 280, objectFit: 'cover' }} onError={e => handleCafeImageError(e, design.brand)} />
          </div>
        </section>
      )
    }

    // consult / enquiry
    return (
      <section className="idv-two-col">
        <div className="idv-panel">
          <span className="idv-eyebrow">BOOK A DESIGN CONSULTATION · DEMO</span>
          <h2 className="idv-h2">Tell Us About Your Space</h2>
          <p className="idv-sub">Choose your service, property size, sample budget range in ₹ INR, and preferred aesthetic to preview our consultation flow.</p>
          <div style={{ display: 'grid', gap: 8, fontSize: 12.5, color: 'var(--id-muted)' }}>
            <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {design.contact.address}</span>
            <span><Phone size={13} style={{ verticalAlign: -2 }} /> {design.contact.phone}</span>
            <span><Mail size={13} style={{ verticalAlign: -2 }} /> {design.contact.email}</span>
          </div>
          <div className="idv-disclaimer">{design.contact.hours} · Frontend demo only — no real appointment is booked or transmitted.</div>
        </div>
        <div className="idv-panel">
          {consultConfirm ? (
            <div className="idv-confirm">
              <strong><Check size={15} /> Consultation Request Logged (Demo · {consultConfirm})</strong>
              <div>
                Service: {consultForm.service}<br />
                Scope: {consultForm.propertySize} · {consultForm.roomType}<br />
                Budget: {consultForm.budget} · Style: {consultForm.style}<br />
                Client: {consultForm.name}
              </div>
              <button type="button" className="idv-btn" style={{ marginTop: 10 }} onClick={() => setConsultConfirm(null)}>Submit Another Demo</button>
            </div>
          ) : (
            <form className="idv-form" onSubmit={e => { e.preventDefault(); setConsultConfirm(`#ID-${Math.floor(1000 + Math.random() * 8999)}`); showToast('Demo consultation request submitted') }}>
              <div className="idv-form-row">
                <div className="idv-field"><label>Your Name</label><input required value={consultForm.name} onChange={e => setConsultForm(v => ({ ...v, name: e.target.value }))} placeholder="Enter your name" /></div>
                <div className="idv-field"><label>Phone Number</label><input required value={consultForm.phone} onChange={e => setConsultForm(v => ({ ...v, phone: e.target.value }))} placeholder="+91 98XXX XXXXX" /></div>
              </div>
              <div className="idv-form-row">
                <div className="idv-field">
                  <label>Service</label>
                  <select value={consultForm.service} onChange={e => setConsultForm(v => ({ ...v, service: e.target.value }))}>
                    {design.services.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div className="idv-field">
                  <label>Property Size</label>
                  <select value={consultForm.propertySize} onChange={e => setConsultForm(v => ({ ...v, propertySize: e.target.value }))}>
                    {propertySizes.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="idv-form-row">
                <div className="idv-field">
                  <label>Sample Budget Range (₹)</label>
                  <select value={consultForm.budget} onChange={e => setConsultForm(v => ({ ...v, budget: e.target.value }))}>
                    {budgetRangesINR.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="idv-field">
                  <label>Preferred Style</label>
                  <select value={consultForm.style} onChange={e => setConsultForm(v => ({ ...v, style: e.target.value }))}>
                    {designStylesList.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              </div>
              <div className="idv-field"><label>Room / Project Notes</label><textarea rows={3} value={consultForm.notes} onChange={e => setConsultForm(v => ({ ...v, notes: e.target.value }))} placeholder="Kitchen, living room, bedrooms, lighting wishes..." /></div>
              <button type="submit" className="idv-btn primary"><Send size={13} /> Submit Demo Consultation</button>
            </form>
          )}
        </div>
      </section>
    )
  }

  return (
    <div className={`idv-overlay idv-theme-${design.palette}`} role="dialog" aria-modal="true" aria-label={`${design.name} website presentation`}>
      <div className="idv-shell" ref={shellRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* Toolbar */}
        <header className="idv-bar">
          <div className="idv-bar-left">
            <strong>{design.brand}</strong>
            <span>— {design.name} · {currentPage.name}</span>
            <i className="idv-demo-tag">FICTIONAL DEMO DATA</i>
          </div>

          <div className="idv-bar-mid">
            <button type="button" className="idv-icon-btn" onClick={() => goPage(pageIdx - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button>
            <span className="idv-counter">{pageIdx + 1} / {design.pages.length}</span>
            <button type="button" className="idv-icon-btn" onClick={() => goPage(pageIdx + 1)} aria-label="Next page"><ChevronRight size={15} /></button>
          </div>

          <div className="idv-bar-right">
            <button type="button" className="idv-icon-btn" onClick={() => setZoom(z => Math.max(0.75, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><ZoomOut size={13} /></button>
            <button type="button" className="idv-icon-btn" onClick={() => setZoom(1)} aria-label="Reset zoom"><RotateCcw size={12} /> {Math.round(zoom * 100)}%</button>
            <button type="button" className="idv-icon-btn" onClick={() => setZoom(z => Math.min(1.2, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><ZoomIn size={13} /></button>
            <button type="button" className="idv-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            <button type="button" className="idv-icon-btn idv-close" onClick={onClose} aria-label="Close presentation"><X size={14} /> Close</button>
          </div>
        </header>

        {/* Scrollable Website Canvas */}
        <div className="idv-stage">
          <button type="button" className="idv-side-nav idv-side-prev" onClick={() => goPage(pageIdx - 1)} aria-label="Previous website page"><ChevronLeft size={20} /></button>
          <button type="button" className="idv-side-nav idv-side-next" onClick={() => goPage(pageIdx + 1)} aria-label="Next website page"><ChevronRight size={20} /></button>

          <div className="idv-scroll" ref={scrollRef}>
            <div className="idv-canvas" style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
              <div className="idv-site-strip">
                <span>{design.promoStrip}</span>
                <span>Sample Budgets in ₹ INR</span>
              </div>

              <nav className="idv-site-nav">
                <button type="button" className="idv-site-brand" onClick={() => goPage(0)}>
                  <i /> {design.brand}
                </button>
                <div className={`idv-site-links ${mobileNavOpen ? 'open' : ''}`}>
                  {design.pages.slice(0, 7).map((p, i) => (
                    <button key={p.id} type="button" className={i === pageIdx ? 'on' : ''} onClick={() => goPage(i)}>
                      {p.name}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="idv-pill-btn" onClick={() => goToMode('consult')}>Consult</button>
                  <button type="button" className="idv-mob-toggle" onClick={() => setMobileNavOpen(o => !o)} aria-label="Toggle site navigation">
                    <Menu size={16} />
                  </button>
                </div>
              </nav>

              <div className="idv-body">{renderPageContent()}</div>

              <footer className="idv-site-footer">
                <span>© {design.brand} ({design.domain}) — WebStudio Concept {design.number}</span>
                <span>Fictional interior design demo data only</span>
              </footer>
            </div>
          </div>
        </div>

        {/* Bottom Thumbnails */}
        <div className="idv-thumbs" ref={thumbsRef} role="tablist" aria-label="Website page previews">
          {design.pages.map((p, i) => (
            <button
              key={p.id}
              data-slide-idx={i}
              type="button"
              role="tab"
              aria-selected={i === pageIdx}
              className={`idv-thumb ${i === pageIdx ? 'on' : ''}`}
              onClick={() => goPage(i)}
            >
              <b>{String(i + 1).padStart(2, '0')}</b> {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Project Details Modal — Same-project multi-view inspection */}
      {detailProject && (
        <div className="idv-modal-bg" onClick={() => setDetailProject(null)}>
          <div className="idv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={`${detailProject.name} details`}>
            <div className="idv-modal-top">
              <div>
                <span className="idv-eyebrow">{detailProject.roomType} · {detailProject.concept}</span>
                <h2 className="idv-h2">{detailProject.name}</h2>
                <span className="idv-card-meta"><MapPin size={12} style={{ verticalAlign: -2 }} /> {detailProject.location} · {detailProject.area}</span>
              </div>
              <button type="button" className="idv-icon-btn idv-close" onClick={() => setDetailProject(null)} aria-label="Close project details"><X size={14} /></button>
            </div>

            <div className="idv-modal-grid">
              <div>
                <div className="idv-gallery-main">
                  <img
                    src={getCafePhotoUrl(detailProject.image, 1080, 84)}
                    alt={`${detailProject.name} — ${VIEW_ANGLES[angleIdx].label}`}
                    style={{ objectPosition: VIEW_ANGLES[angleIdx].pos, transform: `scale(${VIEW_ANGLES[angleIdx].scale})` }}
                    onError={e => handleCafeImageError(e, detailProject.name)}
                  />
                  <button type="button" className="idv-gallery-nav prev" onClick={() => setAngleIdx(i => (i - 1 + VIEW_ANGLES.length) % VIEW_ANGLES.length)} aria-label="Previous angle"><ChevronLeft size={16} /></button>
                  <button type="button" className="idv-gallery-nav next" onClick={() => setAngleIdx(i => (i + 1) % VIEW_ANGLES.length)} aria-label="Next angle"><ChevronRight size={16} /></button>
                  <span className="idv-gallery-label">{VIEW_ANGLES[angleIdx].label}</span>
                </div>
                <div className="idv-gallery-thumbs">
                  {VIEW_ANGLES.map((ang, i) => (
                    <button key={ang.label} type="button" className={i === angleIdx ? 'on' : ''} onClick={() => setAngleIdx(i)} title={ang.label}>
                      <img
                        src={getCafePhotoUrl(detailProject.image, 280, 72)}
                        alt={ang.label}
                        style={{ objectPosition: ang.pos, transform: `scale(${ang.scale})` }}
                        onError={e => handleCafeImageError(e, ang.label)}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="idv-panel">
                  <strong style={{ fontSize: 22 }}>{formatINR(detailProject.budget)}</strong>
                  <span style={{ fontSize: 11, color: 'var(--id-muted)' }}>Sample indicative ₹ budget (demo data)</span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--id-muted)' }}>{detailProject.desc}</p>
                  <div className="idv-palette-row">
                    <span style={{ fontSize: 11, color: 'var(--id-muted)', fontWeight: 700 }}>Palette:</span>
                    {detailProject.palette.map(hex => <i className="idv-swatch" key={hex} style={{ background: hex }} title={hex} />)}
                  </div>
                  <div className="idv-card-mats">
                    {detailProject.materials.map(m => <i key={m}>{m}</i>)}
                  </div>
                </div>

                <div className="idv-panel">
                  <span className="idv-eyebrow">DESIGN HIGHLIGHTS</span>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.85 }}>
                    {detailProject.highlights.map(h => <li key={h}>{h}</li>)}
                  </ul>
                  <button type="button" className="idv-btn primary" style={{ marginTop: 6 }} onClick={() => {
                    setConsultForm(f => ({ ...f, roomType: detailProject.roomType }))
                    setDetailProject(null)
                    goToMode('consult')
                  }}>
                    Book Consultation for Similar Space
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="idv-toast" role="status">{toast}</div>}
    </div>
  )
}
