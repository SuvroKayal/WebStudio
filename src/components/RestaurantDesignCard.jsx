import { ArrowRight, ArrowUpRight } from 'lucide-react'

const fallback = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 520"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#7d6b53"/><stop offset="1" stop-color="#211f1c"/></linearGradient></defs><rect width="900" height="520" fill="url(#a)"/><circle cx="680" cy="120" r="120" fill="#fff" opacity=".08"/></svg>')}`

export default function RestaurantDesignCard({ design, onOpen }) {
  // The gallery teaser takes each concept's own cuisine-specific hero image.
  const cover = design.pages.home.images[0]
  return <article className={`restaurant-design-card restaurant-${design.layout}`}>
    <button className="restaurant-card-cover" onClick={() => onOpen(design)} aria-label={`View full ${design.name} website`}>
      <img src={`https://images.unsplash.com/${cover}?auto=format&fit=crop&w=1200&q=85`} alt={`${design.name} signature dining`} loading="lazy" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = fallback }}/>
      <span className="restaurant-cover-shade"/><span className="restaurant-cover-brand">{design.brand}</span><span className="restaurant-cover-title">{design.pages.home.title}</span><span className="restaurant-cover-open"><ArrowUpRight size={19}/></span>
    </button>
    <div className="restaurant-design-heading"><div><span className="restaurant-design-number">{design.number} / RESTAURANT CONCEPT</span><h3>{design.name}</h3><p>{design.description}</p></div></div>
    <div className="restaurant-tags">{design.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
    <button className="restaurant-present-button" onClick={() => onOpen(design)}>View Full Website <ArrowRight size={15}/></button>
  </article>
}
