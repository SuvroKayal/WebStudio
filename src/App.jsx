import { motion } from 'framer-motion'
import {
  ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Bed, BookOpen, BriefcaseBusiness,
  Camera, CarFront, Check, ChevronDown, Code2, Coffee, CookingPot, Gem, GraduationCap,
  HardHat, House, Laptop, Lightbulb, Menu, Monitor, Rocket, Send, Settings, Shirt,
  ShoppingBag, ShoppingCart, Sofa, Sparkles, Store, Utensils, UsersRound, Video,
  WandSparkles, X, Youtube, Facebook, Instagram, Github, Linkedin, CupSoda, Dumbbell,
  Building2, ChefHat
} from 'lucide-react'
import { useState } from 'react'
import CafeCategory from './components/CafeCategory.jsx'
import RestaurantGallery from './components/RestaurantGallery.jsx'
import BakeryShowcase from './components/BakeryShowcase.jsx'
import HotelShowcase from './components/HotelShowcase.jsx'
import FoodDeliveryShowcase from './components/FoodDeliveryShowcase.jsx'

const categories = [
  ['Cafe', Coffee, 'orange'], ['Restaurant', Utensils, 'coral'], ['Bakery', CupSoda, 'pink'],
  ['Hotel & Resort', Bed, 'blue'], ['Food Delivery', ShoppingCart, 'orange'], ['Food Shop', ShoppingBag, 'coral'],
  ['Fashion Store', Shirt, 'cyan'], ['Jewellery Store', Gem, 'violet'], ['Electronics Store', Laptop, 'purple'],
  ['Furniture Store', Sofa, 'purple'], ['Real Estate', House, 'blue'], ['Interior Design', Lightbulb, 'yellow'],
  ['Digital Agency', WandSparkles, 'pink'], ['Automobile', CarFront, 'pink'], ['Construction', HardHat, 'yellow'],
  ['Service Company', Settings, 'blue'], ['School & College', GraduationCap, 'green'], ['Coaching Institute', BookOpen, 'blue'],
  ['Photography', Camera, 'cyan'], ['Personal Portfolio', UsersRound, 'purple'],
]

const featured = [
  { title: 'The Perfect\nCafe Experience', category: 'Cafe', icon: Coffee, img: 'photo-1445116572660-236099ec97a0', tone: 'warm' },
  { title: 'Taste the\nTradition', category: 'Restaurant', icon: Utensils, img: 'photo-1547592180-85f173990554', tone: 'food' },
  { title: 'New Fashion\nNew You', category: 'Fashion Store', icon: Shirt, img: 'photo-1483985988355-763728e1935b', tone: 'fashion' },
  { title: 'Stay in Luxury', category: 'Hotel', icon: Bed, img: 'photo-1571896349842-33c89424de2d', tone: 'hotel' },
  { title: 'Shop Smart\nLive Better', category: 'E-commerce', icon: ShoppingBag, img: 'photo-1490481651871-ab68de25d43d', tone: 'shop' },
]

const floatCards = [
  { cls: 'preview-food', label: 'Good Food\nGood Mood', img: 'photo-1547592180-85f173990554' },
  { cls: 'preview-gym', label: 'BE STRONGER', img: 'photo-1534438327276-14e5300c3a48' },
  { cls: 'preview-fashion', label: 'FASHION\nSTYLE', img: 'photo-1483985988355-763728e1935b' },
  { cls: 'preview-hotel', label: 'Luxury Stay\nExperience', img: 'photo-1571896349842-33c89424de2d' },
  { cls: 'preview-mini', label: 'Travel in style', img: 'photo-1517248135467-4c7edcad34c4' },
]

const photo = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`
const reveal = { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: .55, ease: 'easeOut' } } }

function Logo({ small = false }) {
  return <a className={`brand ${small ? 'brand-small' : ''}`} href="#home" aria-label="WebStudio home"><span className="brand-mark">W</span><span>WebStudio{small && <small>Creative Website Design Studio</small>}</span></a>
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const links = [['Home', '#home'], ['Categories', '#categories'], ['About', '#about'], ['Our Work', '#work'], ['Contact', '#contact']]
  return <header className="topbar"><div className="nav-inner"><Logo /><button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><nav className={open ? 'nav-links nav-open' : 'nav-links'}>{links.map(([label, href], i) => <a key={label} className={i === 0 ? 'active' : ''} href={href} onClick={() => setOpen(false)}>{label}{label === 'Categories' && <ChevronDown size={13} />}</a>)}</nav><a className="button nav-cta" href="#contact">Get Started <ArrowRight size={15} /></a></div></header>
}

function Hero() {
  return <section className="hero" id="home"><div className="hero-glow" /><div className="hero-inner">
    <motion.div className="hero-copy" initial="hidden" animate="visible" variants={reveal}>
      <div className="eyebrow"><span>✦</span> Frontend Showcase</div>
      <h1>Creative Website<br />Designs for <span className="gradient-text">Every</span> Business</h1>
      <p>Explore 20+ Stunning Frontend Designs and find the perfect<br className="desktop-break" /> style for your business. Your Vision, Our Design.</p>
      <div className="hero-actions"><a className="button primary" href="#categories">Explore Designs <ArrowRight size={17} /></a><a className="demo-link" href="#work"><span className="play"><Video size={17} fill="currentColor" /></span>Watch Demo</a></div>
      <div className="stats"><div><Gem /><span><b>20+</b><small>Categories</small></span></div><div><Monitor /><span><b>50+</b><small>Designs</small></span></div><div><Rocket /><span><b>100%</b><small>Frontend</small></span></div></div>
    </motion.div>
    <div className="hero-art" aria-label="Website design previews">
      <div className="orbit orbit-one" /><div className="orbit orbit-two" />
      <span className="spark spark-a">✦</span><span className="spark spark-b">✦</span><span className="spark spark-c">✦</span>
      {floatCards.map((card, i) => <motion.div key={card.cls} className={`preview ${card.cls}`} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .16 + i * .13, duration: .65 }}>
        <img src={photo(card.img, 700)} alt="" /><div className="preview-shade" /><div className="preview-brand">{i === 0 ? 'Anita' : i === 1 ? 'Vigor' : i === 2 ? 'Maven' : i === 3 ? 'Grand' : 'Atelier'}</div><strong>{card.label.split('\n').map((line, index) => <span key={index}>{line}</span>)}</strong><div className="preview-pill">Explore <ArrowRight size={9} /></div>
      </motion.div>)}
      <div className="slider-dots"><i className="chosen" /><i /><i /></div>
    </div>
  </div></section>
}

function SectionTitle({ title, subtitle, action, href }) { return <div className="section-title"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <a className="outline-button" href={href}>{action}<ArrowRight size={14} /></a>}</div> }

function Categories() {
  return <section className="section categories-section" id="categories"><SectionTitle title="Our 20 Website Categories" subtitle="Choose a category and explore beautiful frontend designs" action="View All Categories" href="#categories" />
    <div className="category-grid">{categories.map(([name, Icon, color], i) => <motion.a href={name === 'Cafe' ? '/cafe' : name === 'Restaurant' ? '/restaurant' : name === 'Bakery' ? '/bakery' : name === 'Hotel & Resort' ? '/hotel' : name === 'Food Delivery' ? '/food-delivery' : '#work'} className="category-card" key={name} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .12 }} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { delay: (i % 6) * .035, duration: .35 } } }} whileHover={{ y: -4 }}><Icon className={color} size={27} strokeWidth={2.2} /><span>{name}</span></motion.a>)}</div>
  </section>
}

function Featured() {
  return <section className="section featured-section" id="work"><SectionTitle title="Featured Designs" subtitle="Handpicked beautiful designs for your inspiration" action="View All Designs" href="#work" />
    <div className="featured-grid">{featured.map((item, i) => <motion.a href="#contact" key={item.title} className={`feature-card ${item.tone}`} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .15 }} variants={reveal} transition={{ delay: i * .07 }} whileHover={{ y: -5, scale: 1.01 }}><img src={photo(item.img, 760)} alt={`${item.category} website design`} loading="lazy" /><div className="feature-overlay"/><div className="feature-content"><span className="mini-brand">{item.category}</span><h3>{item.title.split('\n').map((line, index) => <span key={index}>{line}</span>)}</h3><span className="tag"><item.icon size={14}/>{item.category}</span></div><ArrowUpRight className="feature-arrow" size={18}/></motion.a>)}</div>
  </section>
}

function LaptopVisual() {
  return <div className="laptop-visual"><div className="float-icon code-icon"><Code2 /></div><div className="laptop-screen"><div className="screen-top"><i/><i/><i/></div><div className="screen-brand">W</div><div className="screen-line"/><div className="screen-line short"/><div className="screen-button"/><div className="screen-orb"/></div><div className="laptop-base"/><div className="float-icon palette-icon"><Sparkles /></div><div className="float-icon globe-icon"><BadgeCheck /></div></div>
}

function AboutProcess() {
  return <section className="info-row" id="about"><motion.div className="info-panel about-panel" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal}><div><h2>Why Choose WebStudio?</h2><p>We create modern, responsive and visually stunning<br className="desktop-break"/> websites to grow your business.</p><ul>{['Premium & Modern Designs', 'Fully Responsive Layout', 'Clean & Optimized Code', 'Client-Focused Approach'].map(x => <li key={x}><Check size={12}/>{x}</li>)}</ul></div><LaptopVisual /></motion.div>
    <motion.div className="info-panel process-panel" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal}><h2>Our Creative Process</h2><p>From idea to reality — in simple steps</p><div className="process-steps">{[[Lightbulb, 'Discuss', 'Your Idea'], [WandSparkles, 'Choose', 'Design'], [Code2, 'Get Your', 'Website']].map(([Icon, a, b], i) => <div className="process-step" key={a}><span className="step-number">{i + 1}</span><span className="step-icon"><Icon size={22}/></span><b>{a}<br/>{b}</b>{i < 2 && <ArrowRight className="step-arrow"/>}</div>)}</div></motion.div>
  </section>
}

function CTA() { return <section className="cta" id="contact"><div className="cta-decoration decor-left">◖</div><div className="cta-inner"><Send size={34}/><div><h2>Ready to Build Your Dream Website?</h2><p>Let’s turn your idea into a stunning website today!</p></div><a className="button light-button" href="mailto:hello@webstudio.design">Contact Us <ArrowRight size={16}/></a></div><div className="cta-decoration decor-right">◗</div></section> }

function Footer() { return <footer className="footer"><div className="footer-main"><Logo small/><nav>{[['Home','#home'],['Categories','#categories'],['About','#about'],['Our Work','#work'],['Contact','#contact']].map(([t,h])=><a href={h} key={t}>{t}</a>)}</nav><div className="socials"><a aria-label="Facebook" href="#contact"><Facebook/></a><a aria-label="Instagram" href="#contact"><Instagram/></a><a aria-label="YouTube" href="#contact"><Youtube/></a><a aria-label="GitHub" href="#contact"><Github/></a><a aria-label="LinkedIn" href="#contact"><Linkedin/></a></div></div><div className="copyright">© 2025 WebStudio. All rights reserved.</div></footer> }

export default function App() {
  if (window.location.pathname.replace(/\/$/, '') === '/cafe') return <CafeCategory />
  if (window.location.pathname.replace(/\/$/, '') === '/restaurant') return <RestaurantGallery />
  if (window.location.pathname.replace(/\/$/, '') === '/bakery') return <BakeryShowcase />
  if (window.location.pathname.replace(/\/$/, '') === '/hotel') return <HotelShowcase />
  if (window.location.pathname.replace(/\/$/, '') === '/food-delivery') return <FoodDeliveryShowcase />
  return <><Navbar/><main><Hero/><Categories/><Featured/><AboutProcess/><CTA/></main><Footer/></>
}

