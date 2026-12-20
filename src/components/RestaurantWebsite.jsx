import { ArrowDownRight, ArrowRight, MapPin, Star } from 'lucide-react'
import { getRestaurantPhotos, restaurantSectionOrder } from '../data/restaurantMedia.js'

const names = ['Saffron roast vegetables', 'The chef’s market plate', 'Wood-fired seasonal pasta', 'House special tasting', 'A table-side favorite', 'Slow-cooked signature', 'Garden herb selection', 'The evening’s catch']
const reviews = [
  ['A beautiful evening from the first welcome to the last course.', 'Mira S.'],
  ['Thoughtful cooking, generous hospitality, and a room we wanted to stay in.', 'Arjun R.'],
  ['Every detail felt considered. We are already planning our next visit.', 'Leah P.'],
]
const photoUrl = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1500&q=88`
const fallback = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#c8bba4"/><stop offset="1" stop-color="#746149"/></linearGradient></defs><rect width="1000" height="700" fill="url(#a)"/><circle cx="780" cy="150" r="150" fill="#fff" opacity=".1"/><path d="M0 570 280 260l180 180 170-120 370 380H0" fill="#332e26" opacity=".25"/></svg>')}`

function Photo({ id, alt, className = '', eager = false }) {
  return <img className={className} src={photoUrl(id)} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallback }} />
}

function Hero({ design, photos, home }) {
  return <section className="rw-hero" id="top">
    <div className="rw-hero-copy"><span className="rw-kicker">{home.kicker}</span><h1>{home.title}</h1><p>{home.copy} A little care in every course, and a warm welcome at every table.</p><a className="rw-cta" href="#visit">Reserve a table <ArrowRight size={16}/></a><a className="rw-scroll" href="#story">Discover our story <ArrowDownRight size={15}/></a></div>
    <div className="rw-hero-photos"><Photo id={photos.hero[0]} alt={`${design.name} signature dining`} eager/><Photo id={photos.hero[1]} alt={`${design.name} plated cuisine`} eager/><Photo id={photos.hero[2]} alt={`${design.name} restaurant atmosphere`} eager/><span className="rw-hero-stamp">A TABLE<br/>WELL KEPT</span></div>
    <div className="rw-hero-foot"><span>CRAFTED WITH CARE</span><span>OPEN DAILY · 12 PM — 11 PM</span></div>
  </section>
}

function SectionImage({ id, alt, className = '' }) { return <Photo id={id} alt={alt} className={className}/> }

function Section({ id, eyebrow, title, children, className = '' }) {
  return <section className={`rw-section ${className}`} id={id}><div className="rw-section-heading"><span className="rw-kicker">{eyebrow}</span><h2>{title}</h2></div>{children}</section>
}

export default function RestaurantWebsite({ design }) {
  const photos = getRestaurantPhotos(design)
  const home = design.pages.home
  const about = design.pages.about
  const menu = design.pages.menu
  const sectionOrder = restaurantSectionOrder[design.layout] || restaurantSectionOrder.contemporary
  const sections = {
    hero: <Hero key="hero" design={design} photos={photos} home={home}/> ,
    about: <Section key="about" id="story" eyebrow="OUR STORY" title={about.title} className="rw-about"><div className="rw-about-copy"><p>{about.copy} {design.description}</p><a className="rw-text-link" href="#visit">The story behind the table <ArrowRight size={15}/></a></div><div className="rw-about-photos"><SectionImage id={photos.about[0]} alt={`${design.name} dining room`}/><SectionImage id={photos.about[1]} alt={`${design.name} kitchen and hospitality`}/></div></Section>,
    signature: <Section key="signature" id="signature" eyebrow="FROM OUR KITCHEN" title="A few things we do beautifully" className="rw-signature"><div className="rw-dish-grid">{photos.signature.map((id,i)=><article className="rw-dish-card" key={id}><SectionImage id={id} alt={`${design.name} signature dish ${i+1}`}/><span>0{i+1} · CHEF’S SELECTION</span><h3>{names[i]}</h3><p>Seasonal ingredients, patiently prepared and finished at the pass.</p></article>)}</div></Section>,
    menu: <Section key="menu" id="menu" eyebrow="THE MENU" title={menu.title} className="rw-menu"><p className="rw-menu-intro">{menu.copy} Our kitchen cooks with the season and serves every plate for sharing.</p><div className="rw-menu-layout"><div className="rw-menu-list">{photos.menu.map((id,i)=><article className="rw-menu-item" key={id}><SectionImage id={id} alt={`${design.name} menu dish ${i+1}`}/><div><span>0{i+1} · {i % 2 ? 'FROM THE KITCHEN' : 'HOUSE FAVORITE'}</span><h3>{names[(i+2)%names.length]}</h3><p>Bright herbs · market produce · made to order</p></div><b>${i % 2 ? '24' : '18'}</b></article>)}</div><aside className="rw-menu-note"><span>AT THE HEART OF IT</span><h3>Good things take the time they deserve.</h3><p>Ask us about tonight’s specials, dietary preferences, and the best bottle for your table.</p><a href="#visit">Join us for dinner <ArrowRight size={15}/></a></aside></div></Section>,
    special: <section key="special" className="rw-special"><SectionImage id={photos.special[0]} alt={`${design.name} chef recommendation`} /><div><span className="rw-kicker">A NOTE FROM THE CHEF</span><h2>{menu.kicker}</h2><p>{menu.copy} Prepared in small batches, served while it lasts.</p><a className="rw-cta" href="#visit">Ask about tonight’s plate <ArrowRight size={16}/></a></div></section>,
    interior: <Section key="interior" id="space" eyebrow="THE ROOM" title="Settle in. Stay a while." className="rw-interior"><p>A considered space for long lunches, celebratory dinners and the everyday moments worth gathering for.</p><div className="rw-interior-grid">{photos.interior.map((id,i)=><SectionImage key={id} id={id} alt={`${design.name} restaurant interior ${i+1}`}/>)}</div></Section>,
    gallery: <Section key="gallery" id="gallery" eyebrow="AT OUR TABLE" title="A little of what happens here" className="rw-gallery"><div className="rw-gallery-grid">{photos.gallery.map((id,i)=><SectionImage key={id} id={id} alt={`${design.name} food and atmosphere gallery ${i+1}`}/>)}</div></Section>,
    reviews: <Section key="reviews" id="kind-words" eyebrow="KIND WORDS" title="Good company, good memories" className="rw-reviews"><div className="rw-review-grid">{reviews.map(([quote,author])=><blockquote key={author}><div><Star/><Star/><Star/><Star/><Star/></div><p>“{quote}”</p><cite>{author} <span>· DINNER GUEST</span></cite></blockquote>)}</div></Section>,
    visit: <section key="visit" className="rw-visit" id="visit"><div><span className="rw-kicker">COME FIND US</span><h2>Your table is waiting.</h2><p>{home.action}. We’ll take care of the rest.</p><a className="rw-cta" href="#top">Make a reservation <ArrowRight size={16}/></a></div><address><MapPin size={19}/><span>12 Market Lane<br/>City Centre, Kolkata<br/><small>Open every day · 12 noon to 11 pm</small></span></address></section>,
  }
  return <article className={`restaurant-full-site restaurant-${design.layout}`}>
    <nav className="rw-nav"><a className="rw-brand" href="#top">{design.brand}</a><div>{[['Our story','#story'],['Menu','#menu'],['The room','#space'],['Visit','#visit']].map(([label,href])=><a key={href} href={href}>{label}</a>)}</div><a className="rw-nav-book" href="#visit">Book a table <ArrowRight size={14}/></a></nav>
    {sectionOrder.map(section => sections[section])}
    <footer className="rw-footer"><a className="rw-brand" href="#top">{design.brand}</a><span>{design.description}</span><a href="#top">Back to top ↑</a><small>© 2025 {design.brand} · Made for gathering.</small></footer>
  </article>
}
