import { getRestaurantPages } from '../data/restaurantPages.js'
import { getRestaurantPagePhotos } from '../data/restaurantMedia.js'
import RestaurantConceptLayout from './RestaurantConceptLayouts.jsx'
import '../styles/RestaurantConceptLayouts.css'

export default function RestaurantPagePreview({ design, pageIndex, onNavigate }) {
  const pages = getRestaurantPages(design)
  const page = pages[pageIndex]
  if (!design || !page) return <div className="restaurant-preview-error">Website preview unavailable</div>
  const photos = getRestaurantPagePhotos(design, pageIndex, page.photos)
  return <RestaurantConceptLayout design={design} page={page} photos={photos} index={pageIndex} onNavigate={onNavigate}/>
}
