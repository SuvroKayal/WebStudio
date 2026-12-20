import { useEffect, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Coffee, MapPin, Menu, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { cafeDesigns } from '../data/cafeDesigns.js'
import './CafeCategory.css'
import './CafePreview.css'

const photo = (id, w = 1100) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`

function CafeHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  return <header className="cafe-topbar">
    <a className="cafe-back" href="/#categories"><ArrowLeft size={16} /> Back to Categories</a>
    <a className="cafe-wordmark" href="#cafe-designs">CAFÉ / 10</a>
    <button className="cafe-menu-toggle" aria-label="Toggle cafe navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    <nav className={menuOpen ? 'cafe-nav cafe-nav-open' : 'cafe-nav'}>
      <a href="#cafe-designs" onClick={() => setMenuOpen(false)}>The collection</a>
      <a href="#cafe-story" onClick={() => setMenuOpen(false)}>Our approach</a>
      <a className="cafe-contact-link" href="mailto:hello@webstudio.design">Start a project <ArrowUpRight size={14} /></a>
    </nav>
  </header>
}

function CafeHero() {
  return <section className="cafe-hero">
    <img className="cafe-hero-image" src={photo('photo-1495474472287-4d71bcdd2085', 1800)} alt="Freshly brewed coffee on a cafe table" />
    <div className="cafe-hero-tint" />
    <div className="cafe-hero-copy">
      <motion.p className="cafe-overline" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>A WebStudio category collection <span>·</span> 2025</motion.p>
      <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }}>Made for the<br /><em>love of coffee.</em></motion.h1>
      <motion.p className="cafe-hero-description" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .18 }}>Ten distinct cafe identities. Each one designed to make a first visit feel like a favorite ritual.</motion.p>
      <motion.a className="cafe-hero-button" href="#cafe-designs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .3 }}>Explore the collection <ArrowDown size={15} /></motion.a>
    </div>
    <span className="cafe-hero-side-note"><MapPin size={13} /> Independent cafe concepts, made with care</span>
    <div className="cafe-hero-index"><b>01—10</b><span>Different ways to welcome you in</span></div>
  </section>
}

function CafeIntro() {
  return <section className="cafe-intro" id="cafe-story">
    <div className="cafe-intro-mark"><Coffee size={24} strokeWidth={1.4} /><span>THE WEBSTUDIO<br />CAFÉ COLLECTION</span></div>
    <div className="cafe-intro-copy"><p className="cafe-kicker">A good cafe has a point of view.</p><h2>From the first pour to the last page, every detail should feel <em>like you.</em></h2></div>
    <p className="cafe-intro-note">Explore ten original directions for independent coffee shops and neighborhood favorites. Each concept pairs a distinctive visual identity with thoughtful, customer-first web design.</p>
  </section>
}

function CafePagePreview({ design, pageKey, label, onOpen }) {
  const page = design.pages[pageKey]
  const domain = design.brand.toLowerCase().replaceAll(' ', '').replaceAll('&', 'and').replaceAll('/', '')
  return <button className={`cafe-page-preview cafe-${design.palette} layout-${design.layout} preview-${pageKey}`} onClick={() => onOpen(design, pageKey)} aria-label={`Open ${design.name} ${label} preview`}>
    <div className="cafe-browser-bar"><span className="browser-dots"><i /><i /><i /></span><span>www.{domain}.com&nbsp; / &nbsp;{pageKey}</span><ArrowUpRight size={12} /></div>
    <div className={`cafe-mini-site mini-${pageKey}`}>
      <div className="cafe-mini-nav"><b>{design.brand}</b><span>MENU&nbsp;&nbsp;&nbsp; STORY&nbsp;&nbsp;&nbsp; VISIT</span><i><ArrowUpRight size={11} /></i></div>
      {pageKey === 'home' && <div className="mini-home-layout"><div className="mini-page-copy"><small>{page.kicker}</small><strong>{page.title}</strong><p>{page.copy}</p><span>{page.action}<ArrowRight size={11} /></span></div><div className="mini-photo-pair"><img src={photo(page.images[0], 660)} alt={`${design.name} cafe homepage photography`} loading="lazy"/><img src={photo(page.images[1], 500)} alt={`${design.name} coffee detail`} loading="lazy"/></div></div>}
      {pageKey === 'menu' && <div className="mini-menu-layout"><div className="mini-section-heading"><small>{page.kicker}</small><strong>{page.title}</strong><p>{page.copy}</p></div><div className="mini-menu-products">{page.images.map((image, index) => <div className="mini-product" key={image}><img src={photo(image, 540)} alt={`${design.name} ${index ? 'menu special' : 'signature menu item'}`} loading="lazy"/><span><b>{index ? 'Seasonal favorite' : 'House signature'}</b><i>{index ? '$8' : '$6'}</i></span></div>)}</div><span className="mini-menu-link">{page.action}<ArrowRight size={10}/></span></div>}
      {pageKey === 'about' && <div className="mini-about-layout"><div className="mini-page-copy"><small>{page.kicker}</small><strong>{page.title}</strong><p>{page.copy}</p><span>{page.action}<ArrowRight size={11} /></span></div><div className="mini-about-gallery"><img src={photo(page.images[0], 660)} alt={`${design.name} cafe story`} loading="lazy"/><img src={photo(page.images[1], 500)} alt={`${design.name} cafe interior`} loading="lazy"/><i>Made with care, always.</i></div></div>}
      <span className="mini-page-number">{design.number} <i>/</i> 10</span>
    </div>
    <span className="cafe-page-label">{label}<ArrowUpRight size={12}/></span>
  </button>
}

function CafePreview({ design, onOpen }) {
  return <motion.article className={`cafe-card cafe-${design.palette}`} layout initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .45 }}>
    <div className="cafe-preview-grid">{[['home', 'Homepage'], ['menu', 'Menu'], ['about', 'About']].map(([pageKey, label]) => <CafePagePreview key={pageKey} design={design} pageKey={pageKey} label={label} onOpen={onOpen} />)}</div>
    <div className="cafe-card-caption"><div><span className="cafe-card-number">{design.number} / 10</span><h3>{design.name}</h3></div><ArrowUpRight className="cafe-card-arrow" size={17} /></div>
    <p className="cafe-card-description">{design.description}</p>
    <div className="cafe-tags">{design.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
  </motion.article>
}

function CafeDetail({ design, pageKey, onClose }) {
  const page = design.pages[pageKey]
  useEffect(() => {
    const closeOnEscape = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', closeOnEscape)
    document.body.classList.add('cafe-modal-open')
    return () => { document.removeEventListener('keydown', closeOnEscape); document.body.classList.remove('cafe-modal-open') }
  }, [onClose])

  return <div className="cafe-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <motion.section className={`cafe-modal cafe-${design.palette}`} role="dialog" aria-modal="true" aria-labelledby="cafe-modal-title" initial={{ opacity: 0, y: 18, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}>
      <button className="cafe-modal-close" onClick={onClose} aria-label="Close concept preview"><X size={19} /></button>
      <div className="cafe-modal-visual">
        <div className="cafe-modal-photo-grid"><img src={photo(page.images[0], 1100)} alt={`${design.name} ${pageKey} photography`} /><img src={photo(page.images[1], 800)} alt={`${design.name} cafe detail`} /></div><div className="cafe-modal-wash" />
        <div className="cafe-modal-site-nav"><b>{design.brand}</b><span>MENU&nbsp;&nbsp;&nbsp; OUR STORY&nbsp;&nbsp;&nbsp; VISIT</span><button>Reserve a table <ArrowUpRight size={13} /></button></div>
        <div className="cafe-modal-hero-copy"><small>{page.kicker}</small><h2>{page.title}</h2><p>{page.copy}</p><a href="mailto:hello@webstudio.design">{page.action} <ArrowRight size={14} /></a></div>
        <span className="cafe-modal-count">{design.number} <i>/</i> 10</span>
      </div>
      <div className="cafe-modal-info"><div><span className="cafe-kicker">{labelFor(pageKey)} · Concept {design.number}</span><h2 id="cafe-modal-title">{design.name}</h2><p>{design.description}</p></div><div className="cafe-modal-tags">{design.tags.map(tag => <span key={tag}><Check size={13} />{tag}</span>)}</div><a className="cafe-project-link" href="mailto:hello@webstudio.design?subject=Cafe%20website%20design">Build a cafe website like this <ArrowRight size={15} /></a></div>
    </motion.section>
  </div>
}

function labelFor(pageKey) { return ({ home: 'Homepage', menu: 'Menu', about: 'About' })[pageKey] }

export default function CafeCategory() {
  const [selected, setSelected] = useState(null)
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [])
  return <div className="cafe-page"><CafeHeader /><main><CafeHero /><CafeIntro /><section className="cafe-collection" id="cafe-designs"><div className="cafe-collection-head"><div><p className="cafe-kicker">The complete collection</p><h2>Ten ways to make<br /><em>coffee memorable.</em></h2></div><p>Every cafe has its own kind of magic. Find the visual direction that feels right for yours.</p><span className="cafe-collection-count">10 <i>original concepts</i></span></div><div className="cafe-grid">{cafeDesigns.map(design => <CafePreview key={design.number} design={design} onOpen={(selectedDesign, pageKey) => setSelected({ design: selectedDesign, pageKey })} />)}</div></section><section className="cafe-endnote"><span>GOOD COFFEE. GOOD DESIGN.</span><a href="/#categories">Back to Categories <ArrowUpRight size={14} /></a></section></main><footer className="cafe-footer"><a className="cafe-back" href="/#home"><ArrowLeft size={15} /> WebStudio</a><span>Thoughtfully made for independent businesses.</span><span>© 2025 WebStudio</span></footer>{selected && <CafeDetail design={selected.design} pageKey={selected.pageKey} onClose={() => setSelected(null)} />}</div>
}
