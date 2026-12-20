import { ArrowRight, MapPin, Menu as MenuIcon } from 'lucide-react'

const imageUrl = (id, width) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
const fallbackImage = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#33302c"/><stop offset="1" stop-color="#88704e"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><circle cx="620" cy="120" r="100" fill="#fff" opacity=".06"/><path d="M0 420 240 210l170 160 130-110 260 240H0" fill="#181916" opacity=".5"/></svg>')}`

export default function RestaurantPreview({ design, pageKey, label, large = false, onOpen }) {
  const page = design.pages[pageKey]
  const isHome = pageKey === 'home'
  const isMenu = pageKey === 'menu'
  const PreviewTag = onOpen ? 'button' : 'div'
  return <PreviewTag {...(onOpen ? { type: 'button', onClick: onOpen, 'aria-label': `Open ${design.name} ${label} preview` } : {})} className={`restaurant-preview-window ${large ? 'is-large' : ''} preview-page-${pageKey}`}>
    <div className="restaurant-preview-label">{label}</div>
    <div className="restaurant-mini-site">
      <div className="restaurant-mini-nav"><span className="restaurant-mini-brand">{design.brand}</span>{large ? <span className="restaurant-mini-links">{isHome ? 'STORY　 MENU　 VISIT' : isMenu ? 'FOOD　 DRINKS　 WINE' : 'OUR STORY　 THE SPACE'}</span> : <MenuIcon size={14}/>}<span className="restaurant-mini-book">{isHome ? 'RESERVE' : 'DISCOVER'}</span></div>
      <div className={`restaurant-mini-content ${large ? 'mini-content-large' : ''}`}>
        <div className="restaurant-mini-copy"><span className="restaurant-mini-kicker">{page.kicker}</span><h4>{page.title}</h4><p>{page.copy}</p><span className="restaurant-mini-action">{page.action}<ArrowRight size={11}/></span>{isMenu && <div className="restaurant-menu-lines"><span>Seasonal plates <b>18</b></span><span>House favorite <b>24</b></span></div>}{pageKey === 'about' && <span className="restaurant-mini-location"><MapPin size={10}/> A place to gather</span>}</div>
        <div className={`restaurant-mini-photos ${large ? 'photos-large' : ''}`}>{page.images.slice(0, 2).map((id, index) => <img key={`${id}-${index}`} src={imageUrl(id, large ? 1100 : 650)} alt={`${design.name} ${label} photograph ${index + 1}`} loading={large ? 'eager' : 'lazy'} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImage }} />)}</div>
      </div>
      {large && <div className="restaurant-mini-bottom"><span>GOOD FOOD, GOOD COMPANY</span><span>EST. 2018　 ·　 OPEN DAILY</span></div>}
    </div>
  </PreviewTag>
}
