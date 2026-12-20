export function getCafePhotoUrl(id, width = 1200, quality = 85) {
  if (!id) return getCafeFallbackSvg('Cafe')
  if (id.startsWith('http://') || id.startsWith('https://') || id.startsWith('data:')) {
    return id
  }
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=${quality}`
}

export function getCafeFallbackSvg(label = 'Cafe Photography', bg = '#2b241d', accent = '#d4b276') {
  const safeLabel = String(label).replace(/[<>&"]/g, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="#171411"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="960" cy="180" r="190" fill="${accent}" opacity="0.14"/><circle cx="240" cy="640" r="220" fill="${accent}" opacity="0.08"/><text x="50%" y="49%" text-anchor="middle" fill="#f7f2e8" font-family="Georgia,serif" font-size="38" letter-spacing="2">${safeLabel}</text><text x="50%" y="56%" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="16" letter-spacing="5">IMAGE UNAVAILABLE</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export function handleCafeImageError(event, label, bg, accent) {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = getCafeFallbackSvg(label, bg, accent)
}
