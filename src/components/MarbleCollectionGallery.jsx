import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Calendar, Check, ChevronLeft, ChevronRight, Heart, Minus, Plus, Search,
  Send, ShoppingBag, Trash2, X,
} from 'lucide-react'
import {
  catalogCategories, catalogColors, catalogFinishes, catalogSizes,
  massiveCatalogItems, roomInspirationGallery,
} from '../data/marbleCollectionData.js'
import { getCafePhotoUrl, handleCafeImageError } from '../data/cafeMedia.js'
import { formatINR } from '../utils/currency.js'
import '../styles/MarbleCollection.css'

export default function MarbleCollectionGallery({ mode = 'catalog' }) {
  const [group, setGroup] = useState('All')
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('All')
  const [color, setColor] = useState('All')
  const [finish, setFinish] = useState('All')
  const [size, setSize] = useState('All')
  const [sortBy, setSortBy] = useState('featured')
  const [savedOnly, setSavedOnly] = useState(false)
  const [visibleCount, setVisibleCount] = useState(24)

  // Local React state for favourites, cart, modals
  const [favs, setFavs] = useState(() => [massiveCatalogItems[0].id, massiveCatalogItems[1].id])
  const [cart, setCart] = useState(() => [{
    key: `${massiveCatalogItems[0].id}-sample`,
    id: massiveCatalogItems[0].id,
    name: massiveCatalogItems[0].name,
    variant: 'Sample Swatch (Demo)',
    image: massiveCatalogItems[0].image,
    price: 499,
    qty: 1,
  }])
  const [detailItem, setDetailItem] = useState(null)
  const [detailZoom, setDetailZoom] = useState(false)
  const [roomLightbox, setRoomLightbox] = useState(null) // { photos, index, title }
  const [drawer, setDrawer] = useState(null) // 'cart' | 'sample' | 'bulk' | 'visit'

  // Forms (frontend demo only)
  const [formConfirm, setFormConfirm] = useState(null)
  const [formName, setFormName] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formNotes, setFormNotes] = useState('')
  const [formDate, setFormDate] = useState('2026-12-30')
  const [formArea, setFormArea] = useState('1800')

  const [toast, setToast] = useState('')
  const toastRef = useRef(null)

  const notify = msg => {
    setToast(msg)
    if (toastRef.current) clearTimeout(toastRef.current)
    toastRef.current = setTimeout(() => setToast(''), 2300)
  }

  useEffect(() => () => {
    if (toastRef.current) clearTimeout(toastRef.current)
  }, [])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (roomLightbox) { setRoomLightbox(null); return }
        if (detailItem) { setDetailItem(null); return }
        if (drawer) setDrawer(null)
      } else if (roomLightbox) {
        if (e.key === 'ArrowRight') setRoomLightbox(r => ({ ...r, index: (r.index + 1) % r.photos.length }))
        else if (e.key === 'ArrowLeft') setRoomLightbox(r => ({ ...r, index: (r.index - 1 + r.photos.length) % r.photos.length }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detailItem, drawer, roomLightbox])

  const filtered = useMemo(() => {
    let list = [...massiveCatalogItems]
    if (group !== 'All') list = list.filter(x => x.group === group)
    if (cat !== 'All') list = list.filter(x => x.category === cat)
    if (color !== 'All') list = list.filter(x => x.color === color)
    if (finish !== 'All') list = list.filter(x => x.finish === finish)
    if (size !== 'All') list = list.filter(x => x.size === size)
    if (savedOnly) list = list.filter(x => favs.includes(x.id))
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(x =>
        x.name.toLowerCase().includes(q) ||
        x.category.toLowerCase().includes(q) ||
        x.color.toLowerCase().includes(q) ||
        x.finish.toLowerCase().includes(q) ||
        x.pattern.toLowerCase().includes(q)
      )
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    else if (sortBy === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name))
    else list.sort((a, b) => Number(b.featured) - Number(a.featured))
    return list
  }, [cat, color, favs, finish, group, query, savedOnly, size, sortBy])

  const toggleFav = id => {
    setFavs(prev => {
      const has = prev.includes(id)
      notify(has ? 'Removed from favourites' : 'Saved to favourites')
      return has ? prev.filter(x => x !== id) : [...prev, id]
    })
  }

  const addCart = (item, kind = 'sample') => {
    const isSample = kind === 'sample'
    const key = `${item.id}-${kind}`
    const price = isSample ? 499 : item.price * 100
    const variant = isSample ? 'Sample Swatch (Demo)' : '100 sq. ft. Demo Lot'
    setCart(prev => {
      const found = prev.find(x => x.key === key)
      if (found) return prev.map(x => x.key === key ? { ...x, qty: x.qty + 1 } : x)
      return [...prev, { key, id: item.id, name: item.name, variant, image: item.image, price, qty: 1 }]
    })
    notify(`Added ${item.name} (${isSample ? 'Sample' : 'Lot'}) to cart`)
  }

  const updateCartQty = (key, delta) => {
    setCart(prev => prev.map(x => x.key === key ? { ...x, qty: x.qty + delta } : x).filter(x => x.qty > 0))
  }

  const resetFilters = () => {
    setGroup('All'); setQuery(''); setCat('All'); setColor('All')
    setFinish('All'); setSize('All'); setSortBy('featured'); setSavedOnly(false)
    setVisibleCount(24)
  }

  const cartSubtotal = useMemo(() => cart.reduce((s, x) => s + x.price * x.qty, 0), [cart])
  const cartCount = useMemo(() => cart.reduce((s, x) => s + x.qty, 0), [cart])
  const shownItems = filtered.slice(0, visibleCount)

  const openDrawer = d => { setFormConfirm(null); setDrawer(d) }

  if (mode === 'rooms') {
    return (
      <section aria-label="Room and surface inspiration gallery">
        <div className="mc-group-pills">
          <span className="mc-count-note">10 curated room environments · 20 unique installed surface photographs (click any image to enlarge)</span>
          <div className="mc-quick-actions">
            <button type="button" className="mc-action-pill" onClick={() => openDrawer('bulk')}>Bulk Order Enquiry</button>
            <button type="button" className="mc-action-pill primary" onClick={() => openDrawer('visit')}><Calendar size={12} /> Showroom Visit</button>
          </div>
        </div>

        <div className="mc-rooms-grid">
          {roomInspirationGallery.map(room => (
            <article className="mc-room-card" key={room.id}>
              <div className="mc-room-head">
                <h3>{room.title}</h3>
                <p>{room.surfaceNote}</p>
              </div>
              <div className="mc-room-imgs">
                {room.photos.map((ph, i) => (
                  <div
                    key={ph.id}
                    className="mc-room-shot"
                    role="button"
                    tabIndex={0}
                    onClick={() => setRoomLightbox({ photos: room.photos, index: i, title: room.title })}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setRoomLightbox({ photos: room.photos, index: i, title: room.title }) } }}
                  >
                    <img src={getCafePhotoUrl(ph.id, 720, 82)} alt={ph.caption} loading="lazy" onError={e => handleCafeImageError(e, ph.caption)} />
                    <span>{ph.caption}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        {roomLightbox && (
          <div className="mc-modal-bg" onClick={() => setRoomLightbox(null)}>
            <div className="mc-modal" style={{ width: 'min(920px, 100%)' }} onClick={e => e.stopPropagation()} role="dialog" aria-label={roomLightbox.title}>
              <div className="mc-modal-top">
                <div>
                  <span className="mc-cat">{roomLightbox.index + 1} / {roomLightbox.photos.length} · ROOM INSPIRATION</span>
                  <h2>{roomLightbox.title}</h2>
                </div>
                <button type="button" className="mc-close-btn" onClick={() => setRoomLightbox(null)} aria-label="Close"><X size={16} /></button>
              </div>
              <div className="mc-large-img" style={{ aspectRatio: '16 / 10' }}>
                <img
                  src={getCafePhotoUrl(roomLightbox.photos[roomLightbox.index].id, 1280, 85)}
                  alt={roomLightbox.photos[roomLightbox.index].caption}
                  onError={e => handleCafeImageError(e, roomLightbox.photos[roomLightbox.index].caption)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13.5, color: '#5b554e', fontWeight: 600 }}>{roomLightbox.photos[roomLightbox.index].caption}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="mc-action-pill" onClick={() => setRoomLightbox(r => ({ ...r, index: (r.index - 1 + r.photos.length) % r.photos.length }))}><ChevronLeft size={14} /> Prev</button>
                  <button type="button" className="mc-action-pill" onClick={() => setRoomLightbox(r => ({ ...r, index: (r.index + 1) % r.photos.length }))}>Next <ChevronRight size={14} /></button>
                </div>
              </div>
            </div>
          </div>
        )}

        {drawer && renderDrawer()}
        {toast && <div className="mc-toast" role="status">{toast}</div>}
      </section>
    )
  }

  function renderDrawer() {
    return (
      <div className="mc-modal-bg" onClick={() => setDrawer(null)}>
        <div className="mc-modal" style={{ width: 'min(620px, 100%)' }} onClick={e => e.stopPropagation()} role="dialog" aria-label={drawer}>
          <div className="mc-modal-top">
            <div>
              <span className="mc-cat">FRONTEND DEMO ONLY</span>
              <h2>
                {drawer === 'cart' ? `Shopping Cart (${cartCount})`
                  : drawer === 'sample' ? 'Request Physical Sample (Demo)'
                    : drawer === 'bulk' ? 'Bulk Order Enquiry (Demo)'
                      : 'Showroom Appointment (Demo)'}
              </h2>
            </div>
            <button type="button" className="mc-close-btn" onClick={() => setDrawer(null)} aria-label="Close"><X size={16} /></button>
          </div>

          {drawer === 'cart' ? (
            <div style={{ display: 'grid', gap: 12 }}>
              {cart.length === 0 ? (
                <p style={{ color: '#67625b' }}>Your cart is empty. Add sample swatches or 100 sq. ft. lots from any design.</p>
              ) : cart.map(it => (
                <div className="mc-cart-item" key={it.key}>
                  <img src={it.image} alt={it.name} />
                  <div>
                    <strong style={{ display: 'block', fontSize: 13.5 }}>{it.name}</strong>
                    <span style={{ fontSize: 11, color: '#67625b' }}>{it.variant} · {formatINR(it.price)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button type="button" className="mc-action-pill" style={{ padding: '4px 7px' }} onClick={() => updateCartQty(it.key, -1)}><Minus size={11} /></button>
                    <b style={{ minWidth: 16, textAlign: 'center', fontSize: 12 }}>{it.qty}</b>
                    <button type="button" className="mc-action-pill" style={{ padding: '4px 7px' }} onClick={() => updateCartQty(it.key, 1)}><Plus size={11} /></button>
                    <button type="button" className="mc-action-pill" style={{ padding: '4px 7px' }} onClick={() => updateCartQty(it.key, -it.qty)}><Trash2 size={12} /></button>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid #e5e0d8', fontWeight: 800, fontSize: 16 }}>
                <span>Subtotal (Sample Demo)</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {formConfirm ? (
                <div className="mc-confirm"><Check size={14} style={{ verticalAlign: -2 }} /> Demo checkout confirmed ({formConfirm}). No real payment processed.</div>
              ) : (
                <button type="button" className="mc-load-btn" disabled={cart.length === 0} onClick={() => { setFormConfirm(`#MT-CHK-${Math.floor(1000 + Math.random() * 8999)}`); notify('Demo checkout complete') }}>
                  Complete Demo Checkout
                </button>
              )}
            </div>
          ) : formConfirm ? (
            <div className="mc-confirm">
              <strong><Check size={14} style={{ verticalAlign: -2 }} /> Request Confirmed (Demo · {formConfirm})</strong>
              <div>Name: {formName}<br />This is a static frontend showcase — no real dispatch or booking occurs.</div>
              <button type="button" className="mc-action-pill" style={{ marginTop: 10 }} onClick={() => setFormConfirm(null)}>Send Another</button>
            </div>
          ) : (
            <form className="mc-form" onSubmit={e => { e.preventDefault(); setFormConfirm(`#MT-${drawer.toUpperCase()}-${Math.floor(1000 + Math.random() * 8999)}`); notify('Demo request submitted') }}>
              <div className="mc-form-row">
                <div className="mc-field"><label>Your Name</label><input required value={formName} onChange={e => setFormName(e.target.value)} placeholder="Full name" /></div>
                <div className="mc-field"><label>Phone Number</label><input required value={formPhone} onChange={e => setFormPhone(e.target.value)} placeholder="+91 98XXX XXXXX" /></div>
              </div>
              {drawer === 'visit' && (
                <div className="mc-field"><label>Preferred Visit Date</label><input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} /></div>
              )}
              {drawer === 'bulk' && (
                <div className="mc-field"><label>Approx. Area (sq. ft.)</label><input type="number" min="100" value={formArea} onChange={e => setFormArea(e.target.value)} /></div>
              )}
              <div className="mc-field"><label>Notes / Design IDs</label><textarea rows={3} value={formNotes} onChange={e => setFormNotes(e.target.value)} placeholder="Preferred marble, tile finishes, delivery city..." /></div>
              <button type="submit" className="mc-load-btn"><Send size={13} style={{ verticalAlign: -2, marginRight: 6 }} /> Submit Demo Request</button>
            </form>
          )}
        </div>
      </div>
    )
  }

  return (
    <section aria-label="120 Unique Marble and Tiles Sample Designs">
      {/* Multi-Filter Toolbar */}
      <div className="mc-filter-panel" role="search">
        <div className="mc-search">
          <Search size={15} />
          <input value={query} onChange={e => { setQuery(e.target.value); setVisibleCount(24) }} placeholder="Search Statuario, onyx, Moroccan, wood, subway..." />
        </div>
        <select className="mc-select" value={cat} onChange={e => { setCat(e.target.value); setVisibleCount(24) }} aria-label="Category filter">
          {catalogCategories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories (36)' : c}</option>)}
        </select>
        <select className="mc-select" value={color} onChange={e => { setColor(e.target.value); setVisibleCount(24) }} aria-label="Colour filter">
          {catalogColors.map(c => <option key={c} value={c}>{c === 'All' ? 'All Colours' : c}</option>)}
        </select>
        <select className="mc-select" value={finish} onChange={e => { setFinish(e.target.value); setVisibleCount(24) }} aria-label="Finish filter">
          {catalogFinishes.map(f => <option key={f} value={f}>{f === 'All' ? 'All Finishes' : f}</option>)}
        </select>
        <select className="mc-select" value={size} onChange={e => { setSize(e.target.value); setVisibleCount(24) }} aria-label="Size filter">
          {catalogSizes.map(s => <option key={s} value={s}>{s === 'All' ? 'All Sizes' : s}</option>)}
        </select>
        <select className="mc-select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort designs">
          <option value="featured">Featured First</option>
          <option value="price-asc">Price: Low–High</option>
          <option value="price-desc">Price: High–Low</option>
          <option value="name-asc">Name: A–Z</option>
        </select>
        <button type="button" className="mc-reset" onClick={resetFilters}>Reset</button>
      </div>

      {/* Group Tabs + Quick Actions */}
      <div className="mc-group-pills">
        <div className="mc-group-left">
          {['All', 'Marble', 'Tiles', 'Granite'].map(g => (
            <button key={g} type="button" className={group === g && !savedOnly ? 'on' : ''} onClick={() => { setGroup(g); setSavedOnly(false); setVisibleCount(24) }}>
              {g === 'All' ? `All Designs (${massiveCatalogItems.length})` : g === 'Marble' ? 'Marble Slabs (48)' : g === 'Tiles' ? 'Tiles Collection (72)' : 'Granite Slabs (12)'}
            </button>
          ))}
          <button type="button" className={savedOnly ? 'on' : ''} onClick={() => setSavedOnly(v => !v)}>
            ♥ Favourites ({favs.length})
          </button>
          <span className="mc-count-note" style={{ alignSelf: 'center', marginLeft: 6 }}>
            Showing {shownItems.length} of {filtered.length}
          </span>
        </div>

        <div className="mc-quick-actions">
          <button type="button" className="mc-action-pill" onClick={() => openDrawer('sample')}>Sample Demo</button>
          <button type="button" className="mc-action-pill" onClick={() => openDrawer('bulk')}>Bulk Enquiry</button>
          <button type="button" className="mc-action-pill" onClick={() => openDrawer('visit')}><Calendar size={12} /> Showroom</button>
          <button type="button" className="mc-action-pill primary" onClick={() => openDrawer('cart')}><ShoppingBag size={12} /> Cart ({cartCount})</button>
        </div>
      </div>

      {/* Image-First Grid */}
      {shownItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '56px 16px', background: '#fff', borderRadius: 14, border: '1px solid #dfdbd4' }}>
          <h3 style={{ margin: '0 0 8px' }}>No designs match your current filters</h3>
          <button type="button" className="mc-load-btn" onClick={resetFilters}>Clear All Filters</button>
        </div>
      ) : (
        <div className="mc-grid">
          {shownItems.map(item => {
            const isFav = favs.includes(item.id)
            return (
              <article className="mc-card" key={item.id}>
                <div className="mc-media" onClick={() => { setDetailItem(item); setDetailZoom(false) }}>
                  <img src={item.image} alt={`${item.name} — ${item.finish}`} loading="lazy" />
                  <span className="mc-badge-top">{item.group} · {item.finish}</span>
                  <button
                    type="button"
                    className={`mc-fav-btn ${isFav ? 'saved' : ''}`}
                    onClick={e => { e.stopPropagation(); toggleFav(item.id) }}
                    aria-label={isFav ? `Remove ${item.name} from favourites` : `Save ${item.name}`}
                  >
                    <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="mc-body">
                  <span className="mc-cat">{item.category}</span>
                  <h3>{item.name}</h3>
                  <span className="mc-meta-row">{item.pattern} · {item.color} · {item.size}</span>
                  <div className="mc-chip-row">
                    {item.availableColors.slice(0, 3).map(c => <i key={c}>{c}</i>)}
                  </div>
                  <div className="mc-foot">
                    <div className="mc-price">
                      <strong>{formatINR(item.price)} <span style={{ fontSize: 10.5, fontWeight: 500 }}>/ sq. ft.</span></strong>
                      <small>Sample demo rate</small>
                    </div>
                    <button type="button" className="mc-view-btn" onClick={() => { setDetailItem(item); setDetailZoom(false) }}>
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Load More / Pagination */}
      {filtered.length > visibleCount && (
        <div className="mc-load-wrap">
          <button type="button" className="mc-load-btn" onClick={() => setVisibleCount(v => Math.min(filtered.length, v + 24))}>
            Load More Designs ({filtered.length - visibleCount} remaining)
          </button>
          <button type="button" className="mc-load-btn ghost" onClick={() => setVisibleCount(filtered.length)}>
            Show All {filtered.length}
          </button>
        </div>
      )}

      {/* Product Detail Large Image Viewer */}
      {detailItem && (
        <div className="mc-modal-bg" onClick={() => setDetailItem(null)}>
          <div className="mc-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={detailItem.name}>
            <div className="mc-modal-top">
              <div>
                <span className="mc-cat">{detailItem.group} · {detailItem.category}</span>
                <h2>{detailItem.name}</h2>
              </div>
              <button type="button" className="mc-close-btn" onClick={() => setDetailItem(null)} aria-label="Close"><X size={16} /></button>
            </div>

            <div className="mc-detail-grid">
              <div>
                <div className="mc-large-img">
                  <img
                    src={detailItem.image}
                    alt={detailItem.name}
                    style={detailZoom ? { transform: 'scale(1.85)', transformOrigin: 'center center' } : undefined}
                  />
                </div>
                <div className="mc-view-tabs">
                  <button type="button" className={!detailZoom ? 'on' : ''} onClick={() => setDetailZoom(false)}>Full Surface View</button>
                  <button type="button" className={detailZoom ? 'on' : ''} onClick={() => setDetailZoom(true)}>Zoom Texture Detail</button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <strong style={{ fontSize: 24 }}>{formatINR(detailItem.price)} <span style={{ fontSize: 13, fontWeight: 500, color: '#67625b' }}>/ sq. ft. (sample)</span></strong>
                <table className="mc-spec-tbl">
                  <tbody>
                    <tr><td>Pattern / Design</td><td>{detailItem.pattern}</td></tr>
                    <tr><td>Primary Colour</td><td>{detailItem.color}</td></tr>
                    <tr><td>Available Colours</td><td>{detailItem.availableColors.join(', ')}</td></tr>
                    <tr><td>Surface Finish</td><td>{detailItem.finish}</td></tr>
                    <tr><td>Primary Size</td><td>{detailItem.size}</td></tr>
                    <tr><td>Available Sizes</td><td>{detailItem.availableSizes.join(' · ')}</td></tr>
                    <tr><td>Thickness</td><td>{detailItem.thickness} (sample spec)</td></tr>
                  </tbody>
                </table>
                <p style={{ fontSize: 11, color: '#6c665d', margin: '0 0 4px' }}>
                  * Fictional sample product specification & indicative INR rate for frontend showcase only.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button type="button" className="mc-action-pill primary" onClick={() => { addCart(detailItem, 'full'); setDetailItem(null) }}>
                    <ShoppingBag size={13} /> Add 100 sq. ft. Lot
                  </button>
                  <button type="button" className="mc-action-pill" onClick={() => { addCart(detailItem, 'sample'); setDetailItem(null) }}>
                    Sample Swatch (₹499)
                  </button>
                  <button type="button" className="mc-action-pill" onClick={() => toggleFav(detailItem.id)}>
                    <Heart size={13} fill={favs.includes(detailItem.id) ? '#dc2626' : 'none'} color={favs.includes(detailItem.id) ? '#dc2626' : 'currentColor'} />
                    {favs.includes(detailItem.id) ? 'Saved' : 'Favourite'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {drawer && renderDrawer()}
      {toast && <div className="mc-toast" role="status">{toast}</div>}
    </section>
  )
}
